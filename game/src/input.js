// Keyboard and mouse input for Turkey Escape. Arrow keys and WASD move,
// Space or Up jumps, Down ducks, a click dashes, M mutes, R restarts.

export function makeInput() {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    jumpPressed: false,
    confirmPressed: false,
    restartPressed: false,
    clickX: null,
    clickY: null,
  };
}

const KEY_MAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
};

export function bindInput(input, canvas, callbacks) {
  window.addEventListener('keydown', (event) => {
    const field = KEY_MAP[event.code];
    if (field) {
      input[field] = true;
      event.preventDefault();
    }
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      if (!event.repeat) input.jumpPressed = true;
      event.preventDefault();
    }
    if (event.code === 'Enter') input.confirmPressed = true;
    if (event.code === 'KeyR') input.restartPressed = true;
    if (event.code === 'KeyM' && !event.repeat && callbacks.onMute) callbacks.onMute();
  });
  window.addEventListener('keyup', (event) => {
    const field = KEY_MAP[event.code];
    if (field) input[field] = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.clickX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    input.clickY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    if (callbacks.onPointer) callbacks.onPointer(input.clickX, input.clickY);
  });
  window.addEventListener('blur', () => {
    input.left = false;
    input.right = false;
    input.up = false;
    input.down = false;
  });
}

export function consumePresses(input) {
  const out = {
    jump: input.jumpPressed,
    confirm: input.confirmPressed,
    restart: input.restartPressed,
    clickX: input.clickX,
    clickY: input.clickY,
  };
  input.jumpPressed = false;
  input.confirmPressed = false;
  input.restartPressed = false;
  input.clickX = null;
  input.clickY = null;
  return out;
}
