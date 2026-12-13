/* ASTRAL REQUIEM — The Shattered Heavens
   Game engine: pure logic + localStorage saves. No DOM rendering, no network.
   All run randomness flows through one seeded mulberry32 stream (run.rng),
   so seed + choices fully reproduce a run. UI reads AR.S and calls AR.Engine. */
window.AR = window.AR || {};
var AR = window.AR;
(function () {
'use strict';

/* ---------------- constants ---------------- */
var ATTRS = ['solar', 'lunar', 'void', 'nature', 'astral'];
var NEGATIVE = { weak: 1, vulnerable: 1, frail: 1, burn: 1, corrosion: 1, mark: 1, silence: 1, stasis: 1 };
var RESOURCE_OF = { dawn: 'resolve', lunar: 'echo', void: 'entropy', verdant: 'seed' };
var SAVE_VERSION = 3;
var suppressSave = false;

AR.S = {
  screen: 'title',
  meta: { achievements: {}, history: [], stats: {}, unlocks: { ascension: 0, chars: [] },
          settings: { music: 0.7, sfx: 0.8, muted: false, speed: 1, confirmEndTurn: true, language: 'zh', shake: true, tips: true } },
  run: null, battle: null, shop: null, event: null, reward: null, pending: null
};
var S = AR.S;

/* ---------------- small helpers ---------------- */
function D() { return AR.DATA || {}; }
function arr(x) { return Array.isArray(x) ? x : []; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
function byId(list, id) { var l = arr(list); for (var i = 0; i < l.length; i++) if (l[i] && l[i].id === id) return l[i]; return null; }
function normId(id) { return String(id || '').toLowerCase().replace(/[\s-]+/g, '_'); }
function sfx(name) { try { if (AR.Audio && AR.Audio.play) AR.Audio.play(name); } catch (e) { /* audio is optional */ } }

function hashSeed(seed) {
  if (typeof seed === 'number' && isFinite(seed)) return seed >>> 0;
  var s = String(seed == null ? 'astral' : seed), h = 2166136261;
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
/* mulberry32 step on run.rng (the state itself is saved) */
var menuRng = hashSeed('astral-requiem-menu');
function rnd() {
  var r = S.run;
  if (!r) { // pre-run rolls stay deterministic too (visual RNG is separate)
    menuRng = (menuRng + 0x6D2B79F5) >>> 0;
    var mt = menuRng;
    mt = Math.imul(mt ^ (mt >>> 15), mt | 1);
    mt ^= mt + Math.imul(mt ^ (mt >>> 7), mt | 61);
    return ((mt ^ (mt >>> 14)) >>> 0) / 4294967296;
  }
  r.rng = (r.rng + 0x6D2B79F5) >>> 0;
  var t = r.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }        // inclusive int
function pick(list) { return list.length ? list[Math.floor(rnd() * list.length)] : null; }
function shuffle(list) {
  for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = list[i]; list[i] = list[j]; list[j] = t; }
  return list;
}
function weightedPick(items, wfn) {
  var total = 0, i; for (i = 0; i < items.length; i++) total += Math.max(0, wfn(items[i]));
  if (!items.length || total <= 0) return pick(items);
  var x = rnd() * total;
  for (i = 0; i < items.length; i++) { x -= Math.max(0, wfn(items[i])); if (x <= 0) return items[i]; }
  return items[items.length - 1];
}
function uid() { var r = S.run; r.uidSeq = (r.uidSeq || 0) + 1; return 'u' + r.uidSeq; }

function charDef() { return byId(D().chars, S.run && S.run.charId) || arr(D().chars)[0] || {}; }
function charCls() {
  var c = charDef(), raw = String(c.cls || c.id || (S.run && S.run.charId) || 'dawn').toLowerCase();
  if (raw.indexOf('lunar') >= 0 || raw.indexOf('moon') >= 0) return 'lunar';
  if (raw.indexOf('void') >= 0 || raw.indexOf('abyss') >= 0) return 'void';
  if (raw.indexOf('verdant') >= 0 || raw.indexOf('nature') >= 0 || raw.indexOf('oracle') >= 0) return 'verdant';
  return 'dawn';
}
function cardDefOf(id) { return byId(D().cards, id); }
function relicDefOf(id) { return byId(D().relics, id); }
function potionDefOf(id) { return byId(D().potions, id); }
function enemyDefOf(id) { return byId(D().enemies, id) || byId(D().bosses, id); }

function log(cat, text) {
  var b = S.battle;
  if (b) { b.log.push({ cat: cat, text: text, turn: b.turn }); if (b.log.length > 220) b.log.splice(0, b.log.length - 220); }
}
function fxq(kind, target, amount, text, color, meta) {
  var b = S.battle; if (!b) return;
  var fx = { kind: kind, target: target, amount: amount, text: text, color: color || '' };
  if (meta) fx.meta = meta;
  b.fxQueue.push(fx);
  if (b.fxQueue.length > 80) b.fxQueue.splice(0, b.fxQueue.length - 80);
}
function chronicle(text) {
  var r = S.run; if (!r) return;
  r.chronicle.push({ chapter: r.chapter, floor: r.floor, text: text });
  if (r.chronicle.length > 160) r.chronicle.shift();
}
function metaStat(key, delta) {
  var st = S.meta.stats; st[key] = (st[key] || 0) + (delta == null ? 1 : delta); return st[key];
}
function metaSet(key, value) {
  var st = S.meta.stats; st[key] = st[key] || {};
  if (!st[key][value]) { st[key][value] = 1; return true; } return false;
}

/* Growth visual layer (data support; UI/art read run.growthStage / run.growth):
   Stage 1 base gear + faint glow; stage 2 (4+ relics excl. starter) charms/brighter runes/portrait frame;
   stage 3 after beating any chapter boss: class aura/weapon trail/element particles; stage 4 in chapter 4: astral energy surging. */
var GROWTH_LABELS = ['', 'Starbinder', 'Starlight Rising', 'Echo of the Throne', 'Stellar Abundance'];
var GROWTH_EFFECTS = [[],
  ['base-outfit', 'faint-class-glow'],
  ['charms', 'brighter-weapon-runes', 'portrait-frame-ornament'],
  ['class-aura', 'weapon-star-trail', 'attribute-particles'],
  ['astral-saturation', 'full-aura', 'orbiting-shards']];
function growthStageOf(r) {
  if (!r) return 1;
  var bosses = (r.stats && r.stats.bosses) || 0;
  var relics = Math.max(0, (r.relics || []).length - 1);
  if ((r.chapter || 0) >= 3 || bosses >= 3) return 4;
  if (bosses >= 1) return 3;
  if (relics >= 4) return 2;
  return 1;
}
function updateGrowth(announce) {
  var r = S.run; if (!r) return 1;
  var stage = growthStageOf(r);
  var prev = r.growthStage || 1;
  r.growthStage = stage;
  r.growth = { stage: stage, label: GROWTH_LABELS[stage], effects: GROWTH_EFFECTS[stage].slice(),
               relics: Math.max(0, (r.relics || []).length - 1),
               bosses: (r.stats && r.stats.bosses) || 0, chapter: (r.chapter || 0) + 1 };
  if (announce && stage > prev) {
    chronicle('Stellar growth: entered stage ' + stage + ' "' + GROWTH_LABELS[stage] + '"');
    fxq('growth', 'player', stage, 'Growth stage ' + stage, '#e5c98a');
  }
  return stage;
}

/* difficulty / ascension / custom scaling (cumulative, §29) */
function difficultyDef() {
  var r = S.run || {}, raw = r.difficulty == null ? 'standard' : r.difficulty;
  var list = arr(D().difficulties), def = null;
  if (typeof raw === 'number') def = list[raw] || null;
  else {
    var key = String(raw).toLowerCase();
    if (key === 'easy' || key === '0') key = 'pilgrim';
    if (key === 'hard' || key === 'nightmare' || key === '2' || key === '3') key = 'nightmare';
    if (key === 'normal' || key === '1') key = 'standard';
    def = byId(list, key);
  }
  return def || { id: 'standard', hpMul: 1, dmgMul: 1, goldMul: 1 };
}
function scaling() {
  var r = S.run || {}, a = r.ascension || 0, c = r.custom || {};
  var dd = difficultyDef();
  var hp = dd.hpMul || 1, dmg = dd.dmgMul || 1, price = 1, rest = 1;
  if (a >= 1) hp *= 1.05;
  if (a >= 2) dmg *= 1.05;
  if (a >= 5) price *= 1.10;
  if (a >= 6) rest *= 0.75;
  return {
    enemyHp: hp * (c.enemyHpMul || 1), enemyDmg: dmg * (c.enemyDmgMul || 1),
    eliteHp: hp * (a >= 3 ? 1.10 : 1) * (c.enemyHpMul || 1),
    eliteDmg: dmg * (a >= 4 ? 1.10 : 1) * (c.enemyDmgMul || 1),
    bossHp: hp * (a >= 7 ? 1.12 : 1) * (c.enemyHpMul || 1),
    bossDmg: dmg * (a >= 9 ? 1.12 : 1) * (c.enemyDmgMul || 1),
    price: price, rest: rest, goldMul: dd.goldMul || 1
  };
}

/* Custom-mode options are whitelisted and clamped (M-539/M-540): a hand-edited
   save or UI payload can never inject unbounded energy/gold/rates. */
function sanitizeCustom(c) {
  c = (c && typeof c === 'object' && !Array.isArray(c)) ? c : {};
  function num(k, lo, hi, dflt) {
    var v = typeof c[k] === 'number' && isFinite(c[k]) ? c[k] : dflt;
    return v == null ? undefined : clamp(v, lo, hi);
  }
  var out = {};
  var fields = [['energyBonus', -1, 2, 0], ['eventRate', 0, 3, 1], ['eliteRate', 0, 3, 1],
    ['enemyHpMul', 0.5, 2, 1], ['enemyDmgMul', 0.5, 2, 1], ['hpMul', 0.5, 2, undefined],
    ['mapRows', 9, 10, undefined], ['rewardBonus', -2, 6, 0], ['cardChoices', 2, 5, 3]];
  fields.forEach(function (f) { var v = num(f[0], f[1], f[2], f[3]); if (v !== undefined) out[f[0]] = f[0] === 'mapRows' || f[0] === 'cardChoices' || f[0] === 'energyBonus' ? Math.round(v) : v; });
  if (typeof c.startGold === 'number' && isFinite(c.startGold)) out.startGold = clamp(Math.floor(c.startGold), 0, 9999);
  if (typeof c.potionSlots === 'number' && isFinite(c.potionSlots)) out.potionSlots = clamp(Math.floor(c.potionSlots), 1, 9);
  if (typeof c.maxHp === 'number' && isFinite(c.maxHp)) out.maxHp = clamp(Math.round(c.maxHp), 10, 999);
  if (typeof c.deckSize === 'number' && isFinite(c.deckSize)) out.deckSize = clamp(Math.floor(c.deckSize), 1, 60);
  if (typeof c.ascension === 'number' && isFinite(c.ascension)) out.ascension = clamp(Math.floor(c.ascension), 0, 10);
  return out;
}
function cleanStatuses(obj) {
  var out = {}, known = D().statuses || {};
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return out;
  Object.keys(obj).forEach(function (k) {
    var key = normId(k); if (key === 'regeneration') key = 'regen';
    if (!known[key] && ['resolve', 'echo', 'entropy', 'seed'].indexOf(key) < 0) return;
    var v = obj[k];
    if (typeof v !== 'number' || !isFinite(v)) return;
    v = clamp(Math.round(v), -99, 999);
    if (v !== 0) out[key] = v;
  });
  return out;
}
function cleanCardList(list, run, seenUid) {
  return arr(list).filter(function (c) { return c && cardDefOf(c.id); }).map(function (c) {
    var uidv = typeof c.uid === 'string' && c.uid && !seenUid[c.uid] ? c.uid : null;
    if (!uidv) { run.uidSeq = (run.uidSeq || 0) + 1; uidv = 'u' + run.uidSeq; }
    seenUid[uidv] = 1;
    var inst = { uid: uidv, id: c.id, up: !!c.up, costMod: clamp(Math.round(c.costMod || 0), -3, 3) };
    if (c.temp) inst.temp = true;
    return inst;
  });
}

/* ---------------- persistence ---------------- */
function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
function lsDel(k) { try { window.localStorage.removeItem(k); } catch (e) { /* ignore */ } }

function defaultMeta() {
  return { achievements: {}, history: [], stats: {}, unlocks: { ascension: 0, chars: [] },
           settings: { music: 0.7, sfx: 0.8, muted: false, speed: 1, confirmEndTurn: true, language: 'zh', shake: true, tips: true } };
}
function sanitizeMeta(m) {
  var d = defaultMeta();
  if (!m || typeof m !== 'object' || Array.isArray(m)) return d;
  var rawAch = (m.achievements && typeof m.achievements === 'object' && !Array.isArray(m.achievements)) ? m.achievements : {};
  m.achievements = {};
  Object.keys(rawAch).forEach(function (id) {
    if (byId(D().achievements, id) && typeof rawAch[id] === 'string') m.achievements[id] = rawAch[id].slice(0, 40);
  });
  m.history = arr(m.history).filter(function (h) { return h && typeof h === 'object'; }).slice(0, 60);
  m.stats = (m.stats && typeof m.stats === 'object' && !Array.isArray(m.stats)) ? m.stats : {};
  m.unlocks = (m.unlocks && typeof m.unlocks === 'object') ? m.unlocks : { ascension: 0, chars: [] };
  m.unlocks.ascension = clamp(Math.floor(m.unlocks.ascension || 0), 0, 10);
  m.unlocks.chars = arr(m.unlocks.chars);
  m.settings = Object.assign(d.settings, (m.settings && typeof m.settings === 'object') ? m.settings : {});
  ['music', 'sfx', 'ambient', 'master'].forEach(function (k) {
    if (typeof m.settings[k] === 'number' && isFinite(m.settings[k])) m.settings[k] = clamp(m.settings[k], 0, 1);
  });
  if (typeof m.settings.speed === 'number' && isFinite(m.settings.speed)) m.settings.speed = clamp(m.settings.speed, 0.25, 3);
  if (typeof m.settings.uiScale === 'number' && isFinite(m.settings.uiScale)) m.settings.uiScale = clamp(m.settings.uiScale, 0.7, 1.6);
  if (typeof m.settings.language !== 'string') m.settings.language = 'en';
  return m;
}
function init() {
  var raw = lsGet('astral_requiem_meta');
  if (raw) {
    try { S.meta = sanitizeMeta(JSON.parse(raw)); }
    catch (e) { S.meta = defaultMeta(); }
  }
  return S.meta;
}
function saveMeta() { if (!suppressSave) lsSet('astral_requiem_meta', JSON.stringify(S.meta)); }
function snapshot() {
  return { version: SAVE_VERSION, screen: S.screen, run: S.run, battle: S.battle,
           shop: S.shop, event: S.event, reward: S.reward, pending: S.pending };
}
function storageStatus() {
  try {
    window.localStorage.setItem('__ar_probe', '1');
    window.localStorage.removeItem('__ar_probe');
    return { ok: true, exportFallback: true };
  } catch (e) { return { ok: false, exportFallback: true, reason: 'Local storage unavailable; use Export Save' }; }
}
function saveInfo() {
  var raw = lsGet('astral_requiem_run');
  if (!raw) return { exists: false, valid: false };
  try {
    var data = JSON.parse(raw), run = data && data.run;
    var valid = !!(run && byId(D().chars, run.charId) && Array.isArray(run.deck) && run.deck.length &&
      typeof run.hp === 'number' && !run.finished &&
      (data.version == null || (typeof data.version === 'number' && data.version <= SAVE_VERSION)));
    return { exists: true, valid: valid, version: data && data.version, screen: data && data.screen,
      charId: run && run.charId, chapter: run ? (run.chapter || 0) + 1 : null,
      floor: run && run.floor, seed: run && run.seed, mode: run && run.mode };
  } catch (e) { return { exists: true, valid: false, reason: 'Corrupted save data' }; }
}
function saveRun() {
  if (suppressSave || !S.run || S.run.finished) return false; // never resurrect a finished run
  if (S.battle && (S.battle.phase === 'enemy' || (S.battle.resolving || 0) > 0)) return false; // M-621: no half-resolved saves
  S.run.elapsed = (S.run.elapsedBase || 0) + Math.floor((Date.now() - (S.run.startedAt || Date.now())) / 1000);
  return lsSet('astral_requiem_run', JSON.stringify(snapshot()));
}
function restore(data) {
  if (!data || typeof data !== 'object' || !data.run || typeof data.run !== 'object') return false;
  if (data.version != null && (typeof data.version !== 'number' || data.version > SAVE_VERSION)) return false;
  var run = data.run;
  if (!run.charId || !byId(D().chars, run.charId) || !Array.isArray(run.deck) ||
      typeof run.hp !== 'number' || !isFinite(run.hp) || run.finished) return false;
  // Deep-sanitize (M-615..M-625): a hand-edited or partially corrupted save
  // must never inject unknown cards/relics/enemies, duplicate uids, NaN
  // numbers or a half-resolved battle, and must never crash the UI.
  run.uidSeq = clamp(Math.floor(run.uidSeq || 0), 0, 1e9);
  var seenUid = {};
  run.deck = cleanCardList(run.deck, run, seenUid).map(function (c) {
    return { uid: c.uid, id: c.id, up: c.up };
  });
  if (!run.deck.length) return false;
  run.maxHp = clamp(Math.round(run.maxHp || run.hp || 75), 10, 999);
  run.hp = clamp(Math.round(run.hp), 1, run.maxHp);
  run.gold = clamp(Math.floor(run.gold || 0), 0, 999999);
  run.chapter = clamp(Math.floor(run.chapter || 0), 0, 3);
  run.floor = clamp(Math.floor(run.floor || 0), 0, 999);
  run.ascension = clamp(Math.floor(run.ascension || 0), 0, 10);
  run.potionSlots = clamp(Math.floor(run.potionSlots || 3), 1, 9);
  run.mode = ['normal', 'daily', 'custom'].indexOf(run.mode) >= 0 ? run.mode : 'normal';
  run.difficulty = byId(D().difficulties, run.difficulty) ? run.difficulty : 'standard';
  run.blessing = byId(D().blessings, run.blessing) ? run.blessing : null;
  run.finalBossStage = !!run.finalBossStage;
  run.elapsed = clamp(Math.floor(run.elapsed || 0), 0, 1e7);
  var seenRelic = {};
  run.relics = arr(run.relics).filter(function (id) {
    if (!relicDefOf(id) || seenRelic[id]) return false; seenRelic[id] = 1; return true;
  });
  run.potions = arr(run.potions).filter(function (id) { return !!potionDefOf(id); }).slice(0, run.potionSlots);
  run.stats = (run.stats && typeof run.stats === 'object' && !Array.isArray(run.stats)) ? run.stats : {};
  ['battles','wins','elites','bosses','resonances','cardsPlayed','dealt','taken','healed',
   'goldEarned','goldSpent','potionsUsed','upgrades','removes','events','flawless','maxHit',
   'shopVisits','rests','shopSpent'].forEach(function (k) {
    run.stats[k] = (typeof run.stats[k] === 'number' && isFinite(run.stats[k]))
      ? clamp(Math.floor(run.stats[k]), 0, 1e9) : 0;
  });
  function cleanCountMap(obj, known) {
    var out = {};
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return out;
    Object.keys(obj).forEach(function (k) {
      if (known && !known(k)) return;
      if (typeof obj[k] === 'number' && isFinite(obj[k])) out[k] = clamp(Math.floor(obj[k]), 0, 1e9);
    });
    return out;
  }
  run.stats.rooms = cleanCountMap(run.stats.rooms, null);
  run.stats.resonanceTypes = cleanCountMap(run.stats.resonanceTypes,
    function (id) { return !!byId(D().resonances, id); });
  var objIds = { elites: 1, resonances: 1, relics: 1, flawless: 1, hidden: 1 };
  run.objectives = arr(run.objectives).filter(function (o) { return o && objIds[o.id]; })
    .map(function (o) {
      var base = defaultObjectives().filter(function (x) { return x.id === o.id; })[0];
      return { id: o.id, label: base.label,
        progress: clamp(Math.floor(o.progress || 0), 0, base.target),
        target: base.target, done: !!o.done, reward: base.reward };
    });
  if (!run.objectives.length) run.objectives = defaultObjectives();
  run.chronicle = arr(run.chronicle).filter(function (c) { return c && typeof c.text === 'string'; })
    .slice(-160).map(function (c) {
      return { chapter: clamp(Math.floor(c.chapter || 0), 0, 3),
        floor: clamp(Math.floor(c.floor || 0), 0, 999), text: c.text.slice(0, 300) };
    });
  run.eventsSeen = arr(run.eventsSeen).filter(function (id) { return !!byId(D().events, id); });
  run.bossesSeen = arr(run.bossesSeen).filter(function (id) { return !!byId(D().bosses, id); });
  run.resonanceHistory = arr(run.resonanceHistory)
    .filter(function (h) { return h && byId(D().resonances, h.id); }).slice(-60)
    .map(function (h) {
      return { id: h.id, combo: arr(h.combo).filter(function (a) { return ATTRS.indexOf(a) >= 0; }).slice(0, 3),
        chapter: clamp(Math.floor(h.chapter || 0), 0, 3), floor: clamp(Math.floor(h.floor || 0), 0, 999) };
    });
  run.removeCount = clamp(Math.floor(run.removeCount || 0), 0, 99);
  run.rerollCount = clamp(Math.floor(run.rerollCount || 0), 0, 99);
  run.rng = (typeof run.rng === 'number' && isFinite(run.rng)) ? (run.rng >>> 0) : hashSeed(run.seed);
  run.custom = sanitizeCustom(run.custom);
  if (run.nextBattleBuff && typeof run.nextBattleBuff === 'object') {
    var nb = {};
    ['block', 'strength', 'energy', 'draw'].forEach(function (k) {
      if (typeof run.nextBattleBuff[k] === 'number' && isFinite(run.nextBattleBuff[k]))
        nb[k] = clamp(Math.round(run.nextBattleBuff[k]), 0, 99);
    });
    run.nextBattleBuff = Object.keys(nb).length ? nb : null;
  } else run.nextBattleBuff = null;
  run.pendingConstellation = arr(run.pendingConstellation)
    .filter(function (a) { return ATTRS.indexOf(a) >= 0; }).slice(0, 2);
  if (!run.pendingConstellation.length) run.pendingConstellation = null;
  run.blessingParams = (run.blessingParams && typeof run.blessingParams === 'object') ? run.blessingParams : null;
  if (!run.map || !Array.isArray(run.map.nodes) || !Array.isArray(run.map.edges) || !run.map.nodes.length) {
    S.run = run; run.map = genMap(run.chapter); // rebuild a lost map instead of crashing
  } else {
    var nodeTypes = { battle: 1, elite: 1, boss: 1, shop: 1, camp: 1, event: 1, treasure: 1,
      forge: 1, alchemy: 1, shrine: 1, observatory: 1, rift: 1, hidden: 1 };
    var nodeIds = {};
    run.map.nodes = run.map.nodes.filter(function (n) {
      if (!n || typeof n.id !== 'string' || nodeIds[n.id] || !nodeTypes[n.type]) return false;
      nodeIds[n.id] = 1;
      n.row = clamp(Math.floor(n.row || 0), 0, 12); n.col = clamp(Math.floor(n.col || 0), 0, 9);
      n.x = clamp(+n.x || 50, 0, 100); n.y = clamp(+n.y || 50, 0, 100);
      n.visited = !!n.visited; n.available = !!n.available && !n.visited;
      n.revealed = n.type === 'hidden' ? !!n.revealed : true;
      return true;
    });
    run.map.edges = run.map.edges.filter(function (e) {
      return Array.isArray(e) && nodeIds[e[0]] && nodeIds[e[1]];
    });
    if (!run.map.nodes.length) { S.run = run; run.map = genMap(run.chapter); }
    if (run.map.current && !nodeIds[run.map.current]) run.map.current = null;
  }
  S.run = run;
  // Battle: piles/enemies/statuses deep-cleaned; never resume mid-enemy-phase.
  S.battle = null;
  if (data.battle && Array.isArray(data.battle.enemies) && Array.isArray(data.battle.hand)) {
    var bd = data.battle, bSeen = {};
    var enemies = bd.enemies.filter(function (e) { return e && enemyDefOf(e.defId); }).map(function (e) {
      var maxHp = clamp(Math.round(e.maxHp || e.hp || 30), 1, 9999);
      var hp = clamp(Math.round(e.hp || 0), 0, maxHp);
      return { uid: typeof e.uid === 'string' && e.uid ? e.uid : ('u' + (++run.uidSeq)),
        defId: e.defId, boss: !!e.boss, tier: ['normal', 'elite', 'boss'].indexOf(e.tier) >= 0 ? e.tier : 'normal',
        hp: hp, maxHp: maxHp, block: clamp(Math.round(e.block || 0), 0, 999),
        statuses: cleanStatuses(e.statuses),
        intent: (e.intent && typeof e.intent === 'object' && typeof e.intent.intent === 'string') ? e.intent : null,
        phase: clamp(Math.floor(e.phase || 1), 1, 4), phaseTurns: clamp(Math.floor(e.phaseTurns || 0), 0, 999),
        charge: clamp(Math.round(e.charge || 0), 0, 999), chargeDelay: clamp(Math.floor(e.chargeDelay || 0), 0, 9),
        dead: hp <= 0, lastMove: null, moveStreak: 0, finalBoss: !!e.finalBoss,
        guardBonus: clamp(Math.round(e.guardBonus || 0), 0, 99),
        resistAttr: ATTRS.indexOf(e.resistAttr) >= 0 ? e.resistAttr : null,
        law: ['guard', 'attack', 'dim'].indexOf(e.law) >= 0 ? e.law : null,
        finalBuff: clamp(Math.floor(e.finalBuff || 0), 0, 9), enraged: !!e.enraged };
    });
    var summonDefs = {};
    arr(D().summons).forEach(function (sd) { summonDefs[sd.id] = sd; });
    S.battle = {
      enemies: enemies,
      hand: cleanCardList(bd.hand, run, bSeen).slice(0, 10),
      draw: cleanCardList(bd.draw, run, bSeen),
      discard: cleanCardList(bd.discard, run, bSeen),
      exhaust: cleanCardList(bd.exhaust, run, bSeen),
      energy: clamp(Math.round(bd.energy == null ? 3 : bd.energy), 0, 99),
      maxEnergy: clamp(Math.round(bd.maxEnergy || 3), 0, 99),
      block: clamp(Math.round(bd.block || 0), 0, 999),
      statuses: cleanStatuses(bd.statuses),
      resource: { resolve: 0, echo: 0, entropy: 0, seed: 0 },
      constellation: arr(bd.constellation).filter(function (a) { return ATTRS.indexOf(a) >= 0; }).slice(0, 2),
      resonanceHistory: arr(bd.resonanceHistory).filter(function (h) { return h && byId(D().resonances, h.id); }).slice(-60),
      turn: clamp(Math.floor(bd.turn || 1), 1, 999),
      log: arr(bd.log).filter(function (l) { return l && typeof l.text === 'string'; }).slice(-220),
      seq: clamp(Math.floor(bd.seq || 0), 0, 1e9),
      phaseStartSeq: clamp(Math.floor(bd.phaseStartSeq || 0), 0, 1e9),
      statusAge: cleanCountMap(bd.statusAge, null),
      stats: { dealt: 0, taken: 0, blocked: 0, played: 0, bestHit: 0, resonances: 0, healed: 0 },
      summons: arr(bd.summons).filter(function (sm) { return sm && summonDefs[sm.id]; }).slice(0, 2)
        .map(function (sm) {
          var sd = summonDefs[sm.id];
          return { id: sd.id, name: sd.name, hp: clamp(Math.round(sm.hp || sd.hp), 1, sd.hp),
            maxHp: sd.hp, atk: sd.atk || 0, block: sd.block || 0, desc: sd.desc, statuses: cleanStatuses(sm.statuses) };
        }),
      powers: arr(bd.powers).filter(function (x) { return typeof x === 'string'; }).slice(0, 40),
      flags: (bd.flags && typeof bd.flags === 'object' && !Array.isArray(bd.flags)) ? bd.flags : {},
      fxQueue: [], relicCounters: cleanCountMap(bd.relicCounters,
        function (id) { return !!relicDefOf(id); }),
      over: ['win', 'lose'].indexOf(bd.over) >= 0 ? bd.over : null,
      phase: ['win', 'lose'].indexOf(bd.over) >= 0 ? 'over' : 'player',
      resolving: 0,
      nodeType: ['battle', 'elite', 'boss'].indexOf(bd.nodeType) >= 0 ? bd.nodeType : 'battle',
      rift: !!bd.rift, lastTurnDamage: clamp(Math.round(bd.lastTurnDamage || 0), 0, 9999),
      shieldKeepNext: clamp(+bd.shieldKeepNext || 0, 0, 1),
      startedHp: clamp(Math.round(bd.startedHp || run.hp), 0, 999),
      energyLog: arr(bd.energyLog).filter(function (x) { return x && typeof x.source === 'string'; }).slice(-40)
    };
    if (bd.stats && typeof bd.stats === 'object') {
      Object.keys(S.battle.stats).forEach(function (k) {
        if (typeof bd.stats[k] === 'number' && isFinite(bd.stats[k]))
          S.battle.stats[k] = clamp(Math.floor(bd.stats[k]), 0, 1e9);
      });
    }
    if (bd.resource && typeof bd.resource === 'object') {
      ['resolve', 'echo', 'entropy', 'seed'].forEach(function (k) {
        S.battle.resource[k] = clamp(Math.round(bd.resource[k] || 0), 0, 9);
        if (S.battle.resource[k]) S.battle.statuses[k] = S.battle.resource[k];
      });
    }
    S.battle.enemies.forEach(function (e) { if (!e.intent && e.hp > 0) e.intent = chooseIntent(e); });
    if (!S.battle.enemies.length) S.battle = null;
  }
  S.shop = null;
  if (data.shop && Array.isArray(data.shop.cards)) {
    var sh = data.shop;
    S.shop = { kind: sh.kind === 'alchemy' ? 'alchemy' : 'shop',
      cards: arr(sh.cards).filter(function (id) { return !!cardDefOf(id); }),
      relics: arr(sh.relics).filter(function (id) { return !!relicDefOf(id); }),
      potions: arr(sh.potions).filter(function (id) { return !!potionDefOf(id); }),
      prices: {}, basePrices: {}, sold: {},
      removePrice: clamp(Math.round(sh.removePrice || 60), 0, 99999),
      upgradePrice: clamp(Math.round(sh.upgradePrice || 65), 0, 99999),
      transformPrice: clamp(Math.round(sh.transformPrice || 70), 0, 99999),
      rerollsLeft: clamp(Math.floor(sh.rerollsLeft == null ? 3 : sh.rerollsLeft), 0, 9),
      brewed: !!sh.brewed, slotExpanded: !!sh.slotExpanded };
    ['prices', 'basePrices'].forEach(function (bag) {
      if (sh[bag] && typeof sh[bag] === 'object') Object.keys(sh[bag]).forEach(function (k) {
        if (typeof sh[bag][k] === 'number' && isFinite(sh[bag][k]))
          S.shop[bag][k] = clamp(Math.round(sh[bag][k]), 0, 99999);
      });
    });
    if (sh.sold && typeof sh.sold === 'object') Object.keys(sh.sold).forEach(function (k) {
      if (sh.sold[k]) S.shop.sold[k] = true;
    });
  }
  S.event = (data.event && byId(D().events, data.event.defId))
    ? { defId: data.event.defId, hidden: !!data.event.hidden,
        resolved: !!data.event.resolved,
        result: typeof data.event.result === 'string' ? data.event.result.slice(0, 500) : null }
    : null;
  S.reward = null;
  if (data.reward && data.reward.claimed && typeof data.reward.claimed === 'object') {
    var rw = data.reward;
    S.reward = { nodeType: ['battle', 'elite', 'boss'].indexOf(rw.nodeType) >= 0 ? rw.nodeType : 'battle',
      gold: clamp(Math.round(rw.gold || 0), 0, 99999),
      cards: arr(rw.cards).filter(function (id) { return !!cardDefOf(id); }),
      relicChoices: arr(rw.relicChoices).filter(function (id) { return !!relicDefOf(id); }),
      potion: potionDefOf(rw.potion) ? rw.potion : null, rift: !!rw.rift,
      relicFallbackGold: clamp(Math.round(rw.relicFallbackGold || 0), 0, 99999),
      claimed: { gold: !!rw.claimed.gold, card: !!rw.claimed.card,
        relic: !!rw.claimed.relic, potion: !!rw.claimed.potion },
      chapter: clamp(Math.floor(rw.chapter || 0), 0, 3) };
  }
  S.pending = null;
  if (data.pending && ['camp', 'treasure', 'forge', 'shrine', 'observatory'].indexOf(data.pending.kind) >= 0) {
    S.pending = { kind: data.pending.kind, used: !!data.pending.used,
      opened: !!data.pending.opened, declined: !!data.pending.declined,
      tier: ['normal', 'fine', 'legend'].indexOf(data.pending.tier) >= 0 ? data.pending.tier : 'normal',
      copies: clamp(Math.floor(data.pending.copies || 1), 0, 9),
      actionsLeft: clamp(Math.floor(data.pending.actionsLeft == null
        ? (data.pending.used ? 0 : 1) : data.pending.actionsLeft), 0, 3),
      result: (data.pending.result && typeof data.pending.result === 'object') ? data.pending.result : null };
  }
  var screens = ['map','battle','shop','event','camp','treasure','forge','shrine','observatory','reward'];
  S.screen = screens.indexOf(data.screen) >= 0 ? data.screen : 'map';
  if (S.screen === 'battle' && !S.battle) S.screen = 'map';
  if (S.screen === 'shop' && !S.shop) S.screen = 'map';
  if (S.screen === 'event' && !S.event) S.screen = 'map';
  if (S.screen === 'reward' && !S.reward) S.screen = 'map';
  if (['camp', 'treasure', 'forge', 'shrine', 'observatory'].indexOf(S.screen) >= 0 &&
      (!S.pending || S.pending.kind !== S.screen)) S.screen = 'map';
  // Save compat (M-333): older saves may lack relicStats / relicGain.
  if (!S.run.relicStats || typeof S.run.relicStats !== 'object' || Array.isArray(S.run.relicStats)) S.run.relicStats = {};
  Object.keys(S.run.relicStats).forEach(function (id) {
    if (!relicDefOf(id) || typeof S.run.relicStats[id] !== 'number' || !isFinite(S.run.relicStats[id]))
      delete S.run.relicStats[id];
    else S.run.relicStats[id] = clamp(Math.floor(S.run.relicStats[id]), 0, 1e9);
  });
  if (!S.run.relicGain || typeof S.run.relicGain !== 'object' || Array.isArray(S.run.relicGain)) S.run.relicGain = {};
  Object.keys(S.run.relicGain).forEach(function (id) {
    if (!relicDefOf(id)) delete S.run.relicGain[id]; else relicGainOf(id);
  });
  arr(S.run.relics).forEach(function (id) { relicGainOf(id); });
  S.run.startedAt = Date.now(); S.run.elapsedBase = S.run.elapsed || 0;
  updateGrowth(false);
  return true;
}
function loadRun() {
  var raw = lsGet('astral_requiem_run'); if (!raw) return false;
  try { return restore(JSON.parse(raw)); } catch (e) { return false; }
}
function hasSave() { return !!lsGet('astral_requiem_run'); }
function clearRun() { lsDel('astral_requiem_run'); }
function checksum(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) >>> 0; return h.toString(36); }
function exportSave() {
  var body = JSON.stringify({ meta: S.meta, game: snapshot() });
  return JSON.stringify({ app: 'astral_requiem', version: SAVE_VERSION, check: checksum(body), body: body });
}
function importSave(json) {
  try {
    var outer = typeof json === 'string' ? JSON.parse(json) : json;
    if (!outer || outer.app !== 'astral_requiem' || typeof outer.body !== 'string') return { ok: false, reason: 'Invalid save format' };
    if (typeof outer.version === 'number' && outer.version > SAVE_VERSION)
      return { ok: false, reason: 'Save version is newer than this game' };
    if (checksum(outer.body) !== outer.check) return { ok: false, reason: 'Save corrupted (checksum failed)' };
    var inner = JSON.parse(outer.body);
    // Validate the adventure first so a bad import never clobbers meta.
    if (inner.game && inner.game.run) {
      var keep = { screen: S.screen, run: S.run, battle: S.battle, shop: S.shop,
                   event: S.event, reward: S.reward, pending: S.pending };
      if (!restore(inner.game)) {
        S.screen = keep.screen; S.run = keep.run; S.battle = keep.battle; S.shop = keep.shop;
        S.event = keep.event; S.reward = keep.reward; S.pending = keep.pending;
        return { ok: false, reason: 'Save is missing adventure data' };
      }
    }
    if (inner.meta) { S.meta = sanitizeMeta(inner.meta); saveMeta(); }
    if (inner.game && inner.game.run) saveRun();
    return { ok: true };
  } catch (e) { return { ok: false, reason: 'Could not parse save' }; }
}

/* ---------------- run setup ---------------- */
function starterDeck(c) {
  var ids = [];
  arr(c.deck).forEach(function (e) {
    if (typeof e === 'string') ids.push(e);
    else if (e && e.id) { var n = e.n || e.count || 1; for (var i = 0; i < n; i++) ids.push(e.id); }
  });
  if (!ids.length) { // fall back to this class's starter cards, 4 attack / 4 defense / 2 signature
    var cls = charCls(), pool = arr(D().cards).filter(function (k) { return k.cls === cls; });
    var atk = pool.filter(function (k) { return k.type === 'attack'; });
    var def = pool.filter(function (k) { return k.type !== 'attack'; });
    var i;
    for (i = 0; i < 4 && atk.length; i++) ids.push(atk[i % Math.min(2, atk.length)].id);
    for (i = 0; i < 4 && def.length; i++) ids.push(def[i % Math.min(2, def.length)].id);
    for (i = 0; i < 2 && pool.length > 2; i++) ids.push(pool[2 + i].id);
  }
  return ids.filter(function (id) { return !!cardDefOf(id); })
            .map(function (id) { return { uid: uid(), id: id, up: false }; });
}
function defaultObjectives() {
  return [
    { id: 'elites', label: 'Defeat 3 elites', progress: 0, target: 3, done: false, reward: 60 },
    { id: 'resonances', label: 'Trigger Astral Track Resonance 10 times', progress: 0, target: 10, done: false, reward: 50 },
    { id: 'relics', label: 'Obtain 5 relics', progress: 0, target: 5, done: false, reward: 50 },
    { id: 'flawless', label: 'Complete a flawless battle', progress: 0, target: 1, done: false, reward: 40 },
    { id: 'hidden', label: 'Discover a hidden event', progress: 0, target: 1, done: false, reward: 70 }
  ];
}
function bumpObjective(id, delta) {
  var r = S.run; if (!r) return;
  arr(r.objectives).forEach(function (o) {
    if (o.id !== id || o.done) return;
    o.progress = Math.min(o.target, o.progress + (delta || 1));
    if (o.progress >= o.target) {
      o.done = true; var paid = gainGold(o.reward || 0);
      chronicle('Objective complete: ' + o.label + ' (+' + paid + ' gold)');
      fxq('gold', 'player', o.reward || 0, 'Objective complete +' + (o.reward || 0), '#e5c98a');
    }
  });
}
function applyBlessing(id) {
  var r = S.run, b = byId(D().blessings, id); if (!b) return;
  var p = b.params || b.fx || {};
  if (Array.isArray(p)) { p.forEach(function (f) { applyRunFx(f, 'Blessing'); }); return; }
  if (p.gold) gainGold(p.gold);
  if (p.maxHp) { r.maxHp += p.maxHp; r.hp += p.maxHp; }
  if (p.heal) r.hp = Math.min(r.maxHp, r.hp + p.heal);
  if (p.relic) gainRelic(p.relic === true ? randomRelicId() : p.relic);
  if (p.potion) gainPotion(p.potion === true ? randomPotionId() : p.potion);
  if (p.card) addCardToDeck(p.card === true ? (pick(rewardPool()) || {}).id : p.card);
  if (p.upgrade) { var c = pick(r.deck.filter(function (x) { return !x.up; })); if (c) c.up = true; }
  r.blessingParams = p; // battle-scoped parts (block/draw/energy) read in startBattle
  chronicle('Starting blessing: ' + (b.cn || b.name || id));
}

function dailyInfo(date) {
  var d = date || new Date(), chars = arr(D().chars);
  var idx = chars.length
    ? (d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) % chars.length : 0;
  var seed = dailySeed(d);
  var byDate = (S.meta.stats && S.meta.stats.dailyBestByDate) || {};
  return { seed: seed, charId: chars[idx] && chars[idx].id, difficulty: 'standard',
    ascension: 0, localOnly: true,
    rules: 'Fixed class and seed for the local date; Standard difficulty; local best score only, no online leaderboard.',
    best: Math.max((S.meta.stats && S.meta.stats.dailyBest) || 0, byDate[seed] || 0),
    bestForDate: byDate[seed] || 0 };
}
function newRun(opts) {
  opts = opts || {};
  var chars = arr(D().chars);
  var mode = opts.mode || (opts.custom ? 'custom' : 'normal');
  var custom = sanitizeCustom(opts.custom || {});
  var daily = mode === 'daily' ? dailyInfo() : null;
  var c = byId(chars, daily ? daily.charId : opts.charId) || chars[0] || { id: 'dawn', hp: 80 };
  var seed = daily ? daily.seed
    : (opts.seed != null && opts.seed !== '' ? opts.seed : Math.floor(Math.random() * 1e9));
  // Ascension unlock gate (M-536): standard/daily runs may only use unlocked
  // levels; custom runs (separate scores) may preview any level.
  var wantAsc = opts.ascension != null ? opts.ascension
    : (custom.ascension != null ? custom.ascension : 0);
  wantAsc = clamp(Math.floor(wantAsc || 0), 0, 10);
  if (mode !== 'custom') {
    var unlocked = clamp(Math.floor((S.meta.unlocks && S.meta.unlocks.ascension) || 0), 0, 10);
    wantAsc = Math.min(wantAsc, unlocked);
  }
  S.battle = null; S.shop = null; S.event = null; S.reward = null; S.pending = null;
  S.run = {
    seed: seed, rng: hashSeed(seed), uidSeq: 0,
    charId: c.id, hp: c.hp || 75, maxHp: c.hp || 75,
    gold: custom.startGold != null ? custom.startGold : 99,
    deck: [], relics: [], potions: [], potionSlots: custom.potionSlots || 3,
    chapter: 0, map: null, floor: 0,
    ascension: wantAsc, difficulty: daily ? 'standard' : (opts.difficulty == null ? 'standard' : opts.difficulty),
    blessing: opts.blessingId || null, blessingParams: null,
    mode: mode, custom: custom, resonanceHistory: [],
    stats: { battles: 0, wins: 0, elites: 0, bosses: 0, resonances: 0, cardsPlayed: 0, dealt: 0, taken: 0,
             healed: 0, goldEarned: 0, goldSpent: 0, potionsUsed: 0, upgrades: 0, removes: 0, events: 0,
             rooms: {}, resonanceTypes: {}, flawless: 0, maxHit: 0, shopVisits: 0, rests: 0 },
    objectives: defaultObjectives(), chronicle: [], eventsSeen: [], bossesSeen: [],
    relicStats: {}, relicGain: {},
    removeCount: 0, rerollCount: 0, startedAt: Date.now(), elapsed: 0, elapsedBase: 0, finished: false
  };
  var r = S.run;
  r.difficulty = difficultyDef().id; // canonical id (pilgrim/standard/nightmare)
  if (custom.maxHp) { r.maxHp = custom.maxHp; r.hp = custom.maxHp; }
  if (custom.hpMul) { r.maxHp = Math.round(r.maxHp * custom.hpMul); r.hp = r.maxHp; }
  r.deck = starterDeck(c);
  if (custom.deckSize && r.deck.length > custom.deckSize) r.deck = r.deck.slice(0, custom.deckSize);
  var starterRelic = c.relicId || c.relic;
  if (starterRelic && relicDefOf(starterRelic)) { r.relics.push(starterRelic); relicGainOf(starterRelic);
    S.meta.stats.relicObtained = S.meta.stats.relicObtained || {};
    S.meta.stats.relicObtained[starterRelic] = (S.meta.stats.relicObtained[starterRelic] || 0) + 1; }
  if ((r.ascension || 0) >= 8) { var curse = arr(D().cards).filter(function (k) { return k.type === 'curse'; })[0]; if (curse) r.deck.push({ uid: uid(), id: curse.id, up: false }); }
  if (opts.blessingId) applyBlessing(opts.blessingId);
  r.deck.forEach(function (inst) { metaSet('cardsCollected', inst.id); });
  r.relics.forEach(function (id) { metaSet('relicsFound', id); });
  r.growthStage = 1; updateGrowth(false);
  r.map = genMap(0);
  triggerRelics('chapterStart', { chapter: 1 });
  S.screen = 'map';
  chronicle('The Starbinder enters the Fallen Star Sanctuary, seed ' + seed);
  metaStat('runs');
  saveRun();
  return r;
}
function dailySeed(date) {
  var d = date || new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}
function customRun(opts) {
  opts = opts || {};
  return newRun({ charId: opts.charId, difficulty: opts.difficulty,
                  ascension: opts.ascension != null ? opts.ascension
                    : (opts.custom && opts.custom.ascension),
                  seed: opts.seed, mode: 'custom', blessingId: opts.blessingId,
                  custom: opts.custom || opts });
}

/* Game state machine (M-605..M-610). S.screen stays the UI-facing screen id;
   stateName() exposes the spec enum, battle.phase guards input (M-611..614). */
var STATES = ['TITLE', 'CHARACTER_SELECT', 'DIFFICULTY_SELECT', 'STARTING_BLESSING', 'MAP',
  'COMBAT_START', 'PLAYER_TURN', 'PLAYER_TARGETING', 'RESOLVING_ACTION', 'ENEMY_TURN',
  'COMBAT_VICTORY', 'REWARD', 'SHOP', 'EVENT', 'CAMPFIRE', 'TREASURE',
  'BLACKSMITH', 'ALCHEMIST', 'SHRINE', 'OBSERVATORY', 'RIFT',
  'ACT_COMPLETE', 'GAME_OVER', 'RUN_VICTORY'];
function stateName() {
  if (S.battle && S.screen === 'battle') {
    if (S.battle.over === 'win') return 'COMBAT_VICTORY';
    if (S.battle.over === 'lose') return 'GAME_OVER';
    if ((S.battle.resolving || 0) > 0) return 'RESOLVING_ACTION';
    if (S.battle.phase === 'enemy') return 'ENEMY_TURN';
    return 'PLAYER_TURN';
  }
  return { title: 'TITLE', char: 'CHARACTER_SELECT', map: 'MAP', reward: 'REWARD',
    shop: S.shop && S.shop.kind === 'alchemy' ? 'ALCHEMIST' : 'SHOP',
    event: 'EVENT', camp: 'CAMPFIRE', treasure: 'TREASURE', forge: 'BLACKSMITH',
    shrine: 'SHRINE', observatory: 'OBSERVATORY',
    victory: 'RUN_VICTORY', gameover: 'GAME_OVER' }[S.screen] || 'TITLE';
}

/* ---------------- map (§17: branching, guaranteed services, boss reachable) ---------------- */
function genMap(chapter) {
  var r = S.run, custom = (r && r.custom) || {};
  /* 9-12 layers per chapter: 9 exploration rows + boss row = 10 layers (custom.mapRows adjusts 9-10 exploration rows) */
  var rows = Math.max(9, Math.min(10, custom.mapRows || 9)), nodes = [], edges = [], byRow = [], idSeq = 0;
  var typeWeights = [
    ['battle', 46], ['elite', 11 * (custom.eliteRate || 1)], ['event', 13 * (custom.eventRate || 1)],
    ['shop', 6], ['camp', 7], ['treasure', 5], ['forge', 4], ['alchemy', 3],
    ['shrine', 3], ['observatory', 2], ['rift', 2], ['hidden', 1.5]
  ];
  function rollType(row) {
    if (row === 0) return 'battle';
    var pool = typeWeights.filter(function (t) {
      if (row <= 1 && (t[0] === 'elite' || t[0] === 'rift')) return false;
      return true;
    });
    return weightedPick(pool, function (t) { return t[1]; })[0];
  }
  for (var row = 0; row < rows; row++) {
    var count = row === 0 ? ri(2, 3) : ri(2, 4);
    var cols = [];
    for (var i = 0; i < count; i++) {
      var node = { id: 'n' + (idSeq++), row: row, col: i, type: rollType(row),
                   x: count === 1 ? 50 : 12 + (76 * i) / (count - 1) + ri(-4, 4),
                   y: 6 + (row * 82) / rows, visited: false, available: row === 0,
                   revealed: true };
      nodes.push(node); cols.push(node);
    }
    byRow.push(cols);
  }
  // guarantees: a shop, a camp, an elite route, an event, and rest before the boss
  function ensure(type, rowMin, rowMax) {
    var ok = nodes.some(function (n) { return n.type === type && n.row >= rowMin && n.row <= rowMax; });
    if (ok) return;
    var cands = nodes.filter(function (n) { return n.row >= rowMin && n.row <= rowMax && n.type === 'battle'; });
    if (!cands.length)
      cands = nodes.filter(function (n) { return n.row >= rowMin && n.row <= rowMax &&
        ['forge', 'alchemy', 'shrine', 'observatory', 'rift', 'hidden'].indexOf(n.type) >= 0; });
    if (cands.length) pick(cands).type = type;
  }
  ensure('shop', 2, rows - 2); ensure('camp', 3, rows - 1); ensure('elite', 2, rows - 1);
  ensure('event', 1, rows - 2); ensure('treasure', 1, rows - 1);
  /* longer chapter: at least two camps and two shops so the route stays fair */
  var CONVERTIBLE = ['forge', 'alchemy', 'shrine', 'observatory', 'rift', 'hidden'];
  function ensureCount(type, count, rowMin, rowMax) {
    var guard = 0;
    while (nodes.filter(function (n) { return n.type === type; }).length < count && guard++ < 8) {
      var cands = nodes.filter(function (n) { return n.row >= rowMin && n.row <= rowMax && n.type === 'battle'; });
      if (!cands.length) /* rare maps roll almost no battles: convert a non-guaranteed room */
        cands = nodes.filter(function (n) { return n.row >= rowMin && n.row <= rowMax && CONVERTIBLE.indexOf(n.type) >= 0; });
      if (!cands.length) break;
      pick(cands).type = type;
    }
  }
  ensureCount('camp', 2, 4, rows - 1); ensureCount('shop', 2, 2, rows - 2);
  ensureCount('elite', 2, 3, rows - 1); ensureCount('event', 2, 1, rows - 2);
  var lastRow = byRow[rows - 1];
  if (!lastRow.some(function (n) { return n.type === 'camp' || n.type === 'shop'; })) {
    var restCand = lastRow.filter(function (n) { return n.type === 'battle'; })[0] ||
                   lastRow.filter(function (n) { return ['elite', 'treasure', 'shop', 'camp'].indexOf(n.type) < 0; })[0] ||
                   lastRow[0];
    restCand.type = 'camp';
  }
  /* rest conversion must not eat other guarantees: re-verify all (battle-only conversions) */
  ensureCount('elite', 2, 3, rows - 2); ensure('treasure', 1, rows - 2);
  ensureCount('camp', 2, 4, rows - 1); ensureCount('shop', 2, 2, rows - 2);
  ensureCount('event', 2, 1, rows - 2);
  nodes.forEach(function (n) { if (n.type === 'hidden') n.revealed = false; }); // M-368: found by scouting
  var boss = { id: 'n' + (idSeq++), row: rows, col: 0, type: 'boss', x: 50, y: 95, visited: false, available: false, revealed: true };
  nodes.push(boss); byRow.push([boss]);
  for (var rr = 0; rr < byRow.length - 1; rr++) {
    var cur = byRow[rr], nxt = byRow[rr + 1];
    cur.forEach(function (n) {
      var sorted = nxt.slice().sort(function (a, b) { return Math.abs(a.x - n.x) - Math.abs(b.x - n.x); });
      edges.push([n.id, sorted[0].id]);
      if (sorted[1] && rnd() < 0.55) edges.push([n.id, sorted[1].id]);
    });
    nxt.forEach(function (n) { // every node reachable from above
      if (!edges.some(function (e) { return e[1] === n.id; })) {
        var near = cur.slice().sort(function (a, b) { return Math.abs(a.x - n.x) - Math.abs(b.x - n.x); })[0];
        edges.push([near.id, n.id]);
      }
    });
  }
  /* M-371: no route may be forced through 4+ consecutive non-combat rooms.
     Repair by converting a mid-route service room to a battle, then
     re-verify the service guarantees (bounded loop, seeded RNG only). */
  var COMBAT_TYPES = { battle: 1, elite: 1, boss: 1, rift: 1 };
  function forcedNonCombat() {
    var byIdMap = {}; nodes.forEach(function (n) { byIdMap[n.id] = n; });
    var best = {};
    nodes.filter(function (n) { return n.row === 0; }).forEach(function (n) {
      var c0 = COMBAT_TYPES[n.type] ? 0 : 1; best[n.id] = { mx: c0, st: c0 };
    });
    edges.slice().sort(function (a, b) { return byIdMap[a[0]].row - byIdMap[b[0]].row; })
      .forEach(function (e) {
        if (!best[e[0]]) return;
        var st = COMBAT_TYPES[byIdMap[e[1]].type] ? 0 : best[e[0]].st + 1;
        var mx = Math.max(best[e[0]].mx, st);
        if (!best[e[1]] || mx < best[e[1]].mx || (mx === best[e[1]].mx && st < best[e[1]].st))
          best[e[1]] = { mx: mx, st: st };
      });
    return best[boss.id] ? best[boss.id].mx : 0;
  }
  for (var repair = 0; repair < 12 && forcedNonCombat() >= 4; repair++) {
    var cands = nodes.filter(function (n) {
      return n.row >= 2 && n.row <= rows - 1 && !COMBAT_TYPES[n.type] &&
        ['shop', 'camp'].indexOf(n.type) < 0;
    });
    if (!cands.length) cands = nodes.filter(function (n) {
      return n.row >= 2 && n.row <= rows - 1 && !COMBAT_TYPES[n.type];
    });
    if (!cands.length) break;
    pick(cands).type = 'battle';
    ensureCount('shop', 2, 2, rows - 2); ensureCount('camp', 2, 4, rows - 1);
    ensureCount('elite', 2, 3, rows - 2); ensureCount('event', 2, 1, rows - 2);
    ensure('treasure', 1, rows - 2);
    nodes.forEach(function (n) { n.revealed = n.type !== 'hidden'; });
  }
  return { chapter: chapter, nodes: nodes, edges: edges, current: null, rows: rows + 1 };
}
function nodeById(id) { return S.run && S.run.map ? byId(S.run.map.nodes, id) : null; }
function availableNodes() {
  if (!S.run || !S.run.map) return [];
  return S.run.map.nodes.filter(function (n) { return n.available && !n.visited; });
}
function refreshAvailable() {
  var map = S.run.map;
  map.nodes.forEach(function (n) { n.available = false; });
  if (!map.current) { map.nodes.forEach(function (n) { if (n.row === 0 && !n.visited) n.available = true; }); return; }
  map.edges.forEach(function (e) {
    if (e[0] === map.current) { var n = nodeById(e[1]); if (n && !n.visited) n.available = true; }
  });
}
var ROOM_NAMES = { battle: 'Battle', elite: 'Elite Battle', boss: 'Chapter Boss', shop: 'Astral Shop', camp: 'Campsite', event: 'Mystery Event',
                   treasure: 'Treasure Chest', forge: 'Smithy', alchemy: 'Alchemy Workshop', shrine: 'Temple', observatory: 'Observatory',
                   rift: 'Void Rift', hidden: 'Hidden Room' };
function enterNode(nodeId) {
  var r = S.run, node = nodeById(nodeId);
  if (!r || !node) return { ok: false, reason: 'Room does not exist' };
  if (S.screen !== 'map') return { ok: false, reason: 'Finish the current room first' };
  if (node.visited) return { ok: false, reason: 'Already visited' };
  if (!node.available) return { ok: false, reason: 'The Astral Track does not yet reach this room' };
  node.visited = true; node.available = false; node.revealed = true;
  r.map.current = node.id; r.floor++;
  r.stats.rooms[node.type] = (r.stats.rooms[node.type] || 0) + 1;
  metaSet('roomTypes', node.type);
  chronicle('Entered ' + (ROOM_NAMES[node.type] || node.type) + ' (Chapter ' + (r.chapter + 1) + ')');
  triggerRelics('mapNode', { node: node });
  var type = node.type;
  if (type === 'battle' || type === 'elite' || type === 'boss' || type === 'rift') {
    startBattle(type === 'rift' ? 'elite' : type, { rift: type === 'rift' });
  } else if (type === 'shop' || type === 'alchemy') {
    S.shop = genShop(type); S.screen = 'shop'; r.stats.shopVisits++;
  } else if (type === 'event' || type === 'hidden') {
    S.event = pickEvent(type === 'hidden'); S.screen = 'event';
    if (type === 'hidden') bumpObjective('hidden');
  } else if (type === 'camp') { var campActions = 1 + (S.run.relics.indexOf('campfire_ember') >= 0 ? 1 : 0); S.pending = { kind: 'camp', used: false, actionsLeft: campActions }; S.screen = 'camp'; }
  else if (type === 'treasure') { S.pending = { kind: 'treasure', opened: false, tier: weightedPick(['normal', 'fine', 'legend'], function (t) { return t === 'normal' ? 6 : t === 'fine' ? 3 : 1; }) }; S.screen = 'treasure'; }
  else if (type === 'forge') { S.pending = { kind: 'forge', used: false, copies: 1 }; S.screen = 'forge'; }
  else if (type === 'shrine') { S.pending = { kind: 'shrine', used: false }; S.screen = 'shrine'; }
  else if (type === 'observatory') { S.pending = { kind: 'observatory', used: false }; S.screen = 'observatory'; }
  else { S.screen = 'map'; }
  checkAchievements(); saveRun();
  return { ok: true, type: type, node: node };
}
function leaveRoom() {
  if (S.screen === 'map' || S.screen === 'title') return { ok: false, reason: 'Not in a room' };
  if (S.battle && !S.battle.over) return { ok: false, reason: 'Cannot leave during combat' };
  if (S.reward) return { ok: false, reason: 'Claim or skip the reward first' };
  S.shop = null; S.event = null; S.pending = null; S.reward = null; S.battle = null;
  refreshAvailable(); S.screen = 'map'; saveRun();
  return { ok: true };
}

/* ---------------- content pools ---------------- */
function rewardPool() {
  var cls = charCls();
  return arr(D().cards).filter(function (k) {
    if (k.type === 'curse' || k.type === 'status') return false;
    if (k.rarity === 'starter' || k.rarity === 'corrupted') return false;
    return k.cls === cls || k.cls === 'common' || !k.cls;
  });
}
function rollRarity(bonus) {
  var ch = S.run ? S.run.chapter : 0, x = rnd() * 100;
  var legend = 1 + ch * 0.7 + (bonus || 0), rare = 7 + ch * 2 + (bonus || 0) * 2, uncommon = 27 + ch * 2;
  if (x < legend) return 'legendary';
  if (x < legend + rare) return 'rare';
  if (x < legend + rare + uncommon) return 'uncommon';
  return 'common';
}
function rollRewardCards(count, bonus, rarityForce) {
  var pool = rewardPool(), out = [], guard = 0;
  while (out.length < count && guard++ < 80) {
    var rarity = rarityForce || rollRarity(bonus);
    var cands = pool.filter(function (k) { return k.rarity === rarity && out.indexOf(k.id) < 0; });
    if (!cands.length) cands = pool.filter(function (k) { return out.indexOf(k.id) < 0; });
    if (!cands.length) break;
    out.push(pick(cands).id);
  }
  return out;
}
function relicPool(bossOnly) {
  var cls = charCls(), owned = (S.run && S.run.relics) || [];
  return arr(D().relics).filter(function (x) {
    if (owned.indexOf(x.id) >= 0) return false;
    if (x.starter || x.cat === 'starter') return false;
    if (x.cls && x.cls !== 'any' && x.cls !== 'common' && x.cls !== cls) return false;
    var isBoss = x.cat === 'boss' || x.cat === 'special' || x.boss;
    return bossOnly ? isBoss : true;
  });
}
function randomRelicId(bossOnly) {
  var pool = relicPool(bossOnly);
  if (!pool.length && bossOnly) pool = relicPool(false);
  var r = pick(pool); return r ? r.id : null;
}
/* Sample up to count DISTINCT relic ids (boss 3-choice / shop stock must not
   shrink from duplicate rolls: M-440/M-469). */
function randomRelicIds(count, bossOnly) {
  var pool = shuffle(relicPool(bossOnly).slice());
  if (pool.length < count && bossOnly) {
    var extra = shuffle(relicPool(false).filter(function (x) {
      return !pool.some(function (y) { return y.id === x.id; });
    }));
    pool = pool.concat(extra);
  }
  return pool.slice(0, count).map(function (x) { return x.id; });
}
function potionPool() {
  var cls = charCls();
  return arr(D().potions).filter(function (p) { return !p.cls || p.cls === 'any' || p.cls === 'common' || p.cls === cls; });
}
function randomPotionId() { var p = pick(potionPool()); return p ? p.id : null; }

function gainRelic(id) {
  var r = S.run; if (!r || !id || !relicDefOf(id)) return false;
  if (r.relics.indexOf(id) >= 0) { gainGold(40, 'Duplicate relic converted'); return false; }
  r.relics.push(id);
  relicGainOf(id); // zeroed gain entry exists from acquisition (M-333)
  S.meta.stats.relicObtained = S.meta.stats.relicObtained || {};
  S.meta.stats.relicObtained[id] = (S.meta.stats.relicObtained[id] || 0) + 1;
  var rdef = relicDefOf(id);
  if (rdef.params && rdef.params.maxHp) { r.maxHp = Math.max(10, r.maxHp + rdef.params.maxHp); r.hp = Math.min(r.hp, r.maxHp); }
  metaSet('relicsFound', id);
  bumpObjective('relics', 0); // progress synced below
  arr(r.objectives).forEach(function (o) { if (o.id === 'relics') o.progress = Math.min(o.target, Math.max(0, r.relics.length - 1)); });
  bumpObjective('relics', 0);
  chronicle('Gained relic: ' + (relicDefOf(id).cn || relicDefOf(id).name || id));
  fxq('relic', 'player', 1, relicDefOf(id).cn || id, '#e5c98a', { relicId: id });
  updateGrowth(true);
  checkAchievements();
  return true;
}
function gainPotion(id) {
  var r = S.run; if (!r || !id || !potionDefOf(id)) return false;
  if (r.potions.length >= (r.potionSlots || 3)) { chronicle('Potion slots full'); return false; }
  r.potions.push(id);
  chronicle('Gained potion: ' + (potionDefOf(id).cn || potionDefOf(id).name || id));
  return true;
}
function addCardToDeck(id, up) {
  var r = S.run, def = cardDefOf(id); if (!r || !def) return null;
  var inst = { uid: uid(), id: id, up: !!up };
  r.deck.push(inst);
  metaSet('cardsCollected', id);
  chronicle('Added to deck: ' + (def.cn || def.name));
  checkAchievements();
  return inst;
}
function removeCard(cardUid) {
  var r = S.run, i = r.deck.findIndex(function (c) { return c.uid === cardUid; });
  if (i < 0) return { ok: false, reason: 'Card is not in your deck' };
  var def = cardDefOf(r.deck[i].id);
  r.deck.splice(i, 1); r.stats.removes++;
  if (def && def.type === 'curse') { metaStat('cursesRemoved'); }
  chronicle('Removed card: ' + (def ? def.cn || def.name : cardUid));
  checkAchievements(); saveRun();
  return { ok: true };
}
function upgradeCard(cardUid) {
  var r = S.run, inst = r.deck.filter(function (c) { return c.uid === cardUid; })[0];
  if (!inst) return { ok: false, reason: 'Card is not in your deck' };
  if (inst.up) return { ok: false, reason: 'Already upgraded' };
  var def = cardDefOf(inst.id);
  if (def && (def.type === 'curse' || def.type === 'status')) return { ok: false, reason: 'This card cannot be upgraded' };
  inst.up = true; r.stats.upgrades++; metaStat('upgrades');
  chronicle('Upgraded card: ' + (def ? def.cn || def.name : inst.id));
  sfx('upgrade'); checkAchievements(); saveRun();
  return { ok: true };
}
function gainGold(n, why, opts) {
  var r = S.run; if (!r || !n) return 0;
  var bonus = 0;
  // Golden Coin text is exact: only normal-combat gold rewards are increased,
  // not events, treasure, objectives or elite/boss loot.
  if (n > 0 && opts && (opts.combatGold === 'normal' || opts.combatGold === 'battle')) arr(r.relics).forEach(function (id) {
    var def = relicDefOf(id);
    if (def && def.trigger === 'goldGain' && def.params) {
      var part = Math.floor(n * ((def.params.pct || 0) / 100)) + (def.params.flat || 0);
      bonus += part;
      countRelicTrigger(id); addRelicGain(id, 'gold', part); // M-333 actual bonus gold
    }
  });
  var total = n + bonus;
  if (total > 0) total = Math.floor(total * scaling().goldMul); // difficulty gold reward rate
  r.gold = Math.max(0, r.gold + total); // gold never negative
  if (total > 0) r.stats.goldEarned += total;
  if (why) chronicle(why + ': ' + (total >= 0 ? '+' : '') + total + ' gold');
  return total;
}

/* ---------------- statuses (§12, all 20) ---------------- */
function holderStatuses(holder) { return holder === 'player' ? S.battle.statuses : holder.statuses; }
function holderKey(holder) { return holder === 'player' ? 'player' : holder.uid; }
function applyStatus(holder, status, n, source) {
  var b = S.battle; if (!b || !status || !n) return 0;
  status = normId(status);
  if (status === 'regeneration') status = 'regen';
  if (status === 'vulnerable') status = 'vulnerable';
  if (RESOURCE_OF[charCls()] === status || ['resolve', 'echo', 'entropy', 'seed'].indexOf(status) >= 0) {
    gainResource(status, n); return n;
  }
  var st = holderStatuses(holder);
  if (n > 0 && NEGATIVE[status] && (st.ward || 0) > 0) {
    st.ward--; if (st.ward <= 0) delete st.ward;
    log('status', (holder === 'player' ? 'You' : holderName(holder)) + '\'s Ward negated a debuff');
    fxq('ward', holderKey(holder), 1, 'Negated by Ward', '#e4d7ee');
    return 0;
  }
  if (holder !== 'player' && holder.boss && status === 'stasis') {
    // Bosses cannot be fully controlled (M-306/M-309): Stasis weakens the
    // corresponding action instead - exactly 2 Weak per stack (Dream Prison text).
    status = 'weak'; n = Math.max(1, n) * 2;
    log('status', holderName(holder) + ' resisted Stasis; ' + n + ' Weak applied instead');
  } else if (holder !== 'player' && holder.boss && status === 'silence') {
    status = 'weak'; n = Math.max(1, n);
    log('status', holderName(holder) + ' resisted Silence; ' + n + ' Weak applied instead');
  }
  st[status] = (st[status] || 0) + n;
  // Boss control-duration cap: Weak/Vulnerable/Frail cannot be stacked into a
  // permanent lock (M-309). Damage-over-time stacks are uncapped build paths.
  if (holder !== 'player' && holder.boss && n > 0 &&
      (status === 'weak' || status === 'vulnerable' || status === 'frail') && st[status] > 3) {
    st[status] = 3;
    log('status', holderName(holder) + ' shrugs off excess ' + status + ' (boss cap 3)');
  }
  if (status === 'mark' && st[status] > 12) st[status] = 12;
  if (st[status] <= 0) delete st[status];
  b.statusAge = b.statusAge || {};
  b.statusAge[holderKey(holder) + ':' + status] = b.seq || 0;
  var def = (D().statuses || {})[status];
  var label = (def && (def.cn || def.name)) || status;
  log('status', (holder === 'player' ? 'You' : holderName(holder)) + (n > 0 ? 'Gained' : 'Lost') + Math.abs(n) + ' stacks' + label);
  fxq('status', holderKey(holder), n, label + (n > 0 ? '+' : '') + n, NEGATIVE[status] ? '#a16deb' : '#5ecf9b');
  if (holder !== 'player') {
    if (status === 'corrosion') metaStat('maxCorrosionSeen', 0), S.meta.stats.maxCorrosionSeen = Math.max(S.meta.stats.maxCorrosionSeen || 0, st.corrosion || 0);
    if (status === 'burn') S.meta.stats.maxBurnSeen = Math.max(S.meta.stats.maxBurnSeen || 0, st.burn || 0);
  }
  return n;
}
function cleanse(holder, count) {
  var st = holderStatuses(holder), removed = [];
  Object.keys(st).forEach(function (k) {
    if (NEGATIVE[k] && removed.length < (count || 1)) { removed.push(k); delete st[k]; }
  });
  if (removed.length) log('status', 'Cleansed ' + removed.length + ' debuff type(s)');
  return removed.length;
}
function gainResource(res, n) {
  var b = S.battle; if (!b || !res || !n) return 0;
  var cap = res === 'entropy' ? 9 : 9;
  var before = b.resource[res] || 0;
  b.resource[res] = clamp(before + n, 0, cap);
  b.statuses[res] = b.resource[res]; if (!b.resource[res]) delete b.statuses[res];
  var names = { resolve: 'Resolve', echo: 'Echo', entropy: 'Entropy', seed: 'Seeds' };
  if (b.resource[res] !== before) {
    log('resource', names[res] + ' ' + before + ' → ' + b.resource[res]);
    fxq('resource', 'player', b.resource[res] - before, names[res] + (n > 0 ? '+' : '') + (b.resource[res] - before), '#e5c98a');
  }
  return b.resource[res] - before;
}
function holderName(e) { var d = enemyDefOf(e.defId); return (d && (d.cn || d.name)) || e.defId; }
function aliveEnemies() { return S.battle ? S.battle.enemies.filter(function (e) { return e.hp > 0; }) : []; }
function enemyByUid(u) { return S.battle ? S.battle.enemies.filter(function (e) { return e.uid === u; })[0] : null; }

/* ---------------- damage / block / heal ---------------- */
function gainBlock(holder, amount, opts) {
  var b = S.battle; if (!b || amount <= 0) return 0;
  opts = opts || {};
  var st = holderStatuses(holder);
  var actual = amount;
  if (!opts.raw && (st.frail || 0) > 0) actual = Math.floor(amount * 0.75);
  if (holder === 'player') {
    if (hasRelic('broken_sun')) actual = Math.floor(actual * 0.85);
    if (opts.fromDefenseCard && charCls() === 'dawn' && !b.flags.firstDefenseDone) {
      b.flags.firstDefenseDone = true; actual += 6; log('passive', 'Dawn passive: first defense grants +6 Block');
    }
    if ((opts.fromDefenseCard || opts.fromCard) && !b.flags.firstBlockDone) {
      b.flags.firstBlockDone = true;
      triggerRelics('firstBlock', {});
    }
    b.block += actual; b.stats.blocked += actual;
    b.flags.blockThisTurn = (b.flags.blockThisTurn || 0) + actual;
    S.meta.stats.maxBlockTurn = Math.max(S.meta.stats.maxBlockTurn || 0, b.flags.blockThisTurn);
    if (charCls() === 'dawn') {
      b.flags.shieldAccum = (b.flags.shieldAccum || 0) + actual;
      while (b.flags.shieldAccum >= 20) { b.flags.shieldAccum -= 20; gainResource('resolve', 1); }
    }
    triggerRelics('blockGained', { amount: actual });
  } else {
    holder.block = (holder.block || 0) + actual;
  }
  fxq('block', holderKey(holder), actual, '+' + actual + ' Block', '#c69a50');
  log('block', (holder === 'player' ? 'You' : holderName(holder)) + ' gained ' + actual + ' Block');
  sfx('block');
  return actual;
}
function healPlayer(amount, why) {
  var r = S.run, b = S.battle; if (!r || amount <= 0) return 0;
  var actual = Math.min(amount, r.maxHp - r.hp);
  r.hp += actual; r.stats.healed += actual;
  if (b) {
    b.stats.healed += actual;
    if (hasPower('ancient_blessing') && (b.flags.blessingHeals || 0) < 3 && actual > 0) {
      b.flags.blessingHeals = (b.flags.blessingHeals || 0) + 1; gainBlock('player', 4, { raw: true });
    }
    fxq('heal', 'player', actual, '+' + actual + ' HP', '#5ecf9b');
    triggerRelics('healDone', { amount: actual });
  }
  if (actual > 0) { log('heal', 'Restored ' + actual + ' HP' + (why ? '(' + why + ')' : '')); sfx('heal'); }
  return actual;
}
function loseHp(amount, voluntary) {
  var r = S.run, b = S.battle; if (!r || amount <= 0) return 0;
  r.hp -= amount;
  if (b) {
    b.stats.taken += amount; b.flags.hpLostThisBattle = (b.flags.hpLostThisBattle || 0) + amount;
    fxq('damage', 'player', amount, '-' + amount, '#ea626d');
    if (voluntary) {
      if (charCls() === 'void' && !b.flags.voidPassiveDone) {
        b.flags.voidPassiveDone = true; gainBlock('player', 16, { raw: true }); gainResource('entropy', 3); log('passive', 'Abyss passive: first voluntary HP loss this turn grants +16 Block and +3 Entropy');
      }
      if (hasPower('dark_covenant') && !b.flags.covenantUsed) { b.flags.covenantUsed = true; gainResource('entropy', 2 * powerCount('dark_covenant')); }
      triggerRelics('lowHp', { selfLose: true });
    }
  }
  log('damage', 'You lose ' + amount + ' HP');
  checkBattleEnd();
  return amount;
}
/* Damage order: base + strength/focus -> weak -> vulnerable -> mark -> block -> HP. Floor, min 0. */
function dealDamage(source, target, base, opts) {
  var b = S.battle, r = S.run; if (!b || !r || b.over) return 0;
  opts = opts || {};
  var type = opts.type || 'attack';
  if (target !== 'player' && target.hp <= 0) return 0;
  var srcSt = source === 'player' ? b.statuses : (source && source.statuses) || {};
  var tgtSt = holderStatuses(target);
  var v = base;
  if (type === 'attack' && opts.regular !== false) {
    // Exact order (M-310): base + Strength/Focus/Resolve/relic bonus
    // -> Weak -> Vulnerable -> Broken Sun % -> Mark -> Block -> HP.
    // Non-regular damage (potions) skips all of these modifiers.
    v += srcSt.strength || 0;
    if (source === 'player' && opts.fromAttackCard && (srcSt.focus || 0) > 0 && !b.flags.focusSpentThisCard) {
      v += srcSt.focus; b.flags.focusSpentThisCard = true;
      delete b.statuses.focus; log('status', 'Focus Release');
    }
    if (source === 'player' && b.flags.resolveBonus) { v += b.flags.resolveBonus; b.flags.resolveBonus = 0; }
    if (source === 'player' && b.flags.relicAttackBonus) { v += b.flags.relicAttackBonus; b.flags.relicAttackBonus = 0; }
    if (source !== 'player' && source && source.guardBonus) { v += source.guardBonus; source.guardBonus = 0; }
    if ((srcSt.weak || 0) > 0) v = Math.floor(v * 0.75);
    if ((tgtSt.vulnerable || 0) > 0) v = Math.floor(v * 1.5);
    if (source === 'player' && hasRelic('broken_sun')) { var bsBefore = v; v = Math.floor(v * 1.15); if (v > bsBefore) { countRelicTrigger('broken_sun'); addRelicGain('broken_sun', 'dmg', v - bsBefore); } }
    if ((tgtSt.mark || 0) > 0) { v += tgtSt.mark; delete tgtSt.mark; }
    // Eternity rotating elemental resistance: matching-attribute card and
    // resonance damage is halved (floored) while that resistance is shown.
    if (target !== 'player' && target.resistAttr && opts.attr && opts.attr === target.resistAttr) {
      v = Math.floor(v * 0.5);
      log('boss', holderName(target) + ' resists ' + opts.attr + ' (damage halved)');
    }
  } else if (type === 'direct' && target !== 'player' && target.resistAttr && opts.attr && opts.attr === target.resistAttr) {
    v = Math.floor(v * 0.5);
    log('boss', holderName(target) + ' resists ' + opts.attr + ' (damage halved)');
  }
  v = Math.max(0, Math.floor(v));
  // Broken Seraph flying stance (M-411): first regular attack hit each
  // player turn deals 3 less (after modifiers, before Block).
  if (type === 'attack' && opts.regular !== false && source === 'player' &&
      target !== 'player' && target.defId === 'broken_seraph' && v > 0 &&
      !b.flags.seraphGuardUsed) {
    b.flags.seraphGuardUsed = true;
    v = Math.max(0, v - 2);
    log('enemy', 'Flying stance: the first attack hit deals 2 less damage');
    fxq('status', target.uid, 2, 'Flying -2', '#f0e4cc');
  }
  var blocked = 0, hpDmg = v;
  if (type !== 'pierce') {
    var curBlock = target === 'player' ? b.block : (target.block || 0);
    blocked = Math.min(curBlock, v); hpDmg = v - blocked;
    if (target === 'player') b.block -= blocked; else target.block -= blocked;
    if (blocked > 0) fxq('blocked', holderKey(target), blocked, 'Block absorbed ' + blocked, '#c69a50');
  }
  if (target === 'player') {
    r.hp -= hpDmg; b.stats.taken += hpDmg;
    b.flags.enemyPhaseDamage = (b.flags.enemyPhaseDamage || 0) + (source !== 'player' ? hpDmg : 0);
    b.flags.hpLostThisBattle = (b.flags.hpLostThisBattle || 0) + hpDmg;
    if (hpDmg > 0) { fxq('damage', 'player', hpDmg, '-' + hpDmg, '#ea626d'); sfx('hurt'); }
    if (r.hp <= r.maxHp * 0.35 && r.hp > 0 && !b.flags.lowHpDone) { b.flags.lowHpDone = true; triggerRelics('lowHp', {}); }
  } else {
    target.hp -= hpDmg;
    if (source === 'player') {
      b.stats.dealt += hpDmg; r.stats.dealt += hpDmg; r.stats.damageDealt = r.stats.dealt;
      if (b.flags.currentCardId && hpDmg > 0) {
        S.meta.stats.cardUse = S.meta.stats.cardUse || {};
        var cu = S.meta.stats.cardUse[b.flags.currentCardId] ||
          (S.meta.stats.cardUse[b.flags.currentCardId] = { played: 0, damage: 0 });
        cu.damage += hpDmg;
      }
      b.stats.bestHit = Math.max(b.stats.bestHit, hpDmg);
      r.stats.maxHit = Math.max(r.stats.maxHit, hpDmg);
      S.meta.stats.maxHit = Math.max(S.meta.stats.maxHit || 0, hpDmg);
    }
    if (hpDmg > 0) { fxq('damage', target.uid, hpDmg, '-' + hpDmg, opts.color || '#ffd166');
      var matKey = String(target.defId || target.id || '') + ' ' + String(target.name || '');
      sfx(/crystal|gem|prism|shard|glass/i.test(matKey) ? 'crystalHit'
        : /golem|stone|statue|armor|knight|sentinel|colossus|titan|construct/i.test(matKey) ? 'stoneHit' : 'hit'); }
    log('damage', holderName(target) + ' took ' + hpDmg + ' damage' + (blocked ? ' (Block absorbed ' + blocked + ')' : ''));
    // Frostbound Guard (M-396): shattering its Block sprays ice shards.
    if (source === 'player' && target.defId === 'frostbound_guard' && blocked > 0 &&
        target.block <= 0 && hpDmg > 0 && target.hp > 0 && !b.flags.frostShatterUsed && !b.over) {
      b.flags.frostShatterUsed = true;
      log('enemy', 'Ice shards spray from the shattered shield: 1 Frail');
      applyStatus('player', 'frail', 1);
    }
    if (target.hp > 0) checkEnemyPhase(target);
  }
  // thorns reflect direct attacks
  if (type === 'attack' && opts.regular !== false && v > 0 && (tgtSt.thorns || 0) > 0 && source && source !== target) {
    var th = tgtSt.thorns;
    log('status', 'Thorns reflected ' + th);
    if (source === 'player') { r.hp -= th; b.stats.taken += th; fxq('damage', 'player', th, 'Thorns -' + th, '#5ecf9b'); }
    else if (source.hp > 0) { source.hp -= th; fxq('damage', source.uid, th, 'Thorns -' + th, '#5ecf9b'); if (source.hp > 0) checkEnemyPhase(source); }
  }
  if (target !== 'player' && target.hp <= 0 && !target.dead) onEnemyDeath(target, source);
  if (source && source !== 'player' && source.hp <= 0 && !source.dead) onEnemyDeath(source, 'player');
  checkBattleEnd();
  return hpDmg;
}
function onEnemyDeath(e, source) {
  var b = S.battle, r = S.run;
  e.dead = true; e.hp = 0;
  log('kill', holderName(e) + ' was defeated');
  fxq('death', e.uid, 1, 'Defeated', '#e5c98a'); sfx('death');
  b.flags.killsThisCard = (b.flags.killsThisCard || 0) + 1;
  metaStat('kills'); metaSet('enemiesSeen', e.defId);
  S.meta.stats.enemyStats = S.meta.stats.enemyStats || {};
  var esd = S.meta.stats.enemyStats[e.defId] || (S.meta.stats.enemyStats[e.defId] = { seen: 0, defeated: 0 });
  esd.defeated++;
  if (e.tier === 'elite') { r.stats.elites++; metaStat('elitesKilled'); bumpObjective('elites'); triggerRelics('eliteKill', { enemy: e }); }
  if (e.boss) { r.stats.bosses++; metaStat('bossesKilled'); metaSet('bossesKilledSet', e.defId); triggerRelics('bossKill', { enemy: e }); updateGrowth(true); }
  if (e.defId === 'mirror_twins') {
    aliveEnemies().forEach(function (t) {
      if (t.defId === 'mirror_twins') {
        applyStatus(t, 'strength', 3); t.hp = Math.min(t.maxHp, t.hp + 10);
        log('enemy', 'The surviving Mirror Twin absorbs the shards: +3 Strength, +10 HP');
        fxq('buff', t.uid, 3, 'Twin Absorbed +3 Strength', '#f0e4cc');
      }
    });
  }
  triggerRelics('kill', { enemy: e });
}
function checkEnemyPhase(e) {
  if (!e || e.hp <= 0) return;
  // Starved Pilgrim: at low HP its charm ignites (once).
  if (e.defId === 'starved_pilgrim' && !e.enraged && e.hp <= e.maxHp * 0.5) {
    e.enraged = true; applyStatus(e, 'strength', 2);
    log('enemy', holderName(e) + ' ignites its charm: +2 Strength');
    fxq('buff', e.uid, 2, 'Enraged +2 Strength', '#f2b04a');
  }
  var def = enemyDefOf(e.defId) || {};
  if (!arr(def.phaseAt).length) return; // only authored phase enemies/bosses
  var want = 1;
  def.phaseAt.forEach(function (t) { if (e.hp <= e.maxHp * t) want++; });
  if ((S.run.ascension || 0) >= 10 && e.finalBoss && e.hp <= e.maxHp * 0.2) want = Math.max(want, 4);
  if (want > (e.phase || 1)) {
    e.phase = want; e.phaseTurns = 0;
    var phaseName = arr(def.phaseNames)[want - 1] || ('Phase ' + want);
    log('boss', holderName(e) + ' enters Phase ' + want + ': ' + phaseName + '!');
    fxq('phase', e.uid, want, phaseName, '#a16deb'); sfx('bossPhase');
    // Authored phase effects only (no generic strength/block on top of the
    // stronger phase move table).
    if (e.defId === 'cathedral_colossus' || e.defId === 'starforged_titan') { applyStatus(e, 'vulnerable', 2); log('enemy', 'Its armor breaks: the stellar core is exposed (2 Vulnerable)'); }
    if (e.defId === 'crownless_king') { e.block = 0; log('boss', 'The crown shatters: its Block is gone, its attacks grow fiercer'); }
    e.intent = chooseIntent(e);
  }
}
function checkBossPhase(e) { checkEnemyPhase(e); }
function hasRelic(id) { return !!(S.run && arr(S.run.relics).indexOf(id) >= 0); }
function hasPower(id) { return powerCount(id) > 0; }
function powerCount(id) {
  if (!S.battle) return 0;
  return S.battle.powers.filter(function (x) { return normId(x) === normId(id); }).length;
}

/* ---------------- relics ---------------- */
/* M-333 relic gain accounting. Per run:
   r.relicStats[id] = trigger count (number)
   r.relicGain[id]  = { block, draw, energy, heal, gold, dmg, status, resource, cleanse }
   All gain fields are cumulative actual realized amounts (post-cap / post-block
   HP damage / actual cards drawn / actual HP healed / gold saved or bonus gold),
   never negative. Two grant-time exceptions, documented for UI: firstAttack
   bonus damage and Broken Sun extra damage are recorded when granted (they are
   merged into the attack and cannot be separated afterwards).
   status = net stacks actually added (Ward negation and boss caps excluded);
   resource-type statuses count under resource, not status.
   cleanse = debuff types actually removed. Entries are created zeroed on
   acquisition / load, so UI may read r.relicGain[id] for any owned relic. */
var RELIC_GAIN_FIELDS = ['block', 'draw', 'energy', 'heal', 'gold', 'dmg', 'status', 'resource', 'cleanse'];
function relicGainOf(id) {
  var r = S.run; if (!r || !id) return null;
  if (!r.relicGain || typeof r.relicGain !== 'object' || Array.isArray(r.relicGain)) r.relicGain = {};
  var g = r.relicGain[id];
  if (!g || typeof g !== 'object' || Array.isArray(g)) { g = {}; r.relicGain[id] = g; }
  RELIC_GAIN_FIELDS.forEach(function (f) { if (typeof g[f] !== 'number' || !isFinite(g[f]) || g[f] < 0) g[f] = 0; });
  return g;
}
function addRelicGain(id, field, n) {
  if (!id || !n || n <= 0 || RELIC_GAIN_FIELDS.indexOf(field) < 0) return 0;
  var g = relicGainOf(id); if (!g) return 0;
  g[field] += n; return n;
}
function countRelicTrigger(id) {
  var r = S.run; if (!r || !id) return;
  if (!r.relicStats || typeof r.relicStats !== 'object' || Array.isArray(r.relicStats)) r.relicStats = {};
  r.relicStats[id] = (r.relicStats[id] || 0) + 1;
  S.meta = S.meta || {}; S.meta.stats = S.meta.stats || {};
  S.meta.stats.relicTriggers = S.meta.stats.relicTriggers || {};
  S.meta.stats.relicTriggers[id] = (S.meta.stats.relicTriggers[id] || 0) + 1;
  relicGainOf(id);
}
/* Split an integer total across [{id, weight}] proportionally; shares sum to total. */
function allocateRelicGain(parts, total, field) {
  var sumW = 0; parts.forEach(function (p) { sumW += Math.max(0, p.weight || 0); });
  if (!parts.length || total <= 0 || sumW <= 0) return;
  var shares = parts.map(function (p, i) {
    var exact = total * Math.max(0, p.weight || 0) / sumW;
    return { id: p.id, i: i, share: Math.floor(exact), frac: exact - Math.floor(exact) };
  });
  var left = total - shares.reduce(function (a, s) { return a + s.share; }, 0);
  shares.slice().sort(function (a, b) { return (b.frac - a.frac) || (a.i - b.i); })
    .forEach(function (s) { if (left > 0) { s.share++; left--; } });
  shares.forEach(function (s) { addRelicGain(s.id, field, s.share); });
}
/* Apply a status and record the net stacks actually added for relic id. */
function recordStatusGain(id, holder, status, n) {
  if (!S.battle || !status || !n) return;
  var key = normId(status);
  if (key === 'regeneration') key = 'regen';
  var isResource = RESOURCE_OF[charCls()] === key || ['resolve', 'echo', 'entropy', 'seed'].indexOf(key) >= 0;
  if (!isResource && holder !== 'player' && holder.boss && (key === 'stasis' || key === 'silence')) key = 'weak';
  var before = isResource ? (S.battle.resource[key] || 0) : ((holderStatuses(holder) || {})[key] || 0);
  applyStatus(holder, status, n);
  var after = isResource ? (S.battle.resource[key] || 0) : ((holderStatuses(holder) || {})[key] || 0);
  addRelicGain(id, isResource ? 'resource' : 'status', after - before);
}
function shopDiscountParts() {
  var parts = [];
  arr(S.run && S.run.relics).forEach(function (id) {
    var def = relicDefOf(id);
    if (def && def.trigger === 'shopDiscount' && def.params) {
      var w = def.params.discount || (def.params.pct ? def.params.pct / 100 : 0) || def.params.amount || 0.1;
      if (w > 0) parts.push({ id: id, weight: w });
    }
  });
  return parts;
}
/* Record gold actually saved by shopDiscount relics on one purchase/service.
   basePrice is the undiscounted price captured when the shop was generated
   (shop.basePrices); old saves without it fall back to inverting the discount.
   Counts one trigger per contributing relic, only when gold was really saved
   (a discount relic bought after prices were generated saves nothing here). */
function recordShopDiscountSaving(paidPrice, basePrice) {
  var parts = shopDiscountParts(); if (!parts.length) return 0;
  var saved;
  if (typeof basePrice === 'number' && isFinite(basePrice)) saved = Math.max(0, Math.round(basePrice) - paidPrice);
  else {
    var d = shopDiscount(); if (d <= 0 || d >= 1) return 0;
    saved = Math.max(0, Math.round(paidPrice / (1 - d)) - paidPrice);
  }
  if (saved <= 0) return 0;
  parts.forEach(function (p) { countRelicTrigger(p.id); });
  allocateRelicGain(parts, saved, 'gold');
  return saved;
}
function triggerRelics(trigger, ctx) {
var r = S.run, b = S.battle; if (!r) return;
ctx = ctx || {};
arr(r.relics).slice().forEach(function (id) {
var def = relicDefOf(id);
if (!def || def.trigger!== trigger) return;
var p = def.params || {};
if (p.passive) return; // passive relics apply inline (e.g. Broken Sun)
if (!b && (p.oncePerRun || p.once)) {
r.relicRunCounters = r.relicRunCounters || {};
if (r.relicRunCounters[id]) return;
r.relicRunCounters[id] = 1;
}
if (b) {
b.relicCounters = b.relicCounters || {};
var used = b.relicCounters[id] || 0;
var limit = (p.oncePerBattle || p.once)? 1: (p.limit || p.maxPerBattle || 0);
if (limit && used >= limit) return;
if (p.turn!= null && ctx.turn!== p.turn) return;
if (p.nth!= null && ctx.count!== p.nth) return;
if (p.attr && !(ctx.resonance && ctx.resonance.combo && ctx.resonance.combo[0] === p.attr)) return;
if (p.onSelfLoseHp && !ctx.selfLose) return;
if (p.every && ctx.count!= null && ctx.count % p.every!== 0) return;
if (p.chance && rnd() > p.chance) return;
b.relicCounters[id] = used + 1;
}
countRelicTrigger(id);
log('relic', 'Relic triggered');
fxq('relic', 'player', 1, def.cn || def.name || id, '#e5c98a', { relicId: id }); sfx(def.sfx || 'relic');
if (!b) {
if (p.gold) addRelicGain(id, 'gold', gainGold(p.gold));
if (p.heal) addRelicGain(id, 'heal', healPlayer(p.heal, 'Relic'));
return;
}
if (p.block) addRelicGain(id, 'block', gainBlock('player', p.block, { raw: true}));
if (p.draw) addRelicGain(id, 'draw', drawCards(p.draw));
if (p.energy) { b.energy += p.energy; b.energyLog.push({ source: def.name || id, amount: p.energy, turn: b.turn }); addRelicGain(id, 'energy', p.energy); fxq('energy', 'player', p.energy, '+' + p.energy + ' Energy', '#f4ce83');}
if (p.heal) addRelicGain(id, 'heal', healPlayer(p.heal, 'Relic'));
if (p.gold) addRelicGain(id, 'gold', gainGold(p.gold));
if (p.strength) recordStatusGain(id, 'player', 'strength', p.strength);
if (p.status) {
if (p.status.t === 'all') aliveEnemies().forEach(function (e) { recordStatusGain(id, e, p.status.s, p.status.n || 1);});
else if (p.status.t === 'enemy') { var st2 = enemyByUid(ctx.targetUid) || aliveEnemies()[0]; if (st2) recordStatusGain(id, st2, p.status.s, p.status.n || 1);}
else recordStatusGain(id, 'player', p.status.s, p.status.n || 1);
}
if (p.enemyStatus) aliveEnemies().forEach(function (e) { recordStatusGain(id, e, p.enemyStatus.s, p.enemyStatus.n || 1);});
if (p.dmgAll) aliveEnemies().slice().forEach(function (e) { addRelicGain(id, 'dmg', dealDamage('player', e, p.dmgAll, { type: 'direct'}));});
if (p.dmgRandom) { var t = pick(aliveEnemies()); if (t) addRelicGain(id, 'dmg', dealDamage('player', t, p.dmgRandom, { type: 'direct'}));}
if (p.dmg) {
if (trigger === 'firstAttack' && !p.all) { b.flags.relicAttackBonus = (b.flags.relicAttackBonus || 0) + p.dmg; addRelicGain(id, 'dmg', p.dmg);}
else if (p.all) aliveEnemies().slice().forEach(function (e) { addRelicGain(id, 'dmg', dealDamage('player', e, p.dmg, { type: 'direct'}));});
else { var dt = enemyByUid(ctx.targetUid) || aliveEnemies().sort(function (x, y) { return x.hp - y.hp;})[0];
if (dt) addRelicGain(id, 'dmg', dealDamage('player', dt, p.dmg, { type: 'direct'}));}
}
if (p.resource) addRelicGain(id, 'resource', gainResource(typeof p.resource === 'string'? p.resource: (p.resource.r || RESOURCE_OF[charCls()]),
typeof p.resource === 'object' && p.resource.n? p.resource.n: (p.n || 1)));
if (p.cleanse) addRelicGain(id, 'cleanse', cleanse('player', p.cleanse));
if (p.amount &&!p.block &&!p.draw &&!p.energy &&!p.heal &&!p.gold) {
if (trigger === 'blockGained' || trigger === 'firstBlock' || trigger === 'battleStart') addRelicGain(id, 'block', gainBlock('player', p.amount, { raw: true}));
else if (trigger === 'kill' || trigger === 'eliteKill' || trigger === 'bossKill') addRelicGain(id, 'heal', healPlayer(p.amount, 'Relic'));
else if (trigger === 'resonance') { var t2 = pick(aliveEnemies()); if (t2) addRelicGain(id, 'dmg', dealDamage('player', t2, p.amount, { type: 'direct'}));}
}
});
}
function shopDiscount() {
var d = 0;
shopDiscountParts().forEach(function (p) { d += p.weight; });
return clamp(d, 0, 0.6);
}

/* ---------------- constellation resonance (§05, exact 16) ---------------- */
var RESONANCES = [
{ id: 'solar_trinity', name: 'Solar Trinity', cn: 'Solar Triad', combo: ['solar', 'solar', 'solar'], text: 'Deal 14 damage to all enemies', rare: true},
{ id: 'lunar_trinity', name: 'Lunar Trinity', cn: 'Lunar Triad', combo: ['lunar', 'lunar', 'lunar'], text: 'Gain 16 Block', rare: true},
{ id: 'void_trinity', name: 'Void Trinity', cn: 'Void Triad', combo: ['void', 'void', 'void'], text: 'Apply 4 stacks of Corrosion to all enemies', rare: true},
{ id: 'verdant_trinity', name: 'Verdant Trinity', cn: 'Verdant Triad', combo: ['nature', 'nature', 'nature'], text: 'Restore 6 HP', rare: true},
{ id: 'astral_trinity', name: 'Astral Trinity', cn: 'Starspirit Triad', combo: ['astral', 'astral', 'astral'], text: 'Draw 2 cards and gain 1 Energy', rare: true},
{ id: 'eclipse', name: 'Eclipse', cn: 'Eclipse', combo: ['solar', 'lunar', 'void'], text: 'Deal 18 damage to all enemies', rare: true},
{ id: 'dawn_resonance', name: 'Dawn', cn: 'Dawn', combo: ['lunar', 'lunar', 'solar'], text: 'Gain 12 Block and draw 1 card'},
{ id: 'dusk', name: 'Dusk', cn: 'Dusk', combo: ['solar', 'solar', 'lunar'], text: 'Deal 16 damage to the enemy with the lowest HP percentage'},
{ id: 'singularity', name: 'Singularity', cn: 'Singularity', combo: ['void', 'void', 'astral'], text: 'Exhaust a Curse/Status card in your hand; if none, draw 1 card'},
{ id: 'genesis', name: 'Genesis', cn: 'Genesis', combo: ['nature', 'nature', 'solar'], text: 'Restore 4 HP and gain 8 Block'},
{ id: 'celestial_storm', name: 'Celestial Storm', cn: 'Celestial Storm', combo: ['astral', 'solar', 'astral'], text: 'Attack random enemies 5 times for 4 damage each'},
{ id: 'blood_moon', name: 'Blood Moon', cn: 'Blood Moon', combo: ['void', 'lunar', 'void'], text: 'Apply 3 stacks of Corrosion to all enemies and gain 6 Block'},
{ id: 'wild_growth_resonance', name: 'Wild Growth', cn: 'Wild Growth', combo: ['nature', 'lunar', 'nature'], text: 'Gain 10 Block and 2 stacks of Regeneration'},
{ id: 'supernova', name: 'Supernova', cn: 'Supernova', combo: ['solar', 'astral', 'solar'], text: 'Deal 20 damage to all enemies and cleanse 1 debuff type from yourself', rare: true},
{ id: 'twilight', name: 'Twilight', cn: 'Twilight', combo: ['lunar', 'void', 'lunar'], text: 'Apply 1 stack of Weak to all enemies and draw 1 card'},
{ id: 'harmony', name: 'Harmony', cn: 'Harmony', combo: null, text: 'Gain 4 Block and deal 4 random damage'}
];
function resonanceFor(combo) {
if (!combo || combo.length!== 3) return null;
var key = combo.join(',');
for (var i = 0; i < RESONANCES.length; i++) {
var res = RESONANCES[i];
if (res.combo && res.combo.join(',') === key) {
var dataDef = arr(D().resonances).filter(function (x) {
return x && arr(x.combo).join(',') === key;
})[0];
return Object.assign({}, res, dataDef? { name: dataDef.name || res.name, cn: dataDef.cn || res.cn, text: dataDef.text || dataDef.desc || res.text}: {});
}
}
var harmony = RESONANCES[RESONANCES.length - 1];
var hd = byId(D().resonances, 'harmony');
return Object.assign({}, harmony, hd? { name: hd.name || harmony.name, cn: hd.cn || harmony.cn}: {});
}
function previewResonance(attr) {
var b = S.battle; if (!b ||!attr || attr === 'wild' || attr === 'none') return null;
if (b.constellation.length === 2) return resonanceFor(b.constellation.concat([attr]));
return null;
}
function possibleResonances() {
var b = S.battle; if (!b) return [];
return ATTRS.map(function (a) {
var combo = b.constellation.concat([a]);
var reachable = RESONANCES.filter(function (res) {
return res.combo && combo.every(function (x, i) { return res.combo[i] === x;});
}).map(function (res) { return res.id;});
return { attr: a, resonance: combo.length === 3? resonanceFor(combo): null, combo: combo, reachable: reachable};
});
}
function fillConstellation(attr) {
var b = S.battle, r = S.run;
if (!b || b.over || ATTRS.indexOf(attr) < 0) return null;
b.constellation.push(attr);
fxq('constellation', 'player', b.constellation.length, 'Astral Track ' + b.constellation.length + '/3', '#e4d7ee');
sfx('constellation');
if (b.constellation.length < 3) return null;
var combo = b.constellation.slice();
b.constellation = [];
var res = resonanceFor(combo);
b.resonanceHistory.push({ id: res.id, combo: combo, turn: b.turn});
r.resonanceHistory = arr(r.resonanceHistory);
r.resonanceHistory.push({ id: res.id, combo: combo.slice(), chapter: r.chapter, floor: r.floor, turn: b.turn });
if (r.resonanceHistory.length > 60) r.resonanceHistory.splice(0, r.resonanceHistory.length - 60);
b.stats.resonances++; r.stats.resonances++;
r.stats.resonanceTypes[res.id] = (r.stats.resonanceTypes[res.id] || 0) + 1;
metaStat('resonances'); metaSet('resonanceTypes', res.id);
S.meta.stats.resonanceAttrCounts = S.meta.stats.resonanceAttrCounts || {};
if (res.combo && res.combo[0]) S.meta.stats.resonanceAttrCounts[res.combo[0]] = (S.meta.stats.resonanceAttrCounts[res.combo[0]] || 0) + 1;
S.meta.stats.resonanceCounts = S.meta.stats.resonanceCounts || {};
S.meta.stats.resonanceCounts[res.id] = (S.meta.stats.resonanceCounts[res.id] || 0) + 1;
b.flags.resonancesThisTurn = (b.flags.resonancesThisTurn || 0) + 1;
S.meta.stats.maxResonancesTurn = Math.max(S.meta.stats.maxResonancesTurn || 0, b.flags.resonancesThisTurn);
bumpObjective('resonances');
log('resonance', 'Astral Track Resonance' + res.text);
fxq('resonance', 'player', 1, res.cn, res.rare? '#ffd166': '#f4ce83',
  { id: res.id, name: res.name, cn: res.cn, text: res.text, combo: combo.slice(), rare: !!res.rare });
sfx('resonance:' + res.id);
var all = aliveEnemies().slice();
switch (res.id) {
case 'solar_trinity': all.forEach(function (e) { dealDamage('player', e, 14, { type: 'direct', attr: 'solar', color: '#e9a847'});}); break;
case 'lunar_trinity': gainBlock('player', 16, { raw: true}); break;
case 'void_trinity': all.forEach(function (e) { applyStatus(e, 'corrosion', 4);}); break;
case 'verdant_trinity': healPlayer(6, 'Resonance'); break;
case 'astral_trinity': drawCards(2); b.energy += 1; b.energyLog.push({ source: 'Astral Trinity', amount: 1, turn: b.turn }); break;
case 'eclipse': all.forEach(function (e) { dealDamage('player', e, 18, { type: 'direct', attr: 'solar', color: '#a16deb'});}); break;
case 'dawn_resonance': gainBlock('player', 12, { raw: true}); drawCards(1); break;
case 'dusk': {
var low = all.sort(function (x, y) { return x.hp / x.maxHp - y.hp / y.maxHp;})[0];
if (low) dealDamage('player', low, 16, { type: 'direct', attr: 'solar', color: '#e9a847'});
break;
}
case 'singularity': {
var polluted = b.hand.map(function (c, i) { return i;}).filter(function (i) { var d = cardDefOf(b.hand[i].id); return d && (d.type === 'curse' || d.type === 'status');});
var idx = polluted.length? polluted[Math.floor(rnd() * polluted.length)]: -1;
if (idx >= 0) { var gone = b.hand.splice(idx, 1)[0]; b.exhaust.push(gone); log('resonance', 'The Singularity devoured a polluted card in your hand'); triggerRelics('exhaustCard', {}); if (hasPower('unholy_engine') &&!b.flags.engineUsed) { b.flags.engineUsed = true; gainResource('entropy', powerCount('unholy_engine')); }}
else drawCards(1);
break;
}
case 'genesis': healPlayer(4, 'Resonance'); gainBlock('player', 8, { raw: true}); break;
case 'celestial_storm':
for (var i = 0; i < 5; i++) { var t = pick(aliveEnemies()); if (!t) break; dealDamage('player', t, 4, { type: 'direct', attr: 'astral', color: '#e4d7ee'});}
break;
case 'blood_moon': all.forEach(function (e) { applyStatus(e, 'corrosion', 3);}); gainBlock('player', 6, { raw: true}); break;
case 'wild_growth_resonance': gainBlock('player', 10, { raw: true}); applyStatus('player', 'regen', 2); break;
case 'supernova': all.forEach(function (e) { dealDamage('player', e, 20, { type: 'direct', attr: 'solar', color: '#ffd166'});}); cleanse('player', 1); break;
case 'twilight': all.forEach(function (e) { applyStatus(e, 'weak', 1);}); drawCards(1); break;
default: gainBlock('player', 4, { raw: true}); { var t2 = pick(aliveEnemies()); if (t2) dealDamage('player', t2, 4, { type: 'direct', attr: combo[0]});}
}
// class affinity with the constellation
var cls = charCls();
if (cls === 'lunar' && combo.filter(function (a) { return a === 'lunar';}).length >= 2 &&!b.flags.lunarPassiveDone) {
b.flags.lunarPassiveDone = true; drawCards(1); gainResource('echo', 1); log('passive', 'Moonshadow passive: first Lunar Resonance draws an extra card and gains +1 Echo');
}
if (cls === 'dawn' && combo.indexOf('solar') >= 0) gainBlock('player', 4, { raw: true});
if (cls === 'void' && combo.indexOf('void') >= 0) gainResource('entropy', 1);
if (cls === 'verdant' && combo.indexOf('nature') >= 0) gainResource('seed', 1);
if (hasRelic('infinite_compass') && !b.flags.compassUsed) { b.flags.compassUsed = true; b.constellation = [combo[2]]; log('relic', 'Infinite Compass retains the final star'); }
// Final Requiem phase 3: each Resonance weakens its endgame buff (M-431).
aliveEnemies().forEach(function (e) {
if (e.finalBoss && (e.phase || 1) >= 3 && (e.finalBuff || 0) > 0) {
e.finalBuff--; applyStatus(e, 'strength', -1);
log('boss', 'Resonance weakens the Final Elegy (endgame buff ' + e.finalBuff + ')');
fxq('phase', e.uid, e.finalBuff, 'Elegy Weakened', '#f4ce83');
}
});
triggerRelics('resonance', { resonance: res, count: b.stats.resonances});
checkAchievements(); checkBattleEnd();
return res;
}

/* ---------------- battle setup ---------------- */
function makeEnemy(def, tier, boss) {
var r = S.run, sc = scaling();
var range = arr(def.hp).length === 2? def.hp: [def.hp || 30, def.hp || 30];
var mul = boss? sc.bossHp: tier === 'elite'? sc.eliteHp: sc.enemyHp;
var hp = Math.max(8, Math.round(ri(range[0], range[1]) * mul * (1 + r.chapter * 0.04)));
var e = { uid: uid(), defId: def.id, boss:!!boss, tier: tier, hp: hp, maxHp: hp, block: 0,
statuses: {}, intent: null, phase: 1, charge: 0, dead: false, lastMove: null, moveStreak: 0,
finalBoss:!!(def.final || def.finalBoss)};
metaSet('enemiesSeen', def.id);
S.meta.stats.enemyStats = S.meta.stats.enemyStats || {};
var es = S.meta.stats.enemyStats[def.id] || (S.meta.stats.enemyStats[def.id] = { seen: 0, defeated: 0 });
es.seen++;
return e;
}
function chapterPool(tier) {
var ch = S.run.chapter + 1; // run.chapter is 0-based, enemy data chapter is 1-based
var pool = arr(D().enemies).filter(function (e) { return e.chapter === ch && (e.tier || 'normal') === tier;});
if (!pool.length) pool = arr(D().enemies).filter(function (e) { return (e.tier || 'normal') === tier;});
if (!pool.length) pool = arr(D().enemies);
return pool;
}
function startBattle(nodeType, opts) {
opts = opts || {};
var r = S.run, c = charDef();
var enemies = [];
if (opts.enemyIds && opts.enemyIds.length) {
enemies = opts.enemyIds.map(function (id) {
var def = enemyDefOf(id); var isBoss =!!byId(D().bosses, id);
return makeEnemy(def, isBoss? 'boss': (def.tier || 'normal'), isBoss);
});
if (enemies.length === 1 && enemies[0].defId === 'mirror_twins') {
enemies[0].hp = enemies[0].maxHp = Math.round(enemies[0].maxHp * 0.55);
var twinB = makeEnemy(enemyDefOf('mirror_twins'), 'elite', false);
twinB.hp = twinB.maxHp = Math.round(twinB.maxHp * 0.55);
enemies.push(twinB);
}
} else if (nodeType === 'boss') {
var bosses = arr(D().bosses).filter(function (x) { return x.chapter === r.chapter + 1;});
if (!bosses.length) bosses = arr(D().bosses);
var bd;
if (r.chapter === 3) {
  // Chapter boss first, then the final boss (M-015): both are reachable and
  // killable in one run, so Boss Hunter (all 8) is attainable (M-520).
  var finalBd = bosses.filter(function (x) { return x.final || x.finalBoss;})[0] || bosses[bosses.length - 1];
  var chapterBd = bosses.filter(function (x) { return x !== finalBd;})[0] || finalBd;
  bd = r.finalBossStage ? finalBd : chapterBd;
} else bd = pick(bosses);
enemies = [makeEnemy(bd, 'boss', true)];
if (r.chapter === 3 && !r.finalBossStage) {
  // Chapter boss is tuned as the gate to the final boss, not a second final.
  enemies[0].hp = enemies[0].maxHp = Math.round(enemies[0].maxHp * 0.85);
}
r.bossesSeen.push(bd.id);
} else if (nodeType === 'elite') {
var ep = chapterPool('elite');
var first = pick(ep);
enemies = [makeEnemy(first, 'elite', false)];
if (first.id === 'mirror_twins') {
// A true pair: two twins, each at 55% of the listed pair HP.
enemies[0].hp = enemies[0].maxHp = Math.round(enemies[0].maxHp * 0.55);
var twin2 = makeEnemy(first, 'elite', false);
twin2.hp = twin2.maxHp = Math.round(twin2.maxHp * 0.55);
enemies.push(twin2);
} else if (rnd() < 0.3) enemies.push(makeEnemy(pick(ep), 'elite', false));
} else {
var np = chapterPool('normal');
var count = r.chapter === 0? weightedPick([1, 2, 3], function (n) { return n === 1? 5: n === 2? 4: 1;})
: weightedPick([1, 2, 3], function (n) { return n === 1? 3: n === 2? 5: 2;});
if (r.stats.battles < 2) count = Math.min(count, 2); // gentle first two fights (§41/M-644)
for (var i = 0; i < count; i++) enemies.push(makeEnemy(pick(np), 'normal', false));
}
if (opts.rift) enemies.forEach(function (e) { e.hp = e.maxHp = Math.round(e.maxHp * 1.2); applyStatusLater(e, 'strength', 1);});
var deck = shuffle(r.deck.map(function (inst) { return { uid: inst.uid, id: inst.id, up: inst.up, costMod: 0};}));
S.battle = {
enemies: enemies, hand: [], draw: deck, discard: [], exhaust: [],
energy: 3 + ((r.custom && r.custom.energyBonus) || 0),
maxEnergy: 3 + ((r.custom && r.custom.energyBonus) || 0),
phase: 'player', resolving: 0, energyLog: [],
block: 0, statuses: {}, resource: { resolve: 0, echo: 0, entropy: 0, seed: 0},
constellation: [], resonanceHistory: [], turn: 1, log: [], seq: 0, phaseStartSeq: 0, statusAge: {},
stats: { dealt: 0, taken: 0, blocked: 0, played: 0, bestHit: 0, resonances: 0, healed: 0},
summons: [], powers: [], flags: {}, fxQueue: [], relicCounters: {},
over: null, nodeType: nodeType, rift:!!opts.rift, lastTurnDamage: 0, shieldKeepNext: 0,
startedHp: r.hp
};
var b = S.battle;
if (r.pendingConstellation) { b.constellation = r.pendingConstellation.slice(0, 2); r.pendingConstellation = null;}
if (r.nextBattleBuff) {
var nb = r.nextBattleBuff; r.nextBattleBuff = null;
if (nb.block) gainBlock('player', nb.block, { raw: true});
if (nb.strength) applyStatus('player', 'strength', nb.strength);
if (nb.energy) { b.energy += nb.energy; b.energyLog.push({ source: 'Next-battle blessing', amount: nb.energy, turn: 1 }); }
if (nb.draw) b.flags.extraDrawFirst = nb.draw;
}
if (r.blessingParams) {
if (r.blessingParams.battleBlock) gainBlock('player', r.blessingParams.battleBlock, { raw: true});
if (r.blessingParams.battleEnergy) { b.energy += r.blessingParams.battleEnergy; b.energyLog.push({ source: 'Starting blessing', amount: r.blessingParams.battleEnergy, turn: 1 }); }
}
if (charCls() === 'verdant') { applyStatus('player', 'regen', 1); log('passive', 'Verdant Star passive: gain 1 stack of Regeneration at the start of combat');}
arr(r.relics).forEach(function (id) { var d = relicDefOf(id);
if (d && d.params && d.params.loseHpOnBattleStart) { r.hp = Math.max(1, r.hp - d.params.loseHpOnBattleStart);
log('relic', (d.cn || d.name) + ': lose ' + d.params.loseHpOnBattleStart + ' HP at combat start'); }});
triggerRelics('battleStart', {});
triggerRelics('turnStart', { turn: 1 });
enemies.forEach(function (e) {
if (e.finalBoss) { e.resistAttr = ATTRS[0]; log('boss', holderName(e) + ' resistance: ' + e.resistAttr + ' (rotates each turn)'); }
e.intent = chooseIntent(e);
});
drawCards(5 + (b.flags.extraDrawFirst || 0));
r.stats.battles++;
S.screen = 'battle';
log('battle', (nodeType === 'boss'? 'Boss Battle': nodeType === 'elite'? 'Elite Battle': 'Battle') + ' start: ' + enemies.map(holderName).join(', '));
sfx(nodeType === 'boss'? 'bossStart': 'battleStart');
saveRun();
return b;
}
function applyStatusLater(e, s, n) { e.statuses[s] = (e.statuses[s] || 0) + n;}
function drawCards(n) {
var b = S.battle; if (!b || b.over) return 0;
var drawn = 0;
for (var i = 0; i < n; i++) {
if (b.hand.length >= 10) { log('draw', 'Hand full (10)'); break;}
if (!b.draw.length) {
if (!b.discard.length) break;
b.draw = shuffle(b.discard.splice(0));
log('draw', 'Shuffled discard pile into draw pile');
}
b.hand.push(b.draw.pop()); drawn++;
}
if (drawn) { fxq('draw', 'player', drawn, 'Draw ' + drawn + ' cards', '#f4ce83'); sfx('draw');}
return drawn;
}
function chooseIntent(e) {
var def = enemyDefOf(e.defId) || {};
var moves = arr(def.moves);
if ((e.phase || 1) > 1 && arr(def.phaseMoves).length) {
  // phaseMoves is authored per phase: phase 2 -> [0], phase 3 -> [1] (clamped).
  var pm = def.phaseMoves[Math.min(e.phase - 2, def.phaseMoves.length - 1)];
  if (arr(pm).length) moves = pm;
}
if (!moves.length) moves = [{ intent: 'attack', dmg: 6 + S.run.chapter * 2, weight: 1}];
if (e.charge > 0 && (e.chargeDelay || 0) > 0) {
return { intent: 'charge', name: 'Charging (strikes in ' + (e.chargeDelay + 1) + ' turns)', dmg: e.charge, hits: 1, charged: true, delay: e.chargeDelay };
}
if (e.charge > 0) {
return { intent: 'attack', name: 'Charged Strike', dmg: e.charge, hits: 1, charged: true};
}
var pool = moves.filter(function (m) { return!(e.moveStreak >= 2 && m === e.lastMove);});
if (e.defId === 'clockwork_oracle') {
  var fresh = pool.filter(function (m) { return m !== e.lastMove; });
  if (fresh.length) pool = fresh; // dials shift: never the same pattern twice
}
if (!pool.length) pool = moves;
var move = weightedPick(pool, function (m) {
  var w = m.weight || 1;
  // Ascension 9 (M-534): boss patterns turn aggressive, not just harder hits.
  if (e.boss && (S.run.ascension || 0) >= 9 &&
      ['attack', 'multi', 'charge'].indexOf(m.intent) >= 0) w *= 1.5;
  return w;
});
// M-430: Final Requiem phase 2+ — meteor falls on a fixed cadence
// (every 3rd intent choice in phase), telegraphed by the intent itself.
if (e.finalBoss && (e.phase || 1) >= 2) {
  e.phaseTurns = (e.phaseTurns || 0) + 1;
  var meteor = moves.filter(function (m) { return /meteor/.test(m.id || ''); })[0];
  if (meteor && e.phaseTurns % ((e.phase || 1) >= 4 ? 2 : 3) === 0) move = meteor;
}
if (move === e.lastMove) e.moveStreak++; else { e.lastMove = move; e.moveStreak = 1;}
var sc = scaling();
var mul = e.boss? sc.bossDmg: e.tier === 'elite'? sc.eliteDmg: sc.enemyDmg;
var intent = clone(move);
if (intent.dmg) intent.dmg = Math.max(1, Math.round(intent.dmg * mul));
// Echo Phantom / Eternity Shade copy the player's last attack card.
var lastAtk = S.battle && S.battle.flags.lastAttack;
if ((e.defId === 'echo_phantom' && intent.id === 'mimic') ||
    (e.defId === 'eternity_shade' && intent.id === 'copy_strike')) {
  if (lastAtk) {
    intent.dmg = Math.max(4, Math.min(16, Math.round((lastAtk.dmg || 6) * mul)));
    intent.hits = Math.min(3, lastAtk.hits || 1);
    intent.intent = intent.hits > 1? 'multi': 'attack';
    intent.copiedAttr = lastAtk.attr;
    // M-415: the copy also carries the card's statuses (capped at record
    // time); the intent name telegraphs exactly what will be applied.
    intent.copiedStatus = clone(arr(lastAtk.statuses));
    intent.name = 'Copy: ' + lastAtk.name +
      (intent.copiedStatus.length ? ' · ' + copiedStatusText(intent.copiedStatus) : '');
  }
}
if (e.law) intent.law = e.law;
if (e.resistAttr) intent.resistAttr = e.resistAttr;
if (e.phase) intent.phase = e.phase;
intent.name = intent.name || intentLabel(intent);
return intent;
}
function intentLabel(m) {
return { attack: 'Attack', multi: 'Multi-Attack', block: 'Defend', buff: 'Buff', debuff: 'Debuff', curse: 'Curse',
summon: 'Summon', charge: 'Charge', heal: 'Heal'}[m.intent] || 'Action';
}
function intentDamage(e, markAvailable) {
var m = e.intent; if (!m) return 0;
if ((e.statuses.stasis || 0) > 0 && !e.boss) return 0; // will skip its action
if (m.intent!== 'attack' && m.intent!== 'multi' && !(m.intent === 'debuff' && m.dmg)) return 0;
var st = e.statuses, v = (m.dmg || 0) + (st.strength || 0) + (e.guardBonus || 0);
if ((st.weak || 0) > 0) v = Math.floor(v * 0.75);
if ((S.battle.statuses.vulnerable || 0) > 0) v = Math.floor(v * 1.5);
var total = Math.max(0, v) * (m.hits || 1);
// Mark is consumed by the first regular attack hit that lands on the player.
if (markAvailable !== false && (S.battle.statuses.mark || 0) > 0 && total >= 0 && (m.hits || 1) >= 1) {
  total += S.battle.statuses.mark;
}
return total;
}
function intentSummary() {
var b = S.battle;
if (!b) return { total: 0, afterBlock: 0, perEnemy: []};
var markLeft = (b.statuses.mark || 0) > 0;
var per = aliveEnemies().map(function (e) {
var dmg = intentDamage(e, markLeft);
var hitsPlayer = e.intent && (e.intent.intent === 'attack' || e.intent.intent === 'multi' || (e.intent.intent === 'debuff' && e.intent.dmg)) &&
  !((e.statuses.stasis || 0) > 0 && !e.boss);
if (hitsPlayer) markLeft = false;
var willSkip = !!((e.statuses.stasis || 0) > 0 && !e.boss);
var willSilence = !!((e.statuses.silence || 0) > 0 && e.intent &&
  ['buff', 'summon', 'curse', 'heal'].indexOf(e.intent.intent) >= 0);
return { uid: e.uid, name: holderName(e), intent: e.intent, damage: willSilence ? 0 : dmg,
willSkip: willSkip, willSilence: willSilence,
effectiveIntent: willSkip ? 'stasis' : willSilence ? 'silenced' : (e.intent && e.intent.intent),
// Summon interception is the one genuinely uncertain part: flag it, never
// present the total as exact while summons may absorb hits (M-191).
unknown:!e.intent || e.intent.intent === 'unknown' || (hitsPlayer && b.summons.length > 0),
nextDamage: (function () {
  if (!e.intent || e.intent.intent !== 'charge') return 0;
  var nv = (e.intent.dmg || 0) + (e.statuses.strength || 0) + (e.guardBonus || 0);
  if ((e.statuses.weak || 0) > 0) nv = Math.floor(nv * 0.75);
  if ((b.statuses.vulnerable || 0) > 0) nv = Math.floor(nv * 1.5);
  return Math.max(0, nv);
})(),
phase: e.phase || 1, resistAttr: e.resistAttr || null, law: e.law || null};
});
var total = per.reduce(function (s, x) { return s + x.damage;}, 0);
return { total: total, afterBlock: Math.max(0, total - b.block), block: b.block, perEnemy: per,
uncertain: per.some(function (x) { return x.unknown; })};
}

/* ---------------- cards ---------------- */
function cardDef(inst) { return inst? cardDefOf(inst.id): null;}
function effectiveKw(inst) {
  var def = cardDef(inst); if (!def) return [];
  var kw = (inst.up && def.up && Array.isArray(def.up.kw)) ? def.up.kw.slice() : arr(def.kw).slice();
  if (inst.temp && kw.indexOf('exhaust') < 0) kw.push('exhaust');
  if (inst.temp && kw.indexOf('temporary') < 0) kw.push('temporary');
  return kw;
}
function isPollutedCard(def) {
  return !!def && (def.type === 'curse' || def.type === 'status' || def.rarity === 'corrupted');
}
function copyCandidates(excludeUid) {
  var b = S.battle; if (!b) return [];
  return b.hand.filter(function (c) {
    var d = cardDefOf(c.id);
    return c.uid !== excludeUid && !c.temp && d &&
      (d.type === 'attack' || d.type === 'skill') &&
      arr(d.kw).indexOf('unplayable') < 0;
  });
}
function cardFx(inst) {
var def = cardDef(inst); if (!def) return [];
if (inst.up && def.up && arr(def.up.fx).length) return def.up.fx;
return arr(def.fx);
}
function cardCost(inst) {
var def = cardDef(inst), b = S.battle; if (!def) return 99;
var cost = inst.up && def.up && def.up.cost!= null? def.up.cost: def.cost;
if (cost == null) cost = 1;
if (cost < 0) return b? b.energy: 0; // X-cost spends all energy
cost += inst.costMod || 0;
if (b && b.flags.costDiscountNext) cost -= b.flags.costDiscountNext;
return Math.max(0, cost);
}
function canPlay(inst) {
var b = S.battle, def = cardDef(inst);
if (!b || b.over) return { ok: false, reason: 'Combat has ended'};
if (b.phase === 'enemy') return { ok: false, reason: 'Enemy turn'};
if ((b.resolving || 0) > 0) return { ok: false, reason: 'Resolving previous action'};
if (!def) return { ok: false, reason: 'Unknown card'};
if (effectiveKw(inst).indexOf('unplayable') >= 0 || def.type === 'curse' || def.type === 'status') return { ok: false, reason: 'This card cannot be played'};
if ((def.type === 'power' || def.type === 'ritual') && (b.statuses.silence || 0) > 0) return { ok: false, reason: 'Silenced: cannot use Power/Ritual cards'};
if (cardCost(inst) > b.energy) return { ok: false, reason: 'Not enough Energy'};
var resCost = {};
cardFx(inst).forEach(function (f) { if (f.k === 'resource' && f.n < 0) resCost[f.r] = (resCost[f.r] || 0) - f.n;});
for (var res in resCost) if ((b.resource[res] || 0) < resCost[res]) return { ok: false, reason: 'Not enough class resource'};
return { ok: true};
}
function resolveTargets(def, targetUid) {
var alive = aliveEnemies();
if (def.target === 'all') return alive.slice();
if (def.target === 'random') return alive.length? [pick(alive)]: [];
if (def.target === 'enemy') {
var t = enemyByUid(targetUid);
if (t && t.hp > 0) return [t];
return alive.length? [alive[0]]: [];
}
return [];
}
/* M-415: statuses an attack card carries, for Echo Phantom / Eternity Shade
   copying. Enemy-targeted statuses are mirrored onto the player; statuses
   the card gave the player are mirrored onto the copier itself (a faithful
   copy, never a free buff for the player). Stacks are capped per status so
   one huge card cannot lock the player out, and at most 3 distinct copied
   statuses ride along. Resource pseudo-statuses and Retain never copy. */
var COPY_STATUS_CAPS = { strength: 2, dexterity: 2, weak: 3, vulnerable: 3, frail: 3,
  silence: 2, stasis: 1, burn: 5, corrosion: 5, mark: 5 };
function statusLabel(s) {
  var def = (D().statuses || {})[s];
  return (def && (def.name || def.cn)) || s;
}
function copiedStatusesOf(inst) {
  var merged = {}, order = [];
  cardFx(inst).forEach(function (f) {
    if (f.k !== 'status' || !f.s || !(f.n > 0)) return;
    var s = normId(f.s);
    if (s === 'regeneration') s = 'regen';
    if (s === 'retain' || ['resolve', 'echo', 'entropy', 'seed'].indexOf(s) >= 0) return;
    var to = f.t === 'self' ? 'self' : 'player';
    var key = to + ':' + s;
    if (!merged[key]) { merged[key] = { s: s, n: 0, to: to }; order.push(key); }
    merged[key].n += f.n;
  });
  return order.slice(0, 3).map(function (key) {
    var c = merged[key];
    c.n = Math.max(1, Math.min(COPY_STATUS_CAPS[c.s] || 3, c.n));
    return c;
  });
}
function copiedStatusText(list) {
  return arr(list).map(function (c) {
    return '+' + c.n + ' ' + statusLabel(c.s) + (c.to === 'self' ? ' (self)' : '');
  }).join(', ');
}
function playCard(handIdx, targetUid, wildAttr, opts) {
opts = opts || {};
var b = S.battle, r = S.run;
if (!b || b.over) return { ok: false, reason: 'Combat has ended'};
if (b.phase === 'enemy' || (b.resolving || 0) > 0)
  return { ok: false, reason: b.phase === 'enemy' ? 'Enemy turn' : 'Resolving previous action'};
var inst = b.hand[handIdx];
if (!inst) return { ok: false, reason: 'Card not in hand'};
var def = cardDef(inst);
var check = canPlay(inst);
if (!check.ok) { sfx('denied'); return check;}
if (def.attr === 'wild' && ATTRS.indexOf(wildAttr) < 0) {
return { ok: false, reason: 'choose_wild', needWild: true}; // never pick randomly for the player (§05)
}
// Summon cap: the player chooses which summon is replaced (M-327); the card
// is not consumed until a choice is supplied.
if (cardFx(inst).some(function (f) { return f.k === 'summon'; }) && b.summons.length >= 2 &&
    !(opts.replaceSummon >= 0 && opts.replaceSummon < b.summons.length)) {
return { ok: false, reason: 'choose_summon_replace', needSummonReplace: true,
summons: b.summons.map(function (sm, i) { return { index: i, id: sm.id, name: sm.name, hp: sm.hp, maxHp: sm.maxHp }; }) };
}
// Copy: the player chooses the hand card to copy (M-329/M-330).
if (cardFx(inst).some(function (f) { return f.k === 'copy'; })) {
var copyCands = copyCandidates(inst.uid);
if (copyCands.length && !copyCands.some(function (c) { return c.uid === opts.copyUid; })) {
return { ok: false, reason: 'choose_copy', needCopy: true,
candidates: copyCands.map(function (c) { var d = cardDefOf(c.id);
  return { uid: c.uid, id: c.id, name: d && d.name, up: !!c.up, cost: cardCost(c) }; }) };
}
}
// Retrieve: the player chooses the discard card (card text says "chosen").
if (cardFx(inst).some(function (f) { return f.k === 'retrieve'; }) && b.discard.length &&
    !b.discard.some(function (c) { return c.uid === opts.retrieveUid; })) {
return { ok: false, reason: 'choose_retrieve', needRetrieve: true,
candidates: b.discard.map(function (c) { var d = cardDefOf(c.id); return { uid: c.uid, id: c.id, name: d && d.name, up: !!c.up }; }) };
}
if (def.target === 'enemy' &&!targetUid && aliveEnemies().length > 1 && def.type === 'attack') {
// UI normally supplies a target; defaulting to the first enemy keeps keyboard play fluid
targetUid = aliveEnemies()[0].uid;
}
var cost = cardCost(inst);
b.energy -= cost;
b.flags.energySpentThisTurn = (b.flags.energySpentThisTurn || 0) + cost;
b.energyLog.push({ source: def.name, amount: -cost, turn: b.turn });
if (b.energyLog.length > 60) b.energyLog.splice(0, b.energyLog.length - 60);
if (b.flags.costDiscountNext) b.flags.costDiscountNext = 0;
b.hand.splice(handIdx, 1);
b.stats.played++; r.stats.cardsPlayed++;
b.flags.playedThisTurn = (b.flags.playedThisTurn || 0) + 1;
S.meta.stats.maxCardsTurn = Math.max(S.meta.stats.maxCardsTurn || 0, b.flags.playedThisTurn);
b.flags.killsThisCard = 0; b.flags.focusSpentThisCard = false;
var isDefense = cardFx(inst).some(function (f) { return f.k === 'block' || f.k === 'blockPerResource';});
log('card', 'Played');
fxq('card', targetUid || 'player', cost, def.cn || def.name, '#e5c98a'); sfx('card');
if (def.type === 'attack') {
var atkFx = cardFx(inst).filter(function (f) { return f.k === 'dmg'; })[0];
b.flags.lastAttack = { name: def.name, attr: def.attr, dmg: atkFx? atkFx.n: 6, hits: atkFx? (atkFx.hits || 1): 1,
  statuses: copiedStatusesOf(inst) };
if (!b.flags.firstAttackDone) { b.flags.firstAttackDone = true; triggerRelics('firstAttack', { targetUid: targetUid });}
if (hasPower('battle_rhythm') &&!b.flags.rhythmUsed) { b.flags.rhythmUsed = true; b.flags.rhythmBonus = 3 * powerCount('battle_rhythm'); }
if (charCls() === 'dawn' && (b.resource.resolve || 0) > 0) { gainResource('resolve', -1); b.flags.resolveBonus = 4; log('resource', 'Resolve unleashed: this attack +4');}
}
if (hasPower('moonlit_rhythm') && cost === 0 &&!b.flags.moonRhythmUsed) { b.flags.moonRhythmUsed = true; drawCards(powerCount('moonlit_rhythm')); }
opts.wildAttr = wildAttr;
S.meta.stats.cardUse = S.meta.stats.cardUse || {};
var cuPlay = S.meta.stats.cardUse[def.id] || (S.meta.stats.cardUse[def.id] = { played: 0, damage: 0 });
cuPlay.played++;
b.flags.currentCardId = def.id;
var ctx = { def: def, inst: inst, targetUid: targetUid, cost: cost, isDefense: isDefense, opts: opts};
if (opts.retainUid) { b.flags.retainUids = b.flags.retainUids || []; b.flags.retainUids.push(opts.retainUid); }
b.resolving = (b.resolving || 0) + 1;
try { cardFx(inst).forEach(function (f) { if (!b.over) applyFx(f, ctx);}); }
finally { b.resolving--; }
b.flags.currentCardId = null;
if ((def.type === 'power' || def.type === 'ritual') &&!cardFx(inst).some(function (f) { return f.k === 'power';})) addPower(def.id);
// destination pile
var kw = effectiveKw(inst);
if (def.type === 'power' || def.type === 'ritual') { /* leaves the combat cycle */}
else if (kw.indexOf('exhaust') >= 0) { b.exhaust.push(inst); onExhaust();}
else b.discard.push(inst);
triggerRelics('cardPlayed', { count: b.stats.played, card: def});
if (def.type === 'attack') { b.flags.attacksPlayed = (b.flags.attacksPlayed || 0) + 1; triggerRelics('attackPlayed', { count: b.flags.attacksPlayed, card: def, targetUid: targetUid });}
if (def.type === 'skill') triggerRelics('skillPlayed', { count: b.stats.played, card: def});
// class resource rhythm: Lunar Weaver gains Echo on the third card each turn
if (charCls() === 'lunar' && b.flags.playedThisTurn === 3) gainResource('echo', 1);
// constellation fill (resonance itself never fills)
var attr = def.attr === 'wild'? wildAttr: def.attr;
if (!b.over && ATTRS.indexOf(attr) >= 0) fillConstellation(attr);
checkBattleEnd(); checkAchievements(); saveRun();
return { ok: true, cost: cost};
}
function onExhaust() {
var b = S.battle;
triggerRelics('exhaustCard', {});
if (hasPower('unholy_engine') &&!b.flags.engineUsed) { b.flags.engineUsed = true; gainResource('entropy', powerCount('unholy_engine')); }
}
function addPower(id) {
var b = S.battle;
b.powers.push(id);
log('power', 'Power activated');
fxq('power', 'player', 1, 'Power', '#b093e2'); sfx('power');
}
function summonSpirit(id, replaceIdx) {
var b = S.battle;
var defs = {};
arr(D().summons).forEach(function (sd) { defs[sd.id] = sd; });
var d = defs[id] || defs.forest || { id: 'forest', name: 'Forest Starspirit', hp: 12, atk: 5, desc: '' };
if (b.summons.length >= 2) {
var idx = (replaceIdx >= 0 && replaceIdx < b.summons.length)? replaceIdx: 0;
var old = b.summons.splice(idx, 1)[0];
log('summon', old.name + ' is replaced by the new summon (chosen slot ' + (idx + 1) + ')');
}
b.summons.push({ id: d.id, name: d.name, hp: d.hp, maxHp: d.hp, atk: d.atk || 0, block: d.block || 0, desc: d.desc, statuses: {} });
log('summon', 'Summoned ' + d.name);
fxq('summon', 'player', 1, d.name, '#5ecf9b'); sfx('summon');
S.meta.stats.maxSummons = Math.max(S.meta.stats.maxSummons || 0, b.summons.length);
}
function applyFx(f, ctx) {
var b = S.battle, r = S.run; if (!f ||!f.k || b.over) return;
ctx = ctx || {};
var def = ctx.def || {};
function targets() { return resolveTargets(def.target? def: { target: f.t === 'all'? 'all': 'enemy'}, ctx.targetUid);}
function hitAll(amount, hits) {
var list = def.target === 'all'? aliveEnemies().slice(): targets();
var dmgOpts = { type: 'attack', regular: def.type === 'attack', fromAttackCard: def.type === 'attack', attr: def.attr === 'wild'? (ctx.opts && ctx.opts.wildAttr): def.attr };
if (def.target === 'random') {
for (var i = 0; i < (hits || 1); i++) { var t = pick(aliveEnemies()); if (t) dealDamage('player', t, amount, dmgOpts);}
return;
}
list.forEach(function (e) {
for (var h = 0; h < (hits || 1); h++) if (e.hp > 0) dealDamage('player', e, amount, dmgOpts);
});
}
var bonus = 0;
if (def.type === 'attack' && b.flags.rhythmBonus) { bonus += b.flags.rhythmBonus; b.flags.rhythmBonus = 0;}
if (def.type === 'attack' && def.attr === 'solar' && hasPower('sunforged_blade')) bonus += 3;
switch (f.k) {
case 'dmg': hitAll((f.n || 0) + bonus, f.hits || 1); break;
case 'block': gainBlock('player', f.n || 0, { fromDefenseCard: ctx.isDefense}); break;
case 'blockPerResource': gainBlock('player', (b.resource[f.r] || 0) * (f.per || 1), { fromDefenseCard: true}); break;
case 'blockFromShield': hitAll(Math.min(b.block, f.n || 24) + bonus, 1); break;
case 'dmgIfLow': {
var t0 = targets()[0];
var low = r.hp <= r.maxHp * 0.35 || (t0 && t0.hp <= t0.maxHp * 0.35);
hitAll((f.n || 0) + (low? (f.bonus || 0): 0) + bonus, f.hits || 1);
break;
}
case 'dmgPerCard': hitAll(Math.min(f.cap || 99, (f.n || 1) * Math.max(1, b.flags.playedThisTurn || 1)) + bonus, f.hits || 1); break;
case 'dmgPerResource': hitAll(Math.min(f.cap || 99, (f.n || 1) * (b.resource[f.r] || 0)) + bonus, f.hits || 1); break;
case 'spendResourceDmg': {
var have = b.resource[f.r] || 0;
var spend = f.all? have: Math.min(have, f.cap || have);
gainResource(f.r, -spend);
var amount = (f.base || 0) + Math.max(f.min || 0, spend * (f.per || 1)) + bonus;
if (def.target === 'all') aliveEnemies().slice().forEach(function (e) { dealDamage('player', e, amount, { type: 'attack', regular: def.type === 'attack', fromAttackCard: def.type === 'attack', attr: def.attr });});
else hitAll(amount, 1);
break;
}
case 'lastDamage': hitAll(Math.min(b.lastTurnDamage || 0, f.n || 18) + bonus, 1); break;
case 'draw': drawCards(f.n || 1); break;
case 'energy': b.energy += f.n || 1; b.energyLog.push({ source: def.name || 'Energy effect', amount: f.n || 1, turn: b.turn }); fxq('energy', 'player', f.n || 1, '+' + (f.n || 1) + ' Energy', '#f4ce83'); sfx('energy'); break;
case 'heal': healPlayer(f.n || 0); break;
case 'loseHp': loseHp(f.n || 0, true); break;
case 'gold': gainGold(f.n || 0); break;
case 'status': {
if (f.t === 'self') applyStatus('player', f.s, f.n || 1);
else if (f.t === 'all') aliveEnemies().slice().forEach(function (e) { applyStatus(e, f.s, f.n || 1);});
else targets().forEach(function (e) { applyStatus(e, f.s, f.n || 1);});
break;
}
case 'resource': gainResource(f.r, f.n || 0); break;
case 'summon': summonSpirit(f.id, ctx.opts && ctx.opts.replaceSummon); break;
case 'cleanse': cleanse('player', f.n || 1); break;
case 'discard': {
for (var i = 0; i < (f.n || 1) && b.hand.length; i++) {
var di = Math.floor(rnd() * b.hand.length);
b.discard.push(b.hand.splice(di, 1)[0]);
}
log('card', 'Discarded hand');
break;
}
case 'exhaustRandom': {
if (b.hand.length) {
var ei = Math.floor(rnd() * b.hand.length);
var gone = b.hand.splice(ei, 1)[0];
b.exhaust.push(gone); onExhaust();
log('card', 'Exhausted a card in your hand');
if (f.draw) drawCards(f.draw);
}
break;
}
case 'retrieve': {
if (b.discard.length && b.hand.length < 10) {
var chosen = b.discard.filter(function (c) { return c.uid === (ctx.opts && ctx.opts.retrieveUid); })[0] || b.discard[b.discard.length - 1];
b.discard.splice(b.discard.indexOf(chosen), 1);
b.hand.push(chosen); log('card', 'Retrieved a card from your discard pile');
}
break;
}
case 'search': {
if (b.draw.length && b.hand.length < 10) {
var si = Math.floor(rnd() * b.draw.length);
b.hand.push(b.draw.splice(si, 1)[0]);
shuffle(b.draw); log('card', 'Found a card in your draw pile and shuffled');
}
break;
}
case 'nextCost': b.flags.costDiscountNext = (b.flags.costDiscountNext || 0) + (f.n || 1); log('card', 'Next card costs -' + (f.n || 1)); break;
case 'constellation': fillConstellation(f.attr === 'wild' ? (ctx.opts && ctx.opts.wildAttr) : f.attr); break;
case 'addCard': {
var inst = { uid: uid(), id: f.id, up: false, costMod: 0};
if (!cardDefOf(f.id)) break;
if (f.to === 'hand') { if (b.hand.length < 10) b.hand.push(inst); else b.discard.push(inst);}
else if (f.to === 'draw') b.draw.splice(Math.floor(rnd() * (b.draw.length + 1)), 0, inst);
else if (f.to === 'deck') addCardToDeck(f.id);
else b.discard.push(inst);
var ad = cardDefOf(f.id);
if (ad && ad.type === 'curse') triggerRelics('curseGained', {});
log('card', 'Added to deck');
break;
}
case 'copy': {
var src = copyCandidates(ctx.inst && ctx.inst.uid)
  .filter(function (c) { return c.uid === (ctx.opts && ctx.opts.copyUid); })[0];
if (src && b.hand.length < 10) {
  var copy = { uid: uid(), id: src.id, up: !!src.up, costMod: src.costMod || 0, temp: true };
  b.hand.push(copy);
  log('card', 'Created a temporary copy of ' + ((cardDefOf(src.id) || {}).name || src.id));
  fxq('card', 'player', 1, 'Temporary copy', '#f4ce83');
} else if (!src) log('card', 'No copyable card in hand');
break;
}
case 'power': addPower(f.id || def.id); break;
case 'retainHand': b.flags.retainAll = true; log('card', 'Retain your entire hand this turn'); break;
case 'killHeal': {
var key = 'killHeal:' + def.id;
if ((b.flags.killsThisCard || 0) > 0 &&!b.flags[key]) { b.flags[key] = true; healPlayer(f.n || 0, 'Slain');}
break;
}
case 'shieldKeep': b.shieldKeepNext = f.n!= null? f.n: 0.5; log('card', 'Retain some Block next turn'); break;
default: log('card', 'Unknown effect ' + f.k);
}
}
function usePotion(idx, targetUid, wildAttr) {
var r = S.run, b = S.battle;
if (!r) return { ok: false, reason: 'Cannot use potions right now'};
if (b && !b.over && (b.phase === 'enemy' || (b.resolving || 0) > 0))
  return { ok: false, reason: b.phase === 'enemy' ? 'Enemy turn' : 'Resolving previous action'};
var id = r.potions[idx];
var def = potionDefOf(id);
if (!def) return { ok: false, reason: 'Potion does not exist'};
var needsWild = arr(def.fx).some(function (f) { return f.k === 'constellation' && f.attr === 'wild'; });
if (needsWild && ATTRS.indexOf(wildAttr) < 0)
  return { ok: false, reason: 'choose_wild', needWild: true }; // never wasted, never random
if (!b || b.over) {
  // Out of combat only a pure healing potion is usable (e.g. at camp).
  var healOnly = arr(def.fx).length && arr(def.fx).every(function (f) { return f.k === 'heal'; });
  if (!healOnly) return { ok: false, reason: 'This potion can only be used in combat' };
  if (r.hp >= r.maxHp) return { ok: false, reason: 'Already at full HP' };
  r.potions.splice(idx, 1);
  r.stats.potionsUsed++; metaStat('potionsUsed');
  arr(def.fx).forEach(function (f) { healPlayer(f.n || 0, def.name); });
  chronicle('Used potion: ' + (def.name || id));
  checkAchievements(); saveRun();
  return { ok: true };
}
r.potions.splice(idx, 1);
r.stats.potionsUsed++; metaStat('potionsUsed');
log('potion', 'Used potion');
fxq('potion', targetUid || 'player', 1, def.cn || def.name, '#5ecf9b'); sfx('potion');
arr(def.fx).forEach(function (f) {
applyFx(f, { def: { target: def.target || (f.t === 'all'? 'all': 'enemy'), type: 'skill', attr: def.attr},
  targetUid: targetUid, isDefense: f.k === 'block', opts: { wildAttr: wildAttr } });
});
if (def.attr && ATTRS.indexOf(def.attr) >= 0 &&!arr(def.fx).some(function (f) { return f.k === 'constellation';})) fillConstellation(def.attr);
triggerRelics('potionUse', {});
checkBattleEnd(); checkAchievements(); saveRun();
return { ok: true};
}

function discardPotion(idx) {
var r = S.run;
if (!r || !r.potions[idx]) return { ok: false, reason: 'Potion does not exist' };
var id = r.potions.splice(idx, 1)[0];
chronicle('Discarded potion: ' + ((potionDefOf(id) || {}).name || id));
saveRun();
return { ok: true, id: id };
}

/* ---------------- turn flow (§11) ---------------- */
function decrementDurations(holder, keys) {
var b = S.battle, st = holderStatuses(holder);
keys.forEach(function (k) {
if (!st[k]) return;
var applied = (b.statusAge || {})[holderKey(holder) + ':' + k];
if (applied!= null && applied >= b.phaseStartSeq) return; // applied this phase: lasts into the next
st[k]--; if (st[k] <= 0) delete st[k];
});
}
function endOfTurnStatuses(holder) {
var st = holderStatuses(holder);
if ((st.burn || 0) > 0) {
log('status', (holder === 'player'? 'You': holderName(holder)) + ' burned for ' + st.burn + ' points');
if (holder === 'player') loseHp(st.burn, false);
else { holder.hp -= st.burn; fxq('damage', holder.uid, st.burn, 'Burn -' + st.burn, '#e9a847'); if (holder.hp <= 0 &&!holder.dead) onEnemyDeath(holder, 'player'); else checkEnemyPhase(holder);}
st.burn--; if (st.burn <= 0) delete st.burn;
}
if ((st.regen || 0) > 0) {
if (holder === 'player') healPlayer(st.regen, 'Regeneration');
else { holder.hp = Math.min(holder.maxHp, holder.hp + st.regen); fxq('heal', holder.uid, st.regen, '+' + st.regen, '#5ecf9b');}
st.regen--; if (st.regen <= 0) delete st.regen;
}
}
function startOfTurnStatuses(holder) {
var st = holderStatuses(holder);
if ((st.corrosion || 0) > 0) {
log('status', (holder === 'player'? 'You': holderName(holder)) + ' corrosion pierced Block for ' + st.corrosion + ' points');
if (holder === 'player') loseHp(st.corrosion, false);
else { holder.hp -= st.corrosion; fxq('damage', holder.uid, st.corrosion, 'Corrosion -' + st.corrosion, '#a16deb'); if (holder.hp <= 0 &&!holder.dead) onEnemyDeath(holder, 'player'); else checkEnemyPhase(holder);}
st.corrosion--; if (st.corrosion <= 0) delete st.corrosion;
}
if ((st.barrier || 0) > 0) {
gainBlock(holder, st.barrier, { raw: true});
st.barrier--; if (st.barrier <= 0) delete st.barrier;
}
}
/* M-305: player-chosen Retain. The Retain status is a budget: the player
   designates which hand cards it keeps (flags.retainChoices, in pick
   order). Cards kept for free (Retain keyword, retainHand, forced
   retainUids) never consume the budget and cannot be designated. */
function retainInfo() {
  var b = S.battle;
  if (!b) return { budget: 0, chosen: [], retainAll: false };
  var inHand = {};
  b.hand.forEach(function (inst) { inHand[inst.uid] = true; });
  b.flags.retainChoices = arr(b.flags.retainChoices).filter(function (uid) { return inHand[uid]; });
  return { budget: b.statuses.retain || 0, chosen: b.flags.retainChoices.slice(),
    retainAll: !!b.flags.retainAll };
}
function toggleRetainChoice(uid) {
  var b = S.battle;
  if (!b || b.over) return { ok: false, reason: 'Combat has ended' };
  var inst = b.hand.filter(function (c) { return c.uid === uid; })[0];
  if (!inst) return { ok: false, reason: 'Card not in hand' };
  var info = retainInfo();
  var at = b.flags.retainChoices.indexOf(uid);
  if (at >= 0) {
    b.flags.retainChoices.splice(at, 1);
    return { ok: true, chosen: false, budget: info.budget, used: b.flags.retainChoices.length };
  }
  var def = cardDef(inst), kw = effectiveKw(inst);
  if (kw.indexOf('ethereal') >= 0 || inst.temp)
    return { ok: false, reason: 'Ethereal cards exhaust at end of turn and cannot be retained' };
  if (b.flags.retainAll || kw.indexOf('retain') >= 0 ||
      arr(b.flags.retainUids).indexOf(uid) >= 0)
    return { ok: false, reason: 'Already retained for free; no budget needed' };
  if (info.budget <= 0) return { ok: false, reason: 'No Retain budget this turn' };
  if (b.flags.retainChoices.length >= info.budget)
    return { ok: false, reason: 'Retain budget full (' + info.budget + '/' + info.budget +
      '); unmark a card first' };
  b.flags.retainChoices.push(uid);
  return { ok: true, chosen: true, budget: info.budget, used: b.flags.retainChoices.length };
}
function setRetainChoices(uids) {
  var b = S.battle;
  if (!b || b.over) return { ok: false, reason: 'Combat has ended' };
  var info = retainInfo(), seen = {}, next = [];
  for (var i = 0; i < arr(uids).length; i++) {
    var uid = uids[i];
    if (seen[uid]) continue;
    var inst = b.hand.filter(function (c) { return c.uid === uid; })[0];
    if (!inst) return { ok: false, reason: 'Card not in hand' };
    var def = cardDef(inst), kw = effectiveKw(inst);
    if (inst.temp) continue; // temporary copies can never be retained
    if (b.flags.retainAll || kw.indexOf('retain') >= 0 ||
        arr(b.flags.retainUids).indexOf(uid) >= 0) continue; // free keeps skip the budget
    seen[uid] = true; next.push(uid);
  }
  if (next.length > info.budget)
    return { ok: false, reason: 'Retain budget exceeded (' + next.length + ' > ' + info.budget + ')' };
  b.flags.retainChoices = next;
  return { ok: true, budget: info.budget, used: next.length, chosen: next.slice() };
}
function endTurn() {
var b = S.battle, r = S.run;
if (!b || b.over) return { ok: false, reason: 'Combat has ended'};
if (b.phase === 'enemy' || (b.resolving || 0) > 0)
  return { ok: false, reason: b.phase === 'enemy' ? 'Enemy turn already in progress' : 'Resolving previous action'};
b.seq++; b.phaseStartSeq = b.seq;
b.flags.pollutedAtEndTurn = b.hand.filter(function (c) { return isPollutedCard(cardDefOf(c.id)); }).length;
log('turn', '—— End of Turn ' + b.turn + ' ——');
endOfTurnStatuses('player');
if (checkBattleEnd()) return { ok: true};
// discard hand (retain / ethereal rules, M-305)
var retainBudget = b.statuses.retain || 0;
var retainUids = b.flags.retainUids || [];
var retainChoices = retainInfo().chosen; // pruned to cards still in hand
var kept = [], rest = [];
b.hand.forEach(function (inst, handIdx) {
var def = cardDef(inst), kw = effectiveKw(inst);
if (!inst.temp && kw.indexOf('ethereal') < 0 &&
    (b.flags.retainAll || kw.indexOf('retain') >= 0 || retainUids.indexOf(inst.uid) >= 0)) kept.push(inst);
else rest.push({ inst: inst, handIdx: handIdx });
});
// Player-designated cards are kept first, in pick order, each consuming
// one budget. If the budget shrank below the picks, later picks fall back
// into the pool below (deterministic, never random).
var designated = [];
rest = rest.filter(function (x) {
var at = retainChoices.indexOf(x.inst.uid);
if (at < 0) return true;
designated[at] = x;
return false;
});
designated.forEach(function (x) {
if (!x) return;
var dkw = effectiveKw(x.inst);
if (dkw.indexOf('ethereal') >= 0 || x.inst.temp) rest.push(x);
else if (retainBudget > 0) { retainBudget--; kept.push(x.inst); }
else rest.push(x);
});
// Leftover budget keeps the highest-cost cards (ties: leftmost in hand).
rest.sort(function (x, y) {
return (cardCost(y.inst) - cardCost(x.inst)) || (x.handIdx - y.handIdx);
});
rest.forEach(function (x) {
var inst = x.inst, def = cardDef(inst), kw = effectiveKw(inst);
if (kw.indexOf('ethereal') >= 0 || inst.temp) { b.exhaust.push(inst); onExhaust();}
else if (retainBudget > 0) { retainBudget--; kept.push(inst);}
else b.discard.push(inst);
});
b.hand = kept;
b.flags.retainUids = [];
b.flags.retainChoices = [];
if (b.statuses.retain) delete b.statuses.retain;
// summons act before enemies so guardian block protects this enemy phase
b.summons.slice().forEach(function (sm) {
if (sm.atk) { var t = aliveEnemies().sort(function (x, y) { return x.hp - y.hp; })[0]; if (t) { log('summon', sm.name + ' attacks ' + holderName(t)); dealDamage('player', t, sm.atk, { type: 'direct', attr: 'nature', color: '#5ecf9b'});}}
if (sm.block) gainBlock('player', sm.block, { raw: true});
triggerRelics('summonTurn', { summon: sm});
});
if (checkBattleEnd()) return { ok: true};
decrementDurations('player', ['weak', 'frail', 'silence']);
// enemy phase
b.phase = 'enemy';
b.flags.enemyPhaseDamage = 0;
aliveEnemies().slice().forEach(function (e) {
if (b.over || e.hp <= 0) return;
enemyAct(e);
});
if (checkBattleEnd()) return { ok: true};
aliveEnemies().forEach(function (e) {
endOfTurnStatuses(e);
decrementDurations(e, ['weak', 'vulnerable', 'frail', 'silence', 'stasis']);
});
decrementDurations('player', ['vulnerable']);
if (checkBattleEnd()) return { ok: true};
startPlayerTurn();
saveRun();
return { ok: true};
}
function enemyAct(e) {
var b = S.battle, r = S.run;
// Block lasts until the owner's next turn starts (M-284): enemy Block gained
// last enemy phase protected it through the whole player turn, expires now.
e.block = 0;
startOfTurnStatuses(e);
if (e.hp <= 0 || b.over) return;
if (e.defId === 'entropy_golem') { applyStatus(e, 'strength', 1); log('enemy', 'Entropy rises: +1 Strength'); }
if (e.defId === 'moonlit_architect' && b.turn % 3 === 1) {
  var laws = ['guard', 'attack', 'dim'];
  e.law = laws[Math.floor((b.turn - 1) / 3) % 3];
  log('boss', 'Mirror Law changes: ' + e.law);
  fxq('phase', e.uid, 1, 'Mirror Law: ' + e.law, '#f0e4cc');
  if (e.law === 'guard') gainBlock(e, 12, { raw: true });
  else if (e.law === 'attack') applyStatus(e, 'strength', 1);
  else applyStatus('player', 'weak', 1);
}
if (e.finalBoss) {
  // Rotating resistance is the phase-1 Cosmic Order mechanic (M-429).
  e.resistAttr = (e.phase || 1) === 1? ATTRS[(b.turn - 1) % ATTRS.length]: null;
  if (e.resistAttr) log('boss', holderName(e) + ' resistance rotates to ' + e.resistAttr);
  if ((e.phase || 1) >= 3 && (e.finalBuff || 0) < ((e.phase || 1) >= 4 ? 5 : 3)) {
    e.finalBuff = (e.finalBuff || 0) + 1; applyStatus(e, 'strength', 1);
    log('boss', 'The Final Elegy swells (endgame buff ' + e.finalBuff + '); Resonance weakens it');
  }
}
if (e.defId === 'fallen_celestial' && (e.phase || 1) >= 3) {
  applyStatus(e, 'strength', 1); log('boss', 'The firmament collapses further: +1 Strength');
}
var m = e.intent || chooseIntent(e);
if ((e.statuses.stasis || 0) > 0 &&!e.boss) {
log('enemy', holderName(e) + ' is in Stasis and skips its action');
fxq('status', e.uid, 1, 'Stasis', '#f4ce83');
e.intent = chooseIntent(e);
return;
}
if ((e.statuses.silence || 0) > 0 && ['buff', 'summon', 'curse', 'heal'].indexOf(m.intent) >= 0) {
log('enemy', holderName(e) + ' is Silenced; its abilities are disabled');
e.intent = chooseIntent(e);
return;
}
log('enemy', holderName(e) + ': ' + (m.name || intentLabel(m)));
fxq('enemyAct', e.uid, 1, m.name || intentLabel(m), '#ea626d'); sfx('enemy');
switch (m.intent) {
case 'attack': case 'multi': {
var hits = m.hits || 1;
var hpBefore = r.hp;
for (var i = 0; i < hits; i++) {
if (b.over) break;
var guardians = b.summons.filter(function (x) { return (x.block || 0) > 0; });
if (guardians.length && rnd() < 0.25) {
var sm = pick(guardians);
var sv = (m.dmg || 0) + (e.statuses.strength || 0) + (i === 0? (e.guardBonus || 0): 0);
if (i === 0) e.guardBonus = 0;
if ((e.statuses.weak || 0) > 0) sv = Math.floor(sv * 0.75);
sv = Math.max(0, sv);
sm.hp -= sv;
fxq('damage', 'player', sv, sm.name + ' -' + sv, '#ea626d');
log('summon', sm.name + ' intercepted the attack (-' + sv + ' HP)');
if (sm.hp <= 0) { b.summons.splice(b.summons.indexOf(sm), 1); log('summon', sm.name + ' faded away');}
} else {
dealDamage(e, 'player', m.dmg || 0, { type: 'attack'});
}
}
if (m.lifesteal && r.hp < hpBefore && e.hp > 0) {
  var drained = Math.min(10, hpBefore - r.hp);
  e.hp = Math.min(e.maxHp, e.hp + drained);
  log('enemy', holderName(e) + ' devours and restores ' + drained + ' HP');
  fxq('heal', e.uid, drained, '+' + drained, '#5ecf9b');
}
if (m.selfDmg && e.hp > 0) {
  e.hp -= m.selfDmg;
  log('enemy', holderName(e) + ' wounds itself for ' + m.selfDmg + ' HP');
  fxq('damage', e.uid, m.selfDmg, '-' + m.selfDmg, '#a16deb');
  if (e.hp <= 0 && !e.dead) onEnemyDeath(e, 'player'); else checkEnemyPhase(e);
}
if (m.status && e.hp > 0 && !b.over) applyStatus('player', m.status.s || m.status, m.status.n || 1);
// M-415: copied statuses land with the copied strike (Ward can still negate
// the debuffs aimed at the player; self-mirrored buffs go to the copier).
if (e.hp > 0 && !b.over && arr(m.copiedStatus).length) {
  log('enemy', holderName(e) + ' copied status: ' + copiedStatusText(m.copiedStatus));
  m.copiedStatus.forEach(function (c) {
    applyStatus(c.to === 'self' ? e : 'player', c.s, c.n);
  });
}
if (m.addCard && !b.over) addBattleCard(m.addCard, m.addTo || 'discard');
e.charge = 0; e.chargeDelay = 0;
break;
}
case 'block': {
gainBlock(e, m.block || 10, { raw: true});
if (e.defId === 'fallen_knight') { e.guardBonus = 3; log('enemy', 'Guarded stance: its next attack deals +3'); }
if (e.defId === 'mirror_twins') aliveEnemies().forEach(function (t) {
  if (t !== e && t.defId === 'mirror_twins') gainBlock(t, m.block || 10, { raw: true });
});
break;
}
case 'buff': {
if (m.id === 'devour_young') {
  var young = aliveEnemies().filter(function (t) { return t !== e && !t.boss; })
    .sort(function (x, y) { return x.hp - y.hp; })[0];
  if (young) {
    young.hp = 0; onEnemyDeath(young, e);
    e.hp = Math.min(e.maxHp, e.hp + 15); applyStatus(e, 'strength', 2);
    log('boss', holderName(e) + ' devours its young: +15 HP, +2 Strength');
  } else { applyStatus(e, 'strength', 1); log('boss', holderName(e) + ' finds no young to devour: +1 Strength'); }
} else if (m.id === 'curse_gain') {
  var curseCount = b.flags.pollutedAtEndTurn != null? b.flags.pollutedAtEndTurn: b.hand.filter(function (c) { return isPollutedCard(cardDefOf(c.id)); }).length;
  var gain = Math.max(1, Math.min(3, curseCount));
  applyStatus(e, 'strength', gain);
  log('boss', 'Curse Resonance: ' + curseCount + ' polluted card(s) in hand, +' + gain + ' Strength (cap 3)');
} else if (e.defId === 'silver_harpist') {
  var allies = aliveEnemies().filter(function (t) { return t !== e; });
  (allies.length? allies: [e]).forEach(function (t) { applyStatus(t, 'strength', 1); });
  log('enemy', 'Empowering soundwave: allies gain +1 Strength');
} else if (m.status) applyStatus(e, m.status.s || m.status, m.status.n || 1);
else applyStatus(e, 'strength', m.amount || 2);
if (m.block) gainBlock(e, m.block, { raw: true});
break;
}
case 'debuff': {
if (m.id === 'inquisition') {
  var polluted2 = b.flags.pollutedAtEndTurn != null? b.flags.pollutedAtEndTurn: b.hand.filter(function (c) { return isPollutedCard(cardDefOf(c.id)); }).length;
  var weakN = 1 + Math.min(2, polluted2);
  applyStatus('player', 'weak', weakN);
  log('enemy', 'Hand Judgment: ' + polluted2 + ' polluted card(s), ' + weakN + ' Weak');
} else if (m.status) applyStatus('player', m.status.s || m.status, m.status.n || 1);
if (m.drawDown) { b.flags.drawDownNext = (b.flags.drawDownNext || 0) + m.drawDown; log('enemy', 'Telegraphed: draw ' + m.drawDown + ' fewer card(s) next turn'); }
if (m.energyDown) { b.flags.energyDownNext = (b.flags.energyDownNext || 0) + m.energyDown; log('enemy', 'Telegraphed: ' + m.energyDown + ' less Energy next turn'); }
if (m.dmg) dealDamage(e, 'player', m.dmg, { type: 'attack'});
break;
}
case 'curse':
addBattleCard(m.addCard || curseCardId(), m.addTo || 'discard');
if (m.status) applyStatus('player', m.status.s || m.status, m.status.n || 1);
triggerRelics('curseGained', {});
break;
case 'summon': {
var pool = chapterPool('normal');
var def = m.summon && enemyDefOf(m.summon)? enemyDefOf(m.summon): pick(pool);
var minion = makeEnemy(def, 'normal', false);
minion.hp = minion.maxHp = Math.max(10, Math.round(minion.maxHp * 0.55));
minion.intent = chooseIntent(minion);
if (aliveEnemies().length >= 4) {
// Field cap 4: the weakest non-boss minion is replaced, never a silent no-op.
var weakest = aliveEnemies().filter(function (t) { return t !== e && !t.boss; })
  .sort(function (x, y) { return x.hp - y.hp; })[0];
if (weakest) {
  b.enemies.splice(b.enemies.indexOf(weakest), 1);
  log('enemy', holderName(weakest) + ' is replaced at the summon cap');
}
}
b.enemies.push(minion);
log('enemy', holderName(e) + ' summoned ' + holderName(minion));
fxq('summon', minion.uid, 1, holderName(minion), '#a16deb');
break;
}
case 'charge': {
if (m.charged && (e.chargeDelay || 0) > 0) {
  e.chargeDelay--;
  log('enemy', holderName(e) + ' keeps charging (' + e.charge + ' damage in ' + (e.chargeDelay + 1) + ' turn(s))');
  fxq('charge', e.uid, e.charge, 'Charging ' + e.charge, '#ffd166');
} else {
  e.charge = m.dmg || (16 + r.chapter * 5);
  e.chargeDelay = Math.max(0, (m.delay || 1) - 1);
  log('enemy', holderName(e) + ' is charging (' + e.charge + '-damage heavy strike in ' + (e.chargeDelay + 1) + ' turn(s))');
  fxq('charge', e.uid, e.charge, 'Charging ' + e.charge, '#ffd166');
}
break;
}
case 'heal': {
var allies = aliveEnemies().sort(function (x, y) { return x.hp / x.maxHp - y.hp / y.maxHp;});
var t = allies[0] || e;
var amt = m.amount || m.heal || 10;
t.hp = Math.min(t.maxHp, t.hp + amt);
fxq('heal', t.uid, amt, '+' + amt, '#5ecf9b');
break;
}
default:
if (m.dmg) dealDamage(e, 'player', m.dmg, { type: 'attack'});
}
if (e.hp > 0) e.intent = chooseIntent(e);
}
function curseCardId() {
var c = arr(D().cards).filter(function (k) { return k.type === 'curse';})[0];
return c? c.id: null;
}
function addBattleCard(id, to) {
var b = S.battle; if (!b ||!id ||!cardDefOf(id)) return;
var inst = { uid: uid(), id: id, up: false, costMod: 0};
if (to === 'hand') { if (b.hand.length < 10) b.hand.push(inst); else b.discard.push(inst);}
else if (to === 'draw') b.draw.splice(Math.floor(rnd() * (b.draw.length + 1)), 0, inst);
else b.discard.push(inst);
log('card', 'Added to ' + (to === 'hand'? 'Hand': to === 'draw'? 'Draw pile': 'Discard pile'));
}
function startPlayerTurn() {
var b = S.battle, r = S.run;
b.phase = 'player';
b.turn++; b.seq++; b.phaseStartSeq = b.seq;
b.lastTurnDamage = b.flags.enemyPhaseDamage || 0;
// shield expires at owner's next turn start, except the kept fraction
var kept = b.shieldKeepNext? Math.floor(b.block * b.shieldKeepNext): 0;
b.block = kept; b.shieldKeepNext = 0;
// Enemy Block is NOT cleared here: it expires at each enemy's own turn start.
startOfTurnStatuses('player');
if (checkBattleEnd()) return;
b.energy = Math.max(0, b.maxEnergy - (b.flags.energyDownNext || 0));
if (b.flags.energyDownNext) log('turn', 'Gravity disruption: -' + b.flags.energyDownNext + ' Energy this turn');
b.flags.energyDownNext = 0;
b.flags.playedThisTurn = 0; b.flags.resonancesThisTurn = 0; b.flags.blockThisTurn = 0;
b.flags.energySpentThisTurn = 0; b.flags.seraphGuardUsed = false; b.flags.frostShatterUsed = false;
b.flags.rhythmUsed = false; b.flags.moonRhythmUsed = false; b.flags.covenantUsed = false; b.flags.voidPassiveDone = false;
b.flags.engineUsed = false; b.flags.retainAll = false; b.flags.focusSpentThisCard = false;
b.flags.retainChoices = [];
if (hasPower('fortification')) gainBlock('player', 4 * powerCount('fortification'), { raw: true});
if (hasPower('living_armor')) gainBlock('player', 3 * powerCount('living_armor'), { raw: true});
if (hasPower('eternal_grove')) gainResource('seed', powerCount('eternal_grove'));
triggerRelics('turnStart', { turn: b.turn});
var drawN = 5 + powerCount('midnight_oath') + (b.statuses.haste || 0) - (b.flags.drawDownNext || 0);
if (b.flags.drawDownNext) log('turn', 'Frozen draw: ' + b.flags.drawDownNext + ' fewer card(s) this turn');
b.flags.drawDownNext = 0;
drawN = Math.max(0, drawN);
if (b.statuses.haste) delete b.statuses.haste;
drawCards(drawN);
log('turn', '—— Turn ' + b.turn + ' ——');
fxq('turn', 'player', b.turn, 'Turn ' + b.turn + ' ', '#e5c98a'); sfx('turn');
}
function checkBattleEnd() {
var b = S.battle, r = S.run;
if (!b || b.over) return!!(b && b.over);
if (r.hp <= 0) {
r.hp = 0; b.over = 'lose'; b.phase = 'over';
log('battle', 'The Starbinder has fallen…');
fxq('lose', 'player', 1, 'Defeat', '#ea626d'); sfx('lose');
finishRun(false);
return true;
}
if (aliveEnemies().length === 0) {
b.over = 'win'; b.phase = 'over';
log('battle', 'Combat won!');
fxq('win', 'player', 1, 'Victory', '#ffd166'); sfx('win');
r.stats.wins++; metaStat('battlesWon');
if ((b.flags.hpLostThisBattle || 0) === 0) { r.stats.flawless++; bumpObjective('flawless'); metaStat('flawlessWins');}
if (r.hp === 1) metaStat('oneHpWins');
S.reward = genReward(b.nodeType);
S.screen = 'reward';
checkAchievements(); saveRun();
return true;
}
return false;
}

/* ---------------- rewards / shop / camp / event / treasure ---------------- */
function bossRewardCards() {
  var r = S.run;
  var rarePool = arr(D().cards).filter(function (c) {
    return c.cls === r.charId && (c.rarity === 'rare' || c.rarity === 'legendary') &&
      arr(c.kw).indexOf('unplayable') < 0;
  });
  var guaranteed = rarePool.length ? pick(rarePool).id : null;
  var cards = rollRewardCards(3, 6).filter(function (id) { return id !== guaranteed; });
  if (guaranteed) cards = [guaranteed].concat(cards);
  var guard = 0;
  while (cards.length < 3 && guard++ < 12) {
    var extra = rollRewardCards(1, 6)[0];
    if (extra && cards.indexOf(extra) < 0) cards.push(extra);
  }
  return cards.slice(0, 3);
}
function genReward(nodeType) {
var r = S.run, ch = r.chapter;
var custom = sanitizeCustom(r.custom || {}), choiceCount = custom.cardChoices || 3;
var relicFallbackGold = 0;
var goldRange = [[15, 25], [20, 32], [25, 40], [30, 45]][ch] || [15, 25];
var gold = ri(goldRange[0], goldRange[1]);
var cards, relicChoices = [], potion = null;
if (nodeType === 'boss') {
gold = ri(75, 125);
cards = bossRewardCards();
relicChoices = randomRelicIds(3, true);
if (!relicChoices.length) { relicFallbackGold = 150; gold += 150; chronicle('The boss relic pool is exhausted; its reward converts to 150 gold.'); }
if (rnd() < 0.7) potion = randomPotionId();
} else if (nodeType === 'elite') {
gold = Math.round(gold * 1.9);
cards = rollRewardCards(choiceCount, 3);
var rid = randomRelicId(false); if (rid) relicChoices.push(rid);
else { relicFallbackGold = 75; gold += 75; chronicle('The elite relic pool is exhausted; its reward converts to 75 gold.'); }
if (rnd() < 0.55) potion = randomPotionId();
} else {
cards = rollRewardCards(choiceCount, 0);
if (rnd() < 0.35) potion = randomPotionId();
}
var isRift = !!(S.battle && S.battle.rift);
if (isRift) { gold = Math.round(gold * 1.5); var rr = randomRelicId(true); if (rr) relicChoices.push(rr);
  chronicle('Rift reward: +50% gold and a boss relic choice.'); }
if (custom.rewardBonus) gold = Math.max(0, gold + custom.rewardBonus * 10);
return { nodeType: nodeType, gold: gold, cards: cards, relicChoices: relicChoices, potion: potion,
rift: isRift, relicFallbackGold: relicFallbackGold,
claimed: { gold: false, card: false, relic: false, potion: false}, chapter: ch};
}
function claimRewardGold() {
var rw = S.reward; if (!rw || rw.claimed.gold) return { ok: false, reason: 'Claimed'};
rw.claimed.gold = true; gainGold(rw.gold, 'Loot', { combatGold: rw.nodeType }); saveRun(); return { ok: true};
}
function takeRewardCard(id) {
var rw = S.reward; if (!rw || rw.claimed.card) return { ok: false, reason: 'Selected'};
if (id && arr(rw.cards).indexOf(id) < 0) return { ok: false, reason: 'Card is not among the rewards'};
rw.claimed.card = true;
if (id) addCardToDeck(id);
saveRun(); return { ok: true};
}
function takeRewardRelic(id) {
var rw = S.reward; if (!rw || rw.claimed.relic) return { ok: false, reason: 'Selected'};
if (id && arr(rw.relicChoices).indexOf(id) < 0) return { ok: false, reason: 'Relic is not among the rewards'};
rw.claimed.relic = true;
if (id) gainRelic(id);
saveRun(); return { ok: true};
}
function claimRewardPotion() {
var rw = S.reward; if (!rw || rw.claimed.potion ||!rw.potion) return { ok: false, reason: 'No potion'};
if (!gainPotion(rw.potion)) return { ok: false, reason: 'Potion slots full'};
rw.claimed.potion = true; saveRun(); return { ok: true};
}
function skipReward() { return finishReward();}
function finishReward() {
var rw = S.reward, r = S.run;
if (rw &&!rw.claimed.gold) claimRewardGold();
var wasBoss = rw && rw.nodeType === 'boss';
S.reward = null; S.battle = null;
if (wasBoss) {
if (r.chapter >= 3 && !r.finalBossStage) {
  r.finalBossStage = true;
  S.reward = null; S.battle = null;
  healPlayer(Math.round(r.maxHp * 0.5), 'Respite before the Final Requiem');
  chronicle('The Fallen Celestial falls. The Final Requiem awaits.');
  startBattle('boss', {});
  return { ok: true, finalBoss: true };
}
if (r.chapter >= 3) { finishRun(true); return { ok: true, victory: true};}
nextChapter();
return { ok: true, nextChapter: true};
}
refreshAvailable(); S.screen = 'map'; saveRun();
return { ok: true};
}
function nextChapter() {
var r = S.run;
r.chapter = Math.min(3, r.chapter + 1);
healPlayer(Math.round(r.maxHp * 0.25), 'Chapter Respite');
r.map = genMap(r.chapter);
S.screen = 'map';
updateGrowth(true);
chronicle('Reached Chapter ' + (r.chapter + 1) + ' ');
triggerRelics('chapterStart', { chapter: r.chapter + 1 });
fxq('chapter', 'player', r.chapter + 1, 'Turn ' + (r.chapter + 1) + ' ', '#e5c98a');
checkAchievements(); saveRun();
return r.chapter;
}
/* price = discounted price charged; base = same roll without shopDiscount,
   kept in shop.basePrices so M-333 can record gold actually saved at purchase. */
function pricePairFor(kind, def) {
var sc = scaling(), base;
if (kind === 'card') base = { common: ri(35, 55), uncommon: ri(55, 85), rare: ri(90, 130), legendary: ri(140, 190)}[def.rarity] || 50;
else if (kind === 'relic') base = (def.cat === 'boss' || def.cat === 'special' || def.rarity === 'rare' || def.rarity === 'legendary')? ri(180, 250): ri(120, 170);
else base = ri(25, 60);
return { price: Math.max(5, Math.round(base * sc.price * (1 - shopDiscount()))),
         base: Math.max(5, Math.round(base * sc.price)) };
}
function priceFor(kind, def) { return pricePairFor(kind, def).price; }
function genShop(kind) {
var scPrice = scaling().price, disc = shopDiscount();
var removeBase = Math.round((60 + S.run.removeCount * 25) * scPrice);
var upgradeRaw = ri(50, 80);
var upgradeBase = Math.round(upgradeRaw * scPrice);
var transformBase = Math.round(70 * scPrice);
var shop = { kind: kind || 'shop', cards: [], relics: [], potions: [], prices: {},
basePrices: { remove: removeBase, upgrade: upgradeBase, transform: transformBase },
removePrice: Math.round((60 + S.run.removeCount * 25) * scPrice * (1 - disc)),
upgradePrice: Math.round(upgradeRaw * scPrice * (1 - disc)),
transformPrice: Math.round(70 * scPrice * (1 - disc)),
rerollsLeft: 3, sold: {}};
var cardIds = kind === 'alchemy'? rollRewardCards(3, 1): rollRewardCards(ri(5, 7), 1);
cardIds.forEach(function (id, i) {
shop.cards.push(id);
var pair = pricePairFor('card', cardDefOf(id));
shop.prices['card:' + i] = pair.price; shop.basePrices['card:' + i] = pair.base;
});
var relicCount = kind === 'alchemy'? 1: ri(3, 4);
randomRelicIds(relicCount, false).forEach(function (rid) {
shop.relics.push(rid); var rpair = pricePairFor('relic', relicDefOf(rid));
shop.prices['relic:' + (shop.relics.length - 1)] = rpair.price; shop.basePrices['relic:' + (shop.relics.length - 1)] = rpair.base;
});
var potionCount = kind === 'alchemy'? 4: ri(2, 4);
var potionBag = shuffle(potionPool().slice());
for (var j = 0; j < potionCount && j < potionBag.length; j++) {
var pid = potionBag[j].id;
if (pid) { shop.potions.push(pid); var ppair = pricePairFor('potion', potionDefOf(pid));
shop.prices['potion:' + (shop.potions.length - 1)] = ppair.price; shop.basePrices['potion:' + (shop.potions.length - 1)] = ppair.base;}
}
return shop;
}
function spendGold(n, isShop) {
var r = S.run;
if (r.gold < n) return false;
r.gold -= n; r.stats.goldSpent += n; metaStat('goldSpent', n);
if (isShop) r.stats.shopSpent = (r.stats.shopSpent || 0) + n; // Frugal Hero: shop only
return true;
}
function buy(kind, idx) {
var shop = S.shop, r = S.run;
if (!shop) return { ok: false, reason: 'Not in a shop'};
var key = kind + ':' + idx;
if (shop.sold[key]) return { ok: false, reason: 'Sold out'};
var price = shop.prices[key];
if (price == null) return { ok: false, reason: 'Item does not exist'};
if (r.gold < price) { sfx('denied'); return { ok: false, reason: 'Not enough gold'};}
if (kind === 'potion' && r.potions.length >= (r.potionSlots || 3)) return { ok: false, reason: 'Potion slots full'};
if (kind !== 'card' && kind !== 'relic' && kind !== 'potion') return { ok: false, reason: 'Unknown item'};
spendGold(price, true); shop.sold[key] = true;
recordShopDiscountSaving(price, shop.basePrices ? shop.basePrices[key] : undefined);
if (kind === 'card') addCardToDeck(shop.cards[idx]);
else if (kind === 'relic') gainRelic(shop.relics[idx]);
else if (kind === 'potion') gainPotion(shop.potions[idx]);
chronicle('Shop purchase (-' + price + ' gold)'); sfx('buy');
checkAchievements(); saveRun();
return { ok: true, price: price};
}
function shopService(service, cardUid) {
var shop = S.shop, r = S.run;
if (!shop) return { ok: false, reason: 'Not in a shop'};
if (service === 'reroll') {
var cost = 25 + r.rerollCount * 15;
if (shop.rerollsLeft <= 0) return { ok: false, reason: 'No rerolls left'};
if (!spendGold(cost, true)) return { ok: false, reason: 'Not enough gold'};
r.rerollCount++;
var fresh = genShop(shop.kind); fresh.rerollsLeft = shop.rerollsLeft - 1;
S.shop = fresh; saveRun();
return { ok: true, price: cost};
}
if (service === 'remove') {
if (r.gold < shop.removePrice) return { ok: false, reason: 'Not enough gold'};
var res = removeCard(cardUid); if (!res.ok) return res;
var paidRemove = shop.removePrice;
spendGold(paidRemove, true);
recordShopDiscountSaving(paidRemove, shop.basePrices ? shop.basePrices.remove : undefined);
r.removeCount++;
shop.removePrice = Math.round((60 + r.removeCount * 25) * scaling().price * (1 - shopDiscount()));
shop.basePrices = shop.basePrices || {};
shop.basePrices.remove = Math.round((60 + r.removeCount * 25) * scaling().price);
saveRun(); return { ok: true};
}
if (service === 'upgrade') {
if (r.gold < shop.upgradePrice) return { ok: false, reason: 'Not enough gold'};
var res2 = upgradeCard(cardUid); if (!res2.ok) return res2;
spendGold(shop.upgradePrice, true);
recordShopDiscountSaving(shop.upgradePrice, shop.basePrices ? shop.basePrices.upgrade : undefined);
saveRun(); return { ok: true};
}
if (service === 'transform') {
if (r.gold < shop.transformPrice) return { ok: false, reason: 'Not enough gold'};
var inst = r.deck.filter(function (c) { return c.uid === cardUid;})[0];
if (!inst) return { ok: false, reason: 'Card is not in your deck'};
var replacement = pick(rewardPool().filter(function (k) { return k.id !== inst.id; }));
if (!replacement) return { ok: false, reason: 'No card available to transform'};
spendGold(shop.transformPrice, true);
recordShopDiscountSaving(shop.transformPrice, shop.basePrices ? shop.basePrices.transform : undefined);
inst.id = replacement.id; inst.up = false;
chronicle('Card transformed: ' + (replacement.cn || replacement.name));
saveRun(); return { ok: true, card: replacement.id};
}
if (service === 'brew' || service === 'exchange' || service === 'expandSlots') {
if (shop.kind !== 'alchemy') return { ok: false, reason: 'Only the Alchemy Workshop offers this'};
if (service === 'brew') {
  if (shop.brewed) return { ok: false, reason: 'Already brewed here'};
  if (r.potions.length >= (r.potionSlots || 3)) return { ok: false, reason: 'Potion slots full'};
  if (!spendGold(35, true)) return { ok: false, reason: 'Not enough gold'};
  shop.brewed = true;
  var brewed = randomPotionId(); gainPotion(brewed);
  chronicle('Brewed potion: ' + ((potionDefOf(brewed) || {}).name || brewed));
  checkAchievements(); saveRun();
  return { ok: true, price: 35, potion: brewed };
}
if (service === 'exchange') {
  var idxs = Array.isArray(cardUid) ? cardUid : String(cardUid || '').split(',').map(Number);
  if (idxs.length !== 2 || idxs[0] === idxs[1] || !r.potions[idxs[0]] || !r.potions[idxs[1]])
    return { ok: false, reason: 'Choose two different potions to exchange' };
  var given = idxs.map(function (i) { return r.potions[i]; });
  idxs.slice().sort(function (a, b2) { return b2 - a; }).forEach(function (i) { r.potions.splice(i, 1); });
  var fresh = pick(potionPool().filter(function (pp) { return given.indexOf(pp.id) < 0; })) || pick(potionPool());
  if (fresh) gainPotion(fresh.id);
  chronicle('Exchanged two potions for ' + ((fresh && fresh.name) || 'a new potion'));
  saveRun();
  return { ok: true, potion: fresh && fresh.id };
}
if (shop.slotExpanded) return { ok: false, reason: 'Potion belt already expanded here'};
if ((r.potionSlots || 3) >= 5) return { ok: false, reason: 'Potion belt is at maximum size'};
if (!spendGold(120, true)) return { ok: false, reason: 'Not enough gold'};
shop.slotExpanded = true; r.potionSlots = (r.potionSlots || 3) + 1;
chronicle('Potion slots expanded to ' + r.potionSlots);
saveRun();
return { ok: true, price: 120, potionSlots: r.potionSlots };
}
return { ok: false, reason: 'Unknown service'};
}
function campOptions() {
  var r = S.run, p = S.pending;
  if (!r || !p || p.kind !== 'camp') return null;
  var left = p.actionsLeft == null ? (p.used ? 0 : 1) : p.actionsLeft;
  return { actionsLeft: left,
    extraAction: r.relics.indexOf('campfire_ember') >= 0,
    extraSource: r.relics.indexOf('campfire_ember') >= 0 ? 'Campfire Ember' : null,
    actions: ['rest', 'smith', 'meditate', 'purify', 'study', 'brew', 'scout'].map(function (a) {
      var reason = null;
      if (left <= 0) reason = 'No camp actions left';
      else if (a === 'rest' && r.hp >= r.maxHp) reason = 'Already at full HP';
      else if (a === 'purify' && !r.deck.some(function (c) {
        var d = cardDefOf(c.id); return d && d.type === 'curse'; })) reason = 'No curse in deck';
      else if (a === 'brew' && r.potions.length >= r.potionSlots) reason = 'Potion slots full';
      return { id: a, available: !reason, reason: reason };
    }) };
}
function campAction(action, cardUid) {
var r = S.run, p = S.pending;
if (!p || p.kind!== 'camp') return { ok: false, reason: 'Not at a campsite'};
if (p.actionsLeft == null) p.actionsLeft = p.used ? 0 : 1;
if (p.actionsLeft <= 0) return { ok: false, reason: 'No campsite actions left'};
var result = { ok: true, action: action};
if (action === 'rest') {
var bonus = 0, restParts = [];
arr(r.relics).forEach(function (id) { var d = relicDefOf(id);
if (d && d.trigger === 'restHeal' && d.params) { var w = d.params.heal || d.params.amount || 0; bonus += w; if (w > 0) restParts.push({ id: id, weight: w }); }});
var baseAmount = Math.round(r.maxHp * 0.3 * scaling().rest);
var amount = baseAmount + bonus;
result.healed = healPlayer(amount, 'Rested at camp'); r.stats.rests++;
/* restHeal bonus is already included in amount; do not trigger again.
   M-333: count one trigger per restHeal relic and record only the marginal
   extra HP actually healed beyond what the base rest would have healed. */
restParts.forEach(function (part) { countRelicTrigger(part.id); });
allocateRelicGain(restParts, Math.max(0, result.healed - Math.min(baseAmount, result.healed)), 'heal');
} else if (action === 'smith') {
var res = upgradeCard(cardUid); if (!res.ok) return res;
} else if (action === 'meditate') {
r.nextBattleBuff = { block: 12, strength: 1, draw: 1};
result.text = 'Next battle: +12 Block, +1 Strength, draw 1 extra card';
} else if (action === 'purify') {
var curse = r.deck.filter(function (c) { var d = cardDefOf(c.id); return d && d.type === 'curse';})[0];
if (!curse) return { ok: false, reason: 'No Curse cards in your deck'};
removeCard(curse.uid); result.text = 'Cleansed a Curse card';
} else if (action === 'study') {
// Optional attribute argument: study a specific element's charts (M-454).
var studyId = null;
if (cardUid && ATTRS.indexOf(cardUid) >= 0) {
  var attrPool = rewardPool().filter(function (k) { return k.attr === cardUid; });
  if (!attrPool.length) return { ok: false, reason: 'No ' + cardUid + ' card is available to study' };
  var attrPick = pick(attrPool); studyId = attrPick && attrPick.id;
}
if (!studyId) studyId = rollRewardCards(1, 2)[0];
if (studyId) { addCardToDeck(studyId); result.card = studyId;
  result.text = 'Studied the star-charts: gained ' + ((cardDefOf(studyId) || {}).name || studyId); }
} else if (action === 'brew') {
var pid = randomPotionId();
if (!pid ||!gainPotion(pid)) return { ok: false, reason: 'Potion slots full'};
result.potion = pid;
} else if (action === 'scout') {
r.map.nodes.forEach(function (n) { n.revealed = true;});
result.text = 'Entire map revealed';
} else return { ok: false, reason: 'Unknown campsite action'};
p.actionsLeft--; p.used = p.actionsLeft <= 0; chronicle('Campsite: ' + action);
checkAchievements(); saveRun();
return result;
}
/* legacy names named in the brief */
function restHeal() { return campAction('rest');}
function smithUpgrade(cardUid) { return campAction('smith', cardUid);}
function meditate() { return campAction('meditate');}

function pickEvent(hidden) {
var r = S.run;
var pool = arr(D().events).filter(function (e) {
if (r.eventsSeen.indexOf(e.id) >= 0) return false; // never repeat in one run
var ch = e.chapter;
return ch == null || ch === 0 || ch === r.chapter + 1; // chapter events only in their chapter, neutral anywhere
});
if (!pool.length) pool = arr(D().events).filter(function (e) { return r.eventsSeen.indexOf(e.id) < 0;});
if (!pool.length) pool = arr(D().events);
var ev = pick(pool);
return ev? { defId: ev.id, hidden:!!hidden, resolved: false, result: null}: null;
}
function applyRunFx(f, why) {
var r = S.run, out = [];
if (!f ||!f.k) return out;
switch (f.k) {
case 'heal': out.push('Restored ' + healPlayer(f.n || 0, why) + ' HP'); break;
case 'gold': { var gg = gainGold(f.n || 0); out.push('Gold ' + (gg >= 0? '+': '') + gg); break; }
case 'goldRisk': {
var win = rnd() < (f.chance!= null? f.chance: 0.5);
if (win) { gainGold(f.win || f.n || 80); out.push('Fortune smiles: +' + (f.win || f.n || 80) + ' gold');}
else { var lost = Math.min(r.gold, f.lose || 40); r.gold -= lost; out.push('Fortune frowns: -' + lost + ' gold');}
break;
}
case 'cardReward': { var id = f.id || rollRewardCards(1, f.bonus || 1)[0]; if (id) { addCardToDeck(id); out.push('Gained card: ' + ((cardDefOf(id) || {}).name || id));} break;}
case 'relic': { var rid = f.id || randomRelicId(!!f.boss); if (rid && gainRelic(rid)) out.push('Gained relic: ' + ((relicDefOf(rid) || {}).name || rid)); else { gainGold(50); out.push('Relic converted into gold');} break;}
case 'potion': { var pn = Math.max(1, f.n || 1), pg = 0; for (var pi = 0; pi < pn; pi++) { var pid = f.id || randomPotionId(); if (pid && gainPotion(pid)) pg++; } out.push(pg ? ('Gained ' + pg + (pg > 1 ? ' potions' : ' potion')) : 'Potion slots full'); break;}
case 'curse': { var cid = f.id || curseCardId(); if (cid) { addCardToDeck(cid); triggerRelics('curseGained', {}); out.push('Cursed: added to your deck');} break;}
case 'upgrade': {
var cands = r.deck.filter(function (c) { var d = cardDefOf(c.id); return !c.up && d && d.type !== 'curse' && d.type !== 'status';});
var c = f.uid? r.deck.filter(function (x) { return x.uid === f.uid;})[0]: pick(cands);
if (c && upgradeCard(c.uid).ok) out.push('Upgraded ' + ((cardDefOf(c.id) || {}).name || c.id));
break;
}
case 'remove': {
// Purification removes a Curse first, then Status/Corrupted, then a starter.
var target = f.uid? r.deck.filter(function (x) { return x.uid === f.uid;})[0]
: r.deck.filter(function (c) { var d = cardDefOf(c.id); return d && d.type === 'curse';})[0]
|| r.deck.filter(function (c) { var d = cardDefOf(c.id); return d && (d.type === 'status' || d.rarity === 'corrupted');})[0]
|| pick(r.deck.filter(function (c) { var d = cardDefOf(c.id); return d && d.rarity === 'starter';})) || pick(r.deck);
if (target && removeCard(target.uid).ok) out.push('Removed ' + ((cardDefOf(target.id) || {}).name || target.id));
break;
}
case 'maxHp': r.maxHp += f.n || 0; if ((f.n || 0) > 0) r.hp += f.n; r.hp = Math.min(r.hp, r.maxHp); out.push('Max HP ' + ((f.n || 0) >= 0? '+': '') + (f.n || 0)); break;
case 'damage': r.hp -= f.n || 0; out.push('Lost ' + (f.n || 0) + ' HP'); if (r.hp <= 0) { r.hp = 0; finishRun(false);} break;
case 'blessing': r.nextBattleBuff = { block: f.block || 0, strength: f.strength || 0, energy: f.energy || 0, draw: f.draw || 0}; out.push('Gained a Stellar Blessing (takes effect next battle)'); break;
case 'constellation': r.pendingConstellation = arr(f.attrs).slice(0, 2); out.push('Astral Track preset for next battle'); break;
case 'reveal': if (r.map) r.map.nodes.forEach(function (nd) { nd.revealed = true; }); out.push('Hidden routes revealed on the star chart'); break;
case 'potionSlot': r.potionSlots = (r.potionSlots || 3) + 1; out.push('Potion slots +1'); break;
default: out.push('A mysterious power surges');
}
return out;
}
function eventChoiceRisk(idx) {
  var ev = S.event && byId(D().events, S.event.defId);
  if (!ev || !S.run) return null;
  var ch = arr(ev.choices)[idx];
  if (!ch) return null;
  var hpLoss = 0, goldCost = ch.costGold || 0;
  arr(ch.fx).forEach(function (f) { if (f.k === 'damage') hpLoss += f.n || 0; });
  var req = ch.req || {}, unmet = [];
  if (req.cls && S.run.charId !== req.cls) unmet.push('Requires class ' + req.cls);
  if (req.gold && S.run.gold < req.gold) unmet.push('Requires ' + req.gold + ' gold');
  if (req.relics && S.run.relics.length < req.relics) unmet.push('Requires ' + req.relics + ' relics');
  if (req.hp && S.run.hp < req.hp) unmet.push('Requires ' + req.hp + ' HP');
  if (goldCost && S.run.gold < goldCost) unmet.push('Requires ' + goldCost + ' gold');
  return { index: idx, label: ch.label, hpLoss: hpLoss, goldCost: goldCost,
    lethal: hpLoss >= S.run.hp, hpAfter: S.run.hp - hpLoss,
    available: !unmet.length && !S.event.resolved, unmet: unmet,
    risk: ch.risk || null, reward: ch.reward || null };
}
function chooseEvent(idx) {
var ev = S.event, r = S.run;
if (!ev || ev.resolved) return { ok: false, reason: 'Event has ended'};
var def = byId(D().events, ev.defId);
var choice = def && arr(def.choices)[idx];
if (!choice) return { ok: false, reason: 'Option does not exist'};
if (choice.costGold && r.gold < choice.costGold) return { ok: false, reason: 'Not enough gold'};
// M-435: class / conditional options are enforced, never just labelled.
if (choice.req) {
  var q = choice.req;
  if (q.cls && r.charId !== q.cls) return { ok: false, reason: 'Requires a different class' };
  if (q.gold && r.gold < q.gold) return { ok: false, reason: 'Requires ' + q.gold + ' Gold' };
  if (q.relics && arr(r.relics).length < q.relics) return { ok: false, reason: 'Requires ' + q.relics + ' Relics' };
  if (q.hp && r.hp < q.hp) return { ok: false, reason: 'Requires ' + q.hp + ' HP' };
}
if (choice.costGold) spendGold(choice.costGold);
var texts = [];
arr(choice.fx).forEach(function (f) { if (!r.finished) texts = texts.concat(applyRunFx(f, def.cn || def.name)); });
ev.resolved = true;
ev.result = texts.join('; ') || choice.result || 'The stars remain silent.';
r.eventsSeen.push(def.id); r.stats.events++;
metaSet('eventsDone', def.id);
chronicle('Event: ' + ev.result);
sfx('event'); checkAchievements(); saveRun();
return { ok: true, result: ev.result};
}
function declineTreasure() {
  var p = S.pending;
  if (!S.run || !p || p.kind !== 'treasure') return { ok: false, reason: 'No treasure chest' };
  if (p.opened) return { ok: false, reason: 'Chest already opened' };
  if (p.declined) return { ok: false, reason: 'Chest already declined' };
  p.declined = true; p.used = true;
  p.result = { declined: true, text: 'You leave the chest sealed and move on.' };
  chronicle('Declined a ' + (p.tier || 'normal') + ' chest.');
  saveRun();
  return { ok: true, declined: true, text: p.result.text };
}
function openTreasure() {
var p = S.pending, r = S.run;
if (!p || p.kind!== 'treasure') return { ok: false, reason: 'No treasure chest'};
if (p.opened) return { ok: false, reason: 'Chest already opened'};
if (p.declined) return { ok: false, reason: 'Chest declined'};
p.opened = true;
var tier = p.tier || 'normal';
var gold = tier === 'legend'? ri(90, 140): tier === 'fine'? ri(50, 85): ri(25, 50);
gainGold(gold, 'Treasure Chest');
var rid = randomRelicId(tier === 'legend');
var gotRelic = rid? gainRelic(rid): false;
var pid = rnd() < 0.6? randomPotionId(): null;
var gotPotion = pid? gainPotion(pid): false;
var cardId = tier === 'legend' ? rollRewardCards(1, 4)[0] : null;
if (cardId) addCardToDeck(cardId);
p.result = { gold: gold, relic: gotRelic? rid: null, potion: gotPotion? pid: null, card: cardId, tier: tier};
sfx('treasure'); checkAchievements(); saveRun();
return { ok: true, result: p.result};
}
function observatoryOptions() {
  var attrs = ['solar', 'lunar', 'void', 'nature', 'astral'], combos = [];
  attrs.forEach(function (a) { attrs.forEach(function (b) {
    var res = resonanceFor([a, b, 'astral']) || resonanceFor([a, b, a]);
    combos.push({ attrs: [a, b], resonanceHint: res ? res.id : null });
  }); });
  return { attrs: attrs, combos: combos,
    hint: 'Choose the first two star slots; the third card you play completes the Resonance.' };
}
function specialAction(action, arg) {
var p = S.pending, r = S.run;
if (!p) return { ok: false, reason: 'Not in a special room'};
if (p.used) return { ok: false, reason: 'Already used'};
var out = { ok: true, action: action};
if (p.kind === 'forge') {
if (action === 'upgrade') { var res = upgradeCard(arg); if (!res.ok) return res;}
else if (action === 'transform') {
var inst = r.deck.filter(function (c) { return c.uid === arg;})[0];
if (!inst) return { ok: false, reason: 'Card is not in your deck'};
var rep = pick(rewardPool().filter(function (k) { return k.id !== inst.id; }));
if (!rep) return { ok: false, reason: 'No card available to transform'};
inst.id = rep.id; inst.up = false; out.card = rep.id;
} else if (action === 'copy') {
var src = r.deck.filter(function (c) { return c.uid === arg;})[0];
if (!src) return { ok: false, reason: 'Card is not in your deck'};
addCardToDeck(src.id, src.up); out.card = src.id;
} else return { ok: false, reason: 'Unknown smith action'};
} else if (p.kind === 'shrine') {
if (action === 'purify') {
var curse = r.deck.filter(function (c) { var d = cardDefOf(c.id); return d && d.type === 'curse';})[0];
if (!curse) return { ok: false, reason: 'No Curse cards in your deck'};
removeCard(curse.uid); out.text = 'Curse cleansed';
} else if (action === 'bless') { out.text = applyRunFx({ k: 'blessing', block: 14, strength: 1}, 'Temple').join('; ');}
else if (action === 'risk') {
var riskParts = applyRunFx({ k: 'damage', n: 8}, 'Temple');
if (r.hp > 0 && !r.finished) // a lethal offering grants nothing (M-437/M-462)
  riskParts = riskParts.concat(applyRunFx({ k: 'relic', boss: true}, 'Temple'));
out.text = riskParts.join('; ');
} else return { ok: false, reason: 'Unknown temple action'};
} else if (p.kind === 'observatory') {
if (action === 'constellation') {
var wanted = Array.isArray(arg) ? arg.slice(0, 2)
  : (typeof arg === 'string' && arg.indexOf(',') >= 0
    ? arg.split(',').map(function (x) { return x.trim(); }).slice(0, 2) : [arg, arg]);
var slots = wanted.filter(function (a) { return ATTRS.indexOf(a) >= 0; });
if (slots.length < 2) { var fb = ATTRS.indexOf(arg) >= 0 ? arg : 'astral'; slots = [fb, fb]; }
r.pendingConstellation = slots;
out.text = 'Preset ' + slots[0] + ' and ' + slots[1] + ' star slots for next battle';
} else if (action === 'reveal') {
r.map.nodes.forEach(function (n) { n.revealed = true;});
out.text = 'Entire star chart revealed';
} else if (action === 'card') {
var astral = rewardPool().filter(function (k) { return k.attr === 'astral';});
var chosen = pick(astral) || pick(rewardPool());
if (chosen) { addCardToDeck(chosen.id); out.card = chosen.id;}
} else return { ok: false, reason: 'Unknown observatory action'};
} else return { ok: false, reason: 'No special action in this room'};
p.used = true; chronicle('Special room: ' + action);
checkAchievements(); saveRun();
return out;
}

/* ---------------- finish / achievements / analysis ---------------- */
function finishRun(win) {
var r = S.run; if (!r || r.finished) return null;
r.finished = true;
r.elapsed = (r.elapsedBase || 0) + Math.floor((Date.now() - (r.startedAt || Date.now())) / 1000);
var score = r.floor * 100 + r.stats.wins * 150 + r.stats.elites * 300 + r.stats.bosses * 800 +
r.stats.resonances * 25 + r.deck.length * 10 + (win? 3000 + r.hp * 10: 0) + (r.ascension || 0) * 200;
var entry = { date: new Date().toISOString(), win:!!win, charId: r.charId, chapter: r.chapter + 1,
floor: r.floor, score: score, seed: r.seed, mode: r.mode, ascension: r.ascension || 0,
difficulty: r.difficulty, deckSize: r.deck.length, relics: r.relics.length,
resonances: r.stats.resonances, elapsed: r.elapsed};
S.meta.history.unshift(entry);
S.meta.history = S.meta.history.slice(0, 60);
if (r.mode === 'daily') {
S.meta.stats.dailyBest = Math.max(S.meta.stats.dailyBest || 0, score);
if (!S.meta.stats.dailyBestByDate || typeof S.meta.stats.dailyBestByDate !== 'object')
  S.meta.stats.dailyBestByDate = {};
S.meta.stats.dailyBestByDate[r.seed] =
  Math.max(S.meta.stats.dailyBestByDate[r.seed] || 0, score);
}
if (r.mode !== 'custom') { // custom scores are tracked separately (M-540)
  metaStat(win? 'wins': 'losses');
  if (win) {
    S.meta.stats.winsByChar = S.meta.stats.winsByChar || {};
    S.meta.stats.winsByChar[charCls()] = (S.meta.stats.winsByChar[charCls()] || 0) + 1;
    S.meta.stats.maxAscensionWin = Math.max(S.meta.stats.maxAscensionWin || 0, r.ascension || 0);
    S.meta.unlocks.ascension = Math.max(S.meta.unlocks.ascension || 0, Math.min(10, (r.ascension || 0) + 1));
    if (r.deck.length <= 12) metaStat('smallDeckWins');
    if (r.deck.length >= 35) metaStat('bigDeckWins');
    if (!r.stats.shopSpent) metaStat('frugalWins');
  }
}
S.screen = win? 'victory': 'gameover';
S.pending = { kind: 'settlement', win:!!win, score: score, entry: entry};
clearRun(); saveMeta(); checkAchievements(); saveMeta();
sfx(win? 'victory': 'defeat');
return entry;
}
function achievementProgress(def) {
var st = S.meta.stats, r = S.run;
var cond = def.cond || {};
var key = (typeof cond === 'string' ? cond : cond.key) || normId(def.id);
var pool = {
battles_won: st.battlesWon || 0, first_blood: st.battlesWon || 0,
resonances: st.resonances || 0, the_first_star: st.resonances || 0,
eclipse: (st.resonanceTypes && st.resonanceTypes.eclipse)? 1: 0,
flawless: st.flawlessWins || 0, unbroken: st.flawlessWins || 0,
survivor: st.oneHpWins || 0,
cards_collected: Object.keys(st.cardsCollected || {}).length, collector: Object.keys(st.cardsCollected || {}).length,
relics_run: r? Math.max(0, r.relics.length - 1): 0, relic_hunter: r? Math.max(0, r.relics.length - 1): 0,
gold_spent: st.goldSpent || 0, merchants_friend: st.goldSpent || 0,
curses_removed: st.cursesRemoved || 0, purified: st.cursesRemoved || 0,
upgrades_run: r? r.stats.upgrades: 0, master_smith: r? r.stats.upgrades: 0,
elites: st.elitesKilled || 0, elite_slayer: st.elitesKilled || 0,
max_resonances_turn: st.maxResonancesTurn || 0, starstorm: st.maxResonancesTurn || 0,
wins: st.wins || 0, max_hit: st.maxHit || 0, overkill: st.maxHit || 0,
max_block_turn: st.maxBlockTurn || 0, unbreakable: st.maxBlockTurn || 0,
max_corrosion: st.maxCorrosionSeen || 0, corrupted_world: st.maxCorrosionSeen || 0,
max_burn: st.maxBurnSeen || 0, inferno: st.maxBurnSeen || 0,
max_summons: st.maxSummons || 0, living_forest: st.maxSummons || 0,
max_cards_turn: st.maxCardsTurn || 0, echo_chamber: st.maxCardsTurn || 0,
room_types: Object.keys(st.roomTypes || {}).length, explorer: Object.keys(st.roomTypes || {}).length,
events_done: Object.keys(st.eventsDone || {}).length, curious_mind: Object.keys(st.eventsDone || {}).length,
potions_used: st.potionsUsed || 0, potion_master: st.potionsUsed || 0,
bosses_killed_set: Object.keys(st.bossesKilledSet || {}).length, boss_hunter: Object.keys(st.bossesKilledSet || {}).length,
enemies_seen: Object.keys(st.enemiesSeen || {}).length, completionist: Object.keys(st.enemiesSeen || {}).length,
relics_found: Object.keys(st.relicsFound || {}).length, relic_scholar: Object.keys(st.relicsFound || {}).length,
max_ascension_win: st.maxAscensionWin || 0, ascendant: st.maxAscensionWin || 0, beyond_heaven: st.maxAscensionWin || 0,
small_deck_wins: st.smallDeckWins || 0, big_deck_wins: st.bigDeckWins || 0, frugal_wins: st.frugalWins || 0,
/* data.js cond string keys (40 achievements) */
battlesWon: st.battlesWon || 0, flawlessBattles: st.flawlessWins || 0, oneHpWins: st.oneHpWins || 0,
distinctCards: Object.keys(st.cardsCollected || {}).length,
relicsInRun: r? Math.max(0, r.relics.length - 1): 0, goldSpent: st.goldSpent || 0,
cursesRemoved: st.cursesRemoved || 0, upgradesInRun: r? r.stats.upgrades: 0,
elitesKilled: st.elitesKilled || 0, resonancesInTurn: st.maxResonancesTurn || 0,
deckSize: r? r.deck.length: 0, maxSingleDamage: st.maxHit || 0,
maxBlockTurn: st.maxBlockTurn || 0, maxCorrosionSeen: st.maxCorrosionSeen || 0,
maxBurnSeen: st.maxBurnSeen || 0, summonsAlive: st.maxSummons || 0,
cardsInTurn: st.maxCardsTurn || 0, roomTypesVisited: Object.keys(st.roomTypes || {}).length,
distinctEvents: Object.keys(st.eventsDone || {}).length, potionsUsed: st.potionsUsed || 0,
distinctBossesKilled: Object.keys(st.bossesKilledSet || {}).length,
distinctEnemiesSeen: arr(D().enemies).filter(function (e) { return st.enemiesSeen && st.enemiesSeen[e.id]; }).length,
distinctRelicsFound: Object.keys(st.relicsFound || {}).length,
smallDeckWins: st.smallDeckWins || 0, frugalWins: st.frugalWins || 0,
ascensionWin: st.maxAscensionWin || 0,
eclipseResonances: (st.resonanceTypes && st.resonanceTypes.eclipse)? 1: 0
};
var winsByChar = st.winsByChar || {};
pool.dawn_wins = winsByChar.dawn || 0; pool.dawnbreaker = winsByChar.dawn || 0;
pool.lunar_wins = winsByChar.lunar || 0; pool.moonlit_victory = winsByChar.lunar || 0;
pool.void_wins = winsByChar.void || 0; pool.lord_of_the_abyss = winsByChar.void || 0;
pool.verdant_wins = winsByChar.verdant || 0; pool.eternal_bloom = winsByChar.verdant || 0;
pool.all_char_wins = ['dawn', 'lunar', 'void', 'verdant'].filter(function (c) { return winsByChar[c];}).length;
pool.astral_requiem = pool.all_char_wins;
['solar', 'lunar', 'void', 'nature', 'astral'].forEach(function (a) {
var runCount = r && r.stats.resonanceTypes? Object.keys(r.stats.resonanceTypes)
.filter(function (id) { var res = RESONANCES.filter(function (x) { return x.id === id;})[0]; return res && res.combo && res.combo[0] === a;})
.reduce(function (s, id) { return s + r.stats.resonanceTypes[id];}, 0): 0;
pool[a + '_resonances'] = Math.max(runCount, (st.resonanceAttrCounts || {})[a] || 0);
});
pool.solar_master = pool.solar_resonances; pool.lunar_master = pool.lunar_resonances;
pool.void_master = pool.void_resonances; pool.nature_master = pool.nature_resonances;
pool.astral_master = pool.astral_resonances;
pool.solarResonances = pool.solar_resonances; pool.lunarResonances = pool.lunar_resonances;
pool.voidResonances = pool.void_resonances; pool.natureResonances = pool.nature_resonances;
pool.astralResonances = pool.astral_resonances;
pool.winsDawn = pool.dawn_wins; pool.winsLunar = pool.lunar_wins;
pool.winsVoid = pool.void_wins; pool.winsVerdant = pool.verdant_wins;
pool.distinctCharWins = pool.all_char_wins;
var target = (typeof cond === 'object' && cond.target) || def.target || def.n || 1;
var value = pool[key]!= null? pool[key]: (st[key] || 0);
return { value: value, target: target, done: value >= target};
}
function checkAchievements() {
var newly = [];
arr(D().achievements).forEach(function (def) {
if (S.meta.achievements[def.id]) return;
var p = achievementProgress(def);
if (p.done) {
S.meta.achievements[def.id] = new Date().toISOString();
newly.push(def.id);
fxq('achievement', 'player', 1, 'Achievement: ' + (def.cn || def.name || def.id), '#ffd166');
sfx('achievement');
}
});
if (newly.length) saveMeta();
return newly;
}
function buildStats() {
var r = S.run;
var out = { total: 0, types: {}, attrs: {}, rarities: {}, avgCost: 0, upgraded: 0, tags: [], defense: 0, curses: 0 };
if (!r) return out;
var costSum = 0;
r.deck.forEach(function (inst) {
var def = cardDefOf(inst.id); if (!def) return;
out.total++;
out.types[def.type] = (out.types[def.type] || 0) + 1;
out.attrs[def.attr || 'none'] = (out.attrs[def.attr || 'none'] || 0) + 1;
out.rarities[def.rarity] = (out.rarities[def.rarity] || 0) + 1;
var effCost = inst.up && def.up && def.up.cost != null ? def.up.cost : def.cost;
costSum += Math.max(0, effCost || 0);
if (arr(inst.up && def.up && def.up.fx ? def.up.fx : def.fx).some(function (f) { return f.k === 'block' || f.k === 'blockPerResource'; })) out.defense++;
if (def.type === 'curse') out.curses++;
if (inst.up) out.upgraded++;
});
out.avgCost = out.total? Math.round((costSum / out.total) * 100) / 100: 0;
var tagRules = [
['Shield Bash', (out.types.skill || 0) >= 6], ['Solar Resonance', (out.attrs.solar || 0) >= 5],
['Lunar Resonance', (out.attrs.lunar || 0) >= 5], ['Void Corrosion', (out.attrs.void || 0) >= 5],
['Natural Growth', (out.attrs.nature || 0) >= 5], ['Starspirit Harmony', (out.attrs.astral || 0) >= 4],
['Power', (out.types.power || 0) + (out.types.ritual || 0) >= 3], ['Ritual', (out.types.ritual || 0) >= 1], ['Summoner', (out.types.summon || 0) >= 1],
['Low-Cost Chain', out.avgCost > 0 && out.avgCost <= 0.9], ['Heavy Burst', out.avgCost >= 1.6],
['Lean Deck', out.total > 0 && out.total <= 14], ['Universal Astral Track', (out.attrs.wild || 0) >= 1]
];
out.tags = tagRules.filter(function (t) { return t[1];}).map(function (t) { return t[0];});
if (!out.tags.length) out.tags.push('Balanced Build');
return out;
}
function tacticalHints() {
var b = S.battle, r = S.run, hints = [];
if (!b || b.over) return hints;
var sum = intentSummary();
if (sum.afterBlock > 0) hints.push('Not enough Block: expected to still take ' + sum.afterBlock + ' damage');
else if (sum.total > 0) hints.push('Current Block can fully absorb this turn\'s attacks');
aliveEnemies().forEach(function (e) {
if (e.intent && (e.intent.hits || 1) > 1) hints.push(holderName(e) + ' is preparing a multi-attack ' + e.intent.dmg + '×' + e.intent.hits);
if (e.charge > 0) hints.push(holderName(e) + ' is charging; next turn heavy strike ' + e.charge);
if ((e.statuses.vulnerable || 0) > 0) hints.push(holderName(e) + ' is Vulnerable; attacks against it gain +50%');
if ((e.statuses.corrosion || 0) > 0) hints.push(holderName(e) + ' is Corroded; at turn start, pierces Block for ' + e.statuses.corrosion);
});
if (b.constellation.length === 2) {
var seen = {};
b.hand.forEach(function (inst) {
var def = cardDef(inst);
if (def && ATTRS.indexOf(def.attr) >= 0 &&!seen[def.attr]) {
seen[def.attr] = true;
var res = previewResonance(def.attr);
if (res) hints.push('Playing a ' + def.attr + ' card triggers ' + res.name + ': ' + res.text);
}
});
}
var lowest = aliveEnemies().sort(function (x, y) { return x.hp - y.hp;})[0];
var bestDmg = 0;
b.hand.forEach(function (inst) {
if (!canPlay(inst).ok) return;
var cdef = cardDef(inst);
cardFx(inst).forEach(function (f) {
  if (f.k !== 'dmg') return;
  var v = f.n + (b.statuses.strength || 0) + (b.statuses.focus || 0);
  if ((b.statuses.weak || 0) > 0) v = Math.floor(v * 0.75);
  if (lowest && (lowest.statuses.vulnerable || 0) > 0) v = Math.floor(v * 1.5);
  if (lowest && lowest.resistAttr && cdef && cdef.attr === lowest.resistAttr) v = Math.floor(v * 0.5);
  bestDmg = Math.max(bestDmg, Math.max(0, v) * (f.hits || 1) + (lowest ? (lowest.statuses.mark || 0) : 0));
});
});
if (lowest && bestDmg >= lowest.hp + lowest.block) hints.push('You can defeat this turn: ' + holderName(lowest));
if (r.hp <= r.maxHp * 0.3) hints.push('HP critical; prioritize Block and healing');
if (b.energy > 0 && b.hand.some(function (inst) { return canPlay(inst).ok;})) hints.push('You still have Energy and playable cards');
return hints.slice(0, 6);
}

/* ---------------- screenshot setup + headless simulation ---------------- */
function shotSetup(kind, seed, opts) {
suppressSave = true;
try {
opts = opts || {};
var chars = arr(D().chars);
var dawn = chars.filter(function (c) { return String(c.id).indexOf('dawn') >= 0;})[0] || chars[0];
newRun({ charId: dawn && dawn.id, seed: 20261212, difficulty: 'normal', ascension: 0});
var r = S.run;
// a believable mid-run collection, all through real gain functions
['solar_trinity_card'].forEach(function () {});
rollRewardCards(4, 3).forEach(function (id) { addCardToDeck(id);});
var wantRelics = Math.max(0, Math.min(24, (opts.relics | 0) || 4));
for (var i = 0; i < wantRelics; i++) { var rid = randomRelicId(false); if (rid) gainRelic(rid);}
for (var j = 0; j < 3; j++) { var pid = randomPotionId(); if (pid) gainPotion(pid);}
r.gold = 186; r.floor = 5;
if (opts.growth) { /* screenshot-only: reach growth stage via its real conditions */
  var gs = Math.max(1, Math.min(4, opts.growth | 0));
  if (gs >= 3) r.stats.bosses = Math.max(r.stats.bosses || 0, 1);
  if (gs >= 4) r.chapter = 3;
  updateGrowth(false);
}
if (kind === 'title') { S.screen = 'title'; return S;}
if (kind === 'char') { S.screen = 'char'; return S;}
if (kind === 'map') {
r.map.nodes.forEach(function (n) { if (n.row < 2) { n.visited = n.row === 0;}});
var cur = r.map.nodes.filter(function (n) { return n.row === 1;})[0];
if (cur) { cur.visited = true; r.map.current = cur.id;}
refreshAvailable(); S.screen = 'map'; return S;
}
if (kind === 'shop') { S.shop = genShop('shop'); S.screen = 'shop'; return S;}
if (kind === 'event') { S.event = pickEvent(false); S.screen = 'event'; return S;}
if (kind === 'reward') { S.reward = genReward('elite'); S.screen = 'reward'; return S;}
if (kind === 'codex' || kind === 'cards') { S.screen = 'cards'; return S;}
if (kind === 'achievements' || kind === 'ach') {
S.meta.achievements = S.meta.achievements || {};
arr(D().achievements).slice(0, 14).forEach(function (a, i) {
if (i % 2 === 0) S.meta.achievements[a.id] = '2026-12-12T00:00:00.000Z';});
S.screen = 'ach'; return S;
}
if (kind === 'boss') {
r.chapter = 3; r.map = genMap(3); r.finalBossStage = true; // screenshot: final boss
startBattle('boss', {});
enrichBattleForShot();
return S;
}
// default: battle — reference lineup (shot only): Dawn Sentinel (hero,
// set above) vs Sunshark Beast + Crownless God. Data has no sunshark id;
// sunshard_beast is the sun beast (art body 'beast'), crownless_god as-is.
startBattle('battle', { enemyIds: ['sunshard_beast', 'crownless_god'] });
/* Screenshot-only lineup flag: ui.js scopes the reference station
   alignment (beast/god fig scale, Crownless spire + name banner,
   intent offsets) to this flag, so real random battles render
   exactly as before. */
if (S.battle) S.battle.shotLineup = true;
enrichBattleForShot();
// Pin HP/intent to the reference after enrich (it re-rolls intents):
// beast 36 HP with its real Shard Charge intent (11), god 96 HP with
// its real Divine Heavy Fist intent (15).
var shotBeast = S.battle.enemies[0], shotGod = S.battle.enemies[1];
if (shotBeast) {
shotBeast.name = 'Sunshark Beast';
shotBeast.hp = shotBeast.maxHp = 36;
shotBeast.intent = clone(arr(enemyDefOf(shotBeast.defId).moves)
  .filter(function (m) { return m.id === 'charge'; })[0] ||
  { id: 'charge', name: 'Shard Charge', intent: 'attack', dmg: 11 });
shotBeast.intent.dmg = 11;
}
if (shotGod) {
shotGod.name = 'Crownless God';
shotGod.hp = shotGod.maxHp = 96;
shotGod.intent = clone(arr(enemyDefOf(shotGod.defId).moves)
  .filter(function (m) { return m.id === 'godfist'; })[0] ||
  { id: 'godfist', name: 'Divine Heavy Fist', intent: 'attack', dmg: 15 });
shotGod.intent.dmg = 15;
}
if (kind === 'resonance') { /* screenshot-only: freeze one resonance FX frame */
  var rb = S.battle, eclipse = resonanceFor(['solar', 'lunar', 'void']);
  rb.constellation = [];
  rb.resonanceHistory.push({ id: eclipse.id, combo: ['solar', 'lunar', 'void'], turn: rb.turn });
  rb.fxHold = true;
  fxq('resonance', 'player', 1, eclipse.cn, '#ffd166',
    { id: eclipse.id, name: eclipse.name, cn: eclipse.cn, text: eclipse.text,
      combo: ['solar', 'lunar', 'void'], rare: true });
}
return S;
} finally { suppressSave = false;}
}
function enrichBattleForShot() {
var b = S.battle; if (!b) return;
b.constellation = ['solar', 'lunar'];
b.block = 14; b.energy = 3;
applyStatus('player', 'strength', 2);
applyStatus('player', 'regen', 2);
gainResource(RESOURCE_OF[charCls()], 2);
aliveEnemies().forEach(function (e, i) {
if (i === 0) { applyStatus(e, 'vulnerable', 1); applyStatus(e, 'burn', 2);}
if (i === 1) { applyStatus(e, 'corrosion', 3); e.block = 8;}
e.intent = chooseIntent(e);
});
while (b.hand.length < 6) { if (!drawCards(1)) break;}
log('battle', 'Astral Track nearly full: play another Void card to trigger Eclipse');
}
function greedyBattle(maxTurns) {
var b = S.battle, guard = 0;
while (b && !b.over && b.turn <= (maxTurns || 40) && guard++ < 800) {
var acted = true;
while (acted && !b.over) {
acted = false;
var bestIdx = -1, bestScore = -1;
b.hand.forEach(function (inst, i) {
if (!canPlay(inst).ok) return;
var def = cardDef(inst);
var score = cardCost(inst) * 2 + (def.type === 'attack' ? 5 : (def.type === 'power' || def.type === 'ritual') ? 4 : 2);
cardFx(inst).forEach(function (f) { if (f.k === 'dmg') score += f.n * (f.hits || 1); if (f.k === 'block') score += f.n * 0.7; });
if (score > bestScore) { bestScore = score; bestIdx = i; }
});
if (bestIdx >= 0) {
var def2 = cardDef(b.hand[bestIdx]);
var target = aliveEnemies().sort(function (x, y) { return x.hp - y.hp; })[0];
var weakSummon = 0;
b.summons.forEach(function (sm, si) { if (sm.hp < b.summons[weakSummon].hp) weakSummon = si; });
var res = playCard(bestIdx, target && target.uid, def2.attr === 'wild' ? 'solar' : undefined,
{ replaceSummon: weakSummon, retrieveUid: b.discard.length? b.discard[b.discard.length - 1].uid: undefined,
  copyUid: (copyCandidates(b.hand[bestIdx] && b.hand[bestIdx].uid)[0] || {}).uid });
acted = res.ok;
}
}
if (!b.over) endTurn();
}
return b;
}
function simulate(seed, turns, charId) {
var saved = clone({ screen: S.screen, run: S.run, battle: S.battle, shop: S.shop, event: S.event, reward: S.reward, pending: S.pending});
var savedMeta = clone(S.meta);
suppressSave = true;
try {
var chars = arr(D().chars);
newRun({ charId: charId || (chars[0] && chars[0].id), seed: seed == null? 42: seed});
startBattle('battle', {});
var b = greedyBattle(turns || 30);
return { win: b? b.over === 'win': false, over: b? b.over: null, turns: b? b.turn: 0,
hp: S.run.hp, dealt: b? b.stats.dealt: 0, taken: b? b.stats.taken: 0,
resonances: b? b.stats.resonances: 0, played: b? b.stats.played: 0};
} finally {
suppressSave = false;
S.screen = saved.screen; S.run = saved.run; S.battle = saved.battle;
S.shop = saved.shop; S.event = saved.event; S.reward = saved.reward; S.pending = saved.pending;
S.meta = savedMeta;
}
}

/* Full-run greedy sanity simulation (round 6): walks the real map through
   battles/rewards/shops/camps/events/treasure/special rooms to the final
   boss or death. Report-only; makes no balance changes. State is restored. */
function simulateRun(seed, charId) {
var saved = clone({ screen: S.screen, run: S.run, battle: S.battle, shop: S.shop, event: S.event, reward: S.reward, pending: S.pending });
var savedMeta = clone(S.meta);
suppressSave = true;
try {
newRun({ charId: charId || arr(D().chars)[0].id, seed: seed == null ? 42 : seed });
var guard = 0, stuck = 0;
while (!S.run.finished && guard++ < 400) {
var r = S.run;
if (S.screen === 'battle' && S.battle && !S.battle.over) {
if (r.hp <= r.maxHp * 0.35 && r.potions.length) usePotion(0, (aliveEnemies()[0] || {}).uid);
greedyBattle(60);
if (S.battle && S.battle.over === 'lose') break;
continue;
}
if (S.screen === 'reward' && S.reward) {
claimRewardGold();
if (S.reward.relicChoices.length) takeRewardRelic(S.reward.relicChoices[0]);
if (S.reward.potion) claimRewardPotion();
var bestCard = null, bestVal = -1;
arr(S.reward.cards).forEach(function (id) {
var d = cardDefOf(id); if (!d) return;
var v = { common: 1, uncommon: 2, rare: 3, legendary: 4 }[d.rarity] || 1;
if (v > bestVal) { bestVal = v; bestCard = id; }
});
if (bestCard && r.deck.length < 30) takeRewardCard(bestCard);
var fr = finishReward();
if (fr && fr.victory) break;
continue;
}
if (S.screen === 'shop' && S.shop) {
var bought = true, shopGuard = 0;
while (bought && shopGuard++ < 6) {
bought = false;
for (var i = 0; i < S.shop.relics.length; i++) {
if (!S.shop.sold['relic:' + i] && r.gold >= S.shop.prices['relic:' + i]) { bought = buy('relic', i).ok; break; }
}
if (!bought) for (var j = 0; j < S.shop.cards.length; j++) {
var cd = cardDefOf(S.shop.cards[j]);
if (cd && (cd.rarity === 'rare' || cd.rarity === 'legendary') && !S.shop.sold['card:' + j] && r.gold >= S.shop.prices['card:' + j] + 40) { bought = buy('card', j).ok; break; }
}
}
leaveRoom(); continue;
}
if (S.screen === 'event' && S.event) {
var def = byId(D().events, S.event.defId);
var idx = 0, bestFx = -1e9;
arr(def && def.choices).forEach(function (c, ci) {
if (c.costGold && r.gold < c.costGold) return;
var v = 0;
arr(c.fx).forEach(function (f) {
if (f.k === 'heal') v += (f.n || 0) * 2;
if (f.k === 'gold') v += (f.n || 0) * 0.3;
if (f.k === 'relic') v += 60;
if (f.k === 'cardReward' || f.k === 'upgrade' || f.k === 'remove') v += 25;
if (f.k === 'damage') v -= (f.n || 0) * 3;
if (f.k === 'curse') v -= 40;
if (f.k === 'maxHp') v += (f.n || 0) * 2;
});
if (v > bestFx) { bestFx = v; idx = ci; }
});
chooseEvent(idx); leaveRoom(); continue;
}
if (S.pending && S.pending.kind === 'camp') {
if (r.hp <= r.maxHp * 0.65) campAction('rest');
else {
var up = r.deck.filter(function (c) { return !c.up; })[0];
if (!up || !campAction('smith', up.uid).ok) campAction('rest');
}
leaveRoom(); continue;
}
if (S.pending && S.pending.kind === 'treasure') { openTreasure(); leaveRoom(); continue; }
if (S.pending && (S.pending.kind === 'forge' || S.pending.kind === 'shrine' || S.pending.kind === 'observatory')) {
var act = S.pending.kind === 'forge' ? 'upgrade' : S.pending.kind === 'shrine' ? 'bless' : 'card';
var arg = S.pending.kind === 'forge' ? (r.deck.filter(function (c) { return !c.up; })[0] || {}).uid : undefined;
if (!specialAction(act, arg).ok) S.pending.used = true;
leaveRoom(); continue;
}
var avail = availableNodes();
if (!avail.length) { stuck++; break; }
var hpFrac = r.hp / r.maxHp;
var pref = hpFrac <= 0.45
? ['camp', 'treasure', 'shop', 'alchemy', 'event', 'shrine', 'observatory', 'forge', 'battle', 'hidden', 'elite', 'rift', 'boss']
: ['treasure', 'elite', 'shop', 'alchemy', 'event', 'forge', 'shrine', 'observatory', 'battle', 'camp', 'hidden', 'rift', 'boss'];
avail.sort(function (a, b) { return pref.indexOf(a.type) - pref.indexOf(b.type); });
if (!enterNode(avail[0].id).ok) { stuck++; break; }
}
var run = S.run;
return { win: !!(run.finished && S.screen === 'victory'), finished: !!run.finished,
chapter: run.chapter + 1, floor: run.floor, hp: run.hp, maxHp: run.maxHp,
deck: run.deck.length, relics: run.relics.length, gold: run.gold,
wins: run.stats.wins, elites: run.stats.elites, bosses: run.stats.bosses,
resonances: run.stats.resonances, stuck: stuck, guard: guard };
} finally {
suppressSave = false;
S.screen = saved.screen; S.run = saved.run; S.battle = saved.battle;
S.shop = saved.shop; S.event = saved.event; S.reward = saved.reward; S.pending = saved.pending;
S.meta = savedMeta;
}
}

/* ---------------- public API ---------------- */
/* Content validation (M-660/M-661/M-662): unique ids, legal enums, every fx /
   trigger / intent handled by the engine, obtainable reward pools, authored
   HP ranges (section 18), no blank player-facing text. Returns error list. */
function validateContent() {
  var errors = [], d = D();
  function err(m) { errors.push(m); }
  var counts = { cards: 60, relics: 28, potions: 10, enemies: 32, bosses: 8, events: 10, npcs: 12 };
  Object.keys(counts).forEach(function (k) {
    if (arr(d[k]).length !== counts[k]) err(k + ' count ' + arr(d[k]).length + ' != ' + counts[k]);
  });
  ['cards', 'relics', 'potions', 'enemies', 'bosses', 'events', 'npcs', 'achievements', 'resonances', 'summons']
  .forEach(function (k) {
    var seen = {};
    arr(d[k]).forEach(function (x) {
      if (!x.id) err(k + ' entry without id');
      else if (seen[x.id]) err('duplicate ' + k + ' id ' + x.id);
      seen[x.id] = 1;
      if (!x.name) err(k + ' ' + x.id + ' missing name');
    });
  });
  var cardFx = ['dmg','block','status','draw','energy','resource','loseHp','summon','retrieve',
    'power','spendResourceDmg','blockFromShield','blockPerResource','dmgIfLow','dmgPerCard',
    'dmgPerResource','lastDamage','cleanse','discard','exhaustRandom','search','nextCost',
    'addCard','retainHand','killHeal','shieldKeep','constellation','copy'];
  var runFx = ['gold','heal','damage','relic','cardReward','remove','constellation','potion',
    'maxHp','reveal','upgrade','curse','potionSlot','goldRisk','blessing'];
  var potionFx = ['heal','energy','block','draw','dmg','constellation','resource'];
  var triggers = ['firstAttack','battleStart','attackPlayed','resonance','firstBlock','turnStart',
    'exhaustCard','goldGain','shopDiscount','restHeal','lowHp'];
  var intents = ['attack','block','multi','buff','charge','debuff','heal','curse','summon'];
  var summonIds = {};
  arr(d.summons).forEach(function (sd) {
    summonIds[sd.id] = 1;
    if (!(sd.hp > 0) || !sd.desc) err('summon ' + sd.id + ' missing hp/desc');
  });
  function checkFx(list, allowed, where) {
    arr(list).forEach(function (f) {
      if (allowed.indexOf(f.k) < 0) err(where + ' unhandled fx ' + f.k);
      if (f.k === 'status' && !(d.statuses || {})[normId(f.s)]) err(where + ' unknown status ' + f.s);
      if (f.k === 'summon' && !summonIds[f.id]) err(where + ' unknown summon ' + f.id);
      if (f.k === 'resource' || f.k === 'spendResourceDmg') {
        if (['resolve','echo','entropy','seed'].indexOf(f.r) < 0) err(where + ' unknown resource ' + f.r);
      }
    });
  }
  arr(d.cards).forEach(function (c) {
    if (!c.text || !c.flavor) err('card ' + c.id + ' missing text/flavor');
    if (['attack','skill','power','ritual','summon','status','curse'].indexOf(c.type) < 0)
      err('card ' + c.id + ' bad type ' + c.type);
    if (['solar','lunar','void','nature','astral','wild','none'].indexOf(c.attr) < 0)
      err('card ' + c.id + ' bad attr ' + c.attr);
    checkFx(c.fx, cardFx, 'card ' + c.id);
    if (c.up) checkFx(c.up.fx, cardFx, 'card ' + c.id + '+');
    if (c.up && !c.upText) err('card ' + c.id + ' missing upText');
  });
  arr(d.relics).forEach(function (r) {
    if (!r.desc || !r.flavor) err('relic ' + r.id + ' missing desc/flavor');
    if (r.trigger && triggers.indexOf(r.trigger) < 0) err('relic ' + r.id + ' bad trigger ' + r.trigger);
  });
  arr(d.potions).forEach(function (po) {
    if (!po.desc) err('potion ' + po.id + ' missing desc');
    checkFx(po.fx, potionFx, 'potion ' + po.id);
  });
  arr(d.events).forEach(function (ev) {
    if (!ev.desc) err('event ' + ev.id + ' missing desc');
    arr(ev.choices).forEach(function (ch) { checkFx(ch.fx, runFx, 'event ' + ev.id); });
  });
  var hpRanges = { 1: { normal: [20, 42], elite: [65, 90], boss: [130, 160] },
    2: { normal: [35, 62], elite: [90, 125], boss: [180, 230] },
    3: { normal: [50, 90], elite: [120, 165], boss: [250, 320] },
    4: { normal: [70, 110], elite: [150, 190], boss: [330, 450] } };
  function checkEnemy(e, tier) {
    if (!e.mechanic || !e.flavor) err('enemy ' + e.id + ' missing mechanic/flavor');
    var range = hpRanges[e.chapter] && hpRanges[e.chapter][tier];
    if (range && (e.hp[0] < range[0] || e.hp[1] > range[1]))
      err('enemy ' + e.id + ' authored HP ' + e.hp + ' outside ' + range);
    var pools = [e.moves].concat(arr(e.phaseMoves));
    pools.forEach(function (pool) {
      arr(pool).forEach(function (m) {
        if (intents.indexOf(m.intent) < 0) err('enemy ' + e.id + ' bad intent ' + m.intent);
        if (m.status && !(d.statuses || {})[normId(m.status.s || m.status)])
          err('enemy ' + e.id + ' unknown move status');
        if (m.summon && !enemyDefOf(m.summon)) err('enemy ' + e.id + ' unknown summon ' + m.summon);
        if (m.addCard && !cardDefOf(m.addCard)) err('enemy ' + e.id + ' unknown addCard ' + m.addCard);
      });
    });
    if (arr(e.phaseAt).length && arr(e.phaseMoves).length < arr(e.phaseAt).length &&
        e.id !== 'eternity_final_requiem')
      err('enemy ' + e.id + ' phaseMoves shorter than phaseAt');
  }
  arr(d.enemies).forEach(function (e) { checkEnemy(e, e.tier); });
  arr(d.bosses).forEach(function (e) { checkEnemy(e, 'boss'); });
  var combos = {};
  arr(d.resonances).forEach(function (r) {
    var key = arr(r.combo).join(',');
    if (combos[key]) err('duplicate resonance combo ' + key);
    combos[key] = 1;
    if (!r.desc) err('resonance ' + r.id + ' missing desc');
  });
  if (arr(d.resonances).length !== 16) err('resonances != 16');
  arr(d.achievements).forEach(function (a) {
    var pr = achievementProgress(a);
    if (!pr || !(pr.target > 0)) err('achievement ' + a.id + ' has no progress target');
  });
  // Every obtainable card must be reachable from some class reward pool.
  var keepRun = S.run, reachable = {};
  arr(d.chars).forEach(function (c) {
    S.run = { charId: c.id };
    rewardPool().forEach(function (card) { reachable[card.id] = 1; });
  });
  S.run = keepRun;
  arr(d.cards).forEach(function (c) {
    if (c.rarity !== 'starter' && c.rarity !== 'corrupted' &&
        c.type !== 'curse' && c.type !== 'status' && !reachable[c.id])
      err('card ' + c.id + ' not in any reward pool');
  });
  return { ok: errors.length === 0, errors: errors };
}

AR.Engine = {
init: init, saveMeta: saveMeta, saveRun: saveRun, loadRun: loadRun, hasSave: hasSave, clearRun: clearRun,
exportSave: exportSave, importSave: importSave, saveInfo: saveInfo, storageStatus: storageStatus,
newRun: newRun, customRun: customRun, dailySeed: dailySeed, dailyInfo: dailyInfo,
genMap: genMap, availableNodes: availableNodes, enterNode: enterNode, leaveRoom: leaveRoom,
startBattle: startBattle, cardDef: cardDef, cardCost: cardCost, canPlay: canPlay,
playCard: playCard, endTurn: endTurn, usePotion: usePotion, discardPotion: discardPotion, drawCards: drawCards,
retainInfo: retainInfo, toggleRetainChoice: toggleRetainChoice, setRetainChoices: setRetainChoices,
resonanceFor: resonanceFor, previewResonance: previewResonance, possibleResonances: possibleResonances,
resonances: RESONANCES,
genReward: genReward, claimRewardGold: claimRewardGold, takeRewardCard: takeRewardCard,
takeRewardRelic: takeRewardRelic, claimRewardPotion: claimRewardPotion,
skipReward: skipReward, finishReward: finishReward,
addCardToDeck: addCardToDeck, removeCard: removeCard, upgradeCard: upgradeCard,
gainRelic: gainRelic, gainPotion: gainPotion, gainGold: gainGold,
genShop: genShop, buy: buy, shopService: shopService, shopDiscount: shopDiscount,
campAction: campAction, restHeal: restHeal, smithUpgrade: smithUpgrade, meditate: meditate,
chooseEvent: chooseEvent, eventChoiceRisk: eventChoiceRisk,
openTreasure: openTreasure, declineTreasure: declineTreasure, specialAction: specialAction,
campOptions: campOptions, observatoryOptions: observatoryOptions,
nextChapter: nextChapter, finishRun: finishRun, checkAchievements: checkAchievements,
achievementProgress: achievementProgress, buildStats: buildStats,
growthStage: function () { return updateGrowth(false); }, updateGrowth: updateGrowth,
tacticalHints: tacticalHints, intentSummary: intentSummary,
shotSetup: shotSetup, simulate: simulate, simulateRun: simulateRun,
// helpers UI may use for tooltips / previews
charCls: charCls, scaling: scaling, aliveEnemies: aliveEnemies, enemyByUid: enemyByUid,
rewardPool: rewardPool, rollRewardCards: rollRewardCards,
stateName: stateName, STATES: STATES, validateContent: validateContent,
effectiveKw: effectiveKw, copyCandidates: copyCandidates, bossRewardCards: bossRewardCards
};
})();
