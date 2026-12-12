// ASTRAL REQUIEM automated tests: content counts (quantity-override contract),
// core loop (run/map/battle/resonance/shop/camp/event), save round-trip.
// Run: node tests.cjs
global.window = global;
global.localStorage = {
  _d: {},
  getItem(k) { return Object.prototype.hasOwnProperty.call(this._d, k) ? this._d[k] : null; },
  setItem(k, v) { this._d[k] = String(v); },
  removeItem(k) { delete this._d[k]; }
};
const fs = require('fs');
const base = __dirname + '/game/src/';
['data.js', 'art.js', 'audio.js', 'engine.js'].forEach(f => eval(fs.readFileSync(base + f, 'utf8')));
const D = AR.DATA, E = AR.Engine;
let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; } else { fail++; console.log('FAIL:', name, extra === undefined ? '' : extra); }
}

// Content counts
check('4 chars', D.chars.length === 4);
check('60 cards', D.cards.length === 60, D.cards.length);
for (const cls of ['dawn', 'lunar', 'void', 'verdant', 'common'])
  check('12 cards ' + cls, D.cards.filter(c => c.cls === cls).length === 12);
check('24 relics + 4 starter', D.relics.filter(r => r.cat !== 'starter').length === 24 &&
  D.relics.filter(r => r.cat === 'starter').length === 4, D.relics.length);
check('10 potions', D.potions.length === 10);
check('32 enemies', D.enemies.length === 32);
for (let ch = 1; ch <= 4; ch++)
  check('chapter ' + ch + ' 6 normal + 2 elite',
    D.enemies.filter(e => e.chapter === ch && e.tier === 'normal').length === 6 &&
    D.enemies.filter(e => e.chapter === ch && e.tier === 'elite').length === 2);
check('8 bosses', D.bosses.length === 8);
check('10 events', D.events.length === 10);
check('12 npcs', D.npcs.length === 12);
check('20 statuses', Object.keys(D.statuses).length === 20, Object.keys(D.statuses).length);
check('16 resonances', D.resonances.length === 16);
check('4 chapters', D.chapters.length === 4);
check('achievements >= 32', D.achievements.length >= 32, D.achievements.length);
check('unique card ids', new Set(D.cards.map(c => c.id)).size === 60);
check('every card has upgrade + flavor + art', D.cards.every(c => c.up && c.up.fx && c.flavor && c.art));
check('verdant has both summons', D.cards.some(c => JSON.stringify(c.fx).includes('forest')) &&
  D.cards.some(c => JSON.stringify(c.fx).includes('guardian')));
check('common has wild/status/curse/corrupted',
  D.cards.some(c => c.attr === 'wild') && D.cards.some(c => c.type === 'status') &&
  D.cards.some(c => c.type === 'curse') && D.cards.some(c => c.rarity === 'corrupted'));
check('all five attributes present', ['solar', 'lunar', 'void', 'nature', 'astral']
  .every(a => D.cards.filter(c => c.attr === a).length >= 5));

// Art smoke: every entity renders distinct SVG
const enemySvgs = D.enemies.concat(D.bosses).map(e => AR.Art.enemy(e, { boss: !!e.phaseAt }));
check('40 enemy/boss svgs distinct', new Set(enemySvgs).size === 40, new Set(enemySvgs).size);
check('12 npc svgs distinct', new Set(D.npcs.map(n => AR.Art.npc(n))).size === 12);
check('60 card arts distinct', new Set(D.cards.map(c => AR.Art.cardArt(c))).size === 60);
check('4 heroes distinct', new Set(D.chars.map(c => AR.Art.hero(c.id))).size === 4);
check('8 scenes distinct', new Set([0, 1, 2, 3].flatMap(ch =>
  [AR.Art.scene(ch, false), AR.Art.scene(ch, true)])).size === 8);
check('no NaN in art', enemySvgs.every(s => s.includes('<svg') && !s.includes('NaN')));

// Engine core loop
E.init();
E.newRun({ charId: 'dawn', seed: 20261212 });
check('run created', !!AR.S.run && AR.S.run.hp === 80 && AR.S.run.deck.length === 10);
check('map has boss node', AR.S.run.map.nodes.some(n => n.type === 'boss'));
check('available nodes exist', E.availableNodes().length >= 1);
const first = E.availableNodes()[0];
E.enterNode(first.id);
check('entered a room', !!AR.S.screen);
// Deterministic map for same seed
const mapA = JSON.stringify(AR.S.run.map.nodes.map(n => n.type));
E.newRun({ charId: 'dawn', seed: 20261212 });
check('seed reproduces map', JSON.stringify(AR.S.run.map.nodes.map(n => n.type)) === mapA);

// Battle: play cards, end turns, resonance table
E.newRun({ charId: 'lunar', seed: 777 });
E.startBattle('battle');
check('battle hand 5', AR.S.battle.hand.length === 5, AR.S.battle.hand.length);
check('battle energy 3', AR.S.battle.energy === 3);
check('enemies have intents', AR.S.battle.enemies.every(e => e.intent));
let guard = 0;
while (!AR.S.battle.over && guard++ < 40) {
  let played = true;
  while (played && !AR.S.battle.over) {
    played = false;
    for (let i = 0; i < AR.S.battle.hand.length; i++) {
      const inst = AR.S.battle.hand[i];
      if (E.canPlay(inst).ok) {
        const def = E.cardDef(inst);
        const target = AR.S.battle.enemies.find(e => e.hp > 0);
        const r = E.playCard(i, target && target.uid, def.attr === 'wild' ? 'solar' : undefined);
        if (r && r.ok) { played = true; break; }
      }
    }
  }
  if (!AR.S.battle.over) E.endTurn();
}
check('battle resolves win or lose', !!AR.S.battle.over, 'turns=' + guard);
for (const combo of [['solar','solar','solar'],['lunar','lunar','lunar'],['void','void','void'],
  ['nature','nature','nature'],['astral','astral','astral'],['solar','lunar','void'],
  ['lunar','lunar','solar'],['solar','solar','lunar'],['void','void','astral'],
  ['nature','nature','solar'],['astral','solar','astral'],['void','lunar','void'],
  ['nature','lunar','nature'],['solar','astral','solar'],['lunar','void','lunar']]) {
  const r = E.resonanceFor(combo);
  check('resonance ' + combo.join('+'), !!r && r.id !== 'harmony', r && r.id);
}
check('harmony fallback', E.resonanceFor(['solar', 'nature', 'void']).id === 'harmony');

// All four classes can start and battle
for (const ch of D.chars) {
  E.newRun({ charId: ch.id, seed: 42 });
  E.startBattle('elite');
  check(ch.id + ' elite battle starts', AR.S.battle.enemies.length >= 1 && AR.S.battle.hand.length >= 5);
}
// Boss battle + phases
E.newRun({ charId: 'void', seed: 99 });
E.startBattle('boss');
check('boss battle', AR.S.battle.enemies.some(e => e.boss));

// Simulate sanity (not balance sampling)
let wins = 0;
for (let s = 1; s <= 20; s++) { const r = E.simulate(s, 30); if (r && (r.win || r.over === 'win')) wins++; }
check('simulate runs 20 seeds', wins >= 0, 'wins=' + wins);

// Save round-trip
E.newRun({ charId: 'verdant', seed: 1234 });
E.saveRun();
const goldBefore = AR.S.run.gold;
AR.S.run = null;
check('loadRun restores', E.loadRun() && AR.S.run && AR.S.run.gold === goldBefore);
const exported = E.exportSave();
check('export/import save', typeof exported === 'string' && E.importSave(exported) !== false);
check('import rejects garbage', E.importSave('not json{{{').ok === false && E.importSave('{}').ok === false);

// Shot setups construct rich real states
for (const kind of ['battle', 'title', 'map', 'char', 'shop', 'event', 'boss']) {
  E.shotSetup(kind);
  check('shotSetup ' + kind, !!AR.S.screen, AR.S.screen);
}
E.shotSetup('battle');
check('shot battle hand 6 + constellation 2', AR.S.battle.hand.length === 6 &&
  AR.S.battle.constellation.length === 2,
  AR.S.battle.hand.length + '/' + AR.S.battle.constellation.length);

console.log(pass + ' pass / ' + fail + ' fail');
process.exit(fail ? 1 : 0);
