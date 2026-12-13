// ASTRAL REQUIEM — procedural audio (Web Audio, zero external requests).
// Audio is last-priority per the quantity-override declaration: this is the
// honest fallback floor — one looping ambient score whose mode/timbre shifts
// per chapter ( tenser for bosses ), plus a full set of synthesized SFX.
// Hooks are synchronous and safe to call before the first user gesture:
// the AudioContext is only created/resumed after real user activation,
// honouring browser autoplay policy. Volume + mute are real gain nodes.
// Three independent volume channels: music (the score), sfx, and ambient
// (a scene-tinted environment bed under the score, M-562) — each with its
// own gain node into the master bus, persisted together in 'ar-audio'.
window.AR = window.AR || {};
(function () {
  'use strict';

  var ctx = null;          // AudioContext, created after first gesture
  var master = null;       // master gain (mute lives here)
  var musicGain = null;    // music bus (the score)
  var sfxGain = null;      // sfx bus
  var ambientGain = null;  // ambient bus (environment bed, independent of music)
  var noiseBuf = null;     // shared white-noise buffer
  var gestureArmed = false;
  var contextFactory = null; // test hook: inject an OfflineAudioContext

  var volumes = { master: 1, music: 0.55, sfx: 0.8, ambient: 0.6 };
  var muted = false;
  try {
    var saved = window.localStorage && localStorage.getItem('ar-audio');
    if (saved) {
      var parsed = JSON.parse(saved);
      if (typeof parsed.master === 'number') volumes.master = clamp01(parsed.master);
      if (typeof parsed.music === 'number') volumes.music = clamp01(parsed.music);
      if (typeof parsed.sfx === 'number') volumes.sfx = clamp01(parsed.sfx);
      // Older saves have no ambient channel: the default above stands.
      if (typeof parsed.ambient === 'number') volumes.ambient = clamp01(parsed.ambient);
      muted = !!parsed.muted;
    }
  } catch (e) { /* storage unavailable: defaults stand */ }

  function clamp01(v) { return Math.max(0, Math.min(1, +v || 0)); }
  function persist() {
    try {
      if (window.localStorage) {
        localStorage.setItem('ar-audio', JSON.stringify({
          master: volumes.master, music: volumes.music, sfx: volumes.sfx, ambient: volumes.ambient, muted: muted
        }));
      }
    } catch (e) { /* non-fatal */ }
  }
  function applyGains() {
    if (!ctx) return;
    var t = ctx.currentTime;
    master.gain.setTargetAtTime(muted ? 0 : volumes.master, t, 0.03);
    musicGain.gain.setTargetAtTime(volumes.music * 0.85, t, 0.05);
    sfxGain.gain.setTargetAtTime(volumes.sfx, t, 0.03);
    ambientGain.gain.setTargetAtTime(volumes.ambient * 0.5, t, 0.05);
  }
  function isOffline() { return !!(ctx && ctx.startRendering); }
  function resumeCtx() {
    // OfflineAudioContext.resume() is a render checkpoint, not an unlock:
    // never call it outside startRendering().
    if (ctx && ctx.state === 'suspended' && !isOffline()) ctx.resume();
  }

  function hasActivation() {
    // True once the user has interacted with the page (click/key/tap).
    if (navigator.userActivation) return !!navigator.userActivation.hasBeenActive;
    return gestureSeen;
  }
  var gestureSeen = false;

  function createContext() {
    if (ctx) { resumeCtx(); return true; }
    if (contextFactory) {
      try { ctx = contextFactory(); } catch (e) { ctx = null; return false; }
      if (!ctx) return false;
    } else {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;                     // no audio: stay silent, never crash
      try { ctx = new AC(); } catch (e) { ctx = null; return false; }
    }
    master = ctx.createGain();
    musicGain = ctx.createGain();
    sfxGain = ctx.createGain();
    ambientGain = ctx.createGain();
    // Seed exact levels before connecting so the first notes do not blast
    // through the gain nodes' default value of 1 while ramps settle.
    master.gain.value = muted ? 0 : volumes.master;
    musicGain.gain.value = volumes.music * 0.85;
    sfxGain.gain.value = volumes.sfx;
    ambientGain.gain.value = volumes.ambient * 0.5;
    // Gentle glue compressor so stacked hits never clip harshly.
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 6;
    musicGain.connect(master); sfxGain.connect(master); ambientGain.connect(master);
    master.connect(comp); comp.connect(ctx.destination);
    var len = ctx.sampleRate * 1.2;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    applyGains();
    if (musicWanted) { startSequencer(); startAmbient(); }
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
  var sfxJitter = 0; // per-play detune set by play() for repeat-prone SFX
  function tone(freq, dur, opts) {
    if (!ctx) return;
    opts = opts || {};
    if (sfxJitter && opts.bus !== 'music' && opts.bus !== 'ambient') freq = freq * (1 + sfxJitter);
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
    // opts.hold (0..1): sustain at peak until that fraction of dur before
    // decaying — pads need it, or the exponential decay leaves the second
    // half of every bar near-silent (offline render: 20%+ silent windows).
    if (opts.hold) g.gain.setValueAtTime(Math.max(0.0002, peak), t0 + dur * opts.hold);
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
    node.connect(opts.bus === 'music' ? musicGain : opts.bus === 'ambient' ? ambientGain : sfxGain);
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
    src.connect(f); f.connect(g); g.connect(opts.bus === 'music' ? musicGain : opts.bus === 'ambient' ? ambientGain : sfxGain);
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
    hover: function () { tone(1320, 0.05, { type: 'sine', gain: 0.09 }); },
    select: function () { arp([N.E5, N.A5], 0.05, { gain: 0.1, dur: 0.22 }); },
    error: function () { tone(196, 0.18, { type: 'sawtooth', gain: 0.13, slideTo: 147, filter: 'lowpass', filterFreq: 900 }); },
    card: function () { noise(0.16, { freq: 2400, slideTo: 900, gain: 0.12, q: 0.6 }); tone(N.A4, 0.2, { type: 'triangle', gain: 0.07, delay: 0.03 }); },
    draw: function () { noise(0.13, { freq: 1600, slideTo: 3200, gain: 0.1, q: 0.7 }); tone(N.E5, 0.14, { gain: 0.05, delay: 0.05 }); },
    discard: function () { noise(0.14, { freq: 2000, slideTo: 700, gain: 0.17, q: 0.6 }); },
    exhaust: function () { noise(0.4, { freq: 900, slideTo: 180, gain: 0.16, filter: 'lowpass' }); tone(220, 0.4, { type: 'sawtooth', gain: 0.07, slideTo: 55, filter: 'lowpass', filterFreq: 700 }); },
    hit: function () { noise(0.12, { freq: 3200, slideTo: 500, gain: 0.2, q: 0.5 }); tone(160, 0.16, { type: 'triangle', gain: 0.22, slideTo: 70 }); },
    sword: function () { noise(0.18, { freq: 4200, slideTo: 900, gain: 0.24, q: 2.2 }); tone(2480, 0.1, { type: 'square', gain: 0.05, delay: 0.09 }); },
    heavy: function () { noise(0.3, { freq: 1400, slideTo: 160, gain: 0.26, filter: 'lowpass' }); tone(98, 0.38, { type: 'triangle', gain: 0.3, slideTo: 49 }); tone(65, 0.4, { gain: 0.22, delay: 0.02 }); },
    magic: function () { arp([N.C5, N.E5, N.G5, N.C6], 0.045, { gain: 0.1, dur: 0.4 }); noise(0.3, { freq: 3600, slideTo: 5200, gain: 0.04, q: 3 }); },
    fire: function () { noise(0.45, { freq: 700, slideTo: 240, gain: 0.2, filter: 'lowpass', attack: 0.05 }); tone(180, 0.4, { type: 'sawtooth', gain: 0.05, slideTo: 90, filter: 'lowpass', filterFreq: 600 }); },
    frost: function () { arp([N.E6, N.C6, N.G5], 0.06, { gain: 0.09, dur: 0.5, type: 'sine' }); noise(0.35, { freq: 5200, slideTo: 6800, gain: 0.05, q: 4 }); },
    void: function () { tone(392, 0.55, { type: 'sawtooth', gain: 0.08, slideTo: 49, filter: 'lowpass', filterFreq: 1400, filterSlide: 200 }); noise(0.5, { freq: 1600, slideTo: 120, gain: 0.1, q: 1.4 }); },
    nature: function () { noise(0.4, { freq: 900, slideTo: 1600, gain: 0.06, q: 0.5, attack: 0.09 }); arp([N.E4, N.G4, N.B4], 0.09, { gain: 0.09, dur: 0.5 }); },
    block: function () { tone(520, 0.22, { type: 'triangle', gain: 0.16 }); tone(780, 0.3, { gain: 0.1, delay: 0.04 }); noise(0.1, { freq: 2600, gain: 0.05, q: 2 }); },
    shieldBreak: function () { noise(0.3, { freq: 3800, slideTo: 800, gain: 0.2, q: 0.8 }); arp([1568, 1175, 880], 0.04, { gain: 0.08, dur: 0.3 }); },
    hurt: function () { tone(233, 0.22, { type: 'sawtooth', gain: 0.17, slideTo: 155, filter: 'lowpass', filterFreq: 1100 }); noise(0.14, { freq: 500, gain: 0.15, filter: 'lowpass' }); },
    heal: function () { arp([N.C5, N.E5, N.G5], 0.1, { gain: 0.11, dur: 0.6 }); tone(N.C4, 0.7, { gain: 0.06, attack: 0.08 }); },
    status: function () { tone(880, 0.25, { type: 'triangle', gain: 0.13, slideTo: 587 }); noise(0.2, { freq: 2800, slideTo: 1400, gain: 0.07, q: 2.5 }); },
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
    potion: function () {
      // cork pop, rising bubbles, glass neck clink, then the effect chime
      tone(520, 0.09, { type: 'triangle', gain: 0.16, slideTo: 190 });
      noise(0.07, { freq: 1800, slideTo: 700, gain: 0.1, q: 1.1 });
      [660, 880, 1175].forEach(function (fq, i) {
        tone(fq, 0.14, { gain: 0.055, delay: 0.08 + i * 0.07, slideTo: fq * 1.35 });
      });
      tone(2637, 0.22, { gain: 0.045, delay: 0.05 });
      arp([N.G4, N.C5], 0.12, { gain: 0.09, dur: 0.4, delay: 0.14 });
    },
    turn: function () { tone(N.G4, 0.16, { type: 'triangle', gain: 0.1 }); tone(N.C5, 0.24, { gain: 0.1, delay: 0.09 }); },
    relic: function () { arp([N.E5, N.G5, N.C6], 0.09, { gain: 0.13, dur: 0.8 }); tone(N.C4, 0.9, { type: 'triangle', gain: 0.08 }); },
    chest: function () { noise(0.25, { freq: 400, slideTo: 900, gain: 0.1, filter: 'lowpass' }); arp([N.C5, N.E5, N.G5, N.C6], 0.07, { gain: 0.11, dur: 0.6, delay: 0.15 }); },
    boss: function () { tone(65.4, 1.4, { type: 'sawtooth', gain: 0.16, filter: 'lowpass', filterFreq: 500, attack: 0.05 }); tone(98, 1.4, { type: 'sawtooth', gain: 0.1, delay: 0.12, filter: 'lowpass', filterFreq: 700 }); noise(0.9, { freq: 300, slideTo: 90, gain: 0.12, filter: 'lowpass', attack: 0.06 }); },
    achievement: function () { arp([N.G5, N.C6, N.E6], 0.08, { gain: 0.12, dur: 0.7 }); },
    upgrade: function () { noise(0.18, { freq: 3400, slideTo: 1200, gain: 0.12, q: 2 }); arp([N.C5, N.G5], 0.08, { gain: 0.11, dur: 0.5, delay: 0.1 }); },
    summon: function () { arp([N.E4, N.B4, N.E5], 0.1, { gain: 0.11, dur: 0.7 }); noise(0.5, { freq: 800, slideTo: 2000, gain: 0.05, q: 1, attack: 0.08 }); },
    map: function () {
      noise(0.3, { freq: 1300, slideTo: 2400, gain: 0.09, q: 0.5, attack: 0.04 });
      tone(1568, 0.1, { type: 'square', gain: 0.035, delay: 0.16 });
      tone(N.D5, 0.2, { gain: 0.05, delay: 0.22 });
    },
    // Round 6: every name the engine/UI actually calls now has a voice.
    start: function () { arp([N.C4, N.G4, N.C5, N.E5], 0.09, { gain: 0.14, dur: 0.7 }); tone(N.C3, 1.0, { type: 'triangle', gain: 0.1, attack: 0.03 }); },
    event: function () { arp([N.A4, N.C5, N.F4], 0.11, { gain: 0.1, dur: 0.55 }); noise(0.3, { freq: 1800, slideTo: 2600, gain: 0.03, q: 2 }); },
    bossPhase: function () { tone(49, 0.9, { type: 'sawtooth', gain: 0.18, slideTo: 98, filter: 'lowpass', filterFreq: 600, filterSlide: 1600 }); noise(0.7, { freq: 240, slideTo: 1200, gain: 0.12, filter: 'lowpass', attack: 0.08 }); arp([N.G3, 311, N.G4], 0.12, { gain: 0.1, dur: 0.6, type: 'sawtooth' }); },
    buy: function () {
      // wood counter thock first, then coins scatter and settle on it
      tone(174, 0.15, { type: 'triangle', gain: 0.2, slideTo: 116 });
      noise(0.09, { freq: 650, slideTo: 320, gain: 0.13, filter: 'lowpass' });
      [2093, 2637, 2349, 3136].forEach(function (fq, i) {
        tone(fq, 0.16 - i * 0.02, { type: 'square', gain: 0.045, delay: 0.03 + i * 0.055 });
      });
      noise(0.16, { freq: 3400, slideTo: 2000, gain: 0.035, q: 1.6, delay: 0.05 });
    },
    denied: function () { tone(147, 0.16, { type: 'square', gain: 0.07, filter: 'lowpass', filterFreq: 800 }); tone(139, 0.2, { type: 'square', gain: 0.07, delay: 0.12, filter: 'lowpass', filterFreq: 800 }); },
    enemy: function () { tone(110, 0.3, { type: 'sawtooth', gain: 0.12, slideTo: 82, filter: 'lowpass', filterFreq: 900 }); noise(0.2, { freq: 700, slideTo: 300, gain: 0.1, filter: 'lowpass' }); },
    energy: function () { arp([N.G5, N.C6], 0.05, { gain: 0.09, dur: 0.35 }); noise(0.18, { freq: 4200, slideTo: 6000, gain: 0.03, q: 4 }); },
    power: function () { tone(N.C4, 0.7, { type: 'triangle', gain: 0.12, attack: 0.06 }); arp([N.E4, N.G4, N.C5], 0.1, { gain: 0.1, dur: 0.7, delay: 0.05 }); },
    treasure: function () { noise(0.22, { freq: 380, slideTo: 950, gain: 0.1, filter: 'lowpass' }); arp([N.C5, N.E5, N.G5, N.C6, N.E6], 0.07, { gain: 0.11, dur: 0.7, delay: 0.14 }); },
    shop: function () { arp([N.E5, N.G5, N.E5], 0.08, { gain: 0.08, dur: 0.4 }); tone(2093, 0.12, { type: 'square', gain: 0.03, delay: 0.16 }); },
    camp: function () {
      noise(0.9, { freq: 500, slideTo: 280, gain: 0.055, filter: 'lowpass', attack: 0.14 });
      for (var i = 0; i < 6; i++)
        noise(0.05, { freq: 800 + (i % 3) * 550, gain: 0.05, q: 1.2, delay: 0.08 + i * 0.13 });
      tone(98, 0.3, { type: 'triangle', gain: 0.07, slideTo: 73, delay: 0.3 });
      arp([N.E4, N.G4, N.C5], 0.16, { gain: 0.08, dur: 0.8, delay: 0.1 });
    },
    selectCard: function () { noise(0.1, { freq: 2600, slideTo: 3400, gain: 0.11, q: 0.8 }); tone(N.E5, 0.12, { gain: 0.08, delay: 0.02 }); },
    // Round 20 material voices: parchment, stone, crystal, glass, wood,
    // chain, bell, forge, alchemy, observatory, rift + scene stingers.
    parchment: function () {
      noise(0.3, { freq: 1400, slideTo: 2700, gain: 0.1, q: 0.5, attack: 0.04 });
      noise(0.24, { freq: 2100, slideTo: 900, gain: 0.07, q: 0.6, delay: 0.14 });
      tone(147, 0.16, { type: 'triangle', gain: 0.06, slideTo: 110, delay: 0.3 });
    },
    stone: function () { noise(0.22, { freq: 420, slideTo: 110, gain: 0.24, filter: 'lowpass' }); tone(82, 0.3, { type: 'triangle', gain: 0.26, slideTo: 49 }); noise(0.12, { freq: 900, slideTo: 300, gain: 0.08, delay: 0.05 }); },
    crystal: function () { [2637, 3520, 4186, 5274].forEach(function (fq, i) { tone(fq, 0.42 - i * 0.06, { gain: 0.055, delay: i * 0.035 }); }); noise(0.16, { freq: 5600, slideTo: 7600, gain: 0.045, q: 4 }); },
    glass: function () { tone(2093, 0.3, { gain: 0.07 }); tone(3136, 0.24, { gain: 0.05, delay: 0.04 }); noise(0.1, { freq: 4800, gain: 0.035, q: 3 }); },
    wood: function () { tone(196, 0.14, { type: 'triangle', gain: 0.18, slideTo: 130 }); noise(0.09, { freq: 700, slideTo: 350, gain: 0.12, filter: 'lowpass' }); },
    chain: function () { for (var i = 0; i < 5; i++) tone(1500 + (i % 3) * 420, 0.07, { type: 'square', gain: 0.035, delay: i * 0.055, filter: 'highpass', filterFreq: 900 }); noise(0.3, { freq: 3200, slideTo: 1800, gain: 0.04, q: 2 }); },
    bell: function () { tone(659, 1.5, { gain: 0.13, attack: 0.004 }); tone(988, 1.1, { gain: 0.06 }); tone(1318, 0.7, { gain: 0.04 }); tone(330, 1.8, { type: 'triangle', gain: 0.07, attack: 0.01 }); },
    forge: function () { tone(1568, 0.5, { gain: 0.1 }); tone(2349, 0.34, { gain: 0.06, delay: 0.01 }); noise(0.14, { freq: 3600, slideTo: 1200, gain: 0.14, q: 1.2 }); tone(120, 0.2, { type: 'triangle', gain: 0.16, slideTo: 70 }); },
    alchemy: function () { [392, 523, 659, 784].forEach(function (fq, i) { tone(fq, 0.22, { gain: 0.07, delay: i * 0.09, slideTo: fq * 1.18 }); }); noise(0.55, { freq: 500, slideTo: 1400, gain: 0.05, q: 1.6, attack: 0.08 }); },
    observatory: function () { arp([N.A4, N.E5, N.A5, N.E6], 0.14, { gain: 0.09, dur: 0.9, type: 'sine' }); noise(0.7, { freq: 4200, slideTo: 6400, gain: 0.025, q: 4, attack: 0.1 }); },
    rift: function () { tone(110, 0.8, { type: 'sawtooth', gain: 0.13, slideTo: 440, filter: 'lowpass', filterFreq: 300, filterSlide: 2400 }); tone(466, 0.7, { type: 'sawtooth', gain: 0.06, delay: 0.1, slideTo: 58, filter: 'lowpass', filterFreq: 1600 }); noise(0.75, { freq: 2400, slideTo: 160, gain: 0.11, q: 1.6 }); },
    bossIntro: function () { tone(49, 1.6, { type: 'sawtooth', gain: 0.18, filter: 'lowpass', filterFreq: 420, attack: 0.04 }); tone(73.4, 1.5, { type: 'sawtooth', gain: 0.11, delay: 0.16, filter: 'lowpass', filterFreq: 600 }); tone(58, 0.3, { gain: 0.28, slideTo: 36, delay: 0.42 }); tone(58, 0.36, { gain: 0.3, slideTo: 34, delay: 0.86 }); arp([N.A3, 311, N.E4], 0.16, { gain: 0.1, dur: 0.9, type: 'sawtooth', delay: 0.5 }); noise(1.1, { freq: 260, slideTo: 80, gain: 0.11, filter: 'lowpass', attack: 0.08 }); },
    chapter: function () { noise(0.9, { freq: 600, slideTo: 2200, gain: 0.05, q: 0.7, attack: 0.22 }); arp([N.D4, N.A4, N.D5, N.F5 || 698.5], 0.17, { gain: 0.11, dur: 1.0, delay: 0.12 }); tone(N.D3, 1.4, { type: 'triangle', gain: 0.1, attack: 0.06 }); },
    curse: function () { tone(233, 0.65, { type: 'sawtooth', gain: 0.1, slideTo: 116, filter: 'lowpass', filterFreq: 900 }); tone(247, 0.6, { type: 'sawtooth', gain: 0.07, delay: 0.07, slideTo: 123, filter: 'lowpass', filterFreq: 800 }); noise(0.5, { freq: 1100, slideTo: 300, gain: 0.07, q: 1.4 }); },
    buff: function () { arp([N.G4, N.C5, N.E5], 0.07, { gain: 0.11, dur: 0.5 }); noise(0.3, { freq: 2400, slideTo: 4200, gain: 0.04, q: 2 }); },
    debuff: function () { arp([N.E5, N.C5, N.G4], 0.09, { gain: 0.1, dur: 0.55, type: 'sine' }); tone(196, 0.5, { type: 'triangle', gain: 0.08, slideTo: 147 }); },
    shieldGain: function () { tone(392, 0.4, { type: 'triangle', gain: 0.12, attack: 0.03 }); tone(587, 0.45, { gain: 0.09, delay: 0.06 }); noise(0.3, { freq: 3000, slideTo: 4600, gain: 0.035, q: 2.4 }); },
    multiHit: function () { for (var i = 0; i < 3; i++) { noise(0.1, { freq: 3400 - i * 500, slideTo: 700, gain: 0.17, q: 0.7, delay: i * 0.11 }); tone(180 - i * 24, 0.12, { type: 'triangle', gain: 0.18, slideTo: 80, delay: i * 0.11 }); } },
    lowHp: function () { tone(58, 0.22, { gain: 0.3, slideTo: 40 }); tone(58, 0.26, { gain: 0.24, slideTo: 38, delay: 0.34 }); },
    // Round 21: battle-entry voices the engine already calls, boss-law /
    // resistance / endgame beats, and one stinger per boss (M-420/423/429-431).
    battleStart: function () { arp([N.D4, N.A4, N.D5], 0.07, { gain: 0.11, dur: 0.5 }); noise(0.2, { freq: 900, slideTo: 2400, gain: 0.06, q: 1 }); },
    bossStart: function () { tone(49, 1.5, { type: 'sawtooth', gain: 0.18, filter: 'lowpass', filterFreq: 420, attack: 0.04 }); tone(58, 0.32, { gain: 0.28, slideTo: 36, delay: 0.4 }); tone(58, 0.38, { gain: 0.3, slideTo: 34, delay: 0.84 }); arp([N.A3, 311, N.E4], 0.16, { gain: 0.1, dur: 0.9, type: 'sawtooth', delay: 0.5 }); },
    mirrorLaw: function () { arp([N.A5, N.E6, N.A5], 0.09, { gain: 0.09, dur: 0.6, type: 'sine' }); noise(0.35, { freq: 5200, slideTo: 3400, gain: 0.05, q: 4 }); },
    resistRotate: function () { arp([N.C5, N.F5 || 698.5, N.B4], 0.08, { gain: 0.09, dur: 0.5, type: 'triangle' }); },
    finalElegy: function () { arp([N.A3, N.E4, N.A4, N.C5, N.E5], 0.16, { gain: 0.13, dur: 1.1, type: 'triangle' }); tone(55, 1.8, { type: 'sawtooth', gain: 0.1, filter: 'lowpass', filterFreq: 500, attack: 0.08 }); },
    bossDefeat: function () { arp([N.C5, N.G4, N.E4, N.C4], 0.14, { gain: 0.13, dur: 1.0 }); tone(49, 1.6, { type: 'sawtooth', gain: 0.14, slideTo: 36, filter: 'lowpass', filterFreq: 600 }); noise(0.9, { freq: 500, slideTo: 90, gain: 0.12, filter: 'lowpass' }); },
    // Enemy-body material hits (A-571): heavy rock vs shattering crystal.
    stoneHit: function () {
      noise(0.2, { freq: 380, slideTo: 100, gain: 0.26, filter: 'lowpass' });
      tone(76, 0.32, { type: 'triangle', gain: 0.28, slideTo: 46 });
      noise(0.14, { freq: 1100, slideTo: 350, gain: 0.09, delay: 0.04 });
      tone(196, 0.12, { type: 'triangle', gain: 0.08, slideTo: 147, delay: 0.07 });
    },
    crystalHit: function () {
      noise(0.16, { freq: 4200, slideTo: 900, gain: 0.16, q: 0.9 });
      [2637, 3520, 4186].forEach(function (fq, i) {
        tone(fq, 0.36 - i * 0.07, { gain: 0.06, delay: i * 0.03 });
      });
      tone(880, 0.2, { type: 'triangle', gain: 0.1, slideTo: 440, delay: 0.02 });
    },
    // Round24 B material variants (A-569/570/572 + section78 chest/key/
    // shard/seal voices). Each is a distinct synthesis, not an alias.
    buttonMetal: function () { tone(1568, 0.07, { type: 'square', gain: 0.04, filter: 'highpass', filterFreq: 1000 }); tone(622, 0.1, { type: 'triangle', gain: 0.09, delay: 0.015 }); noise(0.05, { freq: 3400, gain: 0.05, q: 2.4 }); },
    scrollOpen: function () { noise(0.42, { freq: 1100, slideTo: 2600, gain: 0.09, q: 0.5, attack: 0.06 }); noise(0.3, { freq: 2300, slideTo: 1000, gain: 0.06, q: 0.6, delay: 0.2 }); tone(131, 0.2, { type: 'triangle', gain: 0.05, slideTo: 98, delay: 0.36 }); },
    cardFlip: function () { noise(0.12, { freq: 1800, slideTo: 4200, gain: 0.11, q: 0.8 }); noise(0.1, { freq: 3200, slideTo: 1400, gain: 0.08, q: 0.7, delay: 0.09 }); tone(N.E6, 0.16, { gain: 0.04, delay: 0.12 }); },
    weaponClash: function () { noise(0.14, { freq: 4600, slideTo: 1100, gain: 0.2, q: 2.6 }); tone(2794, 0.34, { type: 'square', gain: 0.05, delay: 0.02 }); tone(1865, 0.26, { type: 'square', gain: 0.04, delay: 0.03 }); tone(220, 0.18, { type: 'triangle', gain: 0.14, slideTo: 110 }); },
    voidPull: function () { tone(587, 0.7, { type: 'sawtooth', gain: 0.07, slideTo: 58, filter: 'lowpass', filterFreq: 1800, filterSlide: 160 }); noise(0.65, { freq: 2200, slideTo: 90, gain: 0.1, q: 1.8 }); tone(49, 0.8, { gain: 0.16, attack: 0.18, delay: 0.12 }); },
    natureGrow: function () { noise(0.55, { freq: 700, slideTo: 2100, gain: 0.055, q: 0.5, attack: 0.14 }); arp([N.E4, N.G4, N.B4, N.E5], 0.11, { gain: 0.085, dur: 0.6, delay: 0.06 }); tone(98, 0.6, { type: 'triangle', gain: 0.07, attack: 0.1 }); },
    chestPlain: function () { noise(0.3, { freq: 340, slideTo: 760, gain: 0.13, filter: 'lowpass' }); tone(147, 0.22, { type: 'triangle', gain: 0.14, slideTo: 98, delay: 0.1 }); arp([N.C5, N.E5], 0.08, { gain: 0.08, dur: 0.4, delay: 0.24 }); },
    chestFine: function () { noise(0.26, { freq: 480, slideTo: 1100, gain: 0.1, filter: 'lowpass' }); [2093, 2637].forEach(function (fq, i) { tone(fq, 0.2, { type: 'square', gain: 0.035, delay: 0.14 + i * 0.07 }); }); arp([N.E5, N.G5, N.C6], 0.07, { gain: 0.1, dur: 0.55, delay: 0.2 }); },
    chestLegendary: function () { tone(65, 1.1, { type: 'sawtooth', gain: 0.12, filter: 'lowpass', filterFreq: 520, attack: 0.05 }); noise(0.5, { freq: 600, slideTo: 2400, gain: 0.07, q: 1.4, attack: 0.1 }); arp([N.C5, N.E5, N.G5, N.C6, N.E6], 0.09, { gain: 0.13, dur: 0.9, delay: 0.22 }); tone(3136, 0.5, { gain: 0.045, delay: 0.55 }); },
    keyTurn: function () { tone(1175, 0.08, { type: 'square', gain: 0.05, filter: 'highpass', filterFreq: 800 }); noise(0.09, { freq: 2600, slideTo: 1500, gain: 0.09, q: 2, delay: 0.06 }); tone(784, 0.14, { type: 'triangle', gain: 0.1, delay: 0.16 }); tone(196, 0.16, { type: 'triangle', gain: 0.12, slideTo: 147, delay: 0.16 }); },
    shardChime: function () { [1568, 2093, 2637].forEach(function (fq, i) { tone(fq, 0.4 - i * 0.07, { gain: 0.06, delay: i * 0.06 }); }); noise(0.2, { freq: 5200, slideTo: 7000, gain: 0.035, q: 4 }); },
    sealStamp: function () { tone(110, 0.24, { type: 'triangle', gain: 0.24, slideTo: 73 }); noise(0.16, { freq: 520, slideTo: 180, gain: 0.16, filter: 'lowpass' }); tone(N.G4, 0.4, { gain: 0.07, delay: 0.1 }); }

  };
  // One entrance stinger per boss: distinct root/contour/timbre per identity
  // (king brass, heretic solar flare, architect glass, chronos gears,
  // mother abyss, nameless pages, celestial choir, eternity eclipse).
  var BOSS_STINGERS = {
    crownless_king:        { root: 146.83, steps: [0, 7, 12, 7], wave: 'triangle' },
    solar_heretic:         { root: 196.0,  steps: [0, 4, 7, 12, 16], wave: 'sawtooth' },
    moonlit_architect:     { root: 220.0,  steps: [12, 7, 12, 19], wave: 'sine' },
    chronos_broken_hour:   { root: 130.81, steps: [0, 6, 0, 6, 12], wave: 'square' },
    abyssal_mother:        { root: 98.0,   steps: [0, 3, 6, 3, 0], wave: 'sawtooth' },
    devourer_of_names:     { root: 110.0,  steps: [12, 6, 1, 6, 0], wave: 'triangle' },
    fallen_celestial:      { root: 164.81, steps: [0, 7, 11, 12, 19], wave: 'triangle' },
    eternity_final_requiem:{ root: 87.31,  steps: [0, 7, 12, 18, 24], wave: 'sine' }
  };
  Object.keys(BOSS_STINGERS).forEach(function (id) {
    var m = BOSS_STINGERS[id];
    SFX['boss:' + id] = function () {
      tone(m.root / 2, 1.5, { type: 'sawtooth', gain: 0.15, filter: 'lowpass', filterFreq: 520, attack: 0.05 });
      m.steps.forEach(function (semiStep, i) {
        tone(m.root * Math.pow(2, semiStep / 12), 0.8, {
          type: m.wave, gain: m.wave === 'square' ? 0.06 : 0.11,
          delay: 0.12 + i * 0.14, attack: 0.015,
          filter: 'lowpass', filterFreq: m.wave === 'sawtooth' ? 1500 : 3600
        });
      });
      tone(58, 0.3, { gain: 0.26, slideTo: 36, delay: 0.42 });
      noise(0.8, { freq: 320, slideTo: 90, gain: 0.1, filter: 'lowpass', attack: 0.06 });
    };
  });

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
    dawn_resonance:   { root: N.D4, steps: [0, 4, 7, 9, 12], wave: 'triangle', step: 0.08 },
    dusk:             { root: N.F4, steps: [12, 9, 5, 0], wave: 'sine', step: 0.1 },
    singularity:      { root: 196,  steps: [0, 1, 6, 0], wave: 'sawtooth', step: 0.07 },
    genesis:          { root: N.C4, steps: [0, 7, 4, 12], wave: 'sine', step: 0.09 },
    celestial_storm:  { root: N.G4, steps: [12, 7, 14, 10, 19], wave: 'square', step: 0.05 },
    blood_moon:       { root: 233,  steps: [0, 3, 2, 7], wave: 'triangle', step: 0.11 },
    wild_growth_resonance: { root: N.E4, steps: [0, 2, 4, 7, 9], wave: 'sine', step: 0.08 },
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
  SFX['resonance:dawn'] = SFX['resonance:dawn_resonance'];
  SFX['resonance:wild_growth'] = SFX['resonance:wild_growth_resonance'];
  // Friendly aliases so UI/engine call-sites can use domain words.
  var ALIAS = {
    play: 'card', playCard: 'card', attack: 'hit', damage: 'hit',
    shield: 'block', guard: 'block', buff: 'status', debuff: 'status',
    star: 'constellation', fill: 'constellation', rare: 'resonanceRare',
    kill: 'death', win: 'victory', lose: 'defeat', gold: 'coin',
    endTurn: 'turn', newTurn: 'turn', button: 'click', ui: 'click',
    scroll: 'parchment', shrine: 'bell', temple: 'bell', smith: 'forge', anvil: 'forge',
    brew: 'alchemy', telescope: 'observatory', portal: 'rift', intro: 'bossIntro',
    transition: 'chapter', weaken: 'debuff', strengthen: 'buff', heartbeat: 'lowHp',
    multi: 'multiHit', rock: 'stone', gem: 'crystal', bottle: 'glass', crate: 'wood',
    law: 'mirrorLaw', resistance: 'resistRotate', elegy: 'finalElegy', bossKill: 'bossDefeat',
    rockHit: 'stoneHit', gemHit: 'crystalHit', shatter: 'crystalHit',
    metalButton: 'buttonMetal', unroll: 'scrollOpen', flip: 'cardFlip',
    clash: 'weaponClash', pull: 'voidPull', grow: 'natureGrow',
    unlock: 'keyTurn', shard: 'shardChime', stamp: 'sealStamp'
  };
  var lastPlayed = {};   // throttle identical spam (hover/draw bursts)
  var duckTimer = null;
  function duckMusic() {
    // Brief score dip under a big beat, then restore (never offline).
    if (!ctx || isOffline() || !musicGain) return;
    var t = ctx.currentTime;
    musicGain.gain.setTargetAtTime(volumes.music * 0.85 * 0.42, t, 0.045);
    if (duckTimer) clearTimeout(duckTimer);
    duckTimer = setTimeout(function () {
      if (ctx && musicGain) musicGain.gain.setTargetAtTime(volumes.music * 0.85, ctx.currentTime, 0.35);
    }, 620);
  }
  function play(name) {
    try {
      if (!name) return;
      var key = SFX[name] ? name : ALIAS[name];
      if (!key || !SFX[key]) return;
      if (!ctx) { armGesture(); if (hasActivation()) createContext(); if (!ctx) return; }
      resumeCtx();
      var now = performance.now();
      var minGap = key === 'hover' ? 70 : 28;
      if (lastPlayed[key] && now - lastPlayed[key] < minGap) return;
      lastPlayed[key] = now;
      sfxJitter = ['hit', 'sword', 'heavy', 'coin', 'draw', 'card', 'multiHit', 'stone', 'weaponClash', 'cardFlip', 'buttonMetal', 'keyTurn', 'shardChime'].indexOf(key) >= 0
        ? (Math.random() - 0.5) * 0.055 : 0;
      SFX[key]();
      sfxJitter = 0;
      if (['resonance', 'resonanceRare', 'bossPhase', 'bossIntro', 'victory', 'defeat'].indexOf(key) >= 0
          || key.indexOf('resonance:') === 0) duckMusic();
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
  // amb: the environment bed under each score (cascaded-lowpass noise loop
  // with a slow breathing LFO), routed to the independent ambient channel.
  // Lowpass only: a bandpass skirt on white noise renders as HF hiss
  // (offline centroid ~5000 Hz) and swamps the score.
  // menu = still air, camp = fire-side warmth, shop = quiet room tone,
  // 1 = sanctum breeze, 2 = glassy maze air, 3 = abyss rumble, 4 = high wind.
  var SCENES = {
    menu:  { root: 146.83, scale: [0, 2, 3, 7, 9],  tempo: 62,  wave: 'triangle', bright: 1600, density: 0.35, chords: [0, -4, 3, -2], bass: [0, null, 7, null], arpWave: 'triangle', amb: { type: 'lowpass', freq: 550,  q: 0.4, level: 0.18, lfo: 0.06, depth: 0.3 } },
    camp:  { root: 164.81, scale: [0, 2, 4, 7, 9],  tempo: 56,  wave: 'sine',     bright: 1200, density: 0.3,  chords: [0, 5, -3, 7],  bass: [0, null, null, 7], arpWave: 'sine', amb: { type: 'lowpass', freq: 420,  q: 0.5, level: 0.22, lfo: 0.11, depth: 0.45 } },
    shop:  { root: 196.0,  scale: [0, 2, 4, 7, 11], tempo: 74,  wave: 'triangle', bright: 2200, density: 0.45, chords: [0, 7, 5, 7],   bass: [0, 7, 0, 7],       arpWave: 'triangle', amb: { type: 'lowpass', freq: 650,  q: 0.4, level: 0.16, lfo: 0.05, depth: 0.25 } },
    1:     { root: 146.83, scale: [0, 2, 3, 7, 9],  tempo: 72,  wave: 'triangle', bright: 2000, density: 0.5,  chords: [0, -4, 3, -2], bass: [0, 7, 12, 7],      arpWave: 'triangle', amb: { type: 'lowpass', freq: 720,  q: 0.4, level: 0.19, lfo: 0.08, depth: 0.4 } },
    2:     { root: 220.0,  scale: [0, 2, 3, 7, 8],  tempo: 78,  wave: 'sine',     bright: 2800, density: 0.55, chords: [0, -2, -4, 3], bass: [0, null, 3, null], arpWave: 'sine', amb: { type: 'lowpass', freq: 1700, q: 0.4, level: 0.10, lfo: 0.05, depth: 0.35 } },
    3:     { root: 130.81, scale: [0, 1, 3, 7, 8],  tempo: 66,  wave: 'sawtooth', bright: 900,  density: 0.5,  chords: [0, 1, 0, -4],  bass: [0, 0, 1, 0],       arpWave: 'triangle', amb: { type: 'lowpass', freq: 210,  q: 0.7, level: 0.26, lfo: 0.04, depth: 0.3 } },
    4:     { root: 196.0,  scale: [0, 2, 4, 6, 11], tempo: 84,  wave: 'triangle', bright: 3400, density: 0.6,  chords: [0, 2, 7, 11],  bass: [0, 4, 7, 11],      arpWave: 'square', amb: { type: 'lowpass', freq: 950,  q: 0.4, level: 0.18, lfo: 0.13, depth: 0.5 } },
    victory: { root: 261.63, scale: [0, 2, 4, 7, 9], tempo: 66, wave: 'triangle', bright: 2600, density: 0.42, chords: [0, 7, 5, 7], bass: [0, null, 7, null], arpWave: 'triangle', amb: { type: 'lowpass', freq: 800, q: 0.4, level: 0.14, lfo: 0.07, depth: 0.3 } },
    bossFinale: { root: 87.31, scale: [0, 2, 3, 7, 10], tempo: 92, wave: 'sawtooth', bright: 1500, density: 0.7, chords: [0, -2, 3, 6], bass: [0, 0, 6, 0], arpWave: 'triangle', amb: { type: 'lowpass', freq: 260, q: 0.6, level: 0.24, lfo: 0.05, depth: 0.4 } },
    defeat:  { root: 110.0,  scale: [0, 2, 3, 7, 8], tempo: 50, wave: 'sine',     bright: 900,  density: 0.22, chords: [0, -2, -4, -5], bass: [0, null, null, null], arpWave: 'sine', amb: { type: 'lowpass', freq: 300, q: 0.5, level: 0.2, lfo: 0.04, depth: 0.35 } }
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

  function scheduleStep(delay) {
    // delay (seconds) is 0 live; offline rendering pre-schedules every
    // step ahead of startRendering(), where currentTime never advances.
    if (!ctx || !musicWanted) return;
    var sc = SCENES[musicScene] || SCENES.menu;
    var bar = Math.floor(step / 8) % 4;
    var beat = step % 8;
    var chordRoot = semi(sc.root, (sc.chords || [0, -4, 3, -2])[bar]);
    var d = delay || 0;
    if (beat === 0) {
      // Pad: root + fifth + octave, slow attack, one bar long.
      var barDur = 60 / (sc.tempo * (musicBoss ? 1.35 : 1)) * 4;
      [0, 7, 12].forEach(function (iv, i) {
        tone(semi(chordRoot, iv), barDur * 1.05, {
          type: sc.wave, gain: i === 0 ? 0.13 : 0.08, attack: barDur * 0.25, hold: 0.65,
          filter: 'lowpass', filterFreq: sc.bright, bus: 'music', delay: d,
          detune: i === 2 ? 4 : 0
        });
      });
      tone(chordRoot / 2, barDur, { type: 'sine', gain: 0.10, attack: 0.05, hold: 0.6, bus: 'music', delay: d });
    }
    // Per-chapter bass figure (quarter-note slots across the bar).
    if (beat % 2 === 0 && sc.bass) {
      var bassIv = sc.bass[(beat / 2) % 4];
      if (bassIv != null && beat !== 0) {
        tone(semi(chordRoot, bassIv) / 2, 0.5, {
          type: sc.wave === 'sawtooth' ? 'sawtooth' : 'triangle',
          gain: 0.11, attack: 0.02, filter: 'lowpass',
          filterFreq: Math.min(sc.bright, 1100), bus: 'music', delay: d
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
        gain: sc.arpWave === 'square' ? 0.06 : 0.12, attack: 0.01, filter: 'lowpass',
        filterFreq: sc.bright * 1.6, bus: 'music', delay: d
      });
    }
    if (musicBoss) {
      // Boss layer over the chapter score: war drum (kick + noise snap),
      // low minor ostinato and a tritone tick — same chapter, darker.
      if (beat === 0 || beat === 3 || beat === 4 || beat === 6) {
        tone(58, 0.24, { type: 'sine', gain: 0.26, slideTo: 38, bus: 'music', delay: d });
      }
      if (beat === 2 || beat === 6) {
        noise(0.09, { freq: 1800, slideTo: 700, gain: 0.05, q: 0.8, bus: 'music', delay: d });
      }
      if (beat % 2 === 0) {
        tone(chordRoot / 2, 0.34, {
          type: 'sawtooth', gain: 0.07, attack: 0.015,
          filter: 'lowpass', filterFreq: 520, bus: 'music', delay: d
        });
      }
      if (beat % 2 === 1) {
        tone(semi(chordRoot, 6 + 12), 0.3, { type: 'square', gain: 0.02, filter: 'lowpass', filterFreq: 1600, bus: 'music', delay: d });
      }
    }
    // Environment one-shots (section 105): sparse, quiet, ambient bus.
    if (!musicBoss && beat % 2 === 1) {
      var sceneKey = String(musicScene);
      if (sceneKey === 'camp' && rand() < 0.6) {
        // fire crackle, with an occasional low wood pop under it
        noise(0.07, { freq: 900 + rand() * 1400, gain: 0.05, q: 1.1, bus: 'ambient', delay: d });
        if (rand() < 0.3)
          tone(92 + rand() * 30, 0.18, { type: 'triangle', gain: 0.045, slideTo: 64, bus: 'ambient', delay: d + 0.03 });
      }
      else if (sceneKey === 'shop' && rand() < 0.3) {
        var shopRoll = rand();
        if (shopRoll < 0.4) { // glass potion clink on the shelf
          tone(2637, 0.24, { gain: 0.028, bus: 'ambient', delay: d });
          tone(3136, 0.18, { gain: 0.02, bus: 'ambient', delay: d + 0.05 });
        } else if (shopRoll < 0.72) { // parchment price scroll unrolled
          noise(0.28, { freq: 1500, slideTo: 2400, gain: 0.022, q: 0.5, bus: 'ambient', delay: d });
        } else { // a coin tested on the wooden counter
          tone(174, 0.13, { type: 'triangle', gain: 0.05, slideTo: 116, bus: 'ambient', delay: d });
          tone(2093, 0.12, { type: 'square', gain: 0.02, bus: 'ambient', delay: d + 0.04 });
        }
      }
      else if (sceneKey === '2' && rand() < 0.3)
        tone(1568 + rand() * 700, 0.5, { gain: 0.035, bus: 'ambient', delay: d });
      else if (sceneKey === '4' && rand() < 0.3)
        tone(1175 + rand() * 600, 0.7, { gain: 0.03, bus: 'ambient', delay: d });
      else if (sceneKey === '3' && rand() < 0.4)
        tone(55, 0.6, { gain: 0.07, slideTo: 41, bus: 'ambient', delay: d });
    }
    if (!musicBoss && String(musicScene) === 'menu' && beat === 0 && bar === 0)
      tone(659, 2.2, { gain: 0.045, bus: 'ambient', delay: d });
    step++;
  }
  function startSequencer() {
    if (seqTimer || !ctx) return;
    if (isOffline()) {
      // Offline render: wall-clock timers never advance currentTime, so
      // pre-schedule every eighth-note step across the whole buffer.
      var sc0 = SCENES[musicScene] || SCENES.menu;
      var eighthSec = 60 / (sc0.tempo * (musicBoss ? 1.35 : 1)) / 2;
      var total = ctx.length / ctx.sampleRate;
      var steps = Math.ceil(total / eighthSec) + 1;
      for (var i = 0; i < steps; i++) scheduleStep(i * eighthSec);
      return;
    }
    var tick = function () {
      var sc = SCENES[musicScene] || SCENES.menu;
      var eighth = 60000 / (sc.tempo * (musicBoss ? 1.35 : 1)) / 2;
      scheduleStep(0);
      seqTimer = setTimeout(tick, eighth);
    };
    tick();
  }
  function stopSequencer() {
    if (seqTimer) { clearTimeout(seqTimer); seqTimer = null; }
  }

  // ---- ambient environment bed ------------------------------------------------
  // One looping filtered-noise layer tinted per scene, breathing via a slow
  // LFO, on its own ambientGain bus: the Ambient Volume channel trims or
  // silences the environment without touching the score or the SFX.
  var ambSrc = null, ambFilter = null, ambFilter2 = null, ambLevel = null;
  var ambLfo = null, ambLfoGain = null;
  function ambientParams() {
    var sc = SCENES[musicScene] || SCENES.menu;
    var a = sc.amb || { type: 'lowpass', freq: 550, q: 0.4, level: 0.18, lfo: 0.06, depth: 0.3 };
    return {
      type: a.type, q: a.q, lfo: a.lfo, depth: a.depth,
      freq: a.freq * (musicBoss ? 0.6 : 1),          // boss: darker room
      level: a.level * (musicBoss ? 1.25 : 1)
    };
  }
  function startAmbient() {
    if (!ctx || ambSrc || !noiseBuf) return;
    var p = ambientParams();
    ambSrc = ctx.createBufferSource();
    ambSrc.buffer = noiseBuf; ambSrc.loop = true;
    // Two cascaded biquads: a single lowpass skirt still leaks audible HF
    // hiss from the white-noise source (offline centroid ~1000 Hz at 550).
    ambFilter = ctx.createBiquadFilter();
    ambFilter.type = p.type; ambFilter.frequency.value = p.freq; ambFilter.Q.value = p.q;
    ambFilter2 = ctx.createBiquadFilter();
    ambFilter2.type = p.type; ambFilter2.frequency.value = p.freq; ambFilter2.Q.value = p.q;
    ambLevel = ctx.createGain();
    ambLevel.gain.value = 0;
    ambLfo = ctx.createOscillator();
    ambLfo.type = 'sine'; ambLfo.frequency.value = p.lfo;
    ambLfoGain = ctx.createGain();
    ambLfoGain.gain.value = p.level * p.depth;
    ambLfo.connect(ambLfoGain); ambLfoGain.connect(ambLevel.gain);
    ambSrc.connect(ambFilter); ambFilter.connect(ambFilter2);
    ambFilter2.connect(ambLevel); ambLevel.connect(ambientGain);
    ambSrc.start(); ambLfo.start();
    ambLevel.gain.setTargetAtTime(p.level, ctx.currentTime, 1.2); // slow fade-in
  }
  function updateAmbient() {
    if (!ctx) return;
    if (!ambSrc) { if (musicWanted) startAmbient(); return; }
    var p = ambientParams();
    var t = ctx.currentTime;
    ambFilter.type = p.type; ambFilter2.type = p.type;
    ambFilter.frequency.setTargetAtTime(p.freq, t, 0.8);
    ambFilter2.frequency.setTargetAtTime(p.freq, t, 0.8);
    ambFilter.Q.setTargetAtTime(p.q, t, 0.8);
    ambFilter2.Q.setTargetAtTime(p.q, t, 0.8);
    ambLevel.gain.setTargetAtTime(p.level, t, 0.8);
    ambLfo.frequency.setTargetAtTime(p.lfo, t, 0.8);
    ambLfoGain.gain.setTargetAtTime(p.level * p.depth, t, 0.8);
  }
  function stopAmbient() {
    if (!ambSrc) return;
    var src = ambSrc, lfo = ambLfo, level = ambLevel;
    ambSrc = ambFilter = ambFilter2 = ambLevel = ambLfo = ambLfoGain = null;
    try {
      level.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
      src.stop(ctx.currentTime + 1.2); lfo.stop(ctx.currentTime + 1.2);
    } catch (e) { /* already stopped */ }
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
        resumeCtx();
      } catch (e) { /* silent */ }
      return !!ctx;
    },
    play: play,
    // music(chapter, boss): chapter 0-3 or 1-4, or 'menu'|'camp'|'shop'.
    music: function (chapter, boss) {
      var nextScene = normalizeScene(chapter), nextBoss = !!boss;
      var prevKey = musicWanted ? String(musicScene) + (musicBoss ? ':boss' : '') : '';
      var nextKey = String(nextScene) + (nextBoss ? ':boss' : '');
      musicScene = nextScene;
      musicBoss = nextBoss;
      musicWanted = true;
      step = 0;
      if (prevKey && prevKey !== nextKey) {
        if (nextBoss) play('bossIntro');
        else if (typeof nextScene === 'number' && typeof chapter !== 'string') play('chapter');
      }
      try {
        armGesture();
        if (!ctx && hasActivation()) createContext();
        if (ctx) { resumeCtx(); startSequencer(); updateAmbient(); }
      } catch (e) { /* silent */ }
    },
    stopMusic: function () { musicWanted = false; stopSequencer(); stopAmbient(); },
    // Volume channels music / sfx / ambient, each 0..1 on its own gain
    // node, persisted for settings. Accepted forms (all equivalent):
    //   setVolume(music, sfx)            legacy positional, ambient untouched
    //   setVolume(music, sfx, ambient)   positional with ambient
    //   setVolume({ music, sfx, ambient })  any subset
    //   setVolume('ambient', 0.4)        single named channel
    setVolume: function (a, b, c) {
      if (typeof a === 'string') {
        if (['master', 'music', 'sfx', 'ambient'].indexOf(a) >= 0 && typeof b === 'number') {
          volumes[a] = clamp01(b);
        }
      } else if (a && typeof a === 'object') {
        if (typeof a.master === 'number') volumes.master = clamp01(a.master);
        if (typeof a.music === 'number') volumes.music = clamp01(a.music);
        if (typeof a.sfx === 'number') volumes.sfx = clamp01(a.sfx);
        if (typeof a.ambient === 'number') volumes.ambient = clamp01(a.ambient);
      } else {
        if (typeof a === 'number') volumes.music = clamp01(a);
        if (typeof b === 'number') volumes.sfx = clamp01(b);
        if (typeof c === 'number') volumes.ambient = clamp01(c);
      }
      applyGains(); persist();
      return { master: volumes.master, music: volumes.music, sfx: volumes.sfx, ambient: volumes.ambient };
    },
    getVolume: function () {
      return { master: volumes.master, music: volumes.music, sfx: volumes.sfx, ambient: volumes.ambient };
    },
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
    tracks: Object.keys(SCENES),
    aliases: Object.keys(ALIAS),
    isReady: function () { return !!ctx; },
    // Test hook (offline render verification): inject a factory returning
    // an OfflineAudioContext before the context is first created; the
    // sequencer then pre-schedules the whole buffer. Pass null to clear.
    // Inert in normal play — nothing in the game calls this.
    _injectContext: function (factory) {
      contextFactory = typeof factory === 'function' ? factory : null;
    }
  };
})();
