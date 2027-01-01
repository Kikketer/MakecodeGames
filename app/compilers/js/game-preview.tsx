"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { parseGameJsMeta } from "@/lib/parse-game-meta";

interface ArcadeVersion {
  simulator: string;
  simUrl: string;
  cdnUrl: string;
  targetVersion: string;
}

interface GamePreviewProps {
  code: string;
  version?: ArcadeVersion | null;
  onError?: (message: string) => void;
  iframeRef?: RefObject<HTMLIFrameElement | null>;
}

/**
 * Renders the compiled game.js inside the MakeCode Arcade simulator iframe.
 *
 * The slim simulator variant vendored under `/simulator/{version}/slim.html`
 * is the shell; the `cdnUrl` / `targetVersion` embedded in the generated
 * game.js (via `parseGameJsMeta`) tell it which runtime to load.
 */
export default function GamePreview({ code, version, onError, iframeRef: externalIframeRef }: GamePreviewProps) {
  const internalIframeRef = useRef<HTMLIFrameElement>(null);
  const iframeRef = externalIframeRef ?? internalIframeRef;
  const [config, setConfig] = useState<ArcadeVersion | null>(null);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    if (version) return;
    fetch("/arcade-version.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setConfig(data as ArcadeVersion);
      })
      .catch(() => {});
  }, [version]);

  const activeVersion = version ?? config;

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe || !activeVersion) return;

    const simulator = activeVersion.simulator ?? activeVersion.targetVersion;
    const defaults = {
      cdnUrl: activeVersion.cdnUrl ?? `https://cdn.makecode.com`,
      targetVersion: activeVersion.targetVersion ?? simulator,
    };

    const meta = parseGameJsMeta(code, defaults);
    let readyTimeout: ReturnType<typeof setTimeout> | null = null;

    const handleMessage = (ev: MessageEvent) => {
      if (ev.data?.type === "ready") {
        if (readyTimeout) {
          clearTimeout(readyTimeout);
          readyTimeout = null;
        }

        const runMsg = {
          type: "run",
          parts: [],
          code,
          partDefinitions: {},
          cdnUrl: meta.cdnUrl,
          version: meta.targetVersion,
          storedState: {},
          frameCounter: 1,
          options: { theme: "green", player: "" },
          id: "game-" + Math.random(),
        };

        iframe.contentWindow?.postMessage(runMsg, "*");
        setTimeout(() => iframe.contentWindow?.postMessage({ type: "mute", mute: false }, "*"), 300);
        // Give the iframe focus so keyboard/gamepad input works.
        setTimeout(() => iframe.focus(), 100);
        window.removeEventListener("message", handleMessage);
      }
    };

    window.addEventListener("message", handleMessage);
    iframe.src = activeVersion.simUrl ?? `/simulator/${simulator}/slim.html`;

    readyTimeout = setTimeout(() => {
      window.removeEventListener("message", handleMessage);
      iframe.src = "";
      onErrorRef.current?.("Simulator did not become ready in time.");
    }, 10000);

    return () => {
      if (readyTimeout) clearTimeout(readyTimeout);
      window.removeEventListener("message", handleMessage);
      iframe.src = "";
    };
  }, [code, activeVersion, iframeRef]);

  if (!activeVersion) {
    return (
      <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-black">
        <div className="flex h-full w-full items-center justify-center text-xs text-makecode-tan">
          Loading simulator…
        </div>
      </div>
    );
  }

  return (
    <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-black">
      <iframe
        ref={iframeRef}
        className="h-full w-full"
        allow="autoplay; fullscreen"
        title="MakeCode Arcade preview"
      />
    </div>
  );
}
