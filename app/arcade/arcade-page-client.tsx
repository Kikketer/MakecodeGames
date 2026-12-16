"use client";

import { useSearchParams } from "next/navigation";
import Tv from "./tv";

export default function ArcadePageClient() {
  const searchParams = useSearchParams();
  const duration = Math.max(1, parseInt(searchParams.get("duration") ?? "60", 10) || 60);
  const gameName = searchParams.get("game") ?? "";
  return <Tv duration={duration} gameName={gameName} />;
}
