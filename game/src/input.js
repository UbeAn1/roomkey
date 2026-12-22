// input.js — pointer/keyboard wiring, logical canvas coordinates, the key map, live hotspot
// collection (HUD, satchel, door fixtures, chandelier, clue faces, furniture, docked lock
// panels) and hit testing with hover labels.
import { BUTTONS, LOCK_LABELS, WIN_BUTTONS, W, H } from './config.js';
import { localToScreen, liveShellDeg } from './room.js';
import { layoutFurniture } from './furniture.js';
import { DOOR_FIXTURES } from './locks.js';
import { facesAt } from './clues.js';
import { inventorySlotRect, ITEMS } from './inventory.js';
import { dialPanelHotspots } from './dialLock.js';
import { keypadPanelHotspots } from './keypadLock.js';
import { hasItem } from './state.js';

export function attachInput(canvas, handlers) {
  const toLogical = (ev) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((ev.clientX - r.left) / Math.max(1, r.width)) * W, y: ((ev.clientY - r.top) / Math.max(1, r.height)) * H };
  };
  canvas.addEventListener('pointermove', (ev) => {
    const p = toLogical(ev);
    handlers.onMove?.(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (ev) => {
    if (ev.button !== undefined && ev.button !== 0) return;
    ev.preventDefault();
    const p = toLogical(ev);
    handlers.onMove?.(p.x, p.y);
    handlers.onClick?.(p.x, p.y);
  });
  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());
  window.addEventListener('keydown', (ev) => {
    if (['ArrowLeft', 'ArrowRight', ' ', 'Enter', 'Backspace', 'Escape'].includes(ev.key)) ev.preventDefault();
    handlers.onKey?.(ev.key, ev);
  });
}

export function mapKey(key) {
  const map = {
    a: 'rotL', A: 'rotL', ArrowLeft: 'rotL', d: 'rotR', D: 'rotR', ArrowRight: 'rotR',
    h: 'hint', H: 'hint', r: 'reset', R: 'reset', m: 'mute', M: 'mute', Escape: 'escape',
    Enter: 'confirm', ' ': 'confirm', Backspace: 'backspace',
  };
  if (map[key]) return { type: map[key] };
  return /^[0-9]$/.test(key) ? { type: 'digit', value: key } : null;
}

const rect = (id, r, label) => ({ id, kind: 'hud', x: r.x, y: r.y, w: r.w, h: r.h, label });
const circle = (id, c, label) => ({ id, kind: 'hud', cx: c.x, cy: c.y, r: c.r, label });

/** Collects every clickable hotspot for the current frame, lowest priority first. */
export function collectHotspots(state) {
  const list = [];
  if (state.phase === 'title') return [{ id: 'title:start', kind: 'title', x: 0, y: 0, w: W, h: H, label: '' }];
  if (state.phase === 'won') {
    list.push(rect('win:again', WIN_BUTTONS.again, 'PLAY AGAIN — a fresh turn of the same room'));
    list.push(rect('win:title', WIN_BUTTONS.title, 'BACK TO THE TITLE'));
    return list;
  }
  if (state.phase === 'escaping') return list;

  const liveDeg = liveShellDeg(state);
  const rotating = state.rotation.active && !state.rotation.frozen;
  const modal = state.modal;

  for (let i = 0; i < 6; i += 1) {
    const r = inventorySlotRect(i);
    const itemId = state.inventory[i];
    list.push({ id: `slot:${i}`, kind: 'slot', x: r.x, y: r.y, w: r.w, h: r.h, label: itemId ? `${ITEMS[itemId].name} — click to inspect` : 'Empty satchel slot' });
  }

  if (!rotating) {
    const layout = layoutFurniture(state);
    if (!modal) {
      for (const item of layout.items) {
        list.push({ id: `furn:${item.kind}`, kind: 'furniture', cx: item.x, cy: item.baseY - item.h / 2, w: item.w + 8, h: item.h + 8, label: `${item.name} — inspect`, inRoom: true });
      }
      for (const face of facesAt(state.orientation)) {
        const p = localToScreen(face.anchor.x, face.anchor.y, liveDeg);
        list.push({ id: `clue:${face.id}`, kind: 'clue', cx: p.x, cy: p.y, r: 32, label: `READ — ${face.title}`, inRoom: true });
      }
    }
    const ch = layout.chandelier;
    const canTake = state.orientation === 2 && !state.rotation.active && !state.flags.keyTaken;
    list.push({
      id: 'chandelier', kind: 'chandelier', cx: ch.x, cy: ch.y, r: 62,
      label: canTake ? 'CHANDELIER — TAKE THE BRASS KEY' : state.flags.keyTaken ? 'CHANDELIER — EMPTY' : 'CHANDELIER — out of reach',
      inRoom: true,
    });
    for (const id of ['dial', 'key', 'keypad']) {
      const f = DOOR_FIXTURES[id];
      const p = localToScreen(f.x, f.y, liveDeg);
      const open = !!state.locks[id].unlocked;
      const needKey = id === 'key' && !open && !hasItem(state, 'key');
      list.push({
        id: `lock:${id}`, kind: 'lock', cx: p.x, cy: p.y, r: f.r ? f.r + 8 : undefined, w: f.w ? f.w + 10 : undefined, h: f.h ? f.h + 10 : undefined,
        label: `${LOCK_LABELS[id]} LOCK — ${open ? 'OPEN' : needKey ? 'needs the brass key' : 'click'}`, inRoom: true,
      });
    }
  }

  if (!modal) {
    ['dial', 'key', 'keypad'].forEach((id, i) => {
      const open = !!state.locks[id].unlocked;
      const sub = open ? 'OPEN' : id === 'key' ? (hasItem(state, 'key') ? 'use the brass key' : 'needs the brass key') : 'click to inspect';
      list.push({ id: `chip:${id}`, kind: 'chip', x: 24 + i * 82, y: 166, w: 74, h: 50, label: `${LOCK_LABELS[id]} LOCK — ${sub}` });
    });
  } else {
    const spots = modal === 'dial' ? dialPanelHotspots() : keypadPanelHotspots();
    for (const spot of spots) {
      let label = 'Click';
      if (spot.id.endsWith(':close')) label = 'Close the panel (Esc)';
      else if (spot.id === 'dial:engage') label = 'ENGAGE — test the three symbols';
      else if (spot.id === 'key:OK') label = 'OK — test the three digits';
      else if (spot.id === 'key:CLR') label = 'CLR — clear the display';
      else if (spot.id.startsWith('dial:up:')) label = 'Turn this wheel up';
      else if (spot.id.startsWith('dial:down:')) label = 'Turn this wheel down';
      else if (spot.id.startsWith('dial:face:')) label = 'Click the wheel to turn it';
      else if (spot.id.startsWith('key:')) label = `Press ${spot.id.slice(4)}`;
      list.push({ ...spot, label });
    }
  }

  list.push(circle('btn:rotL', BUTTONS.rotL, 'Turn the room counter-clockwise (A / ←)'));
  list.push(circle('btn:rotR', BUTTONS.rotR, 'Turn the room clockwise (D / →)'));
  list.push(rect('btn:hint', BUTTONS.hint, 'Next hint (H) — affects only the NO HINTS feat'));
  list.push(rect('btn:reset', BUTTONS.reset, 'Restart the room (R)'));
  list.push(rect('btn:sound', BUTTONS.sound, 'Mute or unmute (M)'));
  return list;
}

/** Returns the topmost hotspot under (x, y) or null. */
export function hitTest(list, x, y) {
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const s = list[i];
    let inside;
    if (s.r !== undefined) {
      const dx = x - (s.cx ?? s.x + (s.w ?? 0) / 2);
      const dy = y - (s.cy ?? s.y + (s.h ?? 0) / 2);
      inside = dx * dx + dy * dy <= s.r * s.r;
    } else if (s.cx !== undefined) inside = Math.abs(x - s.cx) <= s.w / 2 && Math.abs(y - s.cy) <= s.h / 2;
    else inside = x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h;
    if (inside) return { ...s, cx: s.cx ?? s.x + s.w / 2, cy: s.cy ?? s.y + s.h / 2, pointerX: x, pointerY: y };
  }
  return null;
}
