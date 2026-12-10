// Willowmere Farm — everything you see of the farm: sky, river, field, crops, buildings, farmer.
// One job: paint the world from the state. All shapes are drawn here, no images and no fonts loaded.

import { CROPS, FIELD, PALETTE, PLACES, SEASONS, VIEW } from './config.js';
import { stageOf } from './crops.js';
import { seasonOf } from './world.js';

const TAU = Math.PI * 2;

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function fillRound(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  roundRect(ctx, x, y, w, h, r);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
}

function text(ctx, value, x, y, font, color, align = 'left', baseline = 'alphabetic') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(value, x, y);
}

function weatherTint(state) {
  const minute = state.minutes;
  if (minute < 7 * 60) return 'rgba(214,166,120,0.16)';
  if (minute < 10 * 60) return 'rgba(255,214,150,0.10)';
  if (minute < 16 * 60) return 'rgba(255,240,200,0.03)';
  if (minute < 18.5 * 60) return 'rgba(238,166,86,0.12)';
  if (minute < 20.5 * 60) return 'rgba(198,122,72,0.20)';
  return 'rgba(74,84,120,0.22)';
}

export function drawSky(ctx, state, world, t) {
  const season = seasonOf(state.day);
  const grad = ctx.createLinearGradient(0, VIEW.hud, 0, 250);
  grad.addColorStop(0, season.skyTop);
  grad.addColorStop(1, season.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.hud, VIEW.width, 220);

  // Sun with a soft halo, low in the east in the morning, high at noon.
  const dayProgress = Math.max(0, Math.min(1, (state.minutes - 6 * 60) / (13 * 60)));
  const sunX = 210 + dayProgress * 300;
  const sunY = 190 - Math.sin(dayProgress * Math.PI) * 96;
  ctx.globalAlpha = 0.22;
  ellipse(ctx, sunX, sunY, 54, 54, '#f7d98a');
  ctx.globalAlpha = 0.5;
  ellipse(ctx, sunX, sunY, 34, 34, '#f7dfa0');
  ctx.globalAlpha = 1;
  ellipse(ctx, sunX, sunY, 22, 22, '#f8e6b4');

  // Slow clouds.
  const clouds = [
    { x: 470, y: 104, s: 1.1, v: 5 },
    { x: 860, y: 86, s: 0.8, v: 3.4 },
    { x: 640, y: 150, s: 0.6, v: 4.2 },
    { x: 1080, y: 128, s: 0.9, v: 2.6 },
  ];
  for (const cl of clouds) {
    const cx = ((cl.x + t * cl.v) % 1440) - 80;
    ctx.globalAlpha = 0.62;
    ellipse(ctx, cx, cl.y, 46 * cl.s, 15 * cl.s, '#fbf3e0');
    ellipse(ctx, cx - 30 * cl.s, cl.y + 4, 30 * cl.s, 11 * cl.s, '#fbf3e0');
    ellipse(ctx, cx + 32 * cl.s, cl.y + 5, 26 * cl.s, 10 * cl.s, '#f6ecd6');
    ctx.globalAlpha = 1;
  }

  // Far hills and the windmill on the ridge.
  ctx.fillStyle = '#b9cfa6';
  ctx.beginPath();
  ctx.moveTo(-20, 236);
  ctx.quadraticCurveTo(180, 168, 420, 218);
  ctx.quadraticCurveTo(620, 252, 840, 206);
  ctx.quadraticCurveTo(1030, 166, 1300, 224);
  ctx.lineTo(1300, 260);
  ctx.lineTo(-20, 260);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a9c49a';
  ctx.beginPath();
  ctx.moveTo(-20, 250);
  ctx.quadraticCurveTo(240, 206, 520, 240);
  ctx.quadraticCurveTo(760, 266, 980, 232);
  ctx.quadraticCurveTo(1140, 208, 1300, 246);
  ctx.lineTo(1300, 280);
  ctx.lineTo(-20, 280);
  ctx.closePath();
  ctx.fill();

  drawWindmill(ctx, 792, 214, t, season);

  // River glimpsed at the far bank.
  ctx.fillStyle = PALETTE.river;
  ctx.fillRect(1160, 200, 120, 80);
}

function drawWindmill(ctx, x, baseY, t, season) {
  ctx.save();
  ctx.globalAlpha = 0.62;
  ctx.fillStyle = '#efe3c6';
  ctx.beginPath();
  ctx.moveTo(x - 15, baseY);
  ctx.lineTo(x - 9, baseY - 54);
  ctx.lineTo(x + 9, baseY - 54);
  ctx.lineTo(x + 15, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c06b4f';
  ctx.beginPath();
  ctx.moveTo(x - 12, baseY - 54);
  ctx.lineTo(x, baseY - 66);
  ctx.lineTo(x + 12, baseY - 54);
  ctx.closePath();
  ctx.fill();
  const angle = t * 0.35;
  ctx.strokeStyle = '#efe3c6';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const a = angle + (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(x, baseY - 56);
    ctx.lineTo(x + Math.cos(a) * 34, baseY - 56 + Math.sin(a) * 34);
    ctx.stroke();
    ctx.fillStyle = '#f6ecd6';
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * 26, baseY - 56 + Math.sin(a) * 26, 8, 3.4, a, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

export function drawGround(ctx, state, world) {
  const season = seasonOf(state.day);
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 196, VIEW.width, VIEW.height - 196);

  // Broad soft patches so the meadow is not one flat green.
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < world.tufts.length; i += 7) {
    const tuft = world.tufts[i];
    ellipse(ctx, tuft.x, tuft.y + 4, 46 + (i % 5) * 9, 18 + (i % 3) * 4, i % 2 === 0 ? season.grassDark : PALETTE.grassLight);
  }
  ctx.globalAlpha = 1;

  drawRiver(ctx, state, world);

  for (const path of world.paths) {
    ctx.strokeStyle = PALETTE.sandDark;
    ctx.lineWidth = 44;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    path.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
    ctx.strokeStyle = PALETTE.sand;
    ctx.lineWidth = 34;
    ctx.beginPath();
    path.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
  }
  ctx.globalAlpha = 0.4;
  for (const pebble of world.pebbles) {
    ellipse(ctx, pebble.x, pebble.y, pebble.r + 1, pebble.r, '#b39a74');
  }
  ctx.globalAlpha = 1;

  // Grass tufts, drawn in short strokes.
  ctx.strokeStyle = season.grassDark;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.globalAlpha = 0.55;
  for (const tuft of world.tufts) {
    const s = tuft.s;
    ctx.beginPath();
    ctx.moveTo(tuft.x - 3 * s, tuft.y);
    ctx.quadraticCurveTo(tuft.x - 4 * s, tuft.y - 6 * s, tuft.x - 1 * s, tuft.y - 8 * s);
    ctx.moveTo(tuft.x, tuft.y);
    ctx.quadraticCurveTo(tuft.x, tuft.y - 7 * s, tuft.x + 2 * s, tuft.y - 10 * s);
    ctx.moveTo(tuft.x + 3 * s, tuft.y);
    ctx.quadraticCurveTo(tuft.x + 5 * s, tuft.y - 5 * s, tuft.x + 4 * s, tuft.y - 8 * s);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawRiver(ctx, state, world) {
  const river = PLACES.river;
  const grad = ctx.createLinearGradient(river.x, 0, VIEW.width, 0);
  grad.addColorStop(0, PALETTE.riverLight);
  grad.addColorStop(0.25, PALETTE.river);
  grad.addColorStop(1, PALETTE.riverDeep);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(river.x + 6, river.y);
  for (let y = river.y; y <= VIEW.height; y += 40) {
    ctx.lineTo(river.x + 6 + Math.sin(y * 0.05) * 3, y);
  }
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.lineTo(VIEW.width, river.y);
  ctx.closePath();
  ctx.fill();

  // Bank stones and grass lip.
  ctx.fillStyle = '#b6a07b';
  ctx.beginPath();
  ctx.moveTo(river.x - 6, 196);
  for (let y = 196; y <= VIEW.height; y += 36) {
    ctx.lineTo(river.x - 6 + Math.sin(y * 0.08) * 4, y);
  }
  ctx.lineTo(river.x + 6, VIEW.height);
  ctx.lineTo(river.x + 6, 196);
  ctx.closePath();
  ctx.fill();

  // Slow current lines.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const y = 226 + i * 54;
    const off = Math.sin(state.time * 0.7 + i) * 6;
    ctx.beginPath();
    ctx.moveTo(river.x + 20 + off, y);
    ctx.quadraticCurveTo(river.x + 50 + off, y - 4, river.x + 82 + off, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 5; i++) {
    ellipse(ctx, river.x + 30 + i * 14, 300 + i * 62, 10, 4, '#a5cfc7');
  }
  ctx.globalAlpha = 1;

  // Dock reaching over the water.
  const dock = PLACES.dock;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(dock.x + 8, dock.y + dock.h - 6, 7, 22);
  ctx.fillRect(dock.x + dock.w - 12, dock.y + dock.h - 6, 7, 22);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.wood : '#97744f';
    fillRound(ctx, dock.x - 4, dock.y + i * 8, dock.w + 34, 8, 2, i % 2 === 0 ? PALETTE.wood : '#97744f');
  }
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(dock.x + 30, dock.y + i * 8);
    ctx.lineTo(dock.x + 30, dock.y + i * 8 + 8);
    ctx.stroke();
  }
  ellipse(ctx, dock.x + 74, dock.y + 26, 18, 4, 'rgba(255,255,255,0.4)');
  ellipse(ctx, dock.x + 80, dock.y + 36, 12, 3, 'rgba(255,255,255,0.3)');

  // A couple of lily pads near the top.
  ellipse(ctx, river.x + 26, 236, 12, 6, '#7fa85f');
  ellipse(ctx, river.x + 56, 262, 9, 5, '#6f9a58');
  ellipse(ctx, river.x + 26, 236, 2.4, 2.4, '#f0d9a8');
}

export function drawField(ctx, state, world) {
  const f = FIELD.fence;
  // A worn earth apron under the fence.
  ctx.globalAlpha = 0.25;
  fillRound(ctx, f.x - 8, f.y - 8, f.w + 16, f.h + 16, 18, '#6d5433');
  ctx.globalAlpha = 1;

  for (const plot of world.plots) {
    if (plot.locked) {
      // The overgrown north paddock: tall weeds and a leaning sign.
      ctx.fillStyle = '#7f9a5f';
      roundRect(ctx, plot.x + 1, plot.y + 1, plot.w - 2, plot.h - 2, 5);
      ctx.fill();
      ctx.strokeStyle = '#6a854e';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 7; i++) {
        const gx = plot.x + 7 + ((i * 13 + plot.id * 7) % (plot.w - 14));
        const gy = plot.y + 10 + ((i * 9 + plot.id * 3) % (plot.h - 16));
        ctx.beginPath();
        ctx.moveTo(gx, gy + 8);
        ctx.quadraticCurveTo(gx - 3, gy, gx - 1, gy - 5);
        ctx.moveTo(gx, gy + 8);
        ctx.quadraticCurveTo(gx + 4, gy + 1, gx + 2, gy - 4);
        ctx.stroke();
      }
      continue;
    }
    drawSoil(ctx, plot, state);
  }

  for (const plot of world.plots) {
    if (plot.locked || !plot.crop) continue;
    drawCrop(ctx, plot, state);
  }

  if (state.hoverPlot !== null && state.hoverPlot !== undefined) {
    const plot = world.plots[state.hoverPlot];
    if (plot && !plot.locked) {
      ctx.strokeStyle = 'rgba(255,250,224,0.9)';
      ctx.lineWidth = 2.4;
      roundRect(ctx, plot.x + 1.5, plot.y + 1.5, plot.w - 3, plot.h - 3, 5);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(61,47,38,0.35)';
      ctx.lineWidth = 1;
      roundRect(ctx, plot.x + 4, plot.y + 4, plot.w - 8, plot.h - 8, 4);
      ctx.stroke();
    }
  }

  drawFence(ctx, f);
  drawPaddockSign(ctx, world);
}

function drawSoil(ctx, plot, state) {
  if (!plot.tilled) {
    // Grass plot the hoe can break: a faint square of longer grass.
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#87a76b';
    roundRect(ctx, plot.x + 2, plot.y + 2, plot.w - 4, plot.h - 4, 4);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(94,120,70,0.5)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      const gx = plot.x + 10 + i * 10;
      ctx.beginPath();
      ctx.moveTo(gx, plot.y + plot.h - 12);
      ctx.quadraticCurveTo(gx + 2, plot.y + plot.h - 22, gx - 1, plot.y + plot.h - 26);
      ctx.stroke();
    }
    return;
  }
  const wet = plot.watered;
  ctx.fillStyle = wet ? PALETTE.soilWet : PALETTE.soil;
  roundRect(ctx, plot.x + 1, plot.y + 1, plot.w - 2, plot.h - 2, 5);
  ctx.fill();
  // Furrows run with the rows: dark lines with a lit lower edge.
  for (let i = 0; i < 4; i++) {
    const y = plot.y + 10 + i * 11;
    ctx.strokeStyle = wet ? '#3f2a19' : PALETTE.furrow;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(plot.x + 6, y);
    ctx.quadraticCurveTo(plot.x + plot.w / 2, y + 1.6, plot.x + plot.w - 6, y);
    ctx.stroke();
    ctx.strokeStyle = wet ? 'rgba(120,150,140,0.20)' : 'rgba(200,164,120,0.30)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(plot.x + 6, y + 2.4);
    ctx.quadraticCurveTo(plot.x + plot.w / 2, y + 4, plot.x + plot.w - 6, y + 2.4);
    ctx.stroke();
  }
  if (wet) {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 3; i++) {
      const gx = plot.x + 12 + ((i * 17 + plot.id * 5) % (plot.w - 24));
      const gy = plot.y + 14 + ((i * 13) % (plot.h - 26));
      ellipse(ctx, gx, gy, 2.6, 1.6, '#bfe0e4');
    }
    ctx.globalAlpha = 1;
  } else if (plot.crop) {
    // Dry soil under a thirsty crop reads pale at the edges.
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = '#c8a478';
    ctx.lineWidth = 1.4;
    roundRect(ctx, plot.x + 5, plot.y + 5, plot.w - 10, plot.h - 10, 4);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function drawCrop(ctx, plot, state) {
  const stage = stageOf(plot);
  const cx = plot.x + plot.w / 2;
  const cy = plot.y + plot.h / 2;
  const sway = Math.sin(state.time * 1.4 + plot.id * 0.7) * 1.1;
  ctx.save();
  ctx.translate(cx, cy + 8);
  if (plot.crop === 'carrot') drawCarrot(ctx, stage, sway);
  else if (plot.crop === 'wheat') drawWheat(ctx, stage, sway);
  else drawPumpkin(ctx, stage, sway);
  if (stage === 3) drawReadyMark(ctx, plot.crop, state.time, plot.id);
  ctx.restore();
}

/** A small marigold sparkle over a ripe crop, so a full field reads at a glance. */
function drawReadyMark(ctx, cropId, t, id) {
  const bob = Math.sin(t * 2.4 + id) * 2;
  const y = (cropId === 'wheat' ? -42 : cropId === 'pumpkin' ? -24 : -30) + bob;
  ctx.save();
  ctx.translate(0, y);
  ctx.fillStyle = 'rgba(255,248,224,0.9)';
  ctx.beginPath();
  ctx.moveTo(0, -7);
  ctx.lineTo(2.6, -2.2);
  ctx.lineTo(7.6, 0);
  ctx.lineTo(2.6, 2.2);
  ctx.lineTo(0, 7);
  ctx.lineTo(-2.6, 2.2);
  ctx.lineTo(-7.6, 0);
  ctx.lineTo(-2.6, -2.2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.marigold;
  ctx.beginPath();
  ctx.moveTo(0, -3.4);
  ctx.lineTo(1.5, -1.2);
  ctx.lineTo(4, 0);
  ctx.lineTo(1.5, 1.2);
  ctx.lineTo(0, 3.4);
  ctx.lineTo(-1.5, 1.2);
  ctx.lineTo(-4, 0);
  ctx.lineTo(-1.5, -1.2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMound(ctx, color = '#5f4229') {
  ellipse(ctx, 0, 4, 12, 5, color);
  ellipse(ctx, -1, 2.6, 9, 3.4, '#6d4c2f');
  ellipse(ctx, 2, 1.4, 2.2, 1.3, '#e6c25c');
}

function drawCarrot(ctx, stage, sway) {
  if (stage === 0) {
    drawMound(ctx);
    ctx.strokeStyle = '#a8c47a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-2, 2);
    ctx.quadraticCurveTo(-4, -3, -6, -6);
    ctx.moveTo(2, 2);
    ctx.quadraticCurveTo(4, -4, 6, -7);
    ctx.stroke();
    ellipse(ctx, -6, -7, 2.2, 1.6, '#a8c47a');
    ellipse(ctx, 6, -8, 2.2, 1.6, '#a8c47a');
    return;
  }
  const leaves = stage === 1 ? 3 : stage === 2 ? 5 : 7;
  for (let i = 0; i < leaves; i++) {
    const a = -Math.PI / 2 + (i - (leaves - 1) / 2) * 0.34;
    const len = (stage === 1 ? 10 : stage === 2 ? 15 : 19) + (i % 2) * 2;
    ctx.save();
    ctx.rotate(a * 0.5 + sway * 0.02);
    ctx.strokeStyle = i % 2 === 0 ? CROPS.carrot.leaf : CROPS.carrot.leafLight;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(-3, -len * 0.6, sway, -len);
    ctx.stroke();
    ctx.fillStyle = i % 2 === 0 ? CROPS.carrot.leaf : CROPS.carrot.leafLight;
    ctx.beginPath();
    ctx.ellipse(sway + 1, -len, 2.8, 5, 0.4, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  if (stage === 3) {
    ellipse(ctx, 0, 5, 10, 7, '#a95f22');
    ctx.fillStyle = CROPS.carrot.body;
    ctx.beginPath();
    ctx.ellipse(0, 2.5, 9.5, 7.5, 0, 0, TAU);
    ctx.fill();
    ellipse(ctx, -3, 1, 4, 2.8, '#f0a557');
    ctx.strokeStyle = CROPS.carrot.bodyDark;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-3, 9);
    ctx.lineTo(0, 12);
    ctx.lineTo(3, 9);
    ctx.stroke();
  }
}

function drawWheat(ctx, stage, sway) {
  if (stage === 0) {
    drawMound(ctx, '#5f4229');
    ctx.strokeStyle = '#8fb36a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-3, 2);
    ctx.quadraticCurveTo(-4, -4, -2, -7);
    ctx.moveTo(3, 2);
    ctx.quadraticCurveTo(4, -5, 3, -9);
    ctx.stroke();
    return;
  }
  const stalks = stage === 1 ? 4 : stage === 2 ? 6 : 7;
  for (let i = 0; i < stalks; i++) {
    const x = (i - (stalks - 1) / 2) * 3.2;
    const h = (stage === 1 ? 12 : stage === 2 ? 20 : 30) + (i % 3) * 2;
    const gold = stage === 3;
    ctx.strokeStyle = gold ? (i % 2 ? CROPS.wheat.body : CROPS.wheat.bodyDark) : stage === 2 ? '#a8bf6a' : CROPS.wheat.leaf;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, 4);
    ctx.quadraticCurveTo(x + sway * 0.4, -h * 0.5, x + sway + (i % 2 ? 1 : -1), -h);
    ctx.stroke();
    if (gold) {
      ctx.fillStyle = i % 2 ? '#e6c25c' : CROPS.wheat.body;
      ctx.beginPath();
      ctx.ellipse(x + sway, -h - 4, 3.4, 7, 0.12, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#b8952f';
      ctx.lineWidth = 0.8;
      for (let g = 0; g < 3; g++) {
        ctx.beginPath();
        ctx.moveTo(x + sway - 2.8, -h - 7 + g * 2.6);
        ctx.lineTo(x + sway + 2.8, -h - 8 + g * 2.6);
        ctx.stroke();
      }
    } else if (stage === 2) {
      ctx.fillStyle = '#c9d98f';
      ctx.beginPath();
      ctx.ellipse(x + sway, -h, 2, 3.8, 0, 0, TAU);
      ctx.fill();
    }
  }
}

function drawPumpkin(ctx, stage, sway) {
  if (stage === 0) {
    drawMound(ctx);
    ctx.strokeStyle = '#8fb36a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(1, -5, 0, -8);
    ctx.stroke();
    ellipse(ctx, 0, -8, 3, 2, '#a8c47a');
    return;
  }
  if (stage === 1) {
    ctx.strokeStyle = CROPS.pumpkin.leaf;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(sway, -4, 0, -9);
    ctx.stroke();
    ellipse(ctx, -5, -9, 5.4, 4.2, CROPS.pumpkin.leaf);
    ellipse(ctx, 5, -11, 5.8, 4.6, CROPS.pumpkin.leafLight);
    ellipse(ctx, -5.5, -10, 2, 1.4, '#8fbc6a');
    return;
  }
  // Vine leaves spreading over the hill.
  ctx.strokeStyle = '#6d8f4d';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-16, 8);
  ctx.quadraticCurveTo(-8, 2, 0, 5);
  ctx.quadraticCurveTo(9, 8, 16, 3);
  ctx.stroke();
  for (const [lx, ly, r, col] of [
    [-13, 2, 6, CROPS.pumpkin.leaf],
    [12, -1, 6.6, CROPS.pumpkin.leafLight],
    [-7, -8, 5, CROPS.pumpkin.leaf],
    [8, -9, 4.6, CROPS.pumpkin.leaf],
  ]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(lx + sway * 0.3, ly, r, r * 0.72, 0.3, 0, TAU);
    ctx.fill();
  }
  if (stage === 2) {
    ellipse(ctx, 0, -2, 7, 5.4, '#7d9a55');
    ellipse(ctx, -2, -4, 4, 3, '#8fae66');
    ctx.fillStyle = PALETTE.marigold;
    ellipse(ctx, 4, -10, 2.6, 2.6, PALETTE.marigold);
    return;
  }
  // Mature ribbed pumpkin.
  const body = CROPS.pumpkin.body;
  const dark = CROPS.pumpkin.bodyDark;
  ellipse(ctx, 0, 1, 19.5, 15.5, '#a9551f');
  ellipse(ctx, 0, 0, 19, 14.5, dark);
  ellipse(ctx, 0, -1.5, 18, 13.6, body);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1.8;
  for (const rx of [-11, -4, 4, 11]) {
    ctx.beginPath();
    ctx.ellipse(0, -1.5, Math.abs(rx) + 6, 13.4, 0, Math.PI * 0.16, Math.PI * 0.84);
    ctx.stroke();
  }
  ellipse(ctx, -6, -6.5, 5.6, 3.6, 'rgba(255,214,160,0.6)');
  fillRound(ctx, -2, -17, 5, 7, 2, '#5f7f42');
  ctx.strokeStyle = '#4d6b35';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(1, -15);
  ctx.quadraticCurveTo(6, -20, 9, -16);
  ctx.stroke();
}

function drawFence(ctx, f) {
  const gate = FIELD.gate;
  const posts = [];
  const step = 56;
  for (let x = f.x; x <= f.x + f.w; x += step) {
    posts.push({ x, y: f.y, h: 30 });
    posts.push({ x, y: f.y + f.h, h: 30 });
  }
  for (let y = f.y + step; y <= f.y + f.h - step; y += step) {
    posts.push({ x: f.x, y, h: 30 });
    if (y < gate.y - 8 || y > gate.y + gate.h + 8) posts.push({ x: f.x + f.w, y, h: 30 });
  }
  // Rails first, behind the posts.
  ctx.strokeStyle = PALETTE.fence;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const rail = (x1, y1, x2, y2) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  rail(f.x, f.y + 10, f.x + f.w, f.y + 10);
  rail(f.x, f.y + 22, f.x + f.w, f.y + 22);
  rail(f.x, f.y + f.h - 8, f.x + f.w, f.y + f.h - 8);
  rail(f.x, f.y + f.h - 20, f.x + f.w, f.y + f.h - 20);
  rail(f.x + 4, f.y, f.x + 4, f.y + f.h);
  rail(f.x + 14, f.y, f.x + 14, f.y + f.h);
  rail(f.x + f.w - 4, f.y, f.x + f.w - 4, gate.y);
  rail(f.x + f.w - 14, f.y, f.x + f.w - 14, gate.y);
  rail(f.x + f.w - 4, gate.y + gate.h, f.x + f.w - 4, f.y + f.h);
  rail(f.x + f.w - 14, gate.y + gate.h, f.x + f.w - 14, f.y + f.h);

  for (const post of posts) {
    ctx.fillStyle = PALETTE.fenceDark;
    fillRound(ctx, post.x - 4, post.y - 22, 8, post.h, 3, PALETTE.fenceDark);
    ctx.fillStyle = PALETTE.fence;
    fillRound(ctx, post.x - 3, post.y - 22, 6, post.h - 2, 3, PALETTE.fence);
    ctx.fillStyle = '#c9a678';
    fillRound(ctx, post.x - 2, post.y - 21, 2, 8, 1, '#c9a678');
  }
  // Gate posts are a touch taller.
  for (const gy of [gate.y - 4, gate.y + gate.h + 4]) {
    fillRound(ctx, f.x + f.w - 19, gy - 26, 10, 32, 3, PALETTE.fenceDark);
    fillRound(ctx, f.x + f.w - 18, gy - 26, 8, 30, 3, PALETTE.fence);
  }
}

function drawPaddockSign(ctx, world) {
  const sign = world.paddockSign;
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(sign.x, sign.y + 34);
  ctx.lineTo(sign.x, sign.y - 6);
  ctx.stroke();
  ctx.save();
  ctx.translate(sign.x, sign.y - 8);
  ctx.rotate(-0.06);
  fillRound(ctx, -30, -12, 60, 22, 3, '#d8bd93');
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 1.6;
  roundRect(ctx, -30, -12, 60, 22, 3);
  ctx.stroke();
  text(ctx, 'PADDOCK', 0, 2, '700 8px Verdana, sans-serif', PALETTE.inkSoft, 'center');
  ctx.restore();
}

export function drawHouse(ctx, state) {
  const h = PLACES.house;
  // Shadow and path apron.
  ctx.globalAlpha = 0.16;
  ellipse(ctx, h.x + h.w / 2, h.y + h.h + 4, h.w * 0.55, 10, '#3d2f26');
  ctx.globalAlpha = 1;

  // Walls, then a stone footing.
  fillRound(ctx, h.x + 8, h.y + 44, h.w - 16, h.h - 44, 4, PALETTE.houseWall);
  ctx.globalAlpha = 0.3;
  ctx.strokeStyle = '#d8c39b';
  ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(h.x + 12, h.y + 52 + i * 12);
    ctx.lineTo(h.x + h.w - 12, h.y + 52 + i * 12);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  fillRound(ctx, h.x + 4, h.y + h.h - 14, h.w - 8, 14, 3, '#b6a07b');

  // Roof.
  ctx.fillStyle = PALETTE.roof;
  ctx.beginPath();
  ctx.moveTo(h.x - 6, h.y + 48);
  ctx.lineTo(h.x + h.w / 2, h.y + 2);
  ctx.lineTo(h.x + h.w + 6, h.y + 48);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.roofDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(h.x - 6, h.y + 48);
  ctx.lineTo(h.x + h.w + 6, h.y + 48);
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(h.x - 2, h.y + 46);
  ctx.lineTo(h.x + h.w / 2, h.y + 4);
  ctx.lineTo(h.x + h.w + 2, h.y + 46);
  ctx.closePath();
  ctx.clip();
  ctx.strokeStyle = 'rgba(140,66,44,0.55)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(h.x - 4, h.y + 16 + i * 9);
    ctx.quadraticCurveTo(h.x + h.w / 2, h.y + 10 + i * 9, h.x + h.w + 4, h.y + 16 + i * 9);
    ctx.stroke();
  }
  ctx.restore();

  // Chimney with two slow smoke puffs.
  fillRound(ctx, h.x + 138, h.y + 6, 20, 40, 2, '#b98a6e');
  fillRound(ctx, h.x + 135, h.y + 2, 26, 8, 2, '#8d5c46');
  ctx.globalAlpha = 0.4;
  ellipse(ctx, h.x + 150, h.y - 6 + Math.sin(state.time * 0.8) * 3, 8, 6, '#e8ded0');
  ellipse(ctx, h.x + 158, h.y - 20 + Math.sin(state.time * 0.8 + 1) * 4, 11, 8, '#e8ded0');
  ctx.globalAlpha = 1;

  // Window with a warm glow and a flower box.
  fillRound(ctx, h.x + 28, h.y + 62, 46, 38, 3, '#f8e2b0');
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 4;
  roundRect(ctx, h.x + 28, h.y + 62, 46, 38, 3);
  ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(h.x + 51, h.y + 63);
  ctx.lineTo(h.x + 51, h.y + 99);
  ctx.moveTo(h.x + 29, h.y + 81);
  ctx.lineTo(h.x + 73, h.y + 81);
  ctx.stroke();
  fillRound(ctx, h.x + 24, h.y + 100, 54, 8, 2, PALETTE.wood);
  for (let i = 0; i < 5; i++) {
    ellipse(ctx, h.x + 31 + i * 10, h.y + 98, 3.4, 3.4, i % 2 ? PALETTE.marigold : '#d98b8b');
  }

  // Door with a bed plaque above it.
  const doorX = h.x + 132;
  fillRound(ctx, doorX - 4, h.y + 92, 40, h.h - 92, 3, PALETTE.woodDark);
  fillRound(ctx, doorX, h.y + 96, 32, h.h - 96, 3, PALETTE.wood);
  ctx.strokeStyle = 'rgba(61,47,38,0.35)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(doorX + i * 8, h.y + 100);
    ctx.lineTo(doorX + i * 8, h.y + h.h - 6);
    ctx.stroke();
  }
  ellipse(ctx, doorX + 26, h.y + h.h - 20, 2.4, 2.4, PALETTE.marigold);
  fillRound(ctx, doorX + 1, h.y + 128, 30, 6, 2, '#c9b48c');
  // Bed pictogram: a little mattress, pillow and headboard on a hanging plaque.
  fillRound(ctx, doorX - 2, h.y + 70, 36, 22, 4, PALETTE.cream);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 1.4;
  roundRect(ctx, doorX - 2, h.y + 70, 36, 22, 4);
  ctx.stroke();
  fillRound(ctx, doorX + 4, h.y + 80, 24, 6, 2, '#c9a678');
  fillRound(ctx, doorX + 5, h.y + 78, 8, 4, 1, '#f6ecd6');
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(doorX + 3, h.y + 86);
  ctx.lineTo(doorX + 3, h.y + 76);
  ctx.moveTo(doorX + 29, h.y + 86);
  ctx.lineTo(doorX + 29, h.y + 78);
  ctx.stroke();
}

export function drawBarn(ctx, state) {
  const b = PLACES.barn;
  ctx.globalAlpha = 0.16;
  ellipse(ctx, b.x + b.w / 2, b.y + b.h + 4, b.w * 0.55, 10, '#3d2f26');
  ctx.globalAlpha = 1;

  fillRound(ctx, b.x + 8, b.y + 44, b.w - 16, b.h - 44, 3, PALETTE.barn);
  ctx.strokeStyle = 'rgba(61,47,38,0.22)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(b.x + 8 + i * 21, b.y + 48);
    ctx.lineTo(b.x + 8 + i * 21, b.y + b.h - 4);
    ctx.stroke();
  }
  // Roof with a lighter ridge and cream trim.
  ctx.fillStyle = PALETTE.barnDark;
  ctx.beginPath();
  ctx.moveTo(b.x - 8, b.y + 48);
  ctx.lineTo(b.x + b.w / 2, b.y + 2);
  ctx.lineTo(b.x + b.w + 8, b.y + 48);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(b.x - 6, b.y + 46);
  ctx.lineTo(b.x + b.w / 2, b.y + 5);
  ctx.lineTo(b.x + b.w + 6, b.y + 46);
  ctx.stroke();

  // Hayloft door and hay.
  fillRound(ctx, b.x + 78, b.y + 56, 34, 30, 2, '#6d3a2c');
  fillRound(ctx, b.x + 82, b.y + 62, 26, 24, 2, '#c9a24a');
  ctx.strokeStyle = '#a8842f';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(b.x + 83, b.y + 68 + i * 5);
    ctx.lineTo(b.x + 107, b.y + 66 + i * 5);
    ctx.stroke();
  }

  // Big double doors with X braces.
  fillRound(ctx, b.x + 56, b.y + 78, 78, b.h - 78, 2, PALETTE.cream);
  fillRound(ctx, b.x + 60, b.y + 82, 70, b.h - 84, 2, '#8f4332');
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 4;
  roundRect(ctx, b.x + 60, b.y + 82, 70, b.h - 84, 2);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(b.x + 62, b.y + 84);
  ctx.lineTo(b.x + 128, b.y + b.h - 4);
  ctx.moveTo(b.x + 128, b.y + 84);
  ctx.lineTo(b.x + 62, b.y + b.h - 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(b.x + 95, b.y + 84);
  ctx.lineTo(b.x + 95, b.y + b.h - 4);
  ctx.stroke();

  // Weather vane: a plain arrow, not a bird.
  ctx.strokeStyle = '#6d4f34';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(b.x + b.w / 2, b.y + 4);
  ctx.lineTo(b.x + b.w / 2, b.y - 16);
  ctx.moveTo(b.x + b.w / 2 - 10, b.y - 10);
  ctx.lineTo(b.x + b.w / 2 + 10, b.y - 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.marigold;
  ctx.beginPath();
  ctx.moveTo(b.x + b.w / 2 + 10, b.y - 10);
  ctx.lineTo(b.x + b.w / 2 + 4, b.y - 13);
  ctx.lineTo(b.x + b.w / 2 + 4, b.y - 7);
  ctx.closePath();
  ctx.fill();

  // Hay bales by the wall.
  for (let i = 0; i < 2; i++) {
    fillRound(ctx, b.x - 26, b.y + b.h - 26 - i * 18, 30, 18, 4, '#d9b44a');
    ctx.strokeStyle = '#b8952f';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(b.x - 20, b.y + b.h - 22 - i * 18);
    ctx.lineTo(b.x - 4, b.y + b.h - 22 - i * 18);
    ctx.stroke();
  }
}

export function drawCoop(ctx, state) {
  const c = PLACES.coop;
  // Pen fence and bare earth.
  ctx.globalAlpha = 0.35;
  fillRound(ctx, c.x - 12, c.y + 30, c.w + 50, c.h + 20, 12, '#cbb287');
  ctx.globalAlpha = 1;
  ctx.strokeStyle = PALETTE.fence;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(c.x - 8, c.y + c.h + 10);
  ctx.lineTo(c.x + c.w + 34, c.y + c.h + 10);
  ctx.moveTo(c.x + c.w + 34, c.y + 40);
  ctx.lineTo(c.x + c.w + 34, c.y + c.h + 10);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    fillRound(ctx, c.x - 8 + i * 48, c.y + c.h - 4, 6, 26, 2, PALETTE.fence);
  }

  fillRound(ctx, c.x + 6, c.y + 30, c.w - 12, c.h - 34, 3, '#e8d3ad');
  ctx.fillStyle = '#b98a5e';
  ctx.beginPath();
  ctx.moveTo(c.x - 2, c.y + 36);
  ctx.quadraticCurveTo(c.x + c.w / 2, c.y - 10, c.x + c.w + 2, c.y + 36);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9c6f47';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(c.x + 8, c.y + 28 - i * 7);
    ctx.quadraticCurveTo(c.x + c.w / 2, c.y + 2 - i * 7, c.x + c.w - 8, c.y + 28 - i * 7);
    ctx.stroke();
  }
  // Round coop door and ramp.
  ellipse(ctx, c.x + 66, c.y + 84, 20, 22, '#7a5539');
  ellipse(ctx, c.x + 66, c.y + 86, 16, 18, '#5f4229');
  fillRound(ctx, c.x + 48, c.y + 96, 38, 20, 2, PALETTE.wood);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(c.x + 50, c.y + 100 + i * 5);
    ctx.lineTo(c.x + 84, c.y + 100 + i * 5);
    ctx.stroke();
  }
  fillRound(ctx, c.x + 96, c.y + 52, 26, 22, 2, '#f8e2b0');
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 3;
  roundRect(ctx, c.x + 96, c.y + 52, 26, 22, 2);
  ctx.stroke();
}

export function drawStall(ctx, state) {
  const s = PLACES.stall;
  ctx.globalAlpha = 0.15;
  ellipse(ctx, s.x + s.w / 2, s.y + s.h + 2, s.w * 0.52, 8, '#3d2f26');
  ctx.globalAlpha = 1;
  // Back counter and crates.
  fillRound(ctx, s.x + 12, s.y + 70, s.w - 24, 44, 3, PALETTE.woodDark);
  fillRound(ctx, s.x + 12, s.y + 66, s.w - 24, 10, 2, PALETTE.wood);
  for (let i = 0; i < 3; i++) {
    fillRound(ctx, s.x + 20 + i * 42, s.y + 44, 34, 26, 3, '#b08a5e');
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 1.2;
    for (let j = 0; j < 2; j++) {
      ctx.beginPath();
      ctx.moveTo(s.x + 22 + i * 42, s.y + 52 + j * 8);
      ctx.lineTo(s.x + 52 + i * 42, s.y + 52 + j * 8);
      ctx.stroke();
    }
  }
  // Produce in the crates: carrots, pumpkins, eggs.
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, s.x + 31 + i * 8, s.y + 46, 4, 5.6, CROPS.carrot.body);
    ellipse(ctx, s.x + 30 + i * 8, s.y + 42, 4, 2, CROPS.carrot.leaf);
  }
  ellipse(ctx, s.x + 74, s.y + 46, 9, 7, CROPS.pumpkin.body);
  ellipse(ctx, s.x + 74, s.y + 44, 2.4, 3, '#6d8f4d');
  for (let i = 0; i < 3; i++) ellipse(ctx, s.x + 108 + i * 9, s.y + 48, 4.4, 5.4, PALETTE.egg);

  // Posts and awning.
  fillRound(ctx, s.x + 6, s.y + 8, 8, s.h - 8, 2, PALETTE.wood);
  fillRound(ctx, s.x + s.w - 14, s.y + 8, 8, s.h - 8, 2, PALETTE.wood);
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.moveTo(s.x - 6, s.y + 30);
  ctx.lineTo(s.x + s.w + 6, s.y + 30);
  ctx.lineTo(s.x + s.w - 4, s.y + 6);
  ctx.lineTo(s.x + 4, s.y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(s.x - 6, s.y + 30);
  ctx.lineTo(s.x + s.w + 6, s.y + 30);
  ctx.lineTo(s.x + s.w - 4, s.y + 6);
  ctx.lineTo(s.x + 4, s.y + 6);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = PALETTE.marigold;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(s.x - 10 + i * 30, s.y + 4);
    ctx.lineTo(s.x + 2 + i * 30, s.y + 4);
    ctx.lineTo(s.x - 8 + i * 30, s.y + 32);
    ctx.lineTo(s.x - 20 + i * 30, s.y + 32);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // Scalloped awning edge.
  for (let i = 0; i < 9; i++) {
    ellipse(ctx, s.x + 4 + i * 20, s.y + 30, 10, 5.5, i % 2 === 0 ? PALETTE.cream : PALETTE.marigold);
  }
  // Hanging sign.
  fillRound(ctx, s.x + 42, s.y - 2, 82, 24, 3, '#f6ecd6');
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 1.6;
  roundRect(ctx, s.x + 42, s.y - 2, 82, 24, 3);
  ctx.stroke();
  text(ctx, 'MARKET', s.x + 83, s.y + 14, '700 11px Georgia, serif', PALETTE.ink, 'center');
}

export function drawScarecrow(ctx, state) {
  const x = 104;
  const y = 356;
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y + 82);
  ctx.lineTo(x, y - 34);
  ctx.moveTo(x - 30, y - 12);
  ctx.lineTo(x + 30, y - 12);
  ctx.stroke();
  // Patched shirt in faded barn red, so the farmer in blue is never confused with it.
  ctx.fillStyle = '#a85f4a';
  ctx.beginPath();
  ctx.moveTo(x - 24, y - 14);
  ctx.lineTo(x + 24, y - 14);
  ctx.lineTo(x + 18, y + 30);
  ctx.lineTo(x - 18, y + 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9785f';
  fillRound(ctx, x - 10, y - 4, 12, 10, 1, '#c9785f');
  fillRound(ctx, x + 2, y + 10, 9, 8, 1, '#d8b48c');
  // Straw hands and neck.
  ctx.strokeStyle = PALETTE.wheat;
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 30, y - 12);
    ctx.lineTo(x - 40 - i * 2, y - 18 + i * 4);
    ctx.moveTo(x + 30, y - 12);
    ctx.lineTo(x + 40 + i * 2, y - 18 + i * 4);
    ctx.stroke();
  }
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 6 + i * 6, y - 24);
    ctx.lineTo(x - 9 + i * 6, y - 34);
    ctx.stroke();
  }
  // Head: a sack with button eyes and a stitched smile.
  ellipse(ctx, x, y - 34, 15, 14, '#e4cf9f');
  ellipse(ctx, x - 2, y - 36, 13, 11, '#efdcae');
  ctx.fillStyle = PALETTE.ink;
  ellipse(ctx, x - 5, y - 37, 1.8, 1.8, PALETTE.ink);
  ellipse(ctx, x + 5, y - 37, 1.8, 1.8, PALETTE.ink);
  ctx.strokeStyle = PALETTE.inkSoft;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x - 5, y - 30);
  ctx.quadraticCurveTo(x, y - 27, x + 5, y - 30);
  ctx.stroke();
  // Wide straw hat.
  ellipse(ctx, x, y - 45, 22, 5.6, PALETTE.wheat);
  ellipse(ctx, x, y - 49, 11, 7, '#c9a24a');
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 11, y - 47, 22, 2.4);
  // A crow on the shoulder? No: a small marigold at the post.
  ellipse(ctx, x - 26, y + 58, 4, 4, PALETTE.marigold);
}

export function drawTree(ctx, tree, season, t) {
  const sway = Math.sin(t * 0.9 + tree.sway) * 2;
  ctx.globalAlpha = 0.18;
  ellipse(ctx, tree.x + 4, tree.y + 6, tree.r * 0.8, tree.r * 0.24, '#3d2f26');
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.woodDark;
  fillRound(ctx, tree.x - 5, tree.y - tree.r * 0.2, 10, tree.r * 0.8 + 10, 3, PALETTE.woodDark);
  ctx.fillStyle = PALETTE.wood;
  fillRound(ctx, tree.x - 4, tree.y - tree.r * 0.2, 5, tree.r * 0.8 + 6, 2, PALETTE.wood);
  const dark = season.treeDark;
  const light = season.tree;
  ellipse(ctx, tree.x - tree.r * 0.3 + sway, tree.y - tree.r * 0.75, tree.r * 0.62, tree.r * 0.5, dark);
  ellipse(ctx, tree.x + tree.r * 0.34 + sway, tree.y - tree.r * 0.7, tree.r * 0.56, tree.r * 0.46, dark);
  ellipse(ctx, tree.x + sway, tree.y - tree.r * 0.95, tree.r * 0.62, tree.r * 0.54, light);
  ellipse(ctx, tree.x - tree.r * 0.22 + sway, tree.y - tree.r * 1.04, tree.r * 0.34, tree.r * 0.26, 'rgba(255,245,210,0.22)');
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, tree.x - 10 + i * 9 + sway, tree.y - tree.r * 0.55 - i * 5, 3, 2.4, '#f0d9a8');
  }
  ctx.globalAlpha = 1;
}

export function drawFlowers(ctx, flowers) {
  for (const f of flowers) {
    ctx.strokeStyle = '#6d8f4d';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(f.x, f.y);
    ctx.quadraticCurveTo(f.x + 1, f.y - f.stem * 0.6, f.x, f.y - f.stem);
    ctx.stroke();
    ellipse(ctx, f.x, f.y - f.stem, f.size, f.size * 0.8, f.color);
    ellipse(ctx, f.x, f.y - f.stem - 1, f.size * 0.36, f.size * 0.36, '#f6ecd6');
  }
}

export function drawHen(ctx, hen) {
  ctx.save();
  ctx.translate(hen.x, hen.y);
  ctx.scale(1.15, 1.15);
  ctx.globalAlpha = 0.16;
  ellipse(ctx, 0, 8, 13, 4, '#3d2f26');
  ctx.globalAlpha = 1;
  const bob = Math.sin(hen.phase) * 1.2;
  const peck = hen.peck * 3;
  ctx.fillStyle = hen.body;
  ctx.beginPath();
  ctx.ellipse(0, bob, 12, 9, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e2c79c';
  ctx.beginPath();
  ctx.ellipse(-1, bob + 4, 8, 4, 0, 0, TAU);
  ctx.fill();
  // Tail.
  ctx.fillStyle = '#c9a678';
  ctx.beginPath();
  ctx.moveTo(-10, bob - 2);
  ctx.lineTo(-18, bob - 7 + peck * 0.4);
  ctx.lineTo(-11, bob + 4);
  ctx.closePath();
  ctx.fill();
  // Head.
  const hx = 10 * hen.facing;
  const hy = bob - 8 + peck;
  ctx.fillStyle = hen.body;
  ellipse(ctx, hx, hy, 6, 5.4, hen.body);
  ctx.fillStyle = '#c94f3d';
  ellipse(ctx, hx - 1 * hen.facing, hy - 6, 2.6, 2, '#c94f3d');
  ellipse(ctx, hx + 2 * hen.facing, hy - 5.6, 2, 1.6, '#c94f3d');
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.moveTo(hx + 5 * hen.facing, hy);
  ctx.lineTo(hx + 10 * hen.facing, hy + 1.5);
  ctx.lineTo(hx + 5 * hen.facing, hy + 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ellipse(ctx, hx + 2 * hen.facing, hy - 1, 1.2, 1.2, PALETTE.ink);
  // Legs.
  ctx.strokeStyle = '#c98f3d';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-3, bob + 8);
  ctx.lineTo(-3, bob + 12);
  ctx.moveTo(3, bob + 8);
  ctx.lineTo(3, bob + 12);
  ctx.stroke();
  ctx.restore();
}

export function drawEgg(ctx, egg, t) {
  const bob = Math.sin(t * 2 + egg.bob) * 1.2;
  ctx.globalAlpha = 0.2;
  ellipse(ctx, egg.x, egg.y + 8, 7.4, 2.6, '#3d2f26');
  ctx.globalAlpha = 1;
  ellipse(ctx, egg.x, egg.y + bob, 6.4, 8.4, '#d9c49a');
  ellipse(ctx, egg.x, egg.y + bob, 5.6, 7.8, PALETTE.egg);
  ellipse(ctx, egg.x - 1.8, egg.y - 1 + bob, 2.4, 3.2, '#fffaea');
}

export function drawPlayer(ctx, state) {
  const p = state.player;
  const bob = p.moving ? Math.sin(p.walkPhase * 2) * 1.4 : Math.sin(state.time * 1.6) * 0.5;
  const lift = p.holding ? -6 : 0;
  ctx.save();
  ctx.translate(Math.round(p.x), Math.round(p.y));
  ctx.globalAlpha = 0.2;
  ellipse(ctx, 0, 16, 15, 5, '#3d2f26');
  ctx.globalAlpha = 1;

  const dir = p.facing;
  const flip = dir === 'left' ? -1 : 1;
  ctx.save();
  ctx.scale(flip * 1.4, 1.4);
  ctx.translate(0, bob + lift);

  // Legs and boots.
  const stride = p.moving ? Math.sin(p.walkPhase * 2) * 3.4 : 0;
  fillRound(ctx, -8, 2 + stride * 0.4, 7, 14, 3, PALETTE.denimDark);
  fillRound(ctx, 2, 2 - stride * 0.4, 7, 14, 3, PALETTE.denim);
  fillRound(ctx, -9, 14 + stride * 0.4, 9, 5, 2, '#6b4a33');
  fillRound(ctx, 1, 14 - stride * 0.4, 9, 5, 2, '#6b4a33');

  // Body: cream shirt with denim overalls.
  fillRound(ctx, -11, -16, 22, 22, 6, PALETTE.denim);
  fillRound(ctx, -11, -16, 22, 9, 5, PALETTE.cream);
  fillRound(ctx, -7, -14, 14, 12, 3, PALETTE.denim);
  ctx.strokeStyle = 'rgba(246,236,214,0.45)';
  ctx.lineWidth = 1.4;
  roundRect(ctx, -11, -16, 22, 22, 6);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.denimDark;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-6, -14);
  ctx.lineTo(-6, -3);
  ctx.moveTo(6, -14);
  ctx.lineTo(6, -3);
  ctx.stroke();
  ellipse(ctx, -4, -8, 1.5, 1.5, PALETTE.marigold);
  ellipse(ctx, 4, -8, 1.5, 1.5, PALETTE.marigold);

  // Arms: the front arm carries the tool, swung forward and down.
  const swing = p.swing;
  ctx.save();
  ctx.translate(10, -3);
  ctx.rotate(0.35 + (p.action === 'hoe' ? (swing - 0.5) * 0.4 : 0));
  fillRound(ctx, -3, -3, 6, 15, 3, PALETTE.cream);
  fillRound(ctx, -3, 10, 6, 5, 2, PALETTE.skin);
  drawToolInHand(ctx, state, p, swing);
  ctx.restore();
  // Back arm.
  fillRound(ctx, -13, -12, 6, 14, 3, '#eadfc4');

  // Head.
  ellipse(ctx, 0, -24, 10, 10, PALETTE.skin);
  ctx.strokeStyle = 'rgba(246,236,214,0.4)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, -24, 9.6, 0, TAU);
  ctx.stroke();
  ellipse(ctx, -3, -23, 1.4, 1.6, PALETTE.ink);
  ellipse(ctx, 3, -23, 1.4, 1.6, PALETTE.ink);
  ctx.strokeStyle = PALETTE.skinShade;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, -21, 3.6, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ellipse(ctx, -6, -21, 2.4, 1.6, 'rgba(207,150,112,0.5)');
  ellipse(ctx, 6, -21, 2.4, 1.6, 'rgba(207,150,112,0.5)');
  // Marigold neckerchief: the one warm accent that finds the farmer in a busy field.
  ctx.fillStyle = PALETTE.marigold;
  ctx.beginPath();
  ctx.moveTo(-8, -16);
  ctx.lineTo(8, -16);
  ctx.lineTo(0, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9832a';
  ctx.beginPath();
  ctx.moveTo(-2, -9);
  ctx.lineTo(3, -9);
  ctx.lineTo(0, -4);
  ctx.closePath();
  ctx.fill();
  // Wide straw hat with a dark band.
  ellipse(ctx, 0, -30, 19, 5.4, '#c9a24a');
  ellipse(ctx, 0, -31, 19, 4.4, PALETTE.wheat);
  ctx.strokeStyle = 'rgba(61,47,38,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, -31, 18.6, 4.4, 0, 0, TAU);
  ctx.stroke();
  ellipse(ctx, 0, -35, 11, 8, '#d9b44a');
  ellipse(ctx, 0, -36, 9, 6, '#e6c25c');
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.ellipse(0, -32.5, 11.4, 2.6, 0, 0, TAU);
  ctx.fill();
  ctx.restore();

  // Water arcing from the can (drawn unflipped, in world space).
  if (p.pour > 0 || p.action === 'water') drawWaterArc(ctx, state, p);
  if (p.holding) drawHeldCrop(ctx, p, state);
  ctx.restore();
}

function drawToolInHand(ctx, state, p, swing) {
  const tool = state.selectedTool;
  if (tool === 'hoe') {
    // Motion streaks behind the blade when the swing is fresh.
    if (swing > 0.25) {
      ctx.globalAlpha = 0.4 * Math.min(1, swing * 1.5);
      ctx.strokeStyle = '#f6ecd6';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-6, 22);
      ctx.lineTo(-14, 14);
      ctx.moveTo(-8, 28);
      ctx.lineTo(-17, 23);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(4, 22);
    ctx.stroke();
    ctx.strokeStyle = '#a9855c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-0.6, 2);
    ctx.lineTo(3.2, 20);
    ctx.stroke();
    // Broad hoe blade reaching forward into the plot being worked.
    ctx.fillStyle = '#9aa3a0';
    ctx.beginPath();
    ctx.moveTo(2, 19);
    ctx.lineTo(24, 25);
    ctx.lineTo(22, 34);
    ctx.lineTo(2, 28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7d8683';
    ctx.beginPath();
    ctx.moveTo(2, 27);
    ctx.lineTo(22, 32);
    ctx.lineTo(22, 34);
    ctx.lineTo(2, 28);
    ctx.closePath();
    ctx.fill();
    // Both hands on the shaft: the front hand high, the back hand at mid-grip.
    ellipse(ctx, 0, 14, 3.8, 4.4, PALETTE.skin);
    ctx.strokeStyle = PALETTE.skinShade;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-3, 12.4);
    ctx.lineTo(3, 12.4);
    ctx.stroke();
  } else if (tool === 'water') {
    fillRound(ctx, -8, 4, 18, 15, 4, '#6fa8c9');
    fillRound(ctx, -8, 4, 18, 5, 3, '#8fc3d4');
    ctx.strokeStyle = '#5d9596';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(9, 9);
    ctx.lineTo(20, 2);
    ctx.stroke();
    ctx.fillStyle = '#5d9596';
    ctx.beginPath();
    ctx.moveTo(18, -1);
    ctx.lineTo(24, 4);
    ctx.lineTo(18, 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5d9596';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-2, 5, 6.5, Math.PI, 0);
    ctx.stroke();
  } else if (tool === 'seed') {
    fillRound(ctx, -6, 4, 13, 15, 4, '#b08a5e');
    fillRound(ctx, -5, 3, 11, 5, 2, '#c9a678');
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-4, 6);
    ctx.quadraticCurveTo(1, 1, 6, 6);
    ctx.stroke();
    ellipse(ctx, 8, 15, 1.8, 2.6, PALETTE.wheat);
    ellipse(ctx, 11, 19, 1.8, 2.6, PALETTE.wheat);
  } else {
    // Harvest hands: a small trug basket.
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(2, 10, 8, Math.PI, 0);
    ctx.stroke();
    fillRound(ctx, -7, 9, 19, 10, 3, '#c9a678');
    ctx.strokeStyle = '#a8845c';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-4, 12);
    ctx.lineTo(-4, 17);
    ctx.moveTo(2, 12);
    ctx.lineTo(2, 17);
    ctx.stroke();
  }
}

function drawWaterArc(ctx, state, p) {
  // Local to the farmer: drawPlayer has already translated to the feet.
  const t = p.pour;
  const facing = p.facing === 'left' ? -1 : 1;
  const ox = 38 * facing;
  const oy = 14;
  ctx.save();
  ctx.strokeStyle = 'rgba(191,224,228,0.9)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ox, oy - 6);
  ctx.quadraticCurveTo(ox + 18 * facing, oy - 22, ox + 30 * facing, oy + 8);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(ox, oy - 6);
  ctx.quadraticCurveTo(ox + 18 * facing, oy - 22, ox + 30 * facing, oy + 8);
  ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const k = i / 9;
    const x = ox + facing * (30 * k * k + 5 * k);
    const y = oy - 6 - 16 * k + 22 * k * k + i * 0.5;
    const wob = Math.sin(state.time * 8 + i) * 1.6;
    ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 2 + i);
    ellipse(ctx, x + wob, y + 9, 2.2, 3.6, '#bfe0e4');
    ellipse(ctx, x + wob - 0.4, y + 8, 1, 1.8, '#f2fbfc');
  }
  // Splash where the water lands on the row.
  ctx.globalAlpha = 0.85;
  ellipse(ctx, ox + 34 * facing, oy + 18, 9, 3.2, 'rgba(191,224,228,0.75)');
  ellipse(ctx, ox + 34 * facing, oy + 17, 5, 1.8, 'rgba(242,251,252,0.9)');
  for (let i = 0; i < 4; i++) {
    const s = Math.sin(state.time * 6 + i * 2);
    ellipse(ctx, ox + 30 * facing + i * 4 * facing, oy + 12 + s * 2, 1.4, 2, '#e8f6f7');
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawHeldCrop(ctx, p, state) {
  const cropId = p.holding;
  ctx.save();
  ctx.translate(0, -46);
  if (cropId === 'pumpkin') {
    ellipse(ctx, 0, 0, 19, 15, CROPS.pumpkin.bodyDark);
    ellipse(ctx, 0, -1.5, 18, 14, CROPS.pumpkin.body);
    ctx.strokeStyle = CROPS.pumpkin.bodyDark;
    ctx.lineWidth = 1.6;
    for (const rx of [-11, -4, 4, 11]) {
      ctx.beginPath();
      ctx.ellipse(0, -1.5, Math.abs(rx) + 5, 13.6, 0, Math.PI * 0.16, Math.PI * 0.84);
      ctx.stroke();
    }
    ellipse(ctx, -6, -6, 5, 3.2, 'rgba(255,214,160,0.55)');
    fillRound(ctx, -2, -17, 5, 6, 2, '#5f7f42');
  } else if (cropId === 'carrot') {
    ctx.rotate(0.18);
    ellipse(ctx, 0, 6, 7, 16, CROPS.carrot.body);
    ctx.fillStyle = CROPS.carrot.bodyDark;
    ctx.beginPath();
    ctx.moveTo(-4, 20);
    ctx.lineTo(4, 20);
    ctx.lineTo(0, 30);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.36;
      ctx.strokeStyle = i % 2 ? CROPS.carrot.leafLight : CROPS.carrot.leaf;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(3, -20, 6 * Math.cos(a) + 2, -26);
      ctx.stroke();
    }
  } else {
    ctx.rotate(0.12);
    ctx.strokeStyle = CROPS.wheat.body;
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 4;
      ctx.beginPath();
      ctx.moveTo(x, 10);
      ctx.quadraticCurveTo(x + 2, -8, x, -20);
      ctx.stroke();
      ctx.fillStyle = i % 2 ? '#e6c25c' : CROPS.wheat.body;
      ctx.beginPath();
      ctx.ellipse(x, -22, 3, 6, 0, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawParticles(ctx, state) {
  for (const p of state.particles) {
    const a = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.globalAlpha = a;
    if (p.kind === 'cluck') {
      text(ctx, 'cluck', p.x, p.y, '600 9px Verdana, sans-serif', '#f6ecd6', 'center');
    } else if (p.kind === 'sparkle') {
      ctx.fillStyle = p.color;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.lineTo(p.size * 0.4, -p.size * 0.4);
      ctx.lineTo(p.size, 0);
      ctx.lineTo(p.size * 0.4, p.size * 0.4);
      ctx.lineTo(0, p.size);
      ctx.lineTo(-p.size * 0.4, p.size * 0.4);
      ctx.lineTo(-p.size, 0);
      ctx.lineTo(-p.size * 0.4, -p.size * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (p.kind === 'dirt') {
      ellipse(ctx, p.x, p.y, p.size, p.size * 0.8, p.color);
    } else if (p.kind === 'coin') {
      ellipse(ctx, p.x, p.y, p.size, p.size, p.color);
      ellipse(ctx, p.x, p.y, p.size * 0.5, p.size * 0.5, '#f6e3a8');
    } else {
      ellipse(ctx, p.x, p.y, p.size * 0.8, p.size * 1.2, p.color);
    }
  }
  ctx.globalAlpha = 1;
}

export function drawLight(ctx, state) {
  ctx.fillStyle = weatherTint(state);
  ctx.fillRect(0, VIEW.hud, VIEW.width, VIEW.height - VIEW.hud);
  const season = seasonOf(state.day);
  if (state.weather === 'rainy') {
    ctx.strokeStyle = 'rgba(190,214,224,0.45)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 90; i++) {
      const x = ((i * 97 + state.time * 240) % 1300) - 10;
      const y = ((i * 53 + state.time * 620) % 660) + 60;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y + 12);
      ctx.stroke();
    }
  } else if (state.weather === 'cloudy') {
    ctx.globalAlpha = 0.05;
    ctx.fillStyle = season.grassDark;
    ctx.fillRect(0, VIEW.hud, VIEW.width, VIEW.height - VIEW.hud);
    ctx.globalAlpha = 1;
  }
  // Soft vignette keeps the eye on the farm.
  const grad = ctx.createRadialGradient(VIEW.width / 2, 380, 300, VIEW.width / 2, 380, 760);
  grad.addColorStop(0, 'rgba(61,47,38,0)');
  grad.addColorStop(1, 'rgba(61,47,38,0.16)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.hud, VIEW.width, VIEW.height - VIEW.hud);
}

export function drawWorld(ctx, state, world, t) {
  drawSky(ctx, state, world, t);
  drawGround(ctx, state, world);
  drawScarecrow(ctx, state);
  drawField(ctx, state, world);
  drawHouse(ctx, state);
  drawBarn(ctx, state);
  drawProps(ctx, world, t);
  drawTree(ctx, world.trees[0], seasonOf(state.day), t);
  drawTree(ctx, world.trees[1], seasonOf(state.day), t);
  drawTree(ctx, world.trees[2], seasonOf(state.day), t);
  drawStall(ctx, state);
  drawCoop(ctx, state);
  for (const hen of state.hens) drawHen(ctx, hen);
  for (const egg of state.eggs) drawEgg(ctx, egg, t);
  for (const tree of world.trees.slice(3)) drawTree(ctx, tree, seasonOf(state.day), t);
  drawFlowers(ctx, world.flowers);
  drawPlayer(ctx, state);
  drawParticles(ctx, state);
  drawLight(ctx, state);
}

/** Small fixed props that make the yard feel worked: a well, a hay cart, a woodpile, a birdbath. */
function drawProps(ctx, world, t) {
  for (const prop of world.props) {
    if (prop.id === 'well') drawWell(ctx, prop, t);
    else if (prop.id === 'cart') drawCart(ctx, prop);
    else if (prop.id === 'woodpile') drawWoodpile(ctx, prop);
    else drawBirdbath(ctx, prop);
  }
}

function drawWell(ctx, well, t) {
  ctx.globalAlpha = 0.2;
  ellipse(ctx, well.x, well.y + 18, well.r + 6, 7, '#3d2f26');
  ctx.globalAlpha = 1;
  ellipse(ctx, well.x, well.y + 8, well.r, well.r * 0.5, '#b6a07b');
  ellipse(ctx, well.x, well.y, well.r, well.r * 0.52, '#c9b48c');
  ellipse(ctx, well.x, well.y - 1, well.r - 5, well.r * 0.4, '#4f6f70');
  ellipse(ctx, well.x - 2, well.y - 2, well.r - 10, well.r * 0.25, '#6f929A');
  // Stone courses.
  ctx.strokeStyle = 'rgba(122,95,64,0.45)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 5; i++) {
    const a = -0.2 + i * 0.45;
    ctx.beginPath();
    ctx.moveTo(well.x + Math.cos(a) * (well.r - 3), well.y + Math.sin(a) * (well.r * 0.5 - 2));
    ctx.lineTo(well.x + Math.cos(a) * (well.r + 1), well.y + Math.sin(a) * (well.r * 0.5 + 1));
    ctx.stroke();
  }
  // Posts and little roof.
  fillRound(ctx, well.x - 23, well.y - 30, 5, 34, 2, PALETTE.wood);
  fillRound(ctx, well.x + 18, well.y - 30, 5, 34, 2, PALETTE.wood);
  ctx.fillStyle = PALETTE.roof;
  ctx.beginPath();
  ctx.moveTo(well.x - 30, well.y - 28);
  ctx.lineTo(well.x, well.y - 42);
  ctx.lineTo(well.x + 30, well.y - 28);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.roofDark;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(well.x - 30, well.y - 28);
  ctx.lineTo(well.x + 30, well.y - 28);
  ctx.stroke();
  // Rope and bucket.
  ctx.strokeStyle = '#d8c39b';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(well.x, well.y - 26);
  ctx.lineTo(well.x, well.y - 12 + Math.sin(t * 1.5) * 1.5);
  ctx.stroke();
  fillRound(ctx, well.x - 4, well.y - 13 + Math.sin(t * 1.5) * 1.5, 8, 7, 2, PALETTE.wood);
}

function drawCart(ctx, cart) {
  ctx.globalAlpha = 0.18;
  ellipse(ctx, cart.x + cart.w / 2, cart.y + cart.h + 2, cart.w * 0.6, 6, '#3d2f26');
  ctx.globalAlpha = 1;
  fillRound(ctx, cart.x, cart.y + 12, cart.w, 18, 3, PALETTE.wood);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(cart.x + i * 10, cart.y + 14);
    ctx.lineTo(cart.x + i * 10, cart.y + 28);
    ctx.stroke();
  }
  // Hay mound.
  ctx.fillStyle = '#d9b44a';
  ctx.beginPath();
  ctx.moveTo(cart.x + 2, cart.y + 14);
  ctx.quadraticCurveTo(cart.x + cart.w / 2, cart.y - 14, cart.x + cart.w - 2, cart.y + 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b8952f';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(cart.x + 8 + i * 10, cart.y + 10);
    ctx.quadraticCurveTo(cart.x + 12 + i * 10, cart.y + 2, cart.x + 16 + i * 10, cart.y - 1);
    ctx.stroke();
  }
  // Wheels and handle.
  ctx.fillStyle = PALETTE.woodDark;
  ellipse(ctx, cart.x + 10, cart.y + 32, 8, 8, PALETTE.woodDark);
  ellipse(ctx, cart.x + cart.w - 10, cart.y + 32, 8, 8, PALETTE.woodDark);
  ellipse(ctx, cart.x + 10, cart.y + 32, 4, 4, '#b08a5e');
  ellipse(ctx, cart.x + cart.w - 10, cart.y + 32, 4, 4, '#b08a5e');
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cart.x + cart.w, cart.y + 20);
  ctx.lineTo(cart.x + cart.w + 22, cart.y + 10);
  ctx.stroke();
}

function drawWoodpile(ctx, pile) {
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 3 - (row % 2); i++) {
      const x = pile.x + 8 + i * 13 + (row % 2) * 6;
      const y = pile.y + 6 + row * 7;
      ellipse(ctx, x, y, 6.4, 4.4, '#8a6746');
      ellipse(ctx, x, y, 4.2, 2.8, '#c9a678');
      ellipse(ctx, x, y, 1.8, 1.2, '#8a6746');
    }
  }
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(pile.x - 2, pile.y + 18, 8, 10);
  ctx.fillRect(pile.x + pile.w - 4, pile.y + 18, 8, 10);
}

function drawBirdbath(ctx, bath) {
  ctx.fillStyle = '#b6a07b';
  fillRound(ctx, bath.x - 3, bath.y - 4, 6, 14, 2, '#b6a07b');
  ellipse(ctx, bath.x, bath.y + 10, 8, 3, '#a08b68');
  ellipse(ctx, bath.x, bath.y - 4, 11, 4.6, '#c9b48c');
  ellipse(ctx, bath.x, bath.y - 5, 8.4, 3.2, PALETTE.water);
  ellipse(ctx, bath.x - 2, bath.y - 5.6, 2.4, 1, '#bfe0e4');
}

export function drawBanner(ctx, state) {
  if (!state.banner || state.banner.life <= 0) return;
  const b = state.banner;
  const a = Math.min(1, b.life / 0.8);
  ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(61,47,38,0.35)';
  ctx.fillRect(0, 250, VIEW.width, 128);
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 266, VIEW.width, 84);
  ctx.strokeStyle = PALETTE.marigold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 266);
  ctx.lineTo(VIEW.width, 266);
  ctx.moveTo(0, 350);
  ctx.lineTo(VIEW.width, 350);
  ctx.stroke();
  text(ctx, b.title, VIEW.width / 2, 312, '700 30px Georgia, serif', PALETTE.ink, 'center');
  text(ctx, b.sub, VIEW.width / 2, 338, '600 13px Verdana, sans-serif', PALETTE.inkSoft, 'center');
  ctx.globalAlpha = 1;
}

export function drawCallouts(ctx, state) {
  let i = 0;
  for (const c of state.callouts) {
    const fade = Math.min(1, c.life / 0.5) * Math.min(1, (c.maxLife - c.life) / 0.2);
    const rise = (1 - c.life / c.maxLife) * 14;
    ctx.globalAlpha = Math.max(0, fade) * 0.92;
    const y = c.y - 40 - i * 6 + rise;
    ctx.font = '700 26px Georgia, serif';
    const w = ctx.measureText(c.text).width + 44;
    fillRound(ctx, VIEW.width / 2 - w / 2, y - 28, w, 42, 8, 'rgba(246,236,214,0.94)');
    ctx.strokeStyle = PALETTE.marigold;
    ctx.lineWidth = 2;
    roundRect(ctx, VIEW.width / 2 - w / 2, y - 28, w, 42, 8);
    ctx.stroke();
    text(ctx, c.text, VIEW.width / 2, y, '700 24px Georgia, serif', PALETTE.ink, 'center', 'middle');
    if (c.sub) text(ctx, c.sub, VIEW.width / 2, y + 20, '600 11px Verdana, sans-serif', PALETTE.inkSoft, 'center');
    ctx.globalAlpha = 1;
    i++;
  }
  ctx.globalAlpha = 1;
}

export function drawFade(ctx, state) {
  if (state.fade <= 0) return;
  ctx.globalAlpha = Math.min(1, state.fade);
  ctx.fillStyle = state.fadeColor ?? '#2b2118';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.globalAlpha = 1;
}

export { roundRect, fillRound, ellipse, text, TAU };
