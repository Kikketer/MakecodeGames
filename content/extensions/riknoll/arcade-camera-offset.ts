import type { ExtensionDoc } from "@/content/extensions/types";

export const arcadeCameraOffset: ExtensionDoc = {
  owner: "riknoll",
  repo: "arcade-camera-offset",
  displayName: "Camera Offset",
  packageSlug: "github:riknoll/arcade-camera-offset",
  description: "Adjust the camera to follow a sprite while keeping it shifted away from the center of the screen.",
  visual: { kind: "readme-image", url: "https://github.com/riknoll/arcade-camera-offset/raw/master/.github/makecode/blocks.png", alt: "A rendered view of the blocks", sourceUrl: "https://github.com/riknoll/arcade-camera-offset#readme" },

  tools: [
    {
      slug: "camera-follow-sprite-with-offset-x-offset-y",
      title: "camera follow sprite with offset x offset y",
      blockId: "riknoll_camera_follow_with_offset",
      blockString: "camera follow sprite $sprite with offset x $offsetx offset y $offsety",
      group: "Camera",
      weight: 0,
      problem: "You want the camera to look ahead in the direction your player is running or keep more of the sky visible above them, instead of locking the player dead-center on screen.",
      whatItDoes: "Makes the camera track a sprite with a fixed horizontal and vertical pixel shift. Positive X shifts the camera view to the right, and positive Y shifts it downward.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite the camera should follow." },
        { name: "offsetx", type: "number", default: "0", meaning: "How many pixels to horizontally shift the camera focus from the sprite." },
        { name: "offsety", type: "number", default: "0", meaning: "How many pixels to vertically shift the camera focus from the sprite." },
      ],
      example: `let mySprite = sprites.create(img\`.\`, SpriteKind.Player)
controller.moveSprite(mySprite)
cameraOffsetScene.cameraFollowWithOffset(mySprite, 32, -16)`,
    }
  ],
};
