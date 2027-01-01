import type { Metadata } from "next";
import Link from "next/link";
import { COMPILER_TOOLS, type CompilerIcon } from "./compiler-tools";

export const metadata: Metadata = {
  title: "Compilers — MakeCode Games",
  description:
    "Compile MakeCode Arcade games from a share link or PNG export into native Linux (x86 or ARM) and Windows executables, Raspberry Pi ELF binaries, or JavaScript for Chromium arcade cabinets.",
};

function ToolIcon({ id }: { id: CompilerIcon }) {
  const common = "h-7 w-7";
  switch (id) {
    case "elf":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="2" y="6" width="20" height="14" rx="2" />
          <path d="M6 6V4M18 6V4" />
          <circle cx="8" cy="14" r="1.5" />
          <circle cx="16" cy="14" r="1.5" />
          <path d="M2 10h20" />
        </svg>
      );
    case "desktop":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <path d="M8 21h8M12 16v5" />
        </svg>
      );
    case "arm":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="6" y="6" width="12" height="12" rx="1" />
          <rect x="9" y="9" width="6" height="6" />
          <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
        </svg>
      );
    case "windows":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="8" height="8" />
          <rect x="13" y="3" width="8" height="8" />
          <rect x="3" y="13" width="8" height="8" />
          <rect x="13" y="13" width="8" height="8" />
        </svg>
      );
    case "repo-to-png":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
      );
    case "js":
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
          <path d="M9 2h6M12 2v20" />
        </svg>
      );
    default:
      return null;
  }
}

function ArrowIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  );
}

export default function CompilersPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <section className="flex flex-col items-center gap-4 py-8 text-center">
        <h1 className="font-sans text-4xl font-extrabold tracking-tight text-makecode-yellow">
          Compile Your Game
        </h1>
        <p className="max-w-2xl font-sans text-lg text-makecode-tan">
          Turn a MakeCode Arcade share link or PNG export into something your arcade cabinet
          (or computer) can run. Pick the compiler that matches your setup —
          each one links to the guide for installing and running it.
        </p>
      </section>

      <section className="flex flex-col gap-4">
        {COMPILER_TOOLS.map((tool) => (
          <article
            key={tool.id}
            className="relative flex w-full items-center gap-5 border-4 border-makecode-black bg-makecode-blue p-4 shadow-[4px_4px_0_#000000] transition hover:border-makecode-cyan focus-within:ring-2 focus-within:ring-makecode-yellow"
          >
            <div className="flex h-16 w-16 shrink-0 items-center justify-center border-4 border-makecode-black bg-makecode-white text-makecode-black">
              <ToolIcon id={tool.icon} />
            </div>
            <div className="flex flex-1 flex-col">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-sans text-lg font-bold text-makecode-yellow">
                  {tool.title}
                </h2>
                <Link
                  href={tool.href}
                  className="focus:outline-none after:absolute after:inset-0"
                >
                  <span className="sr-only">Open {tool.title}</span>
                  <span className="text-makecode-cyan">
                    <ArrowIcon />
                  </span>
                </Link>
              </div>
              <p className="font-sans text-sm text-white">{tool.description}</p>
              <p className="mt-1 font-sans text-xs text-makecode-tan">
                <span className="font-bold">Output:</span> {tool.output}
              </p>
              {tool.docs.length > 0 && (
                <p className="relative z-10 mt-1 flex flex-wrap gap-x-3 font-sans text-xs">
                  <span className="font-bold text-makecode-tan">Setup guides:</span>
                  {tool.docs.map((doc) => (
                    <a
                      key={doc.href}
                      href={doc.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-makecode-cyan hover:underline"
                    >
                      {doc.label}
                    </a>
                  ))}
                </p>
              )}
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
