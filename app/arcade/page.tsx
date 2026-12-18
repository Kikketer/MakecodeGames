import { Suspense } from "react";
import ArcadePageClient from "./arcade-page-client";

export default function ArcadePage() {
  return (
    <Suspense>
      <ArcadePageClient />
    </Suspense>
  );
}
