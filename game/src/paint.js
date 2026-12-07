// paint.js — small canvas helpers every painter shares.
// One job: gradients, glows, grain and text wrapping, so the scene painters
// stay about shapes and story instead of canvas bookkeeping.

import { CANVAS_W, CANVAS_H } from './config.js';

// A vertical gradient fill for a rectangle.
export function vgrad(ctx, x, y, w, h, top, bottom) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

// A soft radial glow: colour at the centre fading to transparent.
export function glow(ctx, x, y, radius, colour, alpha = 0.55) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// A pre-rendered grain tile, drawn over a scene at low alpha to give the
// painting a paper texture. Built once, lazily, and reused.
let grainTile = null;
export function grain(ctx, alpha = 0.07) {
  if (!grainTile) {
    grainTile = document.createElement('canvas');
    grainTile.width = 160;
    grainTile.height = 160;
    const g = grainTile.getContext('2d');
    const img = g.createImageData(160, 160);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 110 + Math.floor(Math.random() * 90);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  const pattern = ctx.createPattern(grainTile, 'repeat');
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.restore();
}

// Darken the corners so the scene has a focal point in the middle.
export function vignette(ctx, strength = 0.34) {
  const g = ctx.createRadialGradient(
    CANVAS_W / 2, CANVAS_H / 2, CANVAS_H * 0.35,
    CANVAS_W / 2, CANVAS_H / 2, CANVAS_H * 0.95,
  );
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}

// Wrap text to a max width. Returns the lines.
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// A flickering flame: layered teardrops that wobble with time t.
export function drawFlame(ctx, x, y, size, t, seed = 0) {
  const wob = Math.sin(t * 9 + seed) * size * 0.06;
  ctx.save();
  ctx.translate(x + wob, y);
  const layers = [
    { s: 1.0, c: 'rgba(255, 122, 26, 0.85)' },
    { s: 0.66, c: 'rgba(255, 190, 80, 0.95)' },
    { s: 0.36, c: 'rgba(255, 240, 180, 1)' },
  ];
  for (const { s, c } of layers) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(0, -size * s);
    ctx.bezierCurveTo(size * 0.55 * s, -size * 0.35 * s, size * 0.42 * s, size * 0.45 * s, 0, size * 0.5 * s);
    ctx.bezierCurveTo(-size * 0.42 * s, size * 0.45 * s, -size * 0.55 * s, -size * 0.35 * s, 0, -size * s);
    ctx.fill();
  }
  ctx.restore();
}
