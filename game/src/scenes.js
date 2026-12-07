// scenes.js — what can be clicked in each room.
// One job: the hotspot table. Each hotspot names its place on the canvas, the
// floor point Wren walks to, the verb the cursor shows, and what kind of thing
// it is. The rules for what happens live in puzzles.js; this file only says
// what is there.

import { floorY } from './state.js';

// marker: where the golden hotspot ring is drawn (canvas x, y).
export function hotspotsFor(scene) {
  if (scene === 'cottage') {
    return [
      {
        id: 'window', kind: 'look', label: 'the storm window',
        verb: 'Look at', rect: { x: 208, y: 113, w: 184, h: 184 },
        floor: { x: 300, y: floorY('cottage') }, marker: { x: 300, y: 205 },
      },
      {
        id: 'portrait', kind: 'use', label: 'the old keeper’s portrait',
        verb: 'Look behind', rect: { x: 468, y: 54, w: 104, h: 132 },
        floor: { x: 520, y: floorY('cottage') }, marker: { x: 520, y: 120 },
      },
      {
        id: 'desk', kind: 'use', label: 'Grandfather’s desk',
        verb: 'Open', rect: { x: 410, y: 330, w: 220, h: 110 },
        floor: { x: 520, y: floorY('cottage') }, marker: { x: 520, y: 372 },
      },
      {
        id: 'drawer', kind: 'use', label: 'the stuck drawer',
        verb: 'Pull', rect: { x: 442, y: 356, w: 156, h: 52 },
        floor: { x: 520, y: floorY('cottage') }, marker: { x: 520, y: 380 },
      },
      {
        id: 'oil', kind: 'take', label: 'the brass oil can',
        verb: 'Take', rect: { x: 88, y: 356, w: 92, h: 60 },
        floor: { x: 140, y: floorY('cottage') }, marker: { x: 134, y: 382 },
      },
      {
        id: 'matches', kind: 'take', label: 'the box of matches',
        verb: 'Take', rect: { x: 1020, y: 142, w: 60, h: 40 },
        floor: { x: 1062, y: floorY('cottage') }, marker: { x: 1050, y: 162 },
      },
      {
        id: 'biscuit', kind: 'take', label: 'the pantry tin',
        verb: 'Open', rect: { x: 758, y: 96, w: 60, h: 52 },
        floor: { x: 770, y: floorY('cottage') }, marker: { x: 788, y: 122 },
      },
      {
        id: 'fire', kind: 'look', label: 'the fireplace',
        verb: 'Look at', rect: { x: 984, y: 190, w: 156, h: 180 },
        floor: { x: 1062, y: floorY('cottage') }, marker: { x: 1062, y: 300 },
      },
      {
        id: 'rug', kind: 'look', label: 'the braided rug',
        verb: 'Look at', rect: { x: 450, y: 486, w: 380, h: 50 },
        floor: { x: 640, y: floorY('cottage') }, marker: { x: 640, y: 512 },
      },
      {
        id: 'door', kind: 'door', label: 'the stair door',
        verb: 'Climb', rect: { x: 1162, y: 180, w: 106, h: 240 },
        floor: { x: 1180, y: floorY('cottage') }, marker: { x: 1215, y: 300 },
      },
      // Last in the list wins an overlap: the gull perches on the window's
      // sill, so he must beat the window where the two rects meet.
      {
        id: 'gull', kind: 'talk', label: 'Captain Brine',
        verb: 'Talk to', rect: { x: 258, y: 262, w: 96, h: 76 },
        floor: { x: 330, y: floorY('cottage') }, marker: { x: 306, y: 296 },
      },
    ];
  }
  // lamproom
  return [
    {
      id: 'lamp', kind: 'use', label: 'the great lamp',
      verb: 'Tend', rect: { x: 548, y: 168, w: 184, h: 220 },
      floor: { x: 640, y: floorY('lamproom') }, marker: { x: 640, y: 280 },
    },
    {
      id: 'crank', kind: 'use', label: 'the brass crank',
      verb: 'Turn', rect: { x: 970, y: 380, w: 80, h: 90 },
      floor: { x: 1010, y: floorY('lamproom') }, marker: { x: 1010, y: 420 },
    },
    {
      id: 'sea', kind: 'look', label: 'the storm sea',
      verb: 'Look at', rect: { x: 60, y: 50, w: 240, h: 300 },
      floor: { x: 180, y: floorY('lamproom') }, marker: { x: 180, y: 200 },
    },
    {
      id: 'chart', kind: 'look', label: 'the sea chart',
      verb: 'Look at', rect: { x: 368, y: 66, w: 104, h: 128 },
      floor: { x: 420, y: floorY('lamproom') }, marker: { x: 420, y: 130 },
    },
    {
      id: 'stairs', kind: 'door', label: 'the stair down',
      verb: 'Go down', rect: { x: 44, y: 240, w: 106, h: 220 },
      floor: { x: 120, y: floorY('lamproom') }, marker: { x: 90, y: 330 },
    },
  ];
}

// Hotspots that should not be offered right now (taken items, spent puzzles).
export function visibleHotspots(state) {
  const all = hotspotsFor(state.scene);
  const f = state.flags;
  return all.filter((h) => {
    if (h.id === 'oil' && state.inventory.includes('oil')) return false;
    if (h.id === 'matches' && state.inventory.includes('matches')) return false;
    if (h.id === 'biscuit' && (state.inventory.includes('biscuit') || f.fedGull)) return false;
    if (h.id === 'drawer' && f.drawerOpen) return false;
    if (h.id === 'desk' && f.drawerOpen) return false;
    if (h.id === 'portrait' && f.wickFound && f.wickTaken) return false;
    return true;
  });
}

export function hotspotAt(state, x, y) {
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const r = list[i].rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return list[i];
  }
  return null;
}
