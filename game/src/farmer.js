// The farmer: he chases the turkey from behind the screen, searches when he
// loses it, and corners it when the turkey slows down. All art is canvas.

export function makeFarmer() {
  return {
    x: -40,
    y: 0,
    speed: 0,
    mood: 'chasing', // chasing | searching | cornered
    searchTimer: 0,
    stride: 0,
  };
}

export function farmerBox(farmer) {
  return { x: farmer.x - 26, y: farmer.y + 4, w: 52, h: 108 };
}

export function updateFarmer(farmer, turkey, scrollSpeed, dt, now) {
  // The farmer creeps in at a steady pace and hurries when he is far behind,
  // but he can never outrun a turkey that keeps fleeing: running right holds
  // him off, standing still or getting hurt lets him close in.
  const gap = turkey.x - farmer.x;
  let want = 50 + Math.max(0, gap - 200) * 0.9;
  want = Math.min(want, 340);
  farmer.speed += (want - farmer.speed) * Math.min(1, dt * 2);
  farmer.x += farmer.speed * dt;
  farmer.stride += dt * 9;

  if (gap < 130) {
    farmer.mood = 'cornered';
  } else if (gap > 520) {
    farmer.mood = 'searching';
    farmer.searchTimer = now;
  } else {
    farmer.mood = 'chasing';
  }
}

export function knockFarmerBack(farmer, turkey) {
  farmer.x = turkey.x - 300;
  farmer.speed = 0;
  farmer.mood = 'searching';
}

export function drawFarmer(ctx, farmer, groundY) {
  const x = farmer.x;
  const y = groundY;
  const swing = Math.sin(farmer.stride) * 6;
  ctx.save();
  ctx.translate(x, y);
  // Legs, mid-stride.
  ctx.strokeStyle = '#3b4a6b';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-8, -52);
  ctx.lineTo(-8 + swing, 0);
  ctx.moveTo(8, -52);
  ctx.lineTo(8 - swing, 0);
  ctx.stroke();
  // Overalls.
  ctx.fillStyle = '#3b4a6b';
  ctx.fillRect(-18, -96, 36, 48);
  // Plaid shirt.
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(-20, -118, 40, 26);
  ctx.strokeStyle = '#7b241c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, -108);
  ctx.lineTo(20, -108);
  ctx.moveTo(-6, -118);
  ctx.lineTo(-6, -92);
  ctx.moveTo(8, -118);
  ctx.lineTo(8, -92);
  ctx.stroke();
  // Arms, one holding the pitchfork.
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-18, -112);
  ctx.lineTo(-30, -84);
  ctx.moveTo(18, -112);
  ctx.lineTo(34, -88);
  ctx.stroke();
  // Pitchfork.
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(34, -88);
  ctx.lineTo(52, -150);
  ctx.stroke();
  ctx.strokeStyle = '#c0c0c0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(52, -150);
  ctx.lineTo(46, -166);
  ctx.moveTo(52, -150);
  ctx.lineTo(54, -167);
  ctx.moveTo(52, -150);
  ctx.lineTo(60, -165);
  ctx.stroke();
  // Head and straw hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -132, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(0, -142, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, -158, 26, 16);
  ctx.fillStyle = '#7b241c';
  ctx.fillRect(-13, -146, 26, 4);
  // Angry eyes.
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(2, -136);
  ctx.lineTo(10, -133);
  ctx.moveTo(16, -136);
  ctx.lineTo(10, -133);
  ctx.stroke();
  // Shout lines when he is close.
  if (farmer.mood === 'cornered') {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('!', 30, -160);
  }
  ctx.restore();
}
