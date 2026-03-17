// Parable Quest — Map Data
// Tile-based maps for each season
// Tile types: 0=grass, 1=path, 2=water, 3=wall/building, 4=tree, 5=sand, 6=rock, 7=door, 8=fence, 9=snow

const TILE_SIZE = 32;
const MAP_COLS = 20;
const MAP_ROWS = 15;

// Color palette for tiles
const TILE_COLORS = {
  0: '#4a7c3f', // grass
  1: '#c4a96a', // path
  2: '#3a6b8c', // water
  3: '#6b5240', // wall/building
  4: '#2d5a27', // tree
  5: '#d4b87a', // sand
  6: '#7a7a7a', // rock
  7: '#8b6914', // door
  8: '#5a4a3a', // fence
  9: '#d0d8e0', // snow
};

// Tile detail overlays (drawn on top of base color)
const TILE_DETAILS = {
  0: (ctx, x, y) => { // grass blades
    ctx.fillStyle = '#5a8c4f';
    ctx.fillRect(x + 8, y + 12, 2, 6);
    ctx.fillRect(x + 20, y + 8, 2, 5);
    ctx.fillRect(x + 14, y + 18, 2, 4);
  },
  4: (ctx, x, y) => { // tree top
    ctx.fillStyle = '#1e4a18';
    ctx.fillRect(x + 4, y + 2, 24, 20);
    ctx.fillStyle = '#2d5a27';
    ctx.fillRect(x + 8, y + 4, 16, 16);
    ctx.fillStyle = '#5a3a20';
    ctx.fillRect(x + 13, y + 22, 6, 10);
  },
  2: (ctx, x, y) => { // water ripple
    ctx.fillStyle = '#4a8aac';
    ctx.fillRect(x + 4, y + 10, 8, 2);
    ctx.fillRect(x + 16, y + 18, 6, 2);
  },
  3: (ctx, x, y) => { // building bricks
    ctx.fillStyle = '#7a6250';
    ctx.fillRect(x, y + 8, 32, 2);
    ctx.fillRect(x, y + 22, 32, 2);
    ctx.fillRect(x + 16, y, 2, 8);
    ctx.fillRect(x + 8, y + 10, 2, 12);
    ctx.fillRect(x + 24, y + 10, 2, 12);
  },
  7: (ctx, x, y) => { // door detail
    ctx.fillStyle = '#a07820';
    ctx.fillRect(x + 6, y + 4, 20, 24);
    ctx.fillStyle = '#c4a040';
    ctx.fillRect(x + 20, y + 14, 4, 4);
  },
  6: (ctx, x, y) => { // rock detail
    ctx.fillStyle = '#8a8a8a';
    ctx.fillRect(x + 4, y + 6, 24, 20);
    ctx.fillStyle = '#6a6a6a';
    ctx.fillRect(x + 8, y + 8, 16, 16);
  },
  9: (ctx, x, y) => { // snow sparkle
    ctx.fillStyle = '#e8f0f8';
    ctx.fillRect(x + 6, y + 6, 2, 2);
    ctx.fillRect(x + 22, y + 14, 2, 2);
    ctx.fillRect(x + 12, y + 24, 2, 2);
  },
  8: (ctx, x, y) => { // fence
    ctx.fillStyle = '#7a6a5a';
    ctx.fillRect(x + 2, y + 8, 28, 4);
    ctx.fillRect(x + 2, y + 20, 28, 4);
    ctx.fillRect(x + 4, y + 4, 4, 24);
    ctx.fillRect(x + 24, y + 4, 4, 24);
  }
};

// Walkable tiles
const WALKABLE = [0, 1, 5, 7, 9];

// NPC sprite colors
const NPC_SPRITES = {
  master:    { body: '#92400e', head: '#d4a574', accent: '#d4af37', icon: 'M' },
  tobias:    { body: '#78350f', head: '#c49a6c', accent: '#d97706', icon: 'T' },
  miriam:    { body: '#3f6212', head: '#c49a6c', accent: '#84cc16', icon: 'Mi' },
  hannah:    { body: '#581c87', head: '#c49a6c', accent: '#a78bfa', icon: 'H' },
  marcus:    { body: '#7f1d1d', head: '#c49a6c', accent: '#ef4444', icon: 'Ma' },
  elder:     { body: '#3f3f0f', head: '#b8a080', accent: '#a3a33a', icon: 'E' },
  messenger: { body: '#1e3a5f', head: '#c49a6c', accent: '#60a5fa', icon: 'Ms' },
  trader:    { body: '#134e4a', head: '#c49a6c', accent: '#2dd4bf', icon: 'Tr' },
};

// Maps for each season
// Each map has: tiles (2D array), npcs (array of {id, sprite, x, y, facing}), playerStart {x, y}
const MAPS = {
  // INTRO - Master's courtyard
  intro: {
    name: "Master's Estate",
    groundTile: 0,
    tiles: [
      [4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4],
      [4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,3,3,3,3,3,3,3,3,3,0,0,0,0,0,4],
      [4,0,0,0,0,3,3,3,3,3,3,3,3,3,0,0,0,0,0,4],
      [4,0,0,0,0,3,3,3,7,3,3,3,3,3,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,4,0,0,4],
      [4,0,0,4,0,0,0,0,1,0,0,0,0,4,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,4,4,4,4,4,4,4,1,4,4,4,4,4,4,4,4,4,4,4],
    ],
    npcs: [
      { id: 'master', sprite: 'master', x: 8, y: 5, facing: 'down', dialogue: 'intro' }
    ],
    playerStart: { x: 8, y: 10 },
    exitTile: { x: 8, y: 14, to: 'season1' }
  },

  // SEASON 1 - Village marketplace (Spring)
  season1: {
    name: "Village — Spring",
    groundTile: 0,
    tiles: [
      [4,4,4,4,4,4,4,4,1,4,4,4,4,4,4,4,4,4,4,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,3,3,3,0,0,0,1,0,0,0,3,3,3,3,0,0,0,4],
      [4,0,3,3,3,0,0,0,1,0,0,0,3,3,3,3,0,0,0,4],
      [4,0,3,7,3,0,0,0,1,0,0,0,3,3,7,3,0,0,0,4],
      [4,0,0,1,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,4],
      [4,0,0,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,8,8,8,0,0,1,0,0,8,8,8,8,0,0,0,0,4],
      [4,0,0,8,0,8,0,0,1,0,0,8,0,0,8,0,0,4,0,4],
      [4,0,0,8,0,8,0,0,1,0,0,8,0,0,8,0,0,0,0,4],
      [4,0,0,8,8,8,0,0,1,0,0,8,8,8,8,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,4,4,4,4,4,4,4,1,4,4,4,4,4,4,4,4,4,4,4],
    ],
    npcs: [
      { id: 'tobias', sprite: 'tobias', x: 6, y: 6, facing: 'right', dialogue: 'season1_tobias' },
      { id: 'miriam', sprite: 'miriam', x: 12, y: 11, facing: 'left', dialogue: 'season1_miriam' },
    ],
    playerStart: { x: 8, y: 0 },
    exitTile: { x: 8, y: 14, to: 'season2' },
    unlockExit: true // only after making a choice
  },

  // SEASON 2 - Dusty road (Summer)
  season2: {
    name: "The Road — Summer",
    groundTile: 5,
    tiles: [
      [5,5,5,5,5,5,5,5,1,5,5,5,5,5,5,5,5,5,5,5],
      [5,5,0,0,5,5,5,5,1,5,5,5,5,0,0,5,5,5,5,5],
      [5,0,0,0,0,5,5,5,1,5,5,5,0,0,0,0,5,5,5,5],
      [5,0,4,0,0,5,5,5,1,5,5,5,0,0,4,0,5,5,5,5],
      [5,5,0,0,5,5,5,5,1,5,5,5,5,0,0,5,5,5,5,5],
      [5,5,5,5,5,5,5,5,1,5,5,5,5,5,5,5,5,5,5,5],
      [5,5,5,5,5,5,5,1,1,1,5,5,5,5,5,5,5,5,5,5],
      [5,5,5,6,5,5,5,1,5,1,5,5,5,5,5,5,6,5,5,5],
      [5,5,5,5,5,5,5,1,5,1,5,5,5,5,5,5,5,5,5,5],
      [5,5,5,5,5,5,1,1,5,1,1,5,5,5,5,5,5,5,5,5],
      [5,5,5,5,5,5,1,5,5,5,1,5,5,6,5,5,5,5,5,5],
      [5,5,6,5,5,5,1,5,5,5,1,5,5,5,5,5,5,5,5,5],
      [5,5,5,5,5,5,1,1,1,1,1,5,5,5,5,5,5,5,5,5],
      [5,5,5,5,5,5,5,5,1,5,5,5,5,5,5,5,5,5,5,5],
      [5,5,5,5,5,5,5,5,1,5,5,5,5,5,5,5,5,5,5,5],
    ],
    npcs: [
      { id: 'hannah', sprite: 'hannah', x: 8, y: 7, facing: 'down', dialogue: 'season2_hannah' }
    ],
    playerStart: { x: 8, y: 0 },
    exitTile: { x: 8, y: 14, to: 'season3' },
    unlockExit: true
  },

  // SEASON 3 - Marketplace at dusk (Autumn)
  season3: {
    name: "Marketplace — Autumn",
    groundTile: 1,
    tiles: [
      [4,4,4,4,4,4,4,4,1,4,4,4,4,4,4,4,4,4,4,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,3,3,7,3,3,0,1,0,0,3,3,7,3,3,0,0,0,4],
      [4,0,3,3,3,3,3,0,1,0,0,3,3,3,3,3,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,4,0,4],
      [4,0,4,0,0,0,1,0,0,0,1,0,0,0,0,4,0,0,0,4],
      [4,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,4,4,4,4,4,4,4,1,4,4,4,4,4,4,4,4,4,4,4],
    ],
    npcs: [
      { id: 'marcus', sprite: 'marcus', x: 8, y: 7, facing: 'down', dialogue: 'season3_marcus' }
    ],
    playerStart: { x: 8, y: 0 },
    exitTile: { x: 8, y: 14, to: 'season4' },
    unlockExit: true
  },

  // SEASON 4 - Storm-damaged village (Winter)
  season4: {
    name: "Village — Winter Storm",
    groundTile: 9,
    tiles: [
      [4,4,4,4,4,4,4,4,1,4,4,4,4,4,4,4,4,4,4,4],
      [4,9,9,9,9,9,9,9,1,9,9,9,9,9,9,9,9,9,9,4],
      [4,9,6,6,9,9,9,9,1,9,9,6,6,6,9,9,9,9,9,4],
      [4,9,6,9,9,9,9,9,1,9,9,6,9,6,9,9,9,9,9,4],
      [4,9,9,9,9,9,9,9,1,9,9,9,9,9,9,9,9,9,9,4],
      [4,9,9,9,9,9,1,1,1,1,1,9,9,9,9,9,9,9,9,4],
      [4,9,9,9,9,9,1,9,9,9,1,9,9,9,9,9,9,4,9,4],
      [4,9,6,9,9,9,1,9,9,9,1,9,9,9,6,9,9,9,9,4],
      [4,9,9,9,9,9,1,9,9,9,1,9,9,9,9,9,9,9,9,4],
      [4,9,9,9,9,9,1,1,1,1,1,9,9,9,9,9,9,9,9,4],
      [4,9,9,9,9,9,9,9,1,9,9,9,9,9,9,9,9,9,9,4],
      [4,9,9,6,9,9,9,9,1,9,9,9,9,6,9,9,9,9,9,4],
      [4,9,9,9,9,9,9,9,1,9,9,9,9,9,9,9,9,9,9,4],
      [4,9,9,9,9,9,9,9,1,9,9,9,9,9,9,9,9,9,9,4],
      [4,4,4,4,4,4,4,4,1,4,4,4,4,4,4,4,4,4,4,4],
    ],
    npcs: [
      { id: 'elder', sprite: 'elder', x: 8, y: 7, facing: 'down', dialogue: 'season4_elder' }
    ],
    playerStart: { x: 8, y: 0 },
    exitTile: { x: 8, y: 14, to: 'season5' },
    unlockExit: true
  },

  // SEASON 5 - Harbor (New Spring)
  season5: {
    name: "The Harbor — New Spring",
    groundTile: 5,
    tiles: [
      [4,4,4,4,4,4,4,4,1,4,4,4,4,4,4,4,4,4,4,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,4,0,0,0,0,1,0,0,0,4,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,1,1,1,1,1,1,1,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,1,5,5,5,5,5,1,0,0,0,0,0,0,0,4],
      [5,5,5,5,5,1,5,5,5,5,5,1,5,5,5,5,5,5,5,5],
      [2,2,2,2,2,1,5,5,5,5,5,1,2,2,2,2,2,2,2,2],
      [2,2,2,2,2,1,1,1,1,1,1,1,2,2,2,2,2,2,2,2],
      [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
      [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
      [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
      [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
      [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
    ],
    npcs: [
      { id: 'messenger', sprite: 'messenger', x: 4, y: 3, facing: 'right', dialogue: 'season5_messenger' },
      { id: 'trader', sprite: 'trader', x: 8, y: 7, facing: 'up', dialogue: 'season5_trader' }
    ],
    playerStart: { x: 8, y: 0 },
    exitTile: null, // no exit — final season triggers ending after choice
    unlockExit: true
  },

  // FINALE - Master returns
  finale: {
    name: "Master's Estate — The Return",
    groundTile: 0,
    tiles: [
      [4,4,4,4,4,4,4,4,1,4,4,4,4,4,4,4,4,4,4,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,3,3,3,3,3,3,3,3,3,0,0,0,0,0,4],
      [4,0,0,0,0,3,3,3,3,3,3,3,3,3,0,0,0,0,0,4],
      [4,0,0,0,0,3,3,3,7,3,3,3,3,3,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,4,0,0,4],
      [4,0,0,4,0,0,0,0,1,0,0,0,0,4,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,4],
      [4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4],
    ],
    npcs: [
      { id: 'master_final', sprite: 'master', x: 8, y: 6, facing: 'down', dialogue: 'finale' }
    ],
    playerStart: { x: 8, y: 12 }
  }
};
