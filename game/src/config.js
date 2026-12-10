// Willowmere Farm — palette, layout, and every crop, tool, shop and season definition.
// One job: all the tuning numbers the rest of the game reads. No drawing and no state lives here.

export const PALETTE = {
  skyTop: '#f3e6c8',
  skyBottom: '#cfe3d4',
  grass: '#8fae72',
  grassDark: '#7a9a61',
  grassLight: '#a3bf83',
  soil: '#7a5539',
  furrow: '#63432c',
  soilWet: '#4f351f',
  soilEdge: '#6a4a31',
  river: '#7fb3b0',
  riverDeep: '#5d9596',
  riverLight: '#a5cfc7',
  sand: '#d9bd93',
  sandDark: '#c3a87e',
  houseWall: '#f0e2c4',
  roof: '#c06b4f',
  roofDark: '#a9583f',
  barn: '#a8553f',
  barnDark: '#8d4332',
  wood: '#8a6746',
  woodDark: '#6d4f34',
  fence: '#b08a5e',
  fenceDark: '#8f6c45',
  marigold: '#e8a33d',
  pumpkin: '#e07b39',
  carrot: '#e08b3a',
  wheat: '#d9b44a',
  ink: '#3d2f26',
  inkSoft: '#6b5645',
  panel: '#f6ecd6',
  panelShade: '#e9d9b8',
  leaf: '#5f8a4a',
  leafLight: '#7fa85f',
  leafDark: '#486b37',
  egg: '#f4e7c9',
  water: '#6fa8c9',
  waterLight: '#bfe0e4',
  skin: '#e8b48f',
  skinShade: '#cf9670',
  denim: '#5d7f86',
  denimDark: '#48666c',
  cream: '#f6ecd6',
  skyNight: '#4b5a7a',
};

export const VIEW = { width: 1280, height: 720, hud: 58 };

export const FIELD = {
  x: 152,
  y: 254,
  tile: 52,
  cols: 8,
  rows: 5,
  // Row 0 is the overgrown north paddock: bought and cleared at the market.
  paddockRow: 0,
  fence: { x: 136, y: 236, w: 448, h: 294 },
  gate: { y: 456, h: 54 },
};

export const PLACES = {
  house: { x: 24, y: 72, w: 188, h: 132, door: { x: 150, w: 36 } },
  barn: { x: 950, y: 80, w: 190, h: 152 },
  coop: { x: 906, y: 474, w: 150, h: 118 },
  pen: { x: 892, y: 458, w: 178, h: 150 },
  stall: { x: 718, y: 486, w: 166, h: 120 },
  river: { x: 1176, y: 58, w: 104, h: 662 },
  dock: { x: 1128, y: 344, w: 56, h: 40 },
};

export const CROPS = {
  carrot: {
    id: 'carrot',
    name: 'Carrot',
    short: 'CARROT',
    seedPrice: 8,
    sellPrice: 22,
    nights: 3,
    leaf: '#5f8a4a',
    leafLight: '#7fa85f',
    body: '#e08b3a',
    bodyDark: '#c26f27',
    basket: 'carrot',
  },
  wheat: {
    id: 'wheat',
    name: 'Wheat',
    short: 'WHEAT',
    seedPrice: 12,
    sellPrice: 35,
    nights: 4,
    leaf: '#7fa85f',
    leafLight: '#9dbf74',
    body: '#d9b44a',
    bodyDark: '#b8952f',
    basket: 'wheat',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Pumpkin',
    short: 'PUMPKIN',
    seedPrice: 25,
    sellPrice: 80,
    nights: 5,
    leaf: '#5f8a4a',
    leafLight: '#7fa85f',
    body: '#e07b39',
    bodyDark: '#b95f28',
    basket: 'pumpkin',
  },
};

export const CROP_ORDER = ['carrot', 'wheat', 'pumpkin'];

export const TOOLS = [
  { id: 'hoe', name: 'Hoe', key: '1', minutes: 15, energy: 4 },
  { id: 'water', name: 'Watering can', key: '2', minutes: 10, energy: 3 },
  { id: 'seed', name: 'Seed pouch', key: '3', minutes: 8, energy: 2 },
  { id: 'harvest', name: 'Harvest', key: '4', minutes: 10, energy: 3 },
];

export const TOOL_ORDER = ['hoe', 'water', 'seed', 'harvest'];

export const UPGRADES = {
  paddock: {
    id: 'paddock',
    name: 'Clear the north paddock',
    blurb: 'Eight new plots above the field',
    price: 150,
  },
  copperCan: {
    id: 'copperCan',
    name: 'Copper watering can',
    blurb: 'Waters three rows at once',
    price: 200,
  },
};

export const SHOP_SEEDS = ['carrot', 'wheat', 'pumpkin'];
export const SHOP_PRODUCE = [
  { id: 'carrot', name: 'Carrot', price: 22 },
  { id: 'wheat', name: 'Wheat', price: 35 },
  { id: 'pumpkin', name: 'Pumpkin', price: 80 },
  { id: 'egg', name: 'Egg', price: 40 },
];

export const WEATHERS = {
  sunny: { id: 'sunny', name: 'Sunny', rain: false, tint: 'rgba(255,226,168,0)' },
  cloudy: { id: 'cloudy', name: 'Cloudy', rain: false, tint: 'rgba(150,168,170,0.12)' },
  rainy: { id: 'rainy', name: 'Rainy', rain: true, tint: 'rgba(96,124,150,0.18)' },
};

export const SEASONS = [
  {
    id: 'spring',
    name: 'SPRING',
    short: 'Spring',
    grass: '#8fae72',
    grassDark: '#7a9a61',
    skyTop: '#f3e6c8',
    skyBottom: '#cfe3d4',
    tree: '#6f9a58',
    treeDark: '#5a8148',
  },
  {
    id: 'summer',
    name: 'SUMMER',
    short: 'Summer',
    grass: '#9cb26a',
    grassDark: '#869d59',
    skyTop: '#f7e2b4',
    skyBottom: '#cfe6c9',
    tree: '#6f9a4f',
    treeDark: '#587f3f',
  },
  {
    id: 'autumn',
    name: 'AUTUMN',
    short: 'Autumn',
    grass: '#a8a866',
    grassDark: '#8f9056',
    skyTop: '#f5d9ae',
    skyBottom: '#dcd7b6',
    tree: '#c08a45',
    treeDark: '#9c6b34',
  },
  {
    id: 'winter',
    name: 'WINTER',
    short: 'Winter',
    grass: '#b9c3b0',
    grassDark: '#a3ae9a',
    skyTop: '#e8e4d8',
    skyBottom: '#cdd8dc',
    tree: '#8fa08a',
    treeDark: '#76876f',
  },
];

export const DAYS_PER_SEASON = 28;
export const MAX_ENERGY = 100;
export const START_HOUR = 6;

export const TUNING = {
  walkSpeed: 200,
  timePerActionScale: 1,
  energyPerActionScale: 1,
  henSpeed: 22,
  eggSell: 40,
};
