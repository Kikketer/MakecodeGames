import type { ExtensionDoc } from "@/content/extensions/types";

export const gravity: ExtensionDoc = {
  owner: "AlricGael",
  repo: "gravity",
  displayName: "Gravity",
  packageSlug: "github:AlricGael/gravity",
  description: "Add realistic gravity, jumping, double jumps, wall jumps, and somersault animations to sprites in platformer games.",
  visual: { kind: "block-collage", url: "/extensions/AlricGael/gravity/artwork/hero.svg", alt: "Generated block collage for Gravity", sourceUrl: "https://github.com/AlricGael/gravity" },

  tools: [
    {
      slug: "give-gravity",
      title: "give gravity",
      blockId: "gravity_enable",
      blockString: "give gravity to $sprite=variables_get(mySprite) strength $strength",
      group: "Gravity",
      weight: 100,
      problem: "You are building a platformer game and need your hero or enemies to fall down toward platforms instead of floating around in space.",
      whatItDoes: "Applies downward acceleration to a sprite so it falls until landing on a wall tile or the screen bottom. If you do not have a tilemap, it automatically keeps the sprite inside the screen.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite that will fall with gravity." },
        { name: "strength", type: "number", default: "400", meaning: "Downward acceleration in pixels per second squared (higher values make it fall faster)." },
      ],
      example: `let mySprite = sprites.create(img\`.\`, SpriteKind.Player)
gravity.enable(mySprite, 400)`,
    },
    {
      slug: "remove-gravity",
      title: "remove gravity",
      blockId: "gravity_disable",
      blockString: "remove gravity from $sprite=variables_get(mySprite)",
      group: "Gravity",
      weight: 95,
      problem: "You want your character to climb up a ladder, swim through water, or freeze during a cutscene without falling.",
      whatItDoes: "Turns off gravity acceleration on a sprite and stops its downward speed immediately so it stays put.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite that should stop falling." },
      ],
      example: `let mySprite = sprites.create(img\`.\`, SpriteKind.Player)
gravity.enable(mySprite, 400)
gravity.disable(mySprite)`,
    },
    {
      slug: "flip-gravity",
      title: "flip gravity",
      blockId: "gravity_flip",
      blockString: "flip gravity of $sprite=variables_get(mySprite)",
      group: "Gravity",
      weight: 94,
      problem: "You want to create an anti-gravity zone or a special level where your player walks upside-down on the ceiling.",
      whatItDoes: "Inverts the direction of gravity for a sprite, making it fall toward the ceiling or flip back down to the floor.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite whose gravity direction will flip." },
      ],
      example: `let mySprite = sprites.create(img\`.\`, SpriteKind.Player)
gravity.enable(mySprite, 400)
gravity.flipGravity(mySprite)`,
    },
    {
      slug: "set-max-fall-speed",
      title: "set max fall speed",
      blockId: "gravity_set_max_fall_speed",
      blockString: "set max fall speed of $sprite=variables_get(mySprite) to $speed",
      group: "Gravity",
      weight: 93,
      problem: "Your character falls so fast off high ledges that it accidentally glitches straight through thin platforms or floor walls.",
      whatItDoes: "Limits how fast a sprite can fall in pixels per second to prevent wall clipping and keep falls manageable. Set to 0 for unlimited fall speed.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite whose falling speed you want to cap." },
        { name: "speed", type: "number", default: "200", meaning: "Maximum fall speed in pixels per second (use 0 for no limit)." },
      ],
      example: `let mySprite = sprites.create(img\`.\`, SpriteKind.Player)
gravity.enable(mySprite, 400)
gravity.setMaxFallSpeed(mySprite, 200)`,
    },
    {
      slug: "is-on-ground",
      title: "is on the ground",
      blockId: "gravity_is_on_ground",
      blockString: "$sprite=variables_get(mySprite) is on the ground",
      group: "Gravity",
      weight: 92,
      problem: "You want to show a walking animation only when your player is running on solid ground, and switch to a falling pose in mid-air.",
      whatItDoes: "Checks whether a sprite is standing on a tilemap wall, the screen bottom, or the ceiling when gravity is flipped.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite to check." },
      ],
      returns: { type: "boolean", meaning: "true if the sprite is currently resting on the ground or ceiling." },
      example: `let mySprite = sprites.create(img\`.\`, SpriteKind.Player)
gravity.enable(mySprite, 400)
game.onUpdate(function () {
    if (gravity.isOnGround(mySprite)) {
        mySprite.sayText("On ground!")
    }
})`,
    },
    {
      slug: "jump",
      title: "jump",
      blockId: "gravity_jump",
      blockString: "make $sprite=variables_get(mySprite) jump $height pixels high",
      group: "Jump",
      weight: 90,
      problem: "You want your player to leap cleanly over pits, spikes, or enemies whenever the player presses the jump button.",
      whatItDoes: "Launches a sprite upward to reach an exact height in pixels, regardless of gravity strength. It includes built-in tolerances so jumps still trigger right after stepping off ledges or just before hitting the ground.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite that should jump." },
        { name: "height", type: "number", default: "40", meaning: "How high the sprite will jump in pixels." },
      ],
      example: `let mySprite = sprites.create(img\`.\`, SpriteKind.Player)
gravity.enable(mySprite, 400)
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    gravity.jump(mySprite, 40)
})`,
    },
    {
      slug: "cut-jump",
      title: "cut jump",
      blockId: "gravity_cut_jump",
      blockString: "cut jump of $sprite=variables_get(mySprite)",
      group: "Jump",
      weight: 89,
      problem: "You want responsive controls where tapping the jump button quickly gives a small hop, but holding it down gives a full-height jump.",
      whatItDoes: "Cuts short an active jump by halving the sprite's upward velocity. Place this inside a button release event for variable jump heights.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite whose jump you want to cut short." },
      ],
      example: `let mySprite = sprites.create(img\`.\`, SpriteKind.Player)
gravity.enable(mySprite, 400)
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    gravity.jump(mySprite, 40)
})
controller.A.onEvent(ControllerButtonEvent.Released, function () {
    gravity.cutJump(mySprite)
})`,
    },
    {
      slug: "set-max-jumps",
      title: "set max jumps",
      blockId: "gravity_set_max_jumps",
      blockString: "set max jumps of $sprite=variables_get(mySprite) to $count",
      group: "Jump",
      weight: 88,
      problem: "You want to reward the player with a double-jump or triple-jump ability after picking up a winged boot power-up.",
      whatItDoes: "Sets the maximum number of jumps a sprite can perform before needing to land on the ground again (for example, 2 for a double jump).",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite that gets extra jumps." },
        { name: "count", type: "number", default: "2", meaning: "Total jumps allowed before landing (e.g., 2 for double jump, 3 for triple jump)." },
      ],
      example: `let mySprite = sprites.create(img\`.\`, SpriteKind.Player)
gravity.enable(mySprite, 400)
gravity.setMaxJumps(mySprite, 2)`,
    },
    {
      slug: "jumps-left",
      title: "jumps left",
      blockId: "gravity_jumps_left",
      blockString: "jumps left of $sprite=variables_get(mySprite)",
      group: "Jump",
      weight: 87,
      problem: "You want to display a feather icon or change sprite colors so players know whether their mid-air double jump is still ready.",
      whatItDoes: "Returns the number of mid-air jumps the sprite can still perform before it has to land back on the ground.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite to check for remaining jumps." },
      ],
      returns: { type: "number", meaning: "The number of remaining jumps before landing." },
      example: `let mySprite = sprites.create(img\`.\`, SpriteKind.Player)
gravity.enable(mySprite, 400)
gravity.setMaxJumps(mySprite, 2)
let remaining = gravity.jumpsLeft(mySprite)`,
    },
    {
      slug: "set-wall-jump",
      title: "set wall jump",
      blockId: "gravity_set_wall_jump",
      blockString: "set wall jump of $sprite=variables_get(mySprite) $enabled=toggleOnOff",
      group: "Walls",
      weight: 80,
      problem: "You want your ninja hero to slide down vertical shafts and kick off walls back and forth to reach higher platforms.",
      whatItDoes: "Enables wall sliding and wall jumping. While sliding down a wall in mid-air, jumping pushes the sprite away from the wall and restores its mid-air jumps.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite that can jump off walls." },
        { name: "enabled", type: "boolean", default: "true", meaning: "true to turn on wall jumping, false to disable it." },
      ],
      example: `let mySprite = sprites.create(img\`.\`, SpriteKind.Player)
gravity.enable(mySprite, 400)
gravity.setWallJump(mySprite, true)`,
    },
    {
      slug: "set-somersault",
      title: "set somersault",
      blockId: "gravity_set_somersault",
      blockString: "set somersault of $sprite=variables_get(mySprite) $enabled=toggleOnOff",
      group: "Animation",
      weight: 75,
      problem: "You want your player character to do a cool gymnastic front-flip whenever performing a double jump or wall kick.",
      whatItDoes: "Enables an automatic full rotation animation on mid-air jumps and wall jumps. The sprite rotates in the direction it is moving and automatically lands upright on its feet.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite that will flip during air jumps." },
        { name: "enabled", type: "boolean", default: "true", meaning: "true to enable automatic somersaults, false to turn them off." },
      ],
      example: `let mySprite = sprites.create(img\`.\`, SpriteKind.Player)
gravity.enable(mySprite, 400)
gravity.setMaxJumps(mySprite, 2)
gravity.setSomersault(mySprite, true)`,
    },
    {
      slug: "somersault",
      title: "somersault",
      blockId: "gravity_somersault",
      blockString: "make $sprite=variables_get(mySprite) do a somersault",
      group: "Animation",
      weight: 74,
      problem: "You want your hero to do a stylish flip after driving off a stunt ramp or pressing a special trick button.",
      whatItDoes: "Rotates the sprite one full 360-degree turn over 0.4 seconds. If the sprite lands before finishing the flip, it immediately snaps upright so it always lands on its feet.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite that will perform the somersault." },
      ],
      example: `let mySprite = sprites.create(img\`.\`, SpriteKind.Player)
gravity.enable(mySprite, 400)
controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    gravity.somersault(mySprite)
})`,
    },
    {
      slug: "on-land",
      title: "on land",
      blockId: "gravity_on_land",
      blockString: "on $sprite lands",
      group: "Events",
      weight: 70,
      problem: "You want to kick up a small dust cloud and play a heavy thud sound effect whenever your character hits the ground after a fall.",
      whatItDoes: "Listens for landing events and runs your code whenever any sprite with gravity touches down on the ground or ceiling.",
      parameters: [
        { name: "handler", type: "(sprite: Sprite) => void", default: "", meaning: "The block of code to run when a sprite lands, receiving the sprite that touched down." },
      ],
      example: `gravity.onLand(function (sprite) {
    sprite.startEffect(effects.ashes, 100)
})`,
    },
    {
      slug: "on-jump",
      title: "on jump",
      blockId: "gravity_on_jump",
      blockString: "on $sprite jumps",
      group: "Events",
      weight: 69,
      problem: "You want to play an arcade spring sound effect and spawn jump sparks every time a character leaps into the air.",
      whatItDoes: "Runs custom code whenever any sprite performs a jump, including normal ground jumps, double jumps, and wall kicks.",
      parameters: [
        { name: "handler", type: "(sprite: Sprite) => void", default: "", meaning: "The block of code to run when a sprite jumps, receiving the jumping sprite." },
      ],
      example: `gravity.onJump(function (sprite) {
    sprite.sayText("Hop!", 300)
})`,
    }
  ],
};
