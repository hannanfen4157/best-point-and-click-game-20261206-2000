// The Clockmaker's Apprentice — boot and the one loop. The game runs on a
// fixed 1/60 s step so the walk, the winding and the pendulum never depend
// on the frame rate. ?seed=N fixes the room's seed; ?shot=<name>&seed=N
// stages a scene instead of running the loop.
import { CANVAS_W, CANVAS_H, STEP, WALK_SPEED, WALK_MIN_X, WALK_MAX_X, OBJECTIVE } from './config.js';
import { createWorld, step, drainEvents } from './world.js';
import { draw } from './render.js';
import { attachInput, attachKeyboard, walkDirection } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 1;
const shot = params.get('shot');
const world = createWorld(seed);
const audio = createAudio();

function announce(text) {
  statusEl.textContent = text;
}

function announceScreen() {
  if (world.screen === 'title') {
    announce("The Clockmaker's Apprentice. Click or press Enter to begin.");
  } else if (world.screen === 'play') {
    announce('Playing. Objective: ' + OBJECTIVE);
  } else if (world.screen === 'win') {
    announce('The Great Clock chimes midnight — and keeps chiming. Dawn breaks over Bramblewick. The town\'s time is saved.');
  }
}

const ui = attachInput(canvas, world, audio, announceScreen);
const keys = attachKeyboard(world, audio, announceScreen);

// Letterbox the 1280x800 canvas into the window, keeping its shape.
function fitCanvas() {
  const scale = Math.min(window.innerWidth / CANVAS_W, window.innerHeight / CANVAS_H);
  canvas.style.width = Math.floor(CANVAS_W * scale) + 'px';
  canvas.style.height = Math.floor(CANVAS_H * scale) + 'px';
  canvas.style.left = Math.floor((window.innerWidth - CANVAS_W * scale) / 2) + 'px';
  canvas.style.top = Math.floor((window.innerHeight - CANVAS_H * scale) / 2) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

let lastDialogue = null;
function handleEvents() {
  const events = drainEvents(world);
  for (const event of events) {
    if (event === 'pickup') audio.pickup();
    else if (event === 'hoot') audio.hoot();
    else if (event === 'chime') {
      audio.chime();
      audio.tickStart();
    } else if (event === 'win') announceScreen();
  }
  if (world.dialogue !== lastDialogue) {
    lastDialogue = world.dialogue;
    if (world.dialogue) announce(world.dialogue.speaker + ': ' + world.dialogue.text);
  }
}

if (shot) {
  // Staged scene: paint it twice, report ready, run no loop.
  if (stageShot(world, shot)) {
    announceScreen();
    draw(ctx, world, ui);
    draw(ctx, world, ui);
    window.__shotReady = true;
  } else {
    announce('Unknown shot: ' + shot);
  }
} else {
  announceScreen();
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const elapsed = Math.min(0.25, (now - last) / 1000);
    last = now;
    acc += elapsed;
    while (acc >= STEP) {
      // Held arrow keys walk Wren; a click target wins over the keys.
      if (world.screen === 'play' && world.wren.targetX === null) {
        const dir = walkDirection(keys);
        if (dir !== 0) {
          world.wren.x = Math.max(WALK_MIN_X, Math.min(WALK_MAX_X, world.wren.x + dir * WALK_SPEED * STEP));
          world.wren.facing = dir;
          world.wren.walking = true;
        } else {
          world.wren.walking = false;
        }
      }
      step(world, STEP);
      acc -= STEP;
    }
    handleEvents();
    draw(ctx, world, ui);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
