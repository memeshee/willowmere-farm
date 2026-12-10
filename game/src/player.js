// Willowmere Farm — the farmer: walking, facing, tool swings and what each tool does to a plot.
// One job: the player's body and hands. Crops decide what the soil becomes; this decides who asks.

import { CROPS, TOOLS, TUNING } from './config.js';
import { canTill, canWater, canPlant, isMature, harvest, nightsLeft, plant, stageOf, till, water } from './crops.js';
import { moveWithCollision, plotAt, plotInFront } from './world.js';

export function createPlayer(x, y) {
  return {
    x,
    y,
    facing: 'down',
    walkPhase: 0,
    moving: false,
    swing: 0,
    action: null,
    pour: 0,
    holding: null,
    holdT: 0,
    radius: 11,
  };
}

export function toolById(id) {
  return TOOLS.find((t) => t.id === id) ?? TOOLS[0];
}

export function updatePlayer(state, world, dt, keys) {
  const player = state.player;
  player.swing = Math.max(0, player.swing - dt * 2.4);
  player.holdT = Math.max(0, player.holdT - dt);
  if (player.holdT <= 0) player.holding = null;
  player.pour = Math.max(0, player.pour - dt * 1.6);

  if (state.shopOpen || state.fade > 0 || state.paused) {
    player.moving = false;
    return;
  }
  let dx = 0;
  let dy = 0;
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
  if (keys.has('d') || keys.has('arrowright')) dx += 1;
  if (keys.has('w') || keys.has('arrowup')) dy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) dy += 1;
  if (dx !== 0 && dy !== 0) {
    dx *= 0.7071;
    dy *= 0.7071;
  }
  player.moving = dx !== 0 || dy !== 0;
  if (player.moving) {
    const step = TUNING.walkSpeed * dt;
    const moved = moveWithCollision(world, player.x, player.y, dx * step, dy * step, player.radius);
    player.x = moved.x;
    player.y = moved.y;
    player.walkPhase += dt * 9.5;
    if (Math.abs(dx) > Math.abs(dy)) player.facing = dx > 0 ? 'right' : 'left';
    else if (Math.abs(dy) > Math.abs(dx)) player.facing = dy > 0 ? 'down' : 'up';
  }
  const hovered = plotAt(world, state.mouse.x, state.mouse.y);
  state.hoverPlot = hovered && !hovered.locked ? hovered.id : null;
}

export function spendTime(state, minutes) {
  state.minutes = Math.min(23 * 60 + 59, state.minutes + minutes * TUNING.timePerActionScale);
}

export function spendEnergy(state, amount) {
  state.energy = Math.max(0, state.energy - amount * TUNING.energyPerActionScale);
}

/** The tile the selected tool would touch: under the mouse when it is over a plot, else in front. */
export function targetPlot(state, world) {
  const under = plotAt(world, state.mouse.x, state.mouse.y);
  if (under && !under.locked) return under;
  return plotInFront(world, state.player.x, state.player.y, state.player.facing);
}

/**
 * Use the selected tool on a plot (or on the plot the farmer faces).
 * Returns { kind, plot, crop, wet } where kind tells main.js what to sound and call out.
 */
export function useTool(state, world, plot) {
  const player = state.player;
  const tool = toolById(state.selectedTool);
  if (!plot) return { kind: 'nothing' };
  if (state.energy <= 0) return { kind: 'tired' };
  if (state.energy < tool.energy) return { kind: 'tired' };

  if (tool.id === 'hoe') {
    if (plot.locked) return { kind: 'locked', plot };
    if (!canTill(plot)) return { kind: 'already-tilled', plot };
    till(plot);
    spendEnergy(state, tool.energy);
    spendTime(state, tool.minutes);
    player.swing = 1;
    player.action = 'hoe';
    return { kind: 'tilled', plot };
  }

  if (tool.id === 'water') {
    if (!plot.tilled) return { kind: 'needs-tilling', plot };
    if (plot.watered) return { kind: 'already-watered', plot };
    const wet = water(plot, world, state.upgrades.copperCan);
    spendEnergy(state, tool.energy);
    spendTime(state, tool.minutes);
    player.pour = 1;
    player.action = 'water';
    return { kind: 'watered', plot, wet };
  }

  if (tool.id === 'seed') {
    if (!plot.tilled) return { kind: 'needs-tilling', plot };
    if (plot.crop) return { kind: 'occupied', plot };
    const cropId = state.selectedCrop;
    if (state.seeds[cropId] <= 0) return { kind: 'no-seeds', crop: cropId, plot };
    if (!canPlant(plot, state.seeds[cropId])) return { kind: 'no-seeds', crop: cropId, plot };
    plant(plot, cropId, state.seeds);
    spendEnergy(state, tool.energy);
    spendTime(state, tool.minutes);
    player.action = 'seed';
    player.swing = 0.7;
    return { kind: 'planted', plot, crop: cropId };
  }

  if (tool.id === 'harvest') {
    if (!plot.crop) return { kind: 'nothing-to-harvest', plot };
    if (!isMature(plot)) return { kind: 'not-ready', plot, nights: nightsLeft(plot), crop: plot.crop };
    const cropId = harvest(plot, state.basket);
    spendEnergy(state, tool.energy);
    spendTime(state, tool.minutes);
    player.action = 'harvest';
    player.holding = cropId;
    player.holdT = 1.4;
    return { kind: 'harvested', plot, crop: cropId };
  }
  return { kind: 'nothing' };
}

export function farmStatus(state) {
  const crop = CROPS[state.selectedCrop];
  return `${crop.name} seeds: ${state.seeds[state.selectedCrop]}`;
}
