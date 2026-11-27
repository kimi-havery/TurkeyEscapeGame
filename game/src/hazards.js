// Hazards and pickups for Turkey Escape: falling carving knives, hot ovens,
// fences to jump, and corn to eat. Everything is spawned from the seeded
// random stream and drawn with canvas paths.

import { between } from './random.js';

export function makeHazards() {
  return { knives: [], ovens: [], fences: [], corn: [], spawnTimer: 0 };
}

function spawnKnife(hazards, rng, groundY, difficulty) {
  const x = between(rng, 500, 1240);
  hazards.knives.push({
    x,
    y: -40,
    vy: between(rng, 420, 520) + difficulty * 60,
    angle: between(rng, -0.25, 0.25),
    spin: between(rng, -1.2, 1.2),
    landed: false,
    landTimer: 0,
  });
}

function spawnOven(hazards, rng, groundY) {
  hazards.ovens.push({
    x: 1300,
    y: groundY - 74,
    w: 96,
    h: 74,
    passed: false,
  });
}

function spawnFence(hazards, rng, groundY) {
  hazards.fences.push({
    x: 1300,
    y: groundY - 44,
    w: 70,
    h: 44,
    passed: false,
  });
}

function spawnCorn(hazards, rng, groundY) {
  const high = rng() < 0.45;
  hazards.corn.push({
    x: 1300,
    y: groundY - (high ? 150 : 46),
    r: 16,
    taken: false,
    bob: rng() * Math.PI * 2,
  });
}

export function updateHazards(hazards, rng, dt, scrollPx, difficulty, groundY, now) {
  hazards.spawnTimer -= dt;
  if (hazards.spawnTimer <= 0) {
    const roll = rng();
    if (roll < 0.34) spawnKnife(hazards, rng, groundY, difficulty);
    else if (roll < 0.55) spawnOven(hazards, rng, groundY);
    else if (roll < 0.72) spawnFence(hazards, rng, groundY);
    else spawnCorn(hazards, rng, groundY);
    hazards.spawnTimer = Math.max(0.55, 1.35 - difficulty * 0.28) * (0.7 + rng() * 0.6);
  }

  for (const knife of hazards.knives) {
    if (!knife.landed) {
      knife.y += knife.vy * dt;
      knife.angle += knife.spin * dt;
      if (knife.y >= groundY - 8) {
        knife.y = groundY - 8;
        knife.landed = true;
        knife.landTimer = 0.9;
      }
    } else {
      knife.landTimer -= dt;
    }
  }
  hazards.knives = hazards.knives.filter((k) => k.landTimer > 0 || !k.landed);

  for (const list of [hazards.ovens, hazards.fences, hazards.corn]) {
    for (const item of list) item.x -= scrollPx;
  }
  hazards.ovens = hazards.ovens.filter((o) => o.x > -140);
  hazards.fences = hazards.fences.filter((f) => f.x > -120);
  hazards.corn = hazards.corn.filter((c) => c.x > -60 && !c.taken);
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function checkCollisions(hazards, turkeyBox, now) {
  const events = [];
  for (const knife of hazards.knives) {
    if (knife.landed) continue;
    const kb = { x: knife.x - 12, y: knife.y - 34, w: 24, h: 46 };
    if (boxesOverlap(turkeyBox, kb)) {
      events.push({ kind: 'knife', item: knife });
    }
  }
  for (const oven of hazards.ovens) {
    if (boxesOverlap(turkeyBox, oven)) events.push({ kind: 'oven', item: oven });
  }
  for (const fence of hazards.fences) {
    if (boxesOverlap(turkeyBox, fence)) events.push({ kind: 'fence', item: fence });
  }
  for (const cob of hazards.corn) {
    if (cob.taken) continue;
    const cx = cob.x;
    const cy = cob.y;
    const tx = turkeyBox.x + turkeyBox.w / 2;
    const ty = turkeyBox.y + turkeyBox.h / 2;
    if (Math.hypot(cx - tx, cy - ty) < cob.r + 34) {
      cob.taken = true;
      events.push({ kind: 'corn', item: cob });
    }
  }
  return events;
}

export function drawHazards(ctx, hazards, groundY, now) {
  // Warning shadows under falling knives.
  for (const knife of hazards.knives) {
    if (knife.landed) continue;
    ctx.fillStyle = 'rgba(210, 31, 60, 0.28)';
    ctx.beginPath();
    ctx.ellipse(knife.x, groundY + 4, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Ovens: black boxes with a glowing door.
  for (const oven of hazards.ovens) {
    ctx.fillStyle = '#2b2b2e';
    ctx.fillRect(oven.x, oven.y, oven.w, oven.h);
    ctx.fillStyle = '#44444a';
    ctx.fillRect(oven.x, oven.y - 8, oven.w, 10);
    const glow = 0.55 + Math.sin(now / 240) * 0.25;
    ctx.fillStyle = `rgba(255, 122, 26, ${glow})`;
    ctx.fillRect(oven.x + 14, oven.y + 16, oven.w - 28, 30);
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 3;
    ctx.strokeRect(oven.x + 14, oven.y + 16, oven.w - 28, 30);
    ctx.fillStyle = '#ff5a1f';
    ctx.beginPath();
    ctx.moveTo(oven.x + oven.w / 2 - 12, oven.y + 58);
    ctx.lineTo(oven.x + oven.w / 2, oven.y + 44);
    ctx.lineTo(oven.x + oven.w / 2 + 12, oven.y + 58);
    ctx.closePath();
    ctx.fill();
  }
  // Fences.
  for (const fence of hazards.fences) {
    ctx.fillStyle = '#8b5e34';
    ctx.fillRect(fence.x, fence.y, fence.w, 10);
    ctx.fillRect(fence.x, fence.y + 18, fence.w, 10);
    ctx.fillRect(fence.x + 6, fence.y - 6, 8, 50);
    ctx.fillRect(fence.x + fence.w - 14, fence.y - 6, 8, 50);
  }
  // Corn cobs.
  for (const cob of hazards.corn) {
    const bobY = Math.sin(now / 300 + cob.bob) * 4;
    ctx.save();
    ctx.translate(cob.x, cob.y + bobY);
    ctx.fillStyle = '#2f7d32';
    ctx.beginPath();
    ctx.ellipse(-12, 4, 7, 12, -0.5, 0, Math.PI * 2);
    ctx.ellipse(12, 4, 7, 12, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e6a817';
    for (let row = -1; row <= 1; row++) {
      for (let col = -1; col <= 1; col++) {
        ctx.beginPath();
        ctx.arc(col * 6, row * 9, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  // Falling knives.
  for (const knife of hazards.knives) {
    ctx.save();
    ctx.translate(knife.x, knife.y);
    ctx.rotate(knife.angle);
    if (knife.landed) ctx.globalAlpha = 0.45;
    ctx.fillStyle = '#d7dde8';
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(9, -8);
    ctx.lineTo(4, 6);
    ctx.lineTo(-4, 6);
    ctx.lineTo(-9, -8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(-6, 6, 12, 14);
    ctx.restore();
  }
}
