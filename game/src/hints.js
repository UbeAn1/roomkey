// hints.js — the idle timer, the five progressive hints (H or 50 seconds stalled) and the 24 feats.
import { HINT_IDLE_SECONDS } from './config.js';
import { escapeOrWon, totalLocksOpen } from './state.js';

export const HINTS = [
  'The room turns on its axis. Use A / D, the arrow keys, or the brass ↺ ↻ dials to flip it a quarter turn. Every wall gets its turn as the floor.',
  'At 180° the ceiling becomes the floor. Click the brass PLAQUE once it is under your feet: three symbols give the DIAL order on the door.',
  'With the ceiling as floor, the CHANDELIER rests within reach at the foot of the room. Click it for the BRASS KEY, then click the KEYHOLE on the door.',
  'At 270° the floor lamp, armchair and desk line up. Their SHADOWS on the wall spell three digits — type them on the door\'s KEYPAD.',
  'The dial order is CRESCENT · BELL · EYE — set the three wheels and press ENGAGE. The keypad code is 4 · 7 · 1, then press OK.',
];

export const FEATS = [
  ['first_flip', 'FIRST FLIP', 'Turn the room once.'],
  ['all_sides', 'ALL FOUR SIDES', 'Rest on all four orientations.'],
  ['four_turns', 'FOUR TURNS', 'Flip the room four times.'],
  ['eight_turns', 'GRAND TOUR', 'Flip the room eight times.'],
  ['ceiling_read', 'CEILING READER', 'Read the ceiling plaque at 180°.'],
  ['shadows', 'SHADOW GAZER', 'Align the shadows at 270°.'],
  ['dial_open', 'DIAL TINKERER', 'Open the dial lock panel.'],
  ['dial_solved', 'DIAL SOLVED', 'Open the hidden compartment.'],
  ['note_taken', 'NOTE KEEPER', 'Take the folded note.'],
  ['key_out', 'KEY OUT', 'Take the key from the chandelier.'],
  ['key_turned', 'KEY TURNED', 'Unlock the deadbolt with the key.'],
  ['keypad_open', 'PAD TINKERER', 'Open the keypad lock panel.'],
  ['keypad_solved', 'PAD SOLVED', 'Enter the three shadow digits.'],
  ['all_locks', 'THREE LOCKS', 'Unlock dial, key and keypad.'],
  ['escaped', 'ESCAPED', 'Open the door and leave.'],
  ['no_hints', 'NO HINTS', 'Escape without asking for a hint.'],
  ['under_3min', 'UNDER 3:00', 'Escape in under three minutes.'],
  ['under_90s', 'UNDER 90s', 'Escape in under ninety seconds.'],
  ['clues_6', 'CLUE HOUND', 'Log six clues.'],
  ['clues_10', 'CLUE SCHOLAR', 'Log ten clues.'],
  ['curious_5', 'CURIO COLLECTOR', 'Inspect five furniture pieces.'],
  ['chandelier_high', 'OUT OF REACH', 'Try the chandelier while it hangs.'],
  ['mute', 'HUSH', 'Mute the room sound.'],
  ['full_circle', 'FULL CIRCLE', 'Return to 0° after seeing every side.'],
].map(([id, name, desc]) => ({ id, name, desc }));

const CONDITIONS = {
  first_flip: (s) => s.flips >= 1,
  all_sides: (s) => s.flags.visited.every(Boolean),
  four_turns: (s) => s.flips >= 4,
  eight_turns: (s) => s.flips >= 8,
  ceiling_read: (s) => !!s.flags.plaqueRead,
  shadows: (s) => !!s.flags.shadowsSeen,
  dial_open: (s) => !!s.flags.dialPanelOpened,
  dial_solved: (s) => !!s.locks.dial.unlocked,
  note_taken: (s) => !!s.flags.noteTaken,
  key_out: (s) => !!s.flags.keyTaken,
  key_turned: (s) => !!s.locks.key.unlocked,
  keypad_open: (s) => !!s.flags.keypadPanelOpened,
  keypad_solved: (s) => !!s.locks.keypad.unlocked,
  all_locks: (s) => totalLocksOpen(s) === 3,
  escaped: (s) => escapeOrWon(s),
  no_hints: (s) => escapeOrWon(s) && s.hintsUsed === 0,
  under_3min: (s) => escapeOrWon(s) && s.finalTime <= 180,
  under_90s: (s) => escapeOrWon(s) && s.finalTime <= 90,
  clues_6: (s) => s.cluesFound.length >= 6,
  clues_10: (s) => s.cluesFound.length >= 10,
  curious_5: (s) => Object.keys(s.flags.inspected).length >= 5,
  chandelier_high: (s) => !!s.flags.chandelierHigh,
  mute: (s) => !!s.flags.mutedOnce,
  full_circle: (s) => !!s.flags.fullCircle,
};

/** Unlocks every feat whose condition holds; returns the newly unlocked feat records. */
export function refreshFeats(state) {
  const newly = [];
  if (state.phase === 'title') return newly;
  for (const feat of FEATS) {
    if (!state.feats.includes(feat.id) && CONDITIONS[feat.id](state)) {
      state.feats.push(feat.id);
      newly.push(feat);
    }
  }
  return newly;
}

/** Reveals the next hint (manual or after stalling); returns { level, text, fresh }. */
export function requestHint(state, auto = false) {
  const fresh = state.hintLevel < HINTS.length;
  if (fresh) state.hintLevel += 1;
  const text = HINTS[Math.max(0, Math.min(HINTS.length - 1, state.hintLevel - 1))];
  if (!auto && fresh) state.hintsUsed += 1;
  if (!auto) state.idle = 0;
  state.hintText = text;
  return { level: state.hintLevel, text, fresh };
}

/** Advances the stuck timer; returns a hint result once the room has stalled long enough. */
export function updateHints(state, dt) {
  if (state.phase !== 'playing') return null;
  state.idle += dt;
  if (state.idle >= HINT_IDLE_SECONDS && state.hintLevel < HINTS.length) {
    state.idle = 0;
    return requestHint(state, true);
  }
  return null;
}
