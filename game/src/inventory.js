// inventory.js — the strip at the bottom of the screen.
// One job: lay out the carried items, draw them, and say which slot (if any)
// a click lands in. The rules for using an item live in puzzles.js.

import { INVENTORY_Y, INVENTORY_H, CANVAS_W } from './config.js';
import { ITEM_DEFS } from './state.js';
import { drawItemIcon } from './art.js';
import { roundRect } from './paint.js';

const SLOT = 56;
const GAP = 10;

// Slots are centred as a row. Returns [{id, x, y, size}] in strip order.
export function inventorySlots(state) {
  const n = state.inventory.length;
  if (n === 0) return [];
  const total = n * SLOT + (n - 1) * GAP;
  const startX = (CANVAS_W - total) / 2;
  return state.inventory.map((id, i) => ({
    id,
    x: startX + i * (SLOT + GAP),
    y: INVENTORY_Y + (INVENTORY_H - SLOT) / 2,
    size: SLOT,
  }));
}

export function inventorySlotAt(state, x, y) {
  if (y < INVENTORY_Y || y > INVENTORY_Y + INVENTORY_H) return null;
  for (const slot of inventorySlots(state)) {
    if (x >= slot.x && x <= slot.x + slot.size && y >= slot.y && y <= slot.y + slot.size) return slot;
  }
  return null;
}

export function drawInventory(ctx, state) {
  // Strip background: dark leather with a brass edge.
  ctx.fillStyle = 'rgba(16, 22, 26, 0.96)';
  ctx.fillRect(0, INVENTORY_Y, CANVAS_W, INVENTORY_H);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(0, INVENTORY_Y, CANVAS_W, 2);
  ctx.fillStyle = '#8a6a3a';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Satchel', 18, INVENTORY_Y + 24);
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = '#9aa5a0';
  ctx.fillText(state.selected ? 'Choose where to use it — or click it again to put it away.' : 'Click an object, then click the world.', 18, INVENTORY_Y + 44);

  const slots = inventorySlots(state);
  if (slots.length === 0) {
    ctx.fillStyle = '#5a6a70';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('— empty for now —', CANVAS_W / 2, INVENTORY_Y + INVENTORY_H / 2 + 5);
    return;
  }
  for (const slot of slots) {
    const selected = state.selected === slot.id;
    ctx.fillStyle = selected ? '#3d2f16' : '#232d33';
    roundRect(ctx, slot.x, slot.y, slot.size, slot.size, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd98a' : '#5a6a70';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, slot.x, slot.y, slot.size, slot.size, 8);
    ctx.stroke();
    drawItemIcon(ctx, slot.id, slot.x + slot.size / 2, slot.y + slot.size / 2, 34);
  }
  // Name of the hovered / selected item, centred under the strip's right side.
  const labelId = state.hoveredItem || state.selected;
  if (labelId) {
    ctx.fillStyle = '#f2e3c0';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(ITEM_DEFS[labelId].name, CANVAS_W - 18, INVENTORY_Y + 24);
    ctx.fillStyle = '#9aa5a0';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.fillText(ITEM_DEFS[labelId].blurb, CANVAS_W - 18, INVENTORY_Y + 44);
  }
}
