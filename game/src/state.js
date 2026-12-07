// state.js — the whole game state in one plain object, plus fresh-state factory.
// One job: what is true about the world right now (scene, flags, inventory,
// dialogue, Wren's walk). No drawing and no puzzle rules live here.

import { CANVAS_W } from './config.js';

export const SCENES = ['cottage', 'lamproom'];

// Item ids the player can carry. Order here is the inventory strip order.
export const ITEM_DEFS = {
  oil: { name: 'Brass Oil Can', blurb: 'Grandfather’s oil can. Still half full, still smelling of cloves.' },
  matches: { name: 'Box of Matches', blurb: '“Storm matches — strike anywhere.” Three left.' },
  biscuit: { name: 'Ship’s Biscuit', blurb: 'Hard as a roof tile. Gulls go mad for it.' },
  key: { name: 'Brass Key', blurb: 'Heavy, warm from the drawer. Stamped with a tiny lighthouse.' },
  note: { name: 'Grandfather’s Note', blurb: 'Folded twice, in his shaky hand.' },
  wick: { name: 'Dry Wick', blurb: 'A fresh wick, kept behind the portrait where the damp can’t reach.' },
};

export function freshState() {
  return {
    screen: 'title', // 'title' | 'play' | 'won'
    scene: 'cottage',
    time: 0, // seconds since boot, drives rain, flame flicker, gull bob
    // Wren, the player character. x/y is her feet on the floor.
    wren: { x: 640, y: 470, facing: 1, walking: false, targetX: 640, walkPhase: 0 },
    // Story flags. The gull remembers these; the puzzles read them.
    flags: {
      metGull: false,
      fedGull: false,
      drawerOiled: false,
      drawerOpen: false,
      keyTaken: false,
      noteRead: false,
      wickFound: false,
      wickTaken: false,
      doorUnlocked: false,
      lampWicked: false,
      lampLit: false,
      crankTurned: false,
      examinedWindow: false,
      examinedFire: false,
    },
    inventory: [], // item ids, in strip order
    selected: null, // item id armed for "use on" — null means plain click
    dialogue: null, // { speaker, text, shown, queue: [{speaker,text}] } | null
    hover: null, // hotspot id under the mouse, or null
    tabIndex: -1, // keyboard hotspot cycling (-1 = none highlighted)
    pending: null, // { hotspotId, itemId|null } queued until Wren arrives
    hint: '', // one-line contextual hint under the inventory strip
    clicks: 0,
    startedAt: 0,
    muted: false,
    beamAngle: 0, // lamp beam sweep, only after the lamp is lit
  };
}

// Add an item if it is not already carried. Returns true when it was new.
export function giveItem(state, id) {
  if (!state.inventory.includes(id)) {
    state.inventory.push(id);
    return true;
  }
  return false;
}

export function takeItem(state, id) {
  const i = state.inventory.indexOf(id);
  if (i >= 0) state.inventory.splice(i, 1);
  if (state.selected === id) state.selected = null;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

// Queue a line (or several) in the dialogue bar. The bar shows one line at a
// time; clicking advances. A line with speaker '' is narration.
export function say(state, speaker, text) {
  const line = { speaker, text };
  if (state.dialogue) {
    state.dialogue.queue.push(line);
  } else {
    state.dialogue = { speaker, text, shown: 0, queue: [] };
  }
}

export function sayMany(state, lines) {
  for (const [speaker, text] of lines) say(state, speaker, text);
}

// Advance the dialogue bar. Returns true while a line is still showing.
export function advanceDialogue(state) {
  const d = state.dialogue;
  if (!d) return false;
  if (d.shown < d.text.length) {
    d.shown = d.text.length; // finish the typewriter instantly
    return true;
  }
  const next = d.queue.shift();
  if (next) {
    state.dialogue = { speaker: next.speaker, text: next.text, shown: 0, queue: d.queue };
    return true;
  }
  state.dialogue = null;
  return false;
}

// The floor line Wren walks on, per scene (canvas y of her feet).
export function floorY(scene) {
  return scene === 'cottage' ? 470 : 478;
}

export function clampWren(state) {
  state.wren.x = Math.max(70, Math.min(CANVAS_W - 70, state.wren.x));
}
