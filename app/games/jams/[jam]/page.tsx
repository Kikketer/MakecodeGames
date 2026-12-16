import { notFound } from "next/navigation";
import { loadStaticGameData } from "@/lib/static-games";
import { JamGamesView } from "../../components/JamGamesView";
import { gamesForJam } from "../jam-utils";

export function generateStaticParams() {
  const data = loadStaticGameData();
  return data.jams.map((jam) => ({ jam: jam.id }));
}

export default async function GameJamPage({
  params,
}: {
  params: Promise<{ jam: string }>;
}) {
  const { jam: activeJam } = await params;
  const data = loadStaticGameData();
  if (!data.jams.some((jam) => jam.id === activeJam)) notFound();

  return <JamGamesView jams={data.jams} activeJam={activeJam} games={gamesForJam(data.games, activeJam)} />;
}
