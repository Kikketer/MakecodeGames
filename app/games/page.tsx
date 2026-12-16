import { Suspense } from "react";
import { loadStaticGameData } from "@/lib/static-games";
import type { StaticGame } from "@/app/games/types";
import { GamesPageClient } from "./components/GamesPageClient";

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
    <Suspense>
      <GamesPageClient newest={newest} hot={hot} trending={trending} jams={data.jams} />
    </Suspense>
  );
}
