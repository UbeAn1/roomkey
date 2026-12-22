// shots.js — the deterministic scenes behind ?shot=cover|room|rotated|keypad. Each resets
// the real game state and lays out a genuine play position (orientation, locks, satchel,
// clues, docked panel, mid-flip frame), so screenshots are real renders of the game's rules.
import { refreshFeats } from './hints.js';
import { revealFace } from './clues.js';
import { freezeFlip, placeRoomAt } from './room.js';
import { resetState } from './state.js';

const inspectAll = (state, kinds) => kinds.forEach((k) => { state.flags.inspected[k] = true; });
const revealAll = (state, faces) => faces.forEach((id) => revealFace(state, id));

function finishShot(state, time) {
  state.phase = 'playing';
  state.shotTime = time;
  state.toast = null;
  state.escapeT = 0;
  state.finalTime = 0;
  state.rotation.frozen = state.rotation.active;
  state.flags.muted = false;
  state.flags.visited[state.orientation] = true;
  refreshFeats(state);
  return state;
}

export function stageShot(name, state, seed = 1) {
  resetState(state, seed);
  if (name === 'cover') {
    Object.assign(state, { flips: 7, elapsed: 74, idle: 21, modal: null });
    placeRoomAt(state, 1);
    freezeFlip(state, 0, 1, 1, 0.5);
    state.locks.dial.unlocked = true;
    state.locks.key.unlocked = true;
    Object.assign(state.flags, {
      noteTaken: true, keyTaken: true, keyUsed: true, plaqueRead: true, shadowsSeen: true,
      chandelierHigh: true, dialPanelOpened: true, keypadPanelOpened: true,
      visited: [true, true, true, true], fullCircle: true,
    });
    inspectAll(state, ['armchair', 'floorLamp', 'desk', 'bookcase', 'sideTable']);
    state.inventory = ['note', 'key'];
    state.selected = null;
    revealAll(state, ['F0', 'F1', 'F6', 'F7', 'F9', 'F10']);
    state.observation = 'Mid-flip at 45°: gravity pulls straight down while room, furniture and chandelier swing through the air. DIAL and KEY are open; the KEYPAD waits.';
    state.banner = null;
    state.shotCaption = 'ONE ROOM · THREE LOCKS: DIAL → KEY → KEYPAD · SHADOW CLUE · INVENTORY · 864 ROOM STATES';
    state.shot = 'cover';
    return finishShot(state, 2.1);
  }
  if (name === 'rotated') {
    Object.assign(state, { flips: 3, elapsed: 128, idle: 18, modal: 'dial' });
    placeRoomAt(state, 2);
    state.dial.symbols = [0, 1, 2];
    Object.assign(state.flags, {
      plaqueRead: true, keyTaken: true, dialPanelOpened: true, chandelierHigh: true, visited: [true, true, true, false],
    });
    inspectAll(state, ['armchair', 'floorLamp', 'desk', 'grandfatherClock']);
    state.inventory = ['key'];
    revealAll(state, ['F6', 'F7', 'F0']);
    state.observation = 'The ceiling is now the floor: the plaque reads CRESCENT · BELL · EYE, and the chandelier rests in reach. Its key is in the satchel — set the dial to match.';
    state.banner = { text: '180° · CEILING BECOMES FLOOR · PLAQUE READS: CRESCENT · BELL · EYE', until: 1e9 };
    state.shotCaption = '180° · THE CEILING BECOMES THE FLOOR · READ THE PLAQUE · TAKE THE KEY';
    state.shot = 'rotated';
    return finishShot(state, 2.4);
  }
  if (name === 'keypad') {
    Object.assign(state, { flips: 6, elapsed: 168, idle: 27, modal: 'keypad' });
    placeRoomAt(state, 3);
    state.locks.dial.unlocked = true;
    state.locks.key.unlocked = true;
    state.keypad.entry = '471';
    Object.assign(state.flags, {
      noteTaken: true, keyTaken: true, keyUsed: true, plaqueRead: true, shadowsSeen: true,
      dialPanelOpened: true, keypadPanelOpened: true, visited: [true, true, true, true],
    });
    inspectAll(state, ['armchair', 'floorLamp', 'desk', 'globe', 'grandfatherClock']);
    state.inventory = ['note', 'key'];
    revealAll(state, ['F0', 'F6', 'F7', 'F9']);
    state.observation = 'Lamp, armchair and desk cast three digits on the wall: 4 · 7 · 1. The keypad is open on the door with 471 entered — press OK.';
    state.banner = { text: '270° · SHADOWS ALIGNED — THE WALL READS: 4 · 7 · 1', until: 1e9 };
    state.shotCaption = '270° · SHADOWS SPELL 4 · 7 · 1 · KEYPAD ENTRY · THREE LOCKS';
    state.shot = 'keypad';
    return finishShot(state, 2.7);
  }
  // default: 'room' — the settled 0° parlour
  Object.assign(state, { flips: 2, elapsed: 87, idle: 12, modal: null });
  placeRoomAt(state, 0);
  state.locks.dial.unlocked = true;
  Object.assign(state.flags, {
    noteTaken: true, plaqueRead: true, dialPanelOpened: true, chandelierHigh: true, visited: [true, true, false, false],
  });
  inspectAll(state, ['armchair', 'floorLamp', 'desk']);
  state.inventory = ['note'];
  revealAll(state, ['F0', 'F1', 'F6']);
  state.observation = 'The dial lock is open and its hidden compartment gave a FOLDED NOTE: "A key sleeps in the chandelier. Make the ceiling the floor." Two locks remain.';
  state.banner = null;
  state.shotCaption = '0° FLOOR · ONE ROOM IN A SINGLE FRAME · THREE LOCKS · CLUE IN PLAIN SIGHT';
  state.shot = 'room';
  return finishShot(state, 1.6);
}
