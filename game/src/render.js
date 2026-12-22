// render.js — the top-level painter: backdrop, room, HUD, and the title / win
// overlays. One call per frame draws the whole 1280x720 canvas.

import { H, W } from './config.js';
import { drawRoom } from './render-room.js';
import { drawHud, drawTitleScreen, drawWinScreen } from './render-hud.js';

export function createRenderer(canvas) {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { alpha: false });

  function draw(state, time, hover) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.setLineDash([]);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    ctx.fillStyle = '#040b0a';
    ctx.fillRect(0, 0, W, H);
    drawRoom(ctx, state, time, hover);
    if (state.phase === 'title') {
      drawTitleScreen(ctx, state, time, hover);
      return;
    }
    drawHud(ctx, state, time, hover);
    if (state.phase === 'won') drawWinScreen(ctx, state, time, hover);
  }

  return { draw, ctx };
}
