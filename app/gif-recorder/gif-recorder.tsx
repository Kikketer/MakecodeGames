"use client";

import { useEffect, useRef, useState } from "react";
import { applyPalette, GIFEncoder, quantize } from "gifenc";
import GamePreview from "@/app/compilers/png-to-js/game-preview";
import { useTurnstile } from "@/lib/use-turnstile";
import { makeCodeCompiledJsUrl, parseMakeCodeShareId, rewriteGameJsRuntimeMeta } from "@/lib/share-game-js";

const GIF_WIDTH = 320;
const GIF_HEIGHT = 240;
const FPS = 12;
const DURATION_MS = 6000;

type Phase = "idle" | "loading" | "ready" | "recording" | "encoding" | "done" | "error";

interface ArcadeVersion {
  simulator: string;
  simUrl: string;
  cdnUrl: string;
  targetVersion: string;
}

function getGameCanvas(iframe: HTMLIFrameElement | null): HTMLCanvasElement {
  const canvas = iframe?.contentDocument?.querySelector<HTMLCanvasElement>("#game-screen");
  if (!canvas) throw new Error("The simulator canvas is not available yet.");
  if (!canvas.width || !canvas.height) throw new Error("The simulator canvas has not initialized yet.");
  return canvas;
}

async function captureFrames(source: HTMLCanvasElement): Promise<ImageData[]> {
  const captureCanvas = document.createElement("canvas");
  captureCanvas.width = GIF_WIDTH;
  captureCanvas.height = GIF_HEIGHT;
  const context = captureCanvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Could not create the GIF capture canvas.");
  context.imageSmoothingEnabled = false;

  const frames: ImageData[] = [];
  const frameDelay = 1000 / FPS;
  const startedAt = performance.now();

  return new Promise((resolve, reject) => {
    const captureFrame = () => {
      try {
        const elapsed = performance.now() - startedAt;
        if (elapsed >= DURATION_MS) {
          resolve(frames);
          return;
        }

        context.drawImage(source, 0, 0, GIF_WIDTH, GIF_HEIGHT);
        frames.push(context.getImageData(0, 0, GIF_WIDTH, GIF_HEIGHT));

        const nextFrameAt = startedAt + frames.length * frameDelay;
        window.setTimeout(captureFrame, Math.max(0, nextFrameAt - performance.now()));
      } catch (error) {
        reject(error);
      }
    };
    captureFrame();
  });
}

function buildSharedPalette(frames: ImageData[]): number[][] {
  const pixelsPerFrame = GIF_WIDTH * GIF_HEIGHT;
  const sampleStride = 4;
  const sampleCount = Math.ceil(pixelsPerFrame / sampleStride);
  const samples = new Uint8Array(frames.length * sampleCount * 4);
  let output = 0;

  for (const frame of frames) {
    for (let pixel = 0; pixel < pixelsPerFrame; pixel += sampleStride) {
      const input = pixel * 4;
      samples[output++] = frame.data[input];
      samples[output++] = frame.data[input + 1];
      samples[output++] = frame.data[input + 2];
      samples[output++] = frame.data[input + 3];
    }
  }

  return quantize(samples, 256);
}

async function encodeGif(frames: ImageData[]): Promise<Uint8Array> {
  const gif = GIFEncoder();
  const delay = Math.round(1000 / FPS);
  const palette = buildSharedPalette(frames);

  for (let index = 0; index < frames.length; index++) {
    const frame = frames[index];
    const indexed = applyPalette(frame.data, palette);
    gif.writeFrame(indexed, GIF_WIDTH, GIF_HEIGHT, { palette: index === 0 ? palette : undefined, delay });

    if (index % 8 === 0) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    }
  }

  gif.finish();
  return gif.bytes();
}

function isPngFile(file: File): boolean {
  return file.name.toLowerCase().endsWith(".png") || file.type === "image/png";
}

function isJsFile(file: File): boolean {
  return file.name.toLowerCase().endsWith(".js") || file.type.includes("javascript");
}

export default function GifRecorder() {
  const turnstile = useTurnstile();
  const [phase, setPhase] = useState<Phase>("idle");
  const [jsCode, setJsCode] = useState("");
  const [sourceName, setSourceName] = useState("game");
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [arcadeVersion, setArcadeVersion] = useState<ArcadeVersion | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/arcade-version.json")
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (data) setArcadeVersion(data as ArcadeVersion);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  const clearDownload = () => {
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    setDownloadUrl(null);
  };

  const loadCompiledCode = (code: string, name: string) => {
    clearDownload();
    setError(null);
    setSourceName(name.replace(/[^a-zA-Z0-9_-]/g, "_") || "game");
    setJsCode(code);
    setPhase("ready");
    setLoadingMessage("");
  };

  const failLoad = (message: string) => {
    setError(message);
    setPhase("error");
    setLoadingMessage("");
  };

  const compilePng = async (file: File) => {
    if (!turnstile.ready) {
      failLoad("Complete the human verification before compiling a PNG.");
      return;
    }

    setPhase("loading");
    setLoadingMessage(`Compiling ${file.name} to standalone JavaScript…`);
    setError(null);

    const form = new FormData();
    form.append("png", file);
    if (turnstile.token) form.append("turnstileToken", turnstile.token);
    if (arcadeVersion) {
      form.append("simUrl", new URL(arcadeVersion.simUrl, window.location.origin).toString());
      form.append("cdnUrl", new URL(arcadeVersion.cdnUrl, window.location.origin).toString());
    }

    try {
      const response = await fetch("/api/compile-js", { method: "POST", body: form });
      if (!response.ok) {
        let message = `PNG compile failed with HTTP ${response.status}`;
        try {
          const body = (await response.json()) as { error?: string };
          if (body.error) message = body.error;
        } catch {}
        throw new Error(message);
      }
      const projectName = response.headers.get("X-Project-Name") ?? file.name.replace(/\.png$/i, "");
      loadCompiledCode(await response.text(), projectName);
    } catch (compileError) {
      failLoad(compileError instanceof Error ? compileError.message : String(compileError));
    } finally {
      turnstile.reset();
    }
  };

  const loadFile = async (file: File) => {
    if (isJsFile(file)) {
      loadCompiledCode(await file.text(), file.name.replace(/\.js$/i, ""));
      return;
    }
    if (isPngFile(file)) {
      await compilePng(file);
      return;
    }
    failLoad("Choose a MakeCode Arcade PNG or a standalone .js file.");
  };

  const loadShareUrl = async () => {
    const shareId = parseMakeCodeShareId(shareUrl);
    if (!shareId) {
      failLoad("Enter a valid arcade.makecode.com or makecode.com share URL.");
      return;
    }

    setPhase("loading");
    setLoadingMessage("Downloading the compiled share project…");
    setError(null);

    try {
      const response = await fetch(makeCodeCompiledJsUrl(shareId));
      if (!response.ok) throw new Error(`MakeCode returned HTTP ${response.status} for that share project.`);
      const payload = (await response.json()) as { js?: unknown };
      if (typeof payload.js !== "string" || !payload.js) {
        throw new Error("MakeCode did not return compiled JavaScript for that share project.");
      }

      const code = arcadeVersion
        ? rewriteGameJsRuntimeMeta(payload.js, {
            cdnUrl: new URL(arcadeVersion.cdnUrl, window.location.origin).toString(),
            targetVersion: arcadeVersion.targetVersion,
          })
        : payload.js;
      loadCompiledCode(code, shareId);
    } catch (shareError) {
      failLoad(shareError instanceof Error ? shareError.message : String(shareError));
    }
  };

  const loadSelectedSource = async () => {
    if (phase === "loading") return;
    if (shareUrl.trim() && selectedFile) {
      failLoad("Use either a share URL or a file, not both.");
      return;
    }
    if (shareUrl.trim()) {
      await loadShareUrl();
      return;
    }
    if (selectedFile) {
      await loadFile(selectedFile);
      return;
    }
    failLoad("Paste a share URL or choose a PNG/.js file first.");
  };

  const reset = () => {
    clearDownload();
    setJsCode("");
    setSourceName("game");
    setError(null);
    setShareUrl("");
    setSelectedFile(null);
    setLoadingMessage("");
    setPhase("idle");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const startRecording = async () => {
    if (!jsCode || phase === "recording" || phase === "encoding") return;

    try {
      const iframe = iframeRef.current;
      const source = getGameCanvas(iframe);
      setError(null);
      setPhase("recording");
      iframe?.focus();
      iframe?.contentWindow?.focus();
      source.focus();
      const frames = await captureFrames(source);

      setPhase("encoding");
      const bytes = await encodeGif(frames);
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "image/gif" });
      clearDownload();
      setDownloadUrl(URL.createObjectURL(blob));
      setPhase("done");
    } catch (captureError) {
      setError(captureError instanceof Error ? captureError.message : String(captureError));
      setPhase("error");
    }
  };

  const busy = phase === "loading" || phase === "recording" || phase === "encoding";
  const pngNeedsVerification = selectedFile !== null && isPngFile(selectedFile) && !shareUrl.trim();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-sans text-2xl font-bold text-makecode-yellow">Extension cover-art recorder</h1>
        <p className="mt-1 font-sans text-sm text-makecode-tan">
          Hidden client-side utility: paste a MakeCode share URL or provide an Arcade PNG, play to the moment you want
          to capture, then record six seconds as a 320×240 GIF. Existing standalone .js files still work.
        </p>
      </div>

      <div className="rounded-xl border-4 border-makecode-yellow bg-makecode-blue p-5 shadow-[4px_4px_0_#000000]">
        {!jsCode ? (
          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-1">
              <span className="font-sans text-sm font-bold text-makecode-white">MakeCode share URL</span>
              <input
                type="url"
                value={shareUrl}
                onChange={(event) => setShareUrl(event.target.value)}
                placeholder="https://arcade.makecode.com/S12345-67890-12345-67890"
                disabled={busy}
                className="rounded-lg border-4 border-makecode-black bg-makecode-white px-3 py-2 font-mono text-sm text-makecode-black placeholder:text-makecode-tan disabled:opacity-50"
              />
            </label>

            <div className="flex items-center gap-3 font-sans text-xs font-bold uppercase text-makecode-tan">
              <span className="h-0.5 flex-1 bg-makecode-tan" />
              or
              <span className="h-0.5 flex-1 bg-makecode-tan" />
            </div>

            <div
              className="cursor-pointer rounded-lg border-4 border-dashed border-makecode-black bg-makecode-white p-8 text-center hover:border-makecode-teal"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                setSelectedFile(event.dataTransfer.files[0] ?? null);
              }}
            >
              <p className="font-sans text-sm font-bold text-makecode-brown">
                {selectedFile ? selectedFile.name : "Drop a MakeCode PNG or standalone .js here, or click to browse"}
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".png,.js,image/png,text/javascript,application/javascript"
                className="hidden"
                onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
              />
            </div>

            {pngNeedsVerification && turnstile.widget}

            <button
              onClick={() => void loadSelectedSource()}
              disabled={busy || (!shareUrl.trim() && !selectedFile) || (pngNeedsVerification && !turnstile.ready)}
              className="rounded-lg border-4 border-makecode-black bg-makecode-cyan px-4 py-2 font-sans text-sm font-bold text-makecode-black transition-colors hover:bg-makecode-yellow disabled:cursor-not-allowed disabled:opacity-50"
            >
              {phase === "loading" ? "Loading…" : "Load game"}
            </button>

            {loadingMessage && <p className="font-sans text-sm font-bold text-makecode-white">{loadingMessage}</p>}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="relative">
              <GamePreview code={jsCode} iframeRef={iframeRef} version={arcadeVersion} onError={(message) => {
                setError(message);
                setPhase("error");
              }} />
              {phase === "recording" && (
                <div className="absolute right-3 top-3 border-2 border-makecode-black bg-red-600 px-2 py-1 font-sans text-xs font-black uppercase text-white">
                  recording
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => void startRecording()}
                disabled={busy}
                className="flex-1 rounded-lg border-4 border-makecode-black bg-makecode-cyan px-4 py-2 font-sans text-sm font-bold text-makecode-black transition-colors hover:bg-makecode-yellow disabled:cursor-not-allowed disabled:opacity-50"
              >
                {phase === "recording" ? "Recording…" : phase === "encoding" ? "Encoding GIF…" : "Record next 6 seconds"}
              </button>
              {downloadUrl && phase === "done" && (
                <a
                  href={downloadUrl}
                  download={`${sourceName}-cover.gif`}
                  className="flex-1 rounded-lg border-4 border-makecode-black bg-makecode-green px-4 py-2 text-center font-sans text-sm font-bold text-makecode-black transition-colors hover:bg-makecode-teal"
                >
                  Download GIF
                </a>
              )}
              <button
                onClick={reset}
                disabled={busy}
                className="rounded-lg border-4 border-makecode-black bg-makecode-white px-4 py-2 font-sans text-sm font-bold text-makecode-black disabled:opacity-50"
              >
                Load another game
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="border-2 border-makecode-black bg-makecode-dark p-4 font-sans text-sm text-white">
        <p className="font-bold text-makecode-yellow">Capture flow</p>
        <ol className="mt-2 list-decimal pl-5">
          <li>Load a share URL, MakeCode PNG, or existing standalone .js file.</li>
          <li>Wait for the simulator to finish loading, then click inside it once if the game needs input focus.</li>
          <li>Play until you reach the exact moment you want the cover art to start.</li>
          <li>Press record; capture starts immediately. Keep playing for six seconds and encoding starts automatically afterward.</li>
        </ol>
      </div>

      {error && (
        <div className="border-4 border-makecode-black bg-makecode-pink p-4 font-sans text-sm font-bold text-makecode-black">
          {error}
        </div>
      )}
    </div>
  );
}
