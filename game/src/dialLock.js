// dialLock.js — the DIAL lock: three brass wheels that must match the ceiling plaque
// (CRESCENT, BELL, EYE). Its docked panel lives in the left panel so the room stays visible.
import { DIAL_SYMBOLS, FONTS, LEFT_PANEL, PALETTE, SOLUTIONS, SYMBOL_NAMES } from './config.js';
import { addItem, setObservation } from './state.js';
import { drawSymbol } from './symbols.js';
import { drawPanel, fillRR, glow, strokeRR } from './paint.js';

export const DIAL_XS = [68, 143, 218];
export const DIAL_Y = 266;
export const DIAL_R = 32;
export const DIAL_CLOSE = { x: 236, y: 108, w: 28, h: 28 };
export const DIAL_ENGAGE = { x: 44, y: 376, w: 198, h: 44 };

export const dialUpRect = (i) => ({ x: DIAL_XS[i] - 27, y: 198, w: 54, h: 28 });
export const dialDownRect = (i) => ({ x: DIAL_XS[i] - 27, y: 306, w: 54, h: 28 });

export function dialPanelHotspots() {
  const list = [{ id: 'dial:close', ...DIAL_CLOSE, kind: 'close' }];
  for (let i = 0; i < 3; i += 1) {
    list.push({ id: `dial:up:${i}`, ...dialUpRect(i), kind: 'button' });
    list.push({ id: `dial:down:${i}`, ...dialDownRect(i), kind: 'button' });
    list.push({ id: `dial:face:${i}`, x: DIAL_XS[i] - DIAL_R, y: DIAL_Y - DIAL_R, w: DIAL_R * 2, h: DIAL_R * 2, kind: 'dial' });
  }
  list.push({ id: 'dial:engage', ...DIAL_ENGAGE, kind: 'button' });
  return list;
}

export const currentDialNames = (state) => state.dial.symbols.map((index) => SYMBOL_NAMES[DIAL_SYMBOLS[index]]);

export function dialMatches(state) {
  return DIAL_SYMBOLS[state.dial.symbols[0]] === SOLUTIONS.dial[0]
    && DIAL_SYMBOLS[state.dial.symbols[1]] === SOLUTIONS.dial[1]
    && DIAL_SYMBOLS[state.dial.symbols[2]] === SOLUTIONS.dial[2];
}

/** Turns one wheel by dir (+1 / -1); returns the new symbol name. */
export function dialCycle(state, index, dir) {
  if (index < 0 || index > 2) return null;
  const len = DIAL_SYMBOLS.length;
  state.dial.symbols[index] = ((state.dial.symbols[index] + dir) % len + len) % len;
  state.dial.shake = 0;
  return currentDialNames(state)[index];
}

/** Checks the wheels and, if they match the plaque, opens the hidden compartment with the note. */
export function dialEngage(state) {
  if (state.locks.dial.unlocked) return { ok: true, already: true, message: 'The dial lock is already open.' };
  if (!dialMatches(state)) {
    state.dial.shake = 0.45;
    return { ok: false, message: 'The dials resist. Three symbols, in the order the ceiling plaque shows them.' };
  }
  state.locks.dial.unlocked = true;
  state.modal = null;
  state.flags.noteTaken = true;
  addItem(state, 'note');
  setObservation(state, 'The dials drop into place. A hidden compartment springs open beside the door: FOLDED NOTE added to your satchel.');
  return { ok: true, solved: true, message: 'The dials drop into place. A hidden compartment springs open: FOLDED NOTE in your satchel — "A key sleeps in the chandelier. Make the ceiling the floor."' };
}

function arrowButton(ctx, rect, up, active, hovered) {
  fillRR(ctx, rect.x, rect.y, rect.w, rect.h, 8, hovered ? 'rgba(232,194,122,0.22)' : 'rgba(232,194,122,0.08)');
  strokeRR(ctx, rect.x + 0.5, rect.y + 0.5, rect.w - 1, rect.h - 1, 8, hovered ? PALETTE.goldBright : 'rgba(232,194,122,0.45)', 1.2);
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  ctx.fillStyle = active ? PALETTE.goldBright : PALETTE.gold;
  ctx.beginPath();
  if (up) {
    ctx.moveTo(cx, cy - 6);
    ctx.lineTo(cx + 7, cy + 5);
    ctx.lineTo(cx - 7, cy + 5);
  } else {
    ctx.moveTo(cx, cy + 6);
    ctx.lineTo(cx + 7, cy - 5);
    ctx.lineTo(cx - 7, cy - 5);
  }
  ctx.closePath();
  ctx.fill();
}

const label = (ctx, str, x, y, font, color, align = 'left') => {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
};

export function drawDialPanel(ctx, state, hover, time) {
  drawPanel(ctx, LEFT_PANEL, { top: '#122624', mid: '#0b1c1a', bottom: '#081413' });
  const hoverId = hover ? hover.id : '';
  const sealed = state.locks.dial.unlocked;
  const matched = dialMatches(state);
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  label(ctx, 'DIAL LOCK', 26, 128, `bold 16px ${FONTS.serif}`, PALETTE.goldBright);
  label(ctx, 'THREE SYMBOLS · CEILING ORDER', 26, 146, `10px ${FONTS.mono}`, PALETTE.muted);
  // close button
  const hc = hoverId === 'dial:close';
  fillRR(ctx, DIAL_CLOSE.x, DIAL_CLOSE.y, DIAL_CLOSE.w, DIAL_CLOSE.h, 6, hc ? 'rgba(232,194,122,0.28)' : 'rgba(232,194,122,0.1)');
  strokeRR(ctx, DIAL_CLOSE.x, DIAL_CLOSE.y, DIAL_CLOSE.w, DIAL_CLOSE.h, 6, PALETTE.line, 1.2);
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(DIAL_CLOSE.x + 9, DIAL_CLOSE.y + 9);
  ctx.lineTo(DIAL_CLOSE.x + 19, DIAL_CLOSE.y + 19);
  ctx.moveTo(DIAL_CLOSE.x + 19, DIAL_CLOSE.y + 9);
  ctx.lineTo(DIAL_CLOSE.x + 9, DIAL_CLOSE.y + 19);
  ctx.stroke();

  const shakeOff = state.dial.shake > 0 ? Math.sin(time * 70) * 5 * (state.dial.shake / 0.45) : 0;
  ctx.save();
  ctx.translate(shakeOff, 0);
  for (let i = 0; i < 3; i += 1) {
    const cx = DIAL_XS[i];
    const hFace = hoverId === `dial:face:${i}` || hoverId === `dial:up:${i}` || hoverId === `dial:down:${i}`;
    arrowButton(ctx, dialUpRect(i), true, !sealed, hoverId === `dial:up:${i}` || hFace);
    arrowButton(ctx, dialDownRect(i), false, !sealed, hoverId === `dial:down:${i}` || hFace);
    glow(ctx, cx, DIAL_Y, 50, '255, 190, 100', matched ? 0.26 : 0.1);
    ctx.beginPath();
    ctx.arc(cx, DIAL_Y, DIAL_R, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(cx - 8, DIAL_Y - 10, 4, cx, DIAL_Y, DIAL_R);
    g.addColorStop(0, '#3a4f4a');
    g.addColorStop(0.55, '#182a28');
    g.addColorStop(1, '#070f0e');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = hFace ? PALETTE.goldBright : matched ? PALETTE.good : PALETTE.brass;
    ctx.lineWidth = hFace ? 3 : 2.4;
    ctx.stroke();
    ctx.fillStyle = matched ? PALETTE.good : PALETTE.goldBright;
    ctx.beginPath();
    ctx.moveTo(cx, DIAL_Y - DIAL_R - 7);
    ctx.lineTo(cx + 5, DIAL_Y - DIAL_R + 1);
    ctx.lineTo(cx - 5, DIAL_Y - DIAL_R + 1);
    ctx.closePath();
    ctx.fill();
    const sym = DIAL_SYMBOLS[state.dial.symbols[i]];
    drawSymbol(ctx, sym, cx, DIAL_Y, 38, matched ? PALETTE.goldBright : PALETTE.gold, '#1a2b29');
    label(ctx, SYMBOL_NAMES[sym], cx, 292, `bold 9px ${FONTS.mono}`, PALETTE.cream, 'center');
  }
  ctx.restore();

  // memory strip: the ceiling clue once read
  fillRR(ctx, 30, 336, 226, 32, 7, 'rgba(232,194,122,0.06)');
  strokeRR(ctx, 30.5, 336.5, 225, 31, 7, 'rgba(232,194,122,0.25)', 1);
  label(ctx, state.flags.plaqueRead ? 'CEILING SAYS:  CRESCENT · BELL · EYE' : 'READ THE CEILING PLAQUE (180°) FOR THE ORDER', 143, 356, `9px ${FONTS.mono}`, state.flags.plaqueRead ? PALETTE.gold : PALETTE.muted, 'center');

  // engage button
  const he = hoverId === 'dial:engage';
  const eng = DIAL_ENGAGE;
  if (sealed) {
    fillRR(ctx, eng.x, eng.y, eng.w, eng.h, 9, 'rgba(127,211,164,0.16)');
    strokeRR(ctx, eng.x + 0.5, eng.y + 0.5, eng.w - 1, eng.h - 1, 9, PALETTE.good, 1.6);
    label(ctx, 'DIAL OPEN', 143, eng.y + 27, `bold 13px ${FONTS.mono}`, PALETTE.good, 'center');
  } else {
    const g = ctx.createLinearGradient(eng.x, eng.y, eng.x, eng.y + eng.h);
    if (matched) {
      g.addColorStop(0, he ? '#ffe7ae' : '#e8c27a');
      g.addColorStop(1, '#9c6d2a');
    } else {
      g.addColorStop(0, he ? '#3c514b' : '#2a3c38');
      g.addColorStop(1, he ? '#243632' : '#162422');
    }
    fillRR(ctx, eng.x, eng.y, eng.w, eng.h, 9, g);
    strokeRR(ctx, eng.x + 0.5, eng.y + 0.5, eng.w - 1, eng.h - 1, 9, matched ? PALETTE.goldBright : PALETTE.lineDim, matched ? 2 : 1.2);
    label(ctx, 'ENGAGE DIAL', 143, eng.y + 27, `bold 13px ${FONTS.mono}`, matched ? '#1c1308' : PALETTE.gold, 'center');
  }

  const lines = sealed
    ? ['The dial lock is open.']
    : matched ? ['The wheels line up. Press ENGAGE.'] : ['Click a wheel or ▲ ▼ to change it.', 'Line up three symbols, then ENGAGE.'];
  lines.forEach((line, i) => label(ctx, line, 143, 444 + i * 15, `10.5px ${FONTS.sans}`, PALETTE.muted, 'center'));
  label(ctx, 'ESC CLOSES · A / D STILL TURN THE ROOM', 143, 492, `9px ${FONTS.mono}`, 'rgba(143,169,161,0.65)', 'center');
  label(ctx, 'WHEELS: ' + currentDialNames(state).join(' · '), 143, 528, `bold 10px ${FONTS.mono}`, PALETTE.gold, 'center');
  ctx.restore();
}
