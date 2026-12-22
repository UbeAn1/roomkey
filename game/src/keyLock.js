// keyLock.js — the KEY lock: clicking the door's keyhole with the brass key from
// the chandelier in the satchel draws the deadbolt and points to the shadow code.

import { hasItem, setObservation } from './state.js';

export function useKeyOnLock(state) {
  if (state.locks.key.unlocked) {
    return { ok: true, already: true, message: 'The deadbolt is already drawn back.' };
  }
  if (!hasItem(state, 'key')) {
    setObservation(state, 'A brass keyhole in a worn escutcheon. It wants a key — something small, brass, out of reach.');
    return { ok: false, kind: 'nokey', message: 'A brass keyhole. It wants a key.' };
  }
  state.locks.key.unlocked = true;
  state.flags.keyUsed = true;
  const message = 'The brass key turns with a heavy clunk. Deadbolt open. A plate behind it reads: "When the room lies on its side, the shadows spell three digits."';
  setObservation(state, message);
  return { ok: true, solved: true, message };
}
