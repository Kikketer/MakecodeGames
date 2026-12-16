"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { GameJam, GameWithStats } from "@/app/games/types";
import { loadBrowserGameData } from "@/lib/game-client-data";
import { CategoryTabs } from "./CategoryTabs";
import { JamSelector } from "./JamSelector";
import { GameRow } from "./GameRow";
import { GameJamList } from "./GameJamList";

type Props = {
  newest: GameWithStats[];
  hot: GameWithStats[];
  trending: GameWithStats[];
  jams: GameJam[];
};

export function GamesPageClient({ newest, hot, trending, jams }: Props) {
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category") || "all";
  const requestedJam = searchParams.get("jam") || undefined;
  const isJam = activeCategory === "game-jams";
  const [jamResult, setJamResult] = useState<{ key: string; games: GameWithStats[] } | null>(null);

  const activeJam = requestedJam || jams[0]?.id;
  const jamKey = activeJam || "all-jams";

  useEffect(() => {
    if (!isJam) return;
    let cancelled = false;
    loadBrowserGameData()
      .then((data) => {
        if (cancelled) return;
        const games = data.games
          .filter((game) => (activeJam ? game.jam_ids.includes(activeJam) : game.jam_ids.length > 0))
          .sort((a, b) => b.hot_score - a.hot_score)
          .slice(0, 100);
        setJamResult({ key: jamKey, games });
      })
      .catch(() => {
        if (!cancelled) setJamResult({ key: jamKey, games: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [activeJam, isJam, jamKey]);

  const currentJamResult = jamResult?.key === jamKey ? jamResult : null;
  const loadingJam = isJam && !currentJamResult;
  const jamGames = currentJamResult?.games || [];

  if (isJam) {
    return (
      <main className="flex flex-1 flex-col gap-6 bg-makecode-dark px-6 py-6">
        <CategoryTabs active={activeCategory} />
        <JamSelector jams={jams} activeJam={activeJam} />
        {loadingJam ? (
          <p className="font-sans text-white">Loading jam games…</p>
        ) : jamGames.length > 0 ? (
          <GameJamList games={jamGames} />
        ) : (
          <p className="font-sans text-white">No games found for this jam.</p>
        )}
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col gap-6 bg-makecode-dark px-6 py-6">
      <CategoryTabs active={activeCategory} />
      <div className="flex flex-col gap-8">
        <GameRow title="Newest" games={newest} />
        <GameRow title="Hot" games={hot} />
        <GameRow title="Trending" games={trending} />
      </div>
    </main>
  );
}
