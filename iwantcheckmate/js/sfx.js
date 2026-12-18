/* IWantCheckmate — sound engine
 * Every sound is synthesised live with the Web Audio API (no files needed).
 * To use your own clips instead, list them in sounds/manifest.json — see sounds/README.md.
 */
window.SFX = (() => {
  const A = { ac: null, comp: null, master: null, verbIn: null, noise: null, bus: null };
  const samples = {}, curves = {}, R = Math.random;
  let muted = false, volume = 0.8;
  try { muted = localStorage.getItem('iwc-sfx-muted') === '1'; } catch (e) {}

  // ---------- graph ----------
  function build(ac) {
    A.ac = ac;
    A.comp = ac.createDynamicsCompressor();
    A.comp.threshold.value = -12; A.comp.knee.value = 8; A.comp.ratio.value = 5; A.comp.attack.value = .003; A.comp.release.value = .25;
    A.master = ac.createGain(); A.master.gain.value = muted ? 0 : volume;
    A.comp.connect(A.master); A.master.connect(ac.destination);
    const verb = ac.createConvolver(); verb.buffer = impulse(ac, 2.8, 2.6);
    A.verbIn = ac.createGain(); const wet = ac.createGain(); wet.gain.value = .5;
    A.verbIn.connect(verb); verb.connect(wet); wet.connect(A.comp);
    A.noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = A.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1;
    A.bus = makeBus();
  }
  function impulse(ac, sec, decay) {
    const n = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (R() * 2 - 1) * Math.pow(1 - i / n, decay); }
    return b;
  }
  function ensure() {
    if (!A.ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      build(new AC({ latencyHint: 'interactive' })); loadManifest();
    }
    if (A.ac.state === 'suspended') A.ac.resume().catch(() => {});
    return A.ac;
  }
  function makeBus() { const dry = A.ac.createGain(), wet = A.ac.createGain(); dry.connect(A.comp); wet.connect(A.verbIn); return { dry, wet }; }
  function cutBus(b) {
    if (!b || !A.ac || b === A.bus) return;
    const t = A.ac.currentTime;
    [b.dry, b.wet].forEach(g => { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .12); });
    setTimeout(() => { try { b.dry.disconnect(); b.wet.disconnect(); } catch (e) {} }, 500);
  }

  // ---------- building blocks ----------
  const distCurve = k => curves[k] || (curves[k] = (() => { const n = 2048, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); } return c; })());
  function shape(g, t, a, dur, peak, mode) {
    const p = g.gain; p.setValueAtTime(.0001, t);
    if (mode === 'swell') { p.exponentialRampToValueAtTime(peak, t + Math.max(.01, a)); p.exponentialRampToValueAtTime(.0001, t + Math.max(a + .02, dur)); }
    else if (mode === 'hold') { p.linearRampToValueAtTime(peak, t + a); p.setValueAtTime(peak, t + Math.max(a, dur - .12)); p.linearRampToValueAtTime(.0001, t + dur); }
    else { p.linearRampToValueAtTime(peak, t + a); p.exponentialRampToValueAtTime(.0001, t + Math.max(a + .01, dur)); }
  }
  function trem(node, t, dur, rate, depth) {
    const ac = A.ac, g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
    g.gain.value = 1 - depth / 2; l.frequency.value = rate; lg.gain.value = depth / 2;
    l.connect(lg); lg.connect(g.gain); node.connect(g); l.start(t); l.stop(t + dur + .1); return g;
  }
  function out(b, node, wet) { node.connect(b.dry); if (wet > 0) { const w = A.ac.createGain(); w.gain.value = wet; node.connect(w); w.connect(b.wet); } }
  function filt(node, o, t, dur) {
    const type = o.lp ? 'lowpass' : o.bp ? 'bandpass' : o.hp ? 'highpass' : null; if (!type) return node;
    const f = A.ac.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(o.lp || o.bp || o.hp, t);
    if (o.lp2) f.frequency.exponentialRampToValueAtTime(o.lp2, t + dur); f.Q.value = o.q || 1; node.connect(f); return f;
  }
  function dist(node, k) { if (!k) return node; const w = A.ac.createWaveShaper(); w.curve = distCurve(k); w.oversample = '2x'; node.connect(w); return w; }
  function tone(b, o) {
    const ac = A.ac, t = o.t, dur = o.dur || .3, osc = ac.createOscillator();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(o.f, t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.f2), t + (o.ft || dur));
    if (o.detune) osc.detune.value = o.detune;
    if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg); lg.connect(osc.frequency); l.start(t); l.stop(t + dur + .1); }
    let node = dist(filt(osc, o, t, dur), o.dist);
    const g = ac.createGain(); shape(g, t, o.a ?? .005, dur, o.gain ?? .2, o.mode); node.connect(g);
    out(b, o.trem ? trem(g, t, dur, ...o.trem) : g, o.wet ?? .15);
    osc.start(t); osc.stop(t + dur + .05);
  }
  function noise(b, o) {
    const ac = A.ac, t = o.t, dur = o.dur || .3, s = ac.createBufferSource(); s.buffer = A.noise; s.loop = true;
    const f = ac.createBiquadFilter(); f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 1000, t);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + (o.ft || dur)); f.Q.value = o.q || 1; s.connect(f);
    const node = dist(f, o.dist), g = ac.createGain(); shape(g, t, o.a ?? .003, dur, o.gain ?? .3, o.mode); node.connect(g);
    out(b, o.trem ? trem(g, t, dur, ...o.trem) : g, o.wet ?? .2);
    s.start(t, R() * 1.5); s.stop(t + dur + .05);
  }
  // compound pieces
  function trill(b, t, dur) { // the "tururururu" phone trill
    const ac = A.ac, o = ac.createOscillator(); o.type = 'square';
    for (let i = 0, x = t; x < t + dur; i++, x += 1 / 30) o.frequency.setValueAtTime(i % 2 ? 1047 : 1319, x);
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 3400; o.connect(f);
    const g = ac.createGain(); shape(g, t, .01, dur, .11, 'hold'); f.connect(g); out(b, g, .25); o.start(t); o.stop(t + dur + .05);
  }
  function metal(b, t, p = 1, len = 1) { // heavy, ringing metallic clank (Dharma Wheel)
    [176, 409, 931, 1497, 2302, 3150].forEach((f, i) => tone(b, { t, f: f * p, dur: (1.6 - i * .18) * len, a: .002, gain: [.26, .19, .13, .09, .065, .045][i], wet: .55 }));
    tone(b, { t, f: 95 * p, f2: 42, dur: .3, gain: .75, dist: 3, wet: .2 });
    noise(b, { t, dur: .09, f: 1300, q: 1.2, gain: .5, wet: .3 });
  }
  function menace(b, t, d) { // ゴゴゴゴ — low, pulsing dread
    noise(b, { t, type: 'lowpass', f: 150, dur: d, a: .2, mode: 'hold', gain: .7, trem: [8, .85], wet: .3 });
    tone(b, { t, type: 'sawtooth', f: 41.2, lp: 230, dur: d, a: .2, mode: 'hold', gain: .22, trem: [8, .85], wet: .2 });
    tone(b, { t, f: 34, dur: d, a: .3, mode: 'hold', gain: .3, wet: 0 });
  }
  function croak(b, t) { tone(b, { t, type: 'sawtooth', f: 120, f2: 95, dur: .16, lp: 900, q: 4, gain: .22, trem: [32, 1], wet: .15 }); }
  function shatter(b, t, s = 1) {
    noise(b, { t, type: 'highpass', f: 2600, dur: .35, gain: .5 * s, wet: .5 });
    for (let i = 0; i < 22 * s; i++) tone(b, { t: t + R() * .45, f: 2500 + R() * 5000, dur: .15 + R() * .25, a: .001, gain: .025, wet: .6 });
  }
  function riser(b, t, d, s = 1) {
    noise(b, { t, f: 200, f2: 4500, q: 1.5, dur: d, a: d * .95, mode: 'swell', gain: .4 * s, wet: .5 });
    tone(b, { t, type: 'sawtooth', f: 70, f2: 300, lp: 400, lp2: 3000, dur: d, a: d * .95, mode: 'swell', gain: .08 * s, wet: .4 });
  }
  function boom(b, t, s = 1) {
    tone(b, { t, f: 110, f2: 24, dur: 2.4, gain: 1 * s, dist: 6, wet: .4 });
    noise(b, { t, type: 'lowpass', f: 8000, f2: 140, dur: 2.8, gain: .95 * s, wet: .9 });
    noise(b, { t, type: 'highpass', f: 3000, dur: .25, gain: .5 * s, wet: .3 });
    tone(b, { t, type: 'square', f: 55, f2: 30, dur: .7, gain: .2 * s, dist: 30, wet: .2 });
  }

  // ---------- sound library ----------
  const S = {
    // board
    move(t, b) { noise(b, { t, dur: .06, f: 2400, q: 2.5, gain: .45, wet: .05 }); tone(b, { t, f: 190, f2: 110, dur: .08, gain: .22, wet: 0 }); },
    capture(t, b) { S.move(t, b); noise(b, { t: t + .025, dur: .12, f: 900, q: 1.4, gain: .6, wet: .15 }); tone(b, { t: t + .02, type: 'triangle', f: 140, f2: 55, dur: .16, gain: .35, wet: .1 }); },
    check(t, b) { tone(b, { t, type: 'triangle', f: 988, dur: .18, gain: .12, wet: .3 }); tone(b, { t: t + .09, type: 'triangle', f: 1319, dur: .25, gain: .1, wet: .3 }); },

    // ---- Gojo Satoru (Jujutsu Kaisen) ----
    hollow_purple(t, b) { // Blue pulls in, Red pushes out, they collide, Purple erases
      tone(b, { t, f: 620, f2: 160, dur: .42, gain: .2, vib: [22, 25], wet: .3 });
      tone(b, { t, type: 'sawtooth', f: 260, f2: 1300, dur: .42, lp: 2200, gain: .09, wet: .3 });
      noise(b, { t: t + .15, f: 300, f2: 4000, q: 3, dur: .25, a: .22, mode: 'swell', gain: .3 });
      const T = t + .37;
      tone(b, { t: T, f: 120, f2: 26, dur: 1.3, gain: .9, dist: 8, wet: .3 });
      noise(b, { t: T, type: 'lowpass', f: 7000, f2: 180, dur: 1.5, gain: .85, wet: .7 });
      tone(b, { t: T, type: 'sawtooth', f: 2600, f2: 110, dur: .8, lp: 5000, lp2: 300, q: 6, gain: .22, wet: .5 });
      tone(b, { t: T, type: 'square', f: 62, f2: 38, dur: .6, gain: .18, dist: 20, wet: .2 });
      [1047, 1568, 2093].forEach(f => tone(b, { t: T + .05, f, dur: 1.6, a: .02, gain: .05, vib: [6, 8], wet: .9 }));
    },
    unlimited_void(t, b) { // Domain Expansion: a vast, shimmering, infinite space
      noise(b, { t, type: 'lowpass', f: 300, f2: 5000, dur: .15, a: .13, mode: 'swell', gain: .5, wet: .5 });
      const T = t + .12;
      tone(b, { t: T, f: 75, f2: 32, dur: 1, gain: .65, dist: 4, wet: .4 });
      [220, 261.6, 329.6, 392, 493.9].forEach((f, i) => tone(b, { t: T, f, dur: 2.4, a: .25, gain: .06, detune: i % 2 ? 7 : -7, vib: [4 + i * .6, 2], wet: .95 }));
      [1760, 2637, 3520].forEach((f, i) => tone(b, { t: T + .1 + i * .12, type: 'triangle', f, dur: 1.8, gain: .035, vib: [7, 12], wet: 1 }));
      tone(b, { t: T, f: 880, dur: 2.2, gain: .12, wet: .9 }); tone(b, { t: T, f: 880 * 2.76, dur: 1.4, gain: .05, wet: .9 });
    },

    // ---- Mahoraga (Jujutsu Kaisen) ----
    mahoraga_adapt(t, b, o = {}) { // ratchet, then the wheel's heavy metallic "ga-kon"
      const p = o.p || 1;
      for (let i = 0; i < 4; i++) noise(b, { t: t + i * .032, dur: .03, f: 3200 * p, q: 7, gain: .32, wet: .1 });
      metal(b, t + .14, p);
    },
    mahoraga_slash(t, b) { // Sword of Extermination
      noise(b, { t, type: 'highpass', f: 9000, f2: 1400, dur: .24, a: .02, gain: .55, wet: .3 });
      [3150, 4730, 6310].forEach((f, i) => tone(b, { t: t + .05, f, dur: .9 - i * .2, a: .002, gain: .07, vib: [30, 10], wet: .7 }));
      tone(b, { t: t + .04, f: 150, f2: 48, dur: .2, gain: .5, wet: .1 });
    },

    // ---- Doppio / Diavolo / King Crimson (JoJo's Bizarre Adventure: Golden Wind) ----
    diavolo_switch(t, b) { // the Boss surfaces: dark, distorted diminished stab
      noise(b, { t, f: 400, f2: 3500, q: 2, dur: .08, a: .06, mode: 'swell', gain: .32, wet: .4 });
      const T = t + .06;
      [55, 65.41, 77.78, 110].forEach(f => tone(b, { t: T, type: 'sawtooth', f, dur: 1.1, lp: 1100, lp2: 180, gain: .13, dist: 6, wet: .55 }));
      noise(b, { t: T, dur: .14, f: 2200, q: 1, gain: .55, wet: .3 }); tone(b, { t: T, f: 140, f2: 40, dur: .35, gain: .7, wet: .2 });
    },
    doppio_ring(t, b, o = {}) { const n = o.n || 2; for (let k = 0; k < n; k++) trill(b, t + k * .55, .42); },
    doppio_swap(t, b) {
      noise(b, { t, dur: .025, f: 4200, q: 5, gain: .4, wet: 0 }); trill(b, t + .05, .3);
      noise(b, { t: t + .42, dur: .04, f: 900, q: 2, gain: .5, wet: .1 }); tone(b, { t: t + .42, type: 'triangle', f: 330, f2: 440, dur: .12, gain: .12, wet: .2 });
    },
    epitaph(t, b) { // a glimpse of the future, then fate locks
      noise(b, { t, type: 'highpass', f: 900, dur: .55, a: .5, mode: 'swell', gain: .25, wet: .8 });
      tone(b, { t, f: 1760, f2: 2349, dur: 1.4, a: .3, gain: .05, vib: [5, 18], wet: .95 });
      tone(b, { t, f: 1767, f2: 2360, dur: 1.4, a: .3, gain: .04, wet: .95 });
      tone(b, { t: t + .5, f: 98, dur: 2, gain: .35, wet: .8 }); tone(b, { t: t + .5, f: 270.5, dur: 1.4, gain: .12, wet: .8 });
      noise(b, { t: t + .95, dur: .03, f: 5000, q: 8, gain: .4, wet: .3 }); tone(b, { t: t + .95, type: 'square', f: 1568, dur: .08, lp: 4000, gain: .06, wet: .4 });
    },
    time_erase(t, b) { S.kc_timestop(t, b); shatter(b, t + 1.1, 1); tone(b, { t: t + 1.1, f: 70, f2: 28, dur: .6, gain: .8, dist: 4, wet: .4 }); },
    kc_timestop(t, b) { // reverse swell, the world winds down, clock ticks accelerate
      noise(b, { t, type: 'highpass', f: 2500, dur: .28, a: .25, mode: 'swell', gain: .3, wet: .5 });
      [220, 277.2, 329.6, 440, 554.4].forEach(f => tone(b, { t: t + .08, type: 'sawtooth', f, f2: f * .05, ft: .9, dur: 1, lp: 2600, lp2: 250, gain: .06, wet: .6 }));
      let tt = t + .15, iv = .16; for (let i = 0; i < 16; i++) { noise(b, { t: tt, dur: .018, f: 5200, q: 12, gain: .35, wet: .2 }); tt += iv; iv = Math.max(.025, iv * .84); }
    },
    blind_spot(t, b) {
      noise(b, { t, f: 400, f2: 4500, q: 2, dur: .24, a: .2, mode: 'swell', gain: .4, wet: .3 });
      tone(b, { t: t + .22, f: 170, f2: 42, dur: .35, gain: .8, dist: 5, wet: .3 }); noise(b, { t: t + .22, type: 'lowpass', f: 3000, dur: .18, gain: .45, wet: .3 });
    },
    donut_punch(t, b) {
      tone(b, { t, f: 45, f2: 220, dur: .28, a: .25, mode: 'swell', gain: .25, wet: .2 });
      const T = t + .28;
      tone(b, { t: T, f: 180, f2: 34, dur: .6, gain: 1, dist: 10, wet: .35 }); noise(b, { t: T, dur: .14, f: 800, q: .8, gain: .85, wet: .3 });
      noise(b, { t: T, type: 'highpass', f: 4000, dur: .08, gain: .4, wet: .2 }); tone(b, { t: T + .05, f: 60, f2: 30, dur: 1, gain: .5, wet: .6 });
    },
    ambush(t, b) { menace(b, t, 1.3); tone(b, { t, f: 210, f2: 55, dur: .35, gain: .8, dist: 6, wet: .4 }); noise(b, { t, dur: .12, f: 1800, q: 1, gain: .6, wet: .3 }); },
    boss_ascension(t, b) {
      [110, 164.8, 220, 277.2].forEach(f => tone(b, { t, type: 'sawtooth', f, dur: 1.6, a: 1.1, mode: 'swell', lp: 300, lp2: 6000, gain: .06, wet: .7 }));
      [440, 554.4, 659.3, 880].forEach(f => tone(b, { t: t + .2, f, dur: 1.9, a: .9, mode: 'swell', gain: .04, vib: [5, 4], wet: .9 }));
      noise(b, { t, type: 'highpass', f: 6000, dur: 1.3, a: 1.1, mode: 'swell', gain: .2, wet: .7 }); tone(b, { t, f: 90, f2: 40, dur: .4, gain: .6, wet: .3 });
    },

    // ---- Giorno Giovanna / Golden Experience (JoJo's Bizarre Adventure: Golden Wind) ----
    life_giver(t, b) { // a bright, plucked bloom of life
      [523.3, 659.3, 784, 1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone(b, { t: t + i * .045, type: 'triangle', f, dur: .9, a: .003, gain: .07, wet: .7 }));
      noise(b, { t, type: 'highpass', f: 5000, dur: .7, a: .4, mode: 'swell', gain: .12, wet: .8 });
      [261.6, 329.6, 392].forEach(f => tone(b, { t, f, dur: 1.4, a: .25, gain: .045, vib: [5, 3], wet: .8 }));
    },
    life_reflect(t, b) { croak(b, t); croak(b, t + .22); [1568, 2093, 2637].forEach((f, i) => tone(b, { t: t + .1 + i * .05, type: 'triangle', f, dur: .6, gain: .04, wet: .8 })); },
    reflect_hit(t, b) {
      tone(b, { t, f: 60, f2: 400, dur: .25, a: .22, mode: 'swell', gain: .2, wet: .2 });
      const T = t + .3; tone(b, { t: T, f: 220, f2: 50, dur: .4, gain: .8, dist: 6, wet: .3 }); noise(b, { t: T, dur: .1, f: 1500, q: 1, gain: .5, wet: .3 }); croak(b, T + .05);
    },
    stand_arrow(t, b) { // the Arrow flies, pierces, and Requiem awakens in a golden choir
      noise(b, { t, f: 600, f2: 6000, q: 3, dur: .36, a: .33, mode: 'swell', gain: .4, wet: .3 });
      const T = t + .35;
      tone(b, { t: T, f: 3520, dur: .5, a: .001, gain: .08, wet: .6 }); tone(b, { t: T, f: 5274, dur: .35, a: .001, gain: .05, wet: .6 });
      noise(b, { t: T, type: 'highpass', f: 3000, dur: .12, gain: .5, wet: .3 }); tone(b, { t: T, f: 120, f2: 35, dur: .9, gain: .8, dist: 4, wet: .4 });
      [261.6, 329.6, 392, 523.3, 659.3].forEach((f, i) => tone(b, { t: T + .1, f, dur: 2.2, a: .6, mode: 'swell', gain: .05, detune: i % 2 ? 6 : -6, vib: [5, 3], wet: .95 }));
      [1046.5, 1568, 2093].forEach((f, i) => tone(b, { t: T + .3 + i * .1, type: 'triangle', f, dur: 1.6, gain: .035, wet: 1 }));
    },
    muda(t, b, o = {}) { // MUDA MUDA MUDA: a barrage that keeps speeding up, then the finisher
      const d = o.d || .8, n = o.n || 16; let tt = t;
      for (let i = 0; i < n; i++) { const g = .3 + .25 * (i % 2); tone(b, { t: tt, f: 150 + (i % 3) * 18, f2: 48, dur: .08, gain: g, wet: .1 }); noise(b, { t: tt, dur: .04, f: 1100 + (i % 4) * 200, q: 1.2, gain: g * .8, wet: .15 }); tt += d / n * (1.25 - .5 * i / n); }
      if (!o.noFinish) { const T = t + d + .05; tone(b, { t: T, f: 200, f2: 32, dur: .7, gain: 1, dist: 10, wet: .4 }); noise(b, { t: T, dur: .16, f: 900, q: .8, gain: .85, wet: .35 }); noise(b, { t: T, type: 'highpass', f: 4000, dur: .1, gain: .45, wet: .3 }); }
    },
    return_to_zero(t, b) { // reversed swell, a rewinding sweep, then a still, empty hum
      noise(b, { t, type: 'highpass', f: 1500, dur: .5, a: .48, mode: 'swell', gain: .3, wet: .6 });
      tone(b, { t, f: 1046.5, dur: .55, a: .5, mode: 'swell', gain: .12, wet: .7 }); tone(b, { t, f: 1568, dur: .55, a: .5, mode: 'swell', gain: .07, wet: .7 });
      tone(b, { t: t + .05, type: 'sawtooth', f: 900, f2: 90, ft: .5, dur: .55, lp: 3000, lp2: 300, gain: .08, trem: [22, .9], wet: .4 });
      tone(b, { t: t + .55, f: 55, dur: 1.2, a: .05, gain: .4, wet: .6 }); tone(b, { t: t + .55, type: 'triangle', f: 880, dur: 1.4, gain: .06, vib: [4, 5], wet: .9 });
    },
    gi_bloom(t, b) { S.life_giver(t, b); [130.8, 196, 261.6].forEach(f => tone(b, { t, f, dur: 3, a: .8, mode: 'hold', gain: .05, vib: [3, 2], wet: .9 })); },
    gi_requiem(t, b) { [196, 246.9, 293.7, 392, 493.9].forEach((f, i) => tone(b, { t, f, dur: 1.4, a: .3, mode: 'hold', gain: .045, detune: i % 2 ? 7 : -7, vib: [5, 3], wet: .95 })); noise(b, { t, type: 'highpass', f: 6000, dur: 1.3, a: .4, mode: 'hold', gain: .06, wet: .9 }); },
    gi_muda(t, b) { S.muda(t, b, { d: 1.5, n: 44, noFinish: true }); },
    boom_giorno(t, b) { boom(b, t); [523.3, 659.3, 784, 1046.5, 1318.5, 1568].forEach((f, i) => tone(b, { t: t + .1 + i * .06, type: 'triangle', f, dur: 1.6, gain: .07, wet: .8 })); tone(b, { t, f: 1046.5, dur: 3, gain: .08, wet: 1 }); },

    // ---- win-screen cues (fired on the animation's own clock) ----
    cutin(t, b) { // a manga panel slashes across the screen
      noise(b, { t, f: 500, f2: 6000, q: 2, dur: .2, a: .17, mode: 'swell', gain: .35, wet: .2 });
      tone(b, { t: t + .17, f: 260, f2: 70, dur: .18, gain: .5, dist: 3, wet: .2 }); noise(b, { t: t + .17, type: 'highpass', f: 3500, dur: .08, gain: .35, wet: .3 });
      tone(b, { t: t + .17, f: 2637, dur: .5, a: .002, gain: .05, wet: .7 });
    },
    impact(t, b) { // anime impact frame: a dry, heavy hit
      tone(b, { t, f: 190, f2: 38, dur: .28, gain: .85, dist: 8, wet: .25 }); noise(b, { t, type: 'highpass', f: 2200, dur: .07, gain: .55, wet: .2 }); noise(b, { t, dur: .1, f: 700, q: .8, gain: .5, wet: .2 });
    },
    gojo_infinity(t, b) { [196, 293.7, 392].forEach((f, i) => tone(b, { t, f, dur: 1.1, a: .35, gain: .05, detune: i * 4, vib: [3, 2], wet: .9 })); noise(b, { t, f: 2500, q: 6, dur: 1, a: .4, gain: .06, wet: .9 }); },
    gojo_blue(t, b) {
      tone(b, { t, f: 330, dur: 2.4, a: .2, mode: 'hold', gain: .1, vib: [9, 14], wet: .6 });
      tone(b, { t, type: 'sawtooth', f: 110, dur: 2.4, a: .3, mode: 'hold', lp: 500, gain: .06, wet: .4 });
      noise(b, { t, type: 'lowpass', f: 400, dur: 2.4, a: .5, mode: 'hold', gain: .15, trem: [3, .6], wet: .3 });
    },
    gojo_red(t, b) { tone(b, { t, type: 'sawtooth', f: 220, dur: 2.1, a: .1, mode: 'hold', lp: 1400, gain: .07, vib: [13, 9], wet: .5 }); for (let i = 0; i < 14; i++) noise(b, { t: t + .1 + R() * 1.9, dur: .04, f: 3500, q: 3, gain: .25, wet: .2 }); },
    gojo_spiral(t, b) { riser(b, t, 1.45, .6); },
    gojo_charge(t, b) { riser(b, t, 1.25, 1); tone(b, { t, f: 55, f2: 30, dur: 1.25, a: 1.1, mode: 'swell', gain: .5, wet: .2 }); },
    boom_gojo(t, b) { boom(b, t); tone(b, { t, type: 'sawtooth', f: 3000, f2: 90, dur: 1, lp: 6000, lp2: 300, q: 5, gain: .25, wet: .6 }); [1047, 1319, 1568, 2093].forEach(f => tone(b, { t: t + .05, f, dur: 3, a: .03, gain: .045, vib: [5, 6], wet: 1 })); },
    maho_rumble(t, b) { noise(b, { t, type: 'lowpass', f: 180, dur: 5.6, a: 1.2, mode: 'hold', gain: .25, wet: .3 }); tone(b, { t, f: 49, dur: 5.6, a: 1, mode: 'hold', gain: .18, wet: .2 }); },
    maho_riser(t, b) { riser(b, t, .42, .9); },
    boom_maho(t, b) { boom(b, t); metal(b, t, .6, 2.2); },
    kc_menace(t, b) { menace(b, t, 1.5); },
    kc_windup(t, b) { shatter(b, t, .5); tone(b, { t, f: 40, f2: 180, dur: .75, a: .7, mode: 'swell', gain: .3, dist: 3, wet: .3 }); },
    boom_diavolo(t, b) { boom(b, t); shatter(b, t, 1.2); tone(b, { t, f: 180, f2: 34, dur: .6, gain: .7, dist: 10, wet: .35 }); },
    generic_riser(t, b) { riser(b, t, 1.6, .7); },
    piece_land(t, b) { tone(b, { t, f: 120, f2: 46, dur: .22, gain: .6, dist: 2, wet: .25 }); noise(b, { t, type: 'lowpass', f: 900, dur: .14, gain: .35, wet: .3 }); tone(b, { t: t + .01, f: 1568, dur: .35, a: .002, gain: .03, wet: .8 }); },
    generic_charge(t, b) { riser(b, t, 1.3, .85); tone(b, { t, f: 52, f2: 34, dur: 1.3, a: 1, mode: 'swell', gain: .4, wet: .2 }); },
    heartbeat(t, b) { tone(b, { t, f: 75, f2: 42, dur: .16, gain: .7, wet: .1 }); tone(b, { t: t + .15, f: 68, f2: 40, dur: .14, gain: .45, wet: .1 }); },
    crack(t, b) { noise(b, { t, type: 'highpass', f: 3000, dur: .08, gain: .4, wet: .3 }); for (let i = 0; i < 5; i++) tone(b, { t: t + R() * .4, f: 3000 + R() * 4000, dur: .15, a: .001, gain: .03, wet: .5 }); },
    boom_generic(t, b) { boom(b, t, .75); shatter(b, t, 1); [523.3, 659.3, 784, 1046.5, 1318.5].forEach((f, i) => tone(b, { t: t + .12 + i * .07, type: 'triangle', f, dur: 1.2, gain: .08, wet: .7 })); }
  };

  // Cue sheets for the win animations — times match the visual timelines exactly.
  const CUES = {
    gojo: [[3.25, 'cutin'], [4.74, 'impact'], [.05, 'gojo_infinity'], [.75, 'gojo_blue'], [1.75, 'gojo_red'], [3.2, 'gojo_spiral'], [4.65, 'gojo_charge'], [5.9, 'boom_gojo']],
    maho: [[4.12, 'cutin'], [4.96, 'impact'], [5.16, 'impact'], [0, 'maho_rumble'], ...[1.25, 2.0, 2.65, 3.2, 3.65, 4.02, 4.34, 4.62].map((tk, i) => [tk - .14, 'mahoraga_adapt', { p: 1 + i * .045 }]), [4.95, 'mahoraga_slash'], [5.15, 'mahoraga_slash'], [5.28, 'maho_riser'], [5.7, 'boom_maho']],
    diavolo: [[1.56, 'impact'], [3.18, 'cutin'], [5.52, 'impact'], [.3, 'doppio_ring', { n: 1 }], [.85, 'doppio_ring', { n: 1 }], [1.4, 'doppio_ring', { n: 1 }], [1.55, 'diavolo_switch'], [1.95, 'epitaph'], [3.1, 'kc_timestop'], [3.2, 'kc_menace'], [4.7, 'kc_windup'], [5.75, 'boom_diavolo']],
    giorno: [[1.75, 'impact'], [2.32, 'cutin'], [3.7, 'impact'], [4.1, 'impact'], [4.5, 'impact'], [0, 'gi_bloom'], [1.4, 'stand_arrow'], [2.0, 'gi_requiem'], [3.3, 'gi_muda'], [4.85, 'return_to_zero'], [5.8, 'boom_giorno']],
    generic: [[.4, 'piece_land'], [.48, 'heartbeat'], [1.1, 'piece_land'], [1.5, 'piece_land'], [1.6, 'heartbeat'], [1.95, 'cutin'], [2.6, 'generic_charge'], [2.75, 'crack'], [2.97, 'crack'], [3.19, 'crack'], [3.3, 'impact'], [3.55, 'impact'], [3.9, 'boom_generic']]
  };
  Object.values(CUES).forEach(c => c.sort((a, b) => a[0] - b[0]));

  // Board ability → sound
  const FX_MAP = { purple: 'hollow_purple', void: 'unlimited_void', adapt: 'mahoraga_adapt', slash: 'mahoraga_slash', swap: 'doppio_swap', epitaph: 'epitaph', timeErase: 'time_erase', blindSpot: 'blind_spot', donut: 'donut_punch', ambush: 'ambush', ascend: 'boss_ascension', life: 'life_giver', ward: 'life_reflect', reflect: 'reflect_hit', requiem: 'stand_arrow', muda: 'muda', rtz: 'return_to_zero' };

  // ---------- optional user samples ----------
  function loadManifest() {
    if (location.protocol === 'file:') return; // browsers block fetch() from file://
    fetch('sounds/manifest.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).then(m => {
      Object.entries(m || {}).forEach(([key, v]) => {
        if (key.startsWith('_')) return;
        const file = typeof v === 'string' ? v : v && v.file, gain = typeof v === 'object' && v ? (v.gain ?? 1) : 1;
        if (!file) return;
        fetch('sounds/' + file).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
          .then(buf => A.ac.decodeAudioData(buf)).then(buffer => { samples[key] = { buffer, gain }; })
          .catch(e => console.warn('[SFX] could not load sounds/' + file, e));
      });
    }).catch(() => {});
  }
  function playSample(s, t, b) {
    const src = A.ac.createBufferSource(), g = A.ac.createGain(); src.buffer = s.buffer; g.gain.value = s.gain;
    src.connect(g); g.connect(b.dry); src.start(t);
  }

  // ---------- public ----------
  function play(name, o, bus) {
    if (muted || !S[name]) return;
    if (!ensure()) return;
    const b = bus || A.bus, t = A.ac.currentTime + .01;
    try { samples[name] ? playSample(samples[name], t, b) : S[name](t, b, o || {}); } catch (e) { console.warn('[SFX]', name, e); }
  }
  return {
    play,
    unlock() { if (!muted) ensure(); },
    fx(type, o = {}) { play(type === 'kcSwitch' ? (o.toDiavolo ? 'diavolo_switch' : 'doppio_ring') : FX_MAP[type]); },
    // called every frame by the win animation; fires cues as the clock passes them
    tick(run, t) {
      const cues = CUES[run.fx.kind]; if (!cues) return;
      if (run.sfxI === undefined) { run.sfxI = 0; run.sfxBus = (!muted && ensure()) ? makeBus() : null; }
      while (run.sfxI < cues.length && cues[run.sfxI][0] <= t) {
        const [ct, name, o] = cues[run.sfxI++];
        if (run.sfxBus && (t - ct < .25 || name.startsWith('boom'))) play(name, o, run.sfxBus);
      }
    },
    skip(run) { if (run.sfxBus) { cutBus(run.sfxBus); run.sfxBus = A.ac ? makeBus() : null; } },
    cut(run) { if (run && run.sfxBus) { cutBus(run.sfxBus); run.sfxBus = null; } },
    muted: () => muted,
    setMuted(m) {
      muted = !!m; try { localStorage.setItem('iwc-sfx-muted', muted ? '1' : '0'); } catch (e) {}
      if (A.ac) { const t = A.ac.currentTime; A.master.gain.cancelScheduledValues(t); A.master.gain.setTargetAtTime(muted ? 0 : volume, t, .03); }
      if (!muted) ensure();
    },
    names: () => Object.keys(S),
    // test hook: render one sound offline and return its samples
    async _offline(name, dur = 3, o) {
      const saved = { ...A }, ctx = new OfflineAudioContext(2, Math.ceil(44100 * dur), 44100);
      build(ctx); A.master.gain.value = volume; S[name](.02, A.bus, o || {});
      const buf = await ctx.startRendering(); Object.assign(A, saved); return [buf.getChannelData(0), buf.getChannelData(1)];
    }
  };
})();
