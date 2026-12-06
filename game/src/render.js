// The Clockmaker's Apprentice — everything the eye sees, drawn in code on
// the canvas. One room, warm brass and lamplight against a blue night
// window; no images, no network. Canvas space is 1280x800, letterboxed.
import {
  CANVAS_W,
  CANVAS_H,
  FLOOR_Y,
  HOTSPOTS,
  ITEMS,
  OBJECTIVE,
  HINT,
  TITLE_SCREEN,
  WIN_SCREEN,
  PALETTE as P,
} from './config.js';
import { minutesPast, pendulumAngle, snowAt, dustAt } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? line + ' ' + word : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// A four-point sparkle that pulses with the room's time.
function sparkle(ctx, x, y, size, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = P.brassLight;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fill();
  ctx.restore();
}

function drawWall(ctx, world) {
  ctx.fillStyle = P.wall;
  ctx.fillRect(0, 0, CANVAS_W, FLOOR_Y);
  // Horizontal planks with darker seams.
  ctx.fillStyle = P.plank;
  for (let y = 0; y < FLOOR_Y; y += 64) {
    ctx.fillRect(0, y, CANVAS_W, 3);
    ctx.fillStyle = P.wallDark;
    ctx.fillRect(0, y + 61, CANVAS_W, 3);
    ctx.fillStyle = P.plank;
  }
  // Wainscot line above the floor.
  ctx.fillStyle = P.wallDark;
  ctx.fillRect(0, FLOOR_Y - 14, CANVAS_W, 14);
}

function drawFloor(ctx) {
  ctx.fillStyle = P.floor;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);
  ctx.fillStyle = P.floorDark;
  for (let y = FLOOR_Y + 18; y < CANVAS_H; y += 36) {
    ctx.fillRect(0, y, CANVAS_W, 2);
  }
  // The rug under the clock.
  ctx.fillStyle = P.rugEdge;
  roundRect(ctx, 480, FLOOR_Y + 8, 320, 84, 10);
  ctx.fill();
  ctx.fillStyle = P.rug;
  roundRect(ctx, 492, FLOOR_Y + 16, 296, 68, 8);
  ctx.fill();
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(516, FLOOR_Y + 28, 248, 44);
}

function drawWindow(ctx, world) {
  const dawn = world.wound;
  const x = 976;
  const y = 72;
  const w = 248;
  const h = 320;
  // Sky: night blue with moon and snow, or dawn orange with birds.
  ctx.fillStyle = dawn ? '#e8915a' : P.night;
  ctx.fillRect(x, y, w, h);
  if (!dawn) {
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, P.night);
    grad.addColorStop(1, P.nightLight);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
    // The moon.
    ctx.fillStyle = P.moon;
    ctx.beginPath();
    ctx.arc(x + 186, y + 62, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.night;
    ctx.beginPath();
    ctx.arc(x + 174, y + 54, 26, 0, Math.PI * 2);
    ctx.fill();
    // Snow, drifting with the room's time.
    ctx.fillStyle = P.snow;
    for (const flake of world.snow) {
      const pos = snowAt(flake, world.time);
      ctx.beginPath();
      ctx.arc(x + pos.x, y + pos.y, pos.r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, '#f7c873');
    grad.addColorStop(1, '#e8915a');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
    // A low dawn sun.
    ctx.fillStyle = '#fbe3a1';
    ctx.beginPath();
    ctx.arc(x + 62, y + 238, 34, 0, Math.PI * 2);
    ctx.fill();
    // Birds, far off over the rooftops.
    ctx.strokeStyle = '#5a3a20';
    ctx.lineWidth = 2;
    for (const [bx, by, s] of [[150, 90, 12], [190, 70, 9], [120, 130, 8]]) {
      ctx.beginPath();
      ctx.moveTo(x + bx - s, y + by);
      ctx.quadraticCurveTo(x + bx - s / 2, y + by - s, x + bx, y + by);
      ctx.quadraticCurveTo(x + bx + s / 2, y + by - s, x + bx + s, y + by);
      ctx.stroke();
    }
    // Rooftops along the bottom of the glass.
    ctx.fillStyle = '#6b3a22';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + h - 46);
    ctx.lineTo(x + 62, y + h - 78);
    ctx.lineTo(x + 124, y + h - 46);
    ctx.lineTo(x + 186, y + h - 70);
    ctx.lineTo(x + 248, y + h - 40);
    ctx.lineTo(x + 248, y + h);
    ctx.closePath();
    ctx.fill();
  }
  // Frame and crossbars.
  ctx.strokeStyle = P.clockCase;
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  // Lamplight wash over the glass.
  ctx.fillStyle = P.lampGlow;
  ctx.fillRect(x, y, w, h);
}

function drawClock(ctx, world) {
  const cx = 640;
  const top = 96;
  // Case: a tall grandfather clock.
  ctx.fillStyle = P.clockCase;
  roundRect(ctx, 548, top, 184, 552, 12);
  ctx.fill();
  ctx.fillStyle = '#7d5230';
  roundRect(ctx, 556, top + 8, 168, 536, 8);
  ctx.fill();
  // Face.
  ctx.fillStyle = P.clockFace;
  ctx.beginPath();
  ctx.arc(cx, 218, 72, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, 218, 72, 0, Math.PI * 2);
  ctx.stroke();
  // Numerals: XII/III/VI/IX in full, the rest as dots and small marks.
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.fillStyle = P.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const nx = cx + Math.cos(angle) * 56;
    const ny = 218 + Math.sin(angle) * 56;
    const label = numerals[i];
    ctx.font = label.length > 2 ? 'bold 15px Georgia, serif' : 'bold 17px Georgia, serif';
    ctx.fillText(label, nx, ny);
  }
  // Hands: stopped at twelve until wound, then the minute hand creeps.
  const minutes = minutesPast(world);
  const hourAngle = -Math.PI / 2 + (minutes / 60) * (Math.PI / 6);
  const minuteAngle = -Math.PI / 2 + (minutes / 60) * Math.PI * 2;
  ctx.strokeStyle = P.ink;
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, 218);
  ctx.lineTo(cx + Math.cos(hourAngle) * 34, 218 + Math.sin(hourAngle) * 34);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, 218);
  ctx.lineTo(cx + Math.cos(minuteAngle) * 54, 218 + Math.sin(minuteAngle) * 54);
  ctx.stroke();
  ctx.fillStyle = P.brassDark;
  ctx.beginPath();
  ctx.arc(cx, 218, 6, 0, Math.PI * 2);
  ctx.fill();
  // Maker's plate.
  ctx.fillStyle = P.brass;
  roundRect(ctx, cx - 46, 300, 92, 22, 4);
  ctx.fill();
  ctx.fillStyle = P.ink;
  ctx.font = '11px Georgia, serif';
  ctx.fillText('HORACE · BRAMBLEWICK', cx, 312);
  // Pendulum window and the brass pendulum.
  ctx.fillStyle = '#241608';
  roundRect(ctx, 588, 340, 104, 200, 8);
  ctx.fill();
  const pivotX = cx;
  const pivotY = 356;
  const angle = pendulumAngle(world);
  const bobX = pivotX + Math.sin(angle) * 108;
  const bobY = pivotY + Math.cos(angle) * 108;
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(pivotX, pivotY);
  ctx.lineTo(bobX, bobY);
  ctx.stroke();
  ctx.fillStyle = P.brassLight;
  ctx.beginPath();
  ctx.arc(bobX, bobY, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(bobX, bobY, 20, 0, Math.PI * 2);
  ctx.stroke();
  // The winding hole, dark until the key turns it.
  ctx.fillStyle = world.wound ? P.brassLight : '#1a0f06';
  ctx.beginPath();
  ctx.arc(cx, 556, 9, 0, Math.PI * 2);
  ctx.fill();
  // Rusted gears showing through the open back panel until oiled.
  if (!world.oiled) {
    ctx.strokeStyle = '#7d5a34';
    ctx.lineWidth = 3;
    for (const [gx, gy, gr] of [[604, 590, 16], [676, 596, 12]]) {
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.stroke();
      for (let t = 0; t < 8; t++) {
        const a = (t / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(gx + Math.cos(a) * gr, gy + Math.sin(a) * gr);
        ctx.lineTo(gx + Math.cos(a) * (gr + 5), gy + Math.sin(a) * (gr + 5));
        ctx.stroke();
      }
    }
  }
}

function drawDesk(ctx, world) {
  // Desk body and legs.
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(88, 512, 224, 16);
  ctx.fillRect(96, 528, 14, 108);
  ctx.fillRect(290, 528, 14, 108);
  // The drawer: shut, or open with the oil can gone.
  ctx.fillStyle = world.drawerOpen ? '#4a3018' : '#6b4423';
  ctx.fillRect(108, 528, 188, 88);
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(108, 528, 188, 88);
  if (world.drawerOpen) {
    ctx.fillStyle = '#2c1c0e';
    ctx.fillRect(116, 536, 172, 30);
    ctx.fillStyle = P.parchmentDark;
    ctx.font = 'italic 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('oilcloth, folded', 202, 556);
  } else {
    ctx.fillStyle = P.brass;
    ctx.beginPath();
    ctx.arc(202, 572, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.brassDark;
    ctx.beginPath();
    ctx.arc(202, 572, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // The lamp, lit, with its warm glow.
  ctx.fillStyle = P.brass;
  ctx.fillRect(316, 470, 8, 42);
  ctx.beginPath();
  ctx.moveTo(300, 470);
  ctx.lineTo(340, 470);
  ctx.lineTo(332, 438);
  ctx.lineTo(308, 438);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(320, 452, 7, 0, Math.PI * 2);
  ctx.fill();
  const glow = ctx.createRadialGradient(320, 452, 8, 320, 452, 150);
  glow.addColorStop(0, 'rgba(255,190,90,0.28)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(170, 302, 300, 300);
  // Inkwell, quill and a stack of paper on the desk.
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(140, 504, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = P.parchment;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(158, 512);
  ctx.quadraticCurveTo(180, 490, 196, 506);
  ctx.stroke();
  ctx.fillStyle = P.parchment;
  ctx.fillRect(232, 496, 52, 16);
  ctx.fillStyle = P.parchmentDark;
  ctx.fillRect(236, 500, 44, 2);
  ctx.fillRect(236, 505, 30, 2);
}

function drawOwl(ctx, world) {
  const perchX = 890;
  const perchY = 572;
  // Brass perch on its stand.
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(perchX - 6, perchY, 12, 76);
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.ellipse(perchX, perchY, 58, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // The owl: a brass body, great round eyes, folded wings.
  const bodyY = 478;
  ctx.fillStyle = P.owlBrass;
  ctx.beginPath();
  ctx.ellipse(perchX, bodyY, 46, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a659';
  ctx.beginPath();
  ctx.ellipse(perchX, bodyY + 22, 30, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wings.
  ctx.fillStyle = '#9a7a30';
  ctx.beginPath();
  ctx.ellipse(perchX - 42, bodyY + 6, 14, 40, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(perchX + 42, bodyY + 6, 14, 40, -0.25, 0, Math.PI * 2);
  ctx.fill();
  // Head with ear tufts.
  ctx.fillStyle = P.owlBrass;
  ctx.beginPath();
  ctx.arc(perchX, bodyY - 52, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(perchX - 30, bodyY - 76);
  ctx.lineTo(perchX - 22, bodyY - 92);
  ctx.lineTo(perchX - 12, bodyY - 78);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(perchX + 30, bodyY - 76);
  ctx.lineTo(perchX + 22, bodyY - 92);
  ctx.lineTo(perchX + 12, bodyY - 78);
  ctx.closePath();
  ctx.fill();
  // Great round eyes, lit from within.
  for (const ex of [perchX - 14, perchX + 14]) {
    ctx.fillStyle = '#f5eeda';
    ctx.beginPath();
    ctx.arc(ex, bodyY - 54, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241608';
    ctx.beginPath();
    ctx.arc(ex, bodyY - 54, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 2, bodyY - 56, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Beak.
  ctx.fillStyle = '#d98a2b';
  ctx.beginPath();
  ctx.moveTo(perchX - 6, bodyY - 44);
  ctx.lineTo(perchX + 6, bodyY - 44);
  ctx.lineTo(perchX, bodyY - 32);
  ctx.closePath();
  ctx.fill();
  // The winding key rests on his back until he gives it up.
  if (!world.hasKey) {
    ctx.strokeStyle = P.brassLight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(perchX + 8, bodyY - 78, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(perchX + 8, bodyY - 69);
    ctx.lineTo(perchX + 8, bodyY - 46);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(perchX + 8, bodyY - 52);
    ctx.lineTo(perchX + 16, bodyY - 52);
    ctx.moveTo(perchX + 8, bodyY - 46);
    ctx.lineTo(perchX + 16, bodyY - 46);
    ctx.stroke();
  }
}

function drawWorkbench(ctx) {
  // The bench, with tools laid out in perfect order.
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(316, 590, 160, 14);
  ctx.fillRect(324, 604, 12, 44);
  ctx.fillRect(456, 604, 12, 44);
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(316, 578, 160, 12);
  // A hammer, a screwdriver and a small gear, each in its place.
  ctx.fillStyle = '#8a8f96';
  ctx.fillRect(336, 566, 26, 10);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(362, 569, 22, 5);
  ctx.fillStyle = P.brass;
  ctx.fillRect(396, 568, 5, 12);
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(401, 566, 16, 4);
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(444, 570, 9, 0, Math.PI * 2);
  ctx.stroke();
  for (let t = 0; t < 6; t++) {
    const a = (t / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(444 + Math.cos(a) * 9, 570 + Math.sin(a) * 9);
    ctx.lineTo(444 + Math.cos(a) * 13, 570 + Math.sin(a) * 13);
    ctx.stroke();
  }
}

function drawWren(ctx, world) {
  const x = world.wren.x;
  const y = FLOOR_Y;
  const bob = world.wren.walking ? Math.sin(world.time * 14) * 3 : Math.sin(world.time * 2) * 1.5;
  const facing = world.wren.facing;
  ctx.save();
  ctx.translate(x, y + bob);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Coat.
  ctx.fillStyle = P.wrenCoat;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.quadraticCurveTo(-18, -52, -8, -58);
  ctx.lineTo(8, -58);
  ctx.quadraticCurveTo(18, -52, 14, 0);
  ctx.closePath();
  ctx.fill();
  // Scarf, fluttering.
  ctx.fillStyle = P.scarf;
  ctx.fillRect(-10, -62, 20, 8);
  const flutter = Math.sin(world.time * 5) * 3;
  ctx.beginPath();
  ctx.moveTo(-6 * facing, -58);
  ctx.lineTo(-22 * facing, -52 + flutter);
  ctx.lineTo(-20 * facing, -44 + flutter);
  ctx.lineTo(-4 * facing, -52);
  ctx.closePath();
  ctx.fill();
  // Head and hair.
  ctx.fillStyle = P.skin;
  ctx.beginPath();
  ctx.arc(2 * facing, -72, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.arc(0, -76, 13, Math.PI * 0.9, Math.PI * 2.05);
  ctx.fill();
  ctx.fillRect(-13, -78, 6, 16);
  // The lantern she carries, swinging gently as she walks.
  const swing = world.wren.walking ? Math.sin(world.time * 7) * 0.25 : Math.sin(world.time * 1.5) * 0.06;
  ctx.save();
  ctx.translate(16 * facing, -34);
  ctx.rotate(swing * facing);
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 8);
  ctx.stroke();
  ctx.fillStyle = P.brass;
  ctx.fillRect(-5, 8, 10, 14);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(-3, 11, 6, 8);
  const lanternGlow = ctx.createRadialGradient(0, 15, 2, 0, 15, 42);
  lanternGlow.addColorStop(0, 'rgba(255,200,100,0.35)');
  lanternGlow.addColorStop(1, 'rgba(255,200,100,0)');
  ctx.fillStyle = lanternGlow;
  ctx.beginPath();
  ctx.arc(0, 15, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawGlints(ctx, world, hover) {
  for (const spot of HOTSPOTS) {
    const r = spot.rect;
    const gx = r.x + r.w / 2;
    const gy = r.y + 16;
    const pulse = 0.45 + 0.55 * Math.sin(world.time * 3 + r.x);
    sparkle(ctx, gx, gy, 9, pulse);
    sparkle(ctx, gx - 26, gy + 26, 5, pulse * 0.7);
    if (hover === spot.id) {
      ctx.save();
      ctx.strokeStyle = P.brassLight;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 6]);
      ctx.strokeRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);
      ctx.restore();
      // Hover label above the hotspot.
      ctx.font = 'bold 16px Georgia, serif';
      const label = spot.label;
      const tw = ctx.measureText(label).width;
      const lx = Math.max(8, Math.min(CANVAS_W - tw - 24, gx - tw / 2 - 8));
      const ly = Math.max(8, r.y - 34);
      ctx.fillStyle = 'rgba(20,14,8,0.88)';
      roundRect(ctx, lx, ly, tw + 16, 26, 6);
      ctx.fill();
      ctx.fillStyle = P.parchment;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + 8, ly + 14);
    }
  }
}

function drawHud(ctx) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = P.parchment;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText("The Clockmaker's Apprentice", 24, 40);
  ctx.fillStyle = P.parchmentDark;
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Objective: ' + OBJECTIVE, 24, 64);
  ctx.fillStyle = P.parchmentDark;
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText(HINT, 24, 84);
}

function drawDialogue(ctx, world) {
  if (!world.dialogue) return;
  const x = 160;
  const y = 600;
  const w = CANVAS_W - 320;
  ctx.fillStyle = P.dialogueBg;
  roundRect(ctx, x, y, w, 104, 10);
  ctx.fill();
  ctx.strokeStyle = P.slotEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, 104, 10);
  ctx.stroke();
  ctx.fillStyle = P.brassLight;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(world.dialogue.speaker, x + 18, y + 26);
  ctx.fillStyle = P.parchment;
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, world.dialogue.text, w - 36);
  lines.slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, x + 18, y + 52 + i * 22);
  });
}

function drawInventory(ctx, world) {
  const y = 716;
  ctx.fillStyle = P.slot;
  ctx.fillRect(0, y, CANVAS_W, CANVAS_H - y);
  ctx.fillStyle = P.slotEdge;
  ctx.fillRect(0, y, CANVAS_W, 2);
  ctx.fillStyle = P.parchmentDark;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('POCKET', 24, y + 42);
  let sx = 130;
  for (let i = 0; i < ITEMS.length; i++) {
    const item = ITEMS[i];
    const held = world.inventory[item.id];
    ctx.fillStyle = held ? '#3a2c1a' : P.slot;
    roundRect(ctx, sx, y + 12, 220, 60, 8);
    ctx.fill();
    ctx.strokeStyle = P.slotEdge;
    ctx.lineWidth = 1;
    roundRect(ctx, sx, y + 12, 220, 60, 8);
    ctx.stroke();
    if (held) {
      // A small drawn icon for each object.
      if (item.id === 'note') {
        ctx.fillStyle = P.parchment;
        ctx.fillRect(sx + 14, y + 26, 26, 32);
        ctx.fillStyle = P.parchmentDark;
        ctx.fillRect(sx + 19, y + 33, 16, 2);
        ctx.fillRect(sx + 19, y + 39, 16, 2);
        ctx.fillRect(sx + 19, y + 45, 10, 2);
      } else if (item.id === 'oil') {
        ctx.fillStyle = P.brass;
        ctx.fillRect(sx + 16, y + 34, 20, 22);
        ctx.fillRect(sx + 22, y + 26, 8, 8);
        ctx.beginPath();
        ctx.moveTo(sx + 36, y + 36);
        ctx.lineTo(sx + 46, y + 28);
        ctx.lineTo(sx + 46, y + 34);
        ctx.lineTo(sx + 36, y + 42);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.strokeStyle = P.brassLight;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(sx + 26, y + 34, 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(sx + 26, y + 42);
        ctx.lineTo(sx + 26, y + 58);
        ctx.moveTo(sx + 26, y + 50);
        ctx.lineTo(sx + 34, y + 50);
        ctx.moveTo(sx + 26, y + 56);
        ctx.lineTo(sx + 34, y + 56);
        ctx.stroke();
      }
      ctx.fillStyle = P.parchment;
      ctx.font = '15px Georgia, serif';
      ctx.fillText(item.name, sx + 56, y + 36);
      ctx.fillStyle = P.parchmentDark;
      ctx.font = '12px Georgia, serif';
      ctx.fillText('[' + (i + 1) + '] click to read', sx + 56, y + 56);
    } else {
      ctx.fillStyle = '#6b5a44';
      ctx.font = '20px Georgia, serif';
      ctx.fillText('—', sx + 20, y + 42);
      ctx.fillStyle = '#6b5a44';
      ctx.font = '13px Georgia, serif';
      ctx.fillText('empty', sx + 56, y + 42);
    }
    sx += 240;
  }
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(12,8,4,0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = P.brassLight;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(TITLE_SCREEN.title, CANVAS_W / 2, 240);
  ctx.fillStyle = P.parchment;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText(TITLE_SCREEN.subtitle, CANVAS_W / 2, 284);
  ctx.fillStyle = P.parchment;
  ctx.font = '19px Georgia, serif';
  TITLE_SCREEN.story.forEach((line, i) => {
    ctx.fillText(line, CANVAS_W / 2, 350 + i * 30);
  });
  ctx.fillStyle = P.brassLight;
  ctx.font = 'bold 20px Georgia, serif';
  const pulse = 0.7 + 0.3 * Math.sin(Date.now() / 400);
  ctx.globalAlpha = pulse;
  ctx.fillText(TITLE_SCREEN.prompt, CANVAS_W / 2, 460);
  ctx.globalAlpha = 1;
  ctx.fillStyle = P.parchmentDark;
  ctx.font = '15px Georgia, serif';
  ctx.fillText(TITLE_SCREEN.footer, CANVAS_W / 2, 520);
}

function drawWin(ctx) {
  ctx.fillStyle = 'rgba(20,12,4,0.66)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = P.brassLight;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText(WIN_SCREEN.title, CANVAS_W / 2, 260);
  ctx.fillStyle = P.parchment;
  ctx.font = '20px Georgia, serif';
  WIN_SCREEN.story.forEach((line, i) => {
    ctx.fillText(line, CANVAS_W / 2, 320 + i * 32);
  });
  ctx.fillStyle = P.brassLight;
  ctx.font = 'bold 20px Georgia, serif';
  const pulse = 0.7 + 0.3 * Math.sin(Date.now() / 400);
  ctx.globalAlpha = pulse;
  ctx.fillText(WIN_SCREEN.prompt, CANVAS_W / 2, 440);
  ctx.globalAlpha = 1;
}

// Paint one frame of the room. `ui` carries the hovered hotspot id (or null).
export function draw(ctx, world, ui = {}) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawWall(ctx, world);
  drawWindow(ctx, world);
  drawClock(ctx, world);
  drawDesk(ctx, world);
  drawWorkbench(ctx);
  drawOwl(ctx, world);
  // Dust drifting in the lamplight.
  ctx.fillStyle = 'rgba(255,220,150,0.5)';
  for (const mote of world.dust) {
    const pos = dustAt(mote, world.time);
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, pos.r, 0, Math.PI * 2);
    ctx.fill();
  }
  drawFloor(ctx);
  drawWren(ctx, world);
  if (world.screen === 'play') {
    drawGlints(ctx, world, ui.hover || null);
    drawHud(ctx);
    drawDialogue(ctx, world);
  }
  drawInventory(ctx, world);
  if (world.screen === 'title') drawTitle(ctx);
  if (world.screen === 'win') drawWin(ctx);
}
