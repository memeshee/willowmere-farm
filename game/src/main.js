// Willowmere Farm — bootstrap, the fixed-timestep loop, input, the day cycle and the scene switch.
// One job: wire the modules together and own the state. Everything it draws comes from render.js and ui.js.

import { CROP_ORDER, CROPS, FIELD, MAX_ENERGY, PALETTE, SHOP_PRODUCE, UPGRADES, VIEW } from './config.js';
import { addCallout, collectEgg, createHens, eggAt, layEggs, spawnParticles, spawnToolParticles, updateEntities } from './entities.js';
import { clearPaddock, rainAll, advanceNight, restoreEnergy, stageOf } from './crops.js';
import { createPlayer, spendTime, targetPlot, toolById, updatePlayer, useTool } from './player.js';
import { createWorld, dayOfSeason, fairInDays, makeRng, plotAt, rollWeather, seasonOf } from './world.js';
import { applyScene } from './scenes.js';
import { drawBanner, drawCallouts, drawFade, drawWorld } from './render.js';
import { BED_RECT, STALL_RECT, drawHUD, drawShop, drawToasts, inRect, shopHit, toolHit } from './ui.js';
import { isMuted, setMuted, sfx, unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Math.max(1, Math.floor(Number(params.get('seed') ?? '1')) || 1);
const shot = params.get('shot');
const shotMode = Boolean(shot);

const world = createWorld(seed);
const state = {
  seed,
  rng: makeRng(seed * 104729 + 11),
  world,
  time: 2.5,
  day: 3,
  minutes: 8 * 60 + 10,
  coins: 268,
  energy: MAX_ENERGY,
  maxEnergy: MAX_ENERGY,
  weather: 'sunny',
  nextWeather: 'cloudy',
  weatherRng: makeRng(seed * 977 + 13),
  seeds: { carrot: 8, wheat: 5, pumpkin: 3 },
  basket: { carrot: 0, wheat: 0, pumpkin: 0, egg: 0 },
  selectedTool: 'hoe',
  selectedCrop: 'carrot',
  upgrades: { paddock: false, copperCan: false },
  player: createPlayer(640, 330),
  hens: createHens(makeRng(seed * 31 + 7)),
  eggs: [],
  particles: [],
  callouts: [],
  toast: null,
  hint: null,
  banner: null,
  shopOpen: false,
  mouse: { x: -200, y: -200 },
  hoverPlot: null,
  keys: new Set(),
  fade: 0,
  fadeColor: '#2b2118',
  sleeping: false,
  sleepDir: 0,
  shake: 0,
  paused: false,
  ui: {},
  stats: { harvested: 0, sold: 0, spent: 0 },
};

applyScene(state, world, shot);
// A small handle for the browser playtest: the live state, never used by the game itself.
window.__willowmere = state;
state.nextWeather = rollWeather(state.weatherRng, seasonOf(state.day).id).id;

function setHint(text, life = 4) {
  state.hint = { text, life };
}

function pointer(event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * VIEW.width;
  const y = ((event.clientY - rect.top) / rect.height) * VIEW.height;
  return { x, y };
}

function beginSleep() {
  if (state.sleeping || state.shopOpen) return;
  state.sleeping = true;
  state.sleepDir = 1;
  state.fade = 0.001;
  state.fadeColor = '#2b2118';
  sfx('sleep');
}

function startNewDay() {
  const grown = advanceNight(world);
  const previousSeason = seasonOf(state.day);
  state.day += 1;
  const season = seasonOf(state.day);
  state.weather = state.nextWeather;
  state.nextWeather = rollWeather(state.weatherRng, season.id).id;
  const eggs = layEggs(state);
  restoreEnergy(state);
  state.minutes = 6 * 60;
  if (state.weather === 'rainy') rainAll(world);
  state.shake = 0;
  if (dayOfSeason(state.day) === 1) {
    state.banner = {
      title: `${previousSeason.short.toUpperCase()} FAIR`,
      sub: `The season turns — ${season.short} begins at Willowmere`,
      life: 4.2,
      maxLife: 4.2,
    };
    sfx('day');
  } else if (dayOfSeason(state.day) === 28) {
    setHint('The fair is tomorrow — sleep to close the season', 5);
  }
  const ready = world.plots.filter((p) => p.crop && stageOf(p) === 3).length;
  setHint(`${grown} crop${grown === 1 ? '' : 's'} grew · ${eggs} egg${eggs === 1 ? '' : 's'} at the coop · ${ready} ready`, 5);
}

function advanceFade(dt) {
  if (!state.sleeping) return;
  if (state.sleepDir > 0) {
    state.fade = Math.min(1, state.fade + dt * 1.9);
    if (state.fade >= 1) {
      startNewDay();
      state.sleepDir = -1;
    }
  } else if (state.sleepDir < 0) {
    state.fade = Math.max(0, state.fade - dt * 1.4);
    if (state.fade <= 0) {
      state.sleeping = false;
      state.sleepDir = 0;
    }
  }
}

function onToolResult(result) {
  if (!result || result.kind === 'nothing') return;
  const cropName = result.crop ? CROPS[result.crop].name : '';
  switch (result.kind) {
    case 'tilled':
      sfx('hoe');
      state.shake = 0.5;
      spawnToolParticles(state, result, result.plot);
      break;
    case 'watered':
      sfx('water');
      spawnToolParticles(state, result, result.plot);
      break;
    case 'planted':
      sfx('plant');
      spawnToolParticles(state, result, result.plot);
      addCallout(state, `PLANTED ${cropName.toUpperCase()}`, 'water it before you sleep');
      break;
    case 'harvested':
      sfx('harvest');
      spawnToolParticles(state, result, result.plot);
      addCallout(state, `+1 ${cropName.toUpperCase()}`, 'into the basket');
      state.stats.harvested += 1;
      break;
    case 'tired':
      sfx('error');
      setHint('Too tired to work — press N to sleep', 4);
      break;
    case 'needs-tilling':
      sfx('error');
      setHint('This plot is still grass — till it with the hoe (1)', 3.5);
      break;
    case 'already-tilled':
      setHint('Already tilled — plant a seed here (3)', 3);
      break;
    case 'already-watered':
      setHint('This soil is already dark and wet', 3);
      break;
    case 'occupied':
      setHint('Something is already growing here', 3);
      break;
    case 'no-seeds':
      sfx('error');
      setHint(`No ${cropName.toLowerCase()} seeds left — buy more at the market (M)`, 4);
      break;
    case 'not-ready':
      sfx('error');
      setHint(`Not ready — ${result.nights} more night${result.nights === 1 ? '' : 's'} of watering`, 3.5);
      break;
    case 'nothing-to-harvest':
      setHint('Nothing to harvest on this plot', 3);
      break;
    case 'locked':
      setHint('The north paddock is overgrown — clear it at the market (M)', 4);
      break;
    default:
      break;
  }
}

function useOnPlot(plot) {
  if (!plot) return;
  const player = state.player;
  const dx = plot.x + plot.w / 2 - player.x;
  const dy = plot.y + plot.h / 2 - player.y;
  if (Math.abs(dx) > Math.abs(dy)) player.facing = dx > 0 ? 'right' : 'left';
  else player.facing = dy > 0 ? 'down' : 'up';
  const result = useTool(state, world, plot);
  onToolResult(result);
}

function openShop() {
  state.shopOpen = true;
  state.mouse = { x: VIEW.width / 2, y: VIEW.height / 2 };
  sfx('coin');
}

function closeShop() {
  state.shopOpen = false;
}

function doShopButton(btn) {
  if (!btn) return;
  if (btn.kind === 'close') {
    closeShop();
    return;
  }
  if (btn.kind === 'buy') {
    const crop = CROPS[btn.crop];
    if (state.coins < crop.seedPrice) {
      sfx('error');
      setHint(`Not enough coins for ${crop.name.toLowerCase()} seed`, 3);
      return;
    }
    state.coins -= crop.seedPrice;
    state.seeds[btn.crop] += 1;
    state.stats.spent += crop.seedPrice;
    sfx('coin');
    state.toast = { text: `Bought 1 ${crop.name} seed`, life: 2 };
    spawnParticles(state, btn.x, btn.y, 5, 'coin');
    return;
  }
  if (btn.kind === 'sell') {
    const item = SHOP_PRODUCE.find((p) => p.id === btn.crop);
    if (!item || (state.basket[btn.crop] ?? 0) <= 0) {
      sfx('error');
      return;
    }
    state.basket[btn.crop] -= 1;
    state.coins += item.price;
    state.stats.sold += item.price;
    sfx('coin');
    state.toast = { text: `Sold 1 ${item.name} for ${item.price} c`, life: 2 };
    spawnParticles(state, btn.x, btn.y, 7, 'coin');
    return;
  }
  if (btn.kind === 'upgrade') {
    const upgrade = UPGRADES[btn.upgrade];
    if (state.upgrades[btn.upgrade]) return;
    if (state.coins < upgrade.price) {
      sfx('error');
      setHint(`Need ${upgrade.price - state.coins} more coins for ${upgrade.name.toLowerCase()}`, 3.5);
      return;
    }
    state.coins -= upgrade.price;
    state.upgrades[btn.upgrade] = true;
    state.stats.spent += upgrade.price;
    if (btn.upgrade === 'paddock') {
      const cleared = clearPaddock(world);
      addCallout(state, `NORTH PADDOCK CLEARED`, `${cleared} new plots tilled and ready`);
    } else {
      addCallout(state, 'COPPER WATERING CAN', 'each pour waters three plots');
    }
    sfx('day');
    return;
  }
}

function handleClick(event) {
  unlockAudio();
  if (shotMode) return;
  const pos = pointer(event);
  state.mouse = pos;
  if (state.sleeping) return;
  if (state.shopOpen) {
    const btn = shopHit(state, pos.x, pos.y);
    doShopButton(btn);
    return;
  }
  if (inRect(pos.x, pos.y, BED_RECT)) {
    beginSleep();
    return;
  }
  const egg = eggAt(state, pos.x, pos.y);
  if (egg) {
    if (collectEgg(state, egg)) {
      sfx('harvest');
      addCallout(state, '+1 EGG', 'still warm from the coop');
    }
    return;
  }
  if (inRect(pos.x, pos.y, STALL_RECT)) {
    openShop();
    return;
  }
  const tool = toolHit(pos.x, pos.y);
  if (tool) {
    state.selectedTool = tool;
    sfx('plant');
    return;
  }
  const plot = plotAt(world, pos.x, pos.y);
  if (plot && !plot.locked) useOnPlot(plot);
}

function handleKey(event, down) {
  const key = event.key.toLowerCase();
  if (down) unlockAudio();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  if (!down) {
    state.keys.delete(key);
    return;
  }
  state.keys.add(key);
  if (event.repeat) return;
  if (shotMode) return;
  if (key === 'escape') {
    if (state.shopOpen) closeShop();
    return;
  }
  if (state.shopOpen) {
    if (key === 'm') closeShop();
    return;
  }
  if (state.sleeping) return;
  if (key === '1') state.selectedTool = 'hoe';
  else if (key === '2') state.selectedTool = 'water';
  else if (key === '3') state.selectedTool = 'seed';
  else if (key === '4') state.selectedTool = 'harvest';
  else if (key === 'q') cycleCrop(-1);
  else if (key === 'e') cycleCrop(1);
  else if (key === 'n') beginSleep();
  else if (key === 'm') openShop();
  else if (key === ' ') useOnPlot(targetPlot(state, world));
  else if (key === 'p') setMuted(!isMuted());
}

function cycleCrop(dir) {
  const index = CROP_ORDER.indexOf(state.selectedCrop);
  state.selectedCrop = CROP_ORDER[(index + dir + CROP_ORDER.length) % CROP_ORDER.length];
  const crop = CROPS[state.selectedCrop];
  setHint(`${crop.name} selected · ${state.seeds[state.selectedCrop]} seeds in the pouch`, 2.5);
}

function step(dt) {
  state.time += dt;
  if (state.hint) {
    state.hint.life -= dt;
    if (state.hint.life <= 0) state.hint = null;
  }
  if (state.toast) {
    state.toast.life -= dt;
    if (state.toast.life <= 0) state.toast = null;
  }
  if (state.banner) {
    state.banner.life -= dt;
    if (state.banner.life <= 0) state.banner = null;
  }
  updatePlayer(state, world, dt, state.keys);
  updateEntities(state, dt);
  advanceFade(dt);
}

function render() {
  ctx.save();
  if (state.shake > 0) {
    const amount = state.shake * 3;
    ctx.translate((state.rng() - 0.5) * amount, (state.rng() - 0.5) * amount);
  }
  drawWorld(ctx, state, world, state.time);
  ctx.restore();
  drawHUD(ctx, state);
  if (state.shopOpen) drawShop(ctx, state);
  drawBanner(ctx, state);
  drawCallouts(ctx, state);
  drawToasts(ctx, state);
  drawFade(ctx, state);
}

if (shotMode) {
  // A staged frame: the world is fixed and the renderer repeats it, so a screenshot is deterministic.
  state.time = 3.2;
  const drawShot = () => {
    render();
    requestAnimationFrame(drawShot);
  };
  requestAnimationFrame(drawShot);
} else {
  let last = performance.now();
  let acc = 0;
  const frame = (now) => {
    const dt = Math.min(0.12, (now - last) / 1000);
    last = now;
    acc += dt;
    let guard = 0;
    while (acc >= 1 / 60 && guard < 8) {
      step(1 / 60);
      acc -= 1 / 60;
      guard++;
    }
    render();
    requestAnimationFrame(frame);
  };
  setHint('Welcome to Willowmere — hoe a plot (1), plant a seed (3), water it (2), then sleep (N)', 7);
  requestAnimationFrame(frame);
}

canvas.addEventListener('mousedown', handleClick);
canvas.addEventListener('mousemove', (event) => {
  state.mouse = pointer(event);
});
canvas.addEventListener('wheel', (event) => {
  if (state.shopOpen || shotMode) return;
  event.preventDefault();
  cycleCrop(event.deltaY > 0 ? 1 : -1);
}, { passive: false });
window.addEventListener('keydown', (event) => handleKey(event, true));
window.addEventListener('keyup', (event) => handleKey(event, false));
window.addEventListener('blur', () => state.keys.clear());
