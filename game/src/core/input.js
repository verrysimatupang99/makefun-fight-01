import { PLAYER_CONTROLS } from '../config.js';

const GAME_CODES = new Set([
  'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG', 'KeyH', 'KeyR', 'KeyT',
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyJ', 'KeyK', 'KeyL', 'KeyU', 'KeyI',
  'Backquote', 'Tab', 'Enter', 'Space', 'Escape', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'
]);

export class KeyboardInput {
  constructor(target = window) {
    this.down = new Set();
    this.pressed = new Set();
    this.released = new Set();
    this.lastPressFrame = new Map();
    this.frame = 0;
    target.addEventListener('keydown', (event) => {
      if (GAME_CODES.has(event.code)) event.preventDefault();
      if (!this.down.has(event.code)) {
        this.pressed.add(event.code);
        this.lastPressFrame.set(event.code, this.frame);
      }
      this.down.add(event.code);
    });
    target.addEventListener('keyup', (event) => {
      if (GAME_CODES.has(event.code)) event.preventDefault();
      this.down.delete(event.code);
      this.released.add(event.code);
    });
    target.addEventListener('blur', () => {
      this.down.clear();
      this.pressed.clear();
      this.released.clear();
    });
  }

  beginFrame() {
    this.frame++;
  }

  endFrame() {
    this.pressed.clear();
    this.released.clear();
  }

  isDown(code) {
    return this.down.has(code);
  }

  wasPressed(code) {
    return this.pressed.has(code);
  }
}

export class MouseInput {
  constructor(canvas) {
    this.x = 0;
    this.y = 0;
    this.down = false;
    this.clicked = false;
    this.clickX = 0;
    this.clickY = 0;
    const update = (event) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = 1280 / rect.width;
      const scaleY = 720 / rect.height;
      this.x = (event.clientX - rect.left) * scaleX;
      this.y = (event.clientY - rect.top) * scaleY;
    };
    canvas.addEventListener('pointermove', update);
    canvas.addEventListener('pointerdown', (event) => {
      update(event);
      this.down = true;
      this.clicked = true;
      this.clickX = this.x;
      this.clickY = this.y;
      canvas.setPointerCapture?.(event.pointerId);
    });
    canvas.addEventListener('pointerup', () => {
      this.down = false;
    });
  }

  endFrame() {
    this.clicked = false;
  }
}

export function readPlayerControls(keyboard, playerIndex) {
  const c = PLAYER_CONTROLS[playerIndex];
  return {
    left: keyboard.isDown(c.left),
    right: keyboard.isDown(c.right),
    jump: keyboard.isDown(c.jump),
    crouch: keyboard.isDown(c.crouch),
    quick: keyboard.isDown(c.quick),
    strong: keyboard.isDown(c.strong),
    art: keyboard.isDown(c.art),
    parry: keyboard.isDown(c.parry),
    throw: keyboard.isDown(c.throw),
    leftPressed: keyboard.wasPressed(c.left),
    rightPressed: keyboard.wasPressed(c.right),
    jumpPressed: keyboard.wasPressed(c.jump),
    crouchPressed: keyboard.wasPressed(c.crouch),
    quickPressed: keyboard.wasPressed(c.quick),
    strongPressed: keyboard.wasPressed(c.strong),
    artPressed: keyboard.wasPressed(c.art),
    parryPressed: keyboard.wasPressed(c.parry),
    throwPressed: keyboard.wasPressed(c.throw)
  };
}

export function pushBufferedAction(buffer, action, direction, frame, lifetime = 10) {
  buffer.push({ action, direction, frame, expires: frame + lifetime, consumed: false });
  if (buffer.length > 8) buffer.shift();
}

export function newestUsableAction(buffer, frame) {
  for (let i = buffer.length - 1; i >= 0; i--) {
    const entry = buffer[i];
    if (!entry.consumed && entry.expires >= frame) return entry;
  }
  return null;
}

export function consumeAction(entry) {
  if (entry) entry.consumed = true;
}

export function rememberInput(history, label, frame) {
  history.push({ label, frame });
  while (history.length > 12) history.shift();
}
