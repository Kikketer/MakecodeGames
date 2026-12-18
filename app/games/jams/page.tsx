import { loadStaticGameData } from "@/lib/static-games";
import { JamGamesView } from "../components/JamGamesView";
import { gamesForJam } from "./jam-utils";

export default function GameJamsPage() {
  const data = loadStaticGameData();
  const activeJam = data.jams[0]?.id;
  const games = gamesForJam(data.games, activeJam);

  return <JamGamesView jams={data.jams} activeJam={activeJam} games={games} />;
}
