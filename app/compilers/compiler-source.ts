import { parseMakeCodeShareId } from "@/lib/share-game-js";

export type CompilerSourceValidation =
  | { ok: true; shareUrl: string }
  | { ok: false; error: string };

export function validateCompilerSource(file: File | null, shareLink: string): CompilerSourceValidation {
  const shareUrl = shareLink.trim();
  if (file && shareUrl) {
    return { ok: false, error: "Use either a share URL or a PNG file, not both." };
  }
  if (!file && !shareUrl) {
    return { ok: false, error: "Paste a share URL or choose a PNG file first." };
  }
  if (!file && !parseMakeCodeShareId(shareUrl)) {
    return { ok: false, error: "Enter a valid arcade.makecode.com or makecode.com share URL." };
  }
  return { ok: true, shareUrl };
}
