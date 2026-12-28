import type { ExtensionDoc, ExtensionTool } from "@/content/extensions/types";
import { pxtArcadePlayingCards } from "@/content/extensions/robo-technical-group/pxt-arcade-playing-cards";
import { arcadeSoundInstructions } from "@/content/extensions/riknoll/arcade-sound-instructions";
import { arcadeMultiEvents } from "@/content/extensions/riknoll/arcade-multi-events";
import { arcadeFireSprites } from "@/content/extensions/riknoll/arcade-fire-sprites";
import { arcadeFancyText } from "@/content/extensions/riknoll/arcade-fancy-text";
import { arcadeCustomInstruments } from "@/content/extensions/riknoll/arcade-custom-instruments";
import { arcadeTileUtil } from "@/content/extensions/microsoft/arcade-tile-util";
import { arcadePremiumLife } from "@/content/extensions/jwunderl/arcade-premium-life";
import { pxtRaycasting } from "@/content/extensions/AqeeAqee/pxt-raycasting";
import { pxtArcadeMazes } from "@/content/extensions/robo-technical-group/pxt-arcade-mazes";
import { arcadeShader } from "@/content/extensions/riknoll/arcade-shader";
import { makecodeSamSpeech } from "@/content/extensions/Monk070/makecode-sam-speech";
import { betterBetterBetterAchievements } from "@/content/extensions/CrzLe0723/better-better-better-achievements";
import { arcadeMultiplayer3d } from "@/content/extensions/carsonwinder711-gif/arcade-multiplayer-3d";
import { pxtAnimfx } from "@/content/extensions/atc123guy/pxt-animfx";
import { gravity } from "@/content/extensions/AlricGael/gravity";
import { extraEffects } from "@/content/extensions/AlexSzeto/extra-effects";
import { raycastingPxtExtension } from "@/content/extensions/The-Code-Zone/Raycasting-pxt-extension";
import { arcadeTilemapAStar } from "@/content/extensions/jwunderl/arcade-tilemap-a-star";
import { pxtImageMorph } from "@/content/extensions/UnicycleDumpTruck/pxt-image-morph";
import { tilemappath } from "@/content/extensions/UnsignedArduino/TilemapPath";
import { arcadeOverworld } from "@/content/extensions/riknoll/arcade-overworld";
import { retrofx } from "@/content/extensions/CrzLe0723/RetroFx";
import { pxtArcadeVectorMath } from "@/content/extensions/robo-technical-group/pxt-arcade-vector-math";
import { pxtLantern } from "@/content/extensions/felixtsu/pxt-lantern";
import { spriteWalls } from "@/content/extensions/Sonicblaston62/Sprite-Walls";
import { arcadeCameraOffset } from "@/content/extensions/riknoll/arcade-camera-offset";
import { arcadeSplitScreen } from "@/content/extensions/riknoll/arcade-split-screen";
import { arcadeSpriteUtil } from "@/content/extensions/jwunderl/arcade-sprite-util";

export const extensions: ExtensionDoc[] = [
  arcadeSpriteUtil,
  arcadeSplitScreen,
  arcadeCameraOffset,
  raycastingPxtExtension,
  arcadeTilemapAStar,
  spriteWalls,
  pxtImageMorph,
  tilemappath,
  arcadeOverworld,
  retrofx,
  pxtArcadeVectorMath,
  pxtLantern,
  gravity,
  extraEffects,
  pxtAnimfx,
  arcadeMultiplayer3d,
  betterBetterBetterAchievements,
  makecodeSamSpeech,
  arcadeShader,
  pxtArcadeMazes,
  pxtRaycasting,
  arcadePremiumLife,
  arcadeTileUtil,
  arcadeCustomInstruments,
  arcadeFancyText,
  arcadeFireSprites,
  arcadeMultiEvents,
  arcadeSoundInstructions,
  pxtArcadePlayingCards,
];

export function getExtension(owner: string, repo: string): ExtensionDoc | undefined {
  return extensions.find((extension) => extension.owner === owner && extension.repo === repo);
}

export function getTool(owner: string, repo: string, slug: string): ExtensionTool | undefined {
  return getExtension(owner, repo)?.tools.find((tool) => tool.slug === slug);
}

export function sortedTools(extension: ExtensionDoc): ExtensionTool[] {
  return [...extension.tools].sort((a, b) => {
    if (a.group !== b.group) return a.group.localeCompare(b.group);
    return b.weight - a.weight;
  });
}

export type { ExtensionDoc, ExtensionTool } from "@/content/extensions/types";
