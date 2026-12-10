// Willowmere Farm — deterministic staged states for the four screenshots.
// One job: put the game in a known, flattering moment so a ?shot= link renders the same frame.
// It only sets state the game already has; the game's own renderer draws it.

import { CROPS, MAX_ENERGY } from './config.js';
import { spawnParticles } from './entities.js';

function setPlot(world, col, row, cropId, stage, watered = false) {
  const plot = world.plots.find((p) => p.col === col && p.row === row);
  if (!plot) return;
  plot.locked = false;
  plot.tilled = true;
  plot.crop = cropId;
  plot.watered = watered;
  if (!cropId) {
    plot.growth = 0;
    return;
  }
  const crop = CROPS[cropId];
  if (stage >= 3) plot.growth = crop.nights;
  else if (stage === 2) plot.growth = Math.ceil(crop.nights / 2);
  else if (stage === 1) plot.growth = 1;
  else plot.growth = 0;
}

function stageField(world) {
  for (const plot of world.plots) {
    plot.tilled = false;
    plot.crop = null;
    plot.growth = 0;
    plot.watered = false;
    plot.locked = plot.row === 0;
  }
  const rows = [
    { crop: 'carrot', stages: [3, 2, 1, 0, 2, 3, 1, 2], wet: [0, 1, 2, 3] },
    { crop: 'wheat', stages: [2, 3, 3, 1, 0, 2, 3, 1], wet: [] },
    { crop: 'pumpkin', stages: [3, 0, 1, 2, 3, 2, 0, 1], wet: [4, 5, 6, 7] },
  ];
  rows.forEach((row, r) => {
    row.stages.forEach((stage, c) => {
      setPlot(world, c, r + 1, row.crop, stage, row.wet.includes(c));
    });
  });
  // The nearest row is a mixed row for colour: carrot, wheat, pumpkin side by side.
  const mixed = [
    ['carrot', 3],
    ['wheat', 3],
    ['pumpkin', 3],
    ['carrot', 2],
    ['wheat', 1],
    ['pumpkin', 2],
    [null, 0],
    ['carrot', 0],
  ];
  mixed.forEach(([crop, stage], c) => {
    setPlot(world, c, 4, crop, stage, c < 3);
  });
  // A couple of empty tilled plots so the hoe has somewhere to go.
  setPlot(world, 6, 4, null, 0, false);
  setPlot(world, 7, 4, null, 0, false);
}

function stageHens(state) {
  const spots = [
    { x: 938, y: 548, facing: 1 },
    { x: 1002, y: 566, facing: -1 },
    { x: 968, y: 588, facing: 1 },
  ];
  state.hens.forEach((hen, i) => {
    const spot = spots[i % spots.length];
    hen.x = spot.x;
    hen.y = spot.y;
    hen.tx = spot.x;
    hen.ty = spot.y;
    hen.facing = spot.facing;
    hen.peck = 0.2;
    hen.phase = i * 1.7;
    hen.cluckT = 99;
  });
}

function stageEggs(state) {
  state.eggs = [
    { x: 968, y: 602, bob: 0.4 },
    { x: 992, y: 610, bob: 1.7 },
    { x: 1016, y: 602, bob: 3.1 },
  ];
}

function baseState(state, world, { day, minutes, coins, energy }) {
  state.day = day;
  state.minutes = minutes;
  state.coins = coins;
  state.energy = energy;
  state.maxEnergy = MAX_ENERGY;
  state.weather = 'sunny';
  state.shopOpen = false;
  state.callouts = [];
  state.particles = [];
  state.hint = null;
  state.banner = null;
  state.fade = 0;
  state.mouse = { x: -200, y: -200 };
  state.hoverPlot = null;
  state.player.facing = 'down';
  state.player.swing = 0;
  state.player.pour = 0;
  state.player.action = null;
  state.player.holding = null;
  state.player.holdT = 0;
  state.player.walking = false;
  state.upgrades.paddock = false;
  state.upgrades.copperCan = false;
  state.eggs = [];
  stageField(world);
  stageHens(state);
}

export function applyScene(state, world, scene) {
  const player = state.player;
  if (scene === 'cover') {
    baseState(state, world, { day: 6, minutes: 9 * 60 + 20, coins: 412, energy: 78 });
    state.seeds = { carrot: 9, wheat: 6, pumpkin: 3 };
    state.basket = { carrot: 6, wheat: 4, pumpkin: 2, egg: 3 };
    state.selectedTool = 'hoe';
    state.selectedCrop = 'carrot';
    player.x = 438;
    player.y = 470;
    player.facing = 'right';
    player.action = 'hoe';
    player.swing = 0.62;
    player.walkPhase = 0.6;
    state.hoverPlot = world.plots.find((p) => p.col === 5 && p.row === 4)?.id ?? null;
    stageEggs(state);
    state.eggs.splice(1, 1);
    spawnParticles(state, 464, 506, 16, 'dirt');
    spawnParticles(state, 456, 514, 7, 'sparkle');
    return;
  }
  if (scene === 'watering') {
    baseState(state, world, { day: 6, minutes: 10 * 60 + 5, coins: 412, energy: 71 });
    state.seeds = { carrot: 9, wheat: 6, pumpkin: 3 };
    state.basket = { carrot: 6, wheat: 4, pumpkin: 2, egg: 3 };
    state.selectedTool = 'water';
    state.selectedCrop = 'carrot';
    setPlot(world, 4, 2, 'carrot', 3, true);
    setPlot(world, 3, 1, 'carrot', 2, true);
    setPlot(world, 4, 1, 'carrot', 2, true);
    setPlot(world, 5, 1, 'carrot', 3, true);
    player.x = 340;
    player.y = 392;
    player.facing = 'right';
    player.action = 'water';
    player.pour = 1;
    state.hoverPlot = world.plots.find((p) => p.col === 4 && p.row === 2)?.id ?? null;
    stageEggs(state);
    spawnParticles(state, 396, 404, 12, 'droplet');
    spawnParticles(state, 404, 412, 8, 'sparkle');
    return;
  }
  if (scene === 'harvest') {
    baseState(state, world, { day: 7, minutes: 8 * 60 + 40, coins: 412, energy: 74 });
    state.seeds = { carrot: 9, wheat: 6, pumpkin: 3 };
    state.basket = { carrot: 6, wheat: 4, pumpkin: 3, egg: 3 };
    state.selectedTool = 'harvest';
    state.selectedCrop = 'pumpkin';
    setPlot(world, 3, 3, null, 0, false);
    setPlot(world, 4, 4, 'wheat', 2, true);
    setPlot(world, 2, 3, 'pumpkin', 2, true);
    setPlot(world, 4, 3, 'pumpkin', 1, false);
    setPlot(world, 1, 3, 'carrot', 3, false);
    player.x = 334;
    player.y = 438;
    player.facing = 'down';
    player.action = 'harvest';
    player.holding = 'pumpkin';
    player.holdT = 6;
    state.hoverPlot = world.plots.find((p) => p.col === 3 && p.row === 3)?.id ?? null;
    stageEggs(state);
    state.callouts = [{ text: '+1 PUMPKIN', sub: 'straight into the basket', tone: 'cream', life: 2.4, maxLife: 2.6, y: 288 }];
    spawnParticles(state, 334, 420, 12, 'sparkle');
    return;
  }
  if (scene === 'market') {
    baseState(state, world, { day: 7, minutes: 12 * 60 + 10, coins: 412, energy: 82 });
    state.seeds = { carrot: 9, wheat: 6, pumpkin: 3 };
    state.basket = { carrot: 6, wheat: 4, pumpkin: 3, egg: 3 };
    state.selectedTool = 'seed';
    state.selectedCrop = 'wheat';
    state.upgrades.paddock = false;
    state.upgrades.copperCan = true;
    setPlot(world, 2, 2, 'wheat', 3, true);
    setPlot(world, 3, 2, 'wheat', 2, true);
    setPlot(world, 4, 2, 'carrot', 3, false);
    player.x = 636;
    player.y = 520;
    player.facing = 'left';
    stageEggs(state);
    state.shopOpen = true;
    state.mouse = { x: 700, y: 300 };
    state.callouts = [];
    return;
  }
  // No scene: a friendly farm already under way.
  state.seeds = { carrot: 8, wheat: 5, pumpkin: 3 };
  state.basket = { carrot: 2, wheat: 1, pumpkin: 0, egg: 1 };
  state.coins = 268;
  state.day = 3;
  state.minutes = 8 * 60 + 10;
  state.energy = 92;
  for (const plot of world.plots) {
    plot.tilled = false;
    plot.locked = plot.row === 0;
  }
  const starter = [
    [1, 1, 'carrot', 2],
    [2, 1, 'carrot', 1],
    [1, 2, 'wheat', 1],
    [2, 2, 'pumpkin', 0],
    [3, 1, 'carrot', 0],
    [3, 2, 'wheat', 0],
  ];
  for (const [c, r, crop, stage] of starter) setPlot(world, c, r, crop, stage, stage > 0);
  stageEggs(state);
  state.eggs = [];
  player.x = 640;
  player.y = 330;
  player.facing = 'down';
}
