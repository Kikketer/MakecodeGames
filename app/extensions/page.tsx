import type { Metadata } from "next";
import Link from "next/link";
import { extensions } from "@/content/extensions";
import { ExtensionSearch } from "./components/ExtensionSearch";
import { ExtensionVisualPanel } from "./components/ExtensionVisualPanel";

export const metadata: Metadata = {
  title: "MakeCode Arcade Extensions",
  description: "A curated directory of MakeCode Arcade extensions.",
};

export default function ExtensionsPage() {
  return (
    <main className="flex flex-1 flex-col gap-6 bg-makecode-dark px-6 py-6">
      <h2 className="font-sans text-2xl font-bold text-white">MakeCode Arcade Extensions</h2>
      <ExtensionSearch>
        <ul className="grid gap-5 xl:grid-cols-2">
          {extensions.map((extension, index) => (
            <li
              key={`${extension.owner}/${extension.repo}`}
              className="overflow-hidden border-4 border-makecode-yellow bg-makecode-blue shadow-[4px_4px_0_#000000]"
            >
              <div className="flex flex-col sm:flex-row">
                <Link
                  href={`/extensions/${extension.owner}/${extension.repo}`}
                  aria-label={`Open ${extension.displayName} documentation`}
                  className="block border-b-4 border-makecode-black bg-makecode-dark hover:opacity-90 sm:flex sm:w-40 sm:shrink-0 sm:items-center sm:border-b-0 sm:border-r-4 md:w-44"
                >
                  <ExtensionVisualPanel
                    visual={extension.visual}
                    displayName={extension.displayName}
                    toolCount={extension.tools.length}
                    blockStrings={extension.tools
                      .filter((tool) => !tool.deprecated)
                      .slice(0, 3)
                      .map((tool) => tool.blockString)}
                    priority={index < 2}
                    framed={false}
                    compact
                  />
                </Link>
                <div className="min-w-0 flex-1 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <Link
                      href={`/extensions/${extension.owner}/${extension.repo}`}
                      className="font-sans text-xl font-black text-makecode-yellow hover:underline"
                    >
                      {extension.displayName}
                    </Link>
                    <p className="font-sans text-sm font-bold text-makecode-cyan">{extension.owner}</p>
                  </div>
                  <p className="mt-2 font-sans text-white">{extension.description}</p>
                  <p className="mt-3 font-sans text-sm text-makecode-tan">
                    {extension.tools.length} documented {extension.tools.length === 1 ? "tool" : "tools"} ·{" "}
                    <code className="font-mono">{extension.packageSlug}</code>
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </ExtensionSearch>
    </main>
  );
}
