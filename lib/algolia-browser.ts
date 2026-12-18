import { algoliasearch } from "algoliasearch";
import type { SearchClient } from "algoliasearch";

export const GAMES_INDEX = "games";
export const FORUM_TOPICS_INDEX = "forum_topics";
export const EXTENSION_TOOLS_INDEX = "extension_tools";

/**
 * Browser-safe Algolia client. The key must be an Algolia search-only API key;
 * search-only keys are designed to be public. Never expose the write key here.
 */
export function getBrowserAlgoliaSearchClient(): SearchClient | null {
  const appId = process.env.NEXT_PUBLIC_ALGOLIA_APP_ID;
  const apiKey = process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY;
  if (!appId || !apiKey) return null;
  try {
    return algoliasearch(appId, apiKey);
  } catch {
    return null;
  }
}
