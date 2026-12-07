// art.js — every painted pixel of the game: the two rooms, Wren, Captain Brine
// and the inventory icons. One job: draw the world. All art is code — layered
// gradients, soft shapes and grain — so the game ships no image files at all.

import { CANVAS_W, SCENE_H, PALETTE } from './config.js';
import { vgrad, glow, grain, vignette, drawFlame, roundRect } from './paint.js';

// ---------------------------------------------------------------------------
// The cottage: ground floor of Gull Rock lighthouse, storm outside, fire in.
// ---------------------------------------------------------------------------
export function paintCottage(ctx, t, state) {
  // Walls: warm plaster over dark wainscot, floorboards below.
  vgrad(ctx, 0, 0, CANVAS_W, 400, '#7a5a38', '#5d4126');
  vgrad(ctx, 0, 400, CANVAS_W, 156, '#3d2716', '#2c1a0e');
  ctx.fillStyle = '#241407';
  ctx.fillRect(0, 398, CANVAS_W, 4);
  // Floorboards with a perspective lean.
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(0, 470, CANVAS_W, SCENE_H - 470);
  ctx.strokeStyle = 'rgba(20, 10, 4, 0.30)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const y = 474 + i * 15;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();
  }
  // Braided rug, the lighthouse pattern at its heart.
  ctx.save();
  ctx.translate(640, 512);
  ctx.fillStyle = '#7c2f26';
  ctx.beginPath();
  ctx.ellipse(0, 0, 190, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 168, 24, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, 120, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  paintStormWindow(ctx, 300, 205, 92, t);
  paintPortrait(ctx, 520, 120, state);
  paintHangingLantern(ctx, 640, 0, t);
  paintShelf(ctx, 760, 118, state);
  paintFireplace(ctx, 1062, 250, t, state);
  paintDesk(ctx, 520, 400, state);
  paintWorkbench(ctx, 130, 430, state);
  paintStairDoor(ctx, 1215, 300, state, 'cottage');

  // Warm lamplight pooling from the hanging lantern, and the storm's cold
  // light through the round window — the room's two light sources.
  glow(ctx, 640, 90, 260, 'rgba(255, 190, 100, 0.20)');
  glow(ctx, 300, 205, 190, 'rgba(120, 180, 210, 0.16)');
  glow(ctx, 1062, 330, 150, 'rgba(255, 140, 50, 0.28)', 0.5 + Math.sin(t * 7) * 0.08);

  grain(ctx, 0.06);
  vignette(ctx, 0.3);
}

// A lantern hanging from the ceiling beam, swaying almost imperceptibly.
function paintHangingLantern(ctx, x, topY, t) {
  const sway = Math.sin(t * 0.7) * 3;
  ctx.strokeStyle = '#2b1d12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, topY);
  ctx.lineTo(x + sway, topY + 52);
  ctx.stroke();
  ctx.save();
  ctx.translate(x + sway, topY + 66);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-9, -14, 18, 5);
  ctx.fillStyle = 'rgba(255, 220, 140, 0.95)';
  roundRect(ctx, -8, -9, 16, 22, 3);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  roundRect(ctx, -8, -9, 16, 22, 3);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-9, 13, 18, 4);
  ctx.restore();
  drawFlame(ctx, x + sway, topY + 72, 7, t, 0.9);
}

// Round window with a storm behind it: cloud bands, rain streaks, a far light.
function paintStormWindow(ctx, cx, cy, r, t) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  vgrad(ctx, cx - r, cy - r, r * 2, r * 2, '#1c3a48', '#0a1c26');
  // Cloud bands drifting with time.
  ctx.fillStyle = 'rgba(10, 25, 35, 0.7)';
  for (let i = 0; i < 4; i++) {
    const yy = cy - r + 20 + i * 42 + Math.sin(t * 0.4 + i) * 4;
    ctx.beginPath();
    ctx.ellipse(cx + Math.sin(t * 0.25 + i * 2) * 14, yy, r * 1.1, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The far light of a ship, or a star — something out there still shines.
  const tw = 0.5 + Math.sin(t * 2.2) * 0.5;
  glow(ctx, cx + 44, cy - 42, 26, 'rgba(255, 240, 190, 0.9)', 0.35 + tw * 0.4);
  // Rain streaks.
  ctx.strokeStyle = 'rgba(180, 210, 225, 0.5)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) {
    const x = cx - r + ((i * 37 + t * 260) % (r * 2));
    const y = cy - r + ((i * 53 + t * 420) % (r * 2));
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 14);
    ctx.stroke();
  }
  ctx.restore();
  // Brass ring and crossbars.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  // Windowsill, where the gull sits.
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, cx - 108, cy + r - 4, 216, 16, 6);
  ctx.fill();
}

// The old keeper's portrait. It swings aside once the gull's secret is out.
function paintPortrait(ctx, x, y, state) {
  const open = state.flags.wickFound;
  ctx.save();
  ctx.translate(x, y);
  if (open) ctx.rotate(-0.5);
  ctx.fillStyle = '#2c1a0e';
  roundRect(ctx, -52, -66, 104, 132, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  roundRect(ctx, -52, -66, 104, 132, 6);
  ctx.stroke();
  // The painted keeper: dark coat, white beard, kind eyes.
  vgrad(ctx, -44, -58, 88, 116, '#6b4a2a', '#3d2716');
  ctx.fillStyle = '#2b2620';
  ctx.beginPath();
  ctx.moveTo(-30, 58);
  ctx.lineTo(-22, -6);
  ctx.lineTo(22, -6);
  ctx.lineTo(30, 58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8dcc8';
  ctx.beginPath();
  ctx.arc(0, -30, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2e3c0';
  ctx.beginPath();
  ctx.moveTo(-12, -22);
  ctx.lineTo(12, -22);
  ctx.lineTo(5, 6);
  ctx.lineTo(-5, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2b1d12';
  ctx.beginPath();
  ctx.arc(-5, -32, 1.8, 0, Math.PI * 2);
  ctx.arc(5, -32, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b1d12';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-4, -16);
  ctx.quadraticCurveTo(0, -13, 4, -16);
  ctx.stroke();
  ctx.restore();
  if (open) {
    // The dark niche behind it, and the pale wick tucked inside.
    ctx.fillStyle = '#120a05';
    roundRect(ctx, x - 40, y - 56, 80, 112, 4);
    ctx.fill();
    if (!state.flags.wickTaken) {
      ctx.strokeStyle = '#f2e3c0';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x - 14, y - 30);
      ctx.quadraticCurveTo(x + 6, y, x - 10, y + 34);
      ctx.stroke();
    }
  }
}

// Shelf with the pantry tin (the biscuit) and jars.
function paintShelf(ctx, x, y, state) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 90, y + 26, 180, 10);
  // Jars.
  ctx.fillStyle = '#3a5a66';
  roundRect(ctx, x - 80, y - 8, 30, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#5a3a2a';
  roundRect(ctx, x - 40, y - 14, 30, 40, 6);
  ctx.fill();
  // The pantry tin, with a painted gull on its lid.
  if (!state.inventory.includes('biscuit') && !state.flags.fedGull) {
    ctx.fillStyle = '#8a2f26';
    roundRect(ctx, x + 6, y - 18, 46, 44, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    roundRect(ctx, x + 6, y - 18, 46, 44, 6);
    ctx.stroke();
    ctx.fillStyle = '#f2e3c0';
    ctx.beginPath();
    ctx.arc(x + 29, y + 4, 10, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Fireplace with a banked fire; the mantel holds the matches.
function paintFireplace(ctx, x, y, t, state) {
  ctx.fillStyle = '#5a5148';
  roundRect(ctx, x - 78, y - 60, 156, 190, 8);
  ctx.fill();
  ctx.strokeStyle = '#3d3630';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 78, y - 20 + i * 42);
    ctx.lineTo(x + 78, y - 20 + i * 42);
    ctx.stroke();
  }
  // Firebox.
  ctx.fillStyle = '#160c06';
  roundRect(ctx, x - 48, y + 18, 96, 84, 10);
  ctx.fill();
  drawFlame(ctx, x, y + 82, 26, t, 1.3);
  drawFlame(ctx, x - 18, y + 86, 16, t, 2.1);
  drawFlame(ctx, x + 18, y + 86, 16, t, 0.4);
  // Mantel and the matchbox.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 88, y - 72, 176, 14);
  if (!state.inventory.includes('matches')) {
    ctx.fillStyle = '#a63a2e';
    roundRect(ctx, x - 34, y - 96, 44, 22, 3);
    ctx.fill();
    ctx.fillStyle = '#f2e3c0';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MATCHES', x - 12, y - 81);
  }
  // A kettle, because every keeper's fireplace has one, sitting on the mantel.
  ctx.fillStyle = '#2e2a26';
  ctx.beginPath();
  ctx.arc(x + 52, y - 80, 11, 0, Math.PI * 2);
  ctx.fill();
}

// The desk with the stuck drawer; the note lies on top until taken.
function paintDesk(ctx, x, y, state) {
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, x - 110, y - 58, 220, 18, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 100, y - 40, 14, 96);
  ctx.fillRect(x + 86, y - 40, 14, 96);
  // The drawer: shut, then oiled open with the key and note inside.
  const open = state.flags.drawerOpen;
  ctx.fillStyle = open ? '#7a4a26' : PALETTE.woodLight;
  roundRect(ctx, x - 78, y - 40, 156, open ? 34 : 44, 4);
  ctx.fill();
  ctx.strokeStyle = '#2c1a0e';
  ctx.lineWidth = 2;
  roundRect(ctx, x - 78, y - 40, 156, open ? 34 : 44, 4);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x, y - (open ? 22 : 18), 6, 0, Math.PI * 2);
  ctx.fill();
  if (open) {
    ctx.fillStyle = '#1c0f06';
    ctx.fillRect(x - 78, y - 6, 156, 12);
    if (!state.flags.keyTaken) {
      // The brass key, glinting.
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x - 30, y + 2, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 23, y + 2);
      ctx.lineTo(x - 8, y + 2);
      ctx.moveTo(x - 12, y + 2);
      ctx.lineTo(x - 12, y + 9);
      ctx.stroke();
    }
  }
  // Grandfather's note, folded, on the desktop.
  if (!state.inventory.includes('note')) {
    ctx.save();
    ctx.translate(x + 62, y - 66);
    ctx.rotate(0.12);
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillRect(-22, -14, 44, 28);
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-16, -7 + i * 7);
      ctx.lineTo(16, -7 + i * 7);
      ctx.stroke();
    }
    ctx.restore();
  }
  // Inkwell and quill, resting on the desktop.
  ctx.fillStyle = '#1c2733';
  ctx.beginPath();
  ctx.arc(x - 62, y - 60, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2e3c0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 58, y - 62);
  ctx.quadraticCurveTo(x - 42, y - 74, x - 30, y - 66);
  ctx.stroke();
}

// Workbench with the oil can.
function paintWorkbench(ctx, x, y, state) {
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, x - 96, y - 30, 192, 14, 3);
  ctx.fill();
  ctx.fillRect(x - 86, y - 16, 12, 74);
  ctx.fillRect(x + 74, y - 16, 12, 74);
  // Tools: a bent screwdriver, a coil of rope, rags.
  ctx.strokeStyle = '#9aa5a0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 60, y - 34);
  ctx.lineTo(x - 20, y - 34);
  ctx.stroke();
  ctx.strokeStyle = '#c9a06a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 62, y - 40, 12, 0, Math.PI * 2);
  ctx.stroke();
  if (!state.inventory.includes('oil')) {
    // The brass oil can, spout up.
    ctx.fillStyle = PALETTE.brass;
    roundRect(ctx, x - 8, y - 62, 34, 28, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.moveTo(x + 26, y - 56);
    ctx.lineTo(x + 44, y - 72);
    ctx.lineTo(x + 46, y - 64);
    ctx.lineTo(x + 28, y - 48);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2b1d12';
    ctx.fillRect(x + 8, y - 68, 10, 6);
  }
}

// The arched stair door. In the cottage it leads up; in the lamp room, down.
function paintStairDoor(ctx, x, y, state, scene) {
  ctx.fillStyle = '#1c0f06';
  ctx.beginPath();
  ctx.moveTo(x - 46, y + 120);
  ctx.lineTo(x - 46, y - 40);
  ctx.arc(x, y - 40, 46, Math.PI, 0);
  ctx.lineTo(x + 46, y + 120);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 46, y + 120);
  ctx.lineTo(x - 46, y - 40);
  ctx.arc(x, y - 40, 46, Math.PI, 0);
  ctx.lineTo(x + 46, y + 120);
  ctx.stroke();
  // The door itself: shut, or standing open to the stair.
  const open = scene === 'cottage' ? state.flags.doorUnlocked : true;
  if (!open) {
    ctx.fillStyle = '#5d4126';
    ctx.beginPath();
    ctx.moveTo(x - 40, y + 118);
    ctx.lineTo(x - 40, y - 38);
    ctx.arc(x, y - 38, 40, Math.PI, 0);
    ctx.lineTo(x + 40, y + 118);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2c1a0e';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 22, y - 30);
      ctx.lineTo(x + i * 22, y + 118);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x + 26, y + 40, 7, 0, Math.PI * 2);
    ctx.fill();
    // Keyhole glint.
    ctx.fillStyle = '#120a05';
    ctx.beginPath();
    ctx.arc(x + 26, y + 40, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Warm light spilling from the stairwell.
    ctx.fillStyle = 'rgba(255, 200, 110, 0.25)';
    ctx.beginPath();
    ctx.moveTo(x - 40, y + 118);
    ctx.lineTo(x - 40, y - 38);
    ctx.arc(x, y - 38, 40, Math.PI, 0);
    ctx.lineTo(x + 40, y + 118);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3d2716';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(x - 34, y + 96 - i * 26, 68, 10);
    }
  }
}

// ---------------------------------------------------------------------------
// The lamp room: the top of the tower, the great lens, the sea all around.
// ---------------------------------------------------------------------------
export function paintLampRoom(ctx, t, state) {
  // Curved tower walls, brass ribs.
  vgrad(ctx, 0, 0, CANVAS_W, SCENE_H, '#274b5c', '#12262e');
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let i = 0; i < 7; i++) {
    const x = 60 + i * 200;
    ctx.fillRect(x, 0, 10, SCENE_H);
  }
  ctx.fillStyle = '#1c0f06';
  ctx.fillRect(0, 470, CANVAS_W, SCENE_H - 470);
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 488 + i * 16);
    ctx.lineTo(CANVAS_W, 488 + i * 16);
    ctx.stroke();
  }

  paintSeaWindow(ctx, 180, 200, 120, 150, t);
  paintSeaWindow(ctx, 1100, 200, 120, 150, t);
  paintSeaChart(ctx, 420, 130);
  paintLamp(ctx, 640, 300, t, state);
  paintCrank(ctx, 1010, 420, state);
  paintStairDoor(ctx, 90, 330, state, 'lamproom');

  // If the lamp is lit, its beam sweeps the storm.
  if (state.flags.lampLit) {
    const a = state.beamAngle;
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.translate(640, 280);
    ctx.rotate(a);
    const g = ctx.createLinearGradient(0, 0, 700, 0);
    g.addColorStop(0, 'rgba(255, 230, 160, 0.85)');
    g.addColorStop(1, 'rgba(255, 230, 160, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(700, -70);
    ctx.lineTo(700, 70);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    glow(ctx, 640, 280, 260, 'rgba(255, 210, 120, 0.5)');
  } else {
    glow(ctx, 640, 280, 120, 'rgba(120, 160, 190, 0.12)');
  }

  grain(ctx, 0.06);
  vignette(ctx, 0.3);
}

function paintSeaWindow(ctx, x, y, w, h, t) {
  ctx.save();
  roundRect(ctx, x - w / 2, y - h / 2, w, h, 40);
  ctx.clip();
  vgrad(ctx, x - w / 2, y - h / 2, w, h, '#16323e', '#0a1c26');
  // White horses on black water.
  ctx.strokeStyle = 'rgba(200, 225, 235, 0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const yy = y + 10 + i * 26;
    ctx.beginPath();
    for (let px = -w / 2; px <= w / 2; px += 12) {
      const wy = yy + Math.sin(px * 0.09 + t * 2 + i * 2) * 5;
      if (px === -w / 2) ctx.moveTo(x + px, wy);
      else ctx.lineTo(x + px, wy);
    }
    ctx.stroke();
  }
  // Rain.
  ctx.strokeStyle = 'rgba(180, 210, 225, 0.45)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 18; i++) {
    const rx = x - w / 2 + ((i * 29 + t * 300) % w);
    const ry = y - h / 2 + ((i * 41 + t * 460) % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 3, ry + 12);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 8;
  roundRect(ctx, x - w / 2, y - h / 2, w, h, 40);
  ctx.stroke();
}

function paintSeaChart(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.04);
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillRect(-52, -64, 104, 128);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 2;
  ctx.strokeRect(-52, -64, 104, 128);
  ctx.strokeStyle = '#274b5c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-40, 40);
  ctx.quadraticCurveTo(0, -10, 40, -40);
  ctx.stroke();
  ctx.fillStyle = '#a63a2e';
  ctx.beginPath();
  ctx.arc(28, -28, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#2b1d12';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOME', 0, 52);
  ctx.restore();
}

// The great lamp: brass cage, Fresnel lens rings, and (when lit) a flame.
function paintLamp(ctx, x, y, t, state) {
  // Pedestal.
  ctx.fillStyle = '#2c1a0e';
  ctx.fillRect(x - 70, y + 120, 140, 24);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x - 46, y + 60, 92, 62);
  // The lens: concentric glass rings around the burner.
  const lit = state.flags.lampLit;
  const glass = lit ? 'rgba(255, 230, 160, 0.85)' : 'rgba(150, 190, 205, 0.30)';
  ctx.save();
  ctx.translate(x, y);
  for (let r = 86; r > 30; r -= 14) {
    ctx.strokeStyle = glass;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Brass cage bars.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 34, Math.sin(a) * 34);
    ctx.lineTo(Math.cos(a) * 92, Math.sin(a) * 92);
    ctx.stroke();
  }
  // Burner and wick.
  ctx.fillStyle = '#1c0f06';
  ctx.fillRect(-16, -6, 32, 22);
  if (state.flags.lampWicked && !lit) {
    ctx.strokeStyle = '#f2e3c0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(0, -22);
    ctx.stroke();
  }
  if (lit) drawFlame(ctx, 0, -16, 34, t, 0.7);
  ctx.restore();
  // Cap: a brass dome sitting on the lens, with a small finial ball.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(x, y - 84, 32, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y - 84, 32, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x, y - 118, 6, 0, Math.PI * 2);
  ctx.fill();
  if (lit) glow(ctx, x, y, 200, 'rgba(255, 200, 110, 0.55)', 0.6 + Math.sin(t * 6) * 0.08);
}

function paintCrank(ctx, x, y, state) {
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(x, y, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, 34, 0, Math.PI * 2);
  ctx.stroke();
  const a = state.flags.crankTurned ? 0.9 : 0.2;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30);
  ctx.stroke();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.arc(x + Math.cos(a) * 30, y + Math.sin(a) * 30, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c1a0e';
  ctx.fillRect(x - 8, y + 34, 16, 60);
}

// ---------------------------------------------------------------------------
// Wren: red hooded cloak, lantern in hand, reads by silhouette.
// ---------------------------------------------------------------------------
export function drawWren(ctx, x, y, facing, walkPhase, walking, t) {
  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 4 : Math.sin(t * 2) * 1.5;
  const sway = walking ? Math.sin(walkPhase) * 3 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, bob, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cloak: a bell of deep red.
  ctx.fillStyle = PALETTE.cloak;
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.quadraticCurveTo(20, -72, 22, -40);
  ctx.quadraticCurveTo(24, -12, 16, 0);
  ctx.lineTo(-16, 0);
  ctx.quadraticCurveTo(-24, -12, -22, -40);
  ctx.quadraticCurveTo(-20, -72, 0, -78);
  ctx.fill();
  ctx.fillStyle = PALETTE.cloakDark;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-22, -40);
  ctx.quadraticCurveTo(-24, -12, -16, 0);
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = PALETTE.cloakDark;
  ctx.beginPath();
  ctx.arc(0, -72, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(4, -70, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b1d12';
  ctx.beginPath();
  ctx.arc(7, -72, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Boots stepping.
  const step = walking ? Math.sin(walkPhase) * 8 : 0;
  ctx.fillStyle = '#241407';
  roundRect(ctx, -12 + step, -8, 10, 8, 3);
  ctx.fill();
  roundRect(ctx, 2 - step, -8, 10, 8, 3);
  ctx.fill();
  // Arm out, holding the lantern.
  ctx.strokeStyle = PALETTE.cloak;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(8, -52);
  ctx.lineTo(26 + sway, -44);
  ctx.stroke();
  // The lantern: brass, warm, always lit — Wren's own small light.
  ctx.save();
  ctx.translate(30 + sway, -34);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-7, -12, 14, 4);
  ctx.fillStyle = 'rgba(255, 220, 140, 0.9)';
  roundRect(ctx, -6, -8, 12, 16, 3);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  roundRect(ctx, -6, -8, 12, 16, 3);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-7, 8, 14, 3);
  ctx.restore();
  glow(ctx, 30 + sway, -26, 34, 'rgba(255, 200, 110, 0.5)');
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Captain Brine: a clockwork seagull with a brass gear on his chest and an
// eyepatch over one eye. He bobs, blinks, and never leaves his window.
// ---------------------------------------------------------------------------
export function drawGull(ctx, x, y, t, state) {
  const bob = Math.sin(t * 1.6) * 2;
  const talk = state.dialogue && state.dialogue.speaker === 'Captain Brine';
  ctx.save();
  ctx.translate(x, y + bob);
  // Tail.
  ctx.fillStyle = PALETTE.gullGrey;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-34, -10);
  ctx.lineTo(-30, 4);
  ctx.closePath();
  ctx.fill();
  // Body.
  ctx.fillStyle = PALETTE.gullWhite;
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 17, -0.15, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = PALETTE.gullGrey;
  ctx.beginPath();
  ctx.ellipse(-4, -2, 17, 9, -0.35, 0, Math.PI * 2);
  ctx.fill();
  // Head and beak.
  ctx.fillStyle = PALETTE.gullWhite;
  ctx.beginPath();
  ctx.arc(16, -16, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(26, -18);
  ctx.lineTo(40, -13);
  ctx.lineTo(26, -10);
  ctx.closePath();
  ctx.fill();
  if (talk) {
    // Open beak while he speaks.
    ctx.beginPath();
    ctx.moveTo(26, -10);
    ctx.lineTo(38, -4);
    ctx.lineTo(26, -6);
    ctx.closePath();
    ctx.fill();
  }
  // Eye, and the eyepatch over the other.
  ctx.fillStyle = '#1c2733';
  ctx.beginPath();
  ctx.arc(19, -19, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b1d12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, -26);
  ctx.lineTo(22, -12);
  ctx.stroke();
  ctx.fillStyle = '#2b1d12';
  ctx.beginPath();
  ctx.arc(14, -24, 5, 0, Math.PI * 2);
  ctx.fill();
  // Brass gear on his chest — the clockwork heart.
  ctx.save();
  ctx.translate(-2, 6);
  ctx.rotate(t * 0.6);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
    ctx.lineTo(Math.cos(a) * 9, Math.sin(a) * 9);
    ctx.stroke();
  }
  ctx.restore();
  // Little brass feet on the sill.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, 16);
  ctx.lineTo(-6, 22);
  ctx.moveTo(6, 16);
  ctx.lineTo(6, 22);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Inventory icons, drawn small and bold so they read in the strip.
// ---------------------------------------------------------------------------
export function drawItemIcon(ctx, id, x, y, size) {
  const s = size / 2;
  ctx.save();
  ctx.translate(x, y);
  if (id === 'oil') {
    ctx.fillStyle = PALETTE.brass;
    roundRect(ctx, -s * 0.7, -s * 0.4, s * 1.1, s * 0.9, 3);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.moveTo(s * 0.4, -s * 0.3);
    ctx.lineTo(s * 0.9, -s * 0.8);
    ctx.lineTo(s * 0.95, -s * 0.55);
    ctx.lineTo(s * 0.45, -s * 0.05);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'matches') {
    ctx.fillStyle = '#a63a2e';
    roundRect(ctx, -s * 0.8, -s * 0.5, s * 1.6, s, 2);
    ctx.fill();
    ctx.fillStyle = '#f2e3c0';
    ctx.fillRect(-s * 0.8, -s * 0.5, s * 1.6, s * 0.3);
    ctx.strokeStyle = '#f2e3c0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, s * 0.7);
    ctx.lineTo(-s * 0.2, s * 0.1);
    ctx.moveTo(s * 0.3, s * 0.7);
    ctx.lineTo(s * 0.5, s * 0.1);
    ctx.stroke();
  } else if (id === 'biscuit') {
    ctx.fillStyle = '#c9a06a';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#8a6a3a';
    for (const [dx, dy] of [[-0.3, -0.2], [0.25, -0.3], [0, 0.25]]) {
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-s * 0.3, 0, s * 0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.1, 0);
    ctx.lineTo(s * 0.85, 0);
    ctx.moveTo(s * 0.55, 0);
    ctx.lineTo(s * 0.55, s * 0.4);
    ctx.moveTo(s * 0.75, 0);
    ctx.lineTo(s * 0.75, s * 0.4);
    ctx.stroke();
  } else if (id === 'note') {
    ctx.fillStyle = PALETTE.parchment;
    ctx.save();
    ctx.rotate(-0.1);
    ctx.fillRect(-s * 0.6, -s * 0.7, s * 1.2, s * 1.4);
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-s * 0.4, -s * 0.35 + i * s * 0.35);
      ctx.lineTo(s * 0.4, -s * 0.35 + i * s * 0.35);
      ctx.stroke();
    }
    ctx.restore();
  } else if (id === 'wick') {
    ctx.strokeStyle = '#f2e3c0';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, -s * 0.7);
    ctx.quadraticCurveTo(s * 0.6, 0, -s * 0.4, s * 0.7);
    ctx.stroke();
  }
  ctx.restore();
}

// A hotspot marker: a pulsing golden ring with a sparkle, so the player can
// see at a glance what answers back. Stronger when hovered or tab-selected.
export function drawHotspotMarker(ctx, x, y, t, strong) {
  const pulse = 1 + Math.sin(t * 3) * 0.12;
  ctx.save();
  ctx.globalAlpha = strong ? 0.95 : 0.45;
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = strong ? 3 : 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(x, y, 16 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
