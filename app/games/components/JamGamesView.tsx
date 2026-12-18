import type { GameJam, GameWithStats } from "@/app/games/types";
import { CategoryTabs } from "./CategoryTabs";
import { JamSelector } from "./JamSelector";
import { GameJamList } from "./GameJamList";

export function JamGamesView({
  jams,
  activeJam,
  games,
}: {
  jams: GameJam[];
  activeJam?: string;
  games: GameWithStats[];
}) {
  return (
    <main className="flex flex-1 flex-col gap-6 bg-makecode-dark px-6 py-6">
      <CategoryTabs active="game-jams" />
      <JamSelector jams={jams} activeJam={activeJam} />
      {games.length > 0 ? (
        <GameJamList games={games} />
      ) : (
        <p className="font-sans text-white">No games found for this jam.</p>
      )}
    </main>
  );
}
