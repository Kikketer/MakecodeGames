import type { StaticGame } from "@/app/games/types";

export const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
export const LETTER_SLUGS = [
  ...LETTERS,
  ...LETTERS.map((letter) => letter.toLowerCase()),
  "other",
];

const VALID_LETTERS = new Set([...LETTERS, "other"]);

export function normalizeLetter(rawLetter: string): string | null {
  const letter = rawLetter === "other" ? "other" : rawLetter.toUpperCase();
  return VALID_LETTERS.has(letter) ? letter : null;
}

export function letterForTitle(title: string): string {
  const first = title.charAt(0).toUpperCase();
  return first >= "A" && first <= "Z" ? first : "other";
}

export function letterCounts(games: StaticGame[]): Record<string, number> {
  const counts: Record<string, number> = Object.fromEntries(
    [...LETTERS, "other"].map((key) => [key, 0]),
  );
  for (const game of games) counts[letterForTitle(game.title)]++;
  return counts;
}

export function gamesForLetter(games: StaticGame[], letter: string): StaticGame[] {
  return games.filter((game) => letterForTitle(game.title) === letter);
}
