// paint.js — canvas helpers: rounded paths, wrapped text, brass panels, easing and clock text.
import { FONTS, PALETTE } from './config.js';

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const formatClock = (s) => {
  const total = Math.max(0, Math.floor(s));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}
export function fillRR(ctx, x, y, w, h, r, fill) { rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
export function strokeRR(ctx, x, y, w, h, r, stroke, width = 1) { rr(ctx, x, y, w, h, r); ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }

export function wrapLines(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const cand = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(cand).width <= maxWidth || line === '') line = cand;
    else { lines.push(line); line = word; }
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function drawParagraph(ctx, text, x, y, maxWidth, lineHeight, maxLines, fill, font) {
  ctx.save();
  ctx.font = font || `12px ${FONTS.sans}`;
  ctx.fillStyle = fill;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  let lines = wrapLines(ctx, text, maxWidth);
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = lines[maxLines - 1].length > 1 ? `${lines[maxLines - 1].slice(0, -1)}…` : '…';
  }
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight));
  ctx.restore();
  return y + lines.length * lineHeight;
}

export function drawPanel(ctx, rect, opts = {}) {
  const { x, y, w, h } = rect;
  const r = opts.radius ?? 10;
  ctx.save();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, opts.top || '#0d2220');
  g.addColorStop(0.55, opts.mid || PALETTE.panel0);
  g.addColorStop(1, opts.bottom || PALETTE.panel1);
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  rr(ctx, x, y, w, h, r);
  ctx.clip();
  const glowG = ctx.createRadialGradient(x + w / 2, y + 8, 4, x + w / 2, y + 8, w * 0.9);
  glowG.addColorStop(0, 'rgba(232,194,122,0.10)');
  glowG.addColorStop(1, 'rgba(232,194,122,0)');
  ctx.fillStyle = glowG;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  strokeRR(ctx, x + 0.5, y + 0.5, w - 1, h - 1, r, opts.frame || PALETTE.line, 1.6);
  strokeRR(ctx, x + 4.5, y + 4.5, w - 9, h - 9, Math.max(2, r - 3), opts.inner || 'rgba(232,194,122,0.28)', 1);
  ctx.fillStyle = opts.rivet || PALETTE.brassBright;
  for (const [cx, cy] of [[x + 9, y + 9], [x + w - 9, y + 9], [x + 9, y + h - 9], [x + w - 9, y + h - 9]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function glow(ctx, x, y, radius, rgb, alpha = 1) {
  if (radius <= 0 || alpha <= 0) return;
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(0.45, `rgba(${rgb},${alpha * 0.45})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
