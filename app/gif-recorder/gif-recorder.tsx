"use client";

import { useEffect, useRef, useState } from "react";
import { applyPalette, GIFEncoder, quantize } from "gifenc";
import GamePreview from "@/app/compilers/png-to-js/game-preview";

const GIF_WIDTH = 320;
const GIF_HEIGHT = 240;
const FPS = 12;
const DURATION_MS = 6000;
const COUNTDOWN_SECONDS = 3;

type Phase = "idle" | "ready" | "countdown" | "recording" | "encoding" | "done" | "error";

function wait(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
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

export default function GifRecorder() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [jsCode, setJsCode] = useState("");
  const [sourceName, setSourceName] = useState("game");
  const [countdown, setCountdown] = useState<number | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  const loadFile = async (file: File | null | undefined) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".js")) {
      setError("Choose a standalone .js file exported by the PNG → Game.js compiler.");
      setPhase("error");
      return;
    }

    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
      setDownloadUrl(null);
    }
    setError(null);
    setSourceName(file.name.replace(/\.js$/i, ""));
    setJsCode(await file.text());
    setPhase("ready");
  };

  const reset = () => {
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    setDownloadUrl(null);
    setJsCode("");
    setSourceName("game");
    setCountdown(null);
    setError(null);
    setPhase("idle");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const startRecording = async () => {
    if (!jsCode || phase === "countdown" || phase === "recording" || phase === "encoding") return;

    try {
      const source = getGameCanvas(iframeRef.current);
      setError(null);
      setPhase("countdown");

      for (let value = COUNTDOWN_SECONDS; value >= 1; value--) {
        setCountdown(value);
        iframeRef.current?.focus();
        await wait(1000);
      }
      setCountdown(null);

      iframeRef.current?.focus();
      setPhase("recording");
      const frames = await captureFrames(source);

      setPhase("encoding");
      const bytes = await encodeGif(frames);
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "image/gif" });
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
      setDownloadUrl(URL.createObjectURL(blob));
      setPhase("done");
    } catch (captureError) {
      setCountdown(null);
      setError(captureError instanceof Error ? captureError.message : String(captureError));
      setPhase("error");
    }
  };

  const busy = phase === "countdown" || phase === "recording" || phase === "encoding";

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-sans text-2xl font-bold text-makecode-yellow">Extension cover-art recorder</h1>
        <p className="mt-1 font-sans text-sm text-makecode-tan">
          Hidden client-side utility: load a standalone game.js file, press record, play during the countdown and capture window,
          then download a 320×240 six-second GIF.
        </p>
      </div>

      <div className="rounded-xl border-4 border-makecode-yellow bg-makecode-blue p-5 shadow-[4px_4px_0_#000000]">
        {!jsCode ? (
          <div
            className="cursor-pointer rounded-lg border-4 border-dashed border-makecode-black bg-makecode-white p-10 text-center hover:border-makecode-teal"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              void loadFile(event.dataTransfer.files[0]);
            }}
          >
            <p className="font-sans text-sm font-bold text-makecode-brown">
              Drop a standalone .js game here, or click to browse
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".js,text/javascript,application/javascript"
              className="hidden"
              onChange={(event) => void loadFile(event.target.files?.[0])}
            />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="relative">
              <GamePreview code={jsCode} iframeRef={iframeRef} onError={(message) => {
                setError(message);
                setPhase("error");
              }} />
              {countdown !== null && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                  <span className="border-4 border-makecode-black bg-makecode-yellow px-6 py-3 font-sans text-6xl font-black text-makecode-black">
                    {countdown}
                  </span>
                </div>
              )}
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
                {phase === "countdown" ? "Get ready…" : phase === "recording" ? "Recording…" : phase === "encoding" ? "Encoding GIF…" : "Record 6-second GIF"}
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
          <li>Wait for the simulator to finish loading, then click inside it once if the game needs input focus.</li>
          <li>Press record. The countdown gives you three seconds to position the game.</li>
          <li>Keep playing for six seconds; encoding starts automatically afterward.</li>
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
