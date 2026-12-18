import type { GameWithStats } from "@/app/games/types";
import { CategoryTabs } from "./CategoryTabs";
import { AlphabetIndex } from "./AlphabetIndex";
import { AllGamesPagination } from "./AllGamesPagination";
import { GameCard } from "./GameCard";

export const ALL_GAMES_PAGE_SIZE = 20;

export function AllGamesContent({
  letter,
  games,
  counts,
  page,
}: {
  letter: string;
  games: GameWithStats[];
  counts: Record<string, number>;
  page: number;
}) {
  const displayLetter = letter === "other" ? "#" : letter;
  const pageGames = games.slice((page - 1) * ALL_GAMES_PAGE_SIZE, page * ALL_GAMES_PAGE_SIZE);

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

      <AllGamesPagination letter={letter} page={page} total={games.length} limit={ALL_GAMES_PAGE_SIZE} />
    </main>
  );
}
