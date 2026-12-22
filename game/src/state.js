// state.js — the whole playthrough state (phase, orientation, locks, satchel, clue log, feats, timers)
// and its clean reset for a new room.
import { DIAL_START, FURNITURE_SET_COUNT, ROOM_STATE_COUNT } from './config.js';
import { formatClock } from './paint.js';

export function setIndexOfSeed(seed) {
  const n = Number.isFinite(seed) ? Math.floor(seed) : 1;
  return ((n - 1) % FURNITURE_SET_COUNT + FURNITURE_SET_COUNT) % FURNITURE_SET_COUNT;
}

export function createState(seed = 1) {
  const state = {};
  resetState(state, seed);
  return state;
}

export function resetState(state, seed = 1) {
  state.seed = Math.floor(seed) || 1;
  state.setIndex = setIndexOfSeed(state.seed);
  state.phase = 'title'; // title | playing | escaping | won
  state.orientation = 0;
  state.rotation = { active: false, frozen: false, fromOrient: 0, toOrient: 0, fromDeg: 0, toDeg: 0, t: 0 };
  state.locks = {
    dial: { unlocked: false },
    key: { unlocked: false, turnedAt: -1 },
    keypad: { unlocked: false },
  };
  state.dial = { symbols: DIAL_START.slice(), shake: 0, glow: 0 };
  state.keypad = { entry: '', flash: 0, wrong: 0, glow: 0 };
  state.modal = null;
  state.inventory = [];
  state.selected = null;
  state.flags = {
    keyTaken: false, noteTaken: false, plaqueRead: false, shadowsSeen: false, chandelierHigh: false,
    dialPanelOpened: false, keypadPanelOpened: false, keyUsed: false, muted: false, mutedOnce: false,
    fullCircle: false, visited: [true, false, false, false], inspected: {},
  };
  state.cluesFound = [];
  state.clueFacesRead = [];
  state.feats = [];
  state.flips = 0;
  state.elapsed = 0;
  state.idle = 0;
  state.hintsUsed = 0;
  state.hintLevel = 0;
  state.hintText = '';
  state.observation = 'Click anything in the room. Flip the room with A / D, the arrow keys, or the ↺ ↻ dials.';
  state.banner = null;
  state.toast = null;
  state.escapeT = 0;
  state.finalTime = 0;
  state.shot = null;
  state.shotCaption = null;
  state.shotTime = 0;
  return state;
}

export function totalLocksOpen(state) {
  return (state.locks.dial.unlocked ? 1 : 0) + (state.locks.key.unlocked ? 1 : 0) + (state.locks.keypad.unlocked ? 1 : 0);
}

/** 1..864 across 4 orientations x 3 lock stages x 12 clue faces x 6 furniture sets. */
export function roomStateId(state) {
  const lockStage = Math.min(2, totalLocksOpen(state));
  const faceStage = state.clueFacesRead.length % 12;
  return ((((state.setIndex * 4 + state.orientation) * 3 + lockStage) * 12 + faceStage) % ROOM_STATE_COUNT) + 1;
}

export function hasItem(state, itemId) { return state.inventory.includes(itemId); }
export function addItem(state, itemId) {
  if (state.inventory.includes(itemId) || state.inventory.length >= 6) return false;
  state.inventory.push(itemId);
  return true;
}
export function setObservation(state, text) { state.observation = text; }
export function setToast(state, text, kind = 'info') { state.toast = { text, kind, age: 0 }; }
export function setBanner(state, text, until) { state.banner = text ? { text, until } : null; }
export function escapeOrWon(state) { return state.phase === 'escaping' || state.phase === 'won'; }
export function clockText(state) { return formatClock(escapeOrWon(state) ? state.finalTime : state.elapsed); }
