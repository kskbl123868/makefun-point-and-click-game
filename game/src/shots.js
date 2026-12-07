// shots.js — deterministic states for the maker's screenshots.
// One job: given ?shot=N in the URL, set the game up exactly as one of the
// four hand-in screenshots needs it (scene, flags, inventory, dialogue line,
// Wren's place), with the typewriter already finished. These presets are only
// a starting state; the game underneath is the same game the player plays.

import { giveItem, say, floorY } from './state.js';

function setDialogue(state, speaker, text) {
  state.dialogue = { speaker, text, shown: text.length, queue: [] };
}

export function applyShotPreset(state) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return false;
  state.screen = 'play';
  state.time = 1.2; // fixed moment, so the rain and flames sit still
  state.startedAt = 0;

  if (shot === '1') {
    // Cover: the cottage, Wren mid-room, the gull talking, oil can + matches.
    state.scene = 'cottage';
    state.flags.metGull = true;
    giveItem(state, 'oil');
    giveItem(state, 'matches');
    state.wren.x = 600;
    state.wren.y = floorY('cottage');
    state.wren.targetX = 600;
    state.wren.facing = -1;
    setDialogue(state, 'Captain Brine', 'Squawk! A keeper! A real live keeper, after all these years!');
    state.hover = { id: 'gull', marker: { x: 306, y: 296 } };
    state.mouse = { x: 306, y: 296 }; // the cursor rests on the gull: "Talk to Captain Brine"
  } else if (shot === '2') {
    // The drawer, oiled open: key and note found, the story turning.
    state.scene = 'cottage';
    state.flags.metGull = true;
    state.flags.drawerOiled = true;
    state.flags.drawerOpen = true;
    state.flags.keyTaken = true;
    giveItem(state, 'oil');
    giveItem(state, 'key');
    giveItem(state, 'note');
    state.wren.x = 560;
    state.wren.y = floorY('cottage');
    state.wren.targetX = 560;
    state.wren.facing = 1;
    setDialogue(state, '', 'The oil does its work. The drawer sighs open — and inside, a brass key and a folded note.');
    state.mouse = { x: 520, y: 120 }; // the cursor rests on the portrait: the gull's secret
  } else if (shot === '3') {
    // The lamp room: the wick is in, the lamp only wants a match.
    state.scene = 'lamproom';
    state.flags.metGull = true;
    state.flags.fedGull = true;
    state.flags.wickFound = true;
    state.flags.wickTaken = true;
    state.flags.doorUnlocked = true;
    state.flags.lampWicked = true;
    giveItem(state, 'key');
    giveItem(state, 'matches');
    state.wren.x = 520;
    state.wren.y = floorY('lamproom');
    state.wren.targetX = 520;
    state.wren.facing = 1;
    setDialogue(state, '', 'The new wick sits snug in the lamp, pale and dry and ready. It only wants a match.');
    state.mouse = { x: 640, y: 280 }; // the cursor rests on the lamp: "Tend the great lamp"
  } else if (shot === '4') {
    // The light is home: the beam sweeps the storm, the gull cheers.
    state.scene = 'lamproom';
    state.flags.metGull = true;
    state.flags.fedGull = true;
    state.flags.wickFound = true;
    state.flags.wickTaken = true;
    state.flags.doorUnlocked = true;
    state.flags.lampWicked = true;
    state.flags.lampLit = true;
    state.beamAngle = -0.5;
    giveItem(state, 'key');
    giveItem(state, 'note');
    state.wren.x = 480;
    state.wren.y = floorY('lamproom');
    state.wren.targetX = 480;
    state.wren.facing = 1;
    setDialogue(state, 'Captain Brine', 'SQUAWK! There she is! The Merryweather will see it! She’ll see it!');
    state.mouse = { x: 640, y: 280 }; // the cursor rests on the lamp, in its light
  }
  return true;
}
