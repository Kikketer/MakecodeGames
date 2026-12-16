"use client";

import { useSearchParams } from "next/navigation";
import type { GameWithStats } from "@/app/games/types";
import { CategoryTabs } from "./CategoryTabs";
import { AlphabetIndex } from "./AlphabetIndex";
import { AllGamesPagination } from "./AllGamesPagination";
import { GameCard } from "./GameCard";

const PAGE_SIZE = 20;

type Props = {
  letter: string;
  games: GameWithStats[];
  counts: Record<string, number>;
};

export function AllGamesClient({ letter, games, counts }: Props) {
  const searchParams = useSearchParams();
  const page = Math.max(1, Math.floor(Number(searchParams.get("page")) || 1));
  const start = (page - 1) * PAGE_SIZE;
  const pageGames = games.slice(start, start + PAGE_SIZE);
  const displayLetter = letter === "other" ? "#" : letter;

  return (
    <main className="flex flex-1 flex-col gap-6 bg-makecode-dark px-6 py-6">
      <CategoryTabs active="" allActive />

      <div className="flex flex-col gap-3">
        <h1 className="font-sans text-2xl font-bold text-makecode-yellow">
          All Games — {displayLetter}
        </h1>
        <AlphabetIndex counts={counts} active={letter} />
      </div>

      {pageGames.length > 0 ? (
        <div className="flex flex-wrap gap-4">
          {pageGames.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      ) : (
        <p className="font-sans text-white">No games under {displayLetter}.</p>
      )}

      <AllGamesPagination letter={letter} page={page} total={games.length} limit={PAGE_SIZE} />
    </main>
  );
}
