import type { ExtensionDoc } from "@/content/extensions/types";

export const arcadeMultiEvents: ExtensionDoc = {
  owner: "riknoll",
  repo: "arcade-multi-events",
  displayName: "Multi Events",
  packageSlug: "github:riknoll/arcade-multi-events",
  description: "Register event handlers and find sprites or tiles across multiple kinds and types at the same time.",
  visual: { kind: "forum-image", url: "https://us1.discourse-cdn.com/flex020/uploads/makecode/original/3X/4/6/4630255d6fa361ab592aad64cb694aec83e0a13a.gif", alt: "Forum announcement image for Multi Events", sourceUrl: "https://forum.makecode.com/t/41949/1" },

  tools: [
    {
      slug: "on-created",
      title: "on created",
      blockId: "multi_events_onCreated",
      blockString: "on created $sprite of kind $kinds",
      group: "Global",
      weight: 100,
      problem: "You have multiple enemy types (like slimes, bats, and skeletons) and want to run the exact same setup logic whenever any of them spawn without copy-pasting your code.",
      whatItDoes: "Runs the enclosed code whenever a sprite belonging to any of the specified sprite kinds is created.",
      parameters: [
        { name: "kinds", type: "number[]", meaning: "The list of sprite kinds to listen for." },
        { name: "handler", type: "(sprite: Sprite) => void", meaning: "The code to run when a matching sprite is spawned." },
      ],
      example: `multiEvents.onCreated(multiEvents.spriteKinds(SpriteKind.Enemy, SpriteKind.Food), function (sprite) {
    sprite.sayText("Hello!")
})`,
    },
    {
      slug: "on-destroyed",
      title: "on destroyed",
      blockId: "multi_events_onDestroyed",
      blockString: "on destroyed $sprite of kind $kinds",
      group: "Global",
      weight: 90,
      problem: "You want to play an explosion sound and spawn bonus loot whenever any enemy minion or boss sprite is destroyed in your game.",
      whatItDoes: "Triggers an event whenever any sprite matching any of the listed sprite kinds is destroyed.",
      parameters: [
        { name: "kinds", type: "number[]", meaning: "The list of sprite kinds to monitor." },
        { name: "handler", type: "(sprite: Sprite) => void", meaning: "The code to run when a matching sprite is destroyed." },
      ],
      example: `multiEvents.onDestroyed(multiEvents.spriteKinds(SpriteKind.Enemy, SpriteKind.Projectile), function (sprite) {
    info.changeScoreBy(10)
})`,
    },
    {
      slug: "on-overlap",
      title: "on overlap",
      blockId: "multi_events_onOverlap",
      blockString: "on $sprite of kind $kinds overlaps $otherSprite of kind $otherKinds",
      group: "Global",
      weight: 80,
      problem: "You have several types of friendly attacks (lasers, rockets, swords) and several enemy types, and you need any weapon to damage any enemy without making dozens of duplicate overlap blocks.",
      whatItDoes: "Listens for collisions between any sprite from the first list of kinds and any sprite from the second list of kinds.",
      parameters: [
        { name: "kinds", type: "number[]", meaning: "The sprite kinds for the first colliding sprite." },
        { name: "otherKinds", type: "number[]", meaning: "The sprite kinds for the second colliding sprite." },
        { name: "handler", type: "(sprite: Sprite, otherSprite: Sprite) => void", meaning: "The code to run when the two sprites collide." },
      ],
      example: `multiEvents.onOverlap(multiEvents.spriteKinds(SpriteKind.Player), multiEvents.spriteKinds(SpriteKind.Enemy, SpriteKind.Food), function (sprite, otherSprite) {
    otherSprite.destroy()
})`,
    },
    {
      slug: "on-overlap-tile",
      title: "on overlap tile",
      blockId: "multi_events_onOverlapTile",
      blockString: "on $sprite of kind $kinds overlaps $tiles at $location",
      group: "Global",
      weight: 70,
      problem: "You have different hazard tiles like lava, spikes, and acid pools on your map, and you want any player or friendly follower to take damage when touching any of them.",
      whatItDoes: "Runs code whenever any sprite matching the given kinds walks onto or overlaps any of the specified tile images.",
      parameters: [
        { name: "kinds", type: "number[]", meaning: "The sprite kinds that can trigger the tile overlap." },
        { name: "tiles", type: "Image[]", meaning: "The list of tile images to check against." },
        { name: "handler", type: "(sprite: Sprite, location: tiles.Location) => void", meaning: "The code to run when a matching sprite touches a matching tile." },
      ],
      example: `multiEvents.onOverlapTile(multiEvents.spriteKinds(SpriteKind.Player), multiEvents.tileList(img\`.\`, img\`.\`), function (sprite, location) {
    info.changeLifeBy(-1)
})`,
    },
    {
      slug: "on-hit-wall",
      title: "on hit wall",
      blockId: "multi_events_onHitWall",
      blockString: "on $sprite of kind $kinds hits wall at $location",
      group: "Global",
      weight: 60,
      problem: "You have arrows, fireballs, and bouncy balls that should all play a 'thud' sound effect and disappear when bumping into any tilemap wall.",
      whatItDoes: "Fires an event when any sprite of the specified kinds collides with a solid wall tile on the tilemap.",
      parameters: [
        { name: "kinds", type: "number[]", meaning: "The sprite kinds to monitor for wall collisions." },
        { name: "handler", type: "(sprite: Sprite, location: tiles.Location) => void", meaning: "The code to run when a matching sprite hits a wall." },
      ],
      example: `multiEvents.onHitWall(multiEvents.spriteKinds(SpriteKind.Enemy, SpriteKind.Projectile), function (sprite, location) {
    sprite.destroy()
})`,
    },
    {
      slug: "on-created-local",
      title: "on created (local)",
      blockId: "multi_events_onCreatedLocal",
      blockString: "on created $sprite of kind $kinds",
      group: "Local",
      weight: 100,
      problem: "You want to set up sprite creation logic for multiple kinds inside a function or custom level-loader block instead of placing it on the root workspace.",
      whatItDoes: "Listens for created sprites of the specified kinds. This block is designed to be placed as a statement inside functions or other blocks.",
      parameters: [
        { name: "kinds", type: "number[]", meaning: "The list of sprite kinds to listen for." },
        { name: "handler", type: "(sprite: Sprite) => void", meaning: "The code to run when a matching sprite is spawned." },
      ],
      example: `function initLevel() {
    multiEvents.onCreatedLocal(multiEvents.spriteKinds(SpriteKind.Enemy), function (sprite) {
        sprite.setVelocity(20, 0)
    })
}
initLevel()`,
    },
    {
      slug: "on-destroyed-local",
      title: "on destroyed (local)",
      blockId: "multi_events_onDestroyedLocal",
      blockString: "on destroyed $sprite of kind $kinds",
      group: "Local",
      weight: 90,
      problem: "You are organizing your game logic inside functions and want to set up destruction handlers for multiple sprite types within a specific setup function.",
      whatItDoes: "Registers an event handler for sprite destruction across multiple sprite kinds that can sit inside functions or other statements.",
      parameters: [
        { name: "kinds", type: "number[]", meaning: "The list of sprite kinds to monitor." },
        { name: "handler", type: "(sprite: Sprite) => void", meaning: "The code to run when a matching sprite is destroyed." },
      ],
      example: `function setupEnemies() {
    multiEvents.onDestroyedLocal(multiEvents.spriteKinds(SpriteKind.Enemy), function (sprite) {
        music.baDing.play()
    })
}
setupEnemies()`,
    },
    {
      slug: "on-overlap-local",
      title: "on overlap (local)",
      blockId: "multi_events_onOverlapLocal",
      blockString: "on $sprite of kind $kinds overlaps $otherSprite of kind $otherKinds",
      group: "Local",
      weight: 80,
      problem: "You want to register multi-kind collision rules inside a helper function or game mode switcher rather than on the main workspace background.",
      whatItDoes: "Registers an overlap listener between multiple sets of sprite kinds as a regular statement that can be nested inside functions.",
      parameters: [
        { name: "kinds", type: "number[]", meaning: "The sprite kinds for the first colliding sprite." },
        { name: "otherKinds", type: "number[]", meaning: "The sprite kinds for the second colliding sprite." },
        { name: "handler", type: "(sprite: Sprite, otherSprite: Sprite) => void", meaning: "The code to run when the two sprites collide." },
      ],
      example: `function setupCollisions() {
    multiEvents.onOverlapLocal(multiEvents.spriteKinds(SpriteKind.Player), multiEvents.spriteKinds(SpriteKind.Food), function (sprite, otherSprite) {
        otherSprite.destroy()
    })
}
setupCollisions()`,
    },
    {
      slug: "on-overlap-tile-local",
      title: "on overlap tile (local)",
      blockId: "multi_events_onOverlapTileLocal",
      blockString: "on $sprite of kind $kinds overlaps $tiles at $location",
      group: "Local",
      weight: 70,
      problem: "You want to bind tile interactions for several sprite types inside a level-generation function instead of keeping global event blocks around.",
      whatItDoes: "Registers a tile overlap event for multiple sprite kinds and tile types that can be called inside functions and control blocks.",
      parameters: [
        { name: "kinds", type: "number[]", meaning: "The sprite kinds that can trigger the tile overlap." },
        { name: "tiles", type: "Image[]", meaning: "The list of tile images to check against." },
        { name: "handler", type: "(sprite: Sprite, location: tiles.Location) => void", meaning: "The code to run when a matching sprite touches a matching tile." },
      ],
      example: `function setupLava() {
    multiEvents.onOverlapTileLocal(multiEvents.spriteKinds(SpriteKind.Player), multiEvents.tileList(img\`.\`), function (sprite, location) {
        game.gameOver(false)
    })
}
setupLava()`,
    },
    {
      slug: "on-hit-wall-local",
      title: "on hit wall (local)",
      blockId: "multi_events_onHitWallLocal",
      blockString: "on $sprite of kind $kinds hits wall at $location",
      group: "Local",
      weight: 60,
      problem: "You want to set up wall collision logic for multiple sprite kinds from inside an initialization function instead of at the top level.",
      whatItDoes: "Registers a wall hit listener for multiple sprite kinds that can be called inline as a statement within functions.",
      parameters: [
        { name: "kinds", type: "number[]", meaning: "The sprite kinds to monitor for wall collisions." },
        { name: "handler", type: "(sprite: Sprite, location: tiles.Location) => void", meaning: "The code to run when a matching sprite hits a wall." },
      ],
      example: `function setupWalls() {
    multiEvents.onHitWallLocal(multiEvents.spriteKinds(SpriteKind.Projectile), function (sprite, location) {
        sprite.destroy()
    })
}
setupWalls()`,
    },
    {
      slug: "all-of-kind",
      title: "array of sprites of kind",
      blockId: "multi_events_allOfKind",
      blockString: "array of sprites of kind $kinds",
      group: "Arrays",
      weight: 110,
      problem: "You activate a screen-clearing bomb power-up and need to find and destroy all enemies, enemy projectiles, and obstacles in one shot.",
      whatItDoes: "Collects and returns all active sprites that match any of the provided sprite kinds into a single array.",
      parameters: [
        { name: "kinds", type: "number[]", meaning: "The list of sprite kinds to gather." },
      ],
      returns: { type: "Sprite[]", meaning: "A combined array containing all active sprites belonging to any of the specified kinds." },
      example: `let targets = multiEvents.allOfKind(multiEvents.spriteKinds(SpriteKind.Enemy, SpriteKind.Food))
for (let sprite of targets) {
    sprite.destroy()
}`,
    },
    {
      slug: "get-tiles-by-type",
      title: "array of all locations",
      blockId: "multi_events_getTilesByType",
      blockString: "array of all $tileImages locations",
      group: "Arrays",
      weight: 100,
      problem: "You want to spawn collectible coins randomly on grass, dirt, or sand tiles, and need a single list of all those valid spots.",
      whatItDoes: "Finds all locations on the current tilemap that use any of the specified tile images and returns them in an array.",
      parameters: [
        { name: "tileImages", type: "Image[]", meaning: "The list of tile images to find on the tilemap." },
      ],
      returns: { type: "tiles.Location[]", meaning: "An array containing every tile location that matches any of the tile images." },
      example: `let spawnSpots = multiEvents.getTilesByType(multiEvents.tileList(img\`.\`, img\`.\`))
for (let loc of spawnSpots) {
    tiles.setTileAt(loc, img\`.\`)
}`,
    },
    {
      slug: "sprite-kinds",
      title: "sprite kinds",
      blockId: "multi_events_spriteKinds",
      blockString: "$kind1||or $kind2 or $kind3 or $kind4 or $kind5 or $kind6 or $kind7 or $kind8 or $kind9",
      group: "Arrays",
      weight: 1,
      problem: "You want to pass several sprite kinds into a multi-event block or helper without manually creating a numbered list.",
      whatItDoes: "Combines up to nine sprite kinds into a list that can be passed directly to multi-event blocks.",
      parameters: [
        { name: "kind1", type: "number", meaning: "The first sprite kind to include." },
        { name: "kind2", type: "number", meaning: "Optional second sprite kind." },
        { name: "kind3", type: "number", meaning: "Optional third sprite kind." },
        { name: "kind4", type: "number", meaning: "Optional fourth sprite kind." },
        { name: "kind5", type: "number", meaning: "Optional fifth sprite kind." },
        { name: "kind6", type: "number", meaning: "Optional sixth sprite kind." },
        { name: "kind7", type: "number", meaning: "Optional seventh sprite kind." },
        { name: "kind8", type: "number", meaning: "Optional eighth sprite kind." },
        { name: "kind9", type: "number", meaning: "Optional ninth sprite kind." },
      ],
      returns: { type: "number[]", meaning: "An array containing the specified sprite kinds." },
      example: "let kinds = multiEvents.spriteKinds(SpriteKind.Player, SpriteKind.Enemy, SpriteKind.Food)",
    },
    {
      slug: "tile-list",
      title: "tile list",
      blockId: "multi_events_tileList",
      blockString: "$tile1||or $tile2 or $tile3 or $tile4 or $tile5 or $tile6 or $tile7 or $tile8 or $tile9",
      group: "Arrays",
      weight: 0,
      problem: "You need to feed multiple tile types into a multi-tile overlap event or tile location search block in an easy-to-read way.",
      whatItDoes: "Combines up to nine tile images into a list suitable for multi-tile events and tile lookups.",
      parameters: [
        { name: "tile1", type: "Image", meaning: "The first tile image to include." },
        { name: "tile2", type: "Image", meaning: "Optional second tile image." },
        { name: "tile3", type: "Image", meaning: "Optional third tile image." },
        { name: "tile4", type: "Image", meaning: "Optional fourth tile image." },
        { name: "tile5", type: "Image", meaning: "Optional fifth tile image." },
        { name: "tile6", type: "Image", meaning: "Optional sixth tile image." },
        { name: "tile7", type: "Image", meaning: "Optional seventh tile image." },
        { name: "tile8", type: "Image", meaning: "Optional eighth tile image." },
        { name: "tile9", type: "Image", meaning: "Optional ninth tile image." },
      ],
      returns: { type: "Image[]", meaning: "An array containing the specified tile images." },
      example: "let hazards = multiEvents.tileList(img`.`, img`.`)",
    }
  ],
};
