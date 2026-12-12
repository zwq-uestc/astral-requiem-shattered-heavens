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
function rnd() {
  var r = S.run; if (!r) return Math.random();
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
function scaling() {
  var r = S.run || {}, a = r.ascension || 0, c = r.custom || {};
  var diff = String(r.difficulty || 'normal').toLowerCase();
  var hp = 1, dmg = 1, price = 1, rest = 1;
  if (diff === 'easy' || diff === '0') { hp *= 0.85; dmg *= 0.85; }
  if (diff === 'hard' || diff === '2') { hp *= 1.15; dmg *= 1.12; }
  if (diff === 'nightmare' || diff === '3') { hp *= 1.3; dmg *= 1.25; }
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
    price: price, rest: rest
  };
}

/* ---------------- persistence ---------------- */
function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
function lsDel(k) { try { window.localStorage.removeItem(k); } catch (e) { /* ignore */ } }

function defaultMeta() {
  return { achievements: {}, history: [], stats: {}, unlocks: { ascension: 0, chars: [] },
           settings: { music: 0.7, sfx: 0.8, muted: false, speed: 1, confirmEndTurn: true, language: 'zh', shake: true, tips: true } };
}
function init() {
  var raw = lsGet('astral_requiem_meta');
  if (raw) {
    try {
      var m = JSON.parse(raw), d = defaultMeta();
      S.meta = m && typeof m === 'object' ? m : d;
      S.meta.achievements = S.meta.achievements || {};
      S.meta.history = arr(S.meta.history);
      S.meta.stats = S.meta.stats || {};
      S.meta.unlocks = S.meta.unlocks || { ascension: 0, chars: [] };
      S.meta.settings = Object.assign(d.settings, S.meta.settings || {});
    } catch (e) { S.meta = defaultMeta(); }
  }
  return S.meta;
}
function saveMeta() { if (!suppressSave) lsSet('astral_requiem_meta', JSON.stringify(S.meta)); }
function snapshot() {
  return { version: SAVE_VERSION, screen: S.screen, run: S.run, battle: S.battle,
           shop: S.shop, event: S.event, reward: S.reward, pending: S.pending };
}
function saveRun() {
  if (suppressSave || !S.run) return false;
  S.run.elapsed = (S.run.elapsedBase || 0) + Math.floor((Date.now() - (S.run.startedAt || Date.now())) / 1000);
  return lsSet('astral_requiem_run', JSON.stringify(snapshot()));
}
function restore(data) {
  if (!data || typeof data !== 'object' || !data.run || typeof data.run !== 'object') return false;
  if (!data.run.charId || !Array.isArray(data.run.deck) || typeof data.run.hp !== 'number') return false;
  S.run = data.run; S.battle = data.battle || null; S.shop = data.shop || null;
  S.event = data.event || null; S.reward = data.reward || null; S.pending = data.pending || null;
  S.screen = data.screen || 'map';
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
    if (checksum(outer.body) !== outer.check) return { ok: false, reason: 'Save corrupted (checksum failed)' };
    var inner = JSON.parse(outer.body);
    if (inner.meta) { S.meta = inner.meta; saveMeta(); }
    if (inner.game && inner.game.run) { if (!restore(inner.game)) return { ok: false, reason: 'Save is missing adventure data' }; saveRun(); }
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
      o.done = true; r.gold += o.reward || 0;
      chronicle('Objective complete: ' + o.label + ' (+' + (o.reward || 0) + ' gold)');
      fxq('gold', 'player', o.reward || 0, 'Objective complete +' + (o.reward || 0), '#e5c98a');
    }
  });
}
function applyBlessing(id) {
  var r = S.run, b = byId(D().blessings, id); if (!b) return;
  var p = b.params || b.fx || {};
  if (Array.isArray(p)) { p.forEach(function (f) { applyRunFx(f, 'Blessing'); }); return; }
  if (p.gold) r.gold += p.gold;
  if (p.maxHp) { r.maxHp += p.maxHp; r.hp += p.maxHp; }
  if (p.heal) r.hp = Math.min(r.maxHp, r.hp + p.heal);
  if (p.relic) gainRelic(p.relic === true ? randomRelicId() : p.relic);
  if (p.potion) gainPotion(p.potion === true ? randomPotionId() : p.potion);
  if (p.card) addCardToDeck(p.card === true ? (pick(rewardPool()) || {}).id : p.card);
  if (p.upgrade) { var c = pick(r.deck.filter(function (x) { return !x.up; })); if (c) c.up = true; }
  r.blessingParams = p; // battle-scoped parts (block/draw/energy) read in startBattle
  chronicle('Starting blessing: ' + (b.cn || b.name || id));
}

function newRun(opts) {
  opts = opts || {};
  var chars = arr(D().chars);
  var c = byId(chars, opts.charId) || chars[0] || { id: 'dawn', hp: 80 };
  var custom = opts.custom || {};
  var seed = opts.seed != null ? opts.seed : (opts.mode === 'daily' ? dailySeed() : Math.floor(Math.random() * 1e9));
  S.battle = null; S.shop = null; S.event = null; S.reward = null; S.pending = null;
  S.run = {
    seed: seed, rng: hashSeed(seed), uidSeq: 0,
    charId: c.id, hp: c.hp || 75, maxHp: c.hp || 75,
    gold: custom.startGold != null ? custom.startGold : 99,
    deck: [], relics: [], potions: [], potionSlots: custom.potionSlots || 3,
    chapter: 0, map: null, floor: 0,
    ascension: opts.ascension || 0, difficulty: opts.difficulty || 'normal',
    blessing: opts.blessingId || null, blessingParams: null,
    mode: opts.mode || (opts.custom ? 'custom' : 'normal'), custom: custom,
    stats: { battles: 0, wins: 0, elites: 0, bosses: 0, resonances: 0, cardsPlayed: 0, dealt: 0, taken: 0,
             healed: 0, goldEarned: 0, goldSpent: 0, potionsUsed: 0, upgrades: 0, removes: 0, events: 0,
             rooms: {}, resonanceTypes: {}, flawless: 0, maxHit: 0, shopVisits: 0, rests: 0 },
    objectives: defaultObjectives(), chronicle: [], eventsSeen: [], bossesSeen: [],
    removeCount: 0, rerollCount: 0, startedAt: Date.now(), elapsed: 0, elapsedBase: 0, finished: false
  };
  var r = S.run;
  if (custom.maxHp) { r.maxHp = custom.maxHp; r.hp = custom.maxHp; }
  if (custom.hpMul) { r.maxHp = Math.round(r.maxHp * custom.hpMul); r.hp = r.maxHp; }
  r.deck = starterDeck(c);
  if (custom.deckSize && r.deck.length > custom.deckSize) r.deck = r.deck.slice(0, custom.deckSize);
  var starterRelic = c.relicId || c.relic;
  if (starterRelic && relicDefOf(starterRelic)) r.relics.push(starterRelic);
  if ((r.ascension || 0) >= 8) { var curse = arr(D().cards).filter(function (k) { return k.type === 'curse'; })[0]; if (curse) r.deck.push({ uid: uid(), id: curse.id, up: false }); }
  if (opts.blessingId) applyBlessing(opts.blessingId);
  r.deck.forEach(function (inst) { metaSet('cardsCollected', inst.id); });
  r.relics.forEach(function (id) { metaSet('relicsFound', id); });
  r.growthStage = 1; updateGrowth(false);
  r.map = genMap(0);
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
  return newRun({ charId: opts.charId, difficulty: opts.difficulty, ascension: opts.ascension || 0,
                  seed: opts.seed, mode: 'custom', blessingId: opts.blessingId,
                  custom: opts.custom || opts });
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
                   y: 6 + (row * 82) / rows, visited: false, available: row === 0, revealed: true };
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
  if (node.visited) return { ok: false, reason: 'Already visited' };
  if (!node.available) return { ok: false, reason: 'The Astral Track does not yet reach this room' };
  node.visited = true; node.available = false;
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
  } else if (type === 'camp') { S.pending = { kind: 'camp', used: false }; S.screen = 'camp'; }
  else if (type === 'treasure') { S.pending = { kind: 'treasure', opened: false, tier: weightedPick(['normal', 'fine', 'legend'], function (t) { return t === 'normal' ? 6 : t === 'fine' ? 3 : 1; }) }; S.screen = 'treasure'; }
  else if (type === 'forge') { S.pending = { kind: 'forge', used: false, copies: 1 }; S.screen = 'forge'; }
  else if (type === 'shrine') { S.pending = { kind: 'shrine', used: false }; S.screen = 'shrine'; }
  else if (type === 'observatory') { S.pending = { kind: 'observatory', used: false }; S.screen = 'observatory'; }
  else { S.screen = 'map'; }
  checkAchievements(); saveRun();
  return { ok: true, type: type, node: node };
}
function leaveRoom() {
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
function potionPool() {
  var cls = charCls();
  return arr(D().potions).filter(function (p) { return !p.cls || p.cls === 'any' || p.cls === 'common' || p.cls === cls; });
}
function randomPotionId() { var p = pick(potionPool()); return p ? p.id : null; }

function gainRelic(id) {
  var r = S.run; if (!r || !id || !relicDefOf(id)) return false;
  if (r.relics.indexOf(id) >= 0) { r.gold += 40; chronicle('Duplicate relic converted into 40 gold'); return false; }
  r.relics.push(id);
  metaSet('relicsFound', id);
  bumpObjective('relics', 0); // progress synced below
  arr(r.objectives).forEach(function (o) { if (o.id === 'relics') o.progress = Math.min(o.target, Math.max(0, r.relics.length - 1)); });
  bumpObjective('relics', 0);
  chronicle('Gained relic: ' + (relicDefOf(id).cn || relicDefOf(id).name || id));
  fxq('relic', 'player', 1, relicDefOf(id).cn || id, '#e5c98a');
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
function gainGold(n, why) {
  var r = S.run; if (!r || !n) return 0;
  var bonus = 0;
  if (n > 0) arr(r.relics).forEach(function (id) {
    var def = relicDefOf(id);
    if (def && def.trigger === 'goldGain' && def.params) bonus += Math.floor(n * ((def.params.pct || 0) / 100)) + (def.params.flat || 0);
  });
  r.gold += n + bonus;
  if (n > 0) r.stats.goldEarned += n + bonus;
  if (why) chronicle(why + ': ' + (n + bonus >= 0 ? '+' : '') + (n + bonus) + ' gold');
  return n + bonus;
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
    // Bosses cannot be fully controlled: stasis becomes weakness instead
    status = 'weak'; n = Math.max(1, n);
    log('status', holderName(holder) + ' resisted Stasis; Weak applied instead');
  }
  st[status] = (st[status] || 0) + n;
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
    if (opts.fromDefenseCard && charCls() === 'dawn' && !b.flags.firstDefenseDone) {
      b.flags.firstDefenseDone = true; actual += 4; log('passive', 'Dawn passive: first defense grants +4 Block');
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
        b.flags.voidPassiveDone = true; gainBlock('player', 10, { raw: true }); gainResource('entropy', 1); log('passive', 'Abyss passive: first voluntary HP loss grants +10 Block and +1 Entropy');
      }
      if (hasPower('dark_covenant') && !b.flags.covenantUsed) { b.flags.covenantUsed = true; gainResource('entropy', 2); }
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
  if (type === 'attack') {
    v += srcSt.strength || 0;
    if (source === 'player' && (srcSt.focus || 0) > 0 && !b.flags.focusSpentThisCard) {
      v += srcSt.focus; b.flags.focusSpentThisCard = true;
      delete b.statuses.focus; log('status', 'Focus Release');
    }
    if (source === 'player' && b.flags.resolveBonus) { v += b.flags.resolveBonus; b.flags.resolveBonus = 0; }
    if ((srcSt.weak || 0) > 0) v = Math.floor(v * 0.75);
    if ((tgtSt.vulnerable || 0) > 0) v = Math.floor(v * 1.5);
    if ((tgtSt.mark || 0) > 0) { v += tgtSt.mark; delete tgtSt.mark; }
  }
  v = Math.max(0, Math.floor(v));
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
      b.stats.dealt += hpDmg; r.stats.dealt += hpDmg;
      b.stats.bestHit = Math.max(b.stats.bestHit, hpDmg);
      r.stats.maxHit = Math.max(r.stats.maxHit, hpDmg);
      S.meta.stats.maxHit = Math.max(S.meta.stats.maxHit || 0, hpDmg);
    }
    if (hpDmg > 0) { fxq('damage', target.uid, hpDmg, '-' + hpDmg, opts.color || '#ffd166'); sfx('hit'); }
    log('damage', holderName(target) + ' took ' + hpDmg + ' damage' + (blocked ? ' (Block absorbed ' + blocked + ')' : ''));
    if (target.hp > 0) checkBossPhase(target);
  }
  // thorns reflect direct attacks
  if (type === 'attack' && v > 0 && (tgtSt.thorns || 0) > 0 && source && source !== target) {
    var th = tgtSt.thorns;
    log('status', 'Thorns reflected ' + th);
    if (source === 'player') { r.hp -= th; b.stats.taken += th; fxq('damage', 'player', th, 'Thorns -' + th, '#5ecf9b'); }
    else if (source.hp > 0) { source.hp -= th; fxq('damage', source.uid, th, 'Thorns -' + th, '#5ecf9b'); if (source.hp > 0) checkBossPhase(source); }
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
  if (e.tier === 'elite') { r.stats.elites++; metaStat('elitesKilled'); bumpObjective('elites'); triggerRelics('eliteKill', { enemy: e }); }
  if (e.boss) { r.stats.bosses++; metaStat('bossesKilled'); metaSet('bossesKilledSet', e.defId); triggerRelics('bossKill', { enemy: e }); updateGrowth(true); }
  triggerRelics('kill', { enemy: e });
}
function checkBossPhase(e) {
  if (!e.boss || e.hp <= 0) return;
  var def = enemyDefOf(e.defId) || {};
  var thresholds = arr(def.phaseAt).length ? def.phaseAt : [0.66, 0.33];
  var want = 1;
  thresholds.forEach(function (t) { if (e.hp <= e.maxHp * t) want++; });
  if ((S.run.ascension || 0) >= 10 && e.finalBoss && e.hp <= e.maxHp * 0.2) want = Math.max(want, 4);
  if (want > (e.phase || 1)) {
    e.phase = want;
    log('boss', holderName(e) + ' enters Phase ' + want + '!');
    fxq('phase', e.uid, want, 'Phase ' + want, '#a16deb'); sfx('bossPhase');
    applyStatus(e, 'strength', 2);
    gainBlock(e, 10 + S.run.chapter * 4, { raw: true });
    e.intent = chooseIntent(e);
  }
}
function hasPower(id) { return !!(S.battle && S.battle.powers.map(normId).indexOf(normId(id)) >= 0); }

/* ---------------- relics ---------------- */
function triggerRelics(trigger, ctx) {
var r = S.run, b = S.battle; if (!r) return;
ctx = ctx || {};
arr(r.relics).slice().forEach(function (id) {
var def = relicDefOf(id);
if (!def || def.trigger!== trigger) return;
var p = def.params || {};
if (b) {
b.relicCounters = b.relicCounters || {};
var used = b.relicCounters[id] || 0;
var limit = p.oncePerBattle? 1: (p.limit || p.maxPerBattle || 0);
if (limit && used >= limit) return;
if (p.every && ctx.count!= null && ctx.count % p.every!== 0) return;
if (p.chance && rnd() > p.chance) return;
b.relicCounters[id] = used + 1;
}
r.relicStats = r.relicStats || {}; r.relicStats[id] = (r.relicStats[id] || 0) + 1;
S.meta.stats.relicTriggers = S.meta.stats.relicTriggers || {};
S.meta.stats.relicTriggers[id] = (S.meta.stats.relicTriggers[id] || 0) + 1;
log('relic', 'Relic triggered');
fxq('relic', 'player', 1, def.cn || def.name || id, '#e5c98a'); sfx('relic');
if (!b) { if (p.gold) gainGold(p.gold); if (p.heal) healPlayer(p.heal, 'Relic'); return;}
if (p.block) gainBlock('player', p.block, { raw: true});
if (p.draw) drawCards(p.draw);
if (p.energy) { b.energy += p.energy; fxq('energy', 'player', p.energy, '+' + p.energy + ' Energy', '#f4ce83');}
if (p.heal) healPlayer(p.heal, 'Relic');
if (p.gold) gainGold(p.gold);
if (p.strength) applyStatus('player', 'strength', p.strength);
if (p.status) applyStatus(p.status.t === 'all'? 'player': 'player', p.status.s, p.status.n || 1);
if (p.enemyStatus) aliveEnemies().forEach(function (e) { applyStatus(e, p.enemyStatus.s, p.enemyStatus.n || 1);});
if (p.dmgAll) aliveEnemies().slice().forEach(function (e) { dealDamage('player', e, p.dmgAll, { type: 'direct'});});
if (p.dmgRandom) { var t = pick(aliveEnemies()); if (t) dealDamage('player', t, p.dmgRandom, { type: 'direct'});}
if (p.resource) gainResource(p.resource.r || RESOURCE_OF[charCls()], p.resource.n || 1);
if (p.cleanse) cleanse('player', p.cleanse);
if (p.amount &&!p.block &&!p.draw &&!p.energy &&!p.heal &&!p.gold) {
if (trigger === 'blockGained' || trigger === 'firstBlock' || trigger === 'battleStart') gainBlock('player', p.amount, { raw: true});
else if (trigger === 'kill' || trigger === 'eliteKill' || trigger === 'bossKill') healPlayer(p.amount, 'Relic');
else if (trigger === 'resonance') { var t2 = pick(aliveEnemies()); if (t2) dealDamage('player', t2, p.amount, { type: 'direct'});}
}
});
}
function shopDiscount() {
var d = 0;
arr(S.run && S.run.relics).forEach(function (id) {
var def = relicDefOf(id);
if (def && def.trigger === 'shopDiscount' && def.params) d += def.params.discount || def.params.amount || 0.1;
});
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
{ id: 'dawn', name: 'Dawn', cn: 'Dawn', combo: ['lunar', 'lunar', 'solar'], text: 'Gain 12 Block and draw 1 card'},
{ id: 'dusk', name: 'Dusk', cn: 'Dusk', combo: ['solar', 'solar', 'lunar'], text: 'Deal 16 damage to the enemy with the lowest HP percentage'},
{ id: 'singularity', name: 'Singularity', cn: 'Singularity', combo: ['void', 'void', 'astral'], text: 'Exhaust a Curse/Status card in your hand; if none, draw 1 card'},
{ id: 'genesis', name: 'Genesis', cn: 'Genesis', combo: ['nature', 'nature', 'solar'], text: 'Restore 4 HP and gain 8 Block'},
{ id: 'celestial_storm', name: 'Celestial Storm', cn: 'Celestial Storm', combo: ['astral', 'solar', 'astral'], text: 'Attack random enemies 5 times for 4 damage each'},
{ id: 'blood_moon', name: 'Blood Moon', cn: 'Blood Moon', combo: ['void', 'lunar', 'void'], text: 'Apply 3 stacks of Corrosion to all enemies and gain 6 Block'},
{ id: 'wild_growth', name: 'Wild Growth', cn: 'Wild Growth', combo: ['nature', 'lunar', 'nature'], text: 'Gain 10 Block and 2 stacks of Regeneration'},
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
return { attr: a, resonance: combo.length === 3? resonanceFor(combo): null, combo: combo};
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
case 'solar_trinity': all.forEach(function (e) { dealDamage('player', e, 14, { type: 'direct', color: '#e9a847'});}); break;
case 'lunar_trinity': gainBlock('player', 16, { raw: true}); break;
case 'void_trinity': all.forEach(function (e) { applyStatus(e, 'corrosion', 4);}); break;
case 'verdant_trinity': healPlayer(6, 'Resonance'); break;
case 'astral_trinity': drawCards(2); b.energy += 1; break;
case 'eclipse': all.forEach(function (e) { dealDamage('player', e, 18, { type: 'direct', color: '#a16deb'});}); break;
case 'dawn': gainBlock('player', 12, { raw: true}); drawCards(1); break;
case 'dusk': {
var low = all.sort(function (x, y) { return x.hp / x.maxHp - y.hp / y.maxHp;})[0];
if (low) dealDamage('player', low, 16, { type: 'direct', color: '#e9a847'});
break;
}
case 'singularity': {
var idx = b.hand.findIndex(function (c) { var d = cardDefOf(c.id); return d && (d.type === 'curse' || d.type === 'status');});
if (idx >= 0) { var gone = b.hand.splice(idx, 1)[0]; b.exhaust.push(gone); log('resonance', 'The Singularity devoured a polluted card in your hand'); triggerRelics('exhaustCard', {}); if (hasPower('unholy_engine') &&!b.flags.engineUsed) { b.flags.engineUsed = true; gainResource('entropy', 1);}}
else drawCards(1);
break;
}
case 'genesis': healPlayer(4, 'Resonance'); gainBlock('player', 8, { raw: true}); break;
case 'celestial_storm':
for (var i = 0; i < 5; i++) { var t = pick(aliveEnemies()); if (!t) break; dealDamage('player', t, 4, { type: 'direct', color: '#e4d7ee'});}
break;
case 'blood_moon': all.forEach(function (e) { applyStatus(e, 'corrosion', 3);}); gainBlock('player', 6, { raw: true}); break;
case 'wild_growth': gainBlock('player', 10, { raw: true}); applyStatus('player', 'regen', 2); break;
case 'supernova': all.forEach(function (e) { dealDamage('player', e, 20, { type: 'direct', color: '#ffd166'});}); cleanse('player', 1); break;
case 'twilight': all.forEach(function (e) { applyStatus(e, 'weak', 1);}); drawCards(1); break;
default: gainBlock('player', 4, { raw: true}); { var t2 = pick(aliveEnemies()); if (t2) dealDamage('player', t2, 4, { type: 'direct'});}
}
// class affinity with the constellation
var cls = charCls();
if (cls === 'lunar' && combo.filter(function (a) { return a === 'lunar';}).length >= 2 &&!b.flags.lunarPassiveDone) {
b.flags.lunarPassiveDone = true; drawCards(1); gainResource('echo', 1); log('passive', 'Moonshadow passive: first Lunar Resonance draws an extra card and gains +1 Echo');
}
if (cls === 'dawn' && combo.indexOf('solar') >= 0) gainBlock('player', 4, { raw: true});
if (cls === 'void' && combo.indexOf('void') >= 0) gainResource('entropy', 1);
if (cls === 'verdant' && combo.indexOf('nature') >= 0) gainResource('seed', 1);
triggerRelics('resonance', { resonance: res});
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
return e;
}
function chapterPool(tier) {
var ch = S.run.chapter;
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
} else if (nodeType === 'boss') {
var bosses = arr(D().bosses).filter(function (x) { return x.chapter === r.chapter;});
if (!bosses.length) bosses = arr(D().bosses);
var bd = r.chapter === 3? (bosses.filter(function (x) { return x.final || x.finalBoss;})[0] || bosses[bosses.length - 1]): pick(bosses);
enemies = [makeEnemy(bd, 'boss', true)];
r.bossesSeen.push(bd.id);
} else if (nodeType === 'elite') {
var ep = chapterPool('elite');
var first = pick(ep);
enemies = [makeEnemy(first, 'elite', false)];
if (normId(first.id).indexOf('twin') >= 0 || rnd() < 0.3) enemies.push(makeEnemy(pick(ep), 'elite', false));
} else {
var np = chapterPool('normal');
var count = r.chapter === 0? weightedPick([1, 2, 3], function (n) { return n === 1? 5: n === 2? 4: 1;})
: weightedPick([1, 2, 3], function (n) { return n === 1? 3: n === 2? 5: 2;});
if (r.stats.battles === 0) count = Math.min(count, 2); // gentle first fight (§41)
for (var i = 0; i < count; i++) enemies.push(makeEnemy(pick(np), 'normal', false));
}
if (opts.rift) enemies.forEach(function (e) { e.hp = e.maxHp = Math.round(e.maxHp * 1.2); applyStatusLater(e, 'strength', 1);});
var deck = shuffle(r.deck.map(function (inst) { return { uid: inst.uid, id: inst.id, up: inst.up, costMod: 0};}));
S.battle = {
enemies: enemies, hand: [], draw: deck, discard: [], exhaust: [],
energy: 3, maxEnergy: 3 + ((r.custom && r.custom.energyBonus) || 0),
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
if (nb.energy) b.energy += nb.energy;
if (nb.draw) b.flags.extraDrawFirst = nb.draw;
}
if (r.blessingParams) {
if (r.blessingParams.battleBlock) gainBlock('player', r.blessingParams.battleBlock, { raw: true});
if (r.blessingParams.battleEnergy) b.energy += r.blessingParams.battleEnergy;
}
if (charCls() === 'verdant') { applyStatus('player', 'regen', 2); log('passive', 'Verdant Star passive: gain 2 stacks of Regeneration at the start of combat');}
triggerRelics('battleStart', {});
triggerRelics('chapterStart', {});
enemies.forEach(function (e) { e.intent = chooseIntent(e);});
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
var moves = (e.phase > 1 && arr(def.phaseMoves).length)? def.phaseMoves: arr(def.moves);
if (!moves.length) moves = [{ intent: 'attack', dmg: 6 + S.run.chapter * 2, weight: 1}];
if (e.charge > 0) {
return { intent: 'attack', name: 'Charged Strike', dmg: e.charge, hits: 1, charged: true};
}
var pool = moves.filter(function (m) { return!(e.moveStreak >= 2 && m === e.lastMove);});
if (!pool.length) pool = moves;
var move = weightedPick(pool, function (m) { return m.weight || 1;});
if (move === e.lastMove) e.moveStreak++; else { e.lastMove = move; e.moveStreak = 1;}
var sc = scaling();
var mul = e.boss? sc.bossDmg: e.tier === 'elite'? sc.eliteDmg: sc.enemyDmg;
var intent = clone(move);
if (intent.dmg) intent.dmg = Math.max(1, Math.round(intent.dmg * mul));
intent.name = intent.name || intentLabel(intent);
return intent;
}
function intentLabel(m) {
return { attack: 'Attack', multi: 'Multi-Attack', block: 'Defend', buff: 'Buff', debuff: 'Debuff', curse: 'Curse',
summon: 'Summon', charge: 'Charge', heal: 'Heal'}[m.intent] || 'Action';
}
function intentDamage(e) {
var m = e.intent; if (!m) return 0;
if (m.intent!== 'attack' && m.intent!== 'multi') return 0;
var st = e.statuses, v = (m.dmg || 0) + (st.strength || 0);
if ((st.weak || 0) > 0) v = Math.floor(v * 0.75);
if ((S.battle.statuses.vulnerable || 0) > 0) v = Math.floor(v * 1.5);
return Math.max(0, v) * (m.hits || 1);
}
function intentSummary() {
var b = S.battle;
if (!b) return { total: 0, afterBlock: 0, perEnemy: []};
var per = aliveEnemies().map(function (e) {
return { uid: e.uid, name: holderName(e), intent: e.intent, damage: intentDamage(e),
unknown:!e.intent || e.intent.intent === 'unknown'};
});
var total = per.reduce(function (s, x) { return s + x.damage;}, 0);
return { total: total, afterBlock: Math.max(0, total - b.block), block: b.block, perEnemy: per};
}

/* ---------------- cards ---------------- */
function cardDef(inst) { return inst? cardDefOf(inst.id): null;}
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
if (!def) return { ok: false, reason: 'Unknown card'};
if ((def.kw || []).indexOf('unplayable') >= 0 || def.type === 'curse' || def.type === 'status') return { ok: false, reason: 'This card cannot be played'};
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
function playCard(handIdx, targetUid, wildAttr) {
var b = S.battle, r = S.run;
if (!b || b.over) return { ok: false, reason: 'Combat has ended'};
var inst = b.hand[handIdx];
if (!inst) return { ok: false, reason: 'Card not in hand'};
var def = cardDef(inst);
var check = canPlay(inst);
if (!check.ok) { sfx('denied'); return check;}
if (def.attr === 'wild' && ATTRS.indexOf(wildAttr) < 0) {
return { ok: false, reason: 'choose_wild', needWild: true}; // never pick randomly for the player (§05)
}
if (def.target === 'enemy' &&!targetUid && aliveEnemies().length > 1 && def.type === 'attack') {
// UI normally supplies a target; defaulting to the first enemy keeps keyboard play fluid
targetUid = aliveEnemies()[0].uid;
}
var cost = cardCost(inst);
b.energy -= cost;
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
if (!b.flags.firstAttackDone) { b.flags.firstAttackDone = true; triggerRelics('firstAttack', {});}
if (hasPower('battle_rhythm') &&!b.flags.rhythmUsed) { b.flags.rhythmUsed = true; b.flags.rhythmBonus = 3;}
if (charCls() === 'dawn' && (b.resource.resolve || 0) > 0) { gainResource('resolve', -1); b.flags.resolveBonus = 4; log('resource', 'Resolve unleashed: this attack +4');}
}
if (hasPower('moonlit_rhythm') && cost === 0 &&!b.flags.moonRhythmUsed) { b.flags.moonRhythmUsed = true; drawCards(1);}
var ctx = { def: def, inst: inst, targetUid: targetUid, cost: cost, isDefense: isDefense};
cardFx(inst).forEach(function (f) { if (!b.over) applyFx(f, ctx);});
if ((def.type === 'power' || def.type === 'ritual') &&!cardFx(inst).some(function (f) { return f.k === 'power';})) addPower(def.id);
// destination pile
var kw = def.kw || [];
if (def.type === 'power' || def.type === 'ritual') { /* leaves the combat cycle */}
else if (kw.indexOf('exhaust') >= 0) { b.exhaust.push(inst); onExhaust();}
else b.discard.push(inst);
triggerRelics('cardPlayed', { count: b.stats.played, card: def});
if (def.type === 'attack') triggerRelics('attackPlayed', { count: b.stats.played, card: def});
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
if (hasPower('unholy_engine') &&!b.flags.engineUsed) { b.flags.engineUsed = true; gainResource('entropy', 1);}
}
function addPower(id) {
var b = S.battle;
b.powers.push(id);
log('power', 'Power activated');
fxq('power', 'player', 1, 'Power', '#b093e2'); sfx('power');
}
function summonSpirit(id) {
var b = S.battle;
var defs = { forest: { id: 'forest', name: 'Forest Starspirit', hp: 12, atk: 5}, guardian: { id: 'guardian', name: 'Guardian Starspirit', hp: 18, block: 5}};
var d = defs[id] || defs.forest;
if (b.summons.length >= 2) {
var old = b.summons.shift();
log('summon', old.name + ' makes way for a new summon');
}
b.summons.push({ id: d.id, name: d.name, hp: d.hp, maxHp: d.hp, atk: d.atk || 0, block: d.block || 0});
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
if (def.target === 'random') {
for (var i = 0; i < (hits || 1); i++) { var t = pick(aliveEnemies()); if (t) dealDamage('player', t, amount, { type: 'attack'});}
return;
}
list.forEach(function (e) {
for (var h = 0; h < (hits || 1); h++) if (e.hp > 0) dealDamage('player', e, amount, { type: 'attack'});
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
var amount = Math.max(f.min || 0, spend * (f.per || 1)) + bonus;
if (def.target === 'all') aliveEnemies().slice().forEach(function (e) { dealDamage('player', e, amount, { type: 'attack'});});
else hitAll(amount, 1);
break;
}
case 'lastDamage': hitAll(Math.min(b.lastTurnDamage || 0, f.n || 18) + bonus, 1); break;
case 'draw': drawCards(f.n || 1); break;
case 'energy': b.energy += f.n || 1; fxq('energy', 'player', f.n || 1, '+' + (f.n || 1) + ' Energy', '#f4ce83'); sfx('energy'); break;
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
case 'summon': summonSpirit(f.id); break;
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
var skills = b.discard.filter(function (c) { var d = cardDefOf(c.id); return d && d.type === 'skill';});
var pool = skills.length? skills: b.discard;
if (pool.length && b.hand.length < 10) {
var chosen = pick(pool);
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
case 'constellation': fillConstellation(f.attr); break;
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
function usePotion(idx, targetUid) {
var r = S.run, b = S.battle;
if (!r ||!b || b.over) return { ok: false, reason: 'Cannot use potions right now'};
var id = r.potions[idx];
var def = potionDefOf(id);
if (!def) return { ok: false, reason: 'Potion does not exist'};
r.potions.splice(idx, 1);
r.stats.potionsUsed++; metaStat('potionsUsed');
log('potion', 'Used potion');
fxq('potion', targetUid || 'player', 1, def.cn || def.name, '#5ecf9b'); sfx('potion');
arr(def.fx).forEach(function (f) {
applyFx(f, { def: { target: def.target || (f.t === 'all'? 'all': 'enemy'), type: 'skill', attr: def.attr}, targetUid: targetUid, isDefense: f.k === 'block'});
});
if (def.attr && ATTRS.indexOf(def.attr) >= 0 &&!arr(def.fx).some(function (f) { return f.k === 'constellation';})) fillConstellation(def.attr);
triggerRelics('potionUse', {});
checkBattleEnd(); checkAchievements(); saveRun();
return { ok: true};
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
else { holder.hp -= st.burn; fxq('damage', holder.uid, st.burn, 'Burn -' + st.burn, '#e9a847'); if (holder.hp <= 0 &&!holder.dead) onEnemyDeath(holder, 'player'); else checkBossPhase(holder);}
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
else { holder.hp -= st.corrosion; fxq('damage', holder.uid, st.corrosion, 'Corrosion -' + st.corrosion, '#a16deb'); if (holder.hp <= 0 &&!holder.dead) onEnemyDeath(holder, 'player'); else checkBossPhase(holder);}
st.corrosion--; if (st.corrosion <= 0) delete st.corrosion;
}
if ((st.barrier || 0) > 0) {
gainBlock(holder, st.barrier, { raw: true});
st.barrier--; if (st.barrier <= 0) delete st.barrier;
}
}
function endTurn() {
var b = S.battle, r = S.run;
if (!b || b.over) return { ok: false, reason: 'Combat has ended'};
b.seq++; b.phaseStartSeq = b.seq;
log('turn', '—— End of Turn ' + b.turn + ' ——');
endOfTurnStatuses('player');
if (checkBattleEnd()) return { ok: true};
// discard hand (retain / ethereal rules)
var retainBudget = b.statuses.retain || 0;
var kept = [];
b.hand.forEach(function (inst) {
var def = cardDef(inst), kw = (def && def.kw) || [];
if (b.flags.retainAll || kw.indexOf('retain') >= 0) kept.push(inst);
else if (retainBudget > 0) { retainBudget--; kept.push(inst);}
else if (kw.indexOf('ethereal') >= 0) { b.exhaust.push(inst); onExhaust();}
else b.discard.push(inst);
});
b.hand = kept;
if (b.statuses.retain) delete b.statuses.retain;
// summons act before enemies so guardian block protects this enemy phase
b.summons.slice().forEach(function (sm) {
if (sm.atk) { var t = pick(aliveEnemies()); if (t) { log('summon', sm.name + ' attacks ' + holderName(t)); dealDamage('player', t, sm.atk, { type: 'direct', color: '#5ecf9b'});}}
if (sm.block) gainBlock('player', sm.block, { raw: true});
triggerRelics('summonTurn', { summon: sm});
});
if (checkBattleEnd()) return { ok: true};
decrementDurations('player', ['weak', 'frail', 'silence']);
// enemy phase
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
startOfTurnStatuses(e);
if (e.hp <= 0 || b.over) return;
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
for (var i = 0; i < hits; i++) {
if (b.over) break;
if (b.summons.length && rnd() < 0.25) {
var sm = pick(b.summons);
sm.hp -= m.dmg || 0;
fxq('damage', 'player', m.dmg || 0, sm.name + ' -' + (m.dmg || 0), '#ea626d');
if (sm.hp <= 0) { b.summons.splice(b.summons.indexOf(sm), 1); log('summon', sm.name + ' faded away');}
} else {
dealDamage(e, 'player', m.dmg || 0, { type: 'attack'});
}
}
if (m.status) applyStatus('player', m.status.s || m.status, m.status.n || 1);
if (m.addCard) addBattleCard(m.addCard, m.addTo || 'discard');
e.charge = 0;
break;
}
case 'block': gainBlock(e, m.block || 10, { raw: true}); break;
case 'buff':
if (m.status) applyStatus(e, m.status.s || m.status, m.status.n || 1);
else applyStatus(e, 'strength', m.amount || 2);
if (m.block) gainBlock(e, m.block, { raw: true});
break;
case 'debuff':
if (m.status) applyStatus('player', m.status.s || m.status, m.status.n || 1);
if (m.dmg) dealDamage(e, 'player', m.dmg, { type: 'attack'});
break;
case 'curse':
addBattleCard(m.addCard || curseCardId(), m.addTo || 'discard');
if (m.status) applyStatus('player', m.status.s || m.status, m.status.n || 1);
triggerRelics('curseGained', {});
break;
case 'summon': {
if (aliveEnemies().length < 4) {
var pool = chapterPool('normal');
var def = m.summon && enemyDefOf(m.summon)? enemyDefOf(m.summon): pick(pool);
var minion = makeEnemy(def, 'normal', false);
minion.hp = minion.maxHp = Math.max(10, Math.round(minion.maxHp * 0.55));
minion.intent = chooseIntent(minion);
b.enemies.push(minion);
log('enemy', holderName(e) + ' summoned ' + holderName(minion));
fxq('summon', minion.uid, 1, holderName(minion), '#a16deb');
}
break;
}
case 'charge':
e.charge = m.dmg || (16 + r.chapter * 5);
log('enemy', holderName(e) + ' is charging (next turn: ' + e.charge + '-damage heavy strike)');
fxq('charge', e.uid, e.charge, 'Charging ' + e.charge, '#ffd166');
break;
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
b.turn++; b.seq++; b.phaseStartSeq = b.seq;
b.lastTurnDamage = b.flags.enemyPhaseDamage || 0;
// shield expires at owner's next turn start, except the kept fraction
var kept = b.shieldKeepNext? Math.floor(b.block * b.shieldKeepNext): 0;
b.block = kept; b.shieldKeepNext = 0;
aliveEnemies().forEach(function (e) { e.block = 0;});
startOfTurnStatuses('player');
if (checkBattleEnd()) return;
b.energy = b.maxEnergy;
b.flags.playedThisTurn = 0; b.flags.resonancesThisTurn = 0; b.flags.blockThisTurn = 0;
b.flags.rhythmUsed = false; b.flags.moonRhythmUsed = false; b.flags.covenantUsed = false;
b.flags.engineUsed = false; b.flags.retainAll = false; b.flags.focusSpentThisCard = false;
if (hasPower('fortification')) gainBlock('player', 4, { raw: true});
if (hasPower('living_armor')) gainBlock('player', 3, { raw: true});
if (hasPower('eternal_grove')) gainResource('seed', 1);
b.powers.forEach(function (id) {
var known = ['battle_rhythm', 'fortification', 'sunforged_blade', 'moonlit_rhythm', 'midnight_oath',
'dark_covenant', 'unholy_engine', 'living_armor', 'eternal_grove', 'ancient_blessing'];
if (known.indexOf(normId(id)) < 0) gainBlock('player', 2, { raw: true});
});
triggerRelics('turnStart', { turn: b.turn});
var drawN = 5 + (hasPower('midnight_oath')? 1: 0) + (b.statuses.haste || 0);
if (b.statuses.haste) delete b.statuses.haste;
drawCards(drawN);
log('turn', '—— Turn ' + b.turn + ' ——');
fxq('turn', 'player', b.turn, 'Turn ' + b.turn + ' ', '#e5c98a'); sfx('turn');
}
function checkBattleEnd() {
var b = S.battle, r = S.run;
if (!b || b.over) return!!(b && b.over);
if (r.hp <= 0) {
r.hp = 0; b.over = 'lose';
log('battle', 'The Starbinder has fallen…');
fxq('lose', 'player', 1, 'Defeat', '#ea626d'); sfx('lose');
finishRun(false);
return true;
}
if (aliveEnemies().length === 0) {
b.over = 'win';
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
function genReward(nodeType) {
var r = S.run, ch = r.chapter;
var goldRange = [[15, 25], [20, 32], [25, 40], [30, 45]][ch] || [15, 25];
var gold = ri(goldRange[0], goldRange[1]);
var cards, relicChoices = [], potion = null;
if (nodeType === 'boss') {
gold = ri(75, 125);
cards = rollRewardCards(3, 6);
for (var i = 0; i < 3; i++) { var id = randomRelicId(true); if (id && relicChoices.indexOf(id) < 0) relicChoices.push(id);}
if (rnd() < 0.7) potion = randomPotionId();
} else if (nodeType === 'elite') {
gold = Math.round(gold * 1.9);
cards = rollRewardCards(3, 3);
var rid = randomRelicId(false); if (rid) relicChoices.push(rid);
if (rnd() < 0.55) potion = randomPotionId();
} else {
cards = rollRewardCards(3, 0);
if (rnd() < 0.35) potion = randomPotionId();
}
if (S.battle && S.battle.rift) { gold = Math.round(gold * 1.5); var rr = randomRelicId(true); if (rr) relicChoices.push(rr);}
return { nodeType: nodeType, gold: gold, cards: cards, relicChoices: relicChoices, potion: potion,
claimed: { gold: false, card: false, relic: false, potion: false}, chapter: ch};
}
function claimRewardGold() {
var rw = S.reward; if (!rw || rw.claimed.gold) return { ok: false, reason: 'Claimed'};
rw.claimed.gold = true; gainGold(rw.gold, 'Loot'); saveRun(); return { ok: true};
}
function takeRewardCard(id) {
var rw = S.reward; if (!rw || rw.claimed.card) return { ok: false, reason: 'Selected'};
rw.claimed.card = true;
if (id) addCardToDeck(id);
saveRun(); return { ok: true};
}
function takeRewardRelic(id) {
var rw = S.reward; if (!rw || rw.claimed.relic) return { ok: false, reason: 'Selected'};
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
triggerRelics('chapterStart', {});
fxq('chapter', 'player', r.chapter + 1, 'Turn ' + (r.chapter + 1) + ' ', '#e5c98a');
checkAchievements(); saveRun();
return r.chapter;
}
function priceFor(kind, def) {
var sc = scaling(), base;
if (kind === 'card') base = { common: ri(35, 55), uncommon: ri(55, 85), rare: ri(90, 130), legendary: ri(140, 190)}[def.rarity] || 50;
else if (kind === 'relic') base = (def.cat === 'boss' || def.cat === 'special')? ri(180, 250): ri(120, 170);
else base = ri(25, 60);
return Math.max(5, Math.round(base * sc.price * (1 - shopDiscount())));
}
function genShop(kind) {
var shop = { kind: kind || 'shop', cards: [], relics: [], potions: [], prices: {},
removePrice: Math.round((60 + S.run.removeCount * 25) * scaling().price * (1 - shopDiscount())),
upgradePrice: Math.round(ri(50, 80) * scaling().price * (1 - shopDiscount())),
transformPrice: Math.round(70 * scaling().price * (1 - shopDiscount())),
rerollsLeft: 3, sold: {}};
var cardIds = kind === 'alchemy'? rollRewardCards(3, 1): rollRewardCards(ri(5, 7), 1);
cardIds.forEach(function (id, i) {
shop.cards.push(id);
shop.prices['card:' + i] = priceFor('card', cardDefOf(id));
});
var relicCount = kind === 'alchemy'? 1: ri(3, 4);
for (var i = 0; i < relicCount; i++) {
var rid = randomRelicId(false);
if (rid && shop.relics.indexOf(rid) < 0) { shop.relics.push(rid); shop.prices['relic:' + (shop.relics.length - 1)] = priceFor('relic', relicDefOf(rid));}
}
var potionCount = kind === 'alchemy'? 4: ri(2, 4);
for (var j = 0; j < potionCount; j++) {
var pid = randomPotionId();
if (pid) { shop.potions.push(pid); shop.prices['potion:' + (shop.potions.length - 1)] = priceFor('potion', potionDefOf(pid));}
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
spendGold(price, true); shop.sold[key] = true;
if (kind === 'card') addCardToDeck(shop.cards[idx]);
else if (kind === 'relic') gainRelic(shop.relics[idx]);
else if (kind === 'potion') gainPotion(shop.potions[idx]);
else return { ok: false, reason: 'Unknown item'};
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
spendGold(shop.removePrice, true); r.removeCount++;
shop.removePrice = Math.round((60 + r.removeCount * 25) * scaling().price * (1 - shopDiscount()));
saveRun(); return { ok: true};
}
if (service === 'upgrade') {
if (r.gold < shop.upgradePrice) return { ok: false, reason: 'Not enough gold'};
var res2 = upgradeCard(cardUid); if (!res2.ok) return res2;
spendGold(shop.upgradePrice, true); saveRun(); return { ok: true};
}
if (service === 'transform') {
if (r.gold < shop.transformPrice) return { ok: false, reason: 'Not enough gold'};
var inst = r.deck.filter(function (c) { return c.uid === cardUid;})[0];
if (!inst) return { ok: false, reason: 'Card is not in your deck'};
var replacement = pick(rewardPool());
if (!replacement) return { ok: false, reason: 'No card available to transform'};
spendGold(shop.transformPrice, true);
inst.id = replacement.id; inst.up = false;
chronicle('Card transformed: ' + (replacement.cn || replacement.name));
saveRun(); return { ok: true, card: replacement.id};
}
return { ok: false, reason: 'Unknown service'};
}
function campAction(action, cardUid) {
var r = S.run, p = S.pending;
if (!p || p.kind!== 'camp') return { ok: false, reason: 'Not at a campsite'};
if (p.used) return { ok: false, reason: 'No campsite actions left'};
var result = { ok: true, action: action};
if (action === 'rest') {
var bonus = 0;
arr(r.relics).forEach(function (id) { var d = relicDefOf(id); if (d && d.trigger === 'restHeal' && d.params) bonus += d.params.heal || d.params.amount || 0;});
var amount = Math.round(r.maxHp * 0.3 * scaling().rest) + bonus;
result.healed = healPlayer(amount, 'Rested at camp'); r.stats.rests++;
triggerRelics('restHeal', {});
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
var id = rollRewardCards(1, 2)[0];
if (id) { addCardToDeck(id); result.card = id;}
} else if (action === 'brew') {
var pid = randomPotionId();
if (!pid ||!gainPotion(pid)) return { ok: false, reason: 'Potion slots full'};
result.potion = pid;
} else if (action === 'scout') {
r.map.nodes.forEach(function (n) { n.revealed = true;});
result.text = 'Entire map revealed';
} else return { ok: false, reason: 'Unknown campsite action'};
p.used = true; chronicle('Campsite: ' + action);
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
return ch == null || ch === 0 || ch === r.chapter + 1 || ch === r.chapter;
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
case 'gold': out.push('Gold ' + (gainGold(f.n || 0) >= 0? '+': '') + (f.n || 0)); break;
case 'goldRisk': {
var win = rnd() < (f.chance!= null? f.chance: 0.5);
if (win) { gainGold(f.win || f.n || 80); out.push('Fortune smiles: +' + (f.win || f.n || 80) + ' gold');}
else { var lost = Math.min(r.gold, f.lose || 40); r.gold -= lost; out.push('Fortune frowns: -' + lost + ' gold');}
break;
}
case 'cardReward': { var id = f.id || rollRewardCards(1, f.bonus || 1)[0]; if (id) { addCardToDeck(id); out.push('Gained a card');} break;}
case 'relic': { var rid = f.id || randomRelicId(!!f.boss); if (rid && gainRelic(rid)) out.push('Gained a relic'); else { gainGold(50); out.push('Relic converted into 50 gold');} break;}
case 'potion': { var pid = f.id || randomPotionId(); if (pid && gainPotion(pid)) out.push('Gained a potion'); else out.push('Potion slots full'); break;}
case 'curse': { var cid = f.id || curseCardId(); if (cid) { addCardToDeck(cid); triggerRelics('curseGained', {}); out.push('Cursed: added to your deck');} break;}
case 'upgrade': {
var cands = r.deck.filter(function (c) { return!c.up;});
var c = f.uid? r.deck.filter(function (x) { return x.uid === f.uid;})[0]: pick(cands);
if (c && upgradeCard(c.uid).ok) out.push('Upgraded');
break;
}
case 'remove': {
var target = f.uid? r.deck.filter(function (x) { return x.uid === f.uid;})[0]
: pick(r.deck.filter(function (c) { var d = cardDefOf(c.id); return d && d.rarity === 'starter';})) || pick(r.deck);
if (target && removeCard(target.uid).ok) out.push('Removed');
break;
}
case 'maxHp': r.maxHp += f.n || 0; if ((f.n || 0) > 0) r.hp += f.n; r.hp = Math.min(r.hp, r.maxHp); out.push('Max HP ' + ((f.n || 0) >= 0? '+': '') + (f.n || 0)); break;
case 'damage': r.hp -= f.n || 0; out.push('Lost ' + (f.n || 0) + ' HP'); if (r.hp <= 0) { r.hp = 0; finishRun(false);} break;
case 'blessing': r.nextBattleBuff = { block: f.block || 10, strength: f.strength || 0, energy: f.energy || 0, draw: f.draw || 0}; out.push('Gained a Stellar Blessing (takes effect next battle)'); break;
case 'constellation': r.pendingConstellation = arr(f.attrs).slice(0, 2); out.push('Astral Track preset for next battle'); break;
case 'potionSlot': r.potionSlots = (r.potionSlots || 3) + 1; out.push('Potion slots +1'); break;
default: out.push('A mysterious power surges');
}
return out;
}
function chooseEvent(idx) {
var ev = S.event, r = S.run;
if (!ev || ev.resolved) return { ok: false, reason: 'Event has ended'};
var def = byId(D().events, ev.defId);
var choice = def && arr(def.choices)[idx];
if (!choice) return { ok: false, reason: 'Option does not exist'};
if (choice.costGold && r.gold < choice.costGold) return { ok: false, reason: 'Not enough gold'};
if (choice.costGold) spendGold(choice.costGold);
var texts = [];
arr(choice.fx).forEach(function (f) { texts = texts.concat(applyRunFx(f, def.cn || def.name));});
ev.resolved = true;
ev.result = texts.join('; ') || choice.result || 'The stars remain silent.';
r.eventsSeen.push(def.id); r.stats.events++;
metaSet('eventsDone', def.id);
chronicle('Event: ' + ev.result);
sfx('event'); checkAchievements(); saveRun();
return { ok: true, result: ev.result};
}
function openTreasure() {
var p = S.pending, r = S.run;
if (!p || p.kind!== 'treasure') return { ok: false, reason: 'No treasure chest'};
if (p.opened) return { ok: false, reason: 'Chest already opened'};
p.opened = true;
var tier = p.tier || 'normal';
var gold = tier === 'legend'? ri(90, 140): tier === 'fine'? ri(50, 85): ri(25, 50);
gainGold(gold, 'Treasure Chest');
var rid = randomRelicId(tier === 'legend');
var gotRelic = rid? gainRelic(rid): false;
var pid = rnd() < 0.6? randomPotionId(): null;
var gotPotion = pid? gainPotion(pid): false;
p.result = { gold: gold, relic: gotRelic? rid: null, potion: gotPotion? pid: null, tier: tier};
sfx('treasure'); checkAchievements(); saveRun();
return { ok: true, result: p.result};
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
var rep = pick(rewardPool()); if (!rep) return { ok: false, reason: 'No card available to transform'};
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
out.text = applyRunFx({ k: 'damage', n: 8}, 'Temple').concat(applyRunFx({ k: 'relic', boss: true}, 'Temple')).join('; ');
} else return { ok: false, reason: 'Unknown temple action'};
} else if (p.kind === 'observatory') {
if (action === 'constellation') {
var attrs = ATTRS.filter(function (a) { return a === arg;});
r.pendingConstellation = [attrs[0] || 'astral', attrs[0] || 'astral'];
out.text = 'Preset two Astral Track slots for next battle';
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
metaStat(win? 'wins': 'losses');
if (win) {
S.meta.stats.winsByChar = S.meta.stats.winsByChar || {};
S.meta.stats.winsByChar[charCls()] = (S.meta.stats.winsByChar[charCls()] || 0) + 1;
S.meta.stats.maxAscensionWin = Math.max(S.meta.stats.maxAscensionWin || 0, r.ascension || 0);
S.meta.unlocks.ascension = Math.max(S.meta.unlocks.ascension || 0, Math.min(10, (r.ascension || 0) + 1));
if (r.mode === 'daily') S.meta.stats.dailyBest = Math.max(S.meta.stats.dailyBest || 0, score);
if (r.deck.length <= 12) metaStat('smallDeckWins');
if (r.deck.length >= 35) metaStat('bigDeckWins');
if (!r.stats.shopSpent) metaStat('frugalWins');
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
var out = { total: 0, types: {}, attrs: {}, rarities: {}, avgCost: 0, upgraded: 0, tags: []};
if (!r) return out;
var costSum = 0;
r.deck.forEach(function (inst) {
var def = cardDefOf(inst.id); if (!def) return;
out.total++;
out.types[def.type] = (out.types[def.type] || 0) + 1;
out.attrs[def.attr || 'none'] = (out.attrs[def.attr || 'none'] || 0) + 1;
out.rarities[def.rarity] = (out.rarities[def.rarity] || 0) + 1;
costSum += Math.max(0, def.cost || 0);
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
if (res) hints.push('Playing a ' + def.attr + ' card can trigger it');
}
});
}
var lowest = aliveEnemies().sort(function (x, y) { return x.hp - y.hp;})[0];
var bestDmg = 0;
b.hand.forEach(function (inst) {
if (canPlay(inst).ok) cardFx(inst).forEach(function (f) { if (f.k === 'dmg') bestDmg = Math.max(bestDmg, f.n * (f.hits || 1));});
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
r.chapter = 3; r.map = genMap(3);
startBattle('boss', {});
enrichBattleForShot();
return S;
}
// default: battle
var first = availableNodes()[0];
if (first) { first.type = 'battle'; enterNode(first.id);}
else startBattle('battle', {});
if (S.battle && S.battle.enemies.length < 2) {
var extra = makeEnemy(pick(chapterPool('normal')), 'normal', false);
extra.intent = chooseIntent(extra);
S.battle.enemies.push(extra);
}
enrichBattleForShot();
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
var res = playCard(bestIdx, target && target.uid, def2.attr === 'wild' ? 'solar' : undefined);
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
AR.Engine = {
init: init, saveMeta: saveMeta, saveRun: saveRun, loadRun: loadRun, hasSave: hasSave, clearRun: clearRun,
exportSave: exportSave, importSave: importSave,
newRun: newRun, customRun: customRun, dailySeed: dailySeed,
genMap: genMap, availableNodes: availableNodes, enterNode: enterNode, leaveRoom: leaveRoom,
startBattle: startBattle, cardDef: cardDef, cardCost: cardCost, canPlay: canPlay,
playCard: playCard, endTurn: endTurn, usePotion: usePotion, drawCards: drawCards,
resonanceFor: resonanceFor, previewResonance: previewResonance, possibleResonances: possibleResonances,
resonances: RESONANCES,
genReward: genReward, claimRewardGold: claimRewardGold, takeRewardCard: takeRewardCard,
takeRewardRelic: takeRewardRelic, claimRewardPotion: claimRewardPotion,
skipReward: skipReward, finishReward: finishReward,
addCardToDeck: addCardToDeck, removeCard: removeCard, upgradeCard: upgradeCard,
gainRelic: gainRelic, gainPotion: gainPotion, gainGold: gainGold,
genShop: genShop, buy: buy, shopService: shopService, shopDiscount: shopDiscount,
campAction: campAction, restHeal: restHeal, smithUpgrade: smithUpgrade, meditate: meditate,
chooseEvent: chooseEvent, openTreasure: openTreasure, specialAction: specialAction,
nextChapter: nextChapter, finishRun: finishRun, checkAchievements: checkAchievements,
achievementProgress: achievementProgress, buildStats: buildStats,
growthStage: function () { return updateGrowth(false); }, updateGrowth: updateGrowth,
tacticalHints: tacticalHints, intentSummary: intentSummary,
shotSetup: shotSetup, simulate: simulate, simulateRun: simulateRun,
// helpers UI may use for tooltips / previews
charCls: charCls, scaling: scaling, aliveEnemies: aliveEnemies, enemyByUid: enemyByUid,
rewardPool: rewardPool, rollRewardCards: rollRewardCards
};
})();
