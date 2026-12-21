import type { ExtensionDoc } from "@/content/extensions/types";

export const pxtArcadeYahud: ExtensionDoc = {
  owner: "felixtsu",
  repo: "pxt-arcade-yahud",
  displayName: "Yahud",
  packageSlug: "github:felixtsu/pxt-arcade-yahud",
  description: "Add custom HUD counter slots with icons and numbers to any corner of your screen.",
  visual: { kind: "block-collage", url: "/extensions/felixtsu/pxt-arcade-yahud/artwork/hero.svg", alt: "Generated block collage for Yahud", sourceUrl: "https://github.com/felixtsu/pxt-arcade-yahud" },

  tools: [
    {
      slug: "create",
      title: "create HUD slot",
      blockId: "yahud_create",
      blockString: "在 $corner 创建 HUD 槽位",
      group: "创建",
      weight: 100,
      problem: "You want to show a custom counter on screen—such as coins collected, keys held, or ammo remaining—without cluttering or replacing the built-in score and life counters.",
      whatItDoes: "Creates a new custom HUD slot anchored to one of the four corners of the screen. You can then attach an icon, update its number value, adjust colors, or reposition it.",
      parameters: [
        { name: "corner", type: "YahudCorner", default: "YahudCorner.BottomLeft", meaning: "Which corner of the screen to place the HUD slot in (TopLeft, TopRight, BottomLeft, or BottomRight)." },
      ],
      returns: { type: "HudSlot", meaning: "The new HUD slot object that you can update with icons and values." },
      example: `let coinSlot = yahud.create(YahudCorner.BottomLeft)
coinSlot.setIcon(img\`
    . . e e e e . .
    . e f f f f e .
    e f f 5 5 f f e
    e f 5 5 5 5 f e
    e f 5 5 5 5 f e
    e f f 5 5 f f e
    . e f f f f e .
    . . e e e e . .
\`)
coinSlot.setValue(5)`,
    }
  ],
};
