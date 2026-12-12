// ASTRAL REQUIEM — procedural audio (Web Audio, zero external requests).
// Audio is last-priority per the quantity-override declaration: this is the
// honest fallback floor — one looping ambient score whose mode/timbre shifts
// per chapter ( tenser for bosses ), plus a full set of synthesized SFX.
// Hooks are synchronous and safe to call before the first user gesture:
// the AudioContext is only created/resumed after real user activation,
// honouring browser autoplay policy. Volume + mute are real gain nodes.
window.AR = window.AR || {};
(function () {
  'use strict';

  var ctx = null;          // AudioContext, created after first gesture
  var master = null;       // master gain (mute lives here)
  var musicGain = null;    // music bus
  var sfxGain = null;      // sfx bus
  var noiseBuf = null;     // shared white-noise buffer
  var gestureArmed = false;

  var volumes = { music: 0.55, sfx: 0.8 };
  var muted = false;
  try {
    var saved = window.localStorage && localStorage.getItem('ar-audio');
    if (saved) {
      var parsed = JSON.parse(saved);
      if (typeof parsed.music === 'number') volumes.music = clamp01(parsed.music);
      if (typeof parsed.sfx === 'number') volumes.sfx = clamp01(parsed.sfx);
      muted = !!parsed.muted;
    }
  } catch (e) { /* storage unavailable: defaults stand */ }

  function clamp01(v) { return Math.max(0, Math.min(1, +v || 0)); }
  function persist() {
    try {
      if (window.localStorage) {
        localStorage.setItem('ar-audio', JSON.stringify({
          music: volumes.music, sfx: volumes.sfx, muted: muted
        }));
      }
    } catch (e) { /* non-fatal */ }
  }
  function applyGains() {
    if (!ctx) return;
    var t = ctx.currentTime;
    master.gain.setTargetAtTime(muted ? 0 : 1, t, 0.03);
    musicGain.gain.setTargetAtTime(volumes.music * 0.5, t, 0.05);
    sfxGain.gain.setTargetAtTime(volumes.sfx, t, 0.03);
  }

  function hasActivation() {
    // True once the user has interacted with the page (click/key/tap).
    if (navigator.userActivation) return !!navigator.userActivation.hasBeenActive;
    return gestureSeen;
  }
  var gestureSeen = false;

  function createContext() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;                       // no audio: stay silent, never crash
    try { ctx = new AC(); } catch (e) { ctx = null; return false; }
    master = ctx.createGain();
    musicGain = ctx.createGain();
    sfxGain = ctx.createGain();
    // Gentle glue compressor so stacked hits never clip harshly.
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 6;
    musicGain.connect(master); sfxGain.connect(master);
    master.connect(comp); comp.connect(ctx.destination);
    var len = ctx.sampleRate * 1.2;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    applyGains();
    if (musicWanted) startSequencer();
    return true;
  }

  function armGesture() {
    if (gestureArmed) return;
    gestureArmed = true;
    var unlock = function () {
      gestureSeen = true;
      createContext();
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
      window.removeEventListener('touchstart', unlock, true);
    };
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
    window.addEventListener('touchstart', unlock, true);
  }

  // ---- synthesis primitives -------------------------------------------------
  function tone(freq, dur, opts) {
    if (!ctx) return;
    opts = opts || {};
    var t0 = ctx.currentTime + (opts.delay || 0);
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (opts.slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.slideTo), t0 + dur);
    if (opts.detune) osc.detune.value = opts.detune;
    var peak = opts.gain != null ? opts.gain : 0.2;
    var atk = opts.attack != null ? opts.attack : 0.008;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    var node = g;
    if (opts.filter) {
      var f = ctx.createBiquadFilter();
      f.type = opts.filter; f.frequency.value = opts.filterFreq || 1200;
      if (opts.filterSlide) f.frequency.exponentialRampToValueAtTime(opts.filterSlide, t0 + dur);
      f.Q.value = opts.q || 0.8;
      osc.connect(f); f.connect(g); node = g;
    } else {
      osc.connect(g);
    }
    node.connect(opts.bus === 'music' ? musicGain : sfxGain);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, opts) {
    if (!ctx || !noiseBuf) return;
    opts = opts || {};
    var t0 = ctx.currentTime + (opts.delay || 0);
    var src = ctx.createBufferSource();
    src.buffer = noiseBuf; src.loop = true;
    src.playbackRate.value = opts.rate || 1;
    var f = ctx.createBiquadFilter();
    f.type = opts.filter || 'bandpass';
    f.frequency.setValueAtTime(opts.freq || 1200, t0);
    if (opts.slideTo) f.frequency.exponentialRampToValueAtTime(Math.max(40, opts.slideTo), t0 + dur);
    f.Q.value = opts.q || 0.9;
    var g = ctx.createGain();
    var peak = opts.gain != null ? opts.gain : 0.15;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + (opts.attack || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(opts.bus === 'music' ? musicGain : sfxGain);
    src.start(t0, Math.random() * 0.8); src.stop(t0 + dur + 0.05);
  }

  function arp(notes, step, opts) {
    opts = opts || {};
    notes.forEach(function (fq, i) {
      tone(fq, opts.dur || 0.35, {
        type: opts.type || 'triangle', gain: opts.gain || 0.16,
        delay: (opts.delay || 0) + i * step, attack: 0.01,
        filter: 'lowpass', filterFreq: opts.filterFreq || 3800
      });
    });
  }
  var N = { // equal-temperament helper anchor notes (Hz)
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0, C6: 1046.5, E6: 1318.5
  };

  // ---- SFX catalogue ---------------------------------------------------------
  // Material language (§105): metal UI = short bright tick, cards = paper
  // slide + soft magic, weapons = sharp whoosh/impact, crystal = glassy
  // partials, void = low inward pull, nature = leafy breath + warm sine.
  var SFX = {
    click: function () { tone(1900, 0.06, { type: 'square', gain: 0.05, filter: 'highpass', filterFreq: 900 }); tone(740, 0.09, { type: 'triangle', gain: 0.1 }); },
    hover: function () { tone(1320, 0.05, { type: 'sine', gain: 0.035 }); },
    select: function () { arp([N.E5, N.A5], 0.05, { gain: 0.1, dur: 0.22 }); },
    error: function () { tone(196, 0.18, { type: 'sawtooth', gain: 0.09, slideTo: 147, filter: 'lowpass', filterFreq: 900 }); },
    card: function () { noise(0.16, { freq: 2400, slideTo: 900, gain: 0.12, q: 0.6 }); tone(N.A4, 0.2, { type: 'triangle', gain: 0.07, delay: 0.03 }); },
    draw: function () { noise(0.13, { freq: 1600, slideTo: 3200, gain: 0.1, q: 0.7 }); tone(N.E5, 0.14, { gain: 0.05, delay: 0.05 }); },
    discard: function () { noise(0.14, { freq: 2000, slideTo: 700, gain: 0.09, q: 0.6 }); },
    exhaust: function () { noise(0.4, { freq: 900, slideTo: 180, gain: 0.12, filter: 'lowpass' }); tone(220, 0.4, { type: 'sawtooth', gain: 0.05, slideTo: 55, filter: 'lowpass', filterFreq: 700 }); },
    hit: function () { noise(0.12, { freq: 3200, slideTo: 500, gain: 0.2, q: 0.5 }); tone(160, 0.16, { type: 'triangle', gain: 0.22, slideTo: 70 }); },
    sword: function () { noise(0.18, { freq: 4200, slideTo: 900, gain: 0.16, q: 2.2 }); tone(2480, 0.1, { type: 'square', gain: 0.03, delay: 0.09 }); },
    heavy: function () { noise(0.3, { freq: 1400, slideTo: 160, gain: 0.26, filter: 'lowpass' }); tone(98, 0.38, { type: 'triangle', gain: 0.3, slideTo: 49 }); tone(65, 0.4, { gain: 0.22, delay: 0.02 }); },
    magic: function () { arp([N.C5, N.E5, N.G5, N.C6], 0.045, { gain: 0.1, dur: 0.4 }); noise(0.3, { freq: 3600, slideTo: 5200, gain: 0.04, q: 3 }); },
    fire: function () { noise(0.45, { freq: 700, slideTo: 240, gain: 0.2, filter: 'lowpass', attack: 0.05 }); tone(180, 0.4, { type: 'sawtooth', gain: 0.05, slideTo: 90, filter: 'lowpass', filterFreq: 600 }); },
    frost: function () { arp([N.E6, N.C6, N.G5], 0.06, { gain: 0.09, dur: 0.5, type: 'sine' }); noise(0.35, { freq: 5200, slideTo: 6800, gain: 0.05, q: 4 }); },
    void: function () { tone(392, 0.55, { type: 'sawtooth', gain: 0.08, slideTo: 49, filter: 'lowpass', filterFreq: 1400, filterSlide: 200 }); noise(0.5, { freq: 1600, slideTo: 120, gain: 0.1, q: 1.4 }); },
    nature: function () { noise(0.4, { freq: 900, slideTo: 1600, gain: 0.06, q: 0.5, attack: 0.09 }); arp([N.E4, N.G4, N.B4], 0.09, { gain: 0.09, dur: 0.5 }); },
    block: function () { tone(520, 0.22, { type: 'triangle', gain: 0.16 }); tone(780, 0.3, { gain: 0.1, delay: 0.04 }); noise(0.1, { freq: 2600, gain: 0.05, q: 2 }); },
    shieldBreak: function () { noise(0.3, { freq: 3800, slideTo: 800, gain: 0.2, q: 0.8 }); arp([1568, 1175, 880], 0.04, { gain: 0.08, dur: 0.3 }); },
    hurt: function () { tone(233, 0.22, { type: 'sawtooth', gain: 0.13, slideTo: 155, filter: 'lowpass', filterFreq: 1100 }); noise(0.14, { freq: 500, gain: 0.12, filter: 'lowpass' }); },
    heal: function () { arp([N.C5, N.E5, N.G5], 0.1, { gain: 0.11, dur: 0.6 }); tone(N.C4, 0.7, { gain: 0.06, attack: 0.08 }); },
    status: function () { tone(880, 0.25, { type: 'triangle', gain: 0.1, slideTo: 587 }); noise(0.2, { freq: 2800, slideTo: 1400, gain: 0.05, q: 2.5 }); },
    constellation: function () { tone(N.A5, 0.4, { gain: 0.12 }); tone(N.E6, 0.5, { gain: 0.07, delay: 0.06 }); noise(0.25, { freq: 5000, gain: 0.03, q: 5 }); },
    resonance: function () { arp([N.C5, N.E5, N.G5, N.C6], 0.08, { gain: 0.15, dur: 0.8 }); tone(N.C3, 1.0, { type: 'triangle', gain: 0.14, attack: 0.02 }); noise(0.6, { freq: 2400, slideTo: 4800, gain: 0.05, q: 2 }); },
    resonanceRare: function () {
      arp([N.G4, N.C5, N.E5, N.G5, N.C6, N.E6], 0.09, { gain: 0.16, dur: 1.1 });
      tone(N.C3, 1.6, { type: 'triangle', gain: 0.16, attack: 0.03 });
      tone(N.G3, 1.6, { gain: 0.1, delay: 0.1, attack: 0.05 });
      noise(1.0, { freq: 3000, slideTo: 7000, gain: 0.05, q: 3, attack: 0.08 });
    },
    death: function () { tone(330, 0.6, { type: 'sawtooth', gain: 0.11, slideTo: 55, filter: 'lowpass', filterFreq: 1200, filterSlide: 160 }); noise(0.55, { freq: 900, slideTo: 140, gain: 0.14, filter: 'lowpass' }); },
    victory: function () { arp([N.C4, N.E4, N.G4, N.C5, N.E5, N.G5, N.C6], 0.13, { gain: 0.15, dur: 0.9, type: 'triangle' }); tone(N.C3, 1.8, { type: 'triangle', gain: 0.13, delay: 0.5, attack: 0.04 }); },
    defeat: function () { arp([N.A3, N.F3, N.D3, 110], 0.24, { gain: 0.14, dur: 0.9, type: 'triangle' }); tone(55, 2.0, { gain: 0.12, delay: 0.4, attack: 0.06 }); },
    coin: function () { tone(2093, 0.09, { type: 'square', gain: 0.045 }); tone(2637, 0.16, { type: 'square', gain: 0.04, delay: 0.055 }); },
    potion: function () { noise(0.3, { freq: 600, slideTo: 1500, gain: 0.09, q: 1.2, attack: 0.04 }); arp([N.G4, N.C5], 0.12, { gain: 0.09, dur: 0.4 }); },
    turn: function () { tone(N.G4, 0.16, { type: 'triangle', gain: 0.1 }); tone(N.C5, 0.24, { gain: 0.1, delay: 0.09 }); },
    relic: function () { arp([N.E5, N.G5, N.C6], 0.09, { gain: 0.13, dur: 0.8 }); tone(N.C4, 0.9, { type: 'triangle', gain: 0.08 }); },
    chest: function () { noise(0.25, { freq: 400, slideTo: 900, gain: 0.1, filter: 'lowpass' }); arp([N.C5, N.E5, N.G5, N.C6], 0.07, { gain: 0.11, dur: 0.6, delay: 0.15 }); },
    boss: function () { tone(65.4, 1.4, { type: 'sawtooth', gain: 0.16, filter: 'lowpass', filterFreq: 500, attack: 0.05 }); tone(98, 1.4, { type: 'sawtooth', gain: 0.1, delay: 0.12, filter: 'lowpass', filterFreq: 700 }); noise(0.9, { freq: 300, slideTo: 90, gain: 0.12, filter: 'lowpass', attack: 0.06 }); },
    achievement: function () { arp([N.G5, N.C6, N.E6], 0.08, { gain: 0.12, dur: 0.7 }); },
    upgrade: function () { noise(0.18, { freq: 3400, slideTo: 1200, gain: 0.12, q: 2 }); arp([N.C5, N.G5], 0.08, { gain: 0.11, dur: 0.5, delay: 0.1 }); },
    summon: function () { arp([N.E4, N.B4, N.E5], 0.1, { gain: 0.11, dur: 0.7 }); noise(0.5, { freq: 800, slideTo: 2000, gain: 0.05, q: 1, attack: 0.08 }); },
    map: function () { noise(0.22, { freq: 1100, slideTo: 1800, gain: 0.07, q: 0.5 }); tone(N.D5, 0.18, { gain: 0.05, delay: 0.06 }); },
    // Round 6: every name the engine/UI actually calls now has a voice.
    start: function () { arp([N.C4, N.G4, N.C5, N.E5], 0.09, { gain: 0.14, dur: 0.7 }); tone(N.C3, 1.0, { type: 'triangle', gain: 0.1, attack: 0.03 }); },
    event: function () { arp([N.A4, N.C5, N.F4], 0.11, { gain: 0.1, dur: 0.55 }); noise(0.3, { freq: 1800, slideTo: 2600, gain: 0.03, q: 2 }); },
    bossPhase: function () { tone(49, 0.9, { type: 'sawtooth', gain: 0.18, slideTo: 98, filter: 'lowpass', filterFreq: 600, filterSlide: 1600 }); noise(0.7, { freq: 240, slideTo: 1200, gain: 0.12, filter: 'lowpass', attack: 0.08 }); arp([N.G3, 311, N.G4], 0.12, { gain: 0.1, dur: 0.6, type: 'sawtooth' }); },
    buy: function () { tone(2093, 0.09, { type: 'square', gain: 0.05 }); tone(2637, 0.18, { type: 'square', gain: 0.045, delay: 0.06 }); noise(0.12, { freq: 3000, gain: 0.04, q: 1.5, delay: 0.02 }); },
    denied: function () { tone(147, 0.16, { type: 'square', gain: 0.07, filter: 'lowpass', filterFreq: 800 }); tone(139, 0.2, { type: 'square', gain: 0.07, delay: 0.12, filter: 'lowpass', filterFreq: 800 }); },
    enemy: function () { tone(110, 0.3, { type: 'sawtooth', gain: 0.09, slideTo: 82, filter: 'lowpass', filterFreq: 900 }); noise(0.2, { freq: 700, slideTo: 300, gain: 0.08, filter: 'lowpass' }); },
    energy: function () { arp([N.G5, N.C6], 0.05, { gain: 0.09, dur: 0.35 }); noise(0.18, { freq: 4200, slideTo: 6000, gain: 0.03, q: 4 }); },
    power: function () { tone(N.C4, 0.7, { type: 'triangle', gain: 0.12, attack: 0.06 }); arp([N.E4, N.G4, N.C5], 0.1, { gain: 0.1, dur: 0.7, delay: 0.05 }); },
    treasure: function () { noise(0.22, { freq: 380, slideTo: 950, gain: 0.1, filter: 'lowpass' }); arp([N.C5, N.E5, N.G5, N.C6, N.E6], 0.07, { gain: 0.11, dur: 0.7, delay: 0.14 }); },
    shop: function () { arp([N.E5, N.G5, N.E5], 0.08, { gain: 0.08, dur: 0.4 }); tone(2093, 0.12, { type: 'square', gain: 0.03, delay: 0.16 }); },
    camp: function () { noise(0.6, { freq: 500, slideTo: 300, gain: 0.05, filter: 'lowpass', attack: 0.12 }); arp([N.E4, N.G4, N.C5], 0.16, { gain: 0.08, dur: 0.8 }); },
    selectCard: function () { noise(0.1, { freq: 2600, slideTo: 3400, gain: 0.07, q: 0.8 }); tone(N.E5, 0.12, { gain: 0.06, delay: 0.02 }); }
  };

  // 16 constellation resonances, one short motif each: distinct root,
  // interval contour and timbre per attribute family (solar bright major,
  // lunar glassy minor, void low inward, nature warm pentatonic, astral
  // wide bells). Played via play('resonance:<id>') from the engine.
  var RESO_MOTIFS = {
    solar_trinity:    { root: N.C5, steps: [0, 4, 7, 12], wave: 'triangle', step: 0.07 },
    lunar_trinity:    { root: N.A4, steps: [0, 3, 7, 12], wave: 'sine', step: 0.09 },
    void_trinity:     { root: 220,  steps: [0, 6, 1, -5], wave: 'sawtooth', step: 0.1 },
    verdant_trinity:  { root: N.E4, steps: [0, 4, 7, 11], wave: 'sine', step: 0.1 },
    astral_trinity:   { root: N.G4, steps: [0, 7, 12, 19], wave: 'triangle', step: 0.08 },
    eclipse:          { root: N.C5, steps: [12, 7, 3, 0, -5], wave: 'triangle', step: 0.09 },
    dawn:             { root: N.D4, steps: [0, 4, 7, 9, 12], wave: 'triangle', step: 0.08 },
    dusk:             { root: N.F4, steps: [12, 9, 5, 0], wave: 'sine', step: 0.1 },
    singularity:      { root: 196,  steps: [0, 1, 6, 0], wave: 'sawtooth', step: 0.07 },
    genesis:          { root: N.C4, steps: [0, 7, 4, 12], wave: 'sine', step: 0.09 },
    celestial_storm:  { root: N.G4, steps: [12, 7, 14, 10, 19], wave: 'square', step: 0.05 },
    blood_moon:       { root: 233,  steps: [0, 3, 2, 7], wave: 'triangle', step: 0.11 },
    wild_growth:      { root: N.E4, steps: [0, 2, 4, 7, 9], wave: 'sine', step: 0.08 },
    supernova:        { root: N.C5, steps: [0, 12, 7, 16, 24], wave: 'triangle', step: 0.06 },
    twilight:         { root: N.A3, steps: [0, 3, 10, 7], wave: 'sine', step: 0.1 },
    harmony:          { root: N.G4, steps: [0, 4, 7], wave: 'triangle', step: 0.09 }
  };
  Object.keys(RESO_MOTIFS).forEach(function (id) {
    var m = RESO_MOTIFS[id];
    SFX['resonance:' + id] = function () {
      m.steps.forEach(function (semiStep, i) {
        tone(m.root * Math.pow(2, semiStep / 12), 0.65, {
          type: m.wave, gain: 0.13, delay: i * m.step, attack: 0.012,
          filter: 'lowpass', filterFreq: m.wave === 'sawtooth' ? 1400 : 4200
        });
      });
      tone(m.root / 2, 0.9, { type: 'triangle', gain: 0.1, attack: 0.03 });
      noise(0.45, { freq: 2600, slideTo: 5200, gain: 0.035, q: 2.5, attack: 0.04 });
    };
  });
  // Friendly aliases so UI/engine call-sites can use domain words.
  var ALIAS = {
    play: 'card', playCard: 'card', attack: 'hit', damage: 'hit',
    shield: 'block', guard: 'block', buff: 'status', debuff: 'status',
    star: 'constellation', fill: 'constellation', rare: 'resonanceRare',
    kill: 'death', win: 'victory', lose: 'defeat', gold: 'coin',
    endTurn: 'turn', newTurn: 'turn', button: 'click', ui: 'click'
  };
  var lastPlayed = {};   // throttle identical spam (hover/draw bursts)
  function play(name) {
    try {
      if (!name) return;
      var key = SFX[name] ? name : ALIAS[name];
      if (!key || !SFX[key]) return;
      if (!ctx) { armGesture(); if (hasActivation()) createContext(); if (!ctx) return; }
      if (ctx.state === 'suspended') ctx.resume();
      var now = performance.now();
      var minGap = key === 'hover' ? 70 : 28;
      if (lastPlayed[key] && now - lastPlayed[key] < minGap) return;
      lastPlayed[key] = now;
      SFX[key]();
    } catch (e) { /* audio must never break gameplay */ }
  }

  // ---- ambient score ---------------------------------------------------------
  // One looping generative score. Chapter changes root/mode/tempo/timbre:
  //  1 Dawn Sanctum  — warm D dorian, slow plucks
  //  2 Lunar Maze    — cool A aeolian, glassy sine arp
  //  3 Hollow Abyss  — low C phrygian, dark saw pads
  //  4 Shattered Sky — bright G lydian, wide bells
  // menu/camp/shop reuse the same engine slower & sparser; boss = faster,
  // minor, with a heartbeat drum and denser arp. Chords are i–VI–III–VII
  // style progressions voiced as root/fifth pad + sparse melody from scale.
  // Each chapter is its own score: mode, progression, bass figure, arp
  // instrument and tempo all differ so chapters are identifiable by ear.
  //  1 Dawn Sanctum  D dorian, warm plucked triangle, walking bass
  //  2 Lunar Maze    A aeolian, glassy sine bells, sparse half-note bass
  //  3 Hollow Abyss  C phrygian, dark saw pads, low pulsing bass
  //  4 Shattered Sky G lydian, wide square bells, rising bass line
  var SCENES = {
    menu:  { root: 146.83, scale: [0, 2, 3, 7, 9],  tempo: 62,  wave: 'triangle', bright: 1600, density: 0.35, chords: [0, -4, 3, -2], bass: [0, null, 7, null], arpWave: 'triangle' },
    camp:  { root: 164.81, scale: [0, 2, 4, 7, 9],  tempo: 56,  wave: 'sine',     bright: 1200, density: 0.3,  chords: [0, 5, -3, 7],  bass: [0, null, null, 7], arpWave: 'sine' },
    shop:  { root: 196.0,  scale: [0, 2, 4, 7, 11], tempo: 74,  wave: 'triangle', bright: 2200, density: 0.45, chords: [0, 7, 5, 7],   bass: [0, 7, 0, 7],       arpWave: 'triangle' },
    1:     { root: 146.83, scale: [0, 2, 3, 7, 9],  tempo: 72,  wave: 'triangle', bright: 2000, density: 0.5,  chords: [0, -4, 3, -2], bass: [0, 7, 12, 7],      arpWave: 'triangle' },
    2:     { root: 220.0,  scale: [0, 2, 3, 7, 8],  tempo: 78,  wave: 'sine',     bright: 2800, density: 0.55, chords: [0, -2, -4, 3], bass: [0, null, 3, null], arpWave: 'sine' },
    3:     { root: 130.81, scale: [0, 1, 3, 7, 8],  tempo: 66,  wave: 'sawtooth', bright: 900,  density: 0.5,  chords: [0, 1, 0, -4],  bass: [0, 0, 1, 0],       arpWave: 'triangle' },
    4:     { root: 196.0,  scale: [0, 2, 4, 6, 11], tempo: 84,  wave: 'triangle', bright: 3400, density: 0.6,  chords: [0, 2, 7, 11],  bass: [0, 4, 7, 11],      arpWave: 'square' }
  };
  var musicWanted = false;
  var musicScene = 'menu';
  var musicBoss = false;
  var seqTimer = null;
  var step = 0;
  var rngState = 987654321;
  function rand() { // deterministic-ish LCG: melody varies, never jarring
    rngState = (rngState * 1103515245 + 12345) & 0x7fffffff;
    return rngState / 0x7fffffff;
  }
  function semi(freq, n) { return freq * Math.pow(2, n / 12); }

  function scheduleStep() {
    if (!ctx || !musicWanted) return;
    var sc = SCENES[musicScene] || SCENES.menu;
    var bar = Math.floor(step / 8) % 4;
    var beat = step % 8;
    var chordRoot = semi(sc.root, (sc.chords || [0, -4, 3, -2])[bar]);
    var bus = { bus: 'music' };
    if (beat === 0) {
      // Pad: root + fifth + octave, slow attack, one bar long.
      var barDur = 60 / (sc.tempo * (musicBoss ? 1.35 : 1)) * 4;
      [0, 7, 12].forEach(function (iv, i) {
        tone(semi(chordRoot, iv), barDur * 1.05, {
          type: sc.wave, gain: i === 0 ? 0.11 : 0.055, attack: barDur * 0.3,
          filter: 'lowpass', filterFreq: sc.bright, bus: 'music',
          detune: i === 2 ? 4 : 0
        });
      });
      tone(chordRoot / 2, barDur, { type: 'sine', gain: 0.12, attack: 0.05, bus: 'music' });
    }
    // Per-chapter bass figure (quarter-note slots across the bar).
    if (beat % 2 === 0 && sc.bass) {
      var bassIv = sc.bass[(beat / 2) % 4];
      if (bassIv != null && beat !== 0) {
        tone(semi(chordRoot, bassIv) / 2, 0.5, {
          type: sc.wave === 'sawtooth' ? 'sawtooth' : 'triangle',
          gain: 0.09, attack: 0.02, filter: 'lowpass',
          filterFreq: Math.min(sc.bright, 1100), bus: 'music'
        });
      }
    }
    // Sparse bell/pluck melody drawn from the scene scale, chapter timbre.
    var density = sc.density * (musicBoss ? 1.5 : 1);
    if (beat % 2 === 0 && rand() < density) {
      var deg = sc.scale[Math.floor(rand() * sc.scale.length)];
      var oct = rand() < 0.3 ? 24 : 12;
      tone(semi(chordRoot, deg + oct), 1.1, {
        type: sc.arpWave || 'triangle',
        gain: sc.arpWave === 'square' ? 0.04 : 0.075, attack: 0.01, filter: 'lowpass',
        filterFreq: sc.bright * 1.6, bus: 'music'
      });
    }
    if (musicBoss) {
      // Boss layer over the chapter score: war drum (kick + noise snap),
      // low minor ostinato and a tritone tick — same chapter, darker.
      if (beat === 0 || beat === 3 || beat === 4 || beat === 6) {
        tone(58, 0.24, { type: 'sine', gain: 0.26, slideTo: 38, bus: 'music' });
      }
      if (beat === 2 || beat === 6) {
        noise(0.09, { freq: 1800, slideTo: 700, gain: 0.05, q: 0.8, bus: 'music' });
      }
      if (beat % 2 === 0) {
        tone(chordRoot / 2, 0.34, {
          type: 'sawtooth', gain: 0.07, attack: 0.015,
          filter: 'lowpass', filterFreq: 520, bus: 'music'
        });
      }
      if (beat % 2 === 1) {
        tone(semi(chordRoot, 6 + 12), 0.3, { type: 'square', gain: 0.02, filter: 'lowpass', filterFreq: 1600, bus: 'music' });
      }
    }
    void bus;
    step++;
  }
  function startSequencer() {
    if (seqTimer || !ctx) return;
    var tick = function () {
      var sc = SCENES[musicScene] || SCENES.menu;
      var eighth = 60000 / (sc.tempo * (musicBoss ? 1.35 : 1)) / 2;
      scheduleStep();
      seqTimer = setTimeout(tick, eighth);
    };
    tick();
  }
  function stopSequencer() {
    if (seqTimer) { clearTimeout(seqTimer); seqTimer = null; }
  }

  function normalizeScene(chapter) {
    if (chapter == null) return 'menu';
    if (typeof chapter === 'string') {
      var s = chapter.toLowerCase();
      if (SCENES[s]) return s;
      var n = parseInt(s, 10);
      if (n >= 1 && n <= 4) return n;
      if (n === 0) return 1;
      return 'menu';
    }
    var c = Math.round(chapter);
    if (c >= 0 && c <= 3) return c + 1;   // accept 0-based chapter index
    if (c === 4) return 4;
    return 'menu';
  }

  // ---- public API --------------------------------------------------------------
  AR.Audio = {
    // Safe to call repeatedly and before any gesture: arms the unlock
    // listeners, and creates the context immediately only if the user has
    // already activated the page.
    init: function () {
      try {
        armGesture();
        if (hasActivation()) createContext();
        if (ctx && ctx.state === 'suspended') ctx.resume();
      } catch (e) { /* silent */ }
      return !!ctx;
    },
    play: play,
    // music(chapter, boss): chapter 0-3 or 1-4, or 'menu'|'camp'|'shop'.
    music: function (chapter, boss) {
      musicScene = normalizeScene(chapter);
      musicBoss = !!boss;
      musicWanted = true;
      step = 0;
      try {
        armGesture();
        if (!ctx && hasActivation()) createContext();
        if (ctx) { if (ctx.state === 'suspended') ctx.resume(); startSequencer(); }
      } catch (e) { /* silent */ }
    },
    stopMusic: function () { musicWanted = false; stopSequencer(); },
    // setVolume(music, sfx) with 0..1 values; either may be omitted, or
    // pass one object {music, sfx}. Real gain nodes, persisted for settings.
    setVolume: function (music, sfx) {
      if (music && typeof music === 'object') { sfx = music.sfx; music = music.music; }
      if (typeof music === 'number') volumes.music = clamp01(music);
      if (typeof sfx === 'number') volumes.sfx = clamp01(sfx);
      applyGains(); persist();
      return { music: volumes.music, sfx: volumes.sfx };
    },
    getVolume: function () { return { music: volumes.music, sfx: volumes.sfx }; },
    volumes: volumes,
    mute: function (flag) {
      muted = flag == null ? !muted : !!flag;
      applyGains(); persist();
      return muted;
    },
    isMuted: function () { return muted; },
    // Introspection for settings/acceptance checks.
    sfxNames: Object.keys(SFX),
    resonanceMotifs: Object.keys(RESO_MOTIFS),
    isReady: function () { return !!ctx; }
  };
})();
