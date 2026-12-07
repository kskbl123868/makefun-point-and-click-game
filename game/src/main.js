// main.js — boot, game loop and rendering.
// One job: own the frame. It paints the scene (art.js), the dialogue bar and
// the inventory strip (inventory.js), moves Wren toward her target, and draws
// the custom cursor. The story lives in puzzles.js; the words in dialogue.js.

import { CANVAS_W, CANVAS_H, SCENE_H, DIALOGUE_Y, DIALOGUE_H, INVENTORY_Y, WALK_SPEED, ARRIVE_DIST, TYPEWRITER_MS_PER_CHAR } from './config.js';
import { freshState, floorY } from './state.js';
import { paintCottage, paintLampRoom, drawWren, drawGull, drawHotspotMarker } from './art.js';
import { drawInventory } from './inventory.js';
import { bindInput, arrive, cursorAt } from './input.js';
import { applyShotPreset } from './shots.js';
import { visibleHotspots } from './scenes.js';
import { wrapText, vgrad, glow, roundRect } from './paint.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let state = freshState();
const isShot = applyShotPreset(state);
bindInput(canvas, state);
// A read-only handle for playtesting (used by the maker's own test script).
window.__wren = { get state() { return state; } };

let lastNow = performance.now();
let stepSfxAt = 0;

function update(dt) {
  state.time += dt;
  const w = state.wren;
  // Walk Wren toward her target; fire the queued action on arrival.
  if (w.walking) {
    const dx = w.targetX - w.x;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= Math.max(step, ARRIVE_DIST)) {
      w.x = w.targetX;
      w.walking = false;
      arrive(state);
    } else {
      w.x += Math.sign(dx) * step;
      w.walkPhase += dt * 11;
      w.facing = dx > 0 ? 1 : -1;
      if (state.time - stepSfxAt > 0.34) {
        stepSfxAt = state.time;
        sfx('step');
      }
    }
  }
  // The lamp beam sweeps once it is lit.
  if (state.flags.lampLit) state.beamAngle = Math.sin(state.time * 0.35) * 0.9;
  // Typewriter: reveal the dialogue line a character at a time.
  const d = state.dialogue;
  if (d && d.shown < d.text.length) {
    d.shown = Math.min(d.text.length, d.shown + (dt * 1000) / TYPEWRITER_MS_PER_CHAR);
  }
  // Once the lamp is lit and the last line is read, the win screen follows.
  if (state.flags.lampLit && !state.dialogue && state.screen === 'play') {
    state.winDelay = (state.winDelay || 0) + dt;
    if (state.winDelay > 1.6) state.screen = 'won';
  } else {
    state.winDelay = 0;
  }
}

function render() {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  if (state.screen === 'title') {
    renderTitle();
    return;
  }
  if (state.screen === 'won') {
    renderScene();
    renderWinPanel();
    drawCursor();
    return;
  }
  renderScene();
  renderDialogueBar();
  drawInventory(ctx, state);
  drawCursor();
}

function renderScene() {
  if (state.scene === 'cottage') {
    paintCottage(ctx, state.time, state);
    drawGull(ctx, 306, 292, state.time, state);
  } else {
    paintLampRoom(ctx, state.time, state);
  }
  // Hotspot markers: faint always, bright on hover / tab highlight.
  const hoverId = state.hover ? state.hover.id : null;
  const tabId = state.tabIndex >= 0 ? visibleHotspotId(state.tabIndex) : null;
  for (const h of currentHotspots()) {
    const strong = h.id === hoverId || h.id === tabId;
    drawHotspotMarker(ctx, h.marker.x, h.marker.y, state.time, strong);
  }
  drawWren(ctx, state.wren.x, state.wren.y, state.wren.facing, state.wren.walkPhase, state.wren.walking, state.time);
}

function currentHotspots() {
  return visibleHotspots(state);
}

function visibleHotspotId(i) {
  const h = visibleHotspots(state)[i];
  return h ? h.id : null;
}

function renderDialogueBar() {
  const d = state.dialogue;
  ctx.fillStyle = 'rgba(12, 24, 30, 0.92)';
  ctx.fillRect(0, DIALOGUE_Y, CANVAS_W, DIALOGUE_H);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(0, DIALOGUE_Y, CANVAS_W, 2);
  if (!d) {
    // No dialogue: a quiet line of scene-setting, and the controls.
    ctx.fillStyle = '#9aa5a0';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'left';
    const hint = state.scene === 'cottage'
      ? 'The lamp is dark, and the Merryweather comes at dawn. Click what looks usable.'
      : 'The great lamp waits. Ninety-seven steps below, the cottage keeps its fire.';
    ctx.fillText(hint, 24, DIALOGUE_Y + 34);
    ctx.font = '12px Georgia, serif';
    ctx.fillText('Click to walk & use · Tab cycles hotspots · 1–6 arm an object · M mutes the music', 24, DIALOGUE_Y + 62);
    return;
  }
  const text = d.text.slice(0, Math.floor(d.shown));
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  if (d.speaker) {
    ctx.fillStyle = '#d9a441';
    ctx.fillText(d.speaker, 24, DIALOGUE_Y + 26);
  }
  ctx.fillStyle = '#f2e3c0';
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, text, CANVAS_W - 48);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 24, DIALOGUE_Y + (d.speaker ? 52 : 36) + i * 22);
  });
  if (d.shown >= d.text.length) {
    ctx.fillStyle = '#d9a441';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', CANVAS_W - 24, DIALOGUE_Y + DIALOGUE_H - 12);
  }
}

function renderTitle() {
  // A painted title: the tower against the storm, its beam sweeping.
  vgrad(ctx, 0, 0, CANVAS_W, CANVAS_H, '#0d222c', '#16323e');
  glow(ctx, 640, 200, 300, 'rgba(255, 210, 120, 0.25)');
  ctx.save();
  ctx.translate(640, 150);
  ctx.rotate(Math.sin(state.time * 0.4) * 0.5);
  const g = ctx.createLinearGradient(0, 0, 500, 0);
  g.addColorStop(0, 'rgba(255, 230, 160, 0.5)');
  g.addColorStop(1, 'rgba(255, 230, 160, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(500, -40);
  ctx.lineTo(500, 40);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // The tower.
  ctx.fillStyle = '#274b5c';
  ctx.beginPath();
  ctx.moveTo(600, 560);
  ctx.lineTo(620, 180);
  ctx.lineTo(660, 180);
  ctx.lineTo(680, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(612, 150, 56, 34);
  ctx.fillStyle = '#0a1418';
  ctx.fillRect(0, 560, CANVAS_W, 160);
  // The title.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2e3c0';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText('Wren and the Last Lighthouse', CANVAS_W / 2, 330);
  ctx.fillStyle = '#d9a441';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('A point & click adventure in two rooms and one long night', CANVAS_W / 2, 372);
  ctx.fillStyle = '#e8dcc8';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('The lamp is dark. The Merryweather comes at dawn.', CANVAS_W / 2, 420);
  ctx.fillText('Click to begin — and bring the light home.', CANVAS_W / 2, 450);
  ctx.fillStyle = '#9aa5a0';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Mouse to walk, look, take and talk · Tab cycles hotspots · 1–6 arm an object · M mutes', CANVAS_W / 2, 500);
  const pulse = 0.6 + Math.sin(state.time * 3) * 0.4;
  ctx.fillStyle = `rgba(255, 217, 138, ${pulse})`;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— click anywhere to begin —', CANVAS_W / 2, 620);
}

function renderWinPanel() {
  ctx.fillStyle = 'rgba(8, 16, 20, 0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const mins = Math.max(0, Math.floor((state.time - state.startedAt) / 60));
  const secs = Math.max(0, Math.floor((state.time - state.startedAt) % 60));
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText('The light is home.', CANVAS_W / 2, 250);
  ctx.fillStyle = '#f2e3c0';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('The beam sweeps the black water — and out there, the Merryweather turns for home.', CANVAS_W / 2, 300);
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`Finished in ${mins}m ${String(secs).padStart(2, '0')}s · ${state.clicks} clicks · every puzzle solved from the story, not from luck.`, CANVAS_W / 2, 350);
  ctx.fillStyle = '#9aa5a0';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Thank you for playing Wren and the Last Lighthouse.', CANVAS_W / 2, 400);
  ctx.fillStyle = '#d9a441';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Click to play again', CANVAS_W / 2, 470);
}

function drawCursor() {
  const m = state.mouse || { x: CANVAS_W / 2, y: CANVAS_H / 2 };
  const c = cursorAt(state, m.x, m.y);
  ctx.save();
  ctx.translate(m.x, m.y);
  // A small brass ring follows the mouse, with an icon for the verb.
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // The verb icon, drawn just above the ring.
  ctx.translate(0, -22);
  drawCursorIcon(c.icon);
  // The label under the cursor: what will answer back.
  if (c.label && state.screen === 'play') {
    ctx.font = 'bold 13px Georgia, serif';
    const w = ctx.measureText(c.label).width + 18;
    ctx.fillStyle = 'rgba(12, 24, 30, 0.92)';
    roundRect(ctx, -w / 2, 14, w, 24, 6);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 1;
    roundRect(ctx, -w / 2, 14, w, 24, 6);
    ctx.stroke();
    ctx.fillStyle = '#f2e3c0';
    ctx.textAlign = 'center';
    ctx.fillText(c.label, 0, 31);
  }
  ctx.restore();
}

function drawCursorIcon(icon) {
  ctx.strokeStyle = '#ffd98a';
  ctx.fillStyle = '#ffd98a';
  ctx.lineWidth = 2;
  if (icon === 'look') {
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'take') {
    ctx.beginPath();
    ctx.moveTo(-6, 2);
    ctx.quadraticCurveTo(-8, -8, 0, -8);
    ctx.quadraticCurveTo(8, -8, 6, 2);
    ctx.lineTo(4, 8);
    ctx.lineTo(-4, 8);
    ctx.closePath();
    ctx.stroke();
  } else if (icon === 'talk') {
    ctx.beginPath();
    ctx.arc(0, -2, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, 6);
    ctx.lineTo(-2, 12);
    ctx.lineTo(2, 6);
    ctx.closePath();
    ctx.fill();
  } else if (icon === 'door') {
    ctx.strokeRect(-6, -10, 12, 20);
    ctx.beginPath();
    ctx.arc(0, -14, 6, Math.PI, 0);
    ctx.stroke();
  } else if (icon === 'use') {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 5, Math.sin(a) * 5);
      ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  // 'walk' needs no icon: the ring alone says walk.
}

// Win-screen click: start a new game, reusing the same state object so the
// input bindings (which close over it) keep working.
canvas.addEventListener('pointerdown', () => {
  if (state.screen === 'won') {
    Object.assign(state, freshState());
    state.screen = 'play';
    state.startedAt = state.time;
  }
});

function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  if (!isShot) update(dt);
  else state.time = 1.2; // screenshots sit at one fixed moment
  render();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
