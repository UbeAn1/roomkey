// shadows.js — wall shadows of the furniture. At 270° the lamp, armchair and desk line up
// so their shadows become the three keypad digits 4, 7 and 1; elsewhere they stay loose.
import { FONTS, ROOM, SHADOW_DIGITS, SHADOW_SOURCES } from './config.js';
import { clamp, glow } from './paint.js';

export function shadowsAligned(state) {
  return state.orientation === 3 && !state.rotation.active;
}

export function shadowSources(layout) {
  return SHADOW_SOURCES.map((kind) => layout.items.find((item) => item.kind === kind)).filter(Boolean);
}

function drawLooseShadow(ctx, item, time) {
  const cx = item.x + 8 + Math.sin(time * 0.6 + item.index) * 2;
  const cy = item.baseY - item.h - 16;
  const rx = Math.max(26, item.w * 0.62);
  const ry = Math.max(22, item.h * 0.3);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.18 + Math.sin(time * 0.4 + item.index) * 0.02);
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, rx);
  g.addColorStop(0, 'rgba(2, 8, 10, 0.42)');
  g.addColorStop(0.55, 'rgba(2, 8, 10, 0.22)');
  g.addColorStop(1, 'rgba(2, 8, 10, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawShadowDigit(ctx, digit, x, baseline, size, time, index) {
  const pulse = 0.92 + Math.sin(time * 2.1 + index) * 0.05;
  ctx.save();
  ctx.translate(x, baseline);
  ctx.transform(1, 0, -0.14, 1, 0, 0);
  ctx.font = `900 ${size}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = `rgba(244, 224, 170, ${0.26 * pulse})`;
  ctx.lineWidth = 9;
  ctx.strokeText(digit, 0, 0);
  ctx.fillStyle = `rgba(232, 194, 122, ${0.24 * pulse})`;
  ctx.fillText(digit, 5, 5);
  ctx.fillStyle = `rgba(2, 7, 9, ${0.82 * pulse})`;
  ctx.fillText(digit, 0, 0);
  ctx.fillStyle = 'rgba(255, 224, 158, 0.7)';
  ctx.font = `bold 13px ${FONTS.mono}`;
  ctx.fillText(`[ ${digit} ]`, 0, 20);
  ctx.restore();
}

/** Draws wall shadows inside the room square, after the shell and before the furniture. */
export function drawWallShadows(ctx, state, layout, time) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(ROOM.x + 6, ROOM.y + 6, ROOM.size - 12, ROOM.size - 12);
  ctx.clip();
  for (const item of layout.items) drawLooseShadow(ctx, item, time);
  if (shadowsAligned(state)) {
    shadowSources(layout).forEach((item, i) => {
      const x = clamp(item.x, ROOM.x + 62, ROOM.x + ROOM.size - 62);
      glow(ctx, x, 400, 92, '255, 190, 110', 0.09);
      drawShadowDigit(ctx, SHADOW_DIGITS[i] || '?', x, 430, 168, time, i);
    });
  }
  ctx.restore();
}
