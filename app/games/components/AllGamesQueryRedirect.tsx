"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export function AllGamesQueryRedirect({ letter, pageCount }: { letter: string; pageCount: number }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const rawPage = searchParams.get("page");
    if (!rawPage) return;

    const parsed = Math.floor(Number(rawPage));
    const page = Number.isFinite(parsed) ? parsed : 1;
    const clamped = Math.min(Math.max(1, page), Math.max(1, pageCount));
    const basePath = `/games/all/${letter}`;
    router.replace(clamped === 1 ? basePath : `${basePath}/page/${clamped}`);
  }, [letter, pageCount, router, searchParams]);

  return null;
}
