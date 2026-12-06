// Staged scenes for screenshots: each one sets the room to a fixed moment,
// freezes it at time 3.0 seconds so glints, snow and dust sit still, and the
// main loop paints it twice and reports ready. No loop runs in shot mode.
import { LINES } from './config.js';

function freeze(world) {
  world.time = 3.0;
  world.frozen = true;
}

const SCENES = {
  // The title screen over a fresh, untouched room.
  title(world) {
    world.screen = 'title';
    freeze(world);
  },
  // The drawer opened, oil in the pocket, the clock examined, Wren standing
  // at the clock with its line showing.
  workshop(world) {
    world.screen = 'play';
    world.drawerOpen = true;
    world.inventory.oil = true;
    world.examined = true;
    world.wren.x = 640;
    world.dialogue = { speaker: 'Wren', text: LINES.clockExamine };
    freeze(world);
  },
  // The gears oiled, the key in the pocket, Wren at the owl while he keeps
  // his promise.
  owl(world) {
    world.screen = 'play';
    world.drawerOpen = true;
    world.oiled = true;
    world.hasKey = true;
    world.inventory.key = true;
    world.wren.x = 890;
    world.dialogue = { speaker: 'Archimedes', text: LINES.owlPromise };
    freeze(world);
  },
  // The clock wound and chiming, dawn over Bramblewick, the win screen up.
  chimed(world) {
    world.screen = 'play';
    world.drawerOpen = true;
    world.oiled = true;
    world.hasKey = true;
    world.inventory.key = true;
    world.wound = true;
    world.woundAt = 3.0;
    world.screen = 'win';
    freeze(world);
  },
};

export function stageShot(world, name) {
  const scene = SCENES[name];
  if (!scene) return false;
  scene(world);
  return true;
}
