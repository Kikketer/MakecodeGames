import { Suspense } from "react";
import { notFound } from "next/navigation";
import { loadStaticGameData } from "@/lib/static-games";
import { AllGamesClient } from "../../components/AllGamesClient";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const VALID_LETTERS = new Set([...LETTERS, "other"]);

export function generateStaticParams() {
  return [...LETTERS, "other"].map((letter) => ({ letter }));
}

function letterForTitle(title: string): string {
  const first = title.charAt(0).toUpperCase();
  return first >= "A" && first <= "Z" ? first : "other";
}

export default async function AllGamesLetterPage({
  params,
}: {
  params: Promise<{ letter: string }>;
}) {
  const { letter: rawLetter } = await params;
  const letter = rawLetter === "other" ? "other" : rawLetter.toUpperCase();
  if (!VALID_LETTERS.has(letter)) notFound();

  const data = loadStaticGameData();
  const counts: Record<string, number> = Object.fromEntries(
    [...LETTERS, "other"].map((key) => [key, 0]),
  );
  for (const game of data.games) counts[letterForTitle(game.title)]++;

  const games = data.games.filter((game) => letterForTitle(game.title) === letter);

  return (
    <Suspense>
      <AllGamesClient letter={letter} games={games} counts={counts} />
    </Suspense>
  );
}
