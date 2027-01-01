import { describe, expect, it } from "vitest";
import { makeCodeCompiledJsUrl, parseMakeCodeShareId, rewriteGameJsRuntimeMeta } from "./share-game-js";

describe("parseMakeCodeShareId", () => {
  it("extracts modern numeric share IDs", () => {
    expect(parseMakeCodeShareId("https://arcade.makecode.com/S92085-18231-26568-12537")).toBe(
      "S92085-18231-26568-12537",
    );
    expect(parseMakeCodeShareId("https://arcade.makecode.com/S92085-18231-26568-12537?foo=bar")).toBe(
      "S92085-18231-26568-12537",
    );
  });

  it("extracts legacy makecode.com share IDs", () => {
    expect(parseMakeCodeShareId("https://makecode.com/_iTo0miA1XP66")).toBe("_iTo0miA1XP66");
  });

  it("accepts bare IDs and rejects unsupported hosts", () => {
    expect(parseMakeCodeShareId("S92085-18231-26568-12537")).toBe("S92085-18231-26568-12537");
    expect(parseMakeCodeShareId("_iTo0miA1XP66")).toBe("_iTo0miA1XP66");
    expect(parseMakeCodeShareId("https://example.com/S92085-18231-26568-12537")).toBeNull();
    expect(parseMakeCodeShareId("not a share url")).toBeNull();
  });
});

describe("makeCodeCompiledJsUrl", () => {
  it("builds the compiled-project endpoint", () => {
    expect(makeCodeCompiledJsUrl("S92085-18231-26568-12537")).toBe(
      "https://arcade.makecode.com/api/S92085-18231-26568-12537/js",
    );
  });
});

describe("rewriteGameJsRuntimeMeta", () => {
  it("rewrites runtime fields while preserving other metadata", () => {
    const input = '// meta={"simUrl":"https://example.invalid/sim","cdnUrl":"https://cdn.makecode.com","targetVersion":"4.1.34"}\nconsole.log("game");\n';
    const output = rewriteGameJsRuntimeMeta(input, { cdnUrl: "https://site.test/simulator/4.2.1/cdn", targetVersion: "4.2.1" });
    const firstLine = output.split("\n")[0];
    const meta = JSON.parse(firstLine.replace("// meta=", "")) as Record<string, string>;

    expect(meta.simUrl).toBe("https://example.invalid/sim");
    expect(meta.cdnUrl).toBe("https://site.test/simulator/4.2.1/cdn");
    expect(meta.targetVersion).toBe("4.2.1");
    expect(output.endsWith('console.log("game");\n')).toBe(true);
  });

  it("prepends metadata when missing", () => {
    expect(rewriteGameJsRuntimeMeta("game", { cdnUrl: "cdn", targetVersion: "1" })).toBe(
      '// meta={"cdnUrl":"cdn","targetVersion":"1"}\ngame',
    );
  });
});
