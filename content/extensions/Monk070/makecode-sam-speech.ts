import type { ExtensionDoc } from "@/content/extensions/types";

export const makecodeSamSpeech: ExtensionDoc = {
  owner: "Monk070",
  repo: "makecode-sam-speech",
  displayName: "SAM Speech",
  packageSlug: "github:Monk070/makecode-sam-speech",
  description: "Add retro text-to-speech synthesis to your MakeCode Arcade games with customizable voices, robotic characters, and formant audio effects.",
  visual: { kind: "forum-image", url: "https://us1.discourse-cdn.com/flex020/uploads/makecode/original/3X/8/1/8147087a68bfd925736a353185864992a06f40ee.png", alt: "Forum announcement image for SAM Speech", sourceUrl: "https://forum.makecode.com/t/39885/1" },

  tools: [
    {
      slug: "speak",
      title: "speak",
      blockString: "speak $text",
      group: "General",
      weight: 100,
      problem: "You want an NPC in your town to talk out loud when your player interacts with them instead of only displaying text on the screen.",
      whatItDoes: "Synthesizes and speaks text out loud using the active voice parameters. It adjusts pitch automatically for sentence punctuation, raising pitch for questions and lowering it for periods.",
      parameters: [
        { name: "text", type: "string", default: "Mary had a little lamb", meaning: "The words or sentence you want the synthesizer to speak." },
      ],
      example: "SAM.speak(\"hello player\")",
    },
    {
      slug: "set-voice",
      title: "set voice",
      blockString: "set voice to $preset",
      group: "General",
      weight: 90,
      problem: "You have different characters in your game—like a tiny robot companion or an alien boss—and you want their voice tone to permanently change to match their personality.",
      whatItDoes: "Switches the active voice to a built-in character preset such as SAM, Elf, Little Robot, Stuffy Guy, Little Old Lady, or Extra Terrestrial. All future spoken words will use this voice.",
      parameters: [
        { name: "preset", type: "VoicePreset", default: "VoicePreset.SAM", meaning: "The character voice preset to apply." },
      ],
      example: `SAM.setVoicePreset(SAM.VoicePreset.LittleRobot)
SAM.speak("system online")`,
    },
    {
      slug: "set-voice-speed-pitch-throat-mouth",
      title: "set voice speed pitch throat mouth",
      blockString: "set voice speed $speedVal pitch $pitchVal throat $throatVal mouth $mouthVal",
      group: "General",
      weight: 88,
      problem: "You are designing a custom boss monster and want a totally unique robotic voice by tuning its speed, pitch, and vocal tract dimensions all at once.",
      whatItDoes: "Configures all four primary vocal synthesis settings at once: speed, pitch, throat size, and mouth size. Values outside the allowed ranges are automatically clamped.",
      parameters: [
        { name: "speedVal", type: "number", default: "72", meaning: "The speaking speed from 40 (slow) to 120 (fast)." },
        { name: "pitchVal", type: "number", default: "64", meaning: "The voice pitch frequency from 32 (deep) to 96 (high-pitched)." },
        { name: "throatVal", type: "number", default: "128", meaning: "The throat resonance cavity size from 50 to 200, altering lower vowel frequencies." },
        { name: "mouthVal", type: "number", default: "128", meaning: "The mouth resonance cavity size from 50 to 200, altering higher vowel frequencies." },
      ],
      example: `SAM.setVoiceCustom(90, 80, 160, 140)
SAM.speak("alien detected")`,
    },
    {
      slug: "speak-with-voice",
      title: "speak with voice",
      blockString: "speak $text with voice $preset",
      group: "General",
      weight: 85,
      problem: "You want a fairy companion to chirp a quick hint without permanently altering your game's normal narrator voice.",
      whatItDoes: "Speaks a message out loud using a chosen character preset, then immediately restores the voice settings back to what they were previously.",
      parameters: [
        { name: "text", type: "string", default: "Mary had a little lamb", meaning: "The words or sentence to speak." },
        { name: "preset", type: "VoicePreset", default: "VoicePreset.SAM", meaning: "The character voice preset to use for this line only." },
      ],
      example: "SAM.speakWithPreset(\"watch out\", SAM.VoicePreset.Elf)",
    },
    {
      slug: "set-pitch",
      title: "set pitch",
      blockString: "set pitch to $value",
      group: "General",
      weight: 75,
      problem: "You want your player's voice to sound squeaky and high after collecting a helium balloon power-up, or low and rumbling after turning giant.",
      whatItDoes: "Sets the base musical pitch of the voice synthesizer. Values can range from 32 (deep voice) to 96 (high-pitched squeak), with 64 being standard.",
      parameters: [
        { name: "value", type: "number", default: "64", meaning: "The pitch value between 32 and 96." },
      ],
      example: `SAM.setPitch(85)
SAM.speak("i am tiny now")`,
    },
    {
      slug: "set-speed",
      title: "set speed",
      blockString: "set speed to $value",
      group: "General",
      weight: 70,
      problem: "You have a bomb countdown running out of time and want your robot announcer to talk faster and faster to create panic.",
      whatItDoes: "Adjusts how quickly syllables and words are spoken. Values range from 40 (slow drawl) to 120 (rapid rush), with 72 being default.",
      parameters: [
        { name: "value", type: "number", default: "72", meaning: "The speaking speed between 40 and 120." },
      ],
      example: `SAM.setSpeed(115)
SAM.speak("hurry hurry")`,
    },
    {
      slug: "set-throat",
      title: "set throat",
      blockString: "set throat to $value",
      group: "General",
      weight: 65,
      problem: "You want to create a huge stone golem enemy whose voice reverberates from a massive, deep vocal tract.",
      whatItDoes: "Changes the simulated throat dimension of the vocal tract, shifting the F1 formant frequencies. Values range from 50 to 200, where higher values simulate a wider throat.",
      parameters: [
        { name: "value", type: "number", default: "128", meaning: "The throat size value between 50 and 200." },
      ],
      example: `SAM.setThroat(180)
SAM.speak("halt")`,
    },
    {
      slug: "set-mouth",
      title: "set mouth",
      blockString: "set mouth to $value",
      group: "General",
      weight: 60,
      problem: "You want an alien or robotic drone character to sound sharp, narrow, and unnatural by altering how vowel sounds open up.",
      whatItDoes: "Changes the simulated mouth opening size, shifting the higher formant frequencies (F2 and F3). Values range from 50 to 200.",
      parameters: [
        { name: "value", type: "number", default: "128", meaning: "The mouth cavity size value between 50 and 200." },
      ],
      example: `SAM.setMouth(190)
SAM.speak("scanning area")`,
    },
    {
      slug: "test-voice",
      title: "test voice",
      blockString: "test voice",
      group: "General",
      weight: 55,
      problem: "You just spent time tweaking pitch, speed, and mouth parameters in your code and want a quick audio check to hear how it sounds.",
      whatItDoes: "Immediately speaks the word 'test' out loud using the current voice settings so you can preview your adjustments.",
      parameters: [],
      example: `SAM.setPitch(80)
SAM.testVoice()`,
    },
    {
      slug: "reset-voice",
      title: "reset voice",
      blockString: "reset voice",
      group: "General",
      weight: 50,
      problem: "You modified voice properties during a strange dream sequence or monster fight and need to restore the regular speech voice for normal gameplay.",
      whatItDoes: "Restores speed, pitch, throat, and mouth settings back to the default SAM voice parameters.",
      parameters: [],
      example: `SAM.resetVoice()
SAM.speak("ready player one")`,
    }
  ],
};
