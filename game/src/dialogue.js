// dialogue.js — every spoken line in the game, and Captain Brine's memory.
// One job: what people (and one clockwork gull) say. The gull's lines change
// with the story flags, so he remembers what the player did — feed him once
// and he never forgets it; ask twice and he says so.

import { say, sayMany } from './state.js';

// Lines the gull gives the first time Wren talks to him.
export function gullFirstMeeting(state) {
  state.flags.metGull = true;
  sayMany(state, [
    ['Captain Brine', 'Squawk! A keeper! A real live keeper, after all these years!'],
    ['Captain Brine', 'Name’s Brine. Captain Brine. I mind this window. Somebody has to.'],
    ['Wren', 'The lamp is dark, Captain. The Merryweather comes at dawn.'],
    ['Captain Brine', 'Then you’d best relight it, girl. And mind — a gull’s memory is long, and his stomach is longer.'],
    ['', 'The gull eyes your pockets hopefully. He looks hungry.'],
  ]);
}

// The gull, met before, not yet fed. He repeats his hint, a little less politely.
export function gullHungry(state) {
  sayMany(state, [
    ['Captain Brine', 'Still here, still hungry. A biscuit would loosen my tongue something wonderful.'],
    ['Wren', 'You’re a clockwork bird. You don’t even have a stomach.'],
    ['Captain Brine', 'And yet, somehow, I am starving. Funny how that works.'],
  ]);
}

// The gull, fed. He keeps his word and tells Wren where the spare wick hides.
export function gullFed(state) {
  sayMany(state, [
    ['Captain Brine', 'Ahh. Crisp. Salty. A biscuit fit for a captain.'],
    ['Captain Brine', 'A deal’s a deal. Your grandfather kept a spare wick behind the portrait — the one of the old keeper, over the desk.'],
    ['Captain Brine', 'The damp never reaches it there. Clever old bird, your grandfather. Cleverer than me, and I am very clever.'],
    ['Wren', 'Thank you, Captain.'],
    ['Captain Brine', 'Bring the light back, girl. I’ll be watching from my window. It’s what I do.'],
  ]);
}

// The gull after the wick is found: he remembers, and cheers Wren on.
export function gullAfterWick(state) {
  if (state.flags.lampLit) {
    say(state, 'Captain Brine', 'Look at that! The light! I knew you had it in you, girl. SQUAWK!');
    return;
  }
  sayMany(state, [
    ['Captain Brine', 'You’ve got the wick. Now up those stairs, and mind the last step — it creaks like a guilty conscience.'],
    ['Wren', 'If the lamp won’t light, I’m coming back for more advice.'],
    ['Captain Brine', 'And I’ll be here. I am always here. It’s the job.'],
  ]);
}

// Grandfather's note, read from the inventory. The hint the player needs.
export const NOTE_TEXT = [
  '“Wren — if you’re reading this, the lamp has gone out again, and I’m either asleep or at sea.”',
  '“The drawer sticks. Oil it. The brass key is inside. The lamp room door takes it.”',
  '“A dry wick is behind my portrait. The gull knows, but he’ll want feeding first. Gulls always do.”',
  '“Matches are on the mantel. Strike one, say hello to the dark, and bring the light home. — Grandad.”',
];

// One-off examine lines for the scenery, so the room is worth re-reading.
export const EXAMINE = {
  window: 'Rain hammers the round window. Somewhere out there, past the black water, the Merryweather is coming — and she cannot see the rocks.',
  fire: 'The fire is banked low but alive. Grandfather always said a keeper’s fire never goes out. Tonight, the lamp did instead.',
  rug: 'A braided rug, salt-stiff and older than Wren. The pattern is a lighthouse, stitched by a keeper’s wife who never learned to swim.',
  chart: 'A sea chart, pinned and re-pinned. Someone has circled Gull Rock in red and written “HOME” under it in shaky capitals.',
  bench: 'The workbench: oil, rags, a bent screwdriver, and a dozen small brass parts that all look important and none of which Wren can name.',
  shelf: 'Jars of nails, a coil of wick, a spare lens cloth. Everything a lighthouse needs, except the one thing it needs most: light.',
  portrait: 'The portrait of the old keeper — Wren’s grandfather, young and stern, painted the year the tower was built.',
  lens: 'The great Fresnel lens, taller than Wren. Even dark, it throws the room’s little light back in a hundred bright pieces.',
  crank: 'A brass crank, green at the edges. It turns the lens, so the beam sweeps instead of staring. It turns smoothly, and it changes nothing — the lamp is still dark.',
  sea: 'From up here the storm looks almost beautiful: black water, white horses, and no light at all where the lamp should be.',
  stairs: 'The spiral stair winds down into the warm dark of the cottage. Wren’s boots know every step.',
  lampDark: 'The lamp: a cold brass cage, a soaked black wick, and a smell of old oil. It needs a dry wick — and then a flame.',
  lampWicked: 'The new wick sits snug in the lamp, pale and dry and ready. It only wants a match.',
};

// Refusals when an item is used on the wrong thing — story-flavoured, never silent.
export function refusalFor(itemId, hotspotId) {
  const lines = {
    oil: {
      drawer: 'The oil can is already doing its work here.',
      default: 'Wren tips the can. Nothing here wants oiling — it only wants a wipe.',
    },
    matches: {
      lamp: 'The wick is soaked through. A match would hiss and die. It needs a dry wick first.',
      default: 'Wren strikes a match. It flares, gutters, and dies. Better to save them.',
    },
    biscuit: {
      gull: 'The gull snaps it up before Wren can even offer it properly.',
      default: 'Wren considers eating the biscuit herself. It would break a tooth. Best saved.',
    },
    key: {
      door: 'The key is already turning in this lock.',
      default: 'The brass key doesn’t fit anything here. It fits a door — a particular door.',
    },
    note: {
      default: 'Wren re-reads the note. The handwriting hasn’t changed. The advice hasn’t either.',
    },
    wick: {
      lamp: 'The lamp already has its wick.',
      default: 'A dry wick is no good anywhere but a lamp.',
    },
  };
  const byItem = lines[itemId] || {};
  return byItem[hotspotId] || byItem.default || 'That doesn’t work here.';
}
