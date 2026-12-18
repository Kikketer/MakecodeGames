"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { GameWithStats } from "@/app/games/types";
import { loadBrowserGameData, searchGamesAndTopicsClient } from "@/lib/game-client-data";
import { GameCard } from "./GameCard";

export function SearchPageClient() {
  const searchParams = useSearchParams();
  const query = (searchParams.get("q") || "").trim();
  const topicId = Number(searchParams.get("topic") || 0) || undefined;
  const resultKey = `${topicId || "query"}:${query}`;
  const [result, setResult] = useState<{
    key: string;
    games: GameWithStats[];
    topicTitle: string | null;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (topicId) {
        const data = await loadBrowserGameData();
        const topic = data.topics.find((item) => item.forum_topic_id === topicId);
        return {
          topicTitle: topic?.title || `Topic ${topicId}`,
          games: data.games
            .filter((game) => game.forum_topic_ids.includes(topicId))
            .sort((a, b) => b.hot_score - a.hot_score)
            .slice(0, 50),
        };
      }
      if (query) {
        const result = await searchGamesAndTopicsClient(query, 1000);
        return { topicTitle: null, games: result.games };
      }
      return { topicTitle: null, games: [] };
    };

    load()
      .then((value) => {
        if (!cancelled) setResult({ key: resultKey, ...value });
      })
      .catch(() => {
        if (!cancelled) setResult({ key: resultKey, games: [], topicTitle: null });
      });

    return () => {
      cancelled = true;
    };
  }, [query, topicId, resultKey]);

  const currentResult = result?.key === resultKey ? result : null;
  const games = currentResult?.games || [];
  const topicTitle = currentResult?.topicTitle || null;
  const loading = Boolean((topicId || query) && !currentResult);

  return (
    <main className="flex flex-1 flex-col gap-6 bg-makecode-dark px-6 py-6">
      <Link
        href="/games"
        className="w-fit border-2 border-makecode-black bg-makecode-cyan px-4 py-2 font-sans text-sm font-bold text-makecode-black hover:bg-makecode-yellow"
      >
        Back to games
      </Link>

      {topicId ? (
        <>
          <h2 className="font-sans text-2xl font-bold text-makecode-yellow">
            Games from topic: {topicTitle || `Topic ${topicId}`}
          </h2>
          {loading ? (
            <p className="font-sans text-white">Loading…</p>
          ) : games.length > 0 ? (
            <div className="flex flex-wrap gap-4">
              {games.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          ) : (
            <p className="font-sans text-white">Nothing found</p>
          )}
        </>
      ) : query ? (
        <>
          <h2 className="font-sans text-2xl font-bold text-makecode-yellow">
            Results for &quot;{query}&quot;
          </h2>
          {loading ? (
            <p className="font-sans text-white">Searching…</p>
          ) : games.length > 0 ? (
            <div className="flex flex-wrap gap-4">
              {games.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          ) : (
            <p className="font-sans text-white">Nothing found</p>
          )}
        </>
      ) : (
        <p className="font-sans text-white">Enter a search query above to find games.</p>
      )}
    </main>
  );
}
