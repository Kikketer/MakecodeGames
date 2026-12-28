import type { ExtensionDoc } from "@/content/extensions/types";

export const arcadeSoundInstructions: ExtensionDoc = {
  owner: "riknoll",
  repo: "arcade-sound-instructions",
  displayName: "Sound Instructions",
  packageSlug: "github:riknoll/arcade-sound-instructions",
  description: "Create, edit, pitch-shift, reverse, and modulate custom dynamic sound effects and synthesizer tones in MakeCode Arcade.",
  visual: { kind: "forum-image", url: "https://img.youtube.com/vi/c1k9RKbJL6g/maxresdefault.jpg", alt: "Forum announcement image for Sound Instructions", sourceUrl: "https://forum.makecode.com/t/39197/1" },

  tools: [
    {
      slug: "create",
      title: "empty sound",
      blockId: "sound_create",
      blockString: "empty sound",
      group: "Create",
      weight: 100,
      problem: "You want to build a completely custom sound effect or synthesizer chime from scratch rather than using preset sounds.",
      whatItDoes: "Creates a new, empty sound object that you can add tones, waveforms, and volume changes to.",
      parameters: [],
      returns: { type: "sound.Sound", meaning: "A blank sound object ready to receive audio parts." },
      example: `let mySound = sound.create()
sound.addPart(mySound, sound.Waveform.Square, 440, 1024, 200)
sound.play(mySound, false)`,
    },
    {
      slug: "add-part",
      title: "add part",
      blockId: "sound_addPart",
      blockString: "$sound add part $waveform freq $frequency volume $volume duration $duration|| end freq $endFrequency end volume $endVolume",
      group: "Create",
      weight: 90,
      problem: "You want your laser blast or jump sound to start high, drop low, and fade out smoothly over a short burst.",
      whatItDoes: "Adds an audio segment to a sound with a chosen waveform, starting pitch, and volume, with optional gliding to an ending pitch and volume.",
      parameters: [
        { name: "sound", type: "sound.Sound", default: "mySound", meaning: "The sound to add this audio segment to." },
        { name: "waveform", type: "sound.Waveform", default: "sound.Waveform.Triangle", meaning: "The wave shape defining the tone's texture (such as Square, Triangle, Sine, or WhiteNoise)." },
        { name: "frequency", type: "number", default: "262", meaning: "The starting frequency in Hertz (Hz)." },
        { name: "volume", type: "number", default: "1024", meaning: "The starting volume, from 0 (silent) to 1024 (full loudness)." },
        { name: "duration", type: "number", default: "200", meaning: "The length of this segment in milliseconds." },
        { name: "endFrequency", type: "number", default: "262", meaning: "Optional pitch in Hertz to slide toward by the end of the duration." },
        { name: "endVolume", type: "number", default: "0", meaning: "Optional volume to slide toward by the end of the duration." },
      ],
      example: `let mySound = sound.create()
sound.addPart(mySound, sound.Waveform.Sine, 440, 1024, 300, 220, 0)
sound.play(mySound, false)`,
    },
    {
      slug: "move-to",
      title: "move to",
      blockId: "sound_moveTo",
      blockString: "$sound move to frequency $frequency volume $volume over $duration ms",
      group: "Create",
      weight: 85,
      problem: "You want a sound effect to glide to a new pitch and volume without needing to look up what the previous note ended at.",
      whatItDoes: "Appends a new glide step starting from the end pitch and volume of the previous step, sliding smoothly to the specified target values.",
      parameters: [
        { name: "sound", type: "sound.Sound", default: "mySound", meaning: "The sound to add the transition to (must not be empty)." },
        { name: "frequency", type: "number", default: "262", meaning: "The target frequency in Hertz to glide to." },
        { name: "volume", type: "number", default: "1024", meaning: "The target volume (0 to 1024) to glide to." },
        { name: "duration", type: "number", default: "200", meaning: "How long the glide should take in milliseconds." },
      ],
      example: `let mySound = sound.create()
sound.addPart(mySound, sound.Waveform.Sawtooth, 262, 800, 150)
sound.moveTo(mySound, 524, 200, 250)
sound.play(mySound, false)`,
    },
    {
      slug: "duration",
      title: "duration",
      blockId: "sound_duration",
      blockString: "$sound duration",
      group: "Create",
      weight: 80,
      problem: "You need to know how many milliseconds your custom sound lasts so you can delay a game event until the audio finishes playing.",
      whatItDoes: "Returns the total playtime of the sound in milliseconds by adding up the duration of each individual step.",
      parameters: [
        { name: "sound", type: "sound.Sound", default: "mySound", meaning: "The sound to measure." },
      ],
      returns: { type: "number", meaning: "The total duration of the sound in milliseconds." },
      example: `let mySound = sound.create()
sound.addPart(mySound, sound.Waveform.Triangle, 330, 800, 450)
let totalTime = sound.duration(mySound)`,
    },
    {
      slug: "clone",
      title: "clone",
      blockId: "sound_clone",
      blockString: "clone $sound",
      group: "Create",
      weight: 70,
      problem: "You want to create a higher-pitched variant of your coin sound without accidentally changing the original sound.",
      whatItDoes: "Makes an independent copy of a sound so you can change its pitch, volume, or duration without affecting the original.",
      parameters: [
        { name: "sound", type: "sound.Sound", default: "mySound", meaning: "The sound to copy." },
      ],
      returns: { type: "sound.Sound", meaning: "A brand new sound containing the exact same audio steps." },
      example: `let baseSound = sound.create()
sound.addPart(baseSound, sound.Waveform.Sine, 300, 800, 200)
let copySound = sound.clone(baseSound)
sound.scalePitch(copySound, 1.5)`,
    },
    {
      slug: "slice",
      title: "slice",
      blockId: "sound_slice",
      blockString: "slice $sound from $start ms||to $end ms",
      group: "Create",
      weight: 60,
      problem: "You have a sound that has dead air at the beginning or an unwanted long tail at the end, and you only want the middle part.",
      whatItDoes: "Trims a sound down to the section between a start time and an optional end time, returning the snippet as a new sound.",
      parameters: [
        { name: "sound", type: "sound.Sound", default: "mySound", meaning: "The sound to cut." },
        { name: "start", type: "number", default: "0", meaning: "The starting point of the cut in milliseconds." },
        { name: "end", type: "number", default: "undefined", meaning: "The optional ending point of the cut in milliseconds (defaults to the end of the sound)." },
      ],
      returns: { type: "sound.Sound", meaning: "A new sound containing only the sliced portion." },
      example: `let longSound = sound.create()
sound.addPart(longSound, sound.Waveform.Square, 400, 1024, 1000)
let shortClip = sound.slice(longSound, 100, 500)`,
    },
    {
      slug: "concat",
      title: "concatenate",
      blockId: "sound_concat",
      blockString: "concatenate $a and $b",
      group: "Create",
      weight: 50,
      problem: "You want to chain two sounds together, such as playing a charging hum immediately followed by an explosion.",
      whatItDoes: "Merges two sounds end-to-end and returns a single combined sound containing all steps from both.",
      parameters: [
        { name: "a", type: "sound.Sound", default: "mySound", meaning: "The first sound to play." },
        { name: "b", type: "sound.Sound", default: "otherSound", meaning: "The second sound to play immediately after the first." },
      ],
      returns: { type: "sound.Sound", meaning: "A new sound containing both sounds joined in sequence." },
      example: `let intro = sound.create()
sound.addPart(intro, sound.Waveform.Triangle, 220, 800, 150)
let blast = sound.create()
sound.addPart(blast, sound.Waveform.WhiteNoise, 100, 1024, 300)
let combo = sound.concat(intro, blast)
sound.play(combo, false)`,
    },
    {
      slug: "waveform",
      title: "waveform",
      blockId: "sound__waveform",
      blockString: "$waveform",
      group: "Create",
      weight: 0,
      problem: "You need to select a wave type (such as Sine, Triangle, Square, or WhiteNoise) to plug into a block that configures sound steps.",
      whatItDoes: "Provides the raw waveform identifier used internally to render audio shapes.",
      parameters: [
        { name: "waveform", type: "sound.Waveform", default: "sound.Waveform.Square", meaning: "The wave type to choose." },
      ],
      returns: { type: "number", meaning: "The numeric ID of the waveform." },
      example: "let waveType = sound._waveform(sound.Waveform.Triangle)",
    },
    {
      slug: "play",
      title: "play",
      blockId: "sound_play",
      blockString: "play $sound and pause until done $pauseUntilDone||at volume $volume",
      group: "Playback",
      weight: 80,
      problem: "You built a custom sound and want the player to hear it when they defeat an enemy or grab a gem.",
      whatItDoes: "Plays the sound through the game console speaker, with an optional volume override and an option to pause your code until it completes.",
      parameters: [
        { name: "sound", type: "sound.Sound", default: "mySound", meaning: "The sound to play." },
        { name: "pauseUntilDone", type: "boolean", default: "false", meaning: "If true, pauses game script execution until the sound finishes playing." },
        { name: "volume", type: "number", default: "undefined", meaning: "Optional playback loudness from 0 to 1024 (defaults to current game volume)." },
      ],
      example: `let mySound = sound.create()
sound.addPart(mySound, sound.Waveform.Sine, 523, 1024, 250)
sound.play(mySound, false, 800)`,
    },
    {
      slug: "play-pitched",
      title: "play pitched",
      blockId: "sound_playPitched",
      blockString: "play $sound pitched up by $frequencyScale and pause until done $pauseUntilDone||at volume $volume",
      group: "Playback",
      weight: 70,
      problem: "You want footsteps or hit sounds to vary in pitch each time so your game audio does not sound monotonous.",
      whatItDoes: "Plays the sound shifted up or down by a pitch multiplier on the fly without changing the original sound's stored data.",
      parameters: [
        { name: "sound", type: "sound.Sound", default: "mySound", meaning: "The sound to play." },
        { name: "frequencyScale", type: "number", default: "1", meaning: "Pitch multiplier (1 is normal, 2 is an octave higher, 0.5 is an octave lower)." },
        { name: "pauseUntilDone", type: "boolean", default: "false", meaning: "If true, pauses game script execution until the sound finishes playing." },
        { name: "volume", type: "number", default: "undefined", meaning: "Optional playback loudness from 0 to 1024." },
      ],
      example: `let hitSound = sound.create()
sound.addPart(hitSound, sound.Waveform.Square, 200, 900, 120)
sound.playPitched(hitSound, 1.25, false)`,
    },
    {
      slug: "scale-volume",
      title: "scale volume",
      blockId: "sound_scaleVolume",
      blockString: "$sound scale volume by $percent \\\\%",
      group: "Operations",
      weight: 130,
      problem: "A sound effect in your game is much too loud and drowns out the background music.",
      whatItDoes: "Adjusts the loudness of every step in the sound by a percentage of its current volume.",
      parameters: [
        { name: "sound", type: "sound.Sound", default: "mySound", meaning: "The sound whose volume you want to modify." },
        { name: "percent", type: "number", default: "50", meaning: "The volume percentage to keep (e.g. 50 reduces loudness by half, 200 doubles it)." },
      ],
      example: `let chime = sound.create()
sound.addPart(chime, sound.Waveform.Triangle, 500, 1024, 300)
sound.scaleVolume(chime, 50)`,
    },
    {
      slug: "scale-pitch",
      title: "pitch up",
      blockId: "sound_scalePitch",
      blockString: "$sound pitch up by $frequencyScale",
      group: "Operations",
      weight: 120,
      problem: "You want to reuse an enemy monster sound for a tiny baby version of the monster by making it permanently squeakier.",
      whatItDoes: "Permanently shifts all frequencies in the sound by multiplying them by the given scale factor.",
      parameters: [
        { name: "sound", type: "sound.Sound", default: "mySound", meaning: "The sound to adjust." },
        { name: "frequencyScale", type: "number", default: "1.5", meaning: "The frequency multiplier (greater than 1 raises pitch, less than 1 lowers pitch)." },
      ],
      example: `let roar = sound.create()
sound.addPart(roar, sound.Waveform.Sawtooth, 150, 1024, 400)
sound.scalePitch(roar, 1.8)`,
    },
    {
      slug: "scale-duration",
      title: "scale duration",
      blockId: "sound_scaleDuration",
      blockString: "$sound scale duration by $percent \\\\%",
      group: "Operations",
      weight: 110,
      problem: "A victory fanfare takes too long to play and leaves the player waiting around after finishing a stage.",
      whatItDoes: "Scales the time length of each step in the sound by a percentage, speeding it up or slowing it down.",
      parameters: [
        { name: "sound", type: "sound.Sound", default: "mySound", meaning: "The sound to speed up or slow down." },
        { name: "percent", type: "number", default: "50", meaning: "The percentage of original length (e.g. 50 makes it twice as fast, 200 makes it twice as slow)." },
      ],
      example: `let fanfare = sound.create()
sound.addPart(fanfare, sound.Waveform.Square, 440, 900, 800)
sound.scaleDuration(fanfare, 50)`,
    },
    {
      slug: "reverse",
      title: "reverse",
      blockId: "sound_reverse",
      blockString: "reverse $sound",
      group: "Operations",
      weight: 105,
      problem: "You want an eerie rewind sound effect for a time-rewind power-up or a portal sucking the player inside.",
      whatItDoes: "Reverses the order and slide direction of all audio steps in the sound so it plays backward.",
      parameters: [
        { name: "sound", type: "sound.Sound", default: "mySound", meaning: "The sound to reverse." },
      ],
      example: `let drop = sound.create()
sound.addPart(drop, sound.Waveform.Sine, 600, 1024, 300, 150, 200)
sound.reverse(drop)
sound.play(drop, false)`,
    },
    {
      slug: "apply-volume-modulation",
      title: "mod volume",
      blockId: "sound_applyVolumeModulation",
      blockString: "mod $sound volume by $modulation with strength $percent \\\\%||after $delay ms",
      group: "Modulation",
      weight: 100,
      problem: "You want a continuous laser beam or alarm sound to pulse and wobble in loudness rather than playing flat.",
      whatItDoes: "Applies a volume envelope or LFO wave to reshape how loud the sound is throughout its duration.",
      parameters: [
        { name: "sound", type: "sound.Sound", default: "mySound", meaning: "The sound to modulate." },
        { name: "modulation", type: "sound.Modulation", default: "myModulation", meaning: "The modulation source, such as an LFO or envelope." },
        { name: "percent", type: "number", default: "100", meaning: "The modulation depth from 0% (no effect) to 100% (full effect)." },
        { name: "delay", type: "number", default: "0", meaning: "Optional delay in milliseconds before the volume modulation begins." },
      ],
      example: `let hum = sound.create()
sound.addPart(hum, sound.Waveform.Triangle, 220, 1024, 600)
let lfo = sound.createLFO(sound.LFOWaveform.Triangle, 150)
sound.applyVolumeModulation(hum, lfo, 80)
sound.play(hum, false)`,
    },
    {
      slug: "apply-frequency-modulation",
      title: "mod frequency",
      blockId: "sound_applyFrequencyModulation",
      blockString: "mod $sound frequency by $modulation with amount $frequencyScale||after $delay ms",
      group: "Modulation",
      weight: 90,
      problem: "You want to create a sci-fi raygun or police siren where the pitch continuously wobbles up and down.",
      whatItDoes: "Applies an LFO or envelope to bend the pitch of the sound over time according to the modulation wave.",
      parameters: [
        { name: "sound", type: "sound.Sound", default: "mySound", meaning: "The sound to modulate." },
        { name: "modulation", type: "sound.Modulation", default: "myModulation", meaning: "The modulation source, such as an LFO or envelope." },
        { name: "frequencyScale", type: "number", default: "1", meaning: "The multiplier controlling how intensely the pitch bends." },
        { name: "delay", type: "number", default: "0", meaning: "Optional delay in milliseconds before the pitch modulation starts." },
      ],
      example: `let siren = sound.create()
sound.addPart(siren, sound.Waveform.Square, 400, 1024, 1000)
let lfo = sound.createLFO(sound.LFOWaveform.Triangle, 200)
sound.applyFrequencyModulation(siren, lfo, 1.5)
sound.play(siren, false)`,
    },
    {
      slug: "create-lfo",
      title: "create LFO",
      blockId: "sound_createLFO",
      blockString: "$waveform LFO with period $period||phase $phase",
      group: "Modulation",
      weight: 80,
      problem: "You need an automatic repeating wave to make sound volume or pitch vibrate rhythmically over time.",
      whatItDoes: "Creates a Low Frequency Oscillator (LFO) that oscillates between 0 and 1 according to a set wave shape and repeating speed.",
      parameters: [
        { name: "waveform", type: "sound.LFOWaveform", default: "sound.LFOWaveform.Triangle", meaning: "The wave shape to oscillate with (Square, Triangle, Sawtooth, or Ramp)." },
        { name: "period", type: "number", default: "500", meaning: "The time in milliseconds it takes to complete one full wave cycle." },
        { name: "phase", type: "number", default: "0", meaning: "Optional starting offset angle within the cycle in radians." },
      ],
      returns: { type: "sound.Modulation", meaning: "An LFO modulation object to use with frequency or volume modulation blocks." },
      example: "let myLfo = sound.createLFO(sound.LFOWaveform.Sine ? 0 : sound.LFOWaveform.Triangle, 250)",
    },
    {
      slug: "create-adsr",
      title: "ADSR envelope",
      blockId: "sound_createADSR",
      blockString: "ADSR envelope attack $attack decay $decay sustain $sustain \\\\% release $release gate length $gateLength",
      group: "Modulation",
      weight: 70,
      problem: "You want an instrument note or magical chime to have realistic volume dynamics—starting sharp, dropping to a held level, and fading away.",
      whatItDoes: "Creates an Attack-Decay-Sustain-Release (ADSR) envelope that shapes audio through four standard synthesizer stages.",
      parameters: [
        { name: "attack", type: "number", default: "50", meaning: "Time in milliseconds to ramp up from 0 to peak." },
        { name: "decay", type: "number", default: "50", meaning: "Time in milliseconds to fall from peak to the sustain level." },
        { name: "sustain", type: "number", default: "50", meaning: "The held level percentage (0 to 100%) during the note hold." },
        { name: "release", type: "number", default: "100", meaning: "Time in milliseconds to fade down to silence after the note ends." },
        { name: "gateLength", type: "number", default: "300", meaning: "Total duration the note is held before release begins." },
      ],
      returns: { type: "sound.Modulation", meaning: "An ADSR envelope modulation object." },
      example: "let env = sound.createADSR(20, 50, 70, 150, 400)",
    },
    {
      slug: "create-ar",
      title: "AR envelope",
      blockId: "sound_createAR",
      blockString: "AR envelope attack $attack release $release sustain||loop $loop",
      group: "Modulation",
      weight: 60,
      problem: "You want a quick two-step volume envelope that swells up and then fades out, like a cymbal crash or energy pulse.",
      whatItDoes: "Creates an Attack-Release (AR) envelope that ramps up to peak strength and then drops down to zero, with an option to loop.",
      parameters: [
        { name: "attack", type: "number", default: "50", meaning: "Time in milliseconds to ramp up to full level." },
        { name: "release", type: "number", default: "150", meaning: "Time in milliseconds to fade back to silence." },
        { name: "loop", type: "boolean", default: "false", meaning: "Whether to continuously repeat this envelope over the sound." },
      ],
      returns: { type: "sound.Modulation", meaning: "An Attack-Release envelope modulation object." },
      example: "let popEnv = sound.createAR(10, 100, false)",
    },
    {
      slug: "lfo-waveform",
      title: "LFO waveform",
      blockId: "sound__lfoWaveform",
      blockString: "$waveform",
      group: "Modulation",
      weight: 50,
      problem: "You need to pick an oscillation pattern (like Square, Triangle, Sawtooth, or Ramp) to pass into an LFO block.",
      whatItDoes: "Provides the numeric identifier for a chosen LFO waveform shape.",
      parameters: [
        { name: "waveform", type: "sound.LFOWaveform", default: "sound.LFOWaveform.Triangle", meaning: "The LFO wave pattern to select." },
      ],
      returns: { type: "number", meaning: "The numeric ID for the chosen LFO waveform." },
      example: "let wave = sound._lfoWaveform(sound.LFOWaveform.Sawtooth)",
    },
    {
      slug: "semitones",
      title: "semitones",
      blockId: "sound_semitoneScaleFactor",
      blockString: "$semitones semitones",
      group: "Operations",
      weight: 40,
      problem: "You want to shift a sound up or down by musical notes (half-steps) without having to calculate complicated pitch math.",
      whatItDoes: "Calculates the frequency multiplier needed to shift a pitch by a given number of musical semitones (12 semitones equals one full octave).",
      parameters: [
        { name: "semitones", type: "number", default: "12", meaning: "The number of musical half-steps to shift (positive to pitch up, negative to pitch down)." },
      ],
      returns: { type: "number", meaning: "The frequency scale factor (e.g. 12 semitones returns 2)." },
      example: `let scale = sound.semitoneScaleFactor(12)
let mySound = sound.create()
sound.addPart(mySound, sound.Waveform.Square, 220, 800, 200)
sound.scalePitch(mySound, scale)`,
    },
    {
      slug: "convert-effect-to-sound",
      title: "convert effect to sound",
      blockId: "sound_convertEffectToSound",
      blockString: "convert $effect to sound",
      group: "Convert",
      weight: 0,
      problem: "You created a cool sound using the built-in Arcade sound effect editor and want to reverse it, pitch-bend it, or slice pieces out of it.",
      whatItDoes: "Converts a standard MakeCode Arcade SoundEffect into an editable Sound object that works with all tools in this extension.",
      parameters: [
        { name: "effect", type: "music.SoundEffect", default: "soundExpression.jump", meaning: "The Arcade sound effect to convert." },
      ],
      returns: { type: "sound.Sound", meaning: "An editable Sound object created from the sound effect." },
      example: `let editable = sound.convertEffectToSound(soundExpression.jump)
sound.reverse(editable)
sound.play(editable, false)`,
    }
  ],
};
