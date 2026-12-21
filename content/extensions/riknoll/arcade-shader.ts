import type { ExtensionDoc } from "@/content/extensions/types";

export const arcadeShader: ExtensionDoc = {
  owner: "riknoll",
  repo: "arcade-shader",
  displayName: "Arcade Shader",
  packageSlug: "github:riknoll/arcade-shader",
  description: "Create shadows, darkness overlays, and tinting effects that darken the screen behind sprites in MakeCode Arcade.",
  visual: { kind: "forum-image", url: "https://us1.discourse-cdn.com/flex020/uploads/makecode/original/2X/4/46607e58a7ddfad6e84e38ea2441b160cd8e1bc7.gif", alt: "Forum announcement image for Arcade Shader", sourceUrl: "https://forum.makecode.com/t/4860/1" },

  tools: [
    {
      slug: "create-rectangular-shader-sprite",
      title: "create rectangular shader",
      blockId: "shader_createRectangularShaderSprite",
      blockString: "create rectangular shader with width $width height $height shade $shadeLevel",
      group: "General",
      weight: 90,
      problem: "You want to create a dark room, a spooky shadowy zone, or a night-time overlay on the screen that darkens everything beneath it.",
      whatItDoes: "Creates a rectangular sprite of kind Shader that remaps the colors underneath it, making that region appear tinted or darkened. You can move it, resize it, or attach it to the camera just like any other sprite.",
      parameters: [
        { name: "width", type: "number", default: "16", meaning: "The width of the shaded rectangle in pixels." },
        { name: "height", type: "number", default: "16", meaning: "The height of the shaded rectangle in pixels." },
        { name: "shadeLevel", type: "number", default: "null", meaning: "The darkness intensity from 1 (light shadow) to 4 (completely black)." },
      ],
      returns: { type: "Sprite", meaning: "A new shader sprite with kind SpriteKind.Shader." },
      example: `let darkZone = shader.createRectangularShaderSprite(80, 60, shader.ShadeLevel.Two)
darkZone.setPosition(80, 60)`,
    },
    {
      slug: "create-image-shader-sprite",
      title: "create image shader",
      blockId: "shader_createImageShaderSprite",
      blockString: "create image shader with $image shade $shadeLevel",
      group: "General",
      weight: 100,
      problem: "You want a custom-shaped shadow—such as a round flashlight beam mask, a cloud shadow drifting across the grass, or an irregular dungeon trap.",
      whatItDoes: "Creates a shader sprite shaped like the image you provide. Any non-transparent pixel in the image will darken whatever background tiles and sprites are drawn underneath it.",
      parameters: [
        { name: "image", type: "Image", default: "null", meaning: "The mask image defining the shape of the shadow. Non-transparent pixels create shade." },
        { name: "shadeLevel", type: "number", default: "null", meaning: "The darkness intensity from 1 (light shadow) to 4 (completely black)." },
      ],
      returns: { type: "Sprite", meaning: "A new shader sprite with kind SpriteKind.Shader." },
      example: `let cloudShadow = shader.createImageShaderSprite(img\`.\`, shader.ShadeLevel.One)
cloudShadow.vx = 10`,
    },
    {
      slug: "shade-level",
      title: "shade level",
      blockId: "shader_shadelevel",
      blockString: "$level",
      group: "General",
      weight: 80,
      problem: "You need to choose how dark your shadow or night effect should be when setting up a shader block.",
      whatItDoes: "Provides a dropdown picker for the shade strength, ranging from level 1 (subtle tint) to level 4 (total blackness).",
      parameters: [
        { name: "level", type: "ShadeLevel", default: "null", meaning: "The darkness level: One, Two, Three, or Four." },
      ],
      returns: { type: "number", meaning: "The numerical darkness value (1 to 4)." },
      example: `let level = shader._shadeLevel(shader.ShadeLevel.Three)
let darkOverlay = shader.createRectangularShaderSprite(160, 120, level)`,
    }
  ],
};
