// symbols.js — the six vector dial/plaque glyphs and the small lock pictograms.
import { PALETTE } from './config.js';

export function drawSymbol(ctx, name, x, y, size, color, accent) {
  const r = size / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1.2, size * 0.09);
  if (name === 'crescent') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.92, Math.PI * 0.3, Math.PI * 1.7, false);
    ctx.arc(r * 0.46, -r * 0.04, r * 0.76, Math.PI * 1.58, Math.PI * 0.42, true);
    ctx.closePath();
    ctx.fill();
  } else if (name === 'bell') {
    ctx.beginPath();
    ctx.moveTo(-r * 0.78, r * 0.52);
    ctx.quadraticCurveTo(-r * 0.5, r * 0.36, -r * 0.48, -r * 0.04);
    ctx.bezierCurveTo(-r * 0.46, -r * 0.62, -r * 0.18, -r * 0.86, 0, -r * 0.86);
    ctx.bezierCurveTo(r * 0.18, -r * 0.86, r * 0.46, -r * 0.62, r * 0.48, -r * 0.04);
    ctx.quadraticCurveTo(r * 0.5, r * 0.36, r * 0.78, r * 0.52);
    ctx.closePath();
    ctx.fill();
    for (const [bx, by, br] of [[0, r * 0.72, r * 0.17], [0, -r * 0.9, r * 0.13]]) { ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill(); }
  } else if (name === 'eye') {
    ctx.beginPath();
    ctx.moveTo(-r * 0.98, 0);
    ctx.quadraticCurveTo(0, -r * 0.92, r * 0.98, 0);
    ctx.quadraticCurveTo(0, r * 0.92, -r * 0.98, 0);
    ctx.closePath();
    ctx.lineWidth = Math.max(1.4, size * 0.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
    ctx.fill();
    if (accent) { ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(-r * 0.08, -r * 0.08, r * 0.12, 0, Math.PI * 2); ctx.fill(); }
  } else if (name === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const rad = i % 2 === 0 ? r * 0.94 : r * 0.42;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
  } else { ctx.beginPath(); ctx.arc(0, 0, r * 0.6, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

export function drawLockIcon(ctx, id, x, y, size, color, open) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.2, size * 0.08);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const r = size / 2;
  if (id === 'dial') {
    for (const rad of [r * 0.82, r * 0.52]) { ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke(); }
    for (let i = 0; i < 6; i += 1) {
      const a = (i * Math.PI) / 3 + (open ? 0.3 : 0);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86);
      ctx.lineTo(Math.cos(a) * r * 1.04, Math.sin(a) * r * 1.04);
      ctx.stroke();
    }
    ctx.lineWidth = Math.max(1.6, size * 0.11);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(open ? -0.9 : 0.6) * r * 0.5, Math.sin(open ? -0.9 : 0.6) * r * 0.5);
    ctx.stroke();
  } else if (id === 'key') {
    ctx.beginPath();
    ctx.arc(-r * 0.42, 0, r * 0.36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.06, 0);
    ctx.lineTo(r * 0.94, 0);
    ctx.moveTo(r * 0.5, 0);
    ctx.lineTo(r * 0.5, r * 0.38);
    ctx.moveTo(r * 0.78, 0);
    ctx.lineTo(r * 0.78, r * 0.3);
    ctx.stroke();
  } else {
    ctx.strokeRect(-r * 0.66, -r * 0.74, r * 1.32, r * 1.48);
    for (let row = 0; row < 3; row += 1) for (let col = 0; col < 3; col += 1) {
      ctx.beginPath();
      ctx.arc(-r * 0.34 + col * r * 0.34, -r * 0.4 + row * r * 0.34, r * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (open) {
    ctx.strokeStyle = PALETTE.good;
    ctx.lineWidth = Math.max(1.6, size * 0.1);
    ctx.beginPath();
    ctx.moveTo(r * 0.5, -r * 0.9);
    ctx.lineTo(r * 0.74, -r * 0.62);
    ctx.lineTo(r * 1.16, -r * 1.16);
    ctx.stroke();
  }
  ctx.restore();
}
