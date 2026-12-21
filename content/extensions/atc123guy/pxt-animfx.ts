import type { ExtensionDoc } from "@/content/extensions/types";

export const pxtAnimfx: ExtensionDoc = {
  owner: "atc123guy",
  repo: "pxt-animfx",
  displayName: "animFX",
  packageSlug: "github:atc123guy/pxt-animfx",
  description: "Play sprite frame animations with end and loop event triggers, plus handy utilities to flip, rotate, anchor, and combine frame sequences.",
  visual: { kind: "block-collage", url: "/extensions/atc123guy/pxt-animfx/artwork/hero.svg", alt: "Generated block collage for animFX", sourceUrl: "https://github.com/atc123guy/pxt-animfx" },

  tools: [
    {
      slug: "play-animation",
      title: "play animation",
      blockString: "play animation on $sprite=variables_get(mySprite) named $name frames $frames every $intervalMs ms loop $loop",
      group: "General",
      weight: 100,
      problem: "You want your player to perform a sword slash, an enemy to wind up an attack, or an explosion to play its visual frames on a sprite.",
      whatItDoes: "Plays a series of image frames on a sprite at a set interval. You can choose whether it loops and optionally give the animation a name so you can listen for when it ends or loops.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite that will display the animation." },
        { name: "frames", type: "Image[]", default: "", meaning: "The list of image frames to play in order." },
        { name: "intervalMs", type: "number", default: "100", meaning: "The amount of time in milliseconds to display each frame before advancing." },
        { name: "loop", type: "boolean", default: "false", meaning: "Set to true to repeat continuously, or false to play once and stop." },
        { name: "name", type: "string", default: "", meaning: "An optional label for this animation, used by event blocks to detect when this specific animation finishes or loops." },
      ],
      example: `let hero = sprites.create(img\`.\`, SpriteKind.Player)
animFX.playAnimation(hero, [img\`.\`, img\`.\`], 100, false, "attack")`,
    },
    {
      slug: "on-animation-end",
      title: "on animation ended",
      blockString: "on $sprite of kind $kind=spritekind animation $name ended",
      group: "General",
      weight: 90,
      problem: "You want your hero to switch back to their normal idle sprite after swinging a sword, or you want an enemy to be destroyed right after its death animation finishes.",
      whatItDoes: "Runs code whenever a non-looping animation naturally completes on any sprite of the selected kind. Leaving the name blank listens for any animation, while setting a name only triggers for matching animations.",
      parameters: [
        { name: "kind", type: "number", default: "SpriteKind.Player", meaning: "The sprite kind to watch (such as Player or Enemy)." },
        { name: "name", type: "string", default: "", meaning: "The animation name to listen for, or leave blank to trigger on any animation end." },
        { name: "handler", type: "(sprite: Sprite) => void", default: "", meaning: "The code to run when the animation finishes playing." },
      ],
      example: `animFX.onAnimationEnd(SpriteKind.Player, "attack", function (sprite) {
    sprite.sayText("Ready!", 500, false)
})`,
    },
    {
      slug: "on-animation-loop",
      title: "on animation looped",
      blockString: "on $sprite of kind $kind=spritekind animation $name looped",
      group: "General",
      weight: 88,
      problem: "You want to play a footstep sound effect every time your character finishes a walking cycle, or create a dust puff each time a wheel sprite completes a rotation.",
      whatItDoes: "Runs code each time a looping animation completes its last frame and starts over from the beginning on sprites of the specified kind.",
      parameters: [
        { name: "kind", type: "number", default: "SpriteKind.Player", meaning: "The sprite kind to watch (such as Player or Enemy)." },
        { name: "name", type: "string", default: "", meaning: "The animation name to listen for, or leave blank to trigger on any looping animation." },
        { name: "handler", type: "(sprite: Sprite) => void", default: "", meaning: "The code to run every time the animation wraps around." },
      ],
      example: `animFX.onAnimationLoop(SpriteKind.Player, "walk", function (sprite) {
    music.thump.play()
})`,
    },
    {
      slug: "stop-animation",
      title: "stop animation",
      blockString: "stop animation on $sprite=variables_get(mySprite)",
      group: "General",
      weight: 80,
      problem: "Your hero gets frozen or knocked down by a hazard while swinging their weapon, and you need to cancel the attack animation immediately.",
      whatItDoes: "Instantly halts any active animFX animation on the chosen sprite. This stops frame progression without triggering the animation ended event.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite whose animation should stop." },
      ],
      example: `let hero = sprites.create(img\`.\`, SpriteKind.Player)
animFX.stopAnimation(hero)`,
    },
    {
      slug: "is-animating",
      title: "is animating",
      blockString: "is $sprite=variables_get(mySprite) animating",
      group: "General",
      weight: 70,
      problem: "You want to make sure the player cannot start a second attack until their first sword strike has completely finished.",
      whatItDoes: "Checks whether the given sprite is currently running an animation managed by animFX.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite to check for active animations." },
      ],
      returns: { type: "boolean", meaning: "True if an animation is currently playing on the sprite, false otherwise." },
      example: `let hero = sprites.create(img\`.\`, SpriteKind.Player)
if (!animFX.isAnimating(hero)) {
    animFX.playAnimation(hero, [img\`.\`, img\`.\`], 100, false, "attack")
}`,
    },
    {
      slug: "flip-frames",
      title: "flip frames",
      blockString: "flip frames $frames $axis",
      group: "General",
      weight: 60,
      problem: "You drew a set of walking frames facing to the right, and you want to use the exact same frames facing left without drawing every frame all over again.",
      whatItDoes: "Creates and returns a new list of animation frames where every image is mirrored horizontally, vertically, or both. The original images are left untouched.",
      parameters: [
        { name: "frames", type: "Image[]", default: "", meaning: "The array of frames you want to mirror." },
        { name: "axis", type: "animFX.FlipAxis", default: "", meaning: "The direction to flip: Horizontal, Vertical, or Both." },
      ],
      returns: { type: "Image[]", meaning: "A brand new list containing the flipped image frames." },
      example: `let walkRight = [img\`.\`, img\`.\`]
let walkLeft = animFX.flipFrames(walkRight, animFX.FlipAxis.Horizontal)`,
    },
    {
      slug: "combine-animations",
      title: "combine animations",
      blockString: "combine animations $animations",
      group: "General",
      weight: 55,
      problem: "You have separate animation sequences for drawing a weapon, slashing, and sheathing it, and you want to play all three back-to-back as a single attack combo.",
      whatItDoes: "Merges multiple lists of animation frames into one single frame sequence that plays each animation in order.",
      parameters: [
        { name: "animations", type: "Image[][]", default: "", meaning: "A list of animation frame arrays to join together in order." },
      ],
      returns: { type: "Image[]", meaning: "A new array containing all frames from the input animations chained together." },
      example: `let windup = [img\`.\`]
let slash = [img\`.\`]
let fullCombo = animFX.combineAnimations([windup, slash])`,
    },
    {
      slug: "rotate-frames",
      title: "rotate frames",
      blockString: "rotate frames $frames by $deg",
      group: "General",
      weight: 58,
      problem: "You designed a projectile or fireball animation flying to the right, but your boss is firing it downward toward the ground.",
      whatItDoes: "Generates a new set of animation frames rotated clockwise by 90, 180, or 270 degrees. For 90 and 270 degree turns, the frame width and height are swapped automatically.",
      parameters: [
        { name: "frames", type: "Image[]", default: "", meaning: "The animation frames to rotate." },
        { name: "deg", type: "animFX.RotateDegrees", default: "", meaning: "How far to rotate clockwise: Deg90, Deg180, or Deg270." },
      ],
      returns: { type: "Image[]", meaning: "A new array of rotated image frames." },
      example: `let arrowFrames = [img\`.\`, img\`.\`]
let downFrames = animFX.rotateFrames(arrowFrames, animFX.RotateDegrees.Deg90)`,
    },
    {
      slug: "anchor-sprite",
      title: "anchor sprite",
      blockString: "anchor $sprite=variables_get(mySprite) at $pivot using original frames $original",
      group: "General",
      weight: 52,
      problem: "You rotated a tall standing character into a knocked-out animation, but because the frame size changed, the sprite re-centered and its feet are now floating in the air.",
      whatItDoes: "Repositions a sprite after its frames were rotated so that a selected anchor point (like its feet, top, or left edge) stays in the exact same spot on screen.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite that needs to be repositioned." },
        { name: "pivot", type: "animFX.PivotPoint", default: "", meaning: "The reference point to keep in place, such as Bottom, Top, Left, or Center." },
        { name: "original", type: "Image[]", default: "", meaning: "The original un-rotated frames used to calculate the previous dimensions." },
      ],
      example: `let hero = sprites.create(img\`.\`, SpriteKind.Player)
let standingFrames = [img\`.\`]
let fallenFrames = animFX.rotateFrames(standingFrames, animFX.RotateDegrees.Deg90)
animFX.playAnimation(hero, fallenFrames, 100, false)
animFX.anchorSprite(hero, animFX.PivotPoint.Bottom, standingFrames)`,
    }
  ],
};
