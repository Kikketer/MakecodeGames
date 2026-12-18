import { notFound } from "next/navigation";
import { loadStaticGameData } from "@/lib/static-games";
import { AllGamesContent, ALL_GAMES_PAGE_SIZE } from "../../../../components/AllGamesContent";
import { LETTER_SLUGS, gamesForLetter, letterCounts, normalizeLetter } from "../../../letter-utils";

export function generateStaticParams() {
  const data = loadStaticGameData();
  const params: { letter: string; page: string }[] = [];

  for (const slug of LETTER_SLUGS) {
    const letter = normalizeLetter(slug);
    if (!letter) continue;
    const pageCount = Math.max(1, Math.ceil(gamesForLetter(data.games, letter).length / ALL_GAMES_PAGE_SIZE));
    for (let page = 2; page <= pageCount; page++) {
      params.push({ letter: slug, page: String(page) });
    }
  }

  // output:export rejects a dynamic route whose generateStaticParams result is empty.
  return params.length > 0 ? params : [{ letter: "other", page: "2" }];
}

export default async function AllGamesLetterPageNumber({
  params,
}: {
  params: Promise<{ letter: string; page: string }>;
}) {
  const { letter: rawLetter, page: rawPage } = await params;
  const letter = normalizeLetter(rawLetter);
  if (!letter || !/^\d+$/.test(rawPage)) notFound();

  const page = Number(rawPage);
  const data = loadStaticGameData();
  const games = gamesForLetter(data.games, letter);
  return <AllGamesContent letter={letter} games={games} counts={letterCounts(data.games)} page={page} />;
}
