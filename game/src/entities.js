// Willowmere Farm — the living bits: hens, eggs, dirt and water particles, and the callout queue.
// One job: things that move on their own or fade away. Nothing here draws.

import { PLACES } from './config.js';

const PEN = { x: 898, y: 470, w: 166, h: 126 };

export function createHens(rng) {
  const hens = [];
  for (let i = 0; i < 3; i++) {
    hens.push({
      x: PEN.x + 26 + rng() * (PEN.w - 52),
      y: PEN.y + 30 + rng() * (PEN.h - 46),
      tx: PEN.x + 26 + rng() * (PEN.w - 52),
      ty: PEN.y + 30 + rng() * (PEN.h - 46),
      facing: 1,
      peck: rng() * 2,
      phase: rng() * 6.28,
      cluckT: 1 + rng() * 5,
      body: ['#f4e7c9', '#e2b97a', '#f0dcc0'][i % 3],
      wait: rng() * 1.6,
    });
  }
  return hens;
}

export function updateHens(state, dt) {
  const hens = state.hens;
  for (const hen of hens) {
    hen.phase += dt * 6;
    hen.cluckT -= dt;
    if (hen.cluckT <= 0 && state.time > 1) {
      hen.cluckT = 4 + state.rng() * 6;
      spawnParticles(state, hen.x, hen.y - 16, 3, 'cluck');
    }
    hen.wait -= dt;
    if (hen.wait <= 0) {
      hen.wait = 1.4 + state.rng() * 3.2;
      hen.tx = PEN.x + 24 + state.rng() * (PEN.w - 48);
      hen.ty = PEN.y + 28 + state.rng() * (PEN.h - 44);
    }
    const dx = hen.tx - hen.x;
    const dy = hen.ty - hen.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 3) {
      const speed = 20;
      hen.x += (dx / dist) * speed * dt;
      hen.y += (dy / dist) * speed * dt;
      hen.facing = dx >= 0 ? 1 : -1;
      hen.peck = Math.abs(Math.sin(hen.phase * 2)) * 0.7;
    } else {
      hen.peck = 0.4 + Math.abs(Math.sin(hen.phase * 1.3)) * 0.6;
    }
  }
}

export function layEggs(state) {
  const door = { x: PLACES.coop.x + 66, y: PLACES.coop.y + PLACES.coop.h + 6 };
  const room = Math.max(0, 6 - state.eggs.length);
  const count = Math.min(room, state.hens.length);
  for (let i = 0; i < count; i++) {
    state.eggs.push({
      x: door.x + (i - (count - 1) / 2) * 24 + 2,
      y: door.y + (i % 2) * 12,
      bob: state.rng() * 6.28,
    });
  }
  return count;
}

export function eggAt(state, x, y) {
  for (let i = state.eggs.length - 1; i >= 0; i--) {
    const egg = state.eggs[i];
    if (Math.hypot(egg.x - x, egg.y - y) < 17) return egg;
  }
  return null;
}

export function collectEgg(state, egg) {
  const index = state.eggs.indexOf(egg);
  if (index === -1) return false;
  state.eggs.splice(index, 1);
  state.basket.egg = (state.basket.egg ?? 0) + 1;
  spawnParticles(state, egg.x, egg.y - 6, 6, 'sparkle');
  return true;
}

const KINDS = {
  dirt: { color: '#6a4a31', gravity: 220, life: 0.6, size: 4.4 },
  seed: { color: '#d9b44a', gravity: 160, life: 0.5, size: 2.4 },
  droplet: { color: '#bfe0e4', gravity: 260, life: 0.7, size: 2.6 },
  sparkle: { color: '#f6e3a8', gravity: -16, life: 0.8, size: 2.4 },
  cluck: { color: '#f6ecd6', gravity: -26, life: 0.9, size: 3 },
  coin: { color: '#e8a33d', gravity: -40, life: 0.9, size: 3 },
  water: { color: '#7fb3b0', gravity: -30, life: 0.7, size: 2.2 },
};

export function spawnParticles(state, x, y, count, kind) {
  const spec = KINDS[kind] ?? KINDS.sparkle;
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x,
      y,
      vx: (state.rng() - 0.5) * 120,
      vy: -40 - state.rng() * 110,
      gravity: spec.gravity,
      life: spec.life * (0.7 + state.rng() * 0.6),
      maxLife: spec.life,
      color: spec.color,
      size: spec.size * (0.7 + state.rng() * 0.7),
      kind,
      rot: state.rng() * 6.28,
    });
  }
  if (state.particles.length > 260) state.particles.splice(0, state.particles.length - 260);
}

export function spawnToolParticles(state, result, plot) {
  if (!plot) return;
  const cx = plot.x + plot.w / 2;
  const cy = plot.y + plot.h / 2;
  if (result.kind === 'tilled') spawnParticles(state, cx, cy + 8, 12, 'dirt');
  if (result.kind === 'planted') spawnParticles(state, cx, cy + 4, 7, 'seed');
  if (result.kind === 'watered') {
    spawnParticles(state, cx, cy - 4, 12, 'droplet');
    for (const wet of result.wet ?? []) spawnParticles(state, wet.x + wet.w / 2, wet.y + wet.h / 2, 5, 'sparkle');
  }
  if (result.kind === 'harvested') spawnParticles(state, cx, cy - 16, 12, 'sparkle');
}

export function updateParticles(state, dt) {
  const alive = [];
  for (const p of state.particles) {
    p.life -= dt;
    if (p.life <= 0) continue;
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += dt * 4;
    alive.push(p);
  }
  state.particles = alive;
}

export function addCallout(state, text, sub = '', tone = 'cream') {
  state.callouts.push({
    text,
    sub,
    tone,
    life: 2.6,
    maxLife: 2.6,
    y: 288 - Math.min(3, state.callouts.length) * 8,
  });
  if (state.callouts.length > 4) state.callouts.shift();
}

export function updateCallouts(state, dt) {
  const alive = [];
  for (const c of state.callouts) {
    c.life -= dt;
    if (c.life > 0) alive.push(c);
  }
  state.callouts = alive;
}

export function updateEntities(state, dt) {
  updateHens(state, dt);
  updateParticles(state, dt);
  updateCallouts(state, dt);
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.4);
}
