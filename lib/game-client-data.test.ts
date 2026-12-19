import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SearchGame, StaticSearchData } from "@/app/games/types";

const mockGetBrowserAlgoliaSearchClient = vi.hoisted(() => vi.fn());

vi.mock("@/lib/algolia-browser", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/algolia-browser")>();
  return {
    ...actual,
    getBrowserAlgoliaSearchClient: mockGetBrowserAlgoliaSearchClient,
  };
});

function makeGame(id: string, title: string): SearchGame {
  return {
    id,
    title,
    thumb_url: `https://example.com/${id}.png`,
    game_url: `https://example.com/${id}`,
    author_username: "author",
    posted_at: "2026-08-01T00:00:00Z",
    first_seen_at: "2026-08-01T00:00:00Z",
    likes: 2,
    plays: 3,
    forum_url: "https://forum.example.com/t/1",
    forum_topic_title: "Topic",
    forum_topic_ids: [101],
    hot_score: 1,
  };
}

function makeSearchData(): StaticSearchData {
  return {
    generatedAt: "2026-12-18T00:00:00Z",
    topics: [
      {
        forum_topic_id: 101,
        title: "Visible topic",
        category_name: "Games",
        reply_count: 4,
        view_count: 20,
      },
    ],
    games: [makeGame("game-1", "Space Game"), makeGame("game-2", "Other Game")],
  };
}

function mockSearchResponse(data = makeSearchData()) {
  const fetchMock = vi.fn<typeof fetch>(() =>
    Promise.resolve(
      new Response(JSON.stringify(data), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    ),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

async function importClientData() {
  vi.resetModules();
  return import("./game-client-data");
}

describe("game client search data", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetBrowserAlgoliaSearchClient.mockReturnValue(null);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads the compact search snapshot once and reuses it", async () => {
    const fetchMock = mockSearchResponse();
    const clientData = await importClientData();

    const first = await clientData.searchGamesAndTopicsClient("space", 4);
    const second = await clientData.searchGamesAndTopicsClient("other", 4);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith("/data/search.json");
    expect(first.games.map((game) => game.id)).toEqual(["game-1"]);
    expect(second.games.map((game) => game.id)).toEqual(["game-2"]);
  });

  it("hydrates only visible Algolia game and topic hits", async () => {
    mockSearchResponse();
    const search = vi.fn().mockResolvedValue({
      results: [
        {
          hits: [
            {
              objectID: "101",
              forum_topic_id: 101,
              title: "Visible topic",
              category_name: "Games",
              reply_count: 4,
              view_count: 20,
            },
            {
              objectID: "999",
              forum_topic_id: 999,
              title: "Hidden topic",
              category_name: "Games",
              reply_count: 1,
              view_count: 1,
            },
          ],
        },
        {
          hits: [
            { objectID: "game-2", title: "Other Game" },
            { objectID: "hidden-game", title: "Hidden Game" },
            { objectID: "game-1", title: "Space Game" },
          ],
        },
      ],
    });
    mockGetBrowserAlgoliaSearchClient.mockReturnValue({ search });
    const clientData = await importClientData();

    const result = await clientData.searchGamesAndTopicsClient("game", 4);

    expect(result.topics.map((topic) => topic.forum_topic_id)).toEqual([101]);
    expect(result.games.map((game) => game.id)).toEqual(["game-2", "game-1"]);
  });
});
