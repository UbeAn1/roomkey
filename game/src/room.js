// room.js — room geometry and the rotation machine: local-to-screen mapping at any shell angle,
// the 18-step lift/sway/tilt profile, quarter-turn transitions and gravity helpers.
import { ROOM, ROTATION_STEPS, ROT_SECONDS } from './config.js';
import { easeInOut } from './paint.js';

export const normalizeDeg = (deg) => ((deg % 360) + 360) % 360;
export const radians = (deg) => (deg * Math.PI) / 180;

/** Live rotation of the shell in degrees (may sit at 45 mid-flip). */
export function liveShellDeg(state) {
  const r = state.rotation;
  if (r.active) return r.fromDeg + (r.toDeg - r.fromDeg) * easeInOut(r.t);
  return normalizeDeg(state.orientation * 90);
}

export function localToScreen(lx, ly, shellDeg) {
  const px = ROOM.x + lx;
  const py = ROOM.y + ly;
  const a = radians(shellDeg);
  const dx = px - ROOM.cx;
  const dy = py - ROOM.cy;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  return { x: ROOM.cx + dx * cos - dy * sin, y: ROOM.cy + dx * sin + dy * cos };
}

/** Samples the 18-step table for a flip progress 0..1. */
export function rotationProfile(t) {
  const clamped = Math.max(0, Math.min(1, t));
  const index = Math.min(ROTATION_STEPS.length - 1, Math.max(0, Math.round(clamped * (ROTATION_STEPS.length - 1))));
  const step = ROTATION_STEPS[index];
  return { index, step, lift: step[0], sway: step[1], tilt: step[2] };
}

/** Advances the live flip; returns true on the frame the room lands. */
export function updateRotation(state, dt) {
  const r = state.rotation;
  if (!r.active || r.frozen) return false;
  r.t += dt / ROT_SECONDS;
  if (r.t >= 1) {
    r.t = 1;
    r.active = false;
    const deg = normalizeDeg(state.orientation * 90);
    state.rotation = { active: false, frozen: false, fromOrient: state.orientation, toOrient: state.orientation, fromDeg: deg, toDeg: deg, t: 0 };
    return true;
  }
  return false;
}

/** Starts a quarter-turn (+1 clockwise, -1 counter-clockwise); false while turning. */
export function startRotation(state, dir) {
  if (state.phase !== 'playing' || state.rotation.active) return false;
  const fromOrient = state.orientation;
  const toOrient = (fromOrient + dir + 4) % 4;
  const fromDeg = fromOrient * 90;
  state.rotation = { active: true, frozen: false, fromOrient, toOrient, fromDeg, toDeg: fromDeg + dir * 90, t: 0 };
  state.orientation = toOrient;
  state.flips += 1;
  state.idle = 0;
  return true;
}

export function placeRoomAt(state, orientation) {
  state.orientation = ((orientation % 4) + 4) % 4;
  const deg = state.orientation * 90;
  state.rotation = { active: false, frozen: false, fromOrient: state.orientation, toOrient: state.orientation, fromDeg: deg, toDeg: deg, t: 0 };
}

/** Freezes a flip at progress t between two orientations (the staged cover frame). */
export function freezeFlip(state, fromOrient, toOrient, dir, t) {
  state.orientation = toOrient;
  state.rotation = { active: true, frozen: true, fromOrient, toOrient, fromDeg: fromOrient * 90, toDeg: fromOrient * 90 + dir * 90, t };
}


