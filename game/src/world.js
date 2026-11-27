// The world: three stages from the farmyard to the kitchen, parallax scenery
// and falling autumn leaves. Everything is drawn, nothing is loaded.

export const STAGE_FARMYARD = { name: 'Farmyard', from: 0, to: 300 };
export const STAGE_BARN = { name: 'Barn', from: 300, to: 650 };
export const STAGE_KITCHEN = { name: 'Kitchen', from: 650, to: 1000 };

export function stageFor(distance) {
  if (distance < STAGE_BARN.from) return STAGE_FARMYARD;
  if (distance < STAGE_KITCHEN.from) return STAGE_BARN;
  return STAGE_KITCHEN;
}

export function makeWorld(rng) {
  const leaves = [];
  for (let i = 0; i < 26; i++) {
    leaves.push({
      x: rng() * 1280,
      y: rng() * 720,
      size: 5 + rng() * 7,
      speed: 24 + rng() * 30,
      sway: rng() * Math.PI * 2,
      color: ['#d2691e', '#e6a817', '#b03a2e', '#cd853f'][i % 4],
    });
  }
  return { leaves, fenceOffset: 0, cloudOffset: 0 };
}

function drawSky(ctx, stage, width, height) {
  let top;
  let bottom;
  if (stage.name === 'Kitchen') {
    top = '#f7e8c9';
    bottom = '#e8c89a';
  } else if (stage.name === 'Barn') {
    top = '#f2a65a';
    bottom = '#f7d08a';
  } else {
    top = '#7ec8e3';
    bottom = '#fde9b8';
  }
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
}

function drawSun(ctx, stage) {
  if (stage.name === 'Kitchen') return;
  ctx.fillStyle = '#ffd54f';
  ctx.beginPath();
  ctx.arc(1120, 90, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 213, 79, 0.35)';
  ctx.beginPath();
  ctx.arc(1120, 90, 62, 0, Math.PI * 2);
  ctx.fill();
}

function drawClouds(ctx, offset) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 4; i++) {
    const x = ((i * 340 + offset) % 1500) - 120;
    const y = 60 + i * 42;
    ctx.beginPath();
    ctx.ellipse(x, y, 62, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 40, y + 6, 44, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDistantFarm(ctx, stage, offset, groundY) {
  if (stage.name === 'Kitchen') return;
  // Barn in the distance.
  const barnX = 240 - (offset % 900);
  ctx.fillStyle = '#a93226';
  ctx.fillRect(barnX, groundY - 190, 170, 120);
  ctx.fillStyle = '#7b241c';
  ctx.beginPath();
  ctx.moveTo(barnX - 12, groundY - 190);
  ctx.lineTo(barnX + 85, groundY - 250);
  ctx.lineTo(barnX + 182, groundY - 190);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7e8c9';
  ctx.fillRect(barnX + 66, groundY - 120, 38, 50);
  // Farmhouse.
  const houseX = 900 - (offset % 1100);
  ctx.fillStyle = '#f5f0e1';
  ctx.fillRect(houseX, groundY - 150, 150, 80);
  ctx.fillStyle = '#5d4037';
  ctx.beginPath();
  ctx.moveTo(houseX - 10, groundY - 150);
  ctx.lineTo(houseX + 75, groundY - 200);
  ctx.lineTo(houseX + 160, groundY - 150);
  ctx.closePath();
  ctx.fill();
}

function drawKitchenInterior(ctx, groundY, width) {
  // Tiled wall, a counter and hanging pots: the turkey has run indoors.
  ctx.fillStyle = '#e8dcc8';
  ctx.fillRect(0, 0, width, groundY - 70);
  ctx.strokeStyle = '#d5c5a8';
  ctx.lineWidth = 2;
  for (let y = 20; y < groundY - 70; y += 46) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  for (let x = 0; x < width; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, groundY - 70);
    ctx.stroke();
  }
  // Hanging pots.
  for (let i = 0; i < 4; i++) {
    const x = 180 + i * 300;
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 60);
    ctx.stroke();
    ctx.fillStyle = '#4a4a52';
    ctx.beginPath();
    ctx.arc(x, 84, 26, 0, Math.PI);
    ctx.fill();
  }
  // Counter along the back.
  ctx.fillStyle = '#8b5e34';
  ctx.fillRect(0, groundY - 96, width, 26);
  ctx.fillStyle = '#a06a3c';
  ctx.fillRect(0, groundY - 70, width, 8);
}

function drawGround(ctx, stage, offset, groundY, width, height) {
  if (stage.name === 'Kitchen') {
    ctx.fillStyle = '#c9a876';
    ctx.fillRect(0, groundY, width, height - groundY);
    ctx.strokeStyle = '#a98f66';
    ctx.lineWidth = 2;
    for (let x = -((offset * 0.5) % 80); x < width; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, groundY);
      ctx.lineTo(x - 20, height);
      ctx.stroke();
    }
    return;
  }
  ctx.fillStyle = stage.name === 'Barn' ? '#c98f4e' : '#7fb069';
  ctx.fillRect(0, groundY, width, height - groundY);
  ctx.fillStyle = stage.name === 'Barn' ? '#b57a3e' : '#6a9e58';
  ctx.fillRect(0, groundY, width, 10);
  // Fence posts scrolling past.
  ctx.fillStyle = '#8b5e34';
  for (let x = -((offset) % 160); x < width; x += 160) {
    ctx.fillRect(x, groundY - 52, 10, 52);
  }
  ctx.fillRect(0, groundY - 46, width, 8);
}

export function drawWorld(ctx, world, stage, distance, dt, width, height, groundY, now) {
  drawSky(ctx, stage, width, height);
  if (stage.name !== 'Kitchen') {
    drawSun(ctx, stage);
    drawClouds(ctx, world.cloudOffset);
    drawDistantFarm(ctx, stage, distance * 8, groundY);
  } else {
    drawKitchenInterior(ctx, groundY, width);
  }
  drawGround(ctx, stage, distance * 30, groundY, width, height);
  // Leaves drift down.
  for (const leaf of world.leaves) {
    leaf.y += leaf.speed * dt;
    leaf.x += Math.sin(now / 900 + leaf.sway) * 22 * dt;
    if (leaf.y > height) {
      leaf.y = -12;
      leaf.x = Math.random() * width;
    }
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(Math.sin(now / 700 + leaf.sway) * 0.8);
    ctx.fillStyle = leaf.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, leaf.size, leaf.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  world.cloudOffset = (world.cloudOffset + dt * 12) % 1500;
}
