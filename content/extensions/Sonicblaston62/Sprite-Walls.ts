import type { ExtensionDoc } from "@/content/extensions/types";

export const spriteWalls: ExtensionDoc = {
  owner: "Sonicblaston62",
  repo: "Sprite-Walls",
  displayName: "Sprite Walls",
  packageSlug: "github:Sonicblaston62/Sprite-Walls",
  description: "Add solid obstacles, pushable crates, stacked towers, moving platforms, and crush detection using sprite-to-sprite physics.",
  visual: { kind: "block-collage", url: "/extensions/Sonicblaston62/Sprite-Walls/artwork/hero.svg", alt: "Generated block collage for Sprite Walls", sourceUrl: "https://github.com/Sonicblaston62/Sprite-Walls" },

  tools: [
    {
      slug: "handle-solid-collision",
      title: "stop when colliding with",
      blockString: "stop $spriteA when colliding with $spriteB",
      group: "Solid Collisions",
      weight: 0,
      problem: "You want an enemy, locked door, or NPC sprite to act like a solid obstacle that your player cannot walk through.",
      whatItDoes: "Stops a sprite (or every sprite of a kind) from passing through another sprite or kind, treating them as completely solid walls. Run this once in 'on start'.",
      parameters: [
        { name: "spriteA", type: "Sprite | number", default: "mySprite", meaning: "The moving sprite or sprite kind that should be stopped." },
        { name: "spriteB", type: "Sprite | number", default: "SpriteKind.Enemy", meaning: "The obstacle sprite or sprite kind that blocks movement." },
      ],
      example: `let hero = sprites.create(img\`.\`, SpriteKind.Player)
let guard = sprites.create(img\`.\`, SpriteKind.Enemy)
CollisionHandler.handleSolidCollision(hero, guard)`,
    },
    {
      slug: "handle-pushable-collision",
      title: "allow to push",
      blockString: "allow $spriteA to push $spriteB in $direction||at speed $speed",
      group: "Pushable Collisions",
      weight: 0,
      problem: "You are making a puzzle game where your character needs to shove boulders or wooden crates around a room.",
      whatItDoes: "Enables one sprite or kind to push another sprite or kind in the allowed directions. Pushed sprites respect walls, tilemap boundaries, and other obstacles.",
      parameters: [
        { name: "spriteA", type: "Sprite | number", default: "mySprite", meaning: "The sprite or sprite kind that does the pushing." },
        { name: "spriteB", type: "Sprite | number", default: "SpriteKind.Food", meaning: "The sprite or sprite kind that gets pushed." },
        { name: "direction", type: "PushDirection", default: "CollisionHandler.PushDirection.Omnidirectional", meaning: "The direction pushing is allowed (left and right, up and down, or any direction)." },
        { name: "speed", type: "number", default: "0", meaning: "Optional max pushing speed in pixels per second. 0 moves as fast as the pusher." },
      ],
      example: `let hero = sprites.create(img\`.\`, SpriteKind.Player)
let box = sprites.create(img\`.\`, SpriteKind.Food)
CollisionHandler.handlePushableCollision(hero, box, CollisionHandler.PushDirection.Omnidirectional, 40)`,
    },
    {
      slug: "on-event",
      title: "on event",
      blockString: "on $sprite of kind $kind $event $otherSprite of kind $otherKind",
      group: "Events",
      weight: 100,
      problem: "You want to crush the player if an elevator smashes them into the ceiling, or play a sound when they jump onto an enemy.",
      whatItDoes: "Runs code when two solid or pushable sprites bump into each other, start standing on top of each other, push one another, or squish each other. Triggers once when the interaction starts.",
      parameters: [
        { name: "kind", type: "number", default: "SpriteKind.Player", meaning: "The kind of the primary sprite." },
        { name: "event", type: "SpriteWallsEvent", default: "CollisionHandler.SpriteWallsEvent.SquishedBy", meaning: "The event to listen for: bumps into, starts standing on, is pushed by, or is squished by." },
        { name: "otherKind", type: "number", default: "SpriteKind.Enemy", meaning: "The kind of the other interacting sprite." },
        { name: "handler", type: "(sprite: Sprite, otherSprite: Sprite) => void", default: "null", meaning: "The code to run when the event occurs." },
      ],
      example: `CollisionHandler.onEvent(SpriteKind.Player, CollisionHandler.SpriteWallsEvent.SquishedBy, SpriteKind.Enemy, function (sprite, otherSprite) {
    sprite.destroy()
})`,
    },
    {
      slug: "set-pass-through",
      title: "make pass through",
      blockString: "make $spriteA pass through $spriteB $on",
      group: "Settings",
      weight: 40,
      problem: "You have a security laser that normally blocks all players, but you want a player with a keycard to walk straight through it.",
      whatItDoes: "Allows a specific sprite to ignore collisions with another specific sprite, even if their kinds are configured to collide.",
      parameters: [
        { name: "spriteA", type: "Sprite", default: "mySprite", meaning: "The sprite that should pass through." },
        { name: "spriteB", type: "Sprite", default: "otherSprite", meaning: "The sprite that will be phased through." },
        { name: "on", type: "boolean", default: "true", meaning: "True to let them pass through each other, or false to make them solid again." },
      ],
      example: `let hero = sprites.create(img\`.\`, SpriteKind.Player)
let gate = sprites.create(img\`.\`, SpriteKind.Enemy)
CollisionHandler.handleSolidCollision(hero, gate)
CollisionHandler.setPassThrough(hero, gate, true)`,
    },
    {
      slug: "set-push-speed",
      title: "set push speed",
      blockString: "set push speed of $target to $speed",
      group: "Settings",
      weight: 100,
      problem: "You have a massive iron anvil that should be heavy and slow to shove across the floor compared to light cardboard boxes.",
      whatItDoes: "Sets the maximum speed in pixels per second that a sprite (or kind) can be pushed, slowing down whoever is pushing it.",
      parameters: [
        { name: "target", type: "Sprite | number", default: "SpriteKind.Food", meaning: "The sprite or sprite kind whose push speed you want to set." },
        { name: "speed", type: "number", default: "30", meaning: "The maximum push speed in pixels per second. Set to 0 to push as fast as the pusher." },
      ],
      example: `let heavyBox = sprites.create(img\`.\`, SpriteKind.Food)
CollisionHandler.setPushSpeed(heavyBox, 20)`,
    },
    {
      slug: "set-can-be-pushed",
      title: "set can be pushed",
      blockString: "set $target can be pushed $on",
      group: "Settings",
      weight: 90,
      problem: "You want a block to be pushable across a puzzle room, but once it drops onto a target button, it should lock in place and become immovable.",
      whatItDoes: "Toggles whether a sprite or kind can be pushed. When turned off, the sprite freezes in place and behaves like an unmovable wall.",
      parameters: [
        { name: "target", type: "Sprite | number", default: "SpriteKind.Food", meaning: "The sprite or sprite kind to update." },
        { name: "on", type: "boolean", default: "true", meaning: "True to allow pushing, false to lock it like a wall." },
      ],
      example: `let box = sprites.create(img\`.\`, SpriteKind.Food)
CollisionHandler.setCanBePushed(box, false)`,
    },
    {
      slug: "set-carries",
      title: "set carries what stands on it",
      blockString: "set $target carries what stands on it $on",
      group: "Settings",
      weight: 80,
      problem: "You are building a moving platform or raft and want any character or crate riding on top to smoothly travel along with it.",
      whatItDoes: "Sets whether sprites resting on top of this sprite (or kind) move along with its horizontal motion. Enabled by default.",
      parameters: [
        { name: "target", type: "Sprite | number", default: "SpriteKind.Enemy", meaning: "The platform sprite or sprite kind carrying riders." },
        { name: "on", type: "boolean", default: "true", meaning: "True to carry riders along, false to let riders slip off." },
      ],
      example: `let platform = sprites.create(img\`.\`, SpriteKind.Enemy)
CollisionHandler.setCarries(platform, true)`,
    },
    {
      slug: "set-chain-limit",
      title: "set chain push limit",
      blockString: "set chain push limit to $count",
      group: "Settings",
      weight: 70,
      problem: "You want your player to only be strong enough to push a single crate at a time instead of bulldozing a line of four crates.",
      whatItDoes: "Limits how many pushable sprites can be pushed in a consecutive line (chain). Defaults to 8. Set to 0 to only allow pushing the single sprite you touch.",
      parameters: [
        { name: "count", type: "number", default: "8", meaning: "The maximum number of sprites that can push each other in a chain." },
      ],
      example: "CollisionHandler.setChainLimit(1)",
    },
    {
      slug: "set-step-up-height",
      title: "set step up height",
      blockString: "set step up height to $pixels",
      group: "Settings",
      weight: 60,
      problem: "Your player keeps snagging on the tiny bottom corners of crates or other players when running across them.",
      whatItDoes: "Sets how many vertical pixels a sprite can automatically step up onto when walking against another solid sprite. Defaults to 3 pixels.",
      parameters: [
        { name: "pixels", type: "number", default: "3", meaning: "The step-up tolerance in pixels." },
      ],
      example: "CollisionHandler.setStepUpHeight(4)",
    },
    {
      slug: "set-collision-passes",
      title: "set collision passes",
      blockString: "set collision passes to $passes",
      group: "Settings",
      weight: 50,
      problem: "You have tall stacks of three or four boxes that wobble and sink into each other, or your game needs a performance boost.",
      whatItDoes: "Configures how many times collisions are calculated per frame. Higher values make tall stacks and chains settle smoothly, while lower values run faster.",
      parameters: [
        { name: "passes", type: "number", default: "4", meaning: "Number of collision passes per frame (1 to 8)." },
      ],
      example: "CollisionHandler.setCollisionPasses(6)",
    },
    {
      slug: "is-standing",
      title: "is standing on something",
      blockString: "$sprite is standing on something",
      group: "Info",
      weight: 100,
      problem: "You want your character to be able to jump when standing on a box, an elevator, or another player's head, not just on floor tiles.",
      whatItDoes: "Returns true if the sprite is resting on solid ground tiles, or on top of another solid/supported sprite.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite to check." },
      ],
      returns: { type: "boolean", meaning: "True if the sprite is supported on ground or another solid sprite, false if falling or in the air." },
      example: `let hero = sprites.create(img\`.\`, SpriteKind.Player)
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (CollisionHandler.isStanding(hero)) {
        hero.vy = -150
    }
})`,
    },
    {
      slug: "sprites-on-top",
      title: "sprites stacked on top",
      blockString: "sprites stacked on top of $sprite",
      group: "Info",
      weight: 90,
      problem: "You want to find all players and items currently riding on an elevator so you can teleport or buff the entire group.",
      whatItDoes: "Returns a list of every sprite standing directly on this sprite, including sprites stacked on top of them higher up the pile.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The base sprite to inspect." },
      ],
      returns: { type: "Sprite[]", meaning: "An array of all sprites currently stacked above this sprite." },
      example: `let elevator = sprites.create(img\`.\`, SpriteKind.Enemy)
let riders = CollisionHandler.spritesOnTop(elevator)
for (let rider of riders) {
    rider.sayText("We are riding!")
}`,
    },
    {
      slug: "count-on-top",
      title: "number of sprites stacked",
      blockString: "number of sprites stacked on $sprite",
      group: "Info",
      weight: 95,
      problem: "You want a puzzle floor switch to trigger only when three or more players or boxes form a tower on top of it.",
      whatItDoes: "Returns the total count of sprites stacked on top of this sprite, counting the entire vertical pile.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite serving as the base." },
      ],
      returns: { type: "number", meaning: "The total number of sprites stacked above." },
      example: `let button = sprites.create(img\`.\`, SpriteKind.Food)
if (CollisionHandler.countOnTop(button) >= 2) {
    button.sayText("Unlocked!")
}`,
    },
    {
      slug: "set-debug-mode",
      title: "set Sprite Walls debug mode",
      blockString: "set Sprite Walls debug mode $on",
      group: "Debug",
      weight: 100,
      problem: "Your box collisions are behaving unexpectedly and you want to see visual outlines, sprite IDs, and standing links on the screen.",
      whatItDoes: "Draws diagnostic outlines on all tracked sprites (green when standing, yellow when airborne) along with ID numbers and stack connections. Also records the last 3 seconds of physics.",
      parameters: [
        { name: "on", type: "boolean", default: "true", meaning: "True to turn on visual debug mode, false to turn it off." },
      ],
      example: "CollisionHandler.setDebugMode(true)",
    },
    {
      slug: "print-debug-recording",
      title: "print Sprite Walls debug recording",
      blockString: "print Sprite Walls debug recording",
      group: "Debug",
      weight: 90,
      problem: "A physics bug just happened in your game and you want to see exactly what positions, velocities, and collisions took place frame-by-frame.",
      whatItDoes: "Prints the last 3 seconds of physics recording to the console. Debug mode must be enabled for data to be recorded.",
      parameters: [],
      example: `controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    CollisionHandler.printDebugRecording()
})`,
    }
  ],
};
