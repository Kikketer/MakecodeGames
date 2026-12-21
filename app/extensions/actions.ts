import { extensions, getTool } from "@/content/extensions";
import type { ExtensionDoc, ExtensionTool } from "@/content/extensions";
import { getBrowserAlgoliaSearchClient, EXTENSION_TOOLS_INDEX } from "@/lib/algolia-browser";

const MAX_QUERY_LENGTH = 400;
const MAX_GROUPS = 5;
const MAX_TOOLS_PER_GROUP = 5;
const NO_MATCH_NOTE =
  "I didn't find an extension that does that — see if you can ask someone in the forums.";
const STOP_WORDS = new Set([
  "a", "an", "and", "are", "can", "could", "for", "how", "i", "in", "is", "it",
  "me", "of", "on", "or", "should", "tell", "that", "the", "this", "to", "what",
  "with", "you",
]);

export interface ToolMatch {
  /** Composite key: owner/repo/slug */
  id: string;
  /** Human-friendly tool title. */
  title: string;
  /** Short description used in search results. */
  blurb: string;
  /** Link to the per-tool doc page. */
  docUrl: string;
  /** The literal block string, for display. */
  blockString: string;
  /** Extension display name, for context in results. */
  extensionDisplayName: string;
  /** Copy-pasteable example snippet. */
  example: string;
}

export interface ExtensionMatch {
  /** Composite key: owner/repo */
  id: string;
  displayName: string;
  description: string;
  docUrl: string;
  tools: ToolMatch[];
}

export interface SearchResult {
  matches: ExtensionMatch[];
  note?: string;
}

function toMatch(tool: ExtensionTool, extension: ExtensionDoc): ToolMatch {
  return {
    id: `${extension.owner}/${extension.repo}/${tool.slug}`,
    title: tool.title,
    blurb: tool.whatItDoes,
    docUrl: `/extensions/${extension.owner}/${extension.repo}/${tool.slug}`,
    blockString: tool.blockString,
    extensionDisplayName: extension.displayName,
    example: tool.example,
  };
}

function toExtensionMatch(extension: ExtensionDoc, tools: ToolMatch[] = []): ExtensionMatch {
  return {
    id: `${extension.owner}/${extension.repo}`,
    displayName: extension.displayName,
    description: extension.description,
    docUrl: `/extensions/${extension.owner}/${extension.repo}`,
    tools,
  };
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function includesTerm(text: string, term: string): boolean {
  return new RegExp(`(^|[^a-z0-9])${escapeRegExp(term)}(?=$|[^a-z0-9])`, "i").test(text);
}

function countMatchingTerms(text: string, terms: string[]): number {
  return terms.filter((term) => includesTerm(text, term)).length;
}

function localSearchExtensions(query: string): ExtensionMatch[] {
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .filter((term) => term && !STOP_WORDS.has(term));
  if (terms.length === 0) return [];

  const groups: { match: ExtensionMatch; score: number }[] = [];
  for (const extension of extensions) {
    const extensionScore =
      countMatchingTerms(extension.displayName, terms) * 4 +
      countMatchingTerms(extension.description, terms);

    const scoredTools = extension.tools
      .map((tool) => {
        const score =
          countMatchingTerms(tool.title, terms) * 4 +
          countMatchingTerms(tool.blockString, terms) * 2 +
          countMatchingTerms(`${tool.problem} ${tool.whatItDoes}`, terms);
        return { tool, score };
      })
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score);
    const tools = scoredTools
      .slice(0, MAX_TOOLS_PER_GROUP)
      .map(({ tool }) => toMatch(tool, extension));

    if (extensionScore > 0 || tools.length > 0) {
      groups.push({
        match: toExtensionMatch(extension, tools),
        score: extensionScore + (scoredTools[0]?.score ?? 0),
      });
    }
  }

  groups.sort((a, b) => b.score - a.score || a.match.displayName.localeCompare(b.match.displayName));
  return groups.slice(0, MAX_GROUPS).map(({ match }) => match);
}

function groupAlgoliaHits(
  hits: Array<Record<string, unknown> & { owner?: string; repo?: string; slug?: string }>,
): ExtensionMatch[] {
  const byExtension = new Map<string, ExtensionMatch>();

  for (const hit of hits) {
    const owner = String(hit.owner ?? "");
    const repo = String(hit.repo ?? "");
    const slug = String(hit.slug ?? "");
    if (!owner || repo.length === 0 || !slug) continue;

    const tool = getTool(owner, repo, slug);
    const extension = extensions.find((entry) => entry.owner === owner && entry.repo === repo);
    if (!tool || !extension) continue;

    const key = `${owner}/${repo}`;
    const group = byExtension.get(key) ?? toExtensionMatch(extension);
    if (!byExtension.has(key)) byExtension.set(key, group);
    if (group.tools.length < MAX_TOOLS_PER_GROUP && !group.tools.some((match) => match.id.endsWith(`/${slug}`))) {
      group.tools.push(toMatch(tool, extension));
    }
  }

  return [...byExtension.values()].slice(0, MAX_GROUPS);
}

async function algoliaSearchExtensions(query: string): Promise<ExtensionMatch[] | null> {
  const client = getBrowserAlgoliaSearchClient();
  if (!client) return null;

  const { results } = (await client.search({
    requests: [
      {
        indexName: EXTENSION_TOOLS_INDEX,
        query,
        hitsPerPage: 20,
        attributesToRetrieve: ["owner", "repo", "slug", "title"],
      },
    ],
  })) as unknown as {
    results: Array<{
      hits: Array<Record<string, unknown> & { owner?: string; repo?: string; slug?: string }>;
    }>;
  };

  return groupAlgoliaHits(results[0]?.hits ?? []);
}

/**
 * Search extensions and their tools by natural-language description.
 *
 * Direct local matches are preferred so an extension whose name or description
 * matches is never buried beneath incidental tool text from another extension.
 * Algolia remains a typo-tolerant fallback for queries with no direct match.
 */
export async function searchExtensionTools(
  query: string,
): Promise<SearchResult> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { matches: [] };
  }
  const cappedQuery = trimmed.slice(0, MAX_QUERY_LENGTH);

  const directMatches = localSearchExtensions(cappedQuery);
  if (directMatches.length > 0) return { matches: directMatches };

  try {
    const fuzzyMatches = await algoliaSearchExtensions(cappedQuery);
    if (fuzzyMatches && fuzzyMatches.length > 0) return { matches: fuzzyMatches };
  } catch (error) {
    console.error("Algolia extension search failed:", error);
  }

  return { matches: [], note: NO_MATCH_NOTE };
}
