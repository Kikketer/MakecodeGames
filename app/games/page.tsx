import { Suspense } from "react";
import { loadStaticGameData } from "@/lib/static-games";
import type { StaticGame } from "@/app/games/types";
import { CategoryTabs } from "./components/CategoryTabs";
import { GameRow } from "./components/GameRow";
import { GamesQueryRedirect } from "./components/GamesQueryRedirect";

function topGames(games: StaticGame[], key: "sort_date" | "hot_score" | "trending_score", limit = 10) {
  return [...games]
    .sort((a, b) => {
      if (key === "sort_date") {
        return new Date(b.sort_date).getTime() - new Date(a.sort_date).getTime();
      }
      return b[key] - a[key];
    })
    .slice(0, limit);
}

export default function GamesPage() {
  const data = loadStaticGameData();
  const newest = topGames(data.games, "sort_date");
  const hot = topGames(data.games, "hot_score");
  const trending = topGames(data.games, "trending_score");

  return (
    <>
      <Suspense>
        <GamesQueryRedirect />
      </Suspense>
      <main className="flex flex-1 flex-col gap-6 bg-makecode-dark px-6 py-6">
        <CategoryTabs active="all" />
        <div className="flex flex-col gap-8">
          <GameRow title="Newest" games={newest} />
          <GameRow title="Hot" games={hot} />
          <GameRow title="Trending" games={trending} />
        </div>
      </main>
    </>
  );
}
