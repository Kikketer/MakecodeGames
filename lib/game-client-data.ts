import type {
  ForumTopic,
  SearchGame,
  SearchGamesAndTopicsResult,
  StaticSearchData,
} from "@/app/games/types";
import {
  FORUM_TOPICS_INDEX,
  GAMES_INDEX,
  getBrowserAlgoliaSearchClient,
} from "@/lib/algolia-browser";

type BrowserSearchIndex = {
  data: StaticSearchData;
  gamesById: Map<string, SearchGame>;
  visibleTopicIds: Set<number>;
};

let searchIndexPromise: Promise<BrowserSearchIndex> | null = null;

function buildSearchIndex(data: StaticSearchData): BrowserSearchIndex {
  return {
    data,
    gamesById: new Map(data.games.map((game) => [game.id, game])),
    visibleTopicIds: new Set(data.topics.map((topic) => topic.forum_topic_id)),
  };
}

function loadBrowserSearchIndex(): Promise<BrowserSearchIndex> {
  if (!searchIndexPromise) {
    searchIndexPromise = fetch("/data/search.json")
      .then((response) => {
        if (!response.ok) throw new Error(`search snapshot returned ${response.status}`);
        return response.json() as Promise<StaticSearchData>;
      })
      .then(buildSearchIndex)
      .catch((error) => {
        searchIndexPromise = null;
        throw error;
      });
  }
  return searchIndexPromise;
}

export async function loadBrowserSearchData(): Promise<StaticSearchData> {
  return (await loadBrowserSearchIndex()).data;
}

function localSearch(
  query: string,
  data: StaticSearchData,
  limit?: number,
): SearchGamesAndTopicsResult {
  const lower = query.toLowerCase();
  const games = data.games
    .filter((game) => game.title.toLowerCase().includes(lower))
    .sort((a, b) => {
      const ai = a.title.toLowerCase().indexOf(lower);
      const bi = b.title.toLowerCase().indexOf(lower);
      if (ai !== bi) return ai - bi;
      return new Date(b.first_seen_at).getTime() - new Date(a.first_seen_at).getTime();
    });
  const topics = data.topics
    .filter((topic) => topic.title.toLowerCase().includes(lower))
    .sort((a, b) => b.view_count - a.view_count)
    .slice(0, 3);
  return { topics, games: limit ? games.slice(0, limit) : games };
}

/**
 * Searches Algolia directly from the browser, then hydrates game hits from
 * the compact static search snapshot. The hydration step also preserves
 * excluded-author filtering because excluded games are absent from the snapshot.
 */
export async function searchGamesAndTopicsClient(
  query: string,
  limit?: number,
): Promise<SearchGamesAndTopicsResult> {
  const trimmed = query.trim();
  if (!trimmed) return { topics: [], games: [] };

  const index = await loadBrowserSearchIndex();
  const client = getBrowserAlgoliaSearchClient();
  if (!client) return localSearch(trimmed, index.data, limit);

  try {
    const { results } = (await client.search({
      requests: [
        {
          indexName: FORUM_TOPICS_INDEX,
          query: trimmed,
          hitsPerPage: 3,
          attributesToRetrieve: ["forum_topic_id", "title", "category_name", "reply_count", "view_count"],
        },
        {
          indexName: GAMES_INDEX,
          query: trimmed,
          hitsPerPage: limit ?? 4,
          attributesToRetrieve: ["objectID", "title"],
        },
      ],
    })) as unknown as {
      results: Array<{ hits: Array<Record<string, unknown> & { objectID: string }> }>;
    };

    const [topicResult, gameResult] = results;
    const topics: ForumTopic[] = (topicResult?.hits || [])
      .map((hit) => ({
        forum_topic_id: Number(hit.forum_topic_id ?? hit.objectID ?? 0),
        title: String(hit.title ?? ""),
        category_name: hit.category_name ? String(hit.category_name) : null,
        reply_count: Number(hit.reply_count ?? 0),
        view_count: Number(hit.view_count ?? 0),
      }))
      .filter((topic) => index.visibleTopicIds.has(topic.forum_topic_id));

    const games = (gameResult?.hits || [])
      .map((hit) => index.gamesById.get(String(hit.objectID)))
      .filter((game): game is SearchGame => !!game);

    return { topics, games };
  } catch (error) {
    console.warn("Algolia browser search failed; using the static snapshot", error);
    return localSearch(trimmed, index.data, limit);
  }
}

export async function recordClick(gameId: string): Promise<void> {
  const body = JSON.stringify({ gameId });
  try {
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      const sent = navigator.sendBeacon(
        "/api/clicks",
        new Blob([body], { type: "application/json" }),
      );
      if (sent) return;
    }
    await fetch("/api/clicks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    });
  } catch {
    // Click metrics are best-effort; never block opening a game.
  }
}
