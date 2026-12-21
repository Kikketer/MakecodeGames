import type { ExtensionDoc } from "@/content/extensions/types";

export const pxtAnimfx: ExtensionDoc = {
  owner: "atc123guy",
  repo: "pxt-animfx",
  displayName: "AnimFX",
  packageSlug: "github:atc123guy/pxt-animfx",
  description: "Play frame animations with precise end and loop events, flip or rotate frames, and chain animations together.",
  visual: { kind: "block-collage", url: "/extensions/atc123guy/pxt-animfx/artwork/hero.svg", alt: "Generated block collage for AnimFX", sourceUrl: "https://github.com/atc123guy/pxt-animfx" },

  tools: [
    {
      slug: "play-animation",
      title: "play animation",
      blockString: "play animation on $sprite=variables_get(mySprite) named $name frames $frames every $intervalMs ms loop $loop",
      group: "General",
      weight: 100,
      problem: "You want your character to swing a sword, an enemy to walk, or an explosion to play its frames whenever something happens in your game.",
      whatItDoes: "Starts playing an image animation on a sprite. You choose how fast the frames play, whether it repeats in a loop, and can give it a name to track when it finishes.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite you want to animate." },
        { name: "frames", type: "Image[]", meaning: "A list of images to display in order as the animation plays." },
        { name: "intervalMs", type: "number", default: "100", meaning: "How many milliseconds each frame stays on screen." },
        { name: "loop", type: "boolean", default: "false", meaning: "Set to true to keep repeating the animation forever, or false to play once." },
        { name: "name", type: "string", default: "\"\"", meaning: "An optional label for this animation (like \"walk\" or \"attack\") so event blocks can recognize it." },
      ],
      example: `let hero = sprites.create(img\`.\`, SpriteKind.Player)
let walkFrames = [img\`.\`, img\`.\`]
animFX.playAnimation(hero, walkFrames, 150, true, "walk")`,
    },
    {
      slug: "on-animation-ended",
      title: "on animation ended",
      blockString: "on $sprite of kind $kind=spritekind animation $name ended",
      group: "General",
      weight: 90,
      problem: "You triggered a hero's one-time attack animation and want to deal damage or switch back to an idle stance the moment the swing finishes.",
      whatItDoes: "Runs code when a non-looping animation naturally finishes on any sprite of the chosen kind. You can target an animation by name or leave it empty to trigger on any animation.",
      parameters: [
        { name: "kind", type: "number", meaning: "The sprite kind to watch (such as SpriteKind.Player or SpriteKind.Enemy)." },
        { name: "name", type: "string", default: "\"\"", meaning: "The name of the animation to listen for, or blank to respond to any animation ending." },
        { name: "handler", type: "(sprite: Sprite) => void", meaning: "The code to run when the animation finishes, giving you access to the sprite." },
      ],
      example: `animFX.onAnimationEnd(SpriteKind.Player, "attack", function (sprite) {
    sprite.sayText("Done!", 500, false)
})`,
    },
    {
      slug: "on-animation-looped",
      title: "on animation looped",
      blockString: "on $sprite of kind $kind=spritekind animation $name looped",
      group: "General",
      weight: 88,
      problem: "Your character is running across the screen in a loop, and you want to play a footstep sound effect or spawn dust particles each time their stride repeats.",
      whatItDoes: "Runs code every time a looping animation wraps past its last frame and starts over from the beginning.",
      parameters: [
        { name: "kind", type: "number", meaning: "The sprite kind to watch (such as SpriteKind.Player)." },
        { name: "name", type: "string", default: "\"\"", meaning: "The name of the looping animation to track, or blank to respond to any looping animation." },
        { name: "handler", type: "(sprite: Sprite) => void", meaning: "The code to run each time the loop restarts." },
      ],
      example: `animFX.onAnimationLoop(SpriteKind.Player, "run", function (sprite) {
    music.play(music.melodyPlayable(music.footstep), music.PlaybackMode.InBackground)
})`,
    },
    {
      slug: "stop-animation",
      title: "stop animation",
      blockString: "stop animation on $sprite=variables_get(mySprite)",
      group: "General",
      weight: 80,
      problem: "Your character was walking, but the player let go of the controller, and you need to stop their movement animation immediately.",
      whatItDoes: "Immediately stops any animation currently running on the sprite. This does not trigger any animation ended events.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite whose animation should be stopped." },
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
      problem: "You want to make sure the player cannot jump or swing their sword again until their current attack animation is completely done.",
      whatItDoes: "Checks whether a sprite is actively playing an animation.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite to check." },
      ],
      returns: { type: "boolean", meaning: "true if the sprite is currently animating, or false if it is idle." },
      example: `let hero = sprites.create(img\`.\`, SpriteKind.Player)
if (!animFX.isAnimating(hero)) {
    animFX.playAnimation(hero, [img\`.\`], 100, false, "jump")
}`,
    },
    {
      slug: "flip-frames",
      title: "flip frames",
      blockString: "flip frames $frames $axis",
      group: "General",
      weight: 60,
      problem: "You drew walk frames facing right, but you do not want to redraw the entire animation by hand just so your character can face left.",
      whatItDoes: "Creates a new copy of an animation with every frame flipped horizontally, vertically, or both. Your original frames are left unchanged.",
      parameters: [
        { name: "frames", type: "Image[]", meaning: "The animation frames you want to flip." },
        { name: "axis", type: "FlipAxis", meaning: "The direction to mirror the frames (Horizontal, Vertical, or Both)." },
      ],
      returns: { type: "Image[]", meaning: "A new list of flipped frames ready to be played." },
      example: `let rightWalk = [img\`.\`]
let leftWalk = animFX.flipFrames(rightWalk, animFX.FlipAxis.Horizontal)`,
    },
    {
      slug: "combine-animations",
      title: "combine animations",
      blockString: "combine animations $animations",
      group: "General",
      weight: 55,
      problem: "You have separate animations for charging up, swinging a weapon, and sheathing it, and you want to string them into one continuous combo attack.",
      whatItDoes: "Combines multiple animation frame arrays into a single list of frames that play in sequence.",
      parameters: [
        { name: "animations", type: "Image[][]", meaning: "A list containing each animation array you want to merge together." },
      ],
      returns: { type: "Image[]", meaning: "A single array containing all frames combined in order." },
      example: `let charge = [img\`.\`]
let swing = [img\`.\`]
let combo = animFX.combineAnimations([charge, swing])`,
    },
    {
      slug: "rotate-frames",
      title: "rotate frames",
      blockString: "rotate frames $frames by $deg",
      group: "General",
      weight: 58,
      problem: "You drew a spaceship with thruster flames pointing up, and you want to use the same animation when it faces right, down, or left without redrawing it.",
      whatItDoes: "Creates a new set of frames rotated clockwise by 90, 180, or 270 degrees. For 90° and 270°, the width and height swap automatically.",
      parameters: [
        { name: "frames", type: "Image[]", meaning: "The animation frames to rotate." },
        { name: "deg", type: "RotateDegrees", meaning: "The angle to turn clockwise (Deg90, Deg180, or Deg270)." },
      ],
      returns: { type: "Image[]", meaning: "A new array of rotated animation frames." },
      example: `let shipUp = [img\`.\`]
let shipRight = animFX.rotateFrames(shipUp, animFX.RotateDegrees.Deg90)`,
    },
    {
      slug: "anchor-sprite",
      title: "anchor sprite",
      blockString: "anchor $sprite=variables_get(mySprite) at $pivot using original frames $original",
      group: "General",
      weight: 52,
      problem: "You rotated a tall sprite 90 degrees to make it fall down, but swapping width and height caused its feet to snap off the ground and float into the air.",
      whatItDoes: "Shifts a sprite's position after rotating its frames so a specific point (like its feet or top-left corner) stays firmly planted in place.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite that needs repositioning." },
        { name: "pivot", type: "PivotPoint", meaning: "The anchor point to keep locked in place (such as Bottom, Center, or TopLeft)." },
        { name: "original", type: "Image[]", meaning: "The original un-rotated frames, used to calculate how much the sprite's size changed." },
      ],
      example: `let standing = [img\`.\`]
let fallen = animFX.rotateFrames(standing, animFX.RotateDegrees.Deg90)
let hero = sprites.create(standing[0], SpriteKind.Player)
animFX.playAnimation(hero, fallen, 100, false)
animFX.anchorSprite(hero, animFX.PivotPoint.Bottom, standing)`,
    }
  ],
};
