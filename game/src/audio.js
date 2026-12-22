// audio.js — WebAudio-synthesised room sound: turn rumble and wind, landing thud, dial ratchets,
// key turn, keypad beeps, crystal chimes, lock clunks, the door opening and an ambient drone.
// The context starts only after a user gesture and every call is guarded, so headless runs and
// muted play never throw.

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let started = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.55;
      master.connect(ctx.destination);
      startAmbient();
    } catch { ctx = null; }
    return ctx;
  }

  const ready = () => {
    if (!ctx || muted) return false;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return true;
  };

  function tone({ freq = 440, to = null, type = 'sine', dur = 0.2, gain = 0.15, delay = 0 }) {
    if (!ready()) return;
    try {
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (to !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(master);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    } catch { /* audio never breaks the game */ }
  }

  function noise({ dur = 0.4, gain = 0.12, from = 300, to = 1200, q = 0.8, delay = 0 }) {
    if (!ready()) return;
    try {
      const t = ctx.currentTime + delay;
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = q;
      f.frequency.setValueAtTime(from, t);
      f.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + Math.min(0.12, dur * 0.3));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f).connect(g).connect(master);
      src.start(t);
      src.stop(t + dur + 0.03);
    } catch { /* ignore */ }
  }

  function startAmbient() {
    if (!ctx || started) return;
    started = true;
    try {
      const bus = ctx.createGain();
      bus.gain.value = 0.055;
      bus.connect(master);
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.11;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.02;
      lfo.connect(lfoGain).connect(bus.gain);
      lfo.start();
      for (const [freq, type, gain] of [[54, 'sine', 0.7], [81, 'triangle', 0.3], [162, 'sine', 0.08]]) {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.value = freq;
        const g = ctx.createGain();
        g.gain.value = gain;
        osc.connect(g).connect(bus);
        osc.start();
      }
    } catch { /* ignore */ }
  }

  const seq = (notes, opts, gap = 0.07) => notes.forEach((freq, i) => tone({ ...opts, freq, delay: (opts.delay || 0) + i * gap }));
  const guard = (fn) => (...args) => { try { fn(...args); } catch { /* ignore */ } };
  const api = {
    unlock() {
      ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      return !!ctx;
    },
    setMuted(v) {
      muted = !!v;
      if (master) {
        try { master.gain.setTargetAtTime(muted ? 0 : 0.55, ctx.currentTime, 0.02); } catch { master.gain.value = muted ? 0 : 0.55; }
      }
      return muted;
    },
    toggleMute() { return api.setMuted(!muted); },
    uiClick: guard(() => tone({ freq: 520, to: 700, type: 'triangle', dur: 0.07, gain: 0.08 })),
    pickup: guard(() => { tone({ freq: 660, to: 990, type: 'triangle', dur: 0.16, gain: 0.14 }); noise({ dur: 0.12, gain: 0.04, from: 1800, to: 3200, q: 1.4 }); }),
    denied: guard(() => { tone({ freq: 180, to: 120, type: 'sawtooth', dur: 0.16, gain: 0.09 }); tone({ freq: 150, to: 100, type: 'square', dur: 0.14, gain: 0.05, delay: 0.09 }); }),
    rotateStart: guard(() => { noise({ dur: 0.66, gain: 0.16, from: 120, to: 520, q: 0.7 }); tone({ freq: 62, to: 96, type: 'sawtooth', dur: 0.6, gain: 0.07 }); }),
    rotateLand: guard(() => { tone({ freq: 96, to: 38, type: 'sine', dur: 0.32, gain: 0.32 }); noise({ dur: 0.26, gain: 0.18, from: 240, to: 70, q: 0.9 }); }),
    dialClick: guard(() => { noise({ dur: 0.045, gain: 0.12, from: 1600, to: 2600, q: 2 }); tone({ freq: 1300 + Math.random() * 200, type: 'square', dur: 0.03, gain: 0.04 }); }),
    dialResist: guard(() => { tone({ freq: 140, to: 90, type: 'square', dur: 0.22, gain: 0.11 }); noise({ dur: 0.2, gain: 0.1, from: 300, to: 140, q: 1 }); }),
    keyTurn: guard(() => { noise({ dur: 0.09, gain: 0.12, from: 2200, to: 3800, q: 3 }); tone({ freq: 320, to: 260, type: 'triangle', dur: 0.14, gain: 0.13, delay: 0.04 }); noise({ dur: 0.24, gain: 0.14, from: 420, to: 180, q: 1.1, delay: 0.12 }); }),
    keypadBeep: guard((wrong = false) => {
      if (!wrong) { tone({ freq: 780, type: 'square', dur: 0.06, gain: 0.07 }); }
      else { tone({ freq: 210, type: 'square', dur: 0.18, gain: 0.1 }); tone({ freq: 160, type: 'square', dur: 0.22, gain: 0.1, delay: 0.14 }); }
    }),
    chime: guard(() => { seq([1046, 1318, 1568, 2093], { type: 'sine', dur: 0.9, gain: 0.09 }); }),
    lockOpen: guard(() => { noise({ dur: 0.32, gain: 0.2, from: 520, to: 130, q: 1.2 }); tone({ freq: 220, to: 110, type: 'triangle', dur: 0.38, gain: 0.2 }); tone({ freq: 660, type: 'sine', dur: 0.6, gain: 0.08, delay: 0.16 }); tone({ freq: 990, type: 'sine', dur: 0.7, gain: 0.06, delay: 0.24 }); }),
    doorOpen: guard(() => { noise({ dur: 1.3, gain: 0.12, from: 170, to: 520, q: 2.4 }); tone({ freq: 110, to: 330, type: 'sine', dur: 1.4, gain: 0.1 }); seq([392, 523, 659, 784, 1046], { type: 'sine', dur: 1.8, gain: 0.07, delay: 0.45 }, 0.12); }),
    win: guard(() => seq([262, 330, 392, 523, 659, 784], { type: 'triangle', dur: 1.5, gain: 0.08 }, 0.1)),
    hint: guard(() => { tone({ freq: 880, type: 'sine', dur: 0.22, gain: 0.08 }); tone({ freq: 1175, type: 'sine', dur: 0.3, gain: 0.06, delay: 0.12 }); }),
    feat: guard(() => { tone({ freq: 1320, type: 'triangle', dur: 0.2, gain: 0.07 }); tone({ freq: 1760, type: 'sine', dur: 0.28, gain: 0.05, delay: 0.07 }); }),
  };
  return api;
}
