import { readFileSync } from "fs";
import { join } from "path";
import type { StaticGameData } from "@/app/games/types";

export const EMPTY_STATIC_GAME_DATA: StaticGameData = {
  generatedAt: "",
  jams: [],
  topics: [],
  games: [],
};

/**
 * Reads the full build-time game snapshot used to prerender data-driven pages.
 * Browser search uses the smaller /data/search.json snapshot instead.
 */
export function loadStaticGameData(): StaticGameData {
  try {
    const path = join(process.cwd(), "public", "data", "games.json");
    return JSON.parse(readFileSync(path, "utf8")) as StaticGameData;
  } catch {
    return EMPTY_STATIC_GAME_DATA;
  }
}
