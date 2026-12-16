"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

const ROUTES: Record<string, string> = {
  "x86-64": "/compilers/native-x86",
  arm64: "/compilers/native-arm",
  win64: "/compilers/windows",
};

export default function DesktopRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const arch = searchParams.get("arch") || "";
    router.replace(ROUTES[arch] ?? "/compilers");
  }, [router, searchParams]);

  return <p className="font-sans text-white">Redirecting…</p>;
}
