// state.js — the run: everything SCRAPFORGE remembers between rooms.
//
// A run holds the player's health, Gold and Scrap, the deck (card
// instances { uid, id, upgraded }), relics, potion belt, the current
// act's branching map, and the statistics the end screen reports.
// This file also generates maps, encounters, card rewards and shop
// stock, and provides the fx helpers the events in events.js use.

import { makeStream } from "./rng.js";
import { CARDS, CARD_MAP, STARTER_DECK, poolByRarity } from "./cards.js";
import { ENCOUNTERS } from "./enemies.js";
import { RELICS, RELIC_MAP } from "./relics.js";
import { POTIONS, POTION_MAP } from "./potions.js";

let uidCounter = 1;
export function makeCard(id, upgraded = false) {
  return { uid: uidCounter++, id, upgraded };
}

export const FORGE_COST = 40;
export const FORGE_UPGRADE_COST = 55;
export const REMOVE_COST = 75;

export function newRun(seed) {
  const rng = makeStream(`run:${seed}`);
  const run = {
    seed,
    rng,
    act: 1,
    hp: 80,
    maxHp: 80,
    gold: 85,
    scrap: 20,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [],
    potions: [null, null, null],
    map: null,
    currentNodeId: null,
    availableIds: [],
    forged: 0,
    stats: {
      damageDealt: 0, damageTaken: 0, cardsPlayed: 0, enemiesKilled: 0,
      elitesKilled: 0, bossesKilled: 0, goldEarned: 0, scrapForged: 0,
      floorsClimbed: 0, turnsTaken: 0, biggestHit: 0, combatsWon: 0,
      cardsForged: 0, cardsRemoved: 0, cardsUpgraded: 0, potionsUsed: 0,
      relicsFound: 0, eventsSeen: 0,
    },
  };
  run.map = generateMap(run, 1);
  run.availableIds = run.map.rows[0].map((n) => n.id);
  return run;
}

// ---------------- the map ----------------

const ROWS = 15; // floors 0..14, then the boss at row 15
const LANES = 4;

function nodeType(act, row, rng) {
  if (row === 0) return "combat";
  if (row === 4) return "treasure";
  if (row === 13) return "campfire";
  if (row === 14) return rng.weighted([["elite", 3], ["combat", 4]]);
  const table = [["combat", 45], ["event", 21], ["shop", 6], ["campfire", 5], ["treasure", 3]];
  if (row >= 5) table.push(["elite", 8]);
  return rng.weighted(table);
}

/** A branching map of 16 rows ending in the act boss. */
export function generateMap(run, act) {
  const rng = makeStream(`map:${run.seed}:${act}`);
  const rows = [];
  let id = 0;
  for (let row = 0; row < ROWS; row++) {
    const count = row === 0 ? rng.int(2, 3) : rng.int(2, 4);
    const cols = rng.sample([0, 1, 2, 3], count).sort((a, b) => a - b);
    rows.push(cols.map((col) => ({
      id: `a${act}n${id++}`,
      act, row, col, type: nodeType(act, row, rng),
      x: (col + 0.5) / LANES + (rng.float() - 0.5) * 0.05,
      y: row,
      next: [], done: false,
    })));
  }
  const boss = { id: `a${act}boss`, act, row: ROWS, col: 1.5, type: "boss", x: 0.5, y: ROWS, next: [], done: false };
  // Edges: each node links to next-row nodes within one lane; then a
  // fix-up pass gives every orphan a parent so the boss is reachable
  // from everywhere and every node can be reached.
  const allRows = [...rows, [boss]];
  for (let r = 0; r < allRows.length - 1; r++) {
    for (const node of allRows[r]) {
      const targets = allRows[r + 1].filter((t) => Math.abs(t.col - node.col) <= 1.01);
      const chosen = targets.length > 0 ? rng.sample(targets, rng.int(1, Math.min(2, targets.length))) : [allRows[r + 1][0]];
      node.next = chosen.map((t) => t.id);
    }
    for (const target of allRows[r + 1]) {
      const hasParent = allRows[r].some((n) => n.next.includes(target.id));
      if (!hasParent) {
        const nearest = [...allRows[r]].sort((a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col))[0];
        if (!nearest.next.includes(target.id)) nearest.next.push(target.id);
      }
    }
  }
  return { act, rows: allRows, bossId: boss.id };
}

export function nodeById(map, id) {
  for (const row of map.rows) for (const n of row) if (n.id === id) return n;
  return null;
}

/** After finishing a node: unlock its children (or end the act). */
export function completeNode(run, nodeId) {
  const node = nodeById(run.map, nodeId);
  if (!node) return;
  node.done = true;
  run.currentNodeId = nodeId;
  run.stats.floorsClimbed++;
  run.availableIds = [...node.next];
}

// ---------------- encounters, rewards, shops ----------------

export function pickEncounter(run, tier) {
  const table = ENCOUNTERS[run.act][tier] ?? ENCOUNTERS[run.act].normal;
  return run.rng.pick(table);
}

function rollRarity(rng, rareBonus = 0) {
  return rng.weighted([["rare", 5 + rareBonus], ["uncommon", 35], ["common", 60]]);
}

/** n card instances offered as a reward (not yet added to the deck). */
export function rollCardRewards(run, n, element = null) {
  const out = [];
  const seen = new Set();
  let guard = 0;
  while (out.length < n && guard++ < 60) {
    const rarity = rollRarity(run.rng, run.act - 1);
    const pool = poolByRarity(rarity, element).filter((id) => !seen.has(id));
    if (pool.length === 0) continue;
    const id = run.rng.pick(pool);
    seen.add(id);
    out.push(makeCard(id));
  }
  return out;
}

/** A relic the run does not own yet, or null when the shelf is bare. */
export function rollRelic(run, rarity = null) {
  const owned = new Set(run.relics);
  const pool = RELICS.filter((r) => !owned.has(r.id) && (rarity === null || r.rarity === rarity));
  if (pool.length === 0) return null;
  if (rarity !== null) return run.rng.pick(pool).id;
  const byRarity = { common: [], uncommon: [], rare: [] };
  for (const r of pool) byRarity[r.rarity].push(r);
  const tier = run.rng.weighted([["common", 50], ["uncommon", 35], ["rare", 15]]);
  const list = byRarity[tier].length > 0 ? byRarity[tier] : pool;
  return run.rng.pick(list).id;
}

export function rollPotion(run) {
  return run.rng.pick(POTIONS).id;
}

export function shopStock(run) {
  const cards = rollCardRewards(run, 5).map((inst) => {
    const def = CARD_MAP[inst.id];
    const base = def.rarity === "rare" ? 155 : def.rarity === "uncommon" ? 74 : 52;
    return { kind: "card", inst, price: Math.round(base * (0.9 + run.rng.float() * 0.2)), sold: false };
  });
  const relics = [];
  const relicIds = new Set();
  for (let i = 0; i < 2; i++) {
    const id = rollRelic(run);
    if (id && !relicIds.has(id)) {
      relicIds.add(id);
      const r = RELIC_MAP[id];
      relics.push({ kind: "relic", id, price: r.rarity === "rare" ? 300 : r.rarity === "uncommon" ? 200 : 150, sold: false });
    }
  }
  const potions = [0, 1, 2].map(() => {
    const id = rollPotion(run);
    return { kind: "potion", id, price: POTION_MAP[id].price, sold: false };
  });
  return { cards, relics, potions, removal: { kind: "removal", price: REMOVE_COST, sold: false } };
}

// ---------------- fx: helpers for events and rooms ----------------

export function makeFx(run) {
  return {
    heal(run, n) {
      run.hp = Math.min(run.maxHp, run.hp + n);
    },
    hurt(run, n) {
      run.hp -= n;
      run.stats.damageTaken += n;
    },
    gainGold(run, n) {
      run.gold += n;
      run.stats.goldEarned += n;
    },
    loseGold(run, n) {
      run.gold = Math.max(0, run.gold - n);
    },
    gainScrap(run, n) {
      run.scrap += n;
    },
    gainMaxHp(run, n) {
      run.maxHp += n;
    },
    addRandomCard(run, rarity = null, element = null, type = null, upgraded = false) {
      let pool = CARDS.filter((c) => c.rarity !== "starter");
      if (rarity) pool = pool.filter((c) => c.rarity === rarity);
      if (element) pool = pool.filter((c) => c.element === element);
      if (type) pool = pool.filter((c) => c.type === type);
      if (pool.length === 0) return null;
      const def = run.rng.pick(pool);
      run.deck.push(makeCard(def.id, upgraded));
      return upgraded ? `${def.name}+` : def.name;
    },
    removeRandomCard(run, rarities = null) {
      const candidates = run.deck.filter(
        (inst) => rarities === null || rarities.includes(CARD_MAP[inst.id].rarity),
      );
      if (candidates.length === 0) return null;
      const inst = run.rng.pick(candidates);
      run.deck = run.deck.filter((d) => d.uid !== inst.uid);
      run.stats.cardsRemoved++;
      return CARD_MAP[inst.id].name;
    },
    upgradeRandom(run) {
      const candidates = run.deck.filter((inst) => !inst.upgraded);
      if (candidates.length === 0) return null;
      const inst = run.rng.pick(candidates);
      inst.upgraded = true;
      run.stats.cardsUpgraded++;
      return `${CARD_MAP[inst.id].name}+`;
    },
    gainRelic(run, rarity = null) {
      const id = rollRelic(run, rarity);
      if (!id) return "nothing (you own it all)";
      grantRelic(run, id);
      return RELIC_MAP[id].name;
    },
    gainPotion(run, specificId = null) {
      const slot = run.potions.indexOf(null);
      if (slot === -1) return null;
      const id = specificId ?? rollPotion(run);
      run.potions[slot] = id;
      return POTION_MAP[id].name;
    },
  };
}

/** Give a relic, applying the immediate Max HP hooks. */
export function grantRelic(run, id) {
  run.relics.push(id);
  run.stats.relicsFound++;
  if (id === "thick-hide") run.maxHp += 8;
  if (id === "heart-of-ash") run.maxHp += 14;
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

/** The price of forging after the Forge Hammer discount. */
export function forgeCost(run) {
  return Math.max(10, FORGE_COST - (hasRelic(run, "forge-hammer") ? 15 : 0));
}

export function forgeUpgradeCost(run) {
  return Math.max(10, FORGE_UPGRADE_COST - (hasRelic(run, "forge-hammer") ? 15 : 0));
}
