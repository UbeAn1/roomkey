// furniture.js — the six furniture sets (palette + per-orientation resting slots) and the
// vector art for every piece, the live mid-flip floating layout and the chandelier that
// lowers the brass key within reach when the ceiling becomes the floor.
import { ROOM } from './config.js';
import { clamp, easeInOut, glow, lerp } from './paint.js';
import { rotationProfile } from './room.js';

export const FURNITURE_KINDS = {
  armchair: { w: 88, h: 112, liftFactor: 0.9, tiltFactor: 0.8, drawOrder: 5, name: 'Wingback Armchair' },
  floorLamp: { w: 52, h: 186, liftFactor: 1.35, tiltFactor: 1.5, drawOrder: 6, name: 'Fringed Floor Lamp' },
  desk: { w: 124, h: 86, liftFactor: 0.75, tiltFactor: 0.45, drawOrder: 4, name: 'Writing Desk' },
  bookcase: { w: 76, h: 184, liftFactor: 0.5, tiltFactor: 0.25, drawOrder: 1, name: 'Bookcase' },
  grandfatherClock: { w: 50, h: 206, liftFactor: 0.45, tiltFactor: 0.2, drawOrder: 2, name: 'Grandfather Clock' },
  sideTable: { w: 52, h: 84, liftFactor: 1.2, tiltFactor: 1.0, drawOrder: 7, name: 'Side Table' },
};

const SHARED = { chairTrim: '#d0a55a', wood: '#3a2317', woodLight: '#5c3a21', woodDark: '#22130c', brass: '#c99a4e', brassBright: '#f0ce86', cream: '#efe2c2' };

export const FURNITURE_SETS = [
  { id: 'midnight-parlour', name: 'MIDNIGHT PARLOUR', tagline: 'Teal velvet and cold gaslight',
    palette: { rug: '#6f1c25', rugTrim: '#c99a4e', curtain: '#17423d', chair: '#2c5a52', chairHi: '#3f766c', shade: '#d98a3e', shadeHi: '#f6c169', bookA: '#7b2d2a', bookB: '#2e5b57', bookC: '#b58b4a', },
    items: [
      { kind: 'bookcase', slots: [-150, 120, -195, -210] },
      { kind: 'grandfatherClock', slots: [-215, -180, 207, 220] },
      { kind: 'desk', slots: [-70, 60, -165, 150] },
      { kind: 'armchair', slots: [95, -140, -150, -25] },
      { kind: 'floorLamp', slots: [175, -205, 205, -135] },
      { kind: 'sideTable', slots: [35, 10, 200, 75] },
    ] },
  { id: 'astronomers-den', name: "THE ASTRONOMER'S DEN", tagline: 'Indigo sky and brass instruments',
    palette: { rug: '#4d1e3a', rugTrim: '#c99a4e', curtain: '#203a5c', chair: '#3b3f74', chairHi: '#565c9b', shade: '#c9983e', shadeHi: '#f0c877', bookA: '#3e5f8a', bookB: '#8a6a2e', bookC: '#6d2f3a', },
    items: [
      { kind: 'bookcase', slots: [-190, -150, -195, -210] },
      { kind: 'desk', slots: [-75, 30, -165, 130] },
      { kind: 'armchair', slots: [100, -175, -150, -20] },
      { kind: 'floorLamp', slots: [180, 100, 205, -130] },
      { kind: 'sideTable', slots: [40, -40, 190, 85] },
    ] },
  { id: 'widows-drawing-room', name: "THE WIDOW'S DRAWING ROOM", tagline: 'Wine velvet and black lace curtains',
    palette: { rug: '#5c1c22', rugTrim: '#c99a4e', curtain: '#2a2a2a', chair: '#5a2a34', chairHi: '#80404c', shade: '#e0a35a', shadeHi: '#f8d189', bookA: '#4d6b52', bookB: '#8a2f36', bookC: '#c2a15a', },
    items: [
      { kind: 'grandfatherClock', slots: [-212, 190, 208, -215] },
      { kind: 'desk', slots: [85, 150, -166, 140] },
      { kind: 'armchair', slots: [-85, -190, -152, -30] },
      { kind: 'floorLamp', slots: [190, 40, 204, -125] },
      { kind: 'sideTable', slots: [-30, -80, 190, 80] },
    ] },
  { id: 'ember-lounge', name: 'THE EMBER LOUNGE', tagline: 'Rust velvet and amber lamplight',
    palette: { rug: '#5e1a1c', rugTrim: '#c99a4e', curtain: '#3c3228', chair: '#7a3a22', chairHi: '#a15430', shade: '#e09a48', shadeHi: '#f8c97a', bookA: '#6a3320', bookB: '#314e44', bookC: '#b98a3e', },
    items: [
      { kind: 'bookcase', slots: [-160, 130, -195, -200] },
      { kind: 'grandfatherClock', slots: [160, -160, 208, 215] },
      { kind: 'desk', slots: [-65, 40, -166, 110] },
      { kind: 'armchair', slots: [70, -60, -150, -25] },
      { kind: 'floorLamp', slots: [205, 165, 205, -135] },
      { kind: 'sideTable', slots: [-15, -200, 200, 70] },
    ] },
  { id: 'clockmakers-study', name: "THE CLOCKMAKER'S STUDY", tagline: 'Moss velvet and a hundred ticking cases',
    palette: { rug: '#5a231f', rugTrim: '#c99a4e', curtain: '#223c36', chair: '#3b4a3a', chairHi: '#536852', shade: '#d7a04e', shadeHi: '#f2cd87', bookA: '#4a3c2a', bookB: '#7a5a2a', bookC: '#3a5a54', },
    items: [
      { kind: 'grandfatherClock', slots: [-215, 160, 208, 220] },
      { kind: 'bookcase', slots: [130, -165, -195, -215] },
      { kind: 'desk', slots: [-80, 35, -166, 140] },
      { kind: 'armchair', slots: [100, -90, -150, -25] },
      { kind: 'floorLamp', slots: [215, 70, 205, -135] },
    ] },
  { id: 'collectors-cabinet', name: "THE COLLECTOR'S CABINET", tagline: 'Plum velvet, brass and curios',
    palette: { rug: '#652024', rugTrim: '#c99a4e', curtain: '#1f3a3c', chair: '#4a2a52', chairHi: '#6a3f74', shade: '#de9a44', shadeHi: '#f6c97e', bookA: '#7d3b2c', bookB: '#2f5a60', bookC: '#c4a052', },
    items: [
      { kind: 'grandfatherClock', slots: [-215, 150, 208, -190] },
      { kind: 'bookcase', slots: [155, -180, -195, 215] },
      { kind: 'desk', slots: [-80, 40, -166, -25] },
      { kind: 'armchair', slots: [100, -100, -150, -135] },
      { kind: 'floorLamp', slots: [215, 90, 205, 75] },
    ] },
];

export const FURNITURE_FLAVOR = {
  armchair: 'A wingback chair in worn velvet. Its shadow stretches up the wall like a waiting figure.',
  floorLamp: 'A fringed floor lamp, still warm. Its long shadow leans toward the ceiling.',
  desk: 'A writing desk: blotter, inkwell and a half-written letter that says only "turn".',
  bookcase: 'Every spine is about locks, ceilings or shadows. One is titled "How to Fall Upstairs".',
  grandfatherClock: 'The clock has stopped at 11:50; its pendulum still swings as if the room keeps time.',
  sideTable: 'A side table with a cut-glass decanter — empty — and a novel left open face-down.',
};

export const getSet = (index) => FURNITURE_SETS[((index % FURNITURE_SETS.length) + FURNITURE_SETS.length) % FURNITURE_SETS.length];

const CHANDELIER_POSES = [
  { x: 520, y: 190, rot: 0 },
  { x: 804, y: 232, rot: Math.PI / 2 },
  { x: 760, y: 516, rot: Math.PI },
  { x: 476, y: 472, rot: -Math.PI / 2 },
];

function chandelierPose(state) {
  const r = state.rotation;
  if (!r.active) {
    const p = CHANDELIER_POSES[state.orientation];
    return { x: p.x, y: p.y, rot: p.rot, lift: 0 };
  }
  const a = CHANDELIER_POSES[r.fromOrient];
  const b = CHANDELIER_POSES[r.toOrient];
  const t = r.t;
  const e = easeInOut(t);
  const prof = rotationProfile(t);
  const dir = Math.sign(r.toDeg - r.fromDeg) || 1;
  const delta = ((b.rot - a.rot + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return {
    x: lerp(a.x, b.x, e) + prof.sway * 1.5 * dir,
    y: lerp(a.y, b.y, e) - prof.lift * 1.45,
    rot: a.rot + delta * e + prof.tilt * 2.4 * dir,
    lift: prof.lift,
  };
}

/** Computes the live screen layout of the set's furniture and chandelier. */
export function layoutFurniture(state) {
  const set = getSet(state.setIndex);
  const r = state.rotation;
  const fromO = r.active ? r.fromOrient : state.orientation;
  const toO = r.active ? r.toOrient : state.orientation;
  const t = r.active ? r.t : 0;
  const e = easeInOut(t);
  const prof = rotationProfile(t);
  const dir = Math.sign(r.toDeg - r.fromDeg) || 1;
  const items = set.items.map((item, index) => {
    const kind = FURNITURE_KINDS[item.kind];
    const half = kind.w / 2;
    const minX = ROOM.x + ROOM.restInset + half;
    const maxX = ROOM.x + ROOM.size - ROOM.restInset - half;
    const xa = clamp(ROOM.cx + item.slots[fromO], minX, maxX);
    const xb = clamp(ROOM.cx + item.slots[toO], minX, maxX);
    let x = xb;
    let lift = 0;
    let tilt = 0;
    if (r.active && t < 1) {
      const wob = Math.sin(Math.PI * t);
      const side = index % 2 === 0 ? 1 : -1;
      x = lerp(xa, xb, e) + prof.sway * (0.4 + kind.tiltFactor * 0.5) * dir;
      lift = prof.lift * kind.liftFactor + wob * 4 * side;
      tilt = prof.tilt * kind.tiltFactor * side + wob * 0.06 * dir * side;
    }
    return { kind: item.kind, name: kind.name, x, baseY: ROOM.floorY - Math.max(0, lift), lift, tilt, w: kind.w, h: kind.h, drawOrder: kind.drawOrder, index };
  });
  return { set, items, chandelier: chandelierPose(state), profile: prof, flipT: t, rotating: r.active };
}

// ---- art (origin at bottom-centre, negative y is up) -------------------------------

function woodGradient(ctx, x0, y0, x1, y1, p) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, SHARED.wood);
  g.addColorStop(0.5, p.woodLight);
  g.addColorStop(1, SHARED.woodDark);
  return g;
}

function drawArmchair(ctx, p) {
  ctx.fillStyle = SHARED.woodDark;
  for (const lx of [-30, 28]) {
    ctx.beginPath();
    ctx.moveTo(lx - 5, -22);
    ctx.quadraticCurveTo(lx - 6, -8, lx - 9, 0);
    ctx.lineTo(lx - 2, 0);
    ctx.quadraticCurveTo(lx + 2, -12, lx + 4, -22);
    ctx.closePath();
    ctx.fill();
  }
  const back = ctx.createLinearGradient(0, -116, 0, -44);
  back.addColorStop(0, p.chairHi);
  back.addColorStop(0.55, p.chair);
  back.addColorStop(1, '#1c2c2a');
  ctx.fillStyle = back;
  ctx.beginPath();
  ctx.moveTo(-38, -44);
  ctx.lineTo(-40, -92);
  ctx.quadraticCurveTo(-38, -114, -14, -116);
  ctx.quadraticCurveTo(0, -110, 14, -116);
  ctx.quadraticCurveTo(38, -114, 40, -92);
  ctx.lineTo(38, -44);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = 'rgba(10,16,15,0.5)';
  for (const [bx, by] of [[-16, -94], [16, -94], [0, -78]]) {
    ctx.beginPath();
    ctx.arc(bx, by, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = p.chairHi;
  ctx.beginPath();
  ctx.roundRect(-32, -66, 64, 18, 7);
  ctx.fill();
  ctx.fillStyle = p.chair;
  ctx.beginPath();
  ctx.roundRect(-38, -50, 76, 30, 6);
  ctx.fill();
  for (const s of [-1, 1]) {
    ctx.fillStyle = p.chairHi;
    ctx.beginPath();
    ctx.roundRect(s === -1 ? -46 : 22, -76, 24, 36, 9);
    ctx.fill();
    ctx.fillStyle = p.chair;
    ctx.beginPath();
    ctx.arc(s * 34, -50, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = SHARED.chairTrim;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.arc(-34 + i * 13.6, -22, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFloorLamp(ctx, p, time) {
  const flicker = 0.88 + Math.sin(time * 7.3) * 0.06 + Math.sin(time * 13.1) * 0.03;
  glow(ctx, 0, -152, 104, '255, 176, 84', 0.3 * flicker);
  ctx.fillStyle = SHARED.woodDark;
  ctx.beginPath();
  ctx.ellipse(0, -4, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = SHARED.brass;
  ctx.beginPath();
  ctx.ellipse(0, -7, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = SHARED.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(0, -122);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,235,190,0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-1.2, -10);
  ctx.lineTo(-1.2, -120);
  ctx.stroke();
  ctx.fillStyle = SHARED.brassBright;
  ctx.beginPath();
  ctx.arc(0, -84, 4.4, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createLinearGradient(0, -122, 0, -186);
  g.addColorStop(0, p.shadeHi);
  g.addColorStop(0.5, p.shade);
  g.addColorStop(1, '#7d3d1c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-26, -122);
  ctx.lineTo(-15, -186);
  ctx.lineTo(15, -186);
  ctx.lineTo(26, -122);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,30,10,0.45)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.strokeStyle = SHARED.chairTrim;
  ctx.lineWidth = 1.3;
  for (let i = -24; i <= 24; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, -122);
    ctx.lineTo(i, -113);
    ctx.stroke();
  }
  ctx.fillStyle = SHARED.brass;
  ctx.beginPath();
  ctx.arc(0, -189, 3.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawDesk(ctx, p) {
  for (const lx of [-52, 48]) {
    ctx.fillStyle = SHARED.woodDark;
    ctx.beginPath();
    ctx.moveTo(lx - 3, -42);
    ctx.lineTo(lx + 3, -42);
    ctx.lineTo(lx + 2, -4);
    ctx.lineTo(lx - 2, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = SHARED.brass;
    ctx.beginPath();
    ctx.ellipse(lx, -3, 4.5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = woodGradient(ctx, 0, -78, 0, -38, p);
  ctx.beginPath();
  ctx.roundRect(-56, -76, 112, 36, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  for (let i = 0; i < 3; i += 1) {
    const dx = -49 + i * 34;
    ctx.fillStyle = 'rgba(255,220,160,0.08)';
    ctx.fillRect(dx, -71, 30, 25);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.strokeRect(dx, -71, 30, 25);
    ctx.fillStyle = SHARED.brassBright;
    ctx.beginPath();
    ctx.arc(dx + 15, -58, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  const top = ctx.createLinearGradient(0, -88, 0, -74);
  top.addColorStop(0, p.woodLight);
  top.addColorStop(1, SHARED.wood);
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.roundRect(-62, -88, 124, 12, 3);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,225,170,0.28)';
  ctx.fillRect(-58, -87, 116, 2);
  // papers, inkwell, quill and candle on the desk
  ctx.fillStyle = p.cream;
  ctx.beginPath();
  ctx.moveTo(2, -88);
  ctx.lineTo(38, -88);
  ctx.lineTo(34, -96);
  ctx.lineTo(-2, -96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#16222e';
  ctx.beginPath();
  ctx.roundRect(-42, -99, 12, 12, 3);
  ctx.fill();
  ctx.fillStyle = SHARED.brass;
  ctx.fillRect(-40, -101, 8, 3);
  ctx.fillStyle = p.cream;
  ctx.fillRect(48, -103, 6, 15);
  glow(ctx, 51, -108, 16, '255, 190, 90', 0.55);
  ctx.fillStyle = '#ffe19b';
  ctx.beginPath();
  ctx.ellipse(51, -108, 2.2, 4.4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBookcase(ctx, p) {
  ctx.fillStyle = woodGradient(ctx, -38, 0, 38, 0, p);
  ctx.fillRect(-38, -184, 76, 178);
  ctx.fillStyle = p.woodLight;
  ctx.fillRect(-42, -190, 84, 9);
  ctx.fillStyle = SHARED.woodDark;
  ctx.fillRect(-40, -10, 80, 10);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-38, -184, 76, 178);
  ctx.fillStyle = '#0d1b19';
  for (const [sy, sh] of [[-170, 38], [-126, 38], [-82, 36]]) {
    ctx.fillRect(-31, sy, 62, sh);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(-31, sy + sh - 3, 62, 3);
    ctx.fillStyle = '#0d1b19';
  }
  const colors = [p.bookA, p.bookB, p.bookC, '#d9c9a4', '#7d2d2f'];
  const rows = [[-170, -133, 0], [-126, -89, 5], [-82, -47, 9]];
  rows.forEach(([top, bottom, seed], ri) => {
    let bx = -29;
    let k = seed;
    while (bx < 28) {
      const bw = 4 + ((k * 7 + ri * 3) % 4);
      const bh = (bottom - top) * (0.72 + ((k * 5) % 4) * 0.07);
      if (bx + bw > 30) break;
      ctx.fillStyle = colors[k % colors.length];
      if (k % 6 === 4) {
        ctx.save();
        ctx.translate(bx + bw / 2, bottom);
        ctx.rotate(-0.22);
        ctx.fillRect(-bw / 2, -bh, bw, bh);
        ctx.restore();
        bx += bw + 3;
      } else {
        ctx.fillRect(bx, bottom - bh, bw, bh);
        ctx.fillStyle = 'rgba(255,240,200,0.3)';
        ctx.fillRect(bx + 1, bottom - bh + 3, bw - 2, 1.2);
        bx += bw + 1;
      }
      k += 1;
    }
  });
}

function drawGrandfatherClock(ctx, p, time) {
  ctx.fillStyle = woodGradient(ctx, -24, 0, 24, 0, p);
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.lineTo(-22, -198);
  ctx.lineTo(22, -198);
  ctx.lineTo(24, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = p.woodLight;
  ctx.beginPath();
  ctx.moveTo(-29, -198);
  ctx.quadraticCurveTo(-18, -218, 0, -204);
  ctx.quadraticCurveTo(18, -218, 29, -198);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = SHARED.brass;
  ctx.beginPath();
  ctx.arc(0, -213, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = SHARED.woodDark;
  ctx.fillRect(-28, -10, 56, 10);
  ctx.fillStyle = '#1a100b';
  ctx.fillRect(-21, -196, 42, 54);
  // face
  ctx.fillStyle = p.cream;
  ctx.beginPath();
  ctx.arc(0, -170, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = SHARED.brass;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = '#2a1c12';
  for (let i = 0; i < 12; i += 1) {
    const a = (i * Math.PI) / 6;
    ctx.lineWidth = i % 3 === 0 ? 1.8 : 1;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 12.5, -170 + Math.sin(a) * 12.5);
    ctx.lineTo(Math.cos(a) * 15, -170 + Math.sin(a) * 15);
    ctx.stroke();
  }
  ctx.lineCap = 'round';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -170);
  ctx.lineTo(-7, -179);
  ctx.stroke();
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -170);
  ctx.lineTo(-10, -168);
  ctx.stroke();
  // pendulum window
  ctx.fillStyle = '#0c1614';
  ctx.fillRect(-15, -134, 30, 76);
  ctx.strokeStyle = SHARED.brass;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-15, -134, 30, 76);
  ctx.save();
  ctx.translate(0, -130);
  ctx.rotate(Math.sin(time * 1.9) * 0.2);
  ctx.strokeStyle = SHARED.brassBright;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 48);
  ctx.stroke();
  ctx.fillStyle = SHARED.brass;
  ctx.beginPath();
  ctx.arc(0, 51, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSideTable(ctx, p) {
  ctx.strokeStyle = SHARED.woodDark;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const ex of [-20, -4, 20]) {
    ctx.beginPath();
    ctx.moveTo(ex * 0.6, -66);
    ctx.quadraticCurveTo(ex * 1.05, -32, ex, -2);
    ctx.stroke();
  }
  ctx.fillStyle = woodGradient(ctx, -28, -82, 28, -68, p);
  ctx.beginPath();
  ctx.ellipse(0, -72, 27, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,225,170,0.25)';
  ctx.beginPath();
  ctx.ellipse(-4, -74, 20, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = p.cream;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, -72, 23, 5.5, 0, 0.15, Math.PI - 0.15);
  ctx.stroke();
  // decanter on top
  ctx.fillStyle = 'rgba(180,220,230,0.5)';
  ctx.beginPath();
  ctx.moveTo(-10, -96);
  ctx.lineTo(4, -96);
  ctx.lineTo(6, -80);
  ctx.lineTo(-12, -80);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c98a3a';
  ctx.fillRect(-10, -86, 15, 6);
}

function drawChandelier(ctx, set, state, time, lift) {
  const p = { ...SHARED, ...set.palette };
  const showKey = state.orientation === 2 && !state.rotation.active && !state.flags.keyTaken;
  const flicker = 0.9 + Math.sin(time * 6.1) * 0.06;
  glow(ctx, 0, 0, 86, '255, 180, 96', 0.22 * flicker);
  // chain to the ceiling rose
  ctx.strokeStyle = SHARED.brass;
  ctx.lineWidth = 2.4;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(0, -56);
  ctx.lineTo(0, -34);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = SHARED.brass;
  ctx.beginPath();
  ctx.ellipse(0, -58, 8, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  // stem
  ctx.strokeStyle = SHARED.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(0, 14);
  ctx.stroke();
  ctx.fillStyle = SHARED.brassBright;
  ctx.beginPath();
  ctx.arc(0, -16, 5.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, 12, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // arms
  const arms = [[-44, 4, -30, -22], [44, 4, 30, -22], [-24, 14, -18, -8], [24, 14, 18, -8], [0, 18, 0, 4]];
  ctx.strokeStyle = SHARED.brass;
  ctx.lineWidth = 3.2;
  for (const [ex, ey, cx, cy] of arms) {
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();
  }
  const crystal = (cx, cy, len, sway) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(sway);
    ctx.fillStyle = 'rgba(200, 228, 245, 0.85)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(3.2, 6);
    ctx.lineTo(0, len);
    ctx.lineTo(-3.2, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(-0.8, 5.4, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  for (const [ex, ey] of arms) {
    ctx.fillStyle = SHARED.brass;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 6.5, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.cream;
    ctx.fillRect(ex - 2.2, ey - 13, 4.4, 13);
    glow(ctx, ex, ey - 17, 15, '255, 196, 100', 0.7 * flicker);
    ctx.fillStyle = '#ffe7ae';
    ctx.beginPath();
    ctx.ellipse(ex, ey - 17, 2.2, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
    crystal(ex - 7, ey + 2, 12, Math.sin(time * 2.2 + ex) * 0.18);
    crystal(ex + 7, ey + 2, 10, Math.sin(time * 2.4 + ex + 1) * 0.18);
  }
  crystal(0, 20, 16, Math.sin(time * 2.1) * 0.2);
  crystal(-12, 16, 13, Math.sin(time * 2.6 + 1) * 0.2);
  // key glint when the chandelier rests on the floor
  if (showKey) {
    const pulse = 0.65 + Math.sin(time * 4.2) * 0.3;
    glow(ctx, 0, 4, 26, '255, 220, 130', 0.5 * pulse);
    ctx.save();
    ctx.translate(0, 4);
    ctx.rotate(0.5);
    ctx.strokeStyle = '#ffe7ae';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(-8, 0, 4.6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3, 0);
    ctx.lineTo(11, 0);
    ctx.moveTo(6, 0);
    ctx.lineTo(6, 4.5);
    ctx.moveTo(10, 0);
    ctx.lineTo(10, 3.6);
    ctx.stroke();
    ctx.restore();
  }
}

const DRAWERS = { armchair: drawArmchair, floorLamp: drawFloorLamp, desk: drawDesk, bookcase: drawBookcase, grandfatherClock: drawGrandfatherClock, sideTable: drawSideTable };

/** Draws contact shadows, the loose furniture in draw order, then the chandelier. */
export function drawFurniture(ctx, state, layout, time) {
  const p = { ...SHARED, ...layout.set.palette };
  const ordered = layout.items.slice().sort((a, b) => a.drawOrder - b.drawOrder || a.index - b.index);
  for (const item of ordered) {
    const sh = clamp(1 - item.lift / 90, 0.3, 1);
    ctx.fillStyle = `rgba(0,0,0,${0.36 * sh})`;
    ctx.beginPath();
    ctx.ellipse(item.x, ROOM.floorY + 2, item.w * 0.46 * sh, 7 * sh, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(item.x, item.baseY);
    ctx.rotate(item.tilt);
    ctx.globalAlpha = 0.94;
    DRAWERS[item.kind](ctx, p, time);
    ctx.restore();
  }
  const ch = layout.chandelier;
  ctx.save();
  ctx.translate(ch.x, ch.y);
  ctx.rotate(ch.rot);
  drawChandelier(ctx, layout.set, state, time, ch.lift);
  ctx.restore();
}
