import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ExtensionVisualPanel } from "./ExtensionVisualPanel";

const visual = {
  kind: "makecode-demo" as const,
  url: "https://cdn.makecode.com/api/share/thumb",
  alt: "Demo thumbnail",
  sourceUrl: "https://arcade.makecode.com/share",
};

describe("ExtensionVisualPanel", () => {
  it("renders the selected visual with its alt text and provenance label", () => {
    render(<ExtensionVisualPanel visual={visual} displayName="Sprite Utilities" toolCount={12} />);

    const image = screen.getByRole("img", { name: "Demo thumbnail" });
    expect(image.getAttribute("src")).toBe(visual.url);
    expect(screen.getByText("demo")).toBeTruthy();
  });

  it("renders a generated block fallback when no visual is available", () => {
    render(
      <ExtensionVisualPanel
        displayName="Sprite Utilities"
        toolCount={12}
        blockStrings={["$sprite is destroyed"]}
      />,
    );

    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("Sprite Utilities")).toBeTruthy();
    expect(screen.getByText("$sprite is destroyed")).toBeTruthy();
    expect(screen.getByText("12 documented tools")).toBeTruthy();
    expect(screen.getByText("blocks")).toBeTruthy();
  });

  it("falls back to generated block art when the selected image fails", () => {
    render(<ExtensionVisualPanel visual={visual} displayName="Sprite Utilities" toolCount={12} />);

    fireEvent.error(screen.getByRole("img", { name: "Demo thumbnail" }));

    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("Sprite Utilities")).toBeTruthy();
    expect(screen.queryByText("demo")).toBeNull();
    expect(screen.getByText("blocks")).toBeTruthy();
  });
});
