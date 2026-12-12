# ASTRAL REQUIEM — Asset Catalogue

Every visual and audio asset in this game is **generated at runtime, locally**:
art is procedural inline SVG built by `game/src/art.js`, audio is synthesized
with Web Audio by `game/src/audio.js`. There are no image files, no font files,
no audio files and **zero network requests** — `game/` runs fully offline.
Because the art is vector, every asset below is resolution-independent: the
"design size" is the SVG viewBox it is drawn on, and it renders losslessly at
any display size (16 px favicon to 1912×909 acceptance renders).

## Visual assets (`game/src/art.js`, API `AR.Art`)

| Category | Count | Generator | Design size (viewBox) | Notes |
|---|---:|---|---|---|
| Logo / title emblem | 1 | `logo()` | 640×300 | Crown, broken moon, orbit ring, wordmark |
| Hero portraits | 4 classes × 4 growth stages = 16 | `hero(charId, growthStage)` | 200×260 | Dawn Sentinel, Lunar Weaver, Void Harbinger, Verdant Oracle; stage 2 gold charms, stage 3 aura + orbiting stars, stage 4 particle trail |
| Enemy figures | 32 | `enemy(def, opts)` | 200×220 | 8 per chapter (6 normal + 2 elite), one distinct body per enemy, darkened with ember-red eyes |
| Boss figures | 8 | `enemy(def, {boss, phase})` | 200×220, shown +15% larger than round-4 size in battle | 2 per chapter, phase variants, enlarged crown + spike halo |
| NPC portraits | 12 | `npc(def)` | 200×260 | One distinct portrait per NPC |
| Summon figures | 2 | `summonArt(id)` | 100×100 | Verdant Oracle seed summons |
| Card illustrations | 60 | `cardArt(card)` | 200×120 | One themed illustration per card (12 per class incl. common pool) |
| Relic icons | 28 | `relicIcon(relic)` | 100×100 | 24 relics + 4 class starters, each with its own silhouette (crown, coin, clock, blade, …) and rotating plaque shape |
| Potion icons | 10 | `potionIcon(potion)` | 100×100 | 6 common + 4 class potions, distinct bottle shapes |
| Battle scenes | 8 | `scene(chapter, boss, phase)` | 1600×900 | 4 chapters × (normal + boss arena); layered sky, constellations, architecture, banners, candles, floor |
| Attribute icons | 7 | `attrIcon(attr)` | 100×100 | Solar, Lunar, Void, Nature, Astral, Wild, None |
| Status icons | 20 | `statusIcon(id)` | 100×100 | One glyph per status effect |
| Intent icons | 1 generator | `intentIcon(intent)` | 100×100 | Attack / multi / block / buff / debuff / summon / special variants |
| Map node icons | 12 | `nodeIcon(type)` | 100×100 | Battle, elite, event, shop, camp, treasure, boss, smith, alchemy, shrine, observatory, rift (+ start) |
| Achievement medallions | 40 | `achievementIcon(ach, done)` | 100×100 | One semantic shape + colour per achievement, locked state desaturated |
| UI glyphs | 1 generator | `icon(name, color)` | 100×100 | Swords, shields, coins, potions, map, gear, eye, crown, … used across every panel |
| Frame ornament | 1 | `frameOrnament(color)` | 100×100 | Four-corner celestial frame |

Determinism: every generator is seeded from the asset id, so the same card /
enemy / relic always draws the identical figure; gradient ids are unique per
instance, so dozens of figures can share one screen without collisions.

## Interface assets (`game/style.css`, `game/index.html`)

| Category | Count | Where | Notes |
|---|---:|---|---|
| Custom cursors | 6 | `style.css` `:root` (`--cur-star/hand/card/node/target/off`) | Inline SVG data URIs: star pointer (default), gauntlet hand (buttons), card fan (cards), compass pin (map nodes), red reticle (enemies), crossed pointer (disabled) |
| Favicon / app icon | 1 SVG master, 4 declared sizes | `index.html` `<link rel="icon">` 16×16 + 32×32, `apple-touch-icon` 180×180, web-app manifest icon 16/32/180/512 | Vector master scales losslessly to every size; manifest is an inline `data:` URI, still zero network |
| Resonance trigger FX | 16 | `ui.js` `RESO_FX` + `style.css` `.reso-fx` | One colour + glyph identity per constellation resonance: expanding halo rings, conic light rays, big icon, name banner, combo attribute chips; 1.2 s, non-blocking |
| Loading / tutorial art | — | `ui.js` + `style.css` | Orbit-ring loading animation, battle tutorial overlay, 3-step first-entry map tutorial |

## Audio assets (`game/src/audio.js`, API `AR.Audio`)

| Category | Count | Notes |
|---|---:|---|
| Procedural SFX | 37 | Click, hover, card play/draw/discard/exhaust, hits, block, heal, gold, relic, potion, resonance (normal + rare), boss phase, victory/defeat, … all synthesized, no samples |
| Generative music | 1 engine, 4 chapter modes + boss variant | Modal ambient loop that changes scale/tempo per chapter; boss fights add percussion and raise tempo. (Audio is the lowest-priority system by design; this exceeds the agreed fallback of 1 ambient track + ~10–14 SFX.) |

## Data-driven content (`game/src/data.js`, API `AR.DATA`)

4 classes · 60 cards · 28 relics (24 + 4 starters) · 10 potions · 32 enemies ·
8 bosses · 10 events · 12 NPCs · 20 statuses · 16 resonances · 4 chapters ·
40 achievements · 7 blessings · 3 difficulties · 11 ascension levels.
The curated-selection record (`AR.DATA.selected`) documents which entries of
the original design brief were kept at the reduced counts.

## Screenshots (`screenshots/`, recipe in `shots.json`)

4 submitted renders at 1280×720 (battle cover, title, map, boss), each
≤ 256 KiB. `shots.json` lists the query for each plus extra sizes
(1912×909 acceptance, 1920×1080, 1366×768, 1024×768) and extra screens
(char select, shop, event, reward, camp, codex, achievements, resonance FX,
growth stage 4, map tutorial) that the same `?shot=` mode renders.

## File inventory

| File | Role |
|---|---|
| `game/index.html` | Page shell, favicon/manifest, asset summary comment |
| `game/style.css` | All layout, panels, cursors, FX animations |
| `game/src/data.js` | Content definitions (cards, relics, enemies, …) |
| `game/src/art.js` | Procedural SVG generators (table above) |
| `game/src/audio.js` | Web Audio SFX + generative music |
| `game/src/engine.js` | Game rules, map/battle/reward generation, saves |
| `game/src/ui.js` | Every screen, HUD, tutorials, resonance FX |
| `main.ts` | make.fun hand-in: copies `game/` + `screenshots/` + this catalogue into the output and writes `dossier.json` |
| `serve.ts` | Local static server (`node serve.ts`) |
| `tests.cjs` | Headless test suite (74 checks) |
| `shots.json` | Screenshot recipe and size matrix |
| `ASSETS.md` | This catalogue |
