// Willowmere Farm — the HUD, the basket, the seed pouch, the tool bar and the market panel.
// One job: every flat panel and every word on screen, plus the rectangles the mouse clicks in.

import { CROPS, CROP_ORDER, PALETTE, SHOP_PRODUCE, TOOLS, TOOL_ORDER, UPGRADES, VIEW } from './config.js';
import { dayOfSeason, fairInDays, seasonOf } from './world.js';
import { stageOf } from './crops.js';
import { fillRound, roundRect, ellipse, text, TAU } from './render.js';

export const TOOL_RECTS = TOOL_ORDER.map((id, i) => ({ id, x: 26 + i * 62, y: 642, w: 54, h: 54 }));
export const STALL_RECT = { x: 712, y: 472, w: 178, h: 140 };
export const BED_RECT = { x: 24 + 132, y: 72 + 68, w: 36, h: 26 };

const FONT_SMALL = '600 11px Verdana, sans-serif';
const FONT_BODY = '600 13px Verdana, sans-serif';
const FONT_HEAD = '700 17px Georgia, serif';
const FONT_TITLE = '700 22px Georgia, serif';

function clockText(minutes) {
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function coinIcon(ctx, x, y, r) {
  ellipse(ctx, x, y, r, r, '#b98a2f');
  ellipse(ctx, x, y - 0.5, r - 1.4, r - 1.4, PALETTE.marigold);
  ellipse(ctx, x - r * 0.25, y - r * 0.3, r * 0.35, r * 0.25, '#f6d68a');
  text(ctx, 'c', x, y + 0.5, `700 ${Math.round(r * 1.15)}px Georgia, serif`, '#8a5f1f', 'center', 'middle');
}

function leafIcon(ctx, x, y, s = 1, color = PALETTE.leaf) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 7);
  ctx.quadraticCurveTo(-9, 2, -7, -6);
  ctx.quadraticCurveTo(0, -9, 8, -4);
  ctx.quadraticCurveTo(9, 4, 0, 7);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(246,236,214,0.8)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-4, 4);
  ctx.quadraticCurveTo(0, 0, 5, -3);
  ctx.stroke();
  ctx.restore();
}

function carrotIcon(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = CROPS.carrot.body;
  ctx.beginPath();
  ctx.moveTo(-5, -2);
  ctx.quadraticCurveTo(5, -2, 4, 3);
  ctx.quadraticCurveTo(1, 12, 0, 14);
  ctx.quadraticCurveTo(-2, 8, -5, 1);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, -3, -5, 2, 4, CROPS.carrot.leaf);
  ellipse(ctx, 0, -7, 2, 5, CROPS.carrot.leafLight);
  ellipse(ctx, 3, -5, 2, 4, CROPS.carrot.leaf);
  ctx.restore();
}

function wheatIcon(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = CROPS.wheat.body;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.lineTo(0, -6);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const yy = -8 + i * 4;
    ctx.fillStyle = i % 2 ? '#e6c25c' : CROPS.wheat.body;
    ellipse(ctx, -4, yy, 3, 4.6, i % 2 ? '#e6c25c' : CROPS.wheat.body);
    ellipse(ctx, 4, yy + 2, 3, 4.6, i % 2 ? CROPS.wheat.body : '#e6c25c');
  }
  ctx.restore();
}

function pumpkinIcon(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ellipse(ctx, 0, 2, 11.5, 9.5, '#8f4a1e');
  ellipse(ctx, 0, 1, 11, 8.6, CROPS.pumpkin.bodyDark);
  ellipse(ctx, 0, 0, 10, 8, CROPS.pumpkin.body);
  ctx.strokeStyle = CROPS.pumpkin.bodyDark;
  ctx.lineWidth = 1.2;
  for (const rx of [-4, 3, 8]) {
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.abs(rx) + 3, 7.6, 0, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
  }
  ellipse(ctx, -3.4, -3, 3.4, 2.2, 'rgba(255,214,160,0.6)');
  fillRound(ctx, -2, -9, 4, 5, 2, '#5f7f42');
  ctx.restore();
}

function eggIcon(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha = 0.25;
  ellipse(ctx, 0, 9, 7, 2.4, '#3d2f26');
  ctx.globalAlpha = 1;
  ellipse(ctx, 0, 1, 7, 9, '#d9c49a');
  ellipse(ctx, 0, 1, 6, 8, PALETTE.egg);
  ellipse(ctx, -2, -1, 2.6, 3.6, '#fffaea');
  ctx.restore();
}

function toolIcon(ctx, id, x, y, selected) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'hoe') {
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-9, 15);
    ctx.lineTo(8, -14);
    ctx.stroke();
    ctx.fillStyle = '#9aa3a0';
    ctx.beginPath();
    ctx.moveTo(2, -18);
    ctx.lineTo(16, -12);
    ctx.lineTo(10, -4);
    ctx.lineTo(0, -8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7d8683';
    ctx.beginPath();
    ctx.moveTo(2, -18);
    ctx.lineTo(16, -12);
    ctx.lineTo(13, -8);
    ctx.lineTo(1, -13);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'water') {
    fillRound(ctx, -14, -2, 22, 17, 5, '#5d9596');
    fillRound(ctx, -14, -2, 22, 6, 4, '#8fc3d4');
    ctx.strokeStyle = '#4d7f80';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(7, 2);
    ctx.lineTo(19, -8);
    ctx.stroke();
    ctx.fillStyle = '#4d7f80';
    ctx.beginPath();
    ctx.moveTo(17, -12);
    ctx.lineTo(24, -7);
    ctx.lineTo(17, -3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4d7f80';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(-8, -2, 8, Math.PI, 0);
    ctx.stroke();
  } else if (id === 'seed') {
    fillRound(ctx, -11, -4, 22, 21, 6, '#b08a5e');
    fillRound(ctx, -9, -6, 18, 7, 3, '#c9a678');
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-8, -4);
    ctx.quadraticCurveTo(0, -11, 8, -4);
    ctx.stroke();
    ellipse(ctx, 9, 14, 2, 3, PALETTE.wheat);
    ellipse(ctx, 13, 10, 2, 3, PALETTE.wheat);
    ellipse(ctx, -13, 12, 2, 3, PALETTE.wheat);
  } else {
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(0, 4, 10, Math.PI, 0);
    ctx.stroke();
    fillRound(ctx, -12, 2, 24, 11, 4, '#c9a678');
    ctx.fillStyle = CROPS.carrot.body;
    ellipse(ctx, -4, 0, 4, 4, CROPS.carrot.body);
    ctx.fillStyle = CROPS.pumpkin.body;
    ellipse(ctx, 5, 0, 4.4, 4, CROPS.pumpkin.body);
  }
  ctx.restore();
  if (selected) {
    ctx.strokeStyle = PALETTE.marigold;
    ctx.lineWidth = 3;
    roundRect(ctx, x - 24, y - 24, 48, 48, 8);
    ctx.stroke();
  }
}

function basketIcon(ctx, id, x, y) {
  if (id === 'carrot') carrotIcon(ctx, x, y, 1.05);
  else if (id === 'wheat') wheatIcon(ctx, x, y, 1.05);
  else if (id === 'pumpkin') pumpkinIcon(ctx, x, y, 1.05);
  else eggIcon(ctx, x, y, 1.05);
}

export function drawHUD(ctx, state) {
  const season = seasonOf(state.day);
  // Top bar.
  ctx.fillStyle = 'rgba(246,236,214,0.97)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.hud);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(0, VIEW.hud - 3, VIEW.width, 3);
  ctx.fillStyle = 'rgba(192,107,79,0.5)';
  ctx.fillRect(0, VIEW.hud - 1, VIEW.width, 1);

  // Crest: a little shield with a wheat sheaf.
  ctx.save();
  ctx.translate(30, 8);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.moveTo(17, 0);
  ctx.lineTo(34, 6);
  ctx.lineTo(32, 28);
  ctx.quadraticCurveTo(17, 42, 2, 28);
  ctx.lineTo(0, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.marigold;
  ctx.beginPath();
  ctx.moveTo(17, 3);
  ctx.lineTo(31, 8);
  ctx.lineTo(29, 26);
  ctx.quadraticCurveTo(17, 37, 5, 26);
  ctx.lineTo(3, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(17, 30);
    ctx.quadraticCurveTo(11 + i * 6, 22, 10 + i * 7, 11);
    ctx.stroke();
  }
  ctx.restore();
  text(ctx, 'WILLOWMERE FARM', 74, 26, '700 17px Georgia, serif', PALETTE.ink);
  ctx.globalAlpha = 0.85;
  text(ctx, 'a riverside farm', 75, 43, FONT_SMALL, PALETTE.inkSoft);
  ctx.globalAlpha = 1;

  // Day badge and clock.
  const dw = 196;
  const dx = VIEW.width / 2 - dw / 2 - 46;
  fillRound(ctx, dx, 8, dw, 34, 8, PALETTE.panel);
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 2;
  roundRect(ctx, dx, 8, dw, 34, 8);
  ctx.stroke();
  fillRound(ctx, dx + 6, 12, 54, 26, 6, PALETTE.marigold);
  text(ctx, 'DAY', dx + 33, 30, '700 12px Verdana, sans-serif', '#6b4413', 'center', 'middle');
  text(ctx, `${dayOfSeason(state.day)} · ${season.name}`, dx + 70, 26, '700 19px Georgia, serif', PALETTE.ink);
  const fair = fairInDays(state.day);
  text(ctx, `${season.short} Fair in ${fair} day${fair === 1 ? '' : 's'}`, dx + 70, 39, '600 9px Verdana, sans-serif', PALETTE.inkSoft);

  fillRound(ctx, dx + dw + 10, 8, 84, 34, 8, PALETTE.panel);
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 2;
  roundRect(ctx, dx + dw + 10, 8, 84, 34, 8);
  ctx.stroke();
  text(ctx, clockText(state.minutes), dx + dw + 52, 26, '700 20px Georgia, serif', PALETTE.ink, 'center', 'middle');

  // Weather word under the clock.
  const weatherLabel = state.weather === 'sunny' ? 'Sunny' : state.weather === 'cloudy' ? 'Cloudy' : 'Rainy';
  text(ctx, weatherLabel, dx + dw + 52, 52, '600 9px Verdana, sans-serif', PALETTE.inkSoft, 'center');

  // Tomorrow's weather: a reason to water tonight or wait for rain.
  const forecast = state.nextWeather ?? 'sunny';
  fillRound(ctx, 800, 9, 192, 38, 8, PALETTE.panel);
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 2;
  roundRect(ctx, 800, 9, 192, 38, 8);
  ctx.stroke();
  drawWeatherIcon(ctx, 818, 28, forecast);
  ctx.globalAlpha = 0.8;
  text(ctx, 'TOMORROW', 838, 22, '700 8px Verdana, sans-serif', PALETTE.inkSoft);
  ctx.globalAlpha = 1;
  const forecastText = forecast === 'rainy' ? 'Rain waters all' : forecast === 'cloudy' ? 'Cloudy, soft light' : 'Sunny and warm';
  text(ctx, forecastText, 838, 37, '600 11px Verdana, sans-serif', PALETTE.ink);

  // Coins and energy.
  fillRound(ctx, 1004, 9, 112, 32, 8, PALETTE.panel);
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 2;
  roundRect(ctx, 1004, 9, 112, 32, 8);
  ctx.stroke();
  coinIcon(ctx, 1022, 25, 10);
  text(ctx, `${state.coins} c`, 1040, 27, '700 20px Georgia, serif', PALETTE.ink, 'left', 'middle');

  leafIcon(ctx, 1140, 23, 1.05);
  ctx.fillStyle = 'rgba(61,47,38,0.14)';
  fillRound(ctx, 1154, 18, 96, 13, 6, 'rgba(61,47,38,0.14)');
  const ratio = Math.max(0, Math.min(1, state.energy / 100));
  const barColor = ratio > 0.5 ? PALETTE.leaf : ratio > 0.22 ? PALETTE.marigold : '#c06b4f';
  fillRound(ctx, 1154, 18, Math.max(4, 96 * ratio), 13, 6, barColor);
  ctx.strokeStyle = 'rgba(61,47,38,0.35)';
  ctx.lineWidth = 1;
  roundRect(ctx, 1154, 18, 96, 13, 6);
  ctx.stroke();
  text(ctx, `${Math.round(state.energy)}`, 1258, 25, '700 12px Verdana, sans-serif', PALETTE.ink, 'right', 'middle');
  text(ctx, 'ENERGY', 1154, 45, '600 8px Verdana, sans-serif', PALETTE.inkSoft);

  // Tool bar.
  fillRound(ctx, 16, 630, 262, 74, 12, 'rgba(246,236,214,0.96)');
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 2;
  roundRect(ctx, 16, 630, 262, 74, 12);
  ctx.stroke();
  for (const rect of TOOL_RECTS) {
    const selected = state.selectedTool === rect.id;
    fillRound(ctx, rect.x, rect.y, rect.w, rect.h, 9, selected ? '#f3dfb6' : PALETTE.panelShade);
    ctx.strokeStyle = selected ? PALETTE.marigold : 'rgba(138,103,70,0.45)';
    ctx.lineWidth = selected ? 2.6 : 1.4;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 9);
    ctx.stroke();
    toolIcon(ctx, rect.id, rect.x + rect.w / 2, rect.y + rect.h / 2, false);
    text(ctx, TOOLS.find((t) => t.id === rect.id).key, rect.x + 7, rect.y + 14, '700 10px Verdana, sans-serif', PALETTE.inkSoft);
  }
  // Seed pouch strip: selected crop and counts.
  const crop = CROPS[state.selectedCrop];
  fillRound(ctx, 16, 588, 262, 36, 10, 'rgba(246,236,214,0.96)');
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 2;
  roundRect(ctx, 16, 588, 262, 36, 10);
  ctx.stroke();
  carrotIcon(ctx, 36, 606, 0.95);
  text(ctx, `${crop.name.toUpperCase()}`, 54, 602, '700 11px Verdana, sans-serif', PALETTE.ink);
  text(ctx, `×${state.seeds[state.selectedCrop]} in pouch`, 54, 616, FONT_SMALL, PALETTE.inkSoft);
  ctx.globalAlpha = 0.75;
  text(ctx, 'Q / E', 268, 607, '700 9px Verdana, sans-serif', PALETTE.inkSoft, 'right');
  ctx.globalAlpha = 1;

  // Basket panel.
  fillRound(ctx, 944, 624, 320, 80, 12, 'rgba(246,236,214,0.97)');
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 2;
  roundRect(ctx, 944, 624, 320, 80, 12);
  ctx.stroke();
  text(ctx, 'BASKET', 960, 642, '700 10px Verdana, sans-serif', PALETTE.inkSoft);
  const cells = [
    { id: 'carrot', n: state.basket.carrot ?? 0 },
    { id: 'wheat', n: state.basket.wheat ?? 0 },
    { id: 'pumpkin', n: state.basket.pumpkin ?? 0 },
    { id: 'egg', n: state.basket.egg ?? 0 },
  ];
  cells.forEach((cell, i) => {
    const cx = 980 + i * 74;
    fillRound(ctx, cx - 32, 648, 64, 48, 8, 'rgba(214,193,157,0.85)');
    ctx.strokeStyle = 'rgba(138,103,70,0.35)';
    ctx.lineWidth = 1;
    roundRect(ctx, cx - 32, 648, 64, 48, 8);
    ctx.stroke();
    basketIcon(ctx, cell.id, cx - 12, 664);
    text(ctx, `×${cell.n}`, cx + 14, 670, '700 15px Verdana, sans-serif', PALETTE.ink, 'center', 'middle');
  });

  // Bottom hint.
  ctx.globalAlpha = 0.95;
  fillRound(ctx, 288, 688, 646, 28, 8, 'rgba(246,236,214,0.94)');
  text(
    ctx,
    'WASD move · click or Space to use the tool · 1-4 tools · Q/E seed · N sleep · M market',
    VIEW.width / 2 - 71,
    703,
    '600 12px Verdana, sans-serif',
    PALETTE.ink,
    'center',
    'middle',
  );
  ctx.globalAlpha = 1;

  if (state.hint && state.hint.life > 0) {
    const a = Math.min(1, state.hint.life);
    ctx.globalAlpha = a;
    fillRound(ctx, VIEW.width / 2 - 250, 566, 500, 32, 9, 'rgba(61,47,38,0.82)');
    text(ctx, state.hint.text, VIEW.width / 2, 583, '600 12px Verdana, sans-serif', PALETTE.cream, 'center', 'middle');
    ctx.globalAlpha = 1;
  }

  drawPlotTip(ctx, state);
}

/** A weather pictogram for the forecast pill: sun, cloud or rain. */
function drawWeatherIcon(ctx, x, y, kind) {
  if (kind === 'sunny') {
    ctx.strokeStyle = PALETTE.marigold;
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7);
      ctx.lineTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10);
      ctx.stroke();
    }
    ellipse(ctx, x, y, 5, 5, PALETTE.marigold);
    ellipse(ctx, x - 1.4, y - 1.4, 2, 2, '#f6d68a');
    return;
  }
  ellipse(ctx, x - 3, y - 2, 7, 5, '#d9ded2');
  ellipse(ctx, x + 4, y - 1, 5.5, 4.4, '#eef1e4');
  ellipse(ctx, x + 1, y + 2, 8, 4, '#eef1e4');
  if (kind === 'rainy') {
    ctx.strokeStyle = PALETTE.water;
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x - 4 + i * 4, y + 8);
      ctx.lineTo(x - 5.5 + i * 4, y + 12);
      ctx.stroke();
    }
  }
}

/** A small card under the cursor naming the plot's crop and what it needs next. */
function drawPlotTip(ctx, state) {
  if (state.shopOpen || state.hoverPlot === null || state.hoverPlot === undefined) return;
  if (state.mouse.x < 0 || state.mouse.y < 0) return;
  const plot = state.world.plots[state.hoverPlot];
  if (!plot) return;
  let title = 'Grass';
  let line = 'Hoe it (1)';
  if (plot.tilled && !plot.crop) {
    title = 'Tilled soil';
    line = 'Plant a seed (3)';
  } else if (plot.crop) {
    const crop = CROPS[plot.crop];
    title = crop.name;
    const stage = stageOf(plot);
    line = stage === 3 ? 'Ripe — harvest (4)' : stage === 2 ? 'Growing — keep it watered' : stage === 1 ? 'Sprout — water tonight' : 'Seed mound — water tonight';
  }
  const w = 178;
  const h = 42;
  let x = state.mouse.x + 18;
  let y = state.mouse.y + 18;
  if (x + w > VIEW.width - 8) x = state.mouse.x - w - 12;
  if (y + h > VIEW.height - 8) y = state.mouse.y - h - 12;
  fillRound(ctx, x, y, w, h, 7, 'rgba(246,236,214,0.97)');
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 1.6;
  roundRect(ctx, x, y, w, h, 7);
  ctx.stroke();
  text(ctx, title, x + 10, y + 17, '700 12px Georgia, serif', PALETTE.ink);
  text(ctx, line, x + 10, y + 32, '600 9px Verdana, sans-serif', PALETTE.inkSoft);
}

// ---- Market panel ----

const SHOP = { x: 250, y: 108, w: 780, h: 504 };

function shopButton(ctx, state, btn, label, enabled = true) {
  const hover = state.mouse.x >= btn.x && state.mouse.x <= btn.x + btn.w && state.mouse.y >= btn.y && state.mouse.y <= btn.y + btn.h;
  const base = enabled ? (hover ? '#e8c47f' : PALETTE.marigold) : '#d8c9a8';
  fillRound(ctx, btn.x, btn.y, btn.w, btn.h, 6, base);
  ctx.strokeStyle = enabled ? '#a9752a' : 'rgba(138,103,70,0.4)';
  ctx.lineWidth = 1.6;
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 6);
  ctx.stroke();
  text(ctx, label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 0.5, '700 11px Verdana, sans-serif', enabled ? '#5c3a0e' : '#8a7a5e', 'center', 'middle');
}

export function shopLayout(state) {
  const buttons = [];
  const leftX = SHOP.x + 28;
  const seedY = SHOP.y + 92;
  CROP_ORDER.forEach((id, i) => {
    buttons.push({ id: `buy:${id}`, kind: 'buy', crop: id, x: leftX + 250, y: seedY + i * 50 + 6, w: 68, h: 30, label: 'BUY 1' });
  });
  const rightX = SHOP.x + 402;
  SHOP_PRODUCE.forEach((item, i) => {
    buttons.push({ id: `sell:${item.id}`, kind: 'sell', crop: item.id, x: rightX + 292, y: seedY + i * 50 + 6, w: 68, h: 30, label: 'SELL 1' });
  });
  buttons.push({ id: 'upgrade:paddock', kind: 'upgrade', upgrade: 'paddock', x: leftX + 168, y: SHOP.y + 404, w: 96, h: 30, label: `BUY · ${UPGRADES.paddock.price} c` });
  buttons.push({ id: 'upgrade:copperCan', kind: 'upgrade', upgrade: 'copperCan', x: rightX + 168, y: SHOP.y + 404, w: 96, h: 30, label: `BUY · ${UPGRADES.copperCan.price} c` });
  buttons.push({ id: 'close', kind: 'close', x: SHOP.x + SHOP.w - 44, y: SHOP.y + 14, w: 28, h: 28, label: '×' });
  return { panel: SHOP, buttons };
}

export function drawShop(ctx, state) {
  const layout = shopLayout(state);
  const p = layout.panel;
  ctx.fillStyle = 'rgba(43,33,24,0.42)';
  ctx.fillRect(0, VIEW.hud, VIEW.width, VIEW.height - VIEW.hud);

  // Parchment panel with a wood frame.
  fillRound(ctx, p.x - 6, p.y - 6, p.w + 12, p.h + 12, 14, PALETTE.woodDark);
  fillRound(ctx, p.x, p.y, p.w, p.h, 10, PALETTE.panel);
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 2;
  roundRect(ctx, p.x + 6, p.y + 6, p.w - 12, p.h - 12, 8);
  ctx.stroke();

  text(ctx, 'WILLOWMERE MARKET', p.x + p.w / 2, p.y + 40, '700 26px Georgia, serif', PALETTE.ink, 'center');
  text(ctx, 'Seeds for the field, a fair price for the basket', p.x + p.w / 2, p.y + 60, FONT_SMALL, PALETTE.inkSoft, 'center');
  ctx.strokeStyle = 'rgba(138,103,70,0.4)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(p.x + 28, p.y + 74);
  ctx.lineTo(p.x + p.w - 28, p.y + 74);
  ctx.stroke();

  // Purse in the panel corner.
  fillRound(ctx, p.x + p.w - 156, p.y + 14, 96, 28, 7, PALETTE.panelShade);
  coinIcon(ctx, p.x + p.w - 140, p.y + 28, 8);
  text(ctx, `${state.coins} c`, p.x + p.w - 72, p.y + 29, '700 14px Georgia, serif', PALETTE.ink, 'center', 'middle');

  const leftX = p.x + 28;
  const rightX = p.x + 402;
  const seedY = p.y + 92;
  text(ctx, 'SEEDS', leftX, p.y + 92, FONT_HEAD, PALETTE.ink);
  ctx.globalAlpha = 0.7;
  text(ctx, 'price · in pouch', leftX + 250, p.y + 92, '600 9px Verdana, sans-serif', PALETTE.inkSoft, 'right');
  ctx.globalAlpha = 1;
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const rowY = seedY + i * 50 + 8;
    fillRound(ctx, leftX, rowY - 8, 320, 42, 7, i % 2 === 0 ? 'rgba(233,217,184,0.65)' : 'rgba(246,236,214,0.4)');
    carrotIcon(ctx, leftX + 20, rowY + 12, 1);
    text(ctx, crop.name, leftX + 40, rowY + 6, FONT_BODY, PALETTE.ink);
    text(ctx, `${crop.nights} nights to ripen`, leftX + 40, rowY + 22, '600 9px Verdana, sans-serif', PALETTE.inkSoft);
    text(ctx, `${crop.seedPrice} c`, leftX + 214, rowY + 15, '700 13px Georgia, serif', PALETTE.ink, 'right');
    text(ctx, `×${state.seeds[id]}`, leftX + 240, rowY + 15, '600 11px Verdana, sans-serif', PALETTE.inkSoft, 'center');
  });
  text(ctx, 'PRODUCE', rightX, p.y + 92, FONT_HEAD, PALETTE.ink);
  ctx.globalAlpha = 0.7;
  text(ctx, 'basket · price', rightX + 292, p.y + 92, '600 9px Verdana, sans-serif', PALETTE.inkSoft, 'right');
  ctx.globalAlpha = 1;
  SHOP_PRODUCE.forEach((item, i) => {
    const rowY = seedY + i * 50 + 8;
    fillRound(ctx, rightX, rowY - 8, 366, 42, 7, i % 2 === 0 ? 'rgba(233,217,184,0.65)' : 'rgba(246,236,214,0.4)');
    basketIcon(ctx, item.id, rightX + 20, rowY + 12);
    text(ctx, item.name, rightX + 40, rowY + 6, FONT_BODY, PALETTE.ink);
    text(ctx, `in basket ×${state.basket[item.id] ?? 0}`, rightX + 40, rowY + 22, '600 9px Verdana, sans-serif', PALETTE.inkSoft);
    text(ctx, `${item.price} c`, rightX + 256, rowY + 15, '700 13px Georgia, serif', PALETTE.ink, 'right');
  });

  // Upgrades.
  text(ctx, 'FARM UPGRADES', leftX, p.y + 352, FONT_HEAD, PALETTE.ink);
  const cards = [
    { id: 'paddock', x: leftX, title: UPGRADES.paddock.name, blurb: UPGRADES.paddock.blurb, owned: state.upgrades.paddock },
    { id: 'copperCan', x: rightX, title: UPGRADES.copperCan.name, blurb: UPGRADES.copperCan.blurb, owned: state.upgrades.copperCan },
  ];
  for (const card of cards) {
    fillRound(ctx, card.x, p.y + 360, 320, 84, 8, 'rgba(233,217,184,0.55)');
    ctx.strokeStyle = 'rgba(138,103,70,0.4)';
    ctx.lineWidth = 1.2;
    roundRect(ctx, card.x, p.y + 360, 320, 84, 8);
    ctx.stroke();
    text(ctx, card.title, card.x + 14, p.y + 382, '700 12px Verdana, sans-serif', PALETTE.ink);
    text(ctx, card.blurb, card.x + 14, p.y + 398, '600 9px Verdana, sans-serif', PALETTE.inkSoft);
    if (card.owned) {
      text(ctx, 'OWNED', card.x + 300, p.y + 382, '700 10px Verdana, sans-serif', PALETTE.leaf, 'right');
    }
  }
  for (const btn of layout.buttons) {
    let enabled = true;
    if (btn.kind === 'upgrade') enabled = !state.upgrades[btn.upgrade] && state.coins >= UPGRADES[btn.upgrade].price;
    if (btn.kind === 'buy') enabled = state.coins >= CROPS[btn.crop].seedPrice;
    if (btn.kind === 'sell') enabled = (state.basket[btn.crop] ?? 0) > 0;
    const label = btn.kind === 'upgrade' && state.upgrades[btn.upgrade] ? 'OWNED' : btn.label;
    shopButton(ctx, state, btn, label, btn.kind === 'close' ? true : enabled);
  }
  ctx.globalAlpha = 0.7;
  text(ctx, 'Esc closes the market', p.x + p.w / 2, p.y + p.h - 18, '600 10px Verdana, sans-serif', PALETTE.inkSoft, 'center');
  ctx.globalAlpha = 1;
  state.ui.shopPanel = p;
  state.ui.shopButtons = layout.buttons;
}

/** Which shop button the point is over, if any. */
export function shopHit(state, x, y) {
  for (const btn of state.ui.shopButtons ?? []) {
    if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) return btn;
  }
  return null;
}

export function toolHit(x, y) {
  for (const rect of TOOL_RECTS) {
    if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) return rect.id;
  }
  return null;
}

export function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function drawToasts(ctx, state) {
  // Reserved for a second line of feedback; callouts already carry the big text.
  if (!state.toast || state.toast.life <= 0) return;
  const t = state.toast;
  ctx.globalAlpha = Math.min(1, t.life);
  fillRound(ctx, VIEW.width / 2 - 130, 524, 260, 26, 8, 'rgba(246,236,214,0.95)');
  text(ctx, t.text, VIEW.width / 2, 537, '600 11px Verdana, sans-serif', PALETTE.inkSoft, 'center', 'middle');
  ctx.globalAlpha = 1;
}

export { coinIcon, leafIcon, carrotIcon, wheatIcon, pumpkinIcon, eggIcon, clockText };
