import { Suspense } from "react";
import DesktopRedirect from "./desktop-redirect";

/** Legacy combined native compiler URL; each target now has its own route. */
export default function DesktopPage() {
  return (
    <Suspense>
      <DesktopRedirect />
    </Suspense>
  );
}
