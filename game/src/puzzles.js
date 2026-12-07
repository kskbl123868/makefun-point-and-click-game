// puzzles.js — what happens when Wren reaches a hotspot, with or without an
// item in hand. One job: the puzzle chain and the story's cause and effect.
// The chain: oil the drawer → key + note → feed the gull → the wick behind
// the portrait → unlock the stair → wick the lamp → strike a match → light.

import { giveItem, takeItem, hasItem, say, sayMany } from './state.js';
import { EXAMINE, NOTE_TEXT, gullFirstMeeting, gullHungry, gullFed, gullAfterWick, refusalFor } from './dialogue.js';
import { floorY } from './state.js';

// Plain click on a hotspot (no item armed). Wren walks there first; this runs
// when she arrives.
export function interact(state, hotspot) {
  const f = state.flags;
  switch (hotspot.id) {
    case 'gull': {
      if (!f.metGull) gullFirstMeeting(state);
      else if (!f.fedGull) gullHungry(state);
      else if (!f.wickFound) gullFed(state);
      else gullAfterWick(state);
      return;
    }
    case 'oil': {
      giveItem(state, 'oil');
      say(state, '', 'Taken: the brass oil can. It sloshes, half full.');
      return;
    }
    case 'matches': {
      giveItem(state, 'matches');
      say(state, '', 'Taken: the box of storm matches. Three left — strike them well.');
      return;
    }
    case 'biscuit': {
      giveItem(state, 'biscuit');
      say(state, '', 'Taken: a ship’s biscuit from the pantry tin. Hard as a roof tile.');
      return;
    }
    case 'drawer':
    case 'desk': {
      if (!f.drawerOiled) {
        say(state, '', 'The drawer is stuck fast — rusted shut in the salt air. It wants oil, and a firm hand.');
      } else if (!f.drawerOpen) {
        openDrawer(state);
      }
      return;
    }
    case 'portrait': {
      if (!f.metGull || !f.fedGull) {
        say(state, '', EXAMINE.portrait);
        if (f.metGull) say(state, 'Wren', 'The gull said something about this portrait… but he wants feeding first.');
      } else if (!f.wickFound) {
        f.wickFound = true;
        sayMany(state, [
          ['', 'Wren swings the portrait aside on its hidden hinge. Behind it, a dry niche — and a pale, dry wick.'],
          ['Wren', 'There you are. The gull was right.'],
        ]);
      } else if (!f.wickTaken) {
        giveItem(state, 'wick');
        f.wickTaken = true;
        say(state, '', 'Taken: the dry wick. It smells of clean cotton and safety.');
      }
      return;
    }
    case 'door': {
      if (!f.doorUnlocked) {
        say(state, '', 'The stair door is locked. The keyhole is brass, and shaped like a tiny lighthouse.');
      } else {
        state.scene = 'lamproom';
        state.wren.x = 150;
        state.wren.y = floorY('lamproom');
        state.wren.targetX = 150;
        say(state, '', 'Up the spiral stair, ninety-seven steps, into the cold glass room at the top of the world.');
      }
      return;
    }
    case 'stairs': {
      state.scene = 'cottage';
      state.wren.x = 1120;
      state.wren.y = floorY('cottage');
      state.wren.targetX = 1120;
      say(state, '', 'Down the spiral stair, back into the warm dark of the cottage.');
      return;
    }
    case 'lamp': {
      if (state.flags.lampLit) {
        say(state, '', 'The lamp burns bright and steady. Its beam is out there now, turning the dark into a road.');
      } else if (!f.lampWicked) {
        say(state, '', EXAMINE.lampDark);
      } else {
        say(state, '', EXAMINE.lampWicked);
      }
      return;
    }
    case 'crank': {
      f.crankTurned = !f.crankTurned;
      say(state, '', f.crankTurned
        ? 'Wren turns the crank. The lens groans and begins its slow sweep — left, right, left — ready for a flame.'
        : 'Wren turns the crank back. The lens settles, patient as a held breath.');
      return;
    }
    case 'window': f.examinedWindow = true; say(state, '', EXAMINE.window); return;
    case 'fire': f.examinedFire = true; say(state, '', EXAMINE.fire); return;
    case 'rug': say(state, '', EXAMINE.rug); return;
    case 'sea': say(state, '', EXAMINE.sea); return;
    case 'chart': say(state, '', EXAMINE.chart); return;
    case 'lens': say(state, '', EXAMINE.lens); return;
    default:
      say(state, '', 'Nothing happens.');
  }
}

// Use an inventory item on a hotspot. Returns true when the pair did something.
export function useItemOn(state, itemId, hotspot) {
  const f = state.flags;
  // The gull eats the biscuit.
  if (itemId === 'biscuit' && hotspot.id === 'gull') {
    takeItem(state, 'biscuit');
    f.fedGull = true;
    gullFed(state);
    return true;
  }
  // Oil frees the stuck drawer.
  if (itemId === 'oil' && (hotspot.id === 'drawer' || hotspot.id === 'desk')) {
    if (f.drawerOpen) return false;
    f.drawerOiled = true;
    openDrawer(state);
    return true;
  }
  // The brass key opens the stair door.
  if (itemId === 'key' && hotspot.id === 'door') {
    if (f.doorUnlocked) return false;
    f.doorUnlocked = true;
    sayMany(state, [
      ['', 'The brass key turns like it was made for this lock — because it was.'],
      ['Wren', 'Up we go. Ninety-seven steps.'],
    ]);
    return true;
  }
  // The dry wick goes into the lamp.
  if (itemId === 'wick' && hotspot.id === 'lamp') {
    if (f.lampWicked || f.lampLit) return false;
    takeItem(state, 'wick');
    f.lampWicked = true;
    say(state, '', 'Wren seats the dry wick in the lamp and trims it square. It only wants a match now.');
    return true;
  }
  // Matches light the wicked lamp: the win.
  if (itemId === 'matches' && hotspot.id === 'lamp') {
    if (f.lampLit) return false;
    if (!f.lampWicked) {
      say(state, '', 'The wick is soaked through. A match would hiss and die. It needs a dry wick first.');
      return true;
    }
    takeItem(state, 'matches');
    lightTheLamp(state);
    return true;
  }
  // Reading the note from the inventory is a use on nothing in particular.
  if (itemId === 'note') {
    f.noteRead = true;
    sayMany(state, NOTE_TEXT.map((line) => ['', line]));
    return true;
  }
  // Everything else: a story-flavoured refusal, never silence.
  say(state, '', refusalFor(itemId, hotspot.id));
  return true;
}

function openDrawer(state) {
  state.flags.drawerOpen = true;
  giveItem(state, 'key');
  state.flags.keyTaken = true;
  giveItem(state, 'note');
  sayMany(state, [
    ['', 'The oil does its work. The drawer sighs open — and inside, a brass key and a folded note.'],
    ['Wren', 'Grandad’s key. And his handwriting. I’d know it anywhere.'],
  ]);
}

function lightTheLamp(state) {
  state.flags.lampLit = true;
  sayMany(state, [
    ['', 'The match flares. The wick catches — and the great lamp wakes up.'],
    ['', 'Light pours out over the black water, a road of gold, sweeping left, sweeping right.'],
    ['Captain Brine', 'SQUAWK! There she is! The Merryweather will see it! She’ll see it!'],
  ]);
  // The win screen follows once the last line is read; main.js watches for it.
}
