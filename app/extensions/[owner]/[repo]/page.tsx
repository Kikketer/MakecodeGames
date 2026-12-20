import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { extensions, getExtension, sortedTools } from "@/content/extensions";
import { ExtensionVisualPanel } from "../../components/ExtensionVisualPanel";

export function generateStaticParams() {
  return extensions.map((extension) => ({
    owner: extension.owner,
    repo: extension.repo,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ owner: string; repo: string }>;
}): Promise<Metadata> {
  const { owner, repo } = await params;
  const extension = getExtension(owner, repo);
  if (!extension) return {};

  return {
    title: `${extension.displayName} - MakeCode Arcade Extension Docs`,
    description: extension.description,
  };
}

export default async function ExtensionOverviewPage({
  params,
}: {
  params: Promise<{ owner: string; repo: string }>;
}) {
  const { owner, repo } = await params;
  const extension = getExtension(owner, repo);
  if (!extension) notFound();
  const tools = sortedTools(extension);

  return (
    <div className="flex flex-col gap-6">
      <div className="overflow-hidden border-4 border-makecode-yellow bg-makecode-blue shadow-[4px_4px_0_#000000]">
        <div className="grid lg:grid-cols-2">
          <div className="border-b-4 border-makecode-black lg:border-b-0 lg:border-r-4">
            <ExtensionVisualPanel
              key={`${owner}/${repo}/${extension.visual?.url ?? "generated"}`}
              visual={extension.visual}
              displayName={extension.displayName}
              toolCount={extension.tools.length}
              blockStrings={extension.tools
                .filter((tool) => !tool.deprecated)
                .slice(0, 3)
                .map((tool) => tool.blockString)}
              priority
              framed={false}
            />
          </div>
          <div className="flex flex-col justify-center gap-4 p-6">
            <p className="font-sans text-white">
              Extensions add new blocks to the MakeCode Arcade toolbox. Copy this string and place
              that in the extensions search box to install, then use the blocks below.
            </p>
            <div className="border-2 border-makecode-black bg-makecode-dark p-4">
              <p className="font-sans text-xs font-bold uppercase tracking-wide text-makecode-tan">
                Extension package
              </p>
              <code className="mt-1 block break-all font-mono text-sm text-makecode-yellow">
                {extension.packageSlug}
              </code>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              <a
                href={`https://arcade.makecode.com/#import:${extension.packageSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-sans text-sm font-bold text-makecode-cyan hover:underline"
              >
                Import in MakeCode Arcade &rarr;
              </a>
              <a
                href={`https://github.com/${extension.owner}/${extension.repo}`}
                target="_blank"
                rel="noreferrer"
                className="font-sans text-sm font-bold text-makecode-cyan hover:underline"
              >
                GitHub repo &rarr;
              </a>
              {extension.visual?.sourceUrl && (
                <a
                  href={extension.visual.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-sans text-sm font-bold text-makecode-tan hover:underline"
                >
                  Visual source &rarr;
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-sans text-xl font-bold text-white">Blocks in this extension</h3>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {tools.map((tool) => (
            <li key={tool.slug}>
              <Link
                href={`/extensions/${owner}/${repo}/${tool.slug}`}
                className={`block border-4 border-makecode-yellow bg-makecode-blue p-4 shadow-[4px_4px_0_#000000] hover:border-makecode-cyan ${
                  tool.deprecated ? "italic opacity-60" : ""
                }`}
              >
                <p className="font-sans font-bold text-makecode-yellow">{tool.title}</p>
                <p className="mt-1 font-mono text-sm text-white">{tool.blockString}</p>
                {tool.group && (
                  <p className="mt-2 font-sans text-xs uppercase tracking-wide text-makecode-tan">
                    {tool.group}
                  </p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
