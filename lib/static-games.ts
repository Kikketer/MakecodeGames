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
 * Reads the build-time game snapshot. The same JSON is copied into the static
 * export and is also fetched by client components at /data/games.json.
 */
export function loadStaticGameData(): StaticGameData {
  try {
    const path = join(process.cwd(), "public", "data", "games.json");
    return JSON.parse(readFileSync(path, "utf8")) as StaticGameData;
  } catch {
    return EMPTY_STATIC_GAME_DATA;
  }
}
