// input.js — mouse and keyboard, and the cursor that says what answers back.
// One job: turn pointer and key events into game intentions (walk here, use
// this, talk to that). It never decides puzzle outcomes — it queues Wren's
// walk and lets puzzles.js answer when she arrives.

import { CANVAS_W, SCENE_H } from './config.js';
import { advanceDialogue, floorY } from './state.js';
import { hotspotAt, visibleHotspots } from './scenes.js';
import { inventorySlotAt } from './inventory.js';
import { useItemOn, interact } from './puzzles.js';
import { ensureAudio, sfx, setMuted, isMuted } from './audio.js';

// Canvas pixels from a pointer event (the canvas is scaled by CSS).
export function canvasPos(canvas, evt) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - r.left) / r.width) * canvas.width,
    y: ((evt.clientY - r.top) / r.height) * canvas.height,
  };
}

// What the cursor should say at this spot: an icon name and a label.
export function cursorAt(state, x, y) {
  if (y >= 648) {
    const slot = inventorySlotAt(state, x, y);
    return slot
      ? { icon: 'take', label: state.selected === slot.id ? 'Put away' : `Use ${slot.id}` }
      : { icon: 'walk', label: '' };
  }
  const h = hotspotAt(state, x, y);
  if (h) {
    if (state.selected) return { icon: 'use', label: `Use ${state.selected} on ${h.label}` };
    const icon = h.kind === 'talk' ? 'talk' : h.kind === 'take' ? 'take' : h.kind === 'door' ? 'door' : h.kind === 'look' ? 'look' : 'use';
    return { icon, label: `${h.verb} ${h.label}` };
  }
  if (y < SCENE_H) return { icon: 'walk', label: 'Walk here' };
  return { icon: 'walk', label: '' };
}

// Send Wren walking to a floor point; when she arrives, run the queued action.
function walkTo(state, x, pending) {
  const w = state.wren;
  w.targetX = Math.max(70, Math.min(CANVAS_W - 70, x));
  w.facing = w.targetX >= w.x ? 1 : -1;
  w.walking = true;
  state.pending = pending || null;
  state.tabIndex = -1;
}

// Run the action Wren was walking toward. Called by the main loop on arrival.
export function arrive(state) {
  const p = state.pending;
  state.pending = null;
  if (!p) return;
  if (p.itemId) useItemOn(state, p.itemId, p.hotspot);
  else interact(state, p.hotspot);
  if (state.flags.lampLit) sfx('success');
}

// Click handling: dialogue first, then the inventory strip, then the world.
export function handleClick(state, x, y) {
  ensureAudio();
  state.clicks += 1;
  if (state.screen === 'title') {
    state.screen = 'play';
    state.startedAt = state.time;
    sfx('click');
    return;
  }
  if (state.screen === 'won') {
    // The win screen's own listener (in main.js) restarts the game.
    return;
  }
  if (state.dialogue) {
    advanceDialogue(state);
    sfx('click');
    return;
  }
  const slot = inventorySlotAt(state, x, y);
  if (slot) {
    if (state.selected === slot.id) {
      // Clicking the armed item again: put it away — or read it, for the note.
      state.selected = null;
      if (slot.id === 'note') useItemOn(state, 'note', { id: 'note' });
      else sfx('click');
    } else {
      state.selected = slot.id;
      sfx('click');
    }
    return;
  }
  const h = hotspotAt(state, x, y);
  if (h) {
    const itemId = state.selected;
    state.selected = null;
    walkTo(state, h.floor.x, { hotspot: h, itemId });
    sfx('step');
    return;
  }
  if (y < SCENE_H) {
    state.selected = null;
    walkTo(state, x, null);
  }
}

// Hover tracking for the cursor label and the inventory strip.
export function handleHover(state, x, y) {
  state.hover = state.screen === 'play' && !state.dialogue ? hotspotAt(state, x, y) : null;
  const slot = state.screen === 'play' ? inventorySlotAt(state, x, y) : null;
  state.hoveredItem = slot ? slot.id : null;
  state.mouse = { x, y };
}

// Keyboard: Tab cycles hotspots, Enter uses the highlighted one, arrows walk,
// number keys arm inventory items, Esc puts things away, M mutes.
export function handleKey(state, evt) {
  ensureAudio();
  const k = evt.key;
  if (state.screen === 'title' && (k === 'Enter' || k === ' ')) {
    state.screen = 'play';
    state.startedAt = state.time;
    return;
  }
  if (k === 'm' || k === 'M') {
    setMuted(!isMuted());
    state.muted = isMuted();
    return;
  }
  if (state.screen !== 'play') return;
  if (state.dialogue) {
    if (k === 'Enter' || k === ' ' || k === 'Escape') advanceDialogue(state);
    return;
  }
  if (k === 'Tab') {
    evt.preventDefault();
    const list = visibleHotspots(state);
    if (list.length === 0) return;
    state.tabIndex = evt.shiftKey
      ? (state.tabIndex <= 0 ? list.length - 1 : state.tabIndex - 1)
      : (state.tabIndex + 1) % list.length;
    state.hover = list[state.tabIndex];
    return;
  }
  if (k === 'Enter' || k === ' ') {
    const h = state.tabIndex >= 0 ? visibleHotspots(state)[state.tabIndex] : state.hover;
    if (h) {
      const itemId = state.selected;
      state.selected = null;
      walkTo(state, h.floor.x, { hotspot: h, itemId });
    }
    return;
  }
  if (k === 'Escape') {
    state.selected = null;
    state.tabIndex = -1;
    state.hover = null;
    return;
  }
  if (k >= '1' && k <= '9') {
    const idx = Number(k) - 1;
    const id = state.inventory[idx];
    if (id) state.selected = state.selected === id ? null : id;
    return;
  }
  if (k === 'ArrowLeft' || k === 'a' || k === 'A') {
    walkTo(state, state.wren.x - 90, null);
    return;
  }
  if (k === 'ArrowRight' || k === 'd' || k === 'D') {
    walkTo(state, state.wren.x + 90, null);
  }
}

// Bind the canvas and keyboard. Returns nothing; state is mutated in place.
export function bindInput(canvas, state) {
  canvas.addEventListener('pointermove', (evt) => {
    const p = canvasPos(canvas, evt);
    handleHover(state, p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (evt) => {
    const p = canvasPos(canvas, evt);
    handleClick(state, p.x, p.y);
  });
  window.addEventListener('keydown', (evt) => handleKey(state, evt));
  canvas.addEventListener('contextmenu', (evt) => evt.preventDefault());
}
