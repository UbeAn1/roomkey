// clues.js — the 12 clue faces (3 per orientation) and their 36 clues: 13 true clues for the
// locks, 13 ambient notes and 10 decoys. A face reads only while the room rests at its orientation.
const C = (id, kind, note) => ({ id, kind, note });

export const CLUE_FACES = [
  { id: 'F0', orientation: 0, title: 'THE RUG', anchor: { x: 250, y: 470 }, clues: [
    C('F0a', 'true', 'The rug is worn in a ring around the door — the floor has not always been the floor.'),
    C('F0b', 'ambient', 'Crimson wool, brass thread; it smells of cold ash and cedar.'),
    C('F0c', 'decoy', 'A stitched monogram reads "R.K." — the keeper, perhaps. It opens nothing.'),
  ] },
  { id: 'F1', orientation: 0, title: 'THE DOOR', anchor: { x: 250, y: 394 }, clues: [
    C('F1a', 'true', 'Three locks hold the door: a DIAL, a KEY and a KEYPAD. All three must yield.'),
    C('F1b', 'ambient', 'Old oak; the brass is warm as if just released.'),
    C('F1c', 'decoy', 'Scratched into the paint: "Do not turn your back on the ceiling." Not a code.'),
  ] },
  { id: 'F2', orientation: 0, title: 'THE WALLPAPER', anchor: { x: 340, y: 130 }, clues: [
    C('F2a', 'true', 'One damask bloom over the window is printed in reverse — the room was papered to be turned.'),
    C('F2b', 'ambient', 'Deep teal paper, flocked in tarnished silver. Gaslight makes it breathe.'),
    C('F2c', 'ambient', 'A stain near the sconce looks like a map that leads nowhere.'),
  ] },
  { id: 'F3', orientation: 1, title: 'THE WINDOW', anchor: { x: 76, y: 190 }, clues: [
    C('F3a', 'true', 'Moonlight falls across the room; shadows lean away from the window\'s cold light.'),
    C('F3b', 'ambient', 'Rain dries on the panes in silver threads. A crescent moon sits in the glass.'),
    C('F3c', 'decoy', 'Tiny initials in the corner of the pane: "E.V.B." A tenant, not a clue.'),
  ] },
  { id: 'F4', orientation: 1, title: 'THE WAINSCOT', anchor: { x: 400, y: 408 }, clues: [
    C('F4a', 'true', 'A hidden hinge in the wainscot is painted over. The room was meant to turn.'),
    C('F4b', 'ambient', 'Dark walnut panels, brass rails polished by sleeves and shoulders.'),
    C('F4c', 'ambient', 'One panel is a different wood. Or the lamplight says so.'),
  ] },
  { id: 'F5', orientation: 1, title: 'THE CORNICE', anchor: { x: 104, y: 34 }, clues: [
    C('F5a', 'ambient', 'Copper laurel and acorns run along the cornice; one acorn is a latch.'),
    C('F5b', 'decoy', 'The acorn latch opens nothing you can reach.'),
    C('F5c', 'true', 'Pressed tin and plaster: here the ceiling is only another wall waiting to be a floor.'),
  ] },
  { id: 'F6', orientation: 2, title: 'THE CEILING PLAQUE', anchor: { x: 275, y: 33 }, clues: [
    C('F6a', 'true', 'The ceiling plaque shows three symbols: CRESCENT · BELL · EYE. Set them on the door\'s DIAL.'),
    C('F6b', 'true', 'The plaque was painted to be read with your feet on it: make the ceiling floor.'),
    C('F6c', 'decoy', 'An engraver\'s mark under the plaque: "FECIT 1887." Not a code.'),
  ] },
  { id: 'F7', orientation: 2, title: 'THE CHANDELIER', anchor: { x: 130, y: 34 }, clues: [
    C('F7a', 'true', 'Something brass glints among the chandelier\'s crystals. Reach it when it comes down to the floor.'),
    C('F7b', 'ambient', 'A hundred glass drops, and one shaped like a keyhole.'),
    C('F7c', 'decoy', 'The dust on its arms is undisturbed — except one fingerprint. It tells nothing.'),
  ] },
  { id: 'F8', orientation: 2, title: 'THE CEILING ROSETTE', anchor: { x: 64, y: 34 }, clues: [
    C('F8a', 'ambient', 'The rosette turns the same way the room does. Up or down, gravity always wins.'),
    C('F8b', 'ambient', 'A plaster rose, darkened by a century of gaslight.'),
    C('F8c', 'decoy', 'Count the petals: twelve. Or thirteen, if the crack is one.'),
  ] },
  { id: 'F9', orientation: 3, title: 'THE WALL OF SHADOWS', anchor: { x: 372, y: 250 }, clues: [
    C('F9a', 'true', 'Lamp, armchair and desk cast three digits on the wall: 4 · 7 · 1. Enter them on the KEYPAD.'),
    C('F9b', 'true', 'The shadows only line up when the room rests on its left side — 270°.'),
    C('F9c', 'decoy', 'A fourth shadow looks like a 0 — the pendulum\'s, not the code\'s.'),
  ] },
  { id: 'F10', orientation: 3, title: 'THE MIRROR', anchor: { x: 426, y: 178 }, clues: [
    C('F10a', 'true', 'In the mirror the room looks upright again. The keypad wants what the shadows say.'),
    C('F10b', 'ambient', 'An arched mirror, foxed at the edges. It reflects nothing while the room turns.'),
    C('F10c', 'decoy', 'Someone wrote "HELLO" in the dust, backwards. Only a joke.'),
  ] },
  { id: 'F11', orientation: 3, title: 'THE FLOOR PLANKS', anchor: { x: 450, y: 466 }, clues: [
    C('F11a', 'true', 'The floorboards are numbered from the door outward. The room has four floors.'),
    C('F11b', 'ambient', 'Oak boards, waxed by decades of careful feet.'),
    C('F11c', 'decoy', 'Under one board: a pressed flower and a shopping list. No key.'),
  ] },
];

export const ALL_CLUES = CLUE_FACES.flatMap((face) => face.clues.map((clue) => ({ ...clue, face: face.id, orientation: face.orientation })));
export const CLUE_BY_ID = Object.fromEntries(ALL_CLUES.map((clue) => [clue.id, clue]));
export const FACE_BY_ID = Object.fromEntries(CLUE_FACES.map((face) => [face.id, face]));
export const CLUE_KIND_LABEL = { true: 'TRUE', ambient: 'AMBIENT', decoy: 'DECOY' };
export const CLUE_KIND_COLOR = { true: '#ffd98a', ambient: '#8fc7bd', decoy: '#b98b8b' };

export const facesAt = (orientation) => CLUE_FACES.filter((face) => face.orientation === orientation);

/** Logs every clue of a face on state; returns the newly logged entries. */
export function revealFace(state, faceId) {
  const face = FACE_BY_ID[faceId];
  if (!face) return [];
  const added = [];
  if (!state.clueFacesRead.includes(faceId)) state.clueFacesRead.push(faceId);
  for (const clue of face.clues) {
    if (!state.cluesFound.includes(clue.id)) {
      state.cluesFound.push(clue.id);
      added.push(clue);
    }
  }
  return added;
}
