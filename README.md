# astral-requiem-shattered-heavens

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zwq-uestc/astral-requiem-shattered-heavens/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zwq-uestc/astral-requiem-shattered-heavens/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**ASTRAL REQUIEM: The Shattered Heavens** — a complete original roguelike deckbuilder for desktop Chrome, built for make.fun's ["Make the best roguelike deckbuilder game"](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600) bounty. Pure local static files: open `game/index.html` and play fully offline with zero network requests. All artwork is procedural SVG and all audio is procedural Web Audio; there are no image, font or sound assets.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 — or just open game/index.html in Chrome
```

## The game

Seven thrones held the sky. The First Silence shattered them. You are a Starbound, sealing fallen stars, ancient runes and dead gods' memories into cards, crossing four changing realms to reach the heart of the Shattered Heavens.

- **Astral Constellation** — the signature system. Every card carries a stellar attribute (Solar / Lunar / Void / Nature / Astral / Wild); playing cards fills the three-slot star track (Origin → Orbit → Zenith), and the ordered triple triggers one of **16 resonances** — Solar Trinity, Eclipse, Blood Moon, Supernova, Harmony and more. Play order is strategy.
- **4 classes**, each with its own deck, starter relic, passive and resource loop: Dawn Sentinel (Resolve), Lunar Weaver (Echo), Void Harbinger (Entropy), Verdant Oracle (Seeds + two summons).
- **60 cards** (12 per class + 12 common, every one upgradeable with a substantive upgrade), **24 relics + 4 starter relics**, **10 potions**, **20 status effects**.
- **32 enemies** (6 normal + 2 elite per chapter) and **8 bosses** with phases, intents and signature mechanics, across **4 chapters** and **8 battle scenes**.
- **Full run loop**: title → class → difficulty/blessing → seeded branching map → battle/event/shop/camp/treasure/forge/alchemy/shrine → elite → chapter boss → final boss → settlement, unlocks, next run. 10 events, 12 NPCs with real functions, daily challenge, custom expedition, ascension levels, achievements, history, statistics, compendiums for cards/relics/bestiary/constellations.
- **Dense battle console**: 25+ interactive entries and 12 panels around the battlefield — character archive, relic vault, build analysis, statuses, run objectives, chronicle, enemy intents with predicted damage, constellation codex, combat log, battle statistics, tactical notes, four piles, potion belt, energy orb and the star track itself.
- **Procedural everything**: layered SVG heroes, enemies, bosses, NPCs, card illustrations, relics, potion bottles and scenes; generative chapter music and 37 synthesized sound effects; seeded RNG, localStorage saves with export/import.

## Tests

```sh
node tests.cjs
```

Content counts, art distinctness, core loop, all 16 resonances, four classes, boss battle, save round-trip and screenshot-state construction.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=z3pyb600&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
