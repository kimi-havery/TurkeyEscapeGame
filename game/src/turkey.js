// The turkey: a farm bird that runs, jumps and dashes. All art is drawn with
// canvas paths, nothing is loaded from a file.

export const TURKEY_WIDTH = 78;
export const TURKEY_HEIGHT = 64;

export function makeTurkey() {
  return {
    x: 300,
    y: 0, // jump height above the ground, 0 = standing on it
    vy: 0,
    onGround: true,
    ducking: false,
    facing: 1,
    runCycle: 0,
    invincibleUntil: 0,
    dashUntil: 0,
    dashTarget: null,
  };
}

export function turkeyBox(turkey, groundY) {
  const feetY = groundY - turkey.y;
  if (turkey.ducking) {
    return {
      x: turkey.x - TURKEY_WIDTH / 2 + 8,
      y: feetY - 34,
      w: TURKEY_WIDTH - 16,
      h: 30,
    };
  }
  return {
    x: turkey.x - TURKEY_WIDTH / 2 + 8,
    y: feetY - 56,
    w: TURKEY_WIDTH - 16,
    h: 52,
  };
}

export function turkeyJump(turkey) {
  if (!turkey.onGround) return false;
  turkey.vy = -11.5;
  turkey.onGround = false;
  return true;
}

export function turkeyDashTo(turkey, tx) {
  turkey.dashTarget = { x: tx };
  turkey.dashUntil = performance.now() + 350;
}

export function updateTurkey(turkey, input, bounds, dt, now) {
  const speed = 330 * dt;
  let moved = false;
  if (input.left) {
    turkey.x -= speed;
    turkey.facing = -1;
    moved = true;
  }
  if (input.right) {
    turkey.x += speed;
    turkey.facing = 1;
    moved = true;
  }
  // Down ducks under falling knives; it only works on the ground.
  turkey.ducking = Boolean(input.down) && turkey.onGround;
  if (turkey.dashTarget && now < turkey.dashUntil) {
    const dx = turkey.dashTarget.x - turkey.x;
    const dist = Math.abs(dx);
    if (dist > 12) {
      turkey.x += (dx / dist) * 620 * dt;
      turkey.facing = dx >= 0 ? 1 : -1;
      moved = true;
    } else {
      turkey.dashTarget = null;
    }
  }
  if (now >= turkey.dashUntil) turkey.dashTarget = null;

  turkey.x = Math.max(bounds.minX, Math.min(bounds.maxX, turkey.x));

  if (!turkey.onGround) {
    turkey.vy += 0.55;
    turkey.y -= turkey.vy;
    if (turkey.y <= 0) {
      turkey.y = 0;
      turkey.vy = 0;
      turkey.onGround = true;
    }
  }
  if (moved) turkey.runCycle += dt * 11;
}

export function drawTurkey(ctx, turkey, groundY, now) {
  const x = turkey.x;
  const y = groundY - turkey.y;
  const bob = turkey.onGround ? Math.sin(turkey.runCycle) * 3 : 0;
  const blink = now < turkey.invincibleUntil && Math.floor(now / 120) % 2 === 0;
  ctx.save();
  ctx.translate(x, y + bob);
  if (blink) ctx.globalAlpha = 0.35;
  if (turkey.ducking) ctx.scale(1.25, 0.62);
  ctx.scale(turkey.facing, 1);

  // Tail feathers, fanned behind the body.
  const featherColors = ['#b5651d', '#d2691e', '#a0522d', '#cd853f', '#8b4513'];
  for (let i = 0; i < 5; i++) {
    const angle = -0.9 + i * 0.45;
    ctx.save();
    ctx.translate(-26, -34);
    ctx.rotate(angle);
    ctx.fillStyle = featherColors[i];
    ctx.beginPath();
    ctx.ellipse(0, -20, 9, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4e3c2';
    ctx.beginPath();
    ctx.ellipse(0, -38, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body.
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.ellipse(0, -26, 34, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(-4, -24, 20, 13, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.strokeStyle = '#e8912d';
  ctx.lineWidth = 4;
  const legSwing = Math.sin(turkey.runCycle) * 8;
  ctx.beginPath();
  ctx.moveTo(-8, -4);
  ctx.lineTo(-8 + legSwing, 2);
  ctx.moveTo(8, -4);
  ctx.lineTo(8 - legSwing, 2);
  ctx.stroke();
  // Neck and head.
  ctx.fillStyle = '#a0662c';
  ctx.beginPath();
  ctx.ellipse(26, -46, 9, 16, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a05b';
  ctx.beginPath();
  ctx.arc(30, -62, 13, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#ff8c00';
  ctx.beginPath();
  ctx.moveTo(40, -64);
  ctx.lineTo(54, -60);
  ctx.lineTo(40, -56);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#d21f3c';
  ctx.beginPath();
  ctx.ellipse(44, -54, 4, 7, 0.4, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(33, -65, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
