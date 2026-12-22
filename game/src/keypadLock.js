// keypadLock.js — the KEYPAD lock: three digits from the shadow puzzle (4·7·1). Its docked
// panel shares the left panel with the room so the aligned shadows stay visible while typing.
import { FONTS, LEFT_PANEL, PALETTE, SOLUTIONS } from './config.js';
import { setObservation } from './state.js';
import { drawPanel, fillRR, glow, strokeRR } from './paint.js';

export const KEYPAD_ROWS = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['CLR', '0', 'OK']];
export const KEYPAD_COLS = [45, 114, 183];
export const KEYPAD_ROWS_Y = [238, 302, 366, 430];
export const KEYPAD_BTN = { w: 58, h: 52 };
export const KEYPAD_DISPLAY = { x: 42, y: 156, w: 202, h: 64 };
export const KEYPAD_CLOSE = { x: 236, y: 108, w: 28, h: 28 };

export const keypadButtonRect = (row, col) => ({ x: KEYPAD_COLS[col], y: KEYPAD_ROWS_Y[row], w: KEYPAD_BTN.w, h: KEYPAD_BTN.h });

export function keypadPanelHotspots() {
  const list = [{ id: 'keypad:close', ...KEYPAD_CLOSE, kind: 'close' }];
  for (let r = 0; r < KEYPAD_ROWS.length; r += 1) {
    for (let c = 0; c < 3; c += 1) list.push({ id: `key:${KEYPAD_ROWS[r][c]}`, ...keypadButtonRect(r, c), kind: 'button' });
  }
  return list;
}

/** Presses a keypad button: a digit, 'CLR' or 'OK'. */
export function pressKeypad(state, key) {
  if (state.locks.keypad.unlocked) return { ok: true, already: true };
  if (key === 'CLR') {
    state.keypad.entry = '';
    return { ok: true, kind: 'clear' };
  }
  if (key === 'OK') {
    if (state.keypad.entry === SOLUTIONS.keypad) {
      state.locks.keypad.unlocked = true;
      state.modal = null;
      state.keypad.entry = SOLUTIONS.keypad;
      setObservation(state, '471 — the keypad accepts. The last latch snaps back. The door shudders on its hinges.');
      return { ok: true, solved: true, message: '471 — the keypad accepts. The last latch snaps back.' };
    }
    state.keypad.entry = '';
    state.keypad.wrong = 1;
    state.keypad.flash = 0.5;
    return { ok: false, wrong: true, message: 'The keypad buzzes and clears itself. Three digits, read from the shadows on the wall.' };
  }
  if (/^[0-9]$/.test(key) && state.keypad.entry.length < 3) {
    state.keypad.entry += key;
    return { ok: true, digit: true };
  }
  return { ok: true, ignored: true };
}

const label = (ctx, str, x, y, font, color, align = 'left') => {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
};

export function drawKeypadPanel(ctx, state, hover, time) {
  drawPanel(ctx, LEFT_PANEL, { top: '#122624', mid: '#0b1c1a', bottom: '#081413' });
  const hoverId = hover ? hover.id : '';
  const open = state.locks.keypad.unlocked;
  const wrongGlow = state.keypad.wrong > 0;
  const entry = state.keypad.entry;
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  label(ctx, 'KEYPAD LOCK', 26, 128, `bold 16px ${FONTS.serif}`, PALETTE.goldBright);
  label(ctx, 'THREE DIGITS · SHADOW WALL', 26, 146, `10px ${FONTS.mono}`, PALETTE.muted);
  // close button
  const hc = hoverId === 'keypad:close';
  fillRR(ctx, KEYPAD_CLOSE.x, KEYPAD_CLOSE.y, KEYPAD_CLOSE.w, KEYPAD_CLOSE.h, 6, hc ? 'rgba(232,194,122,0.28)' : 'rgba(232,194,122,0.1)');
  strokeRR(ctx, KEYPAD_CLOSE.x, KEYPAD_CLOSE.y, KEYPAD_CLOSE.w, KEYPAD_CLOSE.h, 6, PALETTE.line, 1.2);
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(KEYPAD_CLOSE.x + 9, KEYPAD_CLOSE.y + 9);
  ctx.lineTo(KEYPAD_CLOSE.x + 19, KEYPAD_CLOSE.y + 19);
  ctx.moveTo(KEYPAD_CLOSE.x + 19, KEYPAD_CLOSE.y + 9);
  ctx.lineTo(KEYPAD_CLOSE.x + 9, KEYPAD_CLOSE.y + 19);
  ctx.stroke();

  // display
  const d = KEYPAD_DISPLAY;
  fillRR(ctx, d.x, d.y, d.w, d.h, 8, 'rgba(2, 9, 8, 0.92)');
  strokeRR(ctx, d.x + 0.5, d.y + 0.5, d.w - 1, d.h - 1, 8, wrongGlow ? PALETTE.bad : open ? PALETTE.good : PALETTE.brass, 2);
  const shown = open ? SOLUTIONS.keypad : (entry + '___').slice(0, 3);
  label(ctx, shown.split('').join(' '), d.x + d.w / 2, d.y + 46, `bold 38px ${FONTS.mono}`, open ? PALETTE.good : wrongGlow ? PALETTE.bad : PALETTE.goldBright, 'center');
  label(ctx, open ? 'OPEN' : `${entry.length} / 3 DIGITS`, d.x + d.w / 2, d.y + 58, `9px ${FONTS.mono}`, PALETTE.muted, 'center');

  // buttons
  for (let r = 0; r < KEYPAD_ROWS.length; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const key = KEYPAD_ROWS[r][c];
      const rect = keypadButtonRect(r, c);
      const hovered = hoverId === `key:${key}`;
      const isOk = key === 'OK';
      const isClr = key === 'CLR';
      const top = open && isOk ? '#2f6b52' : isOk ? (hovered ? '#ffe7ae' : '#e2b86c') : isClr ? (hovered ? '#5a2a28' : '#3d1f1e') : hovered ? '#334b45' : '#22332f';
      const bot = open && isOk ? '#1a4032' : isOk ? (hovered ? '#c39a4c' : '#9a6d2c') : isClr ? '#221010' : hovered ? '#1a2d29' : '#101d1b';
      const border = open && isOk ? PALETTE.good : isOk ? PALETTE.goldBright : isClr ? 'rgba(215,106,90,0.6)' : hovered ? PALETTE.goldBright : 'rgba(201,154,78,0.5)';
      if (isOk && entry.length === 3 && !open) glow(ctx, rect.x + rect.w / 2, rect.y + rect.h / 2, 52, '255, 214, 130', 0.28 * (0.55 + Math.sin(time * 5) * 0.3));
      const g = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
      g.addColorStop(0, top);
      g.addColorStop(1, bot);
      fillRR(ctx, rect.x, rect.y, rect.w, rect.h, 8, g);
      strokeRR(ctx, rect.x + 0.5, rect.y + 0.5, rect.w - 1, rect.h - 1, 8, border, hovered ? 2 : 1.2);
      ctx.textBaseline = 'middle';
      label(ctx, key, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, `bold ${isOk || isClr ? 14 : 21}px ${FONTS.mono}`, isOk ? '#1b1307' : isClr ? '#f2b3a6' : PALETTE.cream, 'center');
      ctx.textBaseline = 'alphabetic';
    }
  }

  const lines = open
    ? ['The keypad is open.']
    : wrongGlow ? ['The keypad buzzes and clears.', 'Read the shadows at 270°: 4 · 7 · 1.']
      : entry.length === 3 ? ['Three digits entered. Press OK.']
        : ['Read the shadow wall at 270°, type', 'the three digits, then press OK.'];
  lines.forEach((line, i) => label(ctx, line, 143, 514 + i * 16, `10.5px ${FONTS.sans}`, open ? PALETTE.good : wrongGlow ? PALETTE.bad : PALETTE.muted, 'center'));
  label(ctx, 'ESC CLOSES · NUMBER KEYS + ENTER WORK TOO', 143, 562, `9px ${FONTS.mono}`, 'rgba(143,169,161,0.65)', 'center');
  ctx.restore();
}
