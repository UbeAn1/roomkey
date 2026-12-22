// render-hud.js — the frame around the room: top bar and compass, left clue journal or docked
// lock panel, right feats grid, bottom satchel with the two scale strings, toasts, banners,
// hover tooltips, and the title / win screens.
import {
  AUTHOR, BUTTONS, COMPASS, FEAT_COUNT, FONTS, H, HINT_IDLE_SECONDS, LEFT_PANEL, LOCK_IDS, LOCK_LABELS,
  ORIENT_NAMES, ORIENTATIONS, PALETTE, RIGHT_PANEL, ROOM_STATE_COUNT, SCALE_COUNTS, SCALE_STATES,
  SUBTITLE, TITLE, TITLE_START, WIN_BUTTONS, W,
} from './config.js';
import { clamp, drawParagraph, drawPanel, fillRR, strokeRR, wrapLines } from './paint.js';
import { drawLockIcon } from './symbols.js';
import { drawInventory } from './inventory.js';
import { countLocksOpen } from './locks.js';
import { drawDialPanel } from './dialLock.js';
import { drawKeypadPanel } from './keypadLock.js';
import { FEATS } from './hints.js';
import { clockText, roomStateId } from './state.js';
import { getSet } from './furniture.js';
import { CLUE_BY_ID, CLUE_KIND_COLOR, CLUE_KIND_LABEL } from './clues.js';
import { liveShellDeg, normalizeDeg } from './room.js';

function txt(ctx, str, x, y, font, color, align = 'left', baseline = 'alphabetic') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
}

function goldGrad(ctx, y0, y1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, '#fff2c8');
  g.addColorStop(0.5, '#e8c27a');
  g.addColorStop(1, '#a8782f');
  return g;
}

// ---- top bar ----------------------------------------------------------------------
function drawRotateGlyph(ctx, x, y, clockwise, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (clockwise) ctx.arc(0, 0, 9, -Math.PI * 0.85, Math.PI * 0.55);
  else ctx.arc(0, 0, 9, Math.PI * 1.85, Math.PI * 0.45, true);
  ctx.stroke();
  ctx.beginPath();
  if (clockwise) { ctx.moveTo(9.5, 3); ctx.lineTo(12.5, -5); ctx.lineTo(4.5, -4.5); }
  else { ctx.moveTo(-9.5, 3); ctx.lineTo(-12.5, -5); ctx.lineTo(-4.5, -4.5); }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCompass(ctx, state, time, hover) {
  const { x, y, r } = COMPASS;
  const deg = liveShellDeg(state);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#0a1c1a';
  ctx.fill();
  ctx.strokeStyle = hover && hover.id === 'compass' ? PALETTE.goldBright : PALETTE.line;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // room square rotated by the live angle; amber pip marks the local floor
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((deg * Math.PI) / 180);
  ctx.fillStyle = 'rgba(27, 90, 84, 0.55)';
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 1.6;
  ctx.fillRect(-9, -9, 18, 18);
  ctx.strokeRect(-9, -9, 18, 18);
  ctx.fillStyle = PALETTE.amber;
  ctx.beginPath();
  ctx.arc(0, 9, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // screen gravity arrow (always down)
  ctx.strokeStyle = PALETTE.cream;
  ctx.fillStyle = PALETTE.cream;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - 2);
  ctx.lineTo(x, y + 20);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 15);
  ctx.lineTo(x, y + 23);
  ctx.lineTo(x + 6, y + 15);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  const right = x - r - 14;
  txt(ctx, `ORIENT ${ORIENTATIONS[state.orientation]}°`, right, 35, `bold 15px ${FONTS.mono}`, PALETTE.goldBright, 'right');
  txt(ctx, `TILT ${Math.round(normalizeDeg(deg))}° · GRAV ▼`, right, 54, `bold 10px ${FONTS.mono}`, PALETTE.muted, 'right');
  txt(ctx, `REST: ${ORIENT_NAMES[state.orientation]}`, right, 70, `9px ${FONTS.mono}`, PALETTE.dim, 'right');
}

function drawTopBar(ctx, state, time, hover) {
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  const g = ctx.createLinearGradient(0, 0, 0, 86);
  g.addColorStop(0, '#102725');
  g.addColorStop(0.6, '#091a18');
  g.addColorStop(1, '#050f0e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 86);
  const lg = ctx.createLinearGradient(0, 0, W, 0);
  lg.addColorStop(0, 'rgba(232,194,122,0.1)');
  lg.addColorStop(0.5, 'rgba(232,194,122,0.35)');
  lg.addColorStop(1, 'rgba(232,194,122,0.1)');
  ctx.fillStyle = lg;
  ctx.fillRect(0, 84, W, 2.5);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(0, 86, W, 2);

  ctx.font = `bold 25px ${FONTS.serif}`;
  ctx.textAlign = 'left';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '1.2px';
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillText(TITLE, 21, 43);
  ctx.fillStyle = goldGrad(ctx, 16, 46);
  ctx.fillText(TITLE, 20, 41);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  txt(ctx, `STATE ${String(roomStateId(state)).padStart(3, ' ')}/${ROOM_STATE_COUNT} · CLUES ${state.cluesFound.length}/36 · FLIPS ${state.flips} · ${clockText(state)}`, 22, 64, `bold 11px ${FONTS.mono}`, '#a9c9bf');
  txt(ctx, `FEATS ${state.feats.length}/${FEAT_COUNT} · LOCKS ${countLocksOpen(state)}/3`, 22, 79, `9.5px ${FONTS.mono}`, PALETTE.dim);

  for (const [id, btn, cw, key] of [['btn:rotL', BUTTONS.rotL, false, 'A / ←'], ['btn:rotR', BUTTONS.rotR, true, 'D / →']]) {
    const hv = hover && hover.id === id;
    const rg = ctx.createRadialGradient(btn.x - 6, btn.y - 8, 3, btn.x, btn.y, btn.r);
    rg.addColorStop(0, hv ? '#4e6a62' : '#2e4741');
    rg.addColorStop(0.7, hv ? '#223733' : '#152622');
    rg.addColorStop(1, '#08110f');
    ctx.beginPath();
    ctx.arc(btn.x, btn.y, btn.r, 0, Math.PI * 2);
    ctx.fillStyle = rg;
    ctx.fill();
    ctx.strokeStyle = hv ? PALETTE.goldBright : PALETTE.line;
    ctx.lineWidth = hv ? 3 : 2.2;
    ctx.stroke();
    drawRotateGlyph(ctx, btn.x, btn.y, cw, hv ? PALETTE.goldBright : PALETTE.gold);
    txt(ctx, key, btn.x, 80, `8.5px ${FONTS.mono}`, PALETTE.muted, 'center');
  }
  for (const [id, rect, labelText, active] of [
    ['btn:hint', BUTTONS.hint, state.hintLevel > 0 ? `HINT ${state.hintLevel}/5` : 'HINT  H', false],
    ['btn:reset', BUTTONS.reset, 'RESET  R', false],
    ['btn:sound', BUTTONS.sound, state.flags.muted ? 'SOUND OFF' : 'SOUND ON', state.flags.muted],
  ]) {
    const hv = hover && hover.id === id;
    const g2 = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
    g2.addColorStop(0, hv ? '#37524c' : '#223632');
    g2.addColorStop(1, hv ? '#1e322e' : '#101d1b');
    fillRR(ctx, rect.x, rect.y, rect.w, rect.h, 9, g2);
    strokeRR(ctx, rect.x + 0.5, rect.y + 0.5, rect.w - 1, rect.h - 1, 9, hv ? PALETTE.goldBright : 'rgba(201,154,78,0.6)', hv ? 2 : 1.2);
    txt(ctx, labelText, rect.x + rect.w / 2, rect.y + 23, `bold 11px ${FONTS.mono}`, active ? PALETTE.amber : PALETTE.cream, 'center');
  }
  drawCompass(ctx, state, time, hover);
  ctx.restore();
}

// ---- left panel: clue journal, lock chips, observations ---------------------------
function drawJournal(ctx, state, time, hover) {
  drawPanel(ctx, LEFT_PANEL);
  txt(ctx, 'CLUE JOURNAL', 26, 128, `bold 16px ${FONTS.serif}`, PALETTE.goldBright);
  txt(ctx, `${state.cluesFound.length} / 36`, 258, 128, `bold 12px ${FONTS.mono}`, PALETTE.gold, 'right');
  ctx.strokeStyle = 'rgba(201,154,78,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(24, 137);
  ctx.lineTo(260, 137);
  ctx.stroke();
  txt(ctx, 'DOOR LOCKS', 26, 158, `bold 10px ${FONTS.mono}`, PALETTE.muted);
  txt(ctx, `${countLocksOpen(state)}/3 OPEN`, 258, 158, `9px ${FONTS.mono}`, PALETTE.dim, 'right');
  LOCK_IDS.forEach((id, i) => {
    const x = 24 + i * 82;
    const y = 166;
    const open = !!state.locks[id].unlocked;
    const hv = hover && hover.id === `chip:${id}`;
    fillRR(ctx, x, y, 74, 50, 7, open ? 'rgba(40, 92, 72, 0.45)' : hv ? 'rgba(232,194,122,0.16)' : 'rgba(6, 16, 15, 0.7)');
    strokeRR(ctx, x + 0.5, y + 0.5, 73, 49, 7, open ? PALETTE.good : hv ? PALETTE.goldBright : 'rgba(201,154,78,0.45)', hv ? 2 : 1.2);
    drawLockIcon(ctx, id, x + 17, y + 19, 20, open ? PALETTE.good : PALETTE.gold, false);
    ctx.fillStyle = open ? PALETTE.good : '#e07a68';
    ctx.beginPath();
    ctx.arc(x + 64, y + 10, 3.4, 0, Math.PI * 2);
    ctx.fill();
    txt(ctx, LOCK_LABELS[id], x + 30, y + 20, `bold 9.5px ${FONTS.mono}`, PALETTE.cream);
    txt(ctx, open ? 'OPEN' : 'LOCKED', x + 30, y + 33, `bold 8px ${FONTS.mono}`, open ? PALETTE.good : '#e08a7a');
    txt(ctx, open ? 'done' : id === 'key' ? 'use key' : 'click', x + 30, y + 44, `7.5px ${FONTS.mono}`, PALETTE.dim);
  });

  txt(ctx, 'CLUES LOGGED', 26, 240, `bold 10px ${FONTS.mono}`, PALETTE.muted);
  const clues = state.cluesFound.map((cid) => CLUE_BY_ID[cid]).filter(Boolean);
  if (clues.length === 0) {
    drawParagraph(ctx, 'No clues logged yet. Click the walls, the door and the ceiling — every orientation shows three clue faces.', 26, 254, 232, 15, 5, PALETTE.muted, `italic 11px ${FONTS.sans}`);
  } else {
    const ordered = clues.slice().reverse();
    const blocks = [];
    let used = 0;
    ctx.save();
    for (const clue of ordered) {
      ctx.font = `11px ${FONTS.sans}`;
      const lines = wrapLines(ctx, clue.note, 214);
      const h = 18 + lines.length * 13;
      if (used + h > 232) break;
      blocks.push({ clue, lines });
      used += h;
    }
    ctx.restore();
    let y = 248;
    for (const b of blocks) {
      const color = CLUE_KIND_COLOR[b.clue.kind] || PALETTE.muted;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(30, y + 6, 3, 0, Math.PI * 2);
      ctx.fill();
      txt(ctx, CLUE_KIND_LABEL[b.clue.kind] || 'NOTE', 38, y + 9, `bold 8px ${FONTS.mono}`, color);
      txt(ctx, b.clue.face, 90, y + 9, `8px ${FONTS.mono}`, PALETTE.dim);
      drawParagraph(ctx, b.clue.note, 38, y + 12, 216, 13, 2, PALETTE.cream, `11px ${FONTS.sans}`);
      y += 18 + b.lines.length * 13;
    }
    const hidden = clues.length - blocks.length;
    if (hidden > 0) txt(ctx, `… + ${hidden} earlier clue${hidden === 1 ? '' : 's'} logged`, 38, 478, `8.5px ${FONTS.mono}`, PALETTE.dim);
  }

  fillRR(ctx, 22, 490, 242, 112, 7, 'rgba(3, 10, 9, 0.72)');
  strokeRR(ctx, 22.5, 490.5, 241, 111, 7, 'rgba(201,154,78,0.4)', 1.1);
  txt(ctx, 'OBSERVATION', 30, 504, `bold 8.5px ${FONTS.mono}`, PALETTE.gold);
  drawParagraph(ctx, state.observation, 30, 512, 226, 14, 6, PALETTE.parchment, `11px ${FONTS.sans}`);
}

// ---- right panel: 24 feats --------------------------------------------------------
function drawFeatsPanel(ctx, state, time) {
  drawPanel(ctx, RIGHT_PANEL);
  txt(ctx, 'FEATS', 1020, 128, `bold 16px ${FONTS.serif}`, PALETTE.goldBright);
  txt(ctx, `${state.feats.length} / ${FEAT_COUNT}`, 1258, 128, `bold 12px ${FONTS.mono}`, PALETTE.gold, 'right');
  ctx.strokeStyle = 'rgba(201,154,78,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(1018, 137);
  ctx.lineTo(1256, 137);
  ctx.stroke();
  FEATS.forEach((feat, i) => {
    const x = 1016 + (i % 3) * 82;
    const y = 144 + Math.floor(i / 3) * 54;
    const w = 76;
    const h = 49;
    const on = state.feats.includes(feat.id);
    if (on) {
      fillRR(ctx, x, y, w, h, 6, 'rgba(34, 68, 54, 0.72)');
      strokeRR(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 6, `rgba(232, 194, 122, ${0.72 + Math.sin(time * 2.2 + i * 0.6) * 0.12})`, 1.4);
      ctx.fillStyle = PALETTE.goldBright;
      ctx.beginPath();
      ctx.arc(x + 12, y + 14, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      fillRR(ctx, x, y, w, h, 6, 'rgba(4, 12, 11, 0.55)');
      strokeRR(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 6, 'rgba(201, 154, 78, 0.16)', 1);
      ctx.fillStyle = 'rgba(120, 146, 138, 0.35)';
      ctx.beginPath();
      ctx.arc(x + 12, y + 14, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    ctx.font = `bold 7.6px ${FONTS.mono}`;
    const lines = [];
    let line = '';
    for (const word of feat.name.split(' ')) {
      const cand = line ? `${line} ${word}` : word;
      if (ctx.measureText(cand).width <= w - 8 || !line) line = cand;
      else { lines.push(line); line = word; }
    }
    if (line) lines.push(line);
    ctx.fillStyle = on ? PALETTE.goldBright : '#6a837c';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const startY = y + (lines.length > 1 ? 25 : 29);
    lines.slice(0, 3).forEach((ln, j) => ctx.fillText(ln, x + 5, startY + j * 9));
    ctx.restore();
  });
  const set = getSet(state.setIndex);
  txt(ctx, `SET ${state.setIndex + 1}/6 · ${set.name}`, 1137, 588, `bold 9px ${FONTS.mono}`, PALETTE.gold, 'center');
}

// ---- bottom bar: satchel and the two scale strings --------------------------------
function drawBottomBar(ctx, state, time, hover) {
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  const g = ctx.createLinearGradient(0, 618, 0, 720);
  g.addColorStop(0, '#0b1e1c');
  g.addColorStop(0.5, '#071413');
  g.addColorStop(1, '#040b0a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 618, W, 102);
  const lg = ctx.createLinearGradient(0, 0, W, 0);
  lg.addColorStop(0, 'rgba(232,194,122,0.15)');
  lg.addColorStop(0.5, 'rgba(232,194,122,0.45)');
  lg.addColorStop(1, 'rgba(232,194,122,0.15)');
  ctx.fillStyle = lg;
  ctx.fillRect(0, 617, W, 2.5);
  drawInventory(ctx, state, hover, time);
  txt(ctx, SCALE_STATES, 452, 666, `bold 13px ${FONTS.mono}`, PALETTE.goldBright);
  txt(ctx, SCALE_COUNTS, 452, 694, `bold 13px ${FONTS.mono}`, '#9fd3c6');
  const set = getSet(state.setIndex);
  const rx = 1264;
  txt(ctx, `ROOM SET ${state.setIndex + 1}/6`, rx, 656, `bold 10px ${FONTS.mono}`, PALETTE.gold, 'right');
  txt(ctx, set.name, rx, 671, `9px ${FONTS.mono}`, PALETTE.parchment, 'right');
  const left = Math.max(0, Math.ceil(HINT_IDLE_SECONDS - state.idle));
  txt(ctx, state.hintLevel >= 5 ? 'ALL HINTS SHOWN' : `HINT IN ${left}s · H`, rx, 690, `9px ${FONTS.mono}`, PALETTE.muted, 'right');
  txt(ctx, state.flags.muted ? 'SOUND OFF · M' : 'SOUND ON · M', rx, 705, `9px ${FONTS.mono}`, PALETTE.dim, 'right');
  ctx.restore();
}

// ---- banners, toasts, tooltip -----------------------------------------------------
function drawBanners(ctx, state) {
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  if (state.banner && state.banner.until >= state.elapsed) {
    txt(ctx, state.banner.text, 640, 107, `bold 12px ${FONTS.mono}`, PALETTE.goldBright, 'center');
    ctx.font = `bold 12px ${FONTS.mono}`;
    const w = Math.min(700, ctx.measureText(state.banner.text).width + 40);
    fillRR(ctx, 640 - w / 2, 90, w, 26, 13, 'rgba(5, 15, 14, 0.9)');
    strokeRR(ctx, 640 - w / 2 + 0.5, 90.5, w - 1, 25, 13, PALETTE.gold, 1.4);
    txt(ctx, state.banner.text, 640, 107, `bold 12px ${FONTS.mono}`, PALETTE.goldBright, 'center');
  }
  if (state.shotCaption) {
    ctx.font = `bold 12.5px ${FONTS.mono}`;
    const w = Math.min(712, ctx.measureText(state.shotCaption).width + 44);
    fillRR(ctx, 640 - w / 2, 588, w, 26, 13, 'rgba(4, 12, 11, 0.92)');
    strokeRR(ctx, 640 - w / 2 + 0.5, 588.5, w - 1, 25, 13, 'rgba(232,194,122,0.85)', 1.4);
    txt(ctx, state.shotCaption, 640, 605, `bold 12.5px ${FONTS.mono}`, PALETTE.goldBright, 'center');
  }
  if (state.toast && state.toast.age < 3.4) {
    const alpha = state.toast.age > 2.7 ? 1 - (state.toast.age - 2.7) / 0.7 : 1;
    ctx.globalAlpha = clamp(alpha, 0, 1);
    const color = state.toast.kind === 'feat' ? PALETTE.good : state.toast.kind === 'item' ? PALETTE.goldBright : PALETTE.cream;
    ctx.font = `bold 12px ${FONTS.mono}`;
    const w = Math.min(660, ctx.measureText(state.toast.text).width + 48);
    const y = state.banner && state.banner.until >= state.elapsed ? 124 : 96;
    fillRR(ctx, 640 - w / 2, y, w, 30, 15, 'rgba(5, 16, 14, 0.94)');
    strokeRR(ctx, 640 - w / 2 + 0.5, y + 0.5, w - 1, 29, 15, color, 1.6);
    txt(ctx, state.toast.text, 640, y + 20, `bold 12px ${FONTS.mono}`, color, 'center');
  }
  ctx.restore();
}



// ---- title and win overlays -------------------------------------------------------
function overlayFrame(ctx, fill0, fill1) {
  const veil = ctx.createRadialGradient(W / 2, H / 2, 110, W / 2, H / 2, 790);
  veil.addColorStop(0, fill0);
  veil.addColorStop(0.6, fill1);
  veil.addColorStop(1, 'rgba(1, 5, 5, 0.96)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, W, H);
  strokeRR(ctx, 22.5, 22.5, W - 45, H - 45, 16, 'rgba(201,154,78,0.75)', 2);
  strokeRR(ctx, 30.5, 30.5, W - 61, H - 61, 12, 'rgba(201,154,78,0.3)', 1);
}

function drawButton(ctx, rect, label, primary, hovered) {
  if (primary) {
    const g = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
    g.addColorStop(0, hovered ? '#fff0c4' : '#ffe8ae');
    g.addColorStop(0.5, hovered ? '#e8be70' : '#e0b463');
    g.addColorStop(1, hovered ? '#b0813a' : '#9a6b2a');
    fillRR(ctx, rect.x, rect.y, rect.w, rect.h, 11, g);
    strokeRR(ctx, rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2, 10, hovered ? '#fff6d8' : 'rgba(255, 250, 225, 0.65)', 2);
    txt(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 8, `bold ${rect.h > 54 ? 21 : 16}px ${FONTS.mono}`, '#1b1207', 'center');
  } else {
    fillRR(ctx, rect.x, rect.y, rect.w, rect.h, 10, hovered ? 'rgba(232,194,122,0.22)' : 'rgba(8, 18, 17, 0.7)');
    strokeRR(ctx, rect.x + 0.5, rect.y + 0.5, rect.w - 1, rect.h - 1, 10, hovered ? PALETTE.goldBright : PALETTE.line, 1.5);
    txt(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 8, `bold 16px ${FONTS.mono}`, PALETTE.goldBright, 'center');
  }
}

export function drawTitleScreen(ctx, state, time) {
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  overlayFrame(ctx, 'rgba(5, 16, 15, 0.74)', 'rgba(3, 10, 9, 0.88)');
  txt(ctx, 'MAKE.FUN  ·  BEST ESCAPE ROOM GAME', W / 2, 78, `bold 12px ${FONTS.mono}`, PALETTE.muted, 'center');
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `bold 82px ${FONTS.serif}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillText(TITLE, W / 2 + 3, 173);
  ctx.fillStyle = goldGrad(ctx, 104, 270);
  ctx.fillText(TITLE, W / 2, 170);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  ctx.restore();
  txt(ctx, SUBTITLE, W / 2, 210, `italic 20px ${FONTS.serif}`, PALETTE.parchment, 'center');
  txt(ctx, 'One room in a single frame. Three locks on one door. It turns on its axis and gravity turns with it.', W / 2, 240, `13px ${FONTS.sans}`, PALETTE.muted, 'center');

  txt(ctx, 'THREE LOCKS:  DIAL (ceiling plaque at 180°)  →  KEY (chandelier at 180°)  →  KEYPAD (shadow digits at 270°)', W / 2, 306, `bold 14px ${FONTS.mono}`, PALETTE.goldBright, 'center');
  fillRR(ctx, 90, 428, W - 180, 40, 9, 'rgba(4, 13, 12, 0.72)');
  strokeRR(ctx, 90.5, 428.5, W - 181, 39, 9, 'rgba(232,194,122,0.45)', 1.2);
  txt(ctx, SCALE_STATES, W / 2, 455, `bold 19px ${FONTS.mono}`, PALETTE.goldBright, 'center');
  txt(ctx, SCALE_COUNTS, W / 2, 500, `bold 19px ${FONTS.mono}`, '#9fd3c6', 'center');

  drawButton(ctx, TITLE_START, 'CLICK TO BEGIN', true, false);
  txt(ctx, 'or press ENTER — the room is listening', W / 2, TITLE_START.y + TITLE_START.h + 22, `11px ${FONTS.mono}`, PALETTE.muted, 'center');
  txt(ctx, 'A / D or ← / → flip the room  ·  click furniture, clues, locks & the satchel  ·  H hint  ·  R reset  ·  M mute  ·  Esc closes a panel', W / 2, 668, `11.5px ${FONTS.sans}`, PALETTE.parchment, 'center');
  const set = getSet(state.setIndex);
  txt(ctx, `An original escape room by ${AUTHOR}  ·  this visit: SET ${state.setIndex + 1}/6 — ${set.name}`, W / 2, 686, `bold 10px ${FONTS.mono}`, PALETTE.dim, 'center');
  ctx.restore();
}

export function drawWinScreen(ctx, state, time, hover) {
  if (state.phase !== 'won') return;
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  overlayFrame(ctx, 'rgba(10, 28, 34, 0.76)', 'rgba(2, 8, 10, 0.93)');
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `bold 68px ${FONTS.serif}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillText('YOU ESCAPED', W / 2 + 3, 152);
  ctx.fillStyle = goldGrad(ctx, 88, 160);
  ctx.fillText('YOU ESCAPED', W / 2, 149);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  ctx.restore();
  txt(ctx, 'The parlour turns one last time and lets you go.', W / 2, 186, `italic 17px ${FONTS.serif}`, PALETTE.parchment, 'center');

  const card = { x: 330, y: 208, w: 620, h: 96 };
  drawPanel(ctx, card);
  const stats = [['TIME', clockText(state)], ['FLIPS', String(state.flips)], ['CLUES', `${state.cluesFound.length}/36`], ['LOCKS', '3/3'], ['FEATS', `${state.feats.length}/${FEAT_COUNT}`]];
  stats.forEach(([name, value], i) => {
    const cx = card.x + 62 + i * 124;
    txt(ctx, value, cx, card.y + 50, `bold 26px ${FONTS.mono}`, PALETTE.goldBright, 'center');
    txt(ctx, name, cx, card.y + 72, `bold 10px ${FONTS.mono}`, PALETTE.muted, 'center');
    if (i > 0) {
      ctx.strokeStyle = 'rgba(201,154,78,0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(card.x + i * 124, card.y + 22);
      ctx.lineTo(card.x + i * 124, card.y + 74);
      ctx.stroke();
    }
  });
  const got = FEATS.filter((f) => state.feats.includes(f.id)).map((f) => f.name);
  drawParagraph(ctx, `FEATS UNLOCKED: ${got.join(' · ')}`, 300, 348, 680, 19, 7, PALETTE.goldBright, `bold 11px ${FONTS.mono}`);
  drawButton(ctx, WIN_BUTTONS.again, 'PLAY AGAIN', true, hover && hover.id === 'win:again');
  drawButton(ctx, WIN_BUTTONS.title, 'TITLE', false, hover && hover.id === 'win:title');
  ctx.restore();
}

export function drawHud(ctx, state, time, hover) {
  drawTopBar(ctx, state, time, hover);
  if (state.modal === 'dial') drawDialPanel(ctx, state, hover, time);
  else if (state.modal === 'keypad') drawKeypadPanel(ctx, state, hover, time);
  else drawJournal(ctx, state, time, hover);
  drawFeatsPanel(ctx, state, time);
  drawBottomBar(ctx, state, time, hover);
  drawBanners(ctx, state);
}
