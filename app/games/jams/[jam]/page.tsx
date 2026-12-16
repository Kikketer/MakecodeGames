import { loadStaticGameData } from "@/lib/static-games";
import { JamGamesView } from "../../components/JamGamesView";
import { gamesForJam } from "../jam-utils";

export function generateStaticParams() {
  const data = loadStaticGameData();
  const params = data.jams.map((jam) => ({ jam: jam.id }));
  // output:export rejects a dynamic route whose generateStaticParams result is empty.
  return params.length > 0 ? params : [{ jam: "empty" }];
}

export default async function GameJamPage({
  params,
}: {
  params: Promise<{ jam: string }>;
}) {
  const { jam: activeJam } = await params;
  const data = loadStaticGameData();
  return <JamGamesView jams={data.jams} activeJam={activeJam} games={gamesForJam(data.games, activeJam)} />;
}
