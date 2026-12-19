"use client";

import { useState } from "react";
import type { ExtensionVisual } from "@/content/extensions/types";

const KIND_LABELS: Record<ExtensionVisual["kind"], string> = {
  "forum-image": "forum",
  "makecode-demo": "demo",
  "readme-image": "README",
  "block-collage": "blocks",
};

function initials(displayName: string): string {
  return displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("") || "EXT";
}

const FALLBACK_BARS = [
  "ml-4 w-11/12 bg-makecode-green",
  "ml-12 w-9/12 bg-makecode-blue",
  "ml-6 w-10/12 bg-makecode-teal",
];

function GeneratedFallback({
  displayName,
  toolCount,
  blockStrings,
}: {
  displayName: string;
  toolCount: number;
  blockStrings: string[];
}) {
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-3 bg-makecode-dark p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-14 w-14 items-center justify-center border-4 border-makecode-yellow bg-makecode-blue font-sans text-xl font-black text-makecode-yellow shadow-[3px_3px_0_#000000]">
          {initials(displayName)}
        </div>
        <div>
          <p className="font-sans text-lg font-black text-makecode-yellow">{displayName}</p>
          <p className="font-sans text-sm font-bold text-white">{toolCount} documented {toolCount === 1 ? "tool" : "tools"}</p>
        </div>
      </div>
      {FALLBACK_BARS.map((barClass, index) => (
        <div
          key={barClass}
          className={`flex h-10 items-center overflow-hidden rounded-lg border-4 border-makecode-white shadow-[4px_4px_0_#000000] ${barClass}`}
        >
          {blockStrings[index] && (
            <span className="truncate px-3 font-sans text-sm font-black text-white">{blockStrings[index]}</span>
          )}
        </div>
      ))}
    </div>
  );
}

export function ExtensionVisualPanel({
  visual,
  displayName,
  toolCount,
  priority = false,
  framed = true,
  blockStrings = [],
}: {
  visual?: ExtensionVisual;
  displayName: string;
  toolCount: number;
  priority?: boolean;
  framed?: boolean;
  blockStrings?: string[];
}) {
  const [failed, setFailed] = useState(false);
  const showImage = visual && !failed;

  return (
    <div className={`relative aspect-[4/3] w-full overflow-hidden bg-makecode-dark ${framed ? "border-b-4 border-makecode-black" : ""}`}>
      {showImage ? (
        <img
          src={visual.url}
          alt={visual.alt}
          loading={priority ? "eager" : "lazy"}
          className="absolute inset-0 h-full w-full object-cover [image-rendering:pixelated]"
          onError={() => setFailed(true)}
        />
      ) : (
        <GeneratedFallback displayName={displayName} toolCount={toolCount} blockStrings={blockStrings} />
      )}
      <span className="absolute right-2 top-2 border-2 border-makecode-black bg-makecode-yellow px-2 py-0.5 font-sans text-xs font-black uppercase text-makecode-black">
        {showImage ? KIND_LABELS[visual.kind] : "blocks"}
      </span>
    </div>
  );
}
