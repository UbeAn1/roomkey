// main.js — boot, fixed-step update loop and every player action: turning the room, reading
// clue faces, taking the chandelier key, working the three locks, hints, satchel, title/win
// screens, and the ?shot= staging branch used for real-render screenshots.
import { ORIENT_FLAVOR, STEP, TITLE } from './config.js';
import { addItem, clockText, createState, resetState, setBanner, setObservation, setToast } from './state.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { attachInput, collectHotspots, hitTest, mapKey } from './input.js';
import { startRotation, updateRotation } from './room.js';
import { FURNITURE_FLAVOR, getSet } from './furniture.js';
import { FACE_BY_ID, revealFace } from './clues.js';
import { currentDialNames, dialCycle, dialEngage } from './dialLock.js';
import { pressKeypad } from './keypadLock.js';
import { useKeyOnLock } from './keyLock.js';
import { allLocksOpen, closeLockPanel, openLockPanel } from './locks.js';
import { refreshFeats, requestHint, updateHints } from './hints.js';
import { stageShot } from './shots.js';
import { ITEMS, itemDescription } from './inventory.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) && seedParam > 0 ? seedParam : 1 + Math.floor(Math.random() * 6);
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const audio = createAudio();
const state = createState(seed);
const announce = (message) => { if (status) status.textContent = message; };

function fitCanvas() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  const w = Math.max(320, Math.floor(1280 * scale));
  const h = Math.max(180, Math.floor(720 * scale));
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - w) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - h) / 2)}px`;
}

if (shot) {
  document.title = `${TITLE} — ${shot}`;
  stageShot(shot, state, seed);
  let painted = 0;
  const paint = () => {
    renderer.draw(state, state.shotTime || 1.6, null);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
  window.__rk = { state, shot };
} else {
  runGame();
}

function runGame() {
  let timeSec = 0;
  let last = performance.now();
  let accumulator = 0;
  const pointer = { x: -1, y: -1 };
  let hover = null;
  fitCanvas();
  window.addEventListener('resize', fitCanvas);
  document.title = TITLE;

  const nextSeedFor = () => (state.seed % 6) + 1;

  function grantFeats(newly) {
    for (const feat of newly) {
      setToast(state, `FEAT UNLOCKED — ${feat.name}`, 'feat');
      audio.feat();
      announce(`Feat unlocked: ${feat.name}. ${feat.desc}`);
    }
  }

  function startRun(newSeed) {
    resetState(state, newSeed);
    state.phase = 'playing';
    audio.unlock();
    const set = getSet(state.setIndex);
    setObservation(state, `The parlour settles (${set.name} — ${set.tagline}). Turn the room with A / D or the ↺ ↻ dials.`);
    setBanner(state, '0° · THE ROOM RESTS ON ITS FLOOR', 4);
    hover = null;
    refreshFeats(state);
    announce(`Playing THE ROOM IS THE KEY. Set ${state.setIndex + 1} of 6: ${set.name}.`);
  }

  function tryRotate(dir) {
    if (state.phase !== 'playing') return;
    if (startRotation(state, dir)) {
      audio.unlock();
      audio.rotateStart();
      announce(dir > 0 ? 'Turning the room clockwise.' : 'Turning the room counter-clockwise.');
    }
  }

  function onLanded() {
    const o = state.orientation;
    state.flags.visited[o] = true;
    if (o === 0 && state.flags.visited.every(Boolean)) state.flags.fullCircle = true;
    state.idle = 0;
    audio.rotateLand();
    setObservation(state, ORIENT_FLAVOR[o]);
    if (o === 2) {
      setBanner(state, '180° · CEILING BECOMES FLOOR · READ THE PLAQUE & LOWER THE CHANDELIER', 5);
    } else if (o === 3) {
      setBanner(state, '270° · SHADOWS ALIGN · 4 · 7 · 1', 5);
      if (!state.flags.shadowsSeen) {
        state.flags.shadowsSeen = true;
        revealFace(state, 'F9');
        audio.chime();
        setObservation(state, 'The lamp, armchair and desk shadows line up on the wall: 4 · 7 · 1. Enter them on the door\'s KEYPAD.');
        announce('The shadows line up: 4, 7, 1.');
      }
    } else if (o === 1) setBanner(state, '90° · THE ROOM RESTS ON ITS RIGHT WALL', 3);
    else setBanner(state, '0° · THE ROOM RESTS ON ITS FLOOR', 3);
    grantFeats(refreshFeats(state));
  }

  function beginEscape() {
    if (state.phase !== 'playing' || !allLocksOpen(state)) return false;
    state.phase = 'escaping';
    state.escapeT = 0;
    state.finalTime = state.elapsed;
    state.modal = null;
    state.banner = null;
    state.toast = null;
    setObservation(state, 'All three locks yield. The door swings open onto silver moonlight.');
    audio.lockOpen();
    audio.doorOpen();
    grantFeats(refreshFeats(state));
    announce('All three locks are open. The door opens.');
    return true;
  }

  function finishWin() {
    state.phase = 'won';
    state.escapeT = 2.0;
    grantFeats(refreshFeats(state));
    audio.win();
    hover = null;
    announce(`You escaped in ${clockText(state)} with ${state.flips} flips, ${state.cluesFound.length} clues and ${state.feats.length} feats.`);
  }

  function revealFaceAction(faceId) {
    const face = FACE_BY_ID[faceId];
    if (!face) return;
    if (state.orientation !== face.orientation || state.rotation.active) {
      audio.denied();
      setObservation(state, `The ${face.title.toLowerCase()} is not upright from here. Turn the room until it faces you.`);
      return;
    }
    const added = revealFace(state, faceId);
    audio.pickup();
    if (faceId === 'F6') {
      state.flags.plaqueRead = true;
      setObservation(state, 'The ceiling plaque reads: CRESCENT · BELL · EYE. Set them on the door\'s DIAL.');
      setBanner(state, 'CEILING READ · DIAL ORDER: CRESCENT · BELL · EYE', 5);
      audio.chime();
    } else if (faceId === 'F9') {
      state.flags.shadowsSeen = true;
      setObservation(state, 'The wall of shadows reads: 4 · 7 · 1. Enter the digits on the door\'s KEYPAD.');
    } else if (faceId === 'F7') {
      setObservation(state, 'Something small and brass glints among the chandelier crystals. Click the chandelier when it rests in reach.');
    } else if (added.length > 0) setObservation(state, `${face.title}: ${added[0].note}`);
    else setObservation(state, `${face.title} is already logged.`);
    grantFeats(refreshFeats(state));
  }

  function clickChandelier() {
    if (state.rotation.active) return;
    if (state.orientation !== 2) {
      state.flags.chandelierHigh = true;
      audio.denied();
      setObservation(state, 'The chandelier is out of reach. Turn the room until its ceiling becomes the floor.');
      grantFeats(refreshFeats(state));
      return;
    }
    if (state.flags.keyTaken) {
      audio.denied();
      setObservation(state, 'The chandelier is empty now; only glass and dust remain.');
      return;
    }
    state.flags.keyTaken = true;
    addItem(state, 'key');
    audio.chime();
    audio.pickup();
    setToast(state, 'ITEM ACQUIRED — BRASS KEY', 'item');
    setObservation(state, 'You pluck a small brass key from the crystals: BRASS KEY added to your satchel. Use it on the door\'s keyhole.');
    grantFeats(refreshFeats(state));
  }

  function clickFixture(id) {
    if (id === 'key') {
      const res = useKeyOnLock(state);
      if (res.ok && res.solved) {
        audio.keyTurn();
        audio.lockOpen();
        setToast(state, 'KEY LOCK OPEN — DEADBOLT DRAWN BACK', 'item');
      } else if (res.already) audio.uiClick();
      else audio.denied();
      setObservation(state, res.message);
      grantFeats(refreshFeats(state));
      beginEscape();
      return;
    }
    const res = openLockPanel(state, id);
    audio.uiClick();
    setObservation(state, res.message);
    if (res.ok) grantFeats(refreshFeats(state));
  }

  function handleDialHit(id) {
    if (id === 'dial:close') {
      closeLockPanel(state);
      audio.uiClick();
      setObservation(state, 'You step back from the dial lock.');
      return;
    }
    if (id === 'dial:engage') {
      const res = dialEngage(state);
      if (res.ok && res.solved) {
        audio.lockOpen();
        setToast(state, 'DIAL OPEN — FOLDED NOTE IN SATCHEL', 'item');
        setObservation(state, res.message);
        grantFeats(refreshFeats(state));
        beginEscape();
      } else if (res.already) {
        audio.uiClick();
        setObservation(state, res.message);
      } else {
        audio.dialResist();
        setObservation(state, res.message);
        announce('The dials resist.');
      }
      return;
    }
    const [, action, idx] = id.split(':');
    const index = Number.parseInt(idx, 10);
    if (!Number.isInteger(index)) return;
    if (action === 'down') dialCycle(state, index, -1);
    else dialCycle(state, index, 1);
    audio.dialClick();
    setObservation(state, `The dial clicks: ${currentDialNames(state).join(' · ')}.`);
  }

  function handleKeypadKey(key) {
    const res = pressKeypad(state, key);
    if (res.solved) {
      audio.lockOpen();
      setToast(state, 'KEYPAD OPEN — 471', 'item');
      setObservation(state, res.message);
      grantFeats(refreshFeats(state));
      beginEscape();
      return;
    }
    if (res.wrong) {
      audio.keypadBeep(true);
      setObservation(state, res.message);
      announce('The keypad buzzes.');
    } else if (res.kind === 'clear') {
      audio.keypadBeep(false);
      setObservation(state, 'The keypad display clears.');
    } else if (res.digit) {
      audio.keypadBeep(false);
      const entry = state.keypad.entry;
      setObservation(state, entry.length === 3 ? `Three digits entered (${entry}). Press OK.` : `Keypad display: ${entry.padEnd(3, '_')} — type three digits, then OK.`);
    }
  }

  function inspectFurniture(kind) {
    state.flags.inspected[kind] = true;
    audio.uiClick();
    setObservation(state, FURNITURE_FLAVOR[kind] || 'A piece of the room.');
    grantFeats(refreshFeats(state));
  }

  function manualHint() {
    if (state.phase !== 'playing') return;
    state.idle = 0;
    const res = requestHint(state, false);
    audio.hint();
    setObservation(state, `HINT ${res.level}/5 — ${res.text}`);
    announce(`Hint ${res.level} of 5. ${res.text}`);
    grantFeats(refreshFeats(state));
  }

  function toggleMute() {
    const muted = audio.toggleMute();
    state.flags.muted = muted;
    if (muted) state.flags.mutedOnce = true;
    audio.uiClick();
    setObservation(state, muted ? 'The room falls silent.' : 'The room\'s hum returns.');
    grantFeats(refreshFeats(state));
  }

  function clickInventorySlot(index) {
    const itemId = state.inventory[index];
    if (!itemId) {
      setObservation(state, 'An empty satchel slot. The room has not given up all its secrets yet.');
      return;
    }
    state.selected = state.selected === itemId ? null : itemId;
    audio.uiClick();
    setObservation(state, `${ITEMS[itemId].name}: ${itemDescription(itemId)}`);
  }

  function goTitle() {
    resetState(state, state.seed);
    state.phase = 'title';
    hover = null;
    announce('THE ROOM IS THE KEY. Click or press Enter to begin.');
  }

  function dispatchHit(hit) {
    const id = hit.id;
    if (id === 'title:start') return startRun(state.seed);
    if (state.phase === 'won') {
      if (id === 'win:again') {
        audio.uiClick();
        startRun(nextSeedFor());
      } else if (id === 'win:title') {
        audio.uiClick();
        goTitle();
      }
      return;
    }
    if (state.phase !== 'playing') return;
    if (id === 'btn:rotL') return tryRotate(-1);
    if (id === 'btn:rotR') return tryRotate(1);
    if (id === 'btn:hint') return manualHint();
    if (id === 'btn:reset') {
      audio.uiClick();
      return startRun(state.seed);
    }
    if (id === 'btn:sound') return toggleMute();
    if (id.startsWith('slot:')) return clickInventorySlot(Number.parseInt(id.slice(5), 10));
    if (id.startsWith('lock:')) return clickFixture(id.slice(5));
    if (id.startsWith('chip:')) return clickFixture(id.slice(5));
    if (id.startsWith('clue:')) return revealFaceAction(id.slice(5));
    if (id === 'chandelier') return clickChandelier();
    if (id.startsWith('furn:')) return inspectFurniture(id.slice(5));
    if (id.startsWith('dial:')) return handleDialHit(id);
    if (id === 'keypad:close') {
      closeLockPanel(state);
      audio.uiClick();
      setObservation(state, 'You step back from the keypad.');
      return;
    }
    if (id.startsWith('key:')) return handleKeypadKey(id.slice(4));
  }

  function onClick(x, y) {
    audio.unlock();
    const hit = hitTest(collectHotspots(state), x, y);
    if (hit) dispatchHit(hit);
  }

  function onKey(raw, ev) {
    if (ev && ev.repeat) return;
    audio.unlock();
    const cmd = mapKey(raw);
    if (!cmd) return;
    if (state.phase === 'title') {
      if (cmd.type === 'confirm' || cmd.type === 'hint') startRun(state.seed);
      return;
    }
    if (state.phase === 'won') {
      if (cmd.type === 'confirm') startRun(nextSeedFor());
      else if (cmd.type === 'escape') goTitle();
      return;
    }
    if (state.phase !== 'playing') return;
    switch (cmd.type) {
      case 'rotL': tryRotate(-1); break;
      case 'rotR': tryRotate(1); break;
      case 'hint': manualHint(); break;
      case 'reset': audio.uiClick(); startRun(state.seed); break;
      case 'mute': toggleMute(); break;
      case 'escape':
        if (state.modal) {
          closeLockPanel(state);
          audio.uiClick();
          setObservation(state, 'Panel closed.');
        }
        break;
      case 'confirm':
        if (state.modal === 'dial') handleDialHit('dial:engage');
        else if (state.modal === 'keypad') handleKeypadKey('OK');
        break;
      case 'backspace':
        if (state.modal === 'keypad') handleKeypadKey('CLR');
        break;
      case 'digit':
        if (state.modal === 'keypad') handleKeypadKey(cmd.value);
        break;
      default: break;
    }
  }

  function update(dt) {
    if (state.phase === 'playing') {
      state.elapsed += dt;
      if (updateRotation(state, dt)) onLanded();
      if (state.keypad.wrong > 0) state.keypad.wrong = Math.max(0, state.keypad.wrong - dt);
      if (state.dial.shake > 0) state.dial.shake = Math.max(0, state.dial.shake - dt);
      if (state.toast) state.toast.age = (state.toast.age ?? 0) + dt;
      if (state.banner && state.banner.until < state.elapsed && state.banner.until < 1e8) state.banner = null;
      const auto = updateHints(state, dt);
      if (auto) {
        audio.hint();
        setObservation(state, `HINT ${auto.level}/5 — ${auto.text}`);
        announce(`Hint ${auto.level} of 5. ${auto.text}`);
      }
      grantFeats(refreshFeats(state));
    } else if (state.phase === 'escaping') {
      state.escapeT += dt;
      if (state.rotation.active) updateRotation(state, dt);
      if (state.escapeT >= 2.0) finishWin();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.06, Math.max(0, (now - last) / 1000));
    last = now;
    timeSec += dt;
    accumulator += dt;
    let steps = 0;
    while (accumulator >= STEP && steps < 5) {
      update(STEP);
      accumulator -= STEP;
      steps += 1;
    }
    if (state.phase === 'escaping') hover = null;
    else hover = hitTest(collectHotspots(state), pointer.x, pointer.y);
    canvas.style.cursor = hover && hover.id !== 'compass' ? 'pointer' : 'default';
    renderer.draw(state, timeSec, hover);
  }

  attachInput(canvas, {
    onMove(x, y) { pointer.x = x; pointer.y = y; },
    onClick(x, y) { pointer.x = x; pointer.y = y; onClick(x, y); },
    onKey,
  });

  window.__rk = { state, hotspots: () => collectHotspots(state) };
  announce('THE ROOM IS THE KEY. Click or press Enter to begin.');
  renderer.draw(state, 0, null);
  requestAnimationFrame(frame);
}
