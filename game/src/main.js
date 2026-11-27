// Turkey Escape: a turkey runs from the farmyard to the kitchen, chased by
// the farmer, dodging ovens and carving knives. One file runs the loop, the
// screens and the scoring; the bird, the farmer, the hazards and the world
// each live in their own module.

import { makeRandom, between } from './random.js';
import {
  unlockAudio,
  toggleMute,
  playJump,
  playCorn,
  playHit,
  playDash,
  playCaught,
  playEscaped,
  playClick,
} from './audio.js';
import {
  makeTurkey,
  turkeyBox,
  turkeyJump,
  turkeyDashTo,
  updateTurkey,
  drawTurkey,
} from './turkey.js';
import { makeFarmer, updateFarmer, knockFarmerBack, drawFarmer } from './farmer.js';
import {
  makeHazards,
  updateHazards,
  checkCollisions,
  drawHazards,
} from './hazards.js';
import { makeWorld, stageFor, drawWorld } from './world.js';
import { makeInput, bindInput, consumePresses } from './input.js';
import { readQuery, stageForShot, autoplayStep, writeDebug } from './shots.js';

const WIDTH = 1280;
const HEIGHT = 720;
const GROUND_Y = 620;
const ESCAPE_DISTANCE = 1000;
const START_LIVES = 3;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const query = readQuery();
const seed = query.seed || Math.floor(Math.random() * 100000);
const rng = makeRandom(seed);

const game = {
  state: 'title',
  score: 0,
  cornEaten: 0,
  distance: 0,
  lives: START_LIVES,
  speed: 5,
  best: 0,
  turkey: makeTurkey(),
  farmer: makeFarmer(),
  hazards: makeHazards(),
  world: makeWorld(rng),
  time: 0,
};

const input = makeInput();
bindInput(input, canvas, {
  onMute: () => toggleMute(),
  onPointer: (x) => handleClick(x),
});

function resetRun() {
  game.state = 'playing';
  game.score = 0;
  game.cornEaten = 0;
  game.distance = query.startDistance || 0;
  game.lives = START_LIVES;
  game.speed = 5;
  game.turkey = makeTurkey();
  game.farmer = makeFarmer();
  game.hazards = makeHazards();
  if (query.farmerGap > 0) game.farmer.x = game.turkey.x - query.farmerGap;
}

function stageSceneForShot(shot) {
  if (shot !== 'play' && shot !== 'kitchen') return;
  const g = game;
  if (shot === 'kitchen') {
    g.hazards.ovens.push({ x: 980, y: GROUND_Y - 74, w: 96, h: 74, passed: false });
    g.hazards.knives.push({ x: 700, y: 240, vy: 480, angle: 0.1, spin: 0.4, landed: false, landTimer: 0 });
    g.hazards.corn.push({ x: 560, y: GROUND_Y - 46, r: 16, taken: false, bob: 0.5 });
    g.hazards.corn.push({ x: 820, y: GROUND_Y - 150, r: 16, taken: false, bob: 2.1 });
    g.farmer.x = 170;
  } else {
    g.hazards.knives.push({ x: 640, y: 180, vy: 460, angle: -0.1, spin: -0.5, landed: false, landTimer: 0 });
    g.hazards.ovens.push({ x: 1020, y: GROUND_Y - 74, w: 96, h: 74, passed: false });
    g.hazards.corn.push({ x: 480, y: GROUND_Y - 46, r: 16, taken: false, bob: 1.2 });
    g.hazards.fences.push({ x: 880, y: GROUND_Y - 44, w: 70, h: 44, passed: false });
    g.farmer.x = 150;
  }
}

function handleClick(x) {
  unlockAudio();
  if (game.state === 'title') {
    playClick();
    resetRun();
    return;
  }
  if (game.state === 'caught' || game.state === 'escaped') {
    playClick();
    resetRun();
    return;
  }
  if (game.state === 'playing') {
    turkeyDashTo(game.turkey, x);
    playDash();
  }
}

function hurtTurkey(kind) {
  const now = performance.now();
  if (now < game.turkey.invincibleUntil) return;
  game.lives -= 1;
  game.turkey.invincibleUntil = now + 2000;
  playHit();
  if (game.lives <= 0) {
    game.state = 'caught';
    playCaught();
    return;
  }
  knockFarmerBack(game.farmer, game.turkey);
  if (kind === 'knife' || kind === 'oven' || kind === 'fence') {
    game.turkey.x = Math.max(140, game.turkey.x - 60);
  }
}

function update(dt, presses) {
  const now = performance.now();
  game.time += dt;
  if (game.state !== 'playing') return;

  if (query.autoplay) autoplayStep(game, input);
  if (presses.jump) {
    if (turkeyJump(game.turkey)) playJump();
  }

  game.speed = 5 + (game.distance / ESCAPE_DISTANCE) * 5;
  const difficulty = game.distance / ESCAPE_DISTANCE;
  const scrollPx = game.speed * 30 * dt;
  const scrollRate = game.speed * 30;
  game.distance += game.speed * dt;

  updateTurkey(game.turkey, input, { minX: 120, maxX: 900 }, dt, now);
  updateFarmer(game.farmer, game.turkey, scrollRate, dt, now);
  updateHazards(game.hazards, rng, dt, scrollPx, difficulty, GROUND_Y, now);

  const box = turkeyBox(game.turkey, GROUND_Y);
  for (const event of checkCollisions(game.hazards, box, now)) {
    if (event.kind === 'corn') {
      game.cornEaten += 1;
      playCorn();
      game.farmer.x -= 40;
    } else {
      hurtTurkey(event.kind);
      if (game.state !== 'playing') break;
    }
  }

  // The farmer catching up is a hit of its own.
  if (game.state === 'playing' && game.farmer.x >= game.turkey.x - 42) {
    hurtTurkey('farmer');
  }

  game.score = Math.floor(game.distance) * 2 + game.cornEaten * 10;

  if (game.distance >= ESCAPE_DISTANCE && game.state === 'playing') {
    game.state = 'escaped';
    game.best = Math.max(game.best, game.score);
    playEscaped();
  }
}

function drawHud() {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 16, 10, 0.55)';
  ctx.fillRect(0, 0, WIDTH, 64);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${game.score}`, 24, 42);
  const stage = stageFor(game.distance);
  ctx.textAlign = 'center';
  ctx.fillText(`${stage.name.toUpperCase()}  ·  ${Math.floor(game.distance)} m / ${ESCAPE_DISTANCE} m`, WIDTH / 2, 42);
  ctx.textAlign = 'right';
  let hearts = '';
  for (let i = 0; i < START_LIVES; i++) hearts += i < game.lives ? '♥ ' : '♡ ';
  ctx.fillStyle = '#ff5a6e';
  ctx.fillText(hearts, WIDTH - 24, 42);
  // Escape progress bar.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.fillRect(440, 52, 400, 6);
  ctx.fillStyle = '#ffd54f';
  ctx.fillRect(440, 52, 400 * Math.min(1, game.distance / ESCAPE_DISTANCE), 6);
  ctx.restore();
}

function drawTitle() {
  ctx.save();
  ctx.fillStyle = 'rgba(30, 20, 8, 0.45)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd54f';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText('TURKEY ESCAPE', WIDTH / 2, 190);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('Thanksgiving Getaway — outrun the farmer, dodge the kitchen!', WIDTH / 2, 240);
  ctx.font = '22px sans-serif';
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText('← → or A / D to run      SPACE to jump      ↓ to duck      CLICK to dash', WIDTH / 2, 300);
  ctx.fillText('Eat corn for points. Jump the ovens and fences. Never let the farmer catch you.', WIDTH / 2, 334);
  ctx.fillText('Reach 1000 m and you are free. M mutes the sound.', WIDTH / 2, 368);
  // Start button.
  const pulse = 1 + Math.sin(performance.now() / 300) * 0.03;
  ctx.save();
  ctx.translate(WIDTH / 2, 460);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#d21f3c';
  ctx.beginPath();
  ctx.roundRect(-200, -34, 400, 68, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('START  (ENTER or CLICK)', 0, 10);
  ctx.restore();
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText('Best this visit: ' + game.best, WIDTH / 2, 560);
  ctx.restore();
}

function drawEnd(escaped) {
  ctx.save();
  ctx.fillStyle = escaped ? 'rgba(20, 60, 20, 0.55)' : 'rgba(60, 10, 10, 0.55)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#8dff9e' : '#ff8a7a';
  ctx.font = 'bold 72px sans-serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', WIDTH / 2, 220);
  ctx.fillStyle = '#fff';
  ctx.font = '28px sans-serif';
  ctx.fillText(
    escaped
      ? 'You made it past Thanksgiving — the kitchen is behind you!'
      : 'The farmer got you… but every turkey deserves a second run.',
    WIDTH / 2,
    280,
  );
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`Score ${game.score}   ·   Distance ${Math.floor(game.distance)} m   ·   Corn ${game.cornEaten}`, WIDTH / 2, 340);
  ctx.fillStyle = '#ffd54f';
  ctx.beginPath();
  ctx.roundRect(WIDTH / 2 - 190, 400, 380, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#3a2408';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('PLAY AGAIN  (R or CLICK)', WIDTH / 2, 442);
  ctx.restore();
}

function draw(dt) {
  const now = performance.now();
  const stage = stageFor(game.distance);
  drawWorld(ctx, game.world, stage, game.distance, dt, WIDTH, HEIGHT, GROUND_Y, now);
  drawHazards(ctx, game.hazards, GROUND_Y, now);
  drawFarmer(ctx, game.farmer, GROUND_Y);
  drawTurkey(ctx, game.turkey, GROUND_Y, now);
  if (game.state === 'playing') {
    drawHud();
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Arrows / WASD move · SPACE jump · ↓ duck · CLICK dash · M mute', WIDTH / 2, HEIGHT - 14);
    ctx.restore();
  } else if (game.state === 'title') {
    drawTitle();
  } else {
    drawHud();
    drawEnd(game.state === 'escaped');
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 1 / 60);
  lastTime = now;
  const presses = consumePresses(input);
  if (game.state === 'title' && (presses.confirm || presses.restart)) {
    unlockAudio();
    playClick();
    resetRun();
  } else if (
    (game.state === 'caught' || game.state === 'escaped') &&
    (presses.restart || presses.confirm)
  ) {
    unlockAudio();
    playClick();
    resetRun();
  }
  update(dt, presses);
  if (query.debug) writeDebug(game);
  draw(dt);
  requestAnimationFrame(frame);
}

let lastTime = performance.now();

// Stage a screenshot scene when the page is opened with ?shot=.
stageForShot(query.shot, game);
if (query.shot === 'title' || query.shot === '') {
  game.farmer.x = 70;
}
if (query.shot === 'caught') {
  game.farmer.x = game.turkey.x - 60;
  game.turkey.facing = -1;
}
if (query.shot === 'escaped') {
  game.farmer.x = game.turkey.x - 420;
}
stageSceneForShot(query.shot);
if (query.debug) writeDebug(game);

frame();
