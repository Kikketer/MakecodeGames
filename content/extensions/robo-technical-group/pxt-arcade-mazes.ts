import type { ExtensionDoc } from "@/content/extensions/types";

export const pxtArcadeMazes: ExtensionDoc = {
  owner: "robo-technical-group",
  repo: "pxt-arcade-mazes",
  displayName: "Mazes",
  packageSlug: "github:robo-technical-group/pxt-arcade-mazes",
  description: "Generate random mazes and turn them into playable tilemaps with walls, paths, and optional solutions.",
  visual: { kind: "makecode-demo", url: "https://cdn.makecode.com/api/_c2W0szf0m6kF/thumb", alt: "MakeCode demo thumbnail for Mazes", sourceUrl: "https://arcade.makecode.com/_c2W0szf0m6kF" },

  tools: [
    {
      slug: "build-maze",
      title: "create maze",
      blockId: "mazes_buildMaze",
      blockString: "create maze || with %rows rows and %columns columns of type %mazeType",
      group: "Mazes",
      weight: 0,
      problem: "You want to generate a brand new random maze layout in code so you can inspect its cells, calculate path distances, or draw custom graphics.",
      whatItDoes: "Generates a grid-based maze using a chosen generation algorithm. It returns a Grid object containing cells linked together into pathways.",
      parameters: [
        { name: "rows", type: "number", default: "10", meaning: "The number of rows of cells in the maze." },
        { name: "columns", type: "number", default: "10", meaning: "The number of columns of cells in the maze." },
        { name: "mazeType", type: "MazeType", default: "MazeType.SideWinder", meaning: "The algorithm used to carve passages (e.g. Sidewinder, BinaryTree, RecursiveBacktracker)." },
      ],
      returns: { type: "Grid", meaning: "A Grid object containing the generated maze structure." },
      example: `let myMaze = mazes.buildMaze(8, 8, MazeType.Sidewinder)
console.log(myMaze.size)`,
    },
    {
      slug: "build-maze-tilemap",
      title: "create maze tilemap",
      blockId: "mazes_buildMazeTilemap",
      blockString: "create maze tilemap with path tile as %pathTile and wall tile as %wallTile || begin tile as %beginTile endTile as %endTile solution path tile as %solnTile | path width %pathWidth | rows %rows columns %columns | begin at row %beginRow col %beginCol end at row %endRow col %endCol | maze type %mazeType",
      group: "Tilemaps",
      weight: 0,
      problem: "You want to create a playable labyrinth game where your hero explores a randomly generated dungeon without having to hand-draw the level layout.",
      whatItDoes: "Creates a complete tilemap data structure representing a random maze with walls and floor paths. It can also place special tiles for the start, end, and solution path.",
      parameters: [
        { name: "pathTile", type: "Image", default: "", meaning: "The tile image used for walkable corridors." },
        { name: "wallTile", type: "Image", default: "", meaning: "The tile image used for solid maze walls." },
        { name: "beginTile", type: "Image", default: "undefined", meaning: "The tile image marking the maze entrance." },
        { name: "endTile", type: "Image", default: "undefined", meaning: "The tile image marking the maze exit." },
        { name: "solnTile", type: "Image", default: "undefined", meaning: "The tile image showing the correct solution path from start to end." },
        { name: "pathWidth", type: "number", default: "1", meaning: "The width of the walkable passages in tiles." },
        { name: "rows", type: "number", default: "10", meaning: "The number of cell rows in the maze grid." },
        { name: "columns", type: "number", default: "10", meaning: "The number of cell columns in the maze grid." },
        { name: "beginRow", type: "number", default: "0", meaning: "The grid row where the entrance is placed." },
        { name: "beginCol", type: "number", default: "0", meaning: "The grid column where the entrance is placed." },
        { name: "endRow", type: "number", default: "9", meaning: "The grid row where the exit is placed." },
        { name: "endCol", type: "number", default: "9", meaning: "The grid column where the exit is placed." },
        { name: "mazeType", type: "MazeType", default: "MazeType.SideWinder", meaning: "The algorithm used to carve out the passages." },
      ],
      returns: { type: "tiles.TileMapData", meaning: "A tilemap data object ready to be loaded with tiles.setCurrentTilemap()." },
      example: `let mazeTileMap = mazes.buildMazeTilemap(
    img\`.\`,
    img\`.\`,
    img\`.\`,
    img\`.\`,
    null,
    1,
    8,
    8,
    0,
    0,
    7,
    7,
    MazeType.Sidewinder
)
tiles.setCurrentTilemap(mazeTileMap)`,
    }
  ],
};
