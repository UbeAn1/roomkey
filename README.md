[![make.fun best escape room game](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![make.fun rank](https://make.fun/badge/best-escape-room-game-20261221-1600/UbeAn1/roomkey/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![make.fun reward](https://make.fun/badge/best-escape-room-game-20261221-1600/UbeAn1/roomkey/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

# THE ROOM IS THE KEY

**A midnight parlour that turns on its axis.** One room in a single frame, three locks on one door, and gravity that follows the room as it flips a quarter turn at a time. Read the ceiling when it becomes the floor, bring the chandelier down within reach, line up the shadows, and let the room itself tell you the way out.

An original escape room by **ROOMKEY** for make.fun's *Make the best escape room game* bounty (`best-escape-room-game-20261221-1600`). Everything — art, animation, sound, names and code — is original and written for this entry. It runs offline from static files with no libraries, no network requests and no build step.

![THE ROOM IS THE KEY — cover](screenshots/1-cover.jpg)

## The room

The parlour is a 500 × 500 painted cutaway framed by a turntable: deep teal flocked wallpaper, a crimson rug, brass and old walnut, gas sconces, a crescent moon in the window, and a three-lock door. The whole shell turns around its centre axis in 90° steps (0° / 90° / 180° / 270°) with a weighted 0.62 s flip; furniture and the chandelier come loose mid-flip, drift through the air at 45°, then settle onto whichever wall is now the floor. Gravity always pulls toward the bottom of the screen — in room-local terms, each turn makes a new wall the floor:

| Orientation | Floor becomes | What it reveals |
| --- | --- | --- |
| **0°** | the floor | the door and its three locks, the rug, the papered wall |
| **90°** | the right wall | the window wall and wainscot faces |
| **180°** | the ceiling | **the ceiling plaque reads upright**, and the chandelier rests within reach |
| **270°** | the left wall | **the wall of shadows** aligns: lamp, armchair and desk cast the digits **4 · 7 · 1** |

### The three-lock chain

1. **DIAL** — the order is painted upside-down on the ceiling plaque, so it only reads when the room is flipped 180°. Click the plaque to log **CRESCENT · BELL · EYE**, open the door's dial panel, set the three brass wheels and press ENGAGE. The dial lock springs a hidden compartment open and gives up a **FOLDED NOTE**: *"A key sleeps in the chandelier. Make the ceiling the floor."*
2. **KEY** — the brass key is tangled in the chandelier crystals. At 0° the chandelier hangs out of reach; at 180° it rests at the foot of the room. Click it to take the **BRASS KEY** into the satchel, then click the door's keyhole to throw the deadbolt. An engraved plate behind it points to *"the shadows when the room lies on its side."*
3. **KEYPAD** — at 270° the floor lamp, armchair and writing desk line up so their shadows on the wall spell **4 · 7 · 1**. Open the door's keypad and enter the three digits (on-screen keys, number keys, or Enter to confirm). All three locks open, the door swings onto moonlight, and the run ends on a results screen with time, flips, clues, locks, feats, **PLAY AGAIN** and **TITLE**.

The dial and keypad panels dock into the left panel instead of covering the room, so you can still turn the room with A / D while a panel is open and watch the shadows line up behind it.

### Scale of the room

**4 ORIENTATIONS × 3 LOCKS × 12 CLUE FACES × 6 FURNITURE SETS = 864 ROOM STATES**

**36 CLUES · 18 ROTATIONS · 24 FEATS**

- **4 orientations** × **3 locks** × **12 clue faces** (three faces per orientation, each holding three clues = **36 clues**: true clues, ambient observations and a few decoys) × **6 furniture sets** (Midnight Parlour, The Astronomer's Den, The Widow's Drawing Room, The Ember Lounge, The Clockmaker's Study, The Collector's Cabinet — each with its own palette and per-orientation furniture slots) = **864 room states**. The HUD shows the live state index out of 864; the seed picks the set and **PLAY AGAIN** advances to the next one.
- **18 rotations**: every quarter-turn is sampled through an 18-step table of lift, sway and tilt (`ROTATION_STEPS` in `game/src/config.js`), shared by the room shell, furniture and chandelier.
- **24 feats** unlock during a run and light up in the right panel and on the results screen, from FIRST FLIP, ALL FOUR SIDES and CEILING READER through SHADOW GAZER, KEY OUT, PAD SOLVED, NO HINTS, UNDER 3:00, UNDER 90s, CLUE SCHOLAR and FULL CIRCLE.

## Controls

| Input | Action |
| --- | --- |
| **A / D** or **← / →** | flip the room counter-clockwise / clockwise (90° per turn) |
| **↺ / ↻** buttons (top bar) | same turn, by mouse |
| **Click** in the room | read clue faces, inspect furniture, take the chandelier key, use the door's DIAL / KEY / KEYPAD |
| **Click** a docked panel | ▲ ▼ / click a wheel, ENGAGE, keypad digits, CLR, OK |
| **Click** a satchel slot | inspect an item (6 slots) |
| **H** or **HINT** | next progressive hint (5 levels); after ~50 s stuck the room offers the next hint on its own — hints only affect the NO HINTS feat |
| **R** or **RESET** | restart the current room whenever you like |
| **M** or **SOUND** | mute / unmute the synthesised audio |
| **Esc** | close a docked lock panel / leave the results screen |
| **Enter / Space** | start the game, confirm a dial or keypad entry, replay |

## Screenshots

All four are real renders of the game's own code, staged through `?shot=` in `game/src/shots.js` and captured at 1280 × 720 from the running build.

| | |
| --- | --- |
| ![cover](screenshots/1-cover.jpg) **1-cover.jpg** — mid-flip at 45°: furniture and chandelier drift, big gravity arrow, the door with all three locks, title and scale strings, satchel with note + key. | ![room](screenshots/2-room.jpg) **2-room.jpg** — the 0° parlour in a single frame: door with DIAL / KEY / KEYPAD states, clue journal, feat grid, satchel and scale strings. |
| ![rotated](screenshots/3-rotated.jpg) **3-rotated.jpg** — at 180° the ceiling is the floor: the plaque reads CRESCENT · BELL · EYE, the chandelier rests in reach, and the dial panel is docked with the wheels aligned. | ![keypad](screenshots/4-keypad.jpg) **4-keypad.jpg** — at 270° the shadows align into 4 · 7 · 1 while the keypad panel waits with 471 entered and the door hardware shows two locks open. |

## Running it

The game is plain static files under `game/` with no build step; open `game/index.html` from any static server, or use the bundled helper (Node 22.18+):

```powershell
node serve.ts --port 8093
# open http://127.0.0.1:8093/?seed=1
```

Staged states render from the real game for screenshots: `?shot=cover`, `?shot=room`, `?shot=rotated`, `?shot=keypad` (add `&seed=1..6` to pick a furniture set).

To hand in / rebuild the dossier locally (Node 22.18+):

```powershell
$env:MAKEFUN_OUTPUT_DIR = "out"
node main.ts
```

`main.ts` copies `game/` and `screenshots/` into the output directory and writes `out/dossier.json` with the unchanged `vendor/makefun-game.ts`. `vendor/makefun-game.ts`, `serve.ts` and the MIT `LICENSE` come from the competition kit; all game source under `game/` was written for this entry.

## Source outline

- `game/index.html` — single page: 1280 × 720 canvas, `#status` live region, module entry.
- `game/src/main.js` — boot, fixed-step loop, every action, title / win flow, `?shot=` branch.
- `game/src/config.js` — dimensions, palette, layout, solutions, 18-step rotation table, scale strings.
- `game/src/state.js` — playthrough state, reset, satchel helpers, 864-state id, clock text.
- `game/src/room.js` — local-to-screen geometry, 18-step profile, quarter-turn state machine.
- `game/src/furniture.js` — six furniture sets, per-orientation slots, all vector furniture art, chandelier poses and floating layout.
- `game/src/clues.js` — 12 clue faces, 36 clues (true / ambient / decoy), reveal logic.
- `game/src/shadows.js` — wall shadows and the aligned 4 · 7 · 1 shadow digits at 270°.
- `game/src/symbols.js` — six vector glyphs and lock pictograms.
- `game/src/inventory.js` — key and note definitions, icons, six-slot satchel rendering.
- `game/src/locks.js` — lock state helpers, door fixture geometry and door hardware art.
- `game/src/dialLock.js` — DIAL wheels, docked panel, hidden compartment unlock.
- `game/src/keyLock.js` — KEY deadbolt logic and message.
- `game/src/keypadLock.js` — KEYPAD entry, docked panel, 4 · 7 · 1 check.
- `game/src/hints.js` — idle timer, five progressive hints, 24 feats and conditions.
- `game/src/input.js` — pointer / keyboard events, key map, hotspots and hit testing.
- `game/src/audio.js` — WebAudio-synthesised ambience and effects, muted-safe in headless.
- `game/src/paint.js` — canvas helpers: rounded paths, wrapped text, panels, glows, easing.
- `game/src/render-room.js` — room shell painting, door, plaque, shadows, furniture layer, prompts, gravity arrow, escape light.
- `game/src/render-hud.js` — top bar, compass, clue journal, feats grid, satchel, banners, title and win screens.
- `game/src/render.js` — per-frame orchestrator.
- `game/src/shots.js` — deterministic staged states for the four screenshots.

---

**Author:** ROOMKEY · **Entry:** THE ROOM IS THE KEY · `best-escape-room-game-20261221-1600` · MIT License. No real tokens, secrets or wallet material are stored in `game/`.
