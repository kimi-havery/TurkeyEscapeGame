// Screenshot staging and test hooks for Turkey Escape. The game reads the
// page's query string: ?shot=title|play|kitchen|caught|escaped stages one
// scene for a screenshot, ?seed=N fixes the random stream, ?autoplay=1 lets
// the turkey play itself, and ?debug=1 writes the live state into a hidden
// div the maker can read back from a headless run.

export function readQuery() {
  const params = new URLSearchParams(window.location.search);
  return {
    shot: params.get('shot') || '',
    seed: Number(params.get('seed') || '0') || 0,
    autoplay: params.get('autoplay') === '1',
    debug: params.get('debug') === '1',
    startDistance: Number(params.get('distance') || '0') || 0,
    farmerGap: Number(params.get('farmerGap') || '0') || 0,
  };
}

export function stageForShot(shot, game) {
  if (shot === 'play') {
    game.state = 'playing';
    game.distance = 120;
  } else if (shot === 'kitchen') {
    game.state = 'playing';
    game.distance = 720;
  } else if (shot === 'caught') {
    game.state = 'caught';
    game.distance = 430;
    game.score = 5120;
    game.lives = 0;
  } else if (shot === 'escaped') {
    game.state = 'escaped';
    game.distance = 1000;
    game.score = 12480;
    game.lives = 2;
  } else {
    game.state = 'title';
  }
}

// A simple auto-player: steer toward the nearest corn, jump when a ground
// obstacle is close ahead, duck under a knife that is about to land.
export function autoplayStep(game, input) {
  const turkey = game.turkey;
  let nearestCorn = null;
  let nearestDist = Infinity;
  for (const cob of game.hazards.corn) {
    const d = cob.x - turkey.x;
    if (d > 0 && d < nearestDist) {
      nearestDist = d;
      nearestCorn = cob;
    }
  }
  if (nearestCorn) {
    input.right = nearestCorn.x > turkey.x + 30;
    input.left = nearestCorn.x < turkey.x - 30;
  } else {
    input.right = true;
    input.left = false;
  }
  let dangerAhead = false;
  for (const oven of game.hazards.ovens) {
    const d = oven.x - turkey.x;
    if (d > 0 && d < 170) dangerAhead = true;
  }
  for (const fence of game.hazards.fences) {
    const d = fence.x - turkey.x;
    if (d > 0 && d < 170) dangerAhead = true;
  }
  if (dangerAhead && turkey.onGround) input.jumpPressed = true;
  let knifeOverhead = false;
  for (const knife of game.hazards.knives) {
    if (!knife.landed && Math.abs(knife.x - turkey.x) < 46 && knife.y > 240) {
      knifeOverhead = true;
    }
  }
  input.down = knifeOverhead && turkey.onGround;
}

export function writeDebug(game) {
  let div = document.getElementById('debug');
  if (!div) {
    div = document.createElement('div');
    div.id = 'debug';
    div.style.display = 'none';
    document.body.appendChild(div);
  }
  div.textContent = JSON.stringify({
    state: game.state,
    score: Math.round(game.score),
    distance: Math.round(game.distance),
    lives: game.lives,
    farmerX: Math.round(game.farmer.x),
    turkeyX: Math.round(game.turkey.x),
  });
}
