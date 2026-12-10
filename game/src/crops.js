// Willowmere Farm — the crops: tilling, planting, watering, stage growth, harvest and the night.
// One job: what happens to a plot. It never moves the farmer and never draws.

import { CROPS, FIELD, MAX_ENERGY } from './config.js';

/** The visual stage of a plot's crop: 0 seed mound, 1 sprout, 2 growing, 3 mature. */
export function stageOf(plot) {
  if (!plot.crop) return 0;
  const crop = CROPS[plot.crop];
  if (plot.growth >= crop.nights) return 3;
  if (plot.growth >= Math.ceil(crop.nights / 2)) return 2;
  if (plot.growth >= 1) return 1;
  return 0;
}

export function isMature(plot) {
  return Boolean(plot.crop) && plot.growth >= CROPS[plot.crop].nights;
}

export function nightsLeft(plot) {
  if (!plot.crop) return 0;
  return Math.max(0, CROPS[plot.crop].nights - plot.growth);
}

export function canTill(plot) {
  return Boolean(plot) && !plot.locked && !plot.tilled;
}

export function canWater(plot) {
  return Boolean(plot) && plot.tilled && !plot.watered;
}

export function canPlant(plot, seeds) {
  return Boolean(plot) && plot.tilled && !plot.crop && seeds > 0;
}

export function till(plot) {
  if (!plot || plot.locked || plot.tilled) return false;
  plot.tilled = true;
  plot.crop = null;
  plot.growth = 0;
  plot.watered = false;
  return true;
}

/** Water one plot, and with the copper can the tilled plots either side of it in its row. */
export function water(plot, world, copperCan) {
  if (!plot || !plot.tilled) return [];
  const wet = [];
  if (!plot.watered) {
    plot.watered = true;
    plot.sparkle = 0.9;
    wet.push(plot);
  }
  if (copperCan) {
    for (const delta of [-1, 1]) {
      const neighbour = world.plots.find((p) => p.row === plot.row && p.col === plot.col + delta);
      if (neighbour && neighbour.tilled && !neighbour.watered) {
        neighbour.watered = true;
        neighbour.sparkle = 0.9;
        wet.push(neighbour);
      }
    }
  }
  return wet;
}

export function plant(plot, cropId, seeds) {
  if (!plot || !plot.tilled || plot.crop || !CROPS[cropId]) return false;
  if (seeds[cropId] <= 0) return false;
  plot.crop = cropId;
  plot.growth = 0;
  plot.watered = false;
  seeds[cropId] -= 1;
  return true;
}

/** Pick a mature crop: returns the crop id, adds it to the basket, leaves tilled soil. */
export function harvest(plot, basket) {
  if (!isMature(plot)) return null;
  const cropId = plot.crop;
  basket[cropId] = (basket[cropId] ?? 0) + 1;
  plot.crop = null;
  plot.growth = 0;
  plot.watered = false;
  return cropId;
}

/**
 * The night: every watered crop grows one night, soil dries, and the new day's rain
 * (rolled by the caller) waters every tilled plot. Returns how many plots grew.
 */
export function advanceNight(world) {
  let grown = 0;
  for (const plot of world.plots) {
    if (plot.locked) continue;
    if (plot.crop && plot.watered) {
      const crop = CROPS[plot.crop];
      plot.growth = Math.min(crop.nights, plot.growth + 1);
      grown++;
    }
    plot.watered = false;
    plot.sparkle = 0;
  }
  return grown;
}

/** A rainy dawn waters the whole field, ready for the next night. */
export function rainAll(world) {
  let wet = 0;
  for (const plot of world.plots) {
    if (plot.locked || !plot.tilled) continue;
    if (!plot.watered) {
      plot.watered = true;
      plot.sparkle = 0.5;
      wet++;
    }
  }
  return wet;
}

export function clearPaddock(world) {
  let cleared = 0;
  for (const plot of world.plots) {
    if (!plot.locked) continue;
    plot.locked = false;
    plot.tilled = true;
    plot.watered = false;
    plot.crop = null;
    plot.growth = 0;
    cleared++;
  }
  return cleared;
}

export function fieldSummary(world) {
  let tilled = 0;
  let planted = 0;
  let ready = 0;
  let thirsty = 0;
  for (const plot of world.plots) {
    if (plot.locked) continue;
    if (plot.tilled) tilled++;
    if (plot.crop) {
      planted++;
      if (isMature(plot)) ready++;
      else if (!plot.watered) thirsty++;
    }
  }
  return { tilled, planted, ready, thirsty };
}

export function energyLeft(state) {
  return Math.max(0, Math.round(state.energy));
}

export function restoreEnergy(state) {
  state.energy = MAX_ENERGY;
}

export const FIELD_COLS = FIELD.cols;
