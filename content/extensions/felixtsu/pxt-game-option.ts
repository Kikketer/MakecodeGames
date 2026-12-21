import type { ExtensionDoc } from "@/content/extensions/types";

export const pxtGameOption: ExtensionDoc = {
  owner: "felixtsu",
  repo: "pxt-game-option",
  displayName: "Game Option Picker",
  packageSlug: "github:felixtsu/pxt-game-option",
  description: "Pause the game and display visual cards with icons and labels so players can choose upgrades, branching paths, or rewards using the D-pad.",
  visual: { kind: "block-collage", url: "/extensions/felixtsu/pxt-game-option/artwork/hero.svg", alt: "Generated block collage for Game Option Picker", sourceUrl: "https://github.com/felixtsu/pxt-game-option" },

  tools: [
    {
      slug: "create",
      title: "create option",
      blockId: "gameoption_create",
      blockString: "创建选项 图标 $icon=screen_image_picker 文字 $label",
      group: "创建",
      weight: 100,
      problem: "You want to offer the player a choice—such as a weapon upgrade, a character perk, or a branching story path—and need an icon card with a description to represent it.",
      whatItDoes: "Creates a new option card with an icon image and a text label that can be passed into a choice popup.",
      parameters: [
        { name: "icon", type: "Image", default: "null", meaning: "The sprite or tile image displayed inside the option card." },
        { name: "label", type: "string", default: "\"\"", meaning: "The descriptive text shown when the player highlights this option." },
      ],
      returns: { type: "PickerOption", meaning: "An option card object ready to be displayed in a menu picker." },
      example: "let swordOption = gameoption.create(img`.`, \"Iron Sword\")",
    },
    {
      slug: "choose2",
      title: "choose 2 options",
      blockId: "gameoption_choose2",
      blockString: "弹出选项(2个) $title 选项1 $option1=variables_get(pickerOption) 选项2 $option2=variables_get(pickerOption)",
      group: "弹出",
      weight: 100,
      problem: "You want to pause your game at a crossroads so the player can pick between two paths, such as entering a dungeon or resting at an inn.",
      whatItDoes: "Pauses the game and opens an overlay showing two option cards with a title. The player navigates between them using the D-pad and presses the A button to confirm, returning the index (0 or 1) of the selected option.",
      parameters: [
        { name: "title", type: "string", default: "请选择", meaning: "The title banner text shown across the top of the screen." },
        { name: "option1", type: "PickerOption", default: "null", meaning: "The first option card (returns 0 if picked)." },
        { name: "option2", type: "PickerOption", default: "null", meaning: "The second option card (returns 1 if picked)." },
      ],
      returns: { type: "number", meaning: "The index of the chosen option (0 for the first option, 1 for the second option)." },
      example: `let opt1 = gameoption.create(img\`.\`, "Heal HP")
let opt2 = gameoption.create(img\`.\`, "Boost Speed")
let choice = gameoption.choose2("Choose a Reward", opt1, opt2)
if (choice == 0) {
    info.changeLifeBy(1)
}`,
    },
    {
      slug: "choose3",
      title: "choose 3 options",
      blockId: "gameoption_choose3",
      blockString: "弹出选项(3个) $title 选项1 $option1=variables_get(pickerOption) 选项2 $option2=variables_get(pickerOption) 选项3 $option3=variables_get(pickerOption)",
      group: "弹出",
      weight: 99,
      problem: "You want your player to level up and choose one of three abilities, like selecting between fire magic, ice magic, or lightning magic.",
      whatItDoes: "Pauses the game and displays a 3-option card menu. The player highlights an option with the D-pad and presses A to select it, returning 0, 1, or 2.",
      parameters: [
        { name: "title", type: "string", default: "请选择", meaning: "The title banner text shown across the top of the screen." },
        { name: "option1", type: "PickerOption", default: "null", meaning: "The first option card (returns 0 if picked)." },
        { name: "option2", type: "PickerOption", default: "null", meaning: "The second option card (returns 1 if picked)." },
        { name: "option3", type: "PickerOption", default: "null", meaning: "The third option card (returns 2 if picked)." },
      ],
      returns: { type: "number", meaning: "The index of the chosen option (0, 1, or 2)." },
      example: `let fire = gameoption.create(img\`.\`, "Fireball")
let ice = gameoption.create(img\`.\`, "Ice Nova")
let bolt = gameoption.create(img\`.\`, "Thunder")
let selected = gameoption.choose3("Level Up!", fire, ice, bolt)
if (selected == 0) {
    game.splash("Learned Fireball!")
}`,
    }
  ],
};
