import { describe, it, expect, vi, beforeEach } from "vitest";
import { searchExtensionTools } from "./actions";

const mockSearch = vi.hoisted(() => vi.fn());
const mockGetBrowserAlgoliaSearchClient = vi.hoisted(() =>
  vi.fn<() => { search: typeof mockSearch } | null>(() => null),
);

vi.mock("@/lib/algolia-browser", () => ({
  getBrowserAlgoliaSearchClient: mockGetBrowserAlgoliaSearchClient,
  EXTENSION_TOOLS_INDEX: "extension_tools",
}));

beforeEach(() => {
  vi.resetAllMocks();
  mockGetBrowserAlgoliaSearchClient.mockReturnValue(null);
});

describe("searchExtensionTools", () => {
  it("returns no matches for an empty/whitespace query", async () => {
    const result = await searchExtensionTools("   ");
    expect(result.matches).toEqual([]);
    expect(result.note).toBeUndefined();
    expect(mockGetBrowserAlgoliaSearchClient).not.toHaveBeenCalled();
  });

  it("groups matching tools beneath their extension", async () => {
    const result = await searchExtensionTools("distance between two sprites");
    const spriteUtils = result.matches.find((match) => match.id === "jwunderl/arcade-sprite-util");

    expect(spriteUtils).toBeDefined();
    expect(spriteUtils?.tools.map((tool) => tool.id)).toContain(
      "jwunderl/arcade-sprite-util/distance-between",
    );
  });

  it("puts an exact extension-name match ahead of incidental tool matches", async () => {
    const result = await searchExtensionTools("speech");

    expect(result.matches[0]?.id).toBe("Monk070/makecode-sam-speech");
    expect(result.matches[0]?.displayName).toBe("SAM Speech");
  });

  it("does not treat short terms inside unrelated words as matches", async () => {
    const result = await searchExtensionTools("tell me a joke");

    expect(result.matches).toEqual([]);
    expect(result.note).toContain("didn't find an extension");
  });

  it("uses grouped Algolia hits as a typo-tolerant fallback", async () => {
    mockGetBrowserAlgoliaSearchClient.mockReturnValue({ search: mockSearch });
    mockSearch.mockResolvedValue({
      results: [
        {
          hits: [
            {
              owner: "jwunderl",
              repo: "arcade-sprite-util",
              slug: "distance-between",
              title: "distance between",
            },
          ],
        },
      ],
    });

    const result = await searchExtensionTools("distnce");

    expect(result.matches).toHaveLength(1);
    expect(result.matches[0].displayName).toBe("Sprite Utils");
    expect(result.matches[0].tools[0].id).toBe("jwunderl/arcade-sprite-util/distance-between");
    expect(mockSearch).toHaveBeenCalledWith(
      expect.objectContaining({
        requests: [
          expect.objectContaining({
            indexName: "extension_tools",
            query: "distnce",
            hitsPerPage: 20,
          }),
        ],
      }),
    );
  });

  it("returns the no-match note when Algolia returns no fallback hits", async () => {
    mockGetBrowserAlgoliaSearchClient.mockReturnValue({ search: mockSearch });
    mockSearch.mockResolvedValue({ results: [{ hits: [] }] });

    const result = await searchExtensionTools("zzzzzz");

    expect(result.matches).toEqual([]);
    expect(result.note).toContain("didn't find an extension");
  });

  it("drops Algolia hits that do not resolve to a real tool", async () => {
    mockGetBrowserAlgoliaSearchClient.mockReturnValue({ search: mockSearch });
    mockSearch.mockResolvedValue({
      results: [
        {
          hits: [{ owner: "fake", repo: "fake-repo", slug: "fake-tool", title: "fake tool" }],
        },
      ],
    });

    const result = await searchExtensionTools("zzzzzz");

    expect(result.matches).toEqual([]);
    expect(result.note).toContain("didn't find an extension");
  });

  it("truncates queries longer than 400 characters before searching", async () => {
    mockGetBrowserAlgoliaSearchClient.mockReturnValue({ search: mockSearch });
    mockSearch.mockResolvedValue({ results: [{ hits: [] }] });
    const longQuery = `zzzzzz ${"a".repeat(500)}`;

    await searchExtensionTools(longQuery);

    const sentQuery = mockSearch.mock.calls[0][0].requests[0].query;
    expect(sentQuery.length).toBe(400);
  });
});
