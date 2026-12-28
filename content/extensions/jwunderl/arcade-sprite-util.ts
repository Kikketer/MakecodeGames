import type { ExtensionDoc } from "@/content/extensions/types";

export const arcadeSpriteUtil: ExtensionDoc = {
  owner: "jwunderl",
  repo: "arcade-sprite-util",
  displayName: "Sprite Utils",
  packageSlug: "github:jwunderl/arcade-sprite-util",
  description: "Adds helpful sprite utilities to MakeCode Arcade, including angle and distance calculations, smooth movements, image transformations, and custom screen drawing.",
  visual: { kind: "forum-image", url: "https://us1.discourse-cdn.com/flex020/uploads/makecode/optimized/3X/c/a/cac0840f87c45358831ff44ad96afd3e55de67b7_2_690x397.png", alt: "Forum announcement image for Sprite Utils", sourceUrl: "https://forum.makecode.com/t/33914/1" },

  tools: [
    {
      slug: "is-destroyed",
      title: "is destroyed",
      blockId: "spriteutilextisdestroyed",
      blockString: "$sprite is destroyed",
      group: "Sprite",
      weight: 100,
      problem: "You want to check if an enemy or boss was defeated before running code on it, preventing game crashes when accessing deleted sprites.",
      whatItDoes: "Checks whether a sprite no longer exists or has already been destroyed, returning true if it is gone and false if it is still active.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite you want to check." },
      ],
      returns: { type: "boolean", meaning: "True if the sprite is destroyed or undefined; otherwise false." },
      example: `let enemy = sprites.create(img\`.\`, SpriteKind.Enemy)
enemy.destroy()
if (spriteutils.isDestroyed(enemy)) {
    game.splash("Enemy is gone!")
}`,
    },
    {
      slug: "distance-between",
      title: "distance between",
      blockId: "spriteutilextdistbw",
      blockString: "distance between $a and $b",
      group: "Sprite",
      weight: 90,
      problem: "You want a guard to sound an alarm or attack only when the player sneaks within 40 pixels of them.",
      whatItDoes: "Calculates the distance in pixels between the centers of two sprites, tile locations, or points. Returns 0 if either target is missing.",
      parameters: [
        { name: "a", type: "Sprite | tiles.Location | util.Point", default: "mySprite", meaning: "The first sprite, tile location, or point." },
        { name: "b", type: "Sprite | tiles.Location | util.Point", default: "myEnemy", meaning: "The second sprite, tile location, or point." },
      ],
      returns: { type: "number", meaning: "The straight-line distance between the two targets in pixels." },
      example: `let hero = sprites.create(img\`.\`, SpriteKind.Player)
let enemy = sprites.create(img\`.\`, SpriteKind.Enemy)
enemy.setPosition(100, 100)
let dist = spriteutils.distanceBetween(hero, enemy)`,
    },
    {
      slug: "velocity-angle",
      title: "velocity angle",
      blockId: "spriteutilheading",
      blockString: "$sprite velocity angle",
      group: "Sprite",
      weight: 75,
      problem: "You want an arrow or spaceship sprite to point directly in the direction it is flying across the screen.",
      whatItDoes: "Returns the current movement angle of a sprite in radians based on its horizontal (vx) and vertical (vy) velocities.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The moving sprite whose heading angle you want to get." },
      ],
      returns: { type: "number", meaning: "The angle of motion in radians." },
      example: `let projectile = sprites.create(img\`.\`, SpriteKind.Projectile)
projectile.setVelocity(50, 50)
let angle = spriteutils.heading(projectile)`,
    },
    {
      slug: "speed",
      title: "speed",
      blockId: "spriteutilspeed",
      blockString: "$sprite speed",
      group: "Sprite",
      weight: 73,
      problem: "You want to display a speedometer in a racing game or play a tire screech effect whenever the player travels faster than 80 pixels per second.",
      whatItDoes: "Calculates the total scalar speed of a sprite in pixels per second by combining its x and y velocities.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite whose overall speed you want to check." },
      ],
      returns: { type: "number", meaning: "The total speed in pixels per second." },
      example: `let racer = sprites.create(img\`.\`, SpriteKind.Player)
racer.setVelocity(60, 80)
let currentSpeed = spriteutils.speed(racer)`,
    },
    {
      slug: "move-over-time",
      title: "move over time",
      blockId: "spriteutilmoveto",
      blockString: "$sprite move to $location over $time ms||and pause $doPause",
      group: "Sprite",
      weight: 55,
      problem: "You want an NPC to walk smoothly from behind the counter to a doorway over exactly 2 seconds during a cutscene.",
      whatItDoes: "Glides a sprite to a target location, point, or sprite over a specified duration in milliseconds. Only works for sprites without acceleration or friction; manually setting velocity cancels the move.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite you want to move." },
        { name: "location", type: "Sprite | tiles.Location | util.Point", meaning: "The target sprite, tile location, or point destination." },
        { name: "time", type: "number", default: "100", meaning: "The travel time in milliseconds." },
        { name: "doPause", type: "boolean", default: "false", meaning: "Whether to pause the game thread until the movement finishes." },
      ],
      example: `let npc = sprites.create(img\`.\`, SpriteKind.Player)
let targetPoint = spriteutils.point(120, 80)
spriteutils.moveTo(npc, targetPoint, 2000)`,
    },
    {
      slug: "move-at-speed",
      title: "move at speed",
      blockId: "spriteutilmovetoatspeed",
      blockString: "$sprite move to $location at speed $speed||and pause $doPause",
      group: "Sprite",
      weight: 53,
      problem: "You want a pursuing ghost or zombie to glide toward the player's current position at a steady pace of 40 pixels per second.",
      whatItDoes: "Moves a sprite toward a target sprite, point, or tile location at a constant speed in pixels per second. Only works on sprites without acceleration or friction; manual velocity changes will cancel the movement.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite that will do the moving." },
        { name: "location", type: "Sprite | tiles.Location | util.Point", meaning: "The target sprite, point, or tile location to travel toward." },
        { name: "speed", type: "number", default: "100", meaning: "The travel speed in pixels per second." },
        { name: "doPause", type: "boolean", default: "false", meaning: "Whether to pause code execution until the movement reaches the destination." },
      ],
      example: `let ghost = sprites.create(img\`.\`, SpriteKind.Enemy)
let hero = sprites.create(img\`.\`, SpriteKind.Player)
ghost.setPosition(10, 10)
spriteutils.moveToAtSpeed(ghost, hero, 40)`,
    },
    {
      slug: "get-all-sprites-of-kind-within-pixels",
      title: "get all sprites of kind within pixels",
      blockString: "get all sprites of kind $kind within $distance pixels from $sprite",
      group: "Sprite",
      weight: 85,
      problem: "You want an exploding grenade to damage all enemy sprites within a 50-pixel blast radius.",
      whatItDoes: "Finds all sprites of a chosen kind within a specified distance from a sprite or location, returned in order from closest to farthest.",
      parameters: [
        { name: "kind", type: "number", meaning: "The SpriteKind to search for (e.g. SpriteKind.Enemy)." },
        { name: "distance", type: "number", default: "50", meaning: "The search radius in pixels." },
        { name: "sprite", type: "Sprite | tiles.Location | util.Point", default: "mySprite", meaning: "The center point or sprite to measure from." },
      ],
      returns: { type: "Sprite[]", meaning: "An array of nearby sprites sorted from closest to farthest." },
      example: `let hero = sprites.create(img\`.\`, SpriteKind.Player)
let nearbyEnemies = spriteutils.getSpritesWithin(SpriteKind.Enemy, 50, hero)
for (let enemy of nearbyEnemies) {
    enemy.destroy()
}`,
    },
    {
      slug: "angle",
      title: "angle",
      blockId: "spriteutilextanglebw",
      blockString: "angle from $a to $b",
      group: "Sprite",
      weight: 80,
      problem: "You want a stationary enemy turret to aim its cannon directly toward where your hero is standing.",
      whatItDoes: "Returns the angle in radians pointing from target A toward target B. Returns 0 if either target does not exist.",
      parameters: [
        { name: "a", type: "Sprite | tiles.Location | util.Point", default: "mySprite", meaning: "The origin sprite or position." },
        { name: "b", type: "Sprite | tiles.Location | util.Point", default: "myEnemy", meaning: "The destination sprite or position to aim at." },
      ],
      returns: { type: "number", meaning: "The angle between the two objects in radians." },
      example: `let turret = sprites.create(img\`.\`, SpriteKind.Enemy)
let hero = sprites.create(img\`.\`, SpriteKind.Player)
hero.setPosition(120, 80)
let aimAngle = spriteutils.angleFrom(turret, hero)`,
    },
    {
      slug: "place-angle-distance",
      title: "place angle distance",
      blockId: "spriteutilextplaceanglefrom",
      blockString: "place $spriteToMove angle $angleInRadians distance $distance from $fromSprite",
      group: "Sprite",
      weight: 70,
      problem: "You want a magic pet or shield orb to hover exactly 25 pixels away from your wizard sprite in a circle.",
      whatItDoes: "Positions a sprite at a specified angle (in radians) and distance away from another sprite, point, or tile location.",
      parameters: [
        { name: "spriteToMove", type: "Sprite", default: "myEnemy", meaning: "The sprite you want to reposition." },
        { name: "angleInRadians", type: "number", meaning: "The angle relative to the center sprite in radians." },
        { name: "distance", type: "number", meaning: "How far away to place the sprite in pixels." },
        { name: "fromSprite", type: "Sprite | tiles.Location | util.Point", default: "mySprite", meaning: "The anchor sprite or location." },
      ],
      example: `let hero = sprites.create(img\`.\`, SpriteKind.Player)
let shield = sprites.create(img\`.\`, SpriteKind.Food)
spriteutils.placeAngleFrom(shield, 0, 25, hero)`,
    },
    {
      slug: "set-velocity-at-angle-speed",
      title: "set velocity at angle speed",
      blockId: "spriteutilextsetspeedanglefrom",
      blockString: "set $target velocity at angle $angleInRadians speed $speed",
      group: "Sprite",
      weight: 60,
      problem: "You want to launch an arrow or spell projectile in a specific direction at 120 pixels per second.",
      whatItDoes: "Sets the horizontal (vx) and vertical (vy) velocities of a sprite so it moves at the given speed along a specific angle in radians.",
      parameters: [
        { name: "target", type: "Sprite", default: "mySprite", meaning: "The sprite whose speed and direction will be set." },
        { name: "angleInRadians", type: "number", meaning: "The travel direction in radians." },
        { name: "speed", type: "number", meaning: "How fast the sprite should move in pixels per second." },
      ],
      example: `let blast = sprites.create(img\`.\`, SpriteKind.Projectile)
let angle = spriteutils.degreesToRadians(45)
spriteutils.setVelocityAtAngle(blast, angle, 120)`,
    },
    {
      slug: "on-sprite-update-every-ms",
      title: "on sprite update every ms",
      blockId: "spriteutilonspriteupdateinterval",
      blockString: "on $target update $sprite every $interval ms",
      group: "Sprite",
      weight: 4,
      problem: "You want a boss monster to switch animation frames, shoot a projectile, or roar once every 2 seconds.",
      whatItDoes: "Runs a custom code block on a specific target sprite repeatedly at a set interval in milliseconds.",
      parameters: [
        { name: "target", type: "Sprite", default: "mySprite", meaning: "The specific sprite to update." },
        { name: "interval", type: "number", default: "500", meaning: "The delay between runs in milliseconds." },
        { name: "callback", type: "(sprite: Sprite) => void", meaning: "The code block to run each interval." },
      ],
      example: `let boss = sprites.create(img\`.\`, SpriteKind.Enemy)
spriteutils.onSpriteUpdateInterval(boss, 2000, function (sprite) {
    sprite.sayText("Roar!", 1000, false)
})`,
    },
    {
      slug: "on-sprite-of-kind-update-every-ms",
      title: "on sprite of kind update every ms",
      blockId: "spriteutilonspritekindupdateinterval",
      blockString: "on $sprite of kind $kind update every $interval ms",
      group: "Sprite",
      weight: 9,
      problem: "You want every enemy goblin in the dungeon to randomly change movement direction every 1000 milliseconds.",
      whatItDoes: "Runs custom logic across every active sprite of a particular SpriteKind on a repeating timer.",
      parameters: [
        { name: "kind", type: "number", meaning: "The category of sprites to update (e.g. SpriteKind.Enemy)." },
        { name: "interval", type: "number", default: "500", meaning: "The delay between executions in milliseconds." },
        { name: "callback", type: "(sprite: Sprite) => void", meaning: "The code block run for each matching sprite." },
      ],
      example: `spriteutils.onSpriteKindUpdateInterval(SpriteKind.Enemy, 1000, function (enemy) {
    enemy.vx = randint(-30, 30)
})`,
    },
    {
      slug: "convert-radians-to-degrees",
      title: "convert radians to degrees",
      blockId: "spriteutilextradtodeg",
      blockString: "convert $asRadians radians to degrees",
      group: "General",
      weight: 80,
      problem: "You used trigonometry to calculate an angle in radians, but you want to display an easy-to-read compass bearing from 0 to 360 on the screen.",
      whatItDoes: "Converts an angle from radians into standard degrees.",
      parameters: [
        { name: "asRadians", type: "number", meaning: "The angle value measured in radians." },
      ],
      returns: { type: "number", meaning: "The equivalent angle measured in degrees." },
      example: `let deg = spriteutils.radiansToDegrees(3.14159)
game.splash("Degrees: " + deg)`,
    },
    {
      slug: "convert-degrees-to-radians",
      title: "convert degrees to radians",
      blockId: "spriteutilextdegtorad",
      blockString: "convert $asDegrees degrees to radians",
      group: "General",
      weight: 80,
      problem: "You want to launch a rocket at a 90-degree angle straight up, but velocity functions require angles in radians.",
      whatItDoes: "Converts an angle measured in degrees into radians.",
      parameters: [
        { name: "asDegrees", type: "number", meaning: "The angle value measured in degrees." },
      ],
      returns: { type: "number", meaning: "The equivalent angle measured in radians." },
      example: `let rad = spriteutils.degreesToRadians(90)
let rocket = sprites.create(img\`.\`, SpriteKind.Projectile)
spriteutils.setVelocityAtAngle(rocket, rad, 100)`,
    },
    {
      slug: "render-on-z-index",
      title: "render on z-index",
      blockId: "spriteutilextcreaterenderable",
      blockString: "render on z-index $index to $screen",
      group: "General",
      weight: 70,
      problem: "You want to draw a custom health bar overlay or a laser sight across the entire screen right above the background but behind the sprites.",
      whatItDoes: "Creates a continuous drawing callback that runs every frame at the designated z-index depth, letting you draw shapes or text directly onto the screen.",
      parameters: [
        { name: "index", type: "number", meaning: "The drawing layer priority (lower numbers draw behind higher numbers)." },
        { name: "handler", type: "(screen: Image) => void", meaning: "The drawing callback receiving the screen image every frame." },
      ],
      example: `spriteutils.createRenderable(50, function (screen) {
    screen.drawLine(0, 0, 160, 120, 2)
})`,
    },
    {
      slug: "draw-transparent-image",
      title: "draw transparent image",
      blockId: "spriteutilextdrawtransparentimg",
      blockString: "draw $src to $to at x $x y $y",
      group: "General",
      weight: 65,
      problem: "You want to stamp a status badge or skull icon onto an inventory card without overwriting its background pixels.",
      whatItDoes: "Draws a source image onto a destination image at specified coordinates, ignoring transparent pixels.",
      parameters: [
        { name: "src", type: "Image", meaning: "The image to draw." },
        { name: "to", type: "Image", default: "myImage", meaning: "The destination image that receives the stamp." },
        { name: "x", type: "number", meaning: "The horizontal pixel coordinate on the destination image." },
        { name: "y", type: "number", meaning: "The vertical pixel coordinate on the destination image." },
      ],
      example: `let canvas = image.create(64, 64)
let icon = img\`.\`
spriteutils.drawTransparentImage(icon, canvas, 10, 10)`,
    },
    {
      slug: "draw-circle",
      title: "draw circle",
      blockId: "spriteutilextdrawcircle",
      blockString: "draw circle in $to at cx $cx cy $cy radius $r color $col",
      group: "General",
      weight: 64,
      problem: "You want to draw a ring outline representing a radar pulse or target crosshair onto an image.",
      whatItDoes: "Draws a hollow circle outline with a specified radius and color centered at (cx, cy) on an image.",
      parameters: [
        { name: "to", type: "Image", default: "myImage", meaning: "The target image to draw on." },
        { name: "cx", type: "number", default: "80", meaning: "The horizontal center point of the circle." },
        { name: "cy", type: "number", default: "60", meaning: "The vertical center point of the circle." },
        { name: "r", type: "number", default: "5", meaning: "The radius of the circle in pixels." },
        { name: "col", type: "number", default: "3", meaning: "The color index (1-15) for the outline." },
      ],
      example: `let canvas = image.create(160, 120)
spriteutils.drawCircle(canvas, 80, 60, 15, 7)`,
    },
    {
      slug: "fill-circle",
      title: "fill circle",
      blockId: "spriteutilextdrawfilledcircle",
      blockString: "fill circle in $to at cx $cx cy $cy radius $r color $col",
      group: "General",
      weight: 63,
      problem: "You want to draw a round solid orb, glowing coin, or minimap dot directly onto an image canvas.",
      whatItDoes: "Draws a solid filled circle with a given radius and color centered at (cx, cy) on an image.",
      parameters: [
        { name: "to", type: "Image", default: "myImage", meaning: "The target image to draw on." },
        { name: "cx", type: "number", default: "80", meaning: "The horizontal center of the circle." },
        { name: "cy", type: "number", default: "60", meaning: "The vertical center of the circle." },
        { name: "r", type: "number", default: "5", meaning: "The radius of the circle in pixels." },
        { name: "col", type: "number", default: "3", meaning: "The color index (1-15) to fill the circle with." },
      ],
      example: `let canvas = image.create(160, 120)
spriteutils.fillCircle(canvas, 80, 60, 10, 5)`,
    },
    {
      slug: "console-overlay",
      title: "console overlay",
      blockId: "spriteutilextsetconsolevisible",
      blockString: "console overlay $on",
      group: "General",
      weight: 60,
      problem: "You are testing your game and want to see debug messages printed on top of the action without switching screens.",
      whatItDoes: "Toggles whether text logged with console.log shows as an overlay right on top of the Arcade display.",
      parameters: [
        { name: "on", type: "boolean", meaning: "True to show the console overlay on screen, or false to hide it." },
      ],
      example: `spriteutils.setConsoleOverlay(true)
console.log("Debugging game...")`,
    },
    {
      slug: "set-life-image",
      title: "set life image",
      blockId: "spriteutilextsetlifeimage",
      blockString: "set life image $im",
      group: "General",
      weight: 55,
      problem: "You want your player's life display to show custom shields or batteries instead of standard red hearts.",
      whatItDoes: "Replaces the default heart icon shown in the player life HUD with a custom image.",
      parameters: [
        { name: "im", type: "Image", meaning: "A small icon image used to represent one remaining life." },
      ],
      example: `let shieldIcon = img\`
. . 7 7 7 . .
. 7 7 7 7 7 .
. 7 7 7 7 7 .
. . 7 7 7 . .
. . . 7 . . .
\`
spriteutils.setLifeImage(shieldIcon)`,
    },
    {
      slug: "life-image",
      title: "life image",
      blockId: "life_image_picker",
      blockString: "%img",
      group: "Create",
      weight: 100,
      problem: "You want to pick a custom life icon from a 7x8 pixel editor in the block workspace.",
      whatItDoes: "Returns the provided 7x8 pixel life image from the editor picker.",
      parameters: [
        { name: "img", type: "Image", meaning: "The chosen 7x8 life icon." },
      ],
      returns: { type: "Image", meaning: "The selected icon image." },
      example: "let myLife = spriteutils._lifeImage(img`.`)",
    },
    {
      slug: "round-to-decimal-places",
      title: "round to decimal places",
      blockId: "spriteutilextroundwithprecision",
      blockString: "round $x to $digitsAfterDecimal decimal places",
      group: "General",
      weight: 50,
      problem: "You want to display a speedrun timer or distance score like 12.34 without long, messy decimals like 12.341592.",
      whatItDoes: "Rounds a decimal number to a specified number of decimal places and formats it as a neat string, padding with zeroes if needed.",
      parameters: [
        { name: "x", type: "number", default: "3.14159", meaning: "The number to round." },
        { name: "digitsAfterDecimal", type: "number", default: "2", meaning: "How many digits to keep after the decimal point." },
      ],
      returns: { type: "string", meaning: "The rounded number as text." },
      example: `let timeText = spriteutils.roundWithPrecision(4.5678, 2)
game.splash("Time: " + timeText)`,
    },
    {
      slug: "run-code-game-engine",
      title: "run code game engine",
      blockId: "spriteutiladdeventhandler",
      blockString: "run code $modifier game engine $priority",
      group: "General",
      weight: 10,
      problem: "You want custom code to execute right before physics steps run or right after sprites finish rendering.",
      whatItDoes: "Inserts a callback function before or after a specific internal step of the MakeCode Arcade game engine loop.",
      parameters: [
        { name: "modifier", type: "UpdatePriorityModifier", meaning: "Whether to run Before or After the chosen engine step." },
        { name: "priority", type: "UpdatePriority", meaning: "The engine phase to hook into (e.g. Physics, Animation, RenderSprites)." },
        { name: "callback", type: "() => void", meaning: "The code to execute during that phase." },
      ],
      example: `spriteutils.addEventHandler(spriteutils.UpdatePriorityModifier.Before, spriteutils.UpdatePriority.Physics, function () {
    console.log("About to run physics!")
})`,
    },
    {
      slug: "make-jump-pixels",
      title: "make jump pixels",
      blockId: "spriteutiljumpimpulse",
      blockString: "make $sprite jump $pixels pixels",
      group: "Sprite",
      weight: 70,
      problem: "You are building a platformer and want your hero to jump exactly 40 pixels high regardless of what gravity value you set.",
      whatItDoes: "Applies an instant vertical velocity burst calculated from the sprite's vertical acceleration (ay) so it jumps up approximately the given number of pixels.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite that should perform the jump." },
        { name: "pixels", type: "number", default: "34", meaning: "The jump height in pixels." },
      ],
      example: `let hero = sprites.create(img\`.\`, SpriteKind.Player)
hero.ay = 300
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    spriteutils.jumpImpulse(hero, 40)
})`,
    },
    {
      slug: "math-constants",
      title: "math constants",
      blockId: "spriteutilmathconsts",
      blockString: "$constType",
      group: "General",
      weight: 10,
      problem: "You need accurate constants like π (pi) or the square root of 2 to calculate circle areas or geometry formulas.",
      whatItDoes: "Returns special mathematical constant values like Pi, e, natural logs, or square roots.",
      parameters: [
        { name: "constType", type: "spriteutils.Consts", meaning: "The math constant to retrieve (such as Pi or SQRT2)." },
      ],
      returns: { type: "number", meaning: "The numeric value of the chosen constant." },
      example: `let piVal = spriteutils.consts(spriteutils.Consts.Pi)
let circumference = 2 * piVal * 10`,
    },
    {
      slug: "null-constants",
      title: "null constants",
      blockId: "spriteutilnullconsts",
      blockString: "$constType",
      group: "General",
      weight: 10,
      problem: "You want to reset a sprite reference variable or check if an optional property has not been defined yet.",
      whatItDoes: "Returns the special JavaScript empty values undefined or null.",
      parameters: [
        { name: "constType", type: "spriteutils.NullConsts", meaning: "Either Undefined or Null." },
      ],
      returns: { type: "undefined", meaning: "The undefined or null reference value." },
      example: `let target = spriteutils.nullConsts(spriteutils.NullConsts.Undefined)
if (target == undefined) {
    console.log("Target is empty")
}`,
    },
    {
      slug: "pos",
      title: "pos",
      blockId: "spriteutilpos",
      blockString: "x $x y $y",
      group: "General",
      weight: 1,
      deprecated: true,
      problem: "You are maintaining an older project that creates coordinate position objects for sprite movement.",
      whatItDoes: "Creates a coordinate position with x and y values. Note: This function is deprecated; use point() instead.",
      parameters: [
        { name: "x", type: "number", meaning: "The horizontal pixel position." },
        { name: "y", type: "number", meaning: "The vertical pixel position." },
      ],
      returns: { type: "Position", meaning: "A legacy Position object." },
      example: "let p = spriteutils.pos(40, 60)",
    },
    {
      slug: "point",
      title: "point",
      blockId: "spriteutilpoint",
      blockString: "x $x y $y",
      group: "General",
      weight: 1,
      problem: "You want to supply a specific (x, y) target coordinate to a distance or movement function without needing an invisible dummy sprite.",
      whatItDoes: "Creates a 2D Point object with x and y coordinates that can be passed into functions expecting a destination or location.",
      parameters: [
        { name: "x", type: "number", meaning: "The x coordinate in pixels." },
        { name: "y", type: "number", meaning: "The y coordinate in pixels." },
      ],
      returns: { type: "util.Point", meaning: "A 2D point object with x and y values." },
      example: `let dest = spriteutils.point(80, 60)
let hero = sprites.create(img\`.\`, SpriteKind.Player)
spriteutils.moveTo(hero, dest, 1000)`,
    },
    {
      slug: "apply-transform-to-sprite-image",
      title: "apply transform to sprite image",
      blockId: "spriteutiltransformspriteimage",
      blockString: "apply $transform to $sprite image",
      group: "Sprite",
      weight: 40,
      problem: "You want your player sprite to flip facing left when pressing the left arrow, or rotate upside down when gravity inverts.",
      whatItDoes: "Applies an image transformation directly to a sprite's artwork, including flipping horizontally or vertically, or rotating clockwise by 90, 180, or 270 degrees.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "mySprite", meaning: "The sprite whose image should be transformed." },
        { name: "transform", type: "ImageTransform", meaning: "The flip or rotation operation to apply." },
      ],
      example: `let hero = sprites.create(img\`.\`, SpriteKind.Player)
controller.left.onEvent(ControllerButtonEvent.Pressed, function () {
    spriteutils.transformSpriteImage(hero, spriteutils.ImageTransform.FlipHorizontal)
})`,
    }
  ],
};
