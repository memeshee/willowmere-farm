// Willowmere Farm — the world: plots, buildings, river, fences, paths, decorations and collision.
// One job: where everything is and what the farmer cannot walk through. Drawing lives in render.js.

import { CROPS, FIELD, PALETTE, PLACES, SEASONS, VIEW, WEATHERS, DAYS_PER_SEASON } from './config.js';

/** Deterministic 32-bit RNG so a ?seed= link always builds the same farm. */
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length) % list.length];
}

export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length];
}

export function dayOfSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function fairInDays(day) {
  return DAYS_PER_SEASON - dayOfSeason(day) + 1;
}

export function rollWeather(rng, seasonId) {
  const roll = rng();
  if (seasonId === 'winter') return roll < 0.32 ? WEATHERS.rainy : roll < 0.62 ? WEATHERS.cloudy : WEATHERS.sunny;
  if (seasonId === 'autumn') return roll < 0.28 ? WEATHERS.rainy : roll < 0.55 ? WEATHERS.cloudy : WEATHERS.sunny;
  if (seasonId === 'summer') return roll < 0.12 ? WEATHERS.rainy : roll < 0.34 ? WEATHERS.cloudy : WEATHERS.sunny;
  return roll < 0.2 ? WEATHERS.rainy : roll < 0.48 ? WEATHERS.cloudy : WEATHERS.sunny;
}

function buildPlots() {
  const plots = [];
  for (let row = 0; row < FIELD.rows; row++) {
    for (let col = 0; col < FIELD.cols; col++) {
      plots.push({
        id: row * FIELD.cols + col,
        col,
        row,
        x: FIELD.x + col * FIELD.tile,
        y: FIELD.y + row * FIELD.tile,
        w: FIELD.tile,
        h: FIELD.tile,
        tilled: false,
        crop: null,
        growth: 0,
        watered: false,
        locked: row === FIELD.paddockRow,
        sparkle: 0,
      });
    }
  }
  return plots;
}

function buildTrees(rng) {
  const fixed = [
    { x: 268, y: 104, r: 42 },
    { x: 700, y: 92, r: 36 },
    { x: 884, y: 96, r: 32 },
    { x: 64, y: 330, r: 34 },
    { x: 62, y: 440, r: 26 },
    { x: 56, y: 566, r: 44 },
    { x: 128, y: 646, r: 34 },
    { x: 268, y: 662, r: 42 },
    { x: 372, y: 636, r: 30 },
    { x: 1150, y: 618, r: 30 },
  ];
  return fixed.map((t, i) => ({ ...t, sway: rng() * Math.PI * 2, kind: i % 3 }));
}

function buildFlowers(rng) {
  const flowers = [];
  const safe = (x, y) => {
    if (x > 120 && x < 600 && y > 226 && y < 546) return false;
    if (x > 12 && x < 220 && y > 62 && y < 214) return false;
    if (x > 930 && x < 1150 && y > 70 && y < 242) return false;
    if (x > 700 && x < 1060 && y > 450 && y < 620) return false;
    if (x > 590 && x < 680 && y > 190 && y < 580) return false;
    if (x > 1080 && y > 300 && y < 400) return false;
    if (y < 200) return false;
    return true;
  };
  let tries = 0;
  while (flowers.length < 38 && tries < 600) {
    tries++;
    const x = 20 + rng() * 1130;
    const y = 214 + rng() * 480;
    if (!safe(x, y)) continue;
    flowers.push({
      x,
      y,
      size: 3 + rng() * 2.4,
      color: pick(rng, [PALETTE.marigold, '#f0d9a8', '#d98b8b', '#f3efe0']),
      stem: 5 + rng() * 7,
    });
  }
  return flowers;
}

function fenceSolids() {
  const f = FIELD.fence;
  const t = 10;
  const gate = FIELD.gate;
  return [
    { x: f.x, y: f.y, w: f.w, h: t, kind: 'fence' },
    { x: f.x, y: f.y + f.h - t, w: f.w, h: t, kind: 'fence' },
    { x: f.x, y: f.y, w: t, h: f.h, kind: 'fence' },
    { x: f.x + f.w - t, y: f.y, w: t, h: gate.y - f.y, kind: 'fence' },
    { x: f.x + f.w - t, y: gate.y + gate.h, w: t, h: f.y + f.h - (gate.y + gate.h), kind: 'fence' },
  ];
}

export function createWorld(seed) {
  const rng = makeRng(seed * 7919 + 17);
  const trees = buildTrees(rng);
  const flowers = buildFlowers(rng);
  const solids = [
    { x: PLACES.house.x + 4, y: PLACES.house.y + 30, w: PLACES.house.w - 8, h: PLACES.house.h - 30, kind: 'house' },
    { x: PLACES.barn.x + 4, y: PLACES.barn.y + 34, w: PLACES.barn.w - 8, h: PLACES.barn.h - 34, kind: 'barn' },
    { x: PLACES.coop.x + 4, y: PLACES.coop.y + 22, w: PLACES.coop.w - 8, h: PLACES.coop.h - 22, kind: 'coop' },
    { x: PLACES.stall.x + 6, y: PLACES.stall.y + 26, w: PLACES.stall.w - 12, h: PLACES.stall.h - 26, kind: 'stall' },
    { x: PLACES.river.x, y: PLACES.river.y, w: PLACES.river.w, h: PLACES.river.h, kind: 'river' },
    { x: 104, y: 356, w: 26, h: 78, kind: 'scarecrow' },
    ...fenceSolids(),
    ...trees.map((t) => ({ x: t.x - t.r * 0.42, y: t.y - 6, w: t.r * 0.84, h: 18, kind: 'tree' })),
  ];
  const paths = [
    [
      { x: 118, y: 208 },
      { x: 118, y: 218 },
      { x: 632, y: 218 },
      { x: 640, y: 236 },
      { x: 640, y: 492 },
      { x: 656, y: 524 },
      { x: 720, y: 540 },
    ],
    [
      { x: 640, y: 300 },
      { x: 580, y: 300 },
      { x: 580, y: 484 },
      { x: 592, y: 492 },
      { x: 626, y: 492 },
    ],
    [
      { x: 884, y: 540 },
      { x: 962, y: 540 },
      { x: 1000, y: 524 },
      { x: 1010, y: 460 },
      { x: 1052, y: 420 },
      { x: 1098, y: 384 },
      { x: 1128, y: 364 },
    ],
    [
      { x: 984, y: 236 },
      { x: 984, y: 300 },
      { x: 940, y: 336 },
      { x: 900, y: 366 },
      { x: 860, y: 380 },
    ],
  ];
  const props = [
    { id: 'well', x: 692, y: 306, r: 24 },
    { id: 'cart', x: 1092, y: 296, w: 52, h: 34 },
    { id: 'woodpile', x: 224, y: 176, w: 42, h: 26 },
    { id: 'birdbath', x: 850, y: 402, r: 12 },
  ];
  solids.push(
    { x: 668, y: 300, w: 48, h: 34, kind: 'well' },
    { x: 1088, y: 300, w: 58, h: 30, kind: 'cart' },
    { x: 222, y: 172, w: 46, h: 30, kind: 'woodpile' },
  );
  const pebbles = [];
  for (let i = 0; i < 70; i++) {
    pebbles.push({ x: 40 + rng() * 1100, y: 230 + rng() * 430, r: 1 + rng() * 2 });
  }
  const tufts = [];
  for (let i = 0; i < 210; i++) {
    tufts.push({ x: 16 + rng() * 1150, y: 200 + rng() * 500, s: 0.7 + rng() * 0.8 });
  }
  return {
    seed,
    rng,
    plots: buildPlots(),
    trees,
    flowers,
    pebbles,
    tufts,
    solids,
    paths,
    props,
    paddockSign: { x: 596, y: 250 },
    scarecrow: { x: 104, y: 356 },
  };
}

/** The plot containing a world point, or null. */
export function plotAt(world, x, y, includeLocked = true) {
  for (const plot of world.plots) {
    if (!includeLocked && plot.locked) continue;
    if (x >= plot.x && x < plot.x + plot.w && y >= plot.y && y < plot.y + plot.h) return plot;
  }
  return null;
}

/** The plot a farmer standing at (x, y) faces: the tile in front, else the tile underfoot. */
export function plotInFront(world, x, y, facing) {
  const dx = facing === 'left' ? -FIELD.tile : facing === 'right' ? FIELD.tile : 0;
  const dy = facing === 'up' ? -FIELD.tile : facing === 'down' ? FIELD.tile : 0;
  return plotAt(world, x + dx, y + dy) ?? plotAt(world, x, y);
}

export function plotCenter(plot) {
  return { x: plot.x + plot.w / 2, y: plot.y + plot.h / 2 };
}

function circleHitsRect(cx, cy, r, rect) {
  const nx = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const ny = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - nx;
  const dy = cy - ny;
  return dx * dx + dy * dy < r * r;
}

/** True when a farmer of radius r at (x, y) would stand inside something solid. */
export function blocked(world, x, y, r = 11) {
  if (x < 18 || y < VIEW.hud + 12 || x > VIEW.width - 20 || y > VIEW.height - 12) return true;
  for (const rect of world.solids) {
    if (circleHitsRect(x, y, r, rect)) return true;
  }
  return false;
}

/** Try to move; slide along whichever axis stays clear. */
export function moveWithCollision(world, x, y, dx, dy, r = 11) {
  let nx = x;
  let ny = y;
  if (dx !== 0 && !blocked(world, x + dx, y, r)) nx = x + dx;
  if (dy !== 0 && !blocked(world, nx, y + dy, r)) ny = y + dy;
  return { x: nx, y: ny };
}

export function lockedPlotCount(world) {
  return world.plots.filter((p) => p.locked).length;
}

export function cropOf(plot) {
  return plot.crop ? CROPS[plot.crop] : null;
}
