# deckbuilder-game

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hirokazusawano3/deckbuilder-game/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hirokazusawano3/deckbuilder-game/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# ⚒ SCRAPFORGE — Salvo of the Sunken Foundry

A complete roguelike deckbuilder that plays offline in a desktop browser from its own files.

**The twist:** every enemy you kill is melted down into **Scrap**, and between fights you
**forge that scrap into brand-new cards of the fallen enemy's element**. Your deck is quite
literally built from the bodies of the foundry's guardians — no two runs forge the same deck.

## The numbers

- **67 distinct cards** across 4 elements (Ember, Volt, Frost, Toxin) plus salvage basics —
  every one upgradeable, so **134 card forms**; attacks, skills and 11 persistent powers
- **30 enemies**: 21 normals, 6 elites, **3 bosses** with half-health enrage phases
- **24 relics**, **16 events** with real choices, **8 potions**, shops, campfires, treasure vaults
- **3 acts × 16 floors** on a branching map with visible roads to the boss
- **8 interacting statuses**: Burn (never fades), Poison (rots and decays), Chill (6 stacks
  freeze an enemy solid), Shock (discharges into your attacks), Vulnerable, Weak, Frail, Strength
- **Seeded runs** — the same seed replays the same foundry; a daily seed on the title screen
- A full **run-statistics screen**: damage dealt, biggest hit, cards forged, floors climbed, and 16 more

## How to play

Open `game/index.html` in a desktop browser (or `node serve.ts` and visit
http://localhost:8080). Click a card, then its target; enemy intents above their heads show
exactly what is coming. Keys 1–9 play cards, E ends the turn. Kills drop Gold (shops) and
Scrap (the forge). Beat each act's boss to descend; beat the Crucible in Act III to win.
Death is permanent — the foundry melts your deck down for parts.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output and
  writes the dossier with the vendored `buildDossier`
- `game/index.html` + `game/style.css` — the page and the neon scrap-foundry look
- `game/src/` — one file per job: `cards.js` (the 67-card library), `enemies.js` (the
  30-enemy bestiary and encounter tables), `relics.js`, `events.js`, `potions.js`,
  `combat.js` (the combat engine), `state.js` (runs, maps, rewards, the forge economy),
  `render.js` (every screen), `rng.js` (seeded randomness), `audio.js` (synthesized sfx),
  `main.js` (screens, input, screenshot staging, a self-playing verification bot)
- `screenshots/` — real renders of the game running: combat, the map, the shop, the victory statistics

MIT licensed.
