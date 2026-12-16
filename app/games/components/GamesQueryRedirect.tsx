"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export function GamesQueryRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const category = searchParams.get("category");
    if (!category) return;

    if (category === "game-jams") {
      const jam = searchParams.get("jam");
      router.replace(jam ? `/games/jams/${encodeURIComponent(jam)}` : "/games/jams");
      return;
    }

    router.replace("/games");
  }, [router, searchParams]);

  return null;
}
