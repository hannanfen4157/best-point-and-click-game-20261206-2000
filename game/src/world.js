// The Clockmaker's Apprentice — room state, the puzzle chain, dialogue and
// stepping. The world knows nothing about the canvas: it takes fixed 1/60 s
// steps, moves Wren, drips the oil, counts the winding down and hands the
// loop a list of events (sounds, the win) for each step.
import {
  FLOOR_Y,
  WALK_SPEED,
  STEP,
  WIND_SECONDS,
  USE_RANGE,
  WALK_MIN_X,
  WALK_MAX_X,
  HOTSPOTS,
  ITEMS,
  LINES,
} from './config.js';
import { mulberry32 } from './random.js';

export function createWorld(seed = 1) {
  const rng = mulberry32(seed);
  const snow = [];
  for (let i = 0; i < 90; i++) {
    snow.push({
      x: rng.next() * 248,
      y: rng.next() * 320,
      r: 1 + rng.next() * 2.2,
      fall: 14 + rng.next() * 26,
      sway: 6 + rng.next() * 14,
      phase: rng.next() * Math.PI * 2,
    });
  }
  const dust = [];
  for (let i = 0; i < 40; i++) {
    dust.push({
      x: 120 + rng.next() * 1040,
      y: 120 + rng.next() * 480,
      r: 0.8 + rng.next() * 1.6,
      drift: 3 + rng.next() * 7,
      phase: rng.next() * Math.PI * 2,
    });
  }

  const world = {
    seed,
    screen: 'title', // 'title' | 'play' | 'win'
    time: 0,
    frozen: false,
    wren: { x: 200, facing: 1, walking: false, targetX: null, pending: null },
    drawerOpen: false,
    examined: false,
    oiled: false,
    hasKey: false,
    wound: false,
    woundAt: null,
    winding: 0, // seconds left while the key is turning, 0 when idle
    inventory: { note: true, oil: false, key: false },
    dialogue: null, // { speaker, text }
    snow,
    dust,
    events: [],
  };
  return world;
}

// Minutes past twelve shown on the clock face. Stopped at twelve until the
// key is turned; afterwards the minute hand creeps forward, one minute every
// two seconds, and rests at twelve past.
export function minutesPast(world) {
  if (!world.wound || world.woundAt === null) return 0;
  return Math.min(12, (world.time - world.woundAt) * 0.5);
}

// The pendulum hangs dead still until the clock is wound, then swings.
export function pendulumAngle(world) {
  if (!world.wound) return 0;
  return Math.sin((world.time - world.woundAt) * Math.PI * 1.1) * 0.16;
}

function setDialogue(world, speaker, text) {
  world.dialogue = { speaker, text };
}

function nearestHotspot(world) {
  let best = null;
  let bestDist = Infinity;
  for (const spot of HOTSPOTS) {
    const d = Math.abs(world.wren.x - spot.stand);
    if (d < bestDist) {
      bestDist = d;
      best = spot;
    }
  }
  return bestDist <= USE_RANGE ? best : null;
}

function hotspotAt(world, x, y) {
  for (const spot of HOTSPOTS) {
    const r = spot.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return spot;
  }
  return null;
}

// ---- actions ----

// Walk to a hotspot's stand point, then fire it on arrival.
export function walkToHotspot(world, spot) {
  world.wren.targetX = spot.stand;
  world.wren.pending = spot.id;
  world.events.push('walk');
}

export function walkToPoint(world, x) {
  world.wren.targetX = Math.max(WALK_MIN_X, Math.min(WALK_MAX_X, x));
  world.wren.pending = null;
}

// What happens when Wren arrives at a hotspot and uses it. The puzzle chain
// runs in order: examine the clock, oil the gears, ask the owl, wind the key.
export function fireHotspot(world, id) {
  if (world.screen !== 'play') return;
  if (id === 'clock') {
    if (world.wound) return; // wound already: nothing new to say
    if (world.inventory.oil) {
      world.inventory.oil = false;
      world.oiled = true;
      setDialogue(world, 'Wren', LINES.oiling);
      world.events.push('oil');
      return;
    }
    if (!world.examined) {
      world.examined = true;
      setDialogue(world, 'Wren', LINES.clockExamine);
      return;
    }
    if (!world.oiled) {
      setDialogue(world, 'Wren', LINES.clockRusty);
      return;
    }
    if (!world.hasKey) {
      setDialogue(world, 'Wren', LINES.clockOiledNoKey);
      return;
    }
    world.winding = WIND_SECONDS;
    setDialogue(world, 'Wren', LINES.winding);
    world.events.push('wind');
    return;
  }
  if (id === 'drawer') {
    if (!world.drawerOpen) {
      world.drawerOpen = true;
      world.inventory.oil = true;
      setDialogue(world, 'Wren', LINES.drawerFirst);
      world.events.push('pickup');
    } else {
      setDialogue(world, 'Wren', LINES.drawerAgain);
    }
    return;
  }
  if (id === 'owl') {
    if (!world.oiled) {
      setDialogue(world, 'Archimedes', LINES.owlRefuse);
      world.events.push('hoot');
      return;
    }
    if (!world.hasKey) {
      world.hasKey = true;
      world.inventory.key = true;
      setDialogue(world, 'Archimedes', LINES.owlPromise);
      world.events.push('pickup');
      world.events.push('hoot');
      return;
    }
    setDialogue(world, 'Archimedes', LINES.owlAfter);
    world.events.push('hoot');
    return;
  }
  if (id === 'window') {
    setDialogue(world, 'Wren', world.wound ? LINES.windowDawn : LINES.windowNight);
    return;
  }
  if (id === 'bench') {
    setDialogue(world, 'Wren', LINES.bench);
    return;
  }
}

// Enter / Space: use the nearest hotspot, if one is close enough.
export function useNearest(world) {
  const spot = nearestHotspot(world);
  if (!spot) return false;
  walkToHotspot(world, spot);
  return true;
}

// Read a pocket object aloud. Slots are 1-based, in ITEMS order.
export function readItem(world, slot) {
  const item = ITEMS[slot - 1];
  if (!item) return false;
  if (!world.inventory[item.id]) return false;
  setDialogue(world, 'Pocket', item.blurb);
  return true;
}

export function dismissDialogue(world) {
  world.dialogue = null;
}

export function startGame(world) {
  world.screen = 'play';
  world.dialogue = null;
}

export function restartGame(world) {
  const fresh = createWorld(world.seed);
  fresh.screen = 'play';
  Object.assign(world, fresh);
  world.events.length = 0;
}

// Click handling: a hotspot starts a walk-and-use, the floor starts a walk,
// an inventory slot reads the object in it. Returns what was clicked.
export function clickAt(world, x, y) {
  if (world.screen !== 'play') return 'screen';
  const spot = hotspotAt(world, x, y);
  if (spot) {
    walkToHotspot(world, spot);
    return spot.id;
  }
  if (y >= FLOOR_Y - 40 && y <= FLOOR_Y + 90) {
    walkToPoint(world, x);
    return 'floor';
  }
  return 'none';
}

// ---- stepping ----

// One fixed 1/60 s step. Walks Wren toward her target, fires a pending
// hotspot action on arrival, and counts the winding down to the chime.
export function step(world, dt = STEP) {
  if (world.frozen) return;
  world.time += dt;
  const wren = world.wren;
  if (wren.targetX !== null) {
    const dx = wren.targetX - wren.x;
    const stepLen = WALK_SPEED * dt;
    if (Math.abs(dx) <= stepLen) {
      wren.x = wren.targetX;
      wren.targetX = null;
      wren.walking = false;
      if (wren.pending) {
        const id = wren.pending;
        wren.pending = null;
        fireHotspot(world, id);
      }
    } else {
      wren.x += Math.sign(dx) * stepLen;
      wren.facing = dx > 0 ? 1 : -1;
      wren.walking = true;
    }
  } else {
    wren.walking = false;
  }
  if (world.winding > 0) {
    world.winding -= dt;
    if (world.winding <= 0) {
      world.winding = 0;
      world.wound = true;
      world.woundAt = world.time;
      world.screen = 'win';
      world.dialogue = null;
      world.events.push('chime');
      world.events.push('win');
    }
  }
}

// Take the events queued since the last call, for sounds and announcements.
export function drainEvents(world) {
  const out = world.events.slice();
  world.events.length = 0;
  return out;
}

// Snow and dust positions are pure functions of time, so a staged scene
// frozen at one time always paints the same flakes in the same places.
export function snowAt(flake, time) {
  const y = (flake.y + flake.fall * time) % 320;
  const x = flake.x + Math.sin(time * 0.7 + flake.phase) * flake.sway;
  return { x, y, r: flake.r };
}

export function dustAt(mote, time) {
  const x = mote.x + Math.sin(time * 0.25 + mote.phase) * mote.drift;
  const y = mote.y + Math.cos(time * 0.18 + mote.phase) * mote.drift * 0.5;
  return { x, y, r: mote.r };
}
