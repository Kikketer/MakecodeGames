export interface SimulatorVersionConfig {
  cdnUrl: string;
  targetVersion: string;
}

const NUMERIC_SHARE_ID = /^S?\d{5}-\d{5}-\d{5}-\d{5}$/i;
const LEGACY_SHARE_ID = /^_[A-Za-z0-9_-]{8,}$/;

/**
 * Extracts the script ID from common MakeCode Arcade share URLs. Also accepts
 * a bare ID for convenience in internal tooling.
 */
export function parseMakeCodeShareId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const fromPathSegment = (value: string) => {
    if (NUMERIC_SHARE_ID.test(value) || LEGACY_SHARE_ID.test(value)) return value;
    return null;
  };

  const bare = fromPathSegment(trimmed);
  if (bare) return bare;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase();
  if (host !== "arcade.makecode.com" && host !== "makecode.com" && host !== "www.makecode.com") {
    return null;
  }

  const segments = url.pathname.split("/").filter(Boolean);
  return fromPathSegment(segments[segments.length - 1] ?? "");
}

export function makeCodeCompiledJsUrl(shareId: string): string {
  return `https://arcade.makecode.com/api/${encodeURIComponent(shareId)}/js`;
}

/**
 * Points downloaded share-project JavaScript at the simulator runtime vendored
 * by this site. Share projects are often compiled against older Arcade target
 * versions; those generated files are backwards-compatible with the current
 * runtime, while the older runtime files are not guaranteed to exist locally.
 */
export function rewriteGameJsRuntimeMeta(code: string, runtime: SimulatorVersionConfig): string {
  const metaPattern = /^\/\/\s*meta=([^\n]+)\n/m;
  const match = metaPattern.exec(code);
  let existing: Record<string, unknown> = {};
  if (match) {
    try {
      existing = JSON.parse(match[1]) as Record<string, unknown>;
    } catch {
      existing = {};
    }
  }

  const rewritten = `// meta=${JSON.stringify({ ...existing, ...runtime })}\n`;
  return match ? code.replace(metaPattern, rewritten) : rewritten + code;
}
