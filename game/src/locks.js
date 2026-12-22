// locks.js — the three locks on the door: shared lock state helpers, door fixture geometry,
// and the vector door hardware (dial, keyhole, keypad, hidden compartment, moonlit doorway)
// drawn in room-local coordinates inside the rotating shell.
import { DIAL_SYMBOLS, FONTS, PALETTE, SOLUTIONS } from './config.js';
import { clamp, fillRR, glow, strokeRR } from './paint.js';
import { drawSymbol } from './symbols.js';

export const DOOR_FIXTURES = {
  dial: { id: 'dial', label: 'DIAL', x: 196, y: 264, r: 19 },
  key: { id: 'key', label: 'KEY', x: 250, y: 264, r: 16 },
  keypad: { id: 'keypad', label: 'KEYPAD', x: 304, y: 266, w: 34, h: 38 },
};
export const DOOR_COMPARTMENT = { x: 220, y: 322, w: 60, h: 28 };

export const countLocksOpen = (state) => (state.locks.dial.unlocked ? 1 : 0) + (state.locks.key.unlocked ? 1 : 0) + (state.locks.keypad.unlocked ? 1 : 0);
export const allLocksOpen = (state) => state.locks.dial.unlocked && state.locks.key.unlocked && state.locks.keypad.unlocked;

export function openLockPanel(state, id) {
  if (id === 'dial') {
    if (state.locks.dial.unlocked) return { ok: false, message: 'The dial lock is already open.' };
    state.modal = 'dial';
    state.flags.dialPanelOpened = true;
    return { ok: true, message: 'Dial lock: three brass wheels. Set them in the order the ceiling plaque shows.' };
  }
  if (id === 'keypad') {
    if (state.locks.keypad.unlocked) return { ok: false, message: 'The keypad is already open.' };
    state.modal = 'keypad';
    state.flags.keypadPanelOpened = true;
    return { ok: true, message: 'Keypad lock: a brass 3×4 pad and a dark glass display asking for three digits.' };
  }
  return { ok: false, message: '' };
}

export function closeLockPanel(state) {
  if (!state.modal) return false;
  state.modal = null;
  return true;
}

function drawLamp(ctx, x, y, on) {
  glow(ctx, x, y, 9, on ? '127, 211, 164' : '215, 106, 90', 0.75);
  ctx.beginPath();
  ctx.arc(x, y, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = on ? '#8ee0b0' : '#e07a68';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function drawDoorHardware(ctx, state, time) {
  const dialOpen = state.locks.dial.unlocked;
  const keyOpen = state.locks.key.unlocked;
  const padOpen = state.locks.keypad.unlocked;
  const escaping = state.phase === 'escaping' || state.phase === 'won';

  // brass lock plate across the door
  const plate = ctx.createLinearGradient(0, 236, 0, 298);
  plate.addColorStop(0, '#5a4526');
  plate.addColorStop(0.45, '#2c2116');
  plate.addColorStop(1, '#171009');
  fillRR(ctx, 176, 236, 148, 62, 8, plate);
  strokeRR(ctx, 176.5, 236.5, 147, 61, 8, PALETTE.brass, 1.8);
  ctx.strokeStyle = 'rgba(255,230,170,0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(184, 240);
  ctx.lineTo(316, 240);
  ctx.stroke();

  drawLamp(ctx, DOOR_FIXTURES.dial.x, 230, dialOpen);
  drawLamp(ctx, DOOR_FIXTURES.key.x, 230, keyOpen);
  drawLamp(ctx, DOOR_FIXTURES.keypad.x, 230, padOpen);

  // DIAL fixture
  const d = DOOR_FIXTURES.dial;
  ctx.beginPath();
  ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
  const dg = ctx.createRadialGradient(d.x - 5, d.y - 6, 2, d.x, d.y, d.r);
  dg.addColorStop(0, '#43554b');
  dg.addColorStop(0.6, '#1c2b27');
  dg.addColorStop(1, '#060d0c');
  ctx.fillStyle = dg;
  ctx.fill();
  ctx.strokeStyle = dialOpen ? PALETTE.good : PALETTE.brass;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  drawSymbol(ctx, dialOpen ? SOLUTIONS.dial[0] : DIAL_SYMBOLS[state.dial.symbols[0]], d.x, d.y, 22, dialOpen ? PALETTE.goldBright : PALETTE.gold, '#1a2b29');

  // KEY fixture (keyhole)
  const k = DOOR_FIXTURES.key;
  ctx.beginPath();
  ctx.arc(k.x, k.y, k.r, 0, Math.PI * 2);
  const kg = ctx.createRadialGradient(k.x - 4, k.y - 5, 2, k.x, k.y, k.r);
  kg.addColorStop(0, '#9a7636');
  kg.addColorStop(0.6, '#4a3519');
  kg.addColorStop(1, '#1d1408');
  ctx.fillStyle = kg;
  ctx.fill();
  ctx.strokeStyle = keyOpen ? PALETTE.good : PALETTE.brass;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = keyOpen ? PALETTE.good : '#0a0f0e';
  ctx.beginPath();
  ctx.arc(k.x, k.y - 3, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(k.x - 3.4, k.y);
  ctx.lineTo(k.x + 3.4, k.y);
  ctx.lineTo(k.x + 2.4, k.y + 11);
  ctx.lineTo(k.x - 2.4, k.y + 11);
  ctx.closePath();
  ctx.fill();

  // KEYPAD fixture
  const p = DOOR_FIXTURES.keypad;
  fillRR(ctx, p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, 4, '#141e1c');
  strokeRR(ctx, p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, 4, padOpen ? PALETTE.good : PALETTE.brass, 1.8);
  fillRR(ctx, p.x - p.w / 2 + 4, p.y - p.h / 2 + 4, p.w - 8, 7, 2, padOpen ? '#21543f' : '#261c10');
  ctx.fillStyle = padOpen ? PALETTE.good : '#ffd98a';
  ctx.font = `bold 5px ${FONTS.mono}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(padOpen ? 'OPEN' : (state.keypad.entry || '···').slice(0, 3), p.x, p.y - p.h / 2 + 8);
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      ctx.beginPath();
      ctx.arc(p.x - 9 + c * 9, p.y - 2 + r * 6.4, 1.9, 0, Math.PI * 2);
      ctx.fillStyle = padOpen ? 'rgba(142,224,176,0.85)' : '#d8b271';
      ctx.fill();
    }
  }
  ctx.textBaseline = 'alphabetic';
  ctx.font = `bold 8px ${FONTS.mono}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText('DIAL', d.x, 310);
  ctx.fillText('KEY', k.x, 310);
  ctx.fillText('KEYPAD', p.x, 310);

  // hidden compartment under the plate
  const c = DOOR_COMPARTMENT;
  if (dialOpen) {
    glow(ctx, c.x + c.w / 2, c.y + c.h / 2, 34, '255, 200, 110', 0.4);
    fillRR(ctx, c.x, c.y, c.w, c.h, 4, '#090706');
    strokeRR(ctx, c.x + 0.5, c.y + 0.5, c.w - 1, c.h - 1, 4, PALETTE.brass, 1.8);
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = `bold 6px ${FONTS.mono}`;
    ctx.textAlign = 'center';
    ctx.fillText('COMPARTMENT OPEN', c.x + c.w / 2 + 8, c.y + c.h + 9);
  } else {
    fillRR(ctx, c.x, c.y, c.w, c.h, 4, '#31261a');
    strokeRR(ctx, c.x + 0.5, c.y + 0.5, c.w - 1, c.h - 1, 4, 'rgba(201,154,78,0.7)', 1.4);
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(c.x + 4, c.y + c.h / 2);
    ctx.lineTo(c.x + c.w - 4, c.y + c.h / 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassBright;
    for (const rx of [c.x + 7, c.x + c.w - 7]) {
      for (const ry of [c.y + 6, c.y + c.h - 6]) {
        ctx.beginPath();
        ctx.arc(rx, ry, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // moonlit doorway once every lock has yielded
  if (escaping) {
    const k2 = clamp(state.escapeT / 1.6, 0, 1);
    ctx.fillStyle = `rgba(235, 244, 252, ${0.55 + 0.4 * k2})`;
    ctx.fillRect(174 + (1 - k2) * 6, 206 + (1 - k2) * 4, 152 - (1 - k2) * 12, 232 - (1 - k2) * 8);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 3;
    ctx.strokeRect(174, 206, 152, 232);
  }
}
