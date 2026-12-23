import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import GamePreview from "./game-preview";

const arcadeVersion = {
  simulator: "4.2.1",
  simUrl: "/simulator/4.2.1/slim.html",
  cdnUrl: "/simulator/4.2.1/cdn",
  targetVersion: "4.2.1",
};

const code = `// meta={"cdnUrl":"/simulator/4.2.1/cdn","targetVersion":"4.2.1"}\nconsole.log("game");`;

describe("GamePreview", () => {
  it("does not reload the simulator when only the error callback identity changes", () => {
    const descriptor = Object.getOwnPropertyDescriptor(window.HTMLIFrameElement.prototype, "src");
    if (!descriptor?.get || !descriptor.set) throw new Error("iframe src is not configurable");

    const assignments: string[] = [];
    const originalGet = descriptor.get;
    const originalSet = descriptor.set;

    Object.defineProperty(window.HTMLIFrameElement.prototype, "src", {
      configurable: true,
      enumerable: descriptor.enumerable,
      get: originalGet,
      set(this: HTMLIFrameElement, value: string) {
        assignments.push(value);
        originalSet.call(this, value);
      },
    });

    try {
      const { rerender } = render(
        <GamePreview code={code} version={arcadeVersion} onError={vi.fn()} />,
      );
      expect(assignments).toEqual([arcadeVersion.simUrl]);

      assignments.length = 0;
      rerender(<GamePreview code={code} version={arcadeVersion} onError={vi.fn()} />);

      expect(assignments).toEqual([]);
    } finally {
      Object.defineProperty(window.HTMLIFrameElement.prototype, "src", descriptor);
    }
  });
});
