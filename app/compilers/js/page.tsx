import type { Metadata } from "next";
import Link from "next/link";
import JsCompiler from "./js-compiler";

export const metadata: Metadata = {
  title: "Compile to Game.js — MakeCode Games",
  description: "Compile a MakeCode Arcade share link or PNG export to a standalone JavaScript game file.",
};

export const maxDuration = 300;

export default function JsCompilerPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-8">
      <div className="flex flex-col gap-6">
        <div>
          <Link
            href="/compilers"
            className="font-sans text-sm font-bold text-makecode-cyan hover:underline"
          >
            ← All compilers
          </Link>
          <h1 className="mt-2 font-sans text-2xl font-bold text-makecode-yellow">
            Compile to Game.js
          </h1>
          <p className="mt-1 font-sans text-sm text-makecode-tan">
            Paste a MakeCode Arcade share link or upload a PNG export to generate a
            standalone JavaScript game file.
          </p>
        </div>
        <JsCompiler />
      </div>
    </main>
  );
}
