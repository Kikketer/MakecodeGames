import { Suspense } from "react";
import { notFound } from "next/navigation";
import { loadStaticGameData } from "@/lib/static-games";
import { AllGamesContent, ALL_GAMES_PAGE_SIZE } from "../../components/AllGamesContent";
import { AllGamesQueryRedirect } from "../../components/AllGamesQueryRedirect";
import { LETTER_SLUGS, gamesForLetter, letterCounts, normalizeLetter } from "../letter-utils";

export function generateStaticParams() {
  return LETTER_SLUGS.map((letter) => ({ letter }));
}

export default async function AllGamesLetterPage({
  params,
}: {
  params: Promise<{ letter: string }>;
}) {
  const { letter: rawLetter } = await params;
  const letter = normalizeLetter(rawLetter);
  if (!letter) notFound();

  const data = loadStaticGameData();
  const games = gamesForLetter(data.games, letter);
  const pageCount = Math.max(1, Math.ceil(games.length / ALL_GAMES_PAGE_SIZE));

  return (
    <>
      <Suspense>
        <AllGamesQueryRedirect letter={letter} pageCount={pageCount} />
      </Suspense>
      <AllGamesContent letter={letter} games={games} counts={letterCounts(data.games)} page={1} />
    </>
  );
}
