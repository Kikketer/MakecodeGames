import type { Metadata } from "next";
import GifRecorder from "./gif-recorder";

export const metadata: Metadata = {
  title: "GIF Recorder — MakeCode Games",
  description: "Record MakeCode Arcade gameplay GIF cover art.",
  robots: { index: false, follow: false },
};

export default function GifRecorderPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-8">
      <GifRecorder />
    </main>
  );
}
