import { describe, expect, it } from "vitest";
import { validateCompilerSource } from "./compiler-source";

const png = () => new File(["png"], "game.png", { type: "image/png" });

describe("validateCompilerSource", () => {
  it("accepts a PNG or a valid share URL", () => {
    expect(validateCompilerSource(png(), "")).toEqual({ ok: true, shareUrl: "" });
    expect(validateCompilerSource(null, "https://arcade.makecode.com/S92085-18231-26568-12537")).toEqual({
      ok: true,
      shareUrl: "https://arcade.makecode.com/S92085-18231-26568-12537",
    });
  });

  it("rejects missing, conflicting, or invalid sources", () => {
    expect(validateCompilerSource(null, "")).toMatchObject({ ok: false });
    expect(validateCompilerSource(png(), "https://arcade.makecode.com/S92085-18231-26568-12537")).toMatchObject({
      ok: false,
    });
    expect(validateCompilerSource(null, "not a share url")).toMatchObject({ ok: false });
  });
});
