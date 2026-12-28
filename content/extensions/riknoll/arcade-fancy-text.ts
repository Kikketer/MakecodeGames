import type { ExtensionDoc } from "@/content/extensions/types";

export const arcadeFancyText: ExtensionDoc = {
  owner: "riknoll",
  repo: "arcade-fancy-text",
  displayName: "Fancy Text",
  packageSlug: "github:riknoll/arcade-fancy-text",
  description: "Create and display animated, styled, and multi-line text sprites with rich formatting tags, multiple fonts, frames, and typewriter effects in MakeCode Arcade.",
  visual: { kind: "forum-image", url: "https://awesome-arcade.vercel.app/android-chrome-512x512.png", alt: "Forum announcement image for Fancy Text", sourceUrl: "https://forum.makecode.com/t/36934/1" },

  tools: [
    {
      slug: "create",
      title: "text sprite",
      blockId: "fancy_text_create",
      blockString: "text sprite $text||with max width $maxWidth color $color font $font",
      group: "Create",
      weight: 100,
      problem: "You want to display floating damage numbers, NPC dialogue, or title headers that you can position and move around the screen like regular sprites.",
      whatItDoes: "Creates a new TextSprite that displays formatted text on the screen. Because it is a sprite, you can move it, assign it velocity, or handle overlap events just like any character sprite.",
      parameters: [
        { name: "text", type: "string", default: "abc", meaning: "The message to display, which can include formatting tags like <red> or <wavy>." },
        { name: "maxWidth", type: "number", default: "0", meaning: "The maximum width in pixels before text wraps to the next line. Set to 0 to keep text on one line." },
        { name: "color", type: "number", meaning: "The default color palette index (1-15) used to draw the text characters." },
        { name: "font", type: "BaseFont", meaning: "The font face used to draw the letters." },
      ],
      returns: { type: "TextSprite", meaning: "The newly created TextSprite centered on the screen." },
      example: "let greeting = fancyText.create(\"Hello hero!\", 120, 1, fancyText.defaultArcade)",
    },
    {
      slug: "set-text",
      title: "set text",
      blockId: "fancy_text_set_text",
      blockString: "$sprite set text $text",
      group: "Create",
      weight: 90,
      problem: "You need an NPC's speech bubble to advance to the next sentence when the player talks to them again.",
      whatItDoes: "Updates the message shown inside an existing TextSprite and automatically updates its size and line breaks.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "myTextSprite", meaning: "The TextSprite whose message you want to change." },
        { name: "text", type: "string", default: "abc", meaning: "The new message to display." },
      ],
      example: `let dialog = fancyText.create("Wait here!")
fancyText.setText(dialog, "Let's go!")`,
    },
    {
      slug: "get-text",
      title: "text",
      blockId: "fancy_text_get_text",
      blockString: "$sprite text",
      group: "Create",
      weight: 85,
      problem: "You want your code to check what message is currently shown on a town sign before deciding what action to trigger.",
      whatItDoes: "Reads and returns the current raw text string displayed by a TextSprite.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "myTextSprite", meaning: "The TextSprite to read the text from." },
      ],
      returns: { type: "string", meaning: "The current text string." },
      example: `let sign = fancyText.create("Shop")
let currentText = fancyText.getText(sign)`,
    },
    {
      slug: "set-max-width",
      title: "set max width",
      blockId: "fancy_text_set_max_width",
      blockString: "$sprite set max width $maxWidth",
      group: "Create",
      weight: 80,
      problem: "You have a long cutscene sentence that stretches off the edge of the 160-pixel screen instead of wrapping into neat paragraphs.",
      whatItDoes: "Sets the maximum width in pixels that the TextSprite can occupy. Text exceeding this limit breaks onto new lines at word boundaries.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "myTextSprite", meaning: "The TextSprite to constrain." },
        { name: "maxWidth", type: "number", default: "100", meaning: "The maximum width in pixels allowed before text wraps." },
      ],
      example: `let story = fancyText.create("A long time ago in a distant kingdom...")
fancyText.setMaxWidth(story, 120)`,
    },
    {
      slug: "set-line-height",
      title: "set line height",
      blockId: "fancy_text_set_line_height",
      blockString: "$sprite set line height $height",
      group: "Create",
      weight: 79,
      problem: "You want multi-line dialogue lines to sit closer together or have extra spacing between them for readability.",
      whatItDoes: "Overrides the default vertical height of each text line for the sprite. Passing 0 restores the font's natural height.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "myTextSprite", meaning: "The TextSprite to modify." },
        { name: "height", type: "number", meaning: "The pixel height to allocate for every line of text." },
      ],
      example: `let dialog = fancyText.create("Line 1\nLine 2")
fancyText.setLineHeight(dialog, 12)`,
    },
    {
      slug: "set-min-lines",
      title: "set minimum lines",
      blockId: "fancy_text_set_min_lines",
      blockString: "$sprite set minimum lines $lines",
      group: "Create",
      weight: 78,
      problem: "You have a dialogue box that keeps shrinking and growing awkwardly between short and long character responses.",
      whatItDoes: "Forces the TextSprite to maintain a minimum vertical height matching at least the specified number of lines, even when displaying shorter text.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "myTextSprite", meaning: "The TextSprite to adjust." },
        { name: "lines", type: "number", meaning: "The minimum number of lines of vertical height to reserve." },
      ],
      example: `let dialog = fancyText.create("Yes!")
fancyText.setMinLines(dialog, 3)`,
    },
    {
      slug: "set-color",
      title: "set color",
      blockId: "fancy_text_set_color",
      blockString: "$sprite set color $color",
      group: "Create",
      weight: 70,
      problem: "You want a warning label to turn from white to flashing red when a countdown timer runs low.",
      whatItDoes: "Updates the base color index used to draw characters on the TextSprite. Text sections styled with inline color tags like <red> remain unaffected.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "myTextSprite", meaning: "The TextSprite to recolor." },
        { name: "color", type: "number", meaning: "The color index (1-15) from the Arcade color palette." },
      ],
      example: `let warning = fancyText.create("Danger!")
fancyText.setColor(warning, 2)`,
    },
    {
      slug: "get-color",
      title: "color",
      blockId: "fancy_text_get_color",
      blockString: "$sprite color",
      group: "Create",
      weight: 65,
      problem: "You want to check whether a text label is already set to red before deciding whether to switch it back to green.",
      whatItDoes: "Returns the current base color number assigned to the TextSprite.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "myTextSprite", meaning: "The TextSprite to check." },
      ],
      returns: { type: "number", meaning: "The base color index of the sprite." },
      example: `let label = fancyText.create("Status", 80, 5)
let currentColor = fancyText.getColor(label)`,
    },
    {
      slug: "two-tone-color",
      title: "two-tone color",
      blockId: "fancy_text_two_tone_color",
      blockString: "two-tone color $foreground $background",
      group: "Create",
      weight: 64,
      problem: "You are using an outline or varsity font and want distinct custom colors for the interior letters and the surrounding borders.",
      whatItDoes: "Packs two color indices into a single color value for two-tone fonts. The first color paints the interior letter fill and the second paints the outline.",
      parameters: [
        { name: "foreground", type: "number", default: "1", meaning: "The color index for the main letter body." },
        { name: "background", type: "number", default: "15", meaning: "The color index for the outline or secondary accent." },
      ],
      returns: { type: "number", meaning: "A packed numeric value containing both colors." },
      example: `let customColor = fancyText.twoToneColor(5, 2)
let banner = fancyText.create("GO!", 60, customColor)`,
    },
    {
      slug: "set-font",
      title: "set font",
      blockId: "fancy_text_set_font",
      blockString: "$sprite set font $font",
      group: "Create",
      weight: 60,
      problem: "You want an evil villain's dialogue to stand out with a dramatic gothic font while townspeople speak in a standard font.",
      whatItDoes: "Switches the font family and size used to render the TextSprite.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "myTextSprite", meaning: "The TextSprite whose font will change." },
        { name: "font", type: "BaseFont", meaning: "The font to apply to the sprite." },
      ],
      example: `let bossSpeech = fancyText.create("Prepare to lose!")
fancyText.setFont(bossSpeech, fancyText.geometric_sans_11)`,
    },
    {
      slug: "set-frame",
      title: "set frame",
      blockId: "fancy_text_set_frame",
      blockString: "$sprite set frame $frame",
      group: "Create",
      weight: 50,
      problem: "You want an RPG dialogue box to have an ornate border and backdrop wrapped neatly around whatever the character says.",
      whatItDoes: "Draws a 9-slice frame border around the TextSprite using a square template image whose sides are divisible by 3 (such as 12x12).",
      parameters: [
        { name: "sprite", type: "Sprite", default: "myTextSprite", meaning: "The TextSprite to frame." },
        { name: "frame", type: "Image", meaning: "A square template image whose width and height are divisible by 3." },
      ],
      example: `let bubble = fancyText.create("Quest accepted!")
fancyText.setFrame(bubble, img\`
    1 1 1
    1 . 1
    1 1 1
\`)`,
    },
    {
      slug: "set-text-flag",
      title: "set flag",
      blockId: "fancy_text_set_text_flag",
      blockString: "$sprite set flag $flag to $on",
      group: "Create",
      weight: 10,
      problem: "You want an animated dialogue box to remain fixed at its maximum size rather than shrinking and growing as letters appear.",
      whatItDoes: "Enables or disables layout behaviors on a TextSprite, such as locking its width or recalculating size as text types out.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "myTextSprite", meaning: "The TextSprite to configure." },
        { name: "flag", type: "number", meaning: "The behavior flag to turn on or off." },
        { name: "on", type: "boolean", meaning: "true to turn the option on, or false to turn it off." },
      ],
      example: `let message = fancyText.create("Loading...", 100)
fancyText.setTextFlag(message, fancyText.Flag.ChangeHeightWhileAnimating, false)`,
    },
    {
      slug: "animate-at-speed",
      title: "animate at speed",
      blockId: "fancy_text_animate_at_speed",
      blockString: "$sprite animate $charactersPerSecond $mode",
      group: "Animate",
      weight: 90,
      problem: "You want story dialogue to type onto the screen letter-by-letter like a classic visual novel or retro RPG.",
      whatItDoes: "Prints the TextSprite character by character at a steady speed measured in characters per second. You can pause until done or let it run in the background.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "myTextSprite", meaning: "The TextSprite to animate." },
        { name: "charactersPerSecond", type: "number", meaning: "How many characters to reveal each second." },
        { name: "mode", type: "AnimationPlayMode", meaning: "Whether code pauses UntilDone or continues InBackground." },
      ],
      example: `let speech = fancyText.create("Welcome to town!")
fancyText.animateAtSpeed(speech, fancyText.TextSpeed.Normal, fancyText.AnimationPlayMode.UntilDone)`,
    },
    {
      slug: "animate-for-time",
      title: "animate for time",
      blockId: "fancy_text_animate_for_time",
      blockString: "$sprite animate for $timeMillis ms $mode",
      group: "Animate",
      weight: 80,
      problem: "You want an introductory title card to finish revealing all its text in exactly 2 seconds regardless of how long the sentence is.",
      whatItDoes: "Animates the text character by character so that the entire message finishes printing when the specified millisecond timer elapses.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "myTextSprite", meaning: "The TextSprite to animate." },
        { name: "timeMillis", type: "number", meaning: "The total duration of the typing animation in milliseconds." },
        { name: "mode", type: "AnimationPlayMode", meaning: "Whether code pauses UntilDone or continues InBackground." },
      ],
      example: `let title = fancyText.create("Chapter 1: The Quest Begins")
fancyText.animateForTime(title, 2000, fancyText.AnimationPlayMode.UntilDone)`,
    },
    {
      slug: "cancel-animation",
      title: "cancel text animation",
      blockId: "fancy_text_cancel_animation",
      blockString: "$sprite cancel text animation",
      group: "Animate",
      weight: 70,
      problem: "The player presses the 'A' button during dialogue and you want the rest of the sentence to show immediately without waiting for it to finish typing.",
      whatItDoes: "Cancels any ongoing typing animation on the TextSprite, instantly revealing all characters and releasing any active 'UntilDone' pauses.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "myTextSprite", meaning: "The TextSprite whose animation you want to cancel." },
      ],
      example: `let chat = fancyText.create("Press A to skip this long message...")
fancyText.animateAtSpeed(chat, fancyText.TextSpeed.Slow, fancyText.AnimationPlayMode.InBackground)
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    fancyText.cancelAnimation(chat)
})`,
    },
    {
      slug: "remaining-animation-time",
      title: "animation millis left",
      blockId: "fancy_text_remaining_animation_time",
      blockString: "$sprite animation millis left",
      group: "Animate",
      weight: 60,
      problem: "You want to show a pulsing 'Press A to Skip' indicator on the screen only while dialogue is still actively typing out.",
      whatItDoes: "Calculates and returns how many milliseconds remain until the TextSprite finishes its active typing animation. Returns 0 if not animating.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "myTextSprite", meaning: "The TextSprite to check." },
      ],
      returns: { type: "number", meaning: "The remaining animation duration in milliseconds, or 0 if inactive." },
      example: `let chat = fancyText.create("A long message typing out...")
fancyText.animateForTime(chat, 3000, fancyText.AnimationPlayMode.InBackground)
let msLeft = fancyText.remainingAnimationTime(chat)`,
    },
    {
      slug: "set-animation-sound",
      title: "set animation sound",
      blockId: "fancy_text_set_animation_sound",
      blockString: "$sprite set animation sound $sound",
      group: "Animate",
      weight: 40,
      problem: "You want classic retro blip or chatter sounds to play as each letter of dialogue appears on screen.",
      whatItDoes: "Assigns a sound effect or melody that triggers in the background each time a new character appears during a typing animation.",
      parameters: [
        { name: "sprite", type: "Sprite", default: "myTextSprite", meaning: "The TextSprite to play sounds for." },
        { name: "sound", type: "music.Playable", meaning: "The sound effect or melody to play on each character." },
      ],
      example: `let chat = fancyText.create("Hey there!")
fancyText.setAnimationSound(chat, music.melodyPlayable(music.baDing))
fancyText.animateAtSpeed(chat, fancyText.TextSpeed.Normal, fancyText.AnimationPlayMode.UntilDone)`,
    },
    {
      slug: "draw",
      title: "draw text",
      blockId: "fancy_text_draw",
      blockString: "draw $text to $target at x $left y $top||with max width $maxWidth color $color font $font",
      group: "Draw",
      weight: 100,
      problem: "You want to stamp custom text directly onto a menu image, inventory card, or background canvas without creating another sprite.",
      whatItDoes: "Draws formatted text directly onto a target image at specified coordinates with optional word wrapping, color, and font choices.",
      parameters: [
        { name: "text", type: "string", default: "abc", meaning: "The text to draw, which can include formatting tags." },
        { name: "target", type: "Image", meaning: "The image surface to draw the text onto." },
        { name: "left", type: "number", meaning: "The horizontal X pixel coordinate where the text starts." },
        { name: "top", type: "number", meaning: "The vertical Y pixel coordinate where the text starts." },
        { name: "maxWidth", type: "number", default: "0", meaning: "The maximum pixel width allowed before text breaks into new lines." },
        { name: "color", type: "number", meaning: "The default color palette index for the text." },
        { name: "font", type: "BaseFont", meaning: "The font to use when drawing the letters." },
      ],
      example: `let menuBox = image.create(80, 40)
fancyText.draw("Level 1", menuBox, 4, 4, 72, 1)`,
    },
    {
      slug: "get-screen",
      title: "screen",
      blockId: "fancy_text_get_screen",
      blockString: "screen",
      group: "General",
      weight: 0,
      problem: "You want to pass the main screen image directly into the draw text block to render text straight onto the display.",
      whatItDoes: "Returns a reference to the main screen image buffer. Drawing to this will only remain visible if called within the game's render loop.",
      parameters: [],
      returns: { type: "Image", meaning: "The main game screen image." },
      example: "fancyText.draw(\"Score: 100\", fancyText.getScreen(), 10, 10)",
    },
    {
      slug: "font-picker",
      title: "font",
      blockId: "fancy_text__fontPicker",
      blockString: "$font",
      group: "Create",
      weight: 5,
      problem: "You want to pick a font from a dropdown menu to use in your create text sprite or set font blocks.",
      whatItDoes: "A helper block that provides a dropdown selector for available fonts in the extension.",
      parameters: [
        { name: "font", type: "BaseFont", meaning: "The font selected from the dropdown." },
      ],
      returns: { type: "BaseFont", meaning: "The chosen font object." },
      example: "let chosenFont = fancyText.__fontPicker(fancyText.smallArcade)",
    },
    {
      slug: "speed-picker",
      title: "text speed",
      blockId: "fancy_text__speedPicker",
      blockString: "$speed",
      group: "Animate",
      weight: 0,
      problem: "You want to pick a convenient preset typing speed like Slow or Fast instead of guessing a number of characters per second.",
      whatItDoes: "A helper block that provides a dropdown selector for standard text animation typing speeds.",
      parameters: [
        { name: "speed", type: "TextSpeed", meaning: "The animation speed selected from the dropdown." },
      ],
      returns: { type: "number", meaning: "The speed value in characters per second." },
      example: "let speed = fancyText.__speedPicker(fancyText.TextSpeed.Fast)",
    },
    {
      slug: "text-flag-picker",
      title: "text flag",
      blockId: "fancy_text__textFlagPicker",
      blockString: "$flag",
      group: "Create",
      weight: 0,
      problem: "You want to choose which TextSprite behavior flag to toggle from an easy dropdown list.",
      whatItDoes: "A helper block that provides a dropdown selector for TextSprite behavior flags like ChangeHeightWhileAnimating.",
      parameters: [
        { name: "flag", type: "Flag", meaning: "The text flag chosen from the dropdown." },
      ],
      returns: { type: "number", meaning: "The numeric bitflag value of the selected setting." },
      example: "let flag = fancyText.__textFlagPicker(fancyText.Flag.ChangeHeightWhileAnimating)",
    }
  ],
};
