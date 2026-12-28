import type { ExtensionDoc } from "@/content/extensions/types";

export const arcadeFireSprites: ExtensionDoc = {
  owner: "riknoll",
  repo: "arcade-fire-sprites",
  displayName: "Fire Sprites",
  packageSlug: "github:riknoll/arcade-fire-sprites",
  description: "Create animated, retro-style pixel fire effects and fire sprites with customizable colors, sizes, and flicker speeds.",
  visual: { kind: "forum-image", url: "https://us1.discourse-cdn.com/flex020/uploads/makecode/original/3X/7/0/70d291e7151733e7c08de708b582d91f7d371a7a.gif", alt: "Forum announcement image for Fire Sprites", sourceUrl: "https://forum.makecode.com/t/42344/1" },

  tools: [
    {
      slug: "create-fire-spawner",
      title: "create fire spawner",
      blockId: "fireEffect_createFireSpawner",
      blockString: "create fire spawner with width $width height $height strength $strength||max sources $maxSources rounded bottom $roundedBottom",
      group: "General",
      weight: 100,
      problem: "You want animated fire for torches, campfires, or dragon breath in your game, but drawing dozens of animation frames by hand takes too long.",
      whatItDoes: "Creates a generator that simulates animated fire in real time. It controls the size, flame height, and performance settings so you can spawn matching fire sprites without lagging your game.",
      parameters: [
        { name: "width", type: "number", default: "8", meaning: "The width of the fire in pixels." },
        { name: "height", type: "number", default: "16", meaning: "The height of the fire in pixels. If this is set too low, tall flames will get cut off at the top." },
        { name: "strength", type: "number", default: "30", meaning: "How intense the fire is. Higher numbers produce taller, brighter flames." },
        { name: "maxSources", type: "number", default: "8", meaning: "The maximum number of separate fire simulations to calculate at once. Sprites beyond this number reuse existing simulations to keep the game running smoothly." },
        { name: "roundedBottom", type: "boolean", default: "false", meaning: "When set to true, trims the bottom corners to give the fire a curved, rounded base." },
      ],
      returns: { type: "FireSpawner", meaning: "A fire spawner manager ready to spawn animated fire sprites." },
      example: "let campfireSpawner = fireEffect.createFireSpawner(12, 20, 35)",
    },
    {
      slug: "spawn-sprite",
      title: "spawn sprite",
      blockId: "fireEffect_createFireSprite",
      blockString: "$spawner spawn sprite with kind $kind",
      group: "General",
      weight: 90,
      problem: "You set up a fire spawner for dungeon torches, and now you need actual sprites in the game world that can be placed on walls and interact with the player.",
      whatItDoes: "Spawns a new animated fire sprite linked to a spawner. The sprite can move, collide, and have a sprite kind just like any normal sprite in MakeCode Arcade.",
      parameters: [
        { name: "spawner", type: "FireSpawner", default: "mySpawner", meaning: "The fire spawner used to create and animate this sprite." },
        { name: "kind", type: "number", meaning: "The SpriteKind category to assign to this sprite (such as SpriteKind.Enemy or SpriteKind.Food)." },
      ],
      returns: { type: "Sprite", meaning: "A new sprite with animated fire graphics." },
      example: `let mySpawner = fireEffect.createFireSpawner(8, 16, 30)
let torch = fireEffect.createFireSprite(mySpawner, SpriteKind.Enemy)`,
    },
    {
      slug: "set-strength",
      title: "set strength",
      blockId: "fireEffect_setSpawnerStrength",
      blockString: "$spawner set strength to $strength",
      group: "General",
      weight: 80,
      problem: "You want a campfire to die down when it starts raining, or flare up high into a roaring blaze when the player throws wood on it.",
      whatItDoes: "Changes the intensity of the flames for a fire spawner. Increasing strength makes the flames taller and brighter, while decreasing it dims them. All existing sprites from this spawner update immediately.",
      parameters: [
        { name: "spawner", type: "FireSpawner", default: "mySpawner", meaning: "The fire spawner whose flame strength you want to change." },
        { name: "strength", type: "number", default: "30", meaning: "The new flame strength (higher means taller, hotter flames)." },
      ],
      example: `let mySpawner = fireEffect.createFireSpawner(8, 16, 30)
fireEffect.setStrength(mySpawner, 50)`,
    },
    {
      slug: "set-update-interval",
      title: "set update interval",
      blockId: "fireEffect_setUpdateInterval",
      blockString: "$spawner set update interval to $interval",
      group: "General",
      weight: 70,
      problem: "Your fire is animating too fast, or your game has dozens of torches and is beginning to drop frames.",
      whatItDoes: "Controls how many game frames pass between each animation step of the fire simulation. Setting it to 1 updates every single frame for maximum smoothness, while higher values slow down the animation and save processing power.",
      parameters: [
        { name: "spawner", type: "FireSpawner", default: "mySpawner", meaning: "The fire spawner to adjust." },
        { name: "interval", type: "number", default: "1", meaning: "The number of frames between fire updates (minimum 1)." },
      ],
      example: `let mySpawner = fireEffect.createFireSpawner(8, 16, 30)
fireEffect.setUpdateInterval(mySpawner, 2)`,
    },
    {
      slug: "set-sputter-interval",
      title: "set sputter interval",
      blockId: "fireEffect_setSputterInterval",
      blockString: "$spawner set sputter interval $interval",
      group: "General",
      weight: 60,
      problem: "Your fire looks too robotic and uniform, and you want realistic crackles where the flame randomly dips down and flickers.",
      whatItDoes: "Controls how often the fire flickers and sputters by briefly dropping its strength. Smaller numbers make the fire flicker rapidly, while larger numbers keep the flames burning steadily.",
      parameters: [
        { name: "spawner", type: "FireSpawner", default: "mySpawner", meaning: "The fire spawner to adjust." },
        { name: "interval", type: "number", default: "30", meaning: "The average number of frames between flicker events (minimum 3)." },
      ],
      example: `let mySpawner = fireEffect.createFireSpawner(8, 16, 30)
fireEffect.setSputterInterval(mySpawner, 15)`,
    },
    {
      slug: "set-color-ramp",
      title: "set color ramp",
      blockId: "fireEffect_setColorRamp",
      blockString: "$spawner set color ramp $ramp",
      group: "General",
      weight: 0,
      problem: "You are making an alien planet or magic spell and want eerie green flames, icy blue fire, or purple dark magic instead of normal orange fire.",
      whatItDoes: "Changes the color palette used to draw the flames. You supply a 6x1 pixel image where colors go from coolest/darkest on the left to hottest/brightest on the right. The first pixel should usually be transparent.",
      parameters: [
        { name: "spawner", type: "FireSpawner", default: "mySpawner", meaning: "The fire spawner whose color scheme you want to customize." },
        { name: "ramp", type: "Image", default: "img`. 2 4 5 1 1`", meaning: "A 6-pixel wide by 1-pixel high image specifying the colors of the flame from darkest to brightest." },
      ],
      example: `let mySpawner = fireEffect.createFireSpawner(8, 16, 30)
fireEffect.setColorRamp(mySpawner, img\`. 8 6 9 1 1\`)`,
    },
    {
      slug: "image",
      title: "image",
      blockId: "fireEffect__image",
      blockString: "%img",
      group: "General",
      weight: 0,
      problem: "You need an inline color ramp editor block in the MakeCode block workspace to easily pick the 6 flame colors.",
      whatItDoes: "An internal helper block that provides a 6x1 pixel image editor dropdown for color ramp selection. It simply returns the provided image and is hidden from the main toolbox.",
      parameters: [
        { name: "img", type: "Image", meaning: "The 6x1 pixel image drawn in the block editor." },
      ],
      returns: { type: "Image", meaning: "The exact same image passed in." },
      example: "let ramp = fireEffect._image(img`. 2 4 5 1 1`)",
    }
  ],
};
