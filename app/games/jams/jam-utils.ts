import type { StaticGame } from "@/app/games/types";

export function gamesForJam(games: StaticGame[], jamId: string | undefined, limit = 100): StaticGame[] {
  return games
    .filter((game) => (jamId ? game.jam_ids.includes(jamId) : game.jam_ids.length > 0))
    .sort((a, b) => b.hot_score - a.hot_score)
    .slice(0, limit);
}
