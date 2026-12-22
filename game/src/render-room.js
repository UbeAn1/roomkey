// render-room.js — paints the room: the turntable portal, the cached painted shell (wallpaper,
// wainscot, floor, window, mirror, ceiling), the live door with its locks, sconces and ceiling
// plaque, then shadows, furniture, chandelier, prompts, the gravity arrow and moonlit escape.
import { FONTS, PALETTE, PORTAL, ROOM, ROOM_PARTS, SOLUTIONS } from './config.js';
import { clamp, glow, rr } from './paint.js';
import { getSet, layoutFurniture, drawFurniture } from './furniture.js';
import { drawWallShadows } from './shadows.js';
import { drawDoorHardware } from './locks.js';
import { localToScreen, liveShellDeg, radians } from './room.js';
import { drawSymbol } from './symbols.js';

const shellCache = new Map();

function paintCeiling(g) {
  const { x, y, w, h } = ROOM_PARTS.ceiling;
  g.fillStyle = '#0c2523';
  g.fillRect(x, y, w, h);
  g.fillStyle = '#3a2a18';
  g.fillRect(x, y + h - 5, w, 5);
  g.fillStyle = 'rgba(232, 194, 122, 0.55)';
  g.fillRect(x, y + h - 5, w, 1.2);
  g.fillStyle = 'rgba(0, 0, 0, 0.45)';
  g.fillRect(x, y + h, w, 3);
}

function damask(g, mx, my, flip) {
  g.save();
  g.translate(mx, my);
  g.scale(1, flip ? -1 : 1);
  g.fillStyle = 'rgba(188, 220, 204, 0.085)';
  g.beginPath();
  g.moveTo(0, -14);
  g.bezierCurveTo(9, -8, 10, 1, 0, 8);
  g.bezierCurveTo(-10, 1, -9, -8, 0, -14);
  g.fill();
  g.beginPath();
  g.arc(0, -17, 1.8, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function paintWallpaper(g) {
  const x = 8;
  const y = 58;
  const w = 484;
  const h = 316;
  const grad = g.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#0c2c2a');
  grad.addColorStop(0.4, '#123f3a');
  grad.addColorStop(1, '#0b2b28');
  g.fillStyle = grad;
  g.fillRect(x, y, w, h);
  for (let i = 0; i < 13; i += 1) {
    g.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.018)' : 'rgba(0, 0, 0, 0.05)';
    g.fillRect(x + i * 40, y, 20, h);
  }
  for (let row = 0; row < 6; row += 1) {
    for (let col = 0; col < 11; col += 1) {
      const mx = 30 + col * 44 + (row % 2 ? 22 : 0);
      const my = 88 + row * 50;
      if (mx > x + 6 && mx < x + w - 6) damask(g, mx, my, (row + col) % 3 === 0);
    }
  }
  // one reversed bloom over the window (the clue in the wallpaper)
  g.save();
  g.translate(124, 96);
  g.rotate(Math.PI);
  damask(g, 0, 0, true);
  g.restore();
  const shade = g.createLinearGradient(0, y, 0, y + h);
  shade.addColorStop(0, 'rgba(0, 0, 0, 0.28)');
  shade.addColorStop(0.25, 'rgba(0, 0, 0, 0)');
  shade.addColorStop(0.8, 'rgba(0, 0, 0, 0.05)');
  shade.addColorStop(1, 'rgba(0, 0, 0, 0.34)');
  g.fillStyle = shade;
  g.fillRect(x, y, w, h);
}

function paintWainscot(g) {
  const { x, y, w, h } = ROOM_PARTS.wainscot;
  const grad = g.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#40281a');
  grad.addColorStop(0.5, '#321e13');
  grad.addColorStop(1, '#24140c');
  g.fillStyle = grad;
  g.fillRect(x, y, w, h);
  g.fillStyle = '#1d100a';
  g.fillRect(x, y - 5, w, 8);
  g.fillStyle = 'rgba(232, 194, 122, 0.55)';
  g.fillRect(x, y - 5, w, 1.4);
  g.fillStyle = 'rgba(255, 230, 180, 0.12)';
  g.fillRect(x, y - 3.4, w, 1.4);
  const pw = (w - 20 - 30) / 4;
  for (let i = 0; i < 4; i += 1) {
    const px = x + 10 + i * (pw + 10);
    const py = y + 10;
    const ph = h - 22;
    g.fillStyle = 'rgba(0, 0, 0, 0.28)';
    g.fillRect(px + 3, py + 3, pw - 6, ph - 6);
    g.fillStyle = '#3b2517';
    g.fillRect(px, py, pw - 6, ph - 6);
    g.strokeStyle = 'rgba(232, 194, 122, 0.28)';
    g.lineWidth = 1.2;
    g.strokeRect(px + 4, py + 4, pw - 14, ph - 14);
    g.fillStyle = 'rgba(232, 194, 122, 0.6)';
    for (const [cx, cy] of [[px + 3, py + 3], [px + pw - 9, py + 3], [px + 3, py + ph - 9], [px + pw - 9, py + ph - 9]]) {
      g.beginPath();
      g.arc(cx, cy, 1.4, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.fillStyle = 'rgba(0, 0, 0, 0.5)';
  g.fillRect(x, y + h - 3, w, 3);
}

function paintFloor(g, set) {
  const { x, y, w, h } = ROOM_PARTS.floor;
  const grad = g.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#1f130c');
  grad.addColorStop(0.4, '#3a2416');
  grad.addColorStop(1, '#26160d');
  g.fillStyle = grad;
  g.fillRect(x, y, w, h);
  g.lineWidth = 1.2;
  g.strokeStyle = 'rgba(0, 0, 0, 0.4)';
  for (let i = -4; i <= 4; i += 2) {
    g.beginPath();
    g.moveTo(250 + i * 52, y);
    g.lineTo(250 + i * 64, y + h);
    g.stroke();
  }
  // crimson rug
  const r = ROOM_PARTS.rug;
  g.save();
  const rg = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  rg.addColorStop(0, set.palette.rug);
  rg.addColorStop(0.5, '#3d1118');
  rg.addColorStop(1, set.palette.rug);
  g.fillStyle = 'rgba(0, 0, 0, 0.5)';
  g.beginPath();
  g.ellipse(r.x + r.w / 2, r.y + r.h + 3, r.w / 2 + 4, 6, 0, 0, Math.PI * 2);
  g.fill();
  rr(g, r.x, r.y, r.w, r.h, 4);
  g.fillStyle = rg;
  g.fill();
  g.strokeStyle = set.palette.rugTrim;
  g.lineWidth = 1.6;
  g.stroke();
  rr(g, r.x + 6, r.y + 5, r.w - 12, r.h - 10, 2);
  g.strokeStyle = 'rgba(232, 194, 122, 0.45)';
  g.lineWidth = 1;
  g.stroke();
  g.fillStyle = 'rgba(232, 194, 122, 0.22)';
  for (let dx = r.x + 30; dx < r.x + r.w - 20; dx += 34) {
    g.beginPath();
    g.moveTo(dx, r.y + r.h / 2 - 5);
    g.lineTo(dx + 6, r.y + r.h / 2);
    g.lineTo(dx, r.y + r.h / 2 + 5);
    g.lineTo(dx - 6, r.y + r.h / 2);
    g.closePath();
    g.fill();
  }
  g.strokeStyle = set.palette.rugTrim;
  g.lineWidth = 1.2;
  for (const side of [r.x, r.x + r.w]) {
    const dir = side === r.x ? -1 : 1;
    for (let k = 2; k < r.h - 2; k += 5) {
      g.beginPath();
      g.moveTo(side, r.y + k);
      g.lineTo(side + dir * 6, r.y + k + 1.5);
      g.stroke();
    }
  }
  g.restore();
}

function windowPath(g) {
  g.beginPath();
  g.moveTo(36, 282);
  g.lineTo(36, 132);
  g.arc(78, 132, 42, Math.PI, 0);
  g.lineTo(120, 282);
  g.closePath();
}

function paintWindow(g, set) {
  const p = set.palette;
  g.save();
  g.fillStyle = '#1d110b';
  g.beginPath();
  g.moveTo(24, 292);
  g.lineTo(24, 130);
  g.arc(78, 130, 54, Math.PI, 0);
  g.lineTo(132, 292);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(232, 194, 122, 0.35)';
  g.lineWidth = 1.6;
  g.stroke();
  windowPath(g);
  const sky = g.createLinearGradient(0, 86, 0, 284);
  sky.addColorStop(0, '#081426');
  sky.addColorStop(0.5, '#173357');
  sky.addColorStop(1, '#2c5674');
  g.fillStyle = sky;
  g.fill();
  g.save();
  windowPath(g);
  g.clip();
  // crescent moon and far rooftops
  glow(g, 90, 132, 40, '200, 226, 250', 0.35);
  g.fillStyle = PALETTE.moon;
  g.beginPath();
  g.arc(90, 132, 16, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#12305a';
  g.beginPath();
  g.arc(96, 127, 14, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#0a1626';
  g.beginPath();
  g.moveTo(34, 284);
  g.lineTo(34, 250);
  g.lineTo(52, 238);
  g.lineTo(68, 256);
  g.lineTo(86, 242);
  g.lineTo(102, 258);
  g.lineTo(122, 248);
  g.lineTo(122, 284);
  g.closePath();
  g.fill();
  g.restore();
  // mullions
  g.strokeStyle = '#1b100a';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(78, 90);
  g.lineTo(78, 282);
  g.moveTo(36, 178);
  g.lineTo(120, 178);
  g.moveTo(36, 236);
  g.lineTo(120, 236);
  g.stroke();
  g.restore();
  // curtains
  for (const side of [-1, 1]) {
    const cx0 = side === -1 ? 16 : 110;
    const cg = g.createLinearGradient(cx0, 0, cx0 + 30, 0);
    cg.addColorStop(0, '#0a1c1a');
    cg.addColorStop(0.45, p.curtain);
    cg.addColorStop(1, '#0b201d');
    g.fillStyle = cg;
    g.beginPath();
    g.moveTo(cx0, 74);
    g.lineTo(cx0 + 30, 74);
    g.quadraticCurveTo(cx0 + 22 + side * 6, 160, cx0 + 16 + side * 8, 208);
    g.quadraticCurveTo(cx0 + 20 + side * 4, 250, cx0 + 24, 292);
    g.lineTo(cx0 - 4, 292);
    g.closePath();
    g.fill();
    g.fillStyle = set.palette.rugTrim;
    g.fillRect(cx0 + 2 + side * 4, 204, 22, 4);
  }
  g.fillStyle = p.curtain;
  g.fillRect(18, 72, 120, 20);
  g.fillStyle = set.palette.rugTrim;
  g.fillRect(16, 72, 124, 4);
}

function paintMirror(g, set) {
  const { x, y, w, h } = ROOM_PARTS.mirror;
  g.fillStyle = '#1d110b';
  rr(g, x - 8, y - 10, w + 16, h + 16, 26);
  g.fill();
  g.strokeStyle = 'rgba(232, 194, 122, 0.5)';
  g.lineWidth = 1.8;
  g.stroke();
  const mg = g.createLinearGradient(x, y, x + w, y + h);
  mg.addColorStop(0, '#1c4440');
  mg.addColorStop(0.5, '#0c2321');
  mg.addColorStop(1, '#183a37');
  rr(g, x, y, w, h, 22);
  g.fillStyle = mg;
  g.fill();
  g.fillStyle = set.palette.rugTrim;
  g.beginPath();
  g.arc(x + w / 2, y - 14, 4, 0, Math.PI * 2);
  g.fill();
}

function paintShellBackground(g, set) {
  // walnut outer frame and brass inlay
  g.fillStyle = '#170e09';
  g.fillRect(0, 0, 500, 500);
  const fg = g.createLinearGradient(0, 0, 500, 500);
  fg.addColorStop(0, '#4a2f1d');
  fg.addColorStop(0.5, '#2a180e');
  fg.addColorStop(1, '#3d2718');
  g.fillStyle = fg;
  for (const [rx, ry, rw, rh] of [[0, 0, 500, 8], [0, 492, 500, 8], [0, 0, 8, 500], [492, 0, 8, 500]]) g.fillRect(rx, ry, rw, rh);
  g.strokeStyle = 'rgba(232, 194, 122, 0.6)';
  g.lineWidth = 1.5;
  g.strokeRect(8, 8, 484, 484);
  g.strokeStyle = 'rgba(0, 0, 0, 0.6)';
  g.lineWidth = 2;
  g.strokeRect(1, 1, 498, 498);
  for (const [cx, cy] of [[14, 14], [486, 14], [14, 486], [486, 486]]) {
    g.fillStyle = PALETTE.brass;
    g.beginPath();
    g.arc(cx, cy, 4.2, 0, Math.PI * 2);
    g.fill();
  }
  paintCeiling(g);
  paintWallpaper(g);
  paintWainscot(g);
  paintFloor(g, set);
  paintWindow(g, set);
  paintMirror(g, set);
  // sconce backplates
  g.fillStyle = PALETTE.brass;
  for (const s of [ROOM_PARTS.sconceLeft, ROOM_PARTS.sconceRight]) {
    g.beginPath();
    g.ellipse(s.x, s.y, 10, 19, 0, 0, Math.PI * 2);
    g.fill();
  }
  // ceiling plaque tablet (its glyphs are drawn live, upside down until 180°)
  const pl = ROOM_PARTS.plaque;
  const pg = g.createLinearGradient(pl.x, pl.y, pl.x, pl.y + pl.h);
  pg.addColorStop(0, '#4d3a1d');
  pg.addColorStop(0.5, '#2c2112');
  pg.addColorStop(1, '#1a1209');
  rr(g, pl.x, pl.y, pl.w, pl.h, 5);
  g.fillStyle = pg;
  g.fill();
  g.strokeStyle = PALETTE.brass;
  g.lineWidth = 2;
  g.stroke();
  rr(g, pl.x + 4, pl.y + 4, pl.w - 8, pl.h - 8, 3);
  g.strokeStyle = 'rgba(232, 194, 122, 0.35)';
  g.lineWidth = 1;
  g.stroke();
  const vg = g.createRadialGradient(250, 250, 120, 250, 250, 360);
  vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vg.addColorStop(1, 'rgba(0, 0, 0, 0.42)');
  g.fillStyle = vg;
  g.fillRect(8, 8, 484, 484);
}

function getShellBackground(setIndex) {
  if (shellCache.has(setIndex)) return shellCache.get(setIndex);
  const canvas = document.createElement('canvas');
  canvas.width = 500;
  canvas.height = 500;
  paintShellBackground(canvas.getContext('2d'), getSet(setIndex));
  shellCache.set(setIndex, canvas);
  return canvas;
}

// ---- dynamic shell pieces (room-local coordinates) --------------------------------

function drawSconceFlames(ctx, time) {
  [ROOM_PARTS.sconceLeft, ROOM_PARTS.sconceRight].forEach((s, i) => {
    const fl = 0.85 + Math.sin(time * 8.4 + i * 1.7) * 0.09 + Math.sin(time * 5.1 + i) * 0.05;
    glow(ctx, s.x, s.y - 12, 46, '255, 172, 76', 0.34 * fl);
    ctx.fillStyle = `rgba(255, 205, 120, ${0.9 * fl})`;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y - 2);
    ctx.quadraticCurveTo(s.x - 6, s.y - 8, s.x + Math.sin(time * 9 + i) * 1.4, s.y - 20 - fl * 4);
    ctx.quadraticCurveTo(s.x + 6, s.y - 8, s.x, s.y - 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3c9';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y - 9, 2.2, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawPlaqueSymbols(ctx, state, time) {
  const pl = ROOM_PARTS.plaque;
  const cx = pl.x + pl.w / 2;
  const cy = pl.y + pl.h / 2;
  const r = state.rotation;
  const near = r.active && (r.fromOrient === 2 || r.toOrient === 2) && r.t > 0.6;
  const lit = (state.orientation === 2 && !r.active) || near;
  ctx.save();
  // glyphs are painted upside down in the room frame, so they read upright only at 180°
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI);
  ctx.translate(-cx, -cy);
  if (lit) glow(ctx, cx, cy, 62, '255, 198, 105', 0.26 + Math.sin(time * 3.4) * 0.06);
  for (let i = 0; i < 3; i += 1) drawSymbol(ctx, SOLUTIONS.dial[i], pl.x + 30 + i * 35, cy, 23, lit ? PALETTE.goldBright : '#8b6f3f', lit ? '#5a3e16' : undefined);
  ctx.restore();
}



function drawDoor(ctx, state, time) {
  const d = ROOM_PARTS.door;
  ctx.save();
  const wood = ctx.createLinearGradient(d.x, 0, d.x + d.w, 0);
  wood.addColorStop(0, '#2c1a10');
  wood.addColorStop(0.35, '#4b2c1a');
  wood.addColorStop(0.7, '#3a2114');
  wood.addColorStop(1, '#24130b');
  const archTop = d.y + d.w / 2 - 12;
  ctx.beginPath();
  ctx.moveTo(d.x, d.y + d.h);
  ctx.lineTo(d.x, archTop);
  ctx.arc(d.x + d.w / 2, archTop, d.w / 2, Math.PI, 0);
  ctx.lineTo(d.x + d.w, d.y + d.h);
  ctx.closePath();
  ctx.fillStyle = wood;
  ctx.fill();
  ctx.strokeStyle = '#120a06';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232, 194, 122, 0.3)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(d.x + 10, d.y + 104);
  ctx.lineTo(d.x + 10, archTop + 2);
  ctx.arc(d.x + d.w / 2, archTop + 2, d.w / 2 - 10, Math.PI, 0);
  ctx.lineTo(d.x + d.w - 10, d.y + 104);
  ctx.stroke();
  for (const py of [322, 382]) {
    rr(ctx, d.x + 12, d.y + py - 200, d.w - 24, 52, 4);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i += 1) {
    const sx = d.x + (d.w / 4) * i;
    ctx.beginPath();
    ctx.moveTo(sx, d.y + 92);
    ctx.lineTo(sx, d.y + d.h - 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#8c6a36';
  for (const hy of [254, 336, 416]) {
    rr(ctx, d.x - 3, hy, 14, 9, 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(d.x + d.w - 18, d.y + 152, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.beginPath();
  ctx.arc(d.x + d.w - 19.5, d.y + 150.5, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a0f09';
  ctx.fillRect(d.x - 8, d.y + d.h - 2, d.w + 16, 6);
  ctx.restore();
  drawDoorHardware(ctx, state, time);
}

// ---- screen-space overlays --------------------------------------------------------

function drawPortalBackdrop(ctx) {
  const g = ctx.createRadialGradient(ROOM.cx, ROOM.cy, 80, ROOM.cx, ROOM.cy, 460);
  g.addColorStop(0, '#0e2624');
  g.addColorStop(0.55, '#081614');
  g.addColorStop(1, '#030908');
  ctx.fillStyle = g;
  ctx.fillRect(PORTAL.x, PORTAL.y, PORTAL.w, PORTAL.h);
  ctx.save();
  ctx.setLineDash([4, 10]);
  ctx.strokeStyle = 'rgba(201, 154, 78, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(ROOM.cx, ROOM.cy, 343, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawFloorPool(ctx) {
  const g = ctx.createLinearGradient(0, ROOM.floorY - 70, 0, ROOM.y + ROOM.size);
  g.addColorStop(0, 'rgba(0, 0, 0, 0)');
  g.addColorStop(0.65, 'rgba(0, 0, 0, 0.34)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0.62)');
  ctx.fillStyle = g;
  ctx.fillRect(ROOM.x + 6, ROOM.floorY - 70, ROOM.size - 12, 84);
}

function drawEscapeRays(ctx, state, liveDeg, time) {
  const door = localToScreen(250, 320, liveDeg);
  const k = clamp(state.escapeT / 1.8, 0, 1);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, door.x, door.y, 150 + 240 * k, '255, 248, 228', 0.55 * k + 0.15);
  ctx.strokeStyle = `rgba(236, 244, 252, ${0.12 + 0.28 * k})`;
  ctx.lineWidth = 4;
  for (let i = 0; i < 12; i += 1) {
    const a = time * 0.15 + (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(door.x + Math.cos(a) * 46, door.y + Math.sin(a) * 46);
    ctx.lineTo(door.x + Math.cos(a) * (140 + 190 * k), door.y + Math.sin(a) * (140 + 190 * k));
    ctx.stroke();
  }
  ctx.restore();
  if (state.phase === 'won' || k > 0.8) {
    ctx.fillStyle = `rgba(240, 247, 252, ${clamp((k - 0.7) * 1.4, 0, 0.55)})`;
    ctx.fillRect(ROOM.x, ROOM.y, ROOM.size, ROOM.size);
  }
}

function pill(ctx, text, x, y, opts = {}) {
  ctx.save();
  ctx.font = `bold ${opts.size || 11}px ${FONTS.mono}`;
  const w = ctx.measureText(text).width + 26;
  const h = opts.h || 24;
  rr(ctx, x - w / 2, y - h + 6, w, h, h / 2);
  ctx.fillStyle = opts.fill || 'rgba(5, 14, 13, 0.86)';
  ctx.fill();
  ctx.strokeStyle = opts.stroke || 'rgba(232, 194, 122, 0.65)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = opts.color || PALETTE.goldBright;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y - h / 2 + 7);
  ctx.restore();
}

function pulseRing(ctx, x, y, radius, time, color = '232,194,122') {
  const p = 0.55 + Math.sin(time * 4) * 0.3;
  ctx.save();
  ctx.strokeStyle = `rgba(${color}, ${p})`;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(x, y, radius + Math.sin(time * 4) * 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawGravityArrow(ctx, liveDeg, time) {
  const x = 936;
  const y0 = 136;
  const y1 = 286 + Math.sin(time * 5) * 5;
  ctx.save();
  ctx.lineCap = 'round';
  const shaft = (lw, color) => {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x, y1 - 30);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 30, y1 - 34);
    ctx.lineTo(x, y1);
    ctx.lineTo(x + 30, y1 - 34);
    ctx.lineTo(x + 9, y1 - 34);
    ctx.lineTo(x + 9, y1 - 30);
    ctx.lineTo(x - 9, y1 - 30);
    ctx.lineTo(x - 9, y1 - 34);
    ctx.closePath();
    ctx.fill();
  };
  ctx.globalAlpha = 0.92;
  shaft(22, 'rgba(4, 10, 9, 0.85)');
  shaft(13, PALETTE.goldBright);
  pill(ctx, 'GRAVITY', x, y1 + 26, { size: 11 });
  pill(ctx, `${Math.round(((liveDeg % 360) + 360) % 360)}° TILT`, x, y1 + 54, { size: 10, color: PALETTE.muted, stroke: 'rgba(143,169,161,0.5)' });
  ctx.restore();
}

function drawRoomPrompts(ctx, state, layout, liveDeg, settled, time, hover) {
  if (state.orientation === 2 && settled) {
    const pos = localToScreen(275, 33, liveDeg);
    if (!state.flags.plaqueRead) {
      pulseRing(ctx, pos.x, pos.y, 44, time);
      pill(ctx, 'READ CEILING PLAQUE', pos.x, pos.y - 52, { size: 11 });
    } else {
      pill(ctx, 'CEILING: CRESCENT · BELL · EYE', pos.x, pos.y - 56, { size: 10, color: PALETTE.gold, stroke: 'rgba(232,194,122,0.4)' });
    }
    const ch = layout.chandelier;
    if (!state.flags.keyTaken) {
      pulseRing(ctx, ch.x, ch.y, 62, time);
      pill(ctx, 'CHANDELIER · CLICK FOR KEY', ch.x, ch.y - 78, { size: 11 });
    } else {
      pill(ctx, 'CHANDELIER · EMPTY', ch.x, ch.y - 78, { size: 10, color: PALETTE.muted, stroke: 'rgba(143,169,161,0.4)' });
    }
  }
  if (hover && hover.inRoom && hover.label) {
    const x = clamp(hover.cx, ROOM.x + 90, ROOM.x + ROOM.size - 90);
    const y = clamp(hover.cy, ROOM.y + 30, ROOM.y + ROOM.size - 30);
    pill(ctx, hover.label, x, y - 14, { size: 10 });
  }
}

function drawHoverOutline(ctx, hover, time) {
  if (!hover || !hover.inRoom) return;
  ctx.save();
  ctx.strokeStyle = `rgba(255, 224, 158, ${0.6 + Math.sin(time * 5.5) * 0.25})`;
  ctx.lineWidth = 2;
  if (hover.r) {
    ctx.beginPath();
    ctx.arc(hover.cx, hover.cy, hover.r + 4, 0, Math.PI * 2);
    ctx.stroke();
  } else if (hover.w && hover.h) {
    rr(ctx, hover.cx - hover.w / 2 - 3, hover.cy - hover.h / 2 - 3, hover.w + 6, hover.h + 6, 8);
    ctx.stroke();
  }
  ctx.restore();
}

/** Main room painter: call once per frame. Returns the live furniture layout. */
export function drawRoom(ctx, state, time, hover) {
  const layout = layoutFurniture(state);
  const liveDeg = liveShellDeg(state);
  const settled = !state.rotation.active;
  ctx.save();
  ctx.beginPath();
  ctx.rect(PORTAL.x, PORTAL.y, PORTAL.w, PORTAL.h);
  ctx.clip();
  drawPortalBackdrop(ctx);
  // rotating shell
  ctx.save();
  ctx.translate(ROOM.cx, ROOM.cy);
  ctx.rotate(radians(liveDeg));
  ctx.translate(-ROOM.cx, -ROOM.cy);
  ctx.translate(ROOM.x, ROOM.y);
  ctx.drawImage(getShellBackground(state.setIndex), 0, 0);
  glow(ctx, 88, 132, 96, '190, 220, 246', 0.16 + Math.sin(time * 1.3) * 0.04);
  drawSconceFlames(ctx, time);
  drawPlaqueSymbols(ctx, state, time);
  drawDoor(ctx, state, time);
  ctx.restore();
  // screen-space gravity layer
  drawFloorPool(ctx);
  drawWallShadows(ctx, state, layout, time);
  drawFurniture(ctx, state, layout, time);
  if (state.phase === 'escaping' || state.phase === 'won') drawEscapeRays(ctx, state, liveDeg, time);
  drawHoverOutline(ctx, hover, time);
  drawRoomPrompts(ctx, state, layout, liveDeg, settled, time, hover);
  if (state.rotation.active) drawGravityArrow(ctx, liveDeg, time);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = 'rgba(201, 154, 78, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(PORTAL.x + 0.5, PORTAL.y + 0.5, PORTAL.w - 1, PORTAL.h - 1);
  ctx.restore();
  return layout;
}
