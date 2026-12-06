// The Clockmaker's Apprentice — mouse and keyboard. The canvas is letterboxed
// inside the window, so every pointer position is mapped back into the
// 1280x800 game space before it is tested against hotspots or the floor.
import { CANVAS_W, CANVAS_H, FLOOR_Y, HOTSPOTS, ITEMS } from './config.js';
import {
  clickAt,
  useNearest,
  readItem,
  dismissDialogue,
  startGame,
  restartGame,
} from './world.js';

function toGame(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / CANVAS_W, rect.height / CANVAS_H);
  const offsetX = (rect.width - CANVAS_W * scale) / 2;
  const offsetY = (rect.height - CANVAS_H * scale) / 2;
  return {
    x: (clientX - rect.left - offsetX) / scale,
    y: (clientY - rect.top - offsetY) / scale,
  };
}

function hotspotAtPoint(x, y) {
  for (const spot of HOTSPOTS) {
    const r = spot.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return spot;
  }
  return null;
}

// Inventory slot hit test: three slots starting at x=130, 240 px apart,
// in the strip at the bottom of the canvas.
function slotAtPoint(x, y) {
  if (y < 728 || y > 788) return 0;
  for (let i = 0; i < ITEMS.length; i++) {
    const sx = 130 + i * 240;
    if (x >= sx && x <= sx + 220) return i + 1;
  }
  return 0;
}

export function attachInput(canvas, world, audio, onScreenChange) {
  const ui = { hover: null };
  let mouse = { x: 0, y: 0 };

  function updateHover() {
    const spot = world.screen === 'play' ? hotspotAtPoint(mouse.x, mouse.y) : null;
    ui.hover = spot ? spot.id : null;
    canvas.style.cursor = spot ? 'pointer' : 'default';
  }

  canvas.addEventListener('mousemove', (event) => {
    mouse = toGame(canvas, event.clientX, event.clientY);
    updateHover();
  });

  canvas.addEventListener('click', (event) => {
    audio.unlock();
    const point = toGame(canvas, event.clientX, event.clientY);
    if (world.screen === 'title') {
      startGame(world);
      audio.click();
      onScreenChange();
      return;
    }
    if (world.screen === 'win') {
      restartGame(world);
      audio.click();
      onScreenChange();
      return;
    }
    const slot = slotAtPoint(point.x, point.y);
    if (slot > 0) {
      if (readItem(world, slot)) audio.click();
      return;
    }
    const spot = hotspotAtPoint(point.x, point.y);
    if (spot) {
      audio.click();
      clickAt(world, point.x, point.y);
      return;
    }
    if (point.y >= FLOOR_Y - 40) {
      clickAt(world, point.x, point.y);
    }
  });
  return ui;
}

// ---- keyboard ----

// Arrow keys / WASD walk, Enter or Space confirms, Esc dismisses a line,
// keys 1–3 read the pocket's objects aloud. The key state is shared with the
// main loop, which turns held keys into walking each fixed step.
export function attachKeyboard(world, audio, onScreenChange) {
  const keys = new Set();
  const handled = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ']);

  window.addEventListener('keydown', (event) => {
    if (handled.has(event.key)) event.preventDefault();
    if (event.repeat) return;
    keys.add(event.key);
    audio.unlock();
    if (event.key === 'Enter' || event.key === ' ') {
      if (world.screen === 'title') {
        startGame(world);
        audio.click();
        onScreenChange();
      } else if (world.screen === 'win') {
        restartGame(world);
        audio.click();
        onScreenChange();
      } else if (useNearest(world)) {
        audio.click();
      }
      return;
    }
    if (event.key === 'Escape') {
      dismissDialogue(world);
      return;
    }
    if (world.screen === 'play' && ['1', '2', '3'].includes(event.key)) {
      if (readItem(world, Number(event.key))) audio.click();
    }
  });

  window.addEventListener('keyup', (event) => {
    keys.delete(event.key);
  });

  return keys;
}

// Direction from the held keys: -1 left, +1 right, 0 still. Up/down do not
// walk — the room is one floor, and the floor is where Wren walks.
export function walkDirection(keys) {
  const left = keys.has('ArrowLeft') || keys.has('a') || keys.has('A');
  const right = keys.has('ArrowRight') || keys.has('d') || keys.has('D');
  if (left && !right) return -1;
  if (right && !left) return 1;
  return 0;
}
