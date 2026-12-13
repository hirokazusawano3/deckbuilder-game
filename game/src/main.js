// main.js — SCRAPFORGE's conductor: screens, input, and the loop.
//
// One view object holds what is on screen; render.js turns it into
// HTML; every click lands here through data-act attributes. The flow:
// title → map → a room (combat / event / shop / campfire / treasure)
// → rewards with the forge → map … → boss → next act → victory or
// the game-over statistics. URL parameters stage photogenic states
// for the screenshots (?shot=combat|map|shop|stats&seed=7) and drive
// a self-playing verification bot (?auto=1&seed=N[&god=1]).

import { makeStream, dailySeed } from "./rng.js";
import { cardDef, CARD_MAP } from "./cards.js";
import { EVENTS } from "./events.js";
import { RELIC_MAP } from "./relics.js";
import { POTION_MAP } from "./potions.js";
import {
  newRun, generateMap, nodeById, completeNode, pickEncounter, rollCardRewards,
  rollRelic, rollPotion, shopStock, makeFx, grantRelic, hasRelic, forgeCost, forgeUpgradeCost,
} from "./state.js";
import { startCombat, playCard, endTurn, usePotion, effectiveCost } from "./combat.js";
import {
  titleHTML, mapHTML, combatHTML, rewardHTML, shopHTML, eventHTML, campfireHTML,
  treasureHTML, deckOverlayHTML, endHTML, showEvents,
} from "./render.js";
import { sfx, setMuted, isMuted } from "./audio.js";

const app = document.getElementById("app");
const params = new URLSearchParams(location.search);

const view = {
  screen: "title",
  seedText: params.get("seed") ?? "FORGE-1",
  muted: false,
  run: null,
  combat: null,
  selectedUid: null,
  potionSlot: null,
  targeting: false,
  shake: false,
  reward: null,
  shop: null,
  discount: 1,
  event: null,
  eventResult: null,
  treasureRelic: null,
  treasureGold: 0,
  deckMode: null,
  deckReturn: null,
  smithPicks: 0,
  message: null,
  nodeId: null,
};

const fx = () => makeFx(view.run);

// ---------------- rendering ----------------

function render() {
  const run = view.run;
  let html = "";
  switch (view.screen) {
    case "title": html = titleHTML(view); break;
    case "map": html = mapHTML(run, view); break;
    case "combat": html = combatHTML(run, view.combat, view); break;
    case "reward": html = rewardHTML(run, view); break;
    case "shop": html = shopHTML(run, view); break;
    case "event": html = eventHTML(run, view); break;
    case "campfire": html = campfireHTML(run, view); break;
    case "treasure": html = treasureHTML(run, view); break;
    case "victory": case "gameover": html = endHTML(run, view); break;
    default: html = titleHTML(view);
  }
  if (view.deckMode) html += deckOverlayHTML(run, view);
  app.innerHTML = html + '<div id="floaters"></div>';
}

function drainEvents() {
  const combat = view.combat;
  if (!combat) return [];
  const events = combat.events.splice(0, combat.events.length);
  return events;
}

function afterCombatAction() {
  const events = drainEvents();
  render();
  const shake = showEvents(view.combat, events);
  if (shake) {
    view.shake = true;
    render();
    setTimeout(() => { view.shake = false; if (view.screen === "combat") render(); }, 320);
  }
  if (view.combat.phase === "won") {
    sfx.victory();
    setTimeout(showReward, 700);
  } else if (view.combat.phase === "lost") {
    sfx.defeat();
    setTimeout(() => { view.screen = "gameover"; render(); }, 700);
  }
}

// ---------------- run flow ----------------

function startRun(seed) {
  view.run = newRun(seed);
  view.combat = null;
  view.screen = "map";
  view.message = null;
  render();
}

function enterNode(nodeId) {
  const run = view.run;
  const node = nodeById(run.map, nodeId);
  if (!node) return;
  view.nodeId = nodeId;
  view.message = null;
  if (node.type === "combat" || node.type === "elite" || node.type === "boss") {
    const ids = pickEncounter(run, node.type);
    view.combat = startCombat(run, ids, node.type);
    view.selectedUid = null;
    view.targeting = false;
    view.potionSlot = null;
    view.combat.log.push(node.type === "boss" ? "The boss stirs. The foundry holds its breath." : "Enemies approach!");
    drainEvents();
    view.screen = "combat";
    render();
  } else if (node.type === "event") {
    const pool = EVENTS.filter((e) => e.acts === null || e.acts.includes(run.act));
    view.event = run.rng.pick(pool);
    view.eventResult = null;
    run.stats.eventsSeen++;
    view.screen = "event";
    render();
  } else if (node.type === "shop") {
    view.shop = shopStock(run);
    view.discount = hasRelic(run, "merchants-scale") ? 0.8 : 1;
    view.screen = "shop";
    render();
  } else if (node.type === "campfire") {
    view.screen = "campfire";
    render();
  } else if (node.type === "treasure") {
    const relicId = rollRelic(run);
    if (relicId) {
      grantRelic(run, relicId);
      view.treasureRelic = relicId;
      view.treasureGold = hasRelic(run, "treasure-map") ? 40 : 0;
      if (view.treasureGold) { run.gold += view.treasureGold; run.stats.goldEarned += view.treasureGold; }
    } else {
      view.treasureRelic = null;
      view.treasureGold = 100;
      run.gold += 100;
      run.stats.goldEarned += 100;
    }
    view.screen = "treasure";
    render();
  }
}

function finishNode() {
  const run = view.run;
  completeNode(run, view.nodeId);
  view.nodeId = null;
  view.screen = "map";
  render();
}

function showReward() {
  const run = view.run;
  const combat = view.combat;
  const node = nodeById(run.map, view.nodeId);
  const tier = node?.type ?? "combat";
  let gold = combat.lootGold;
  let scrap = combat.lootScrap;
  if (hasRelic(run, "golden-gear")) gold += 12;
  if (hasRelic(run, "blood-vial")) run.hp = Math.min(run.maxHp, run.hp + 2);
  run.gold += gold;
  run.stats.goldEarned += gold;
  run.scrap += scrap;
  run.stats.combatsWon++;
  let relicId = null;
  if (tier === "elite" || tier === "boss") {
    relicId = rollRelic(run);
    if (relicId) grantRelic(run, relicId);
  }
  let potionId = null;
  if (run.rng.chance(0.35)) {
    const slot = run.potions.indexOf(null);
    if (slot !== -1) {
      potionId = rollPotion(run);
      run.potions[slot] = potionId;
    }
  }
  const choiceCount = 3 + (hasRelic(run, "lucky-die") ? 1 : 0);
  view.reward = {
    gold, scrap, relicId, potionId,
    elite: tier === "elite", boss: tier === "boss",
    choices: rollCardRewards(run, choiceCount),
    forgeElements: [...new Set(combat.enemies.map((e) => e.element))],
    canUpgrade: run.deck.some((c) => !c.upgraded),
    message: null,
  };
  view.combat = null;
  view.screen = "reward";
  render();
}

function rewardContinue() {
  const run = view.run;
  const node = nodeById(run.map, view.nodeId);
  const wasBoss = node?.type === "boss";
  finishNode();
  if (wasBoss) {
    if (run.act >= 3) {
      view.screen = "victory";
      sfx.victory();
      render();
    } else {
      run.act++;
      run.map = generateMap(run, run.act);
      run.currentNodeId = null;
      run.availableIds = run.map.rows[0].map((n) => n.id);
      view.screen = "map";
      render();
    }
  }
}

// ---------------- combat input ----------------

function tryPlaySelected(targetIdx) {
  const combat = view.combat;
  if (view.potionSlot !== null) {
    if (usePotion(combat, view.potionSlot, targetIdx)) sfx.play();
    view.potionSlot = null;
    view.targeting = false;
    afterCombatAction();
    return;
  }
  if (view.selectedUid !== null) {
    if (playCard(combat, view.selectedUid, targetIdx)) sfx.play();
    view.selectedUid = null;
    view.targeting = false;
    afterCombatAction();
  }
}

function clickCard(uid) {
  const combat = view.combat;
  if (!combat || combat.phase !== "player") return;
  const inst = combat.hand.find((c) => c.uid === uid);
  if (!inst) return;
  const def = cardDef(inst);
  if (combat.player.energy < effectiveCost(combat, inst)) { sfx.click(); return; }
  if (def.target === "enemy") {
    if (view.selectedUid === uid) {
      view.selectedUid = null;
      view.targeting = false;
    } else {
      view.selectedUid = uid;
      view.potionSlot = null;
      view.targeting = true;
      sfx.click();
    }
    render();
  } else {
    view.selectedUid = null;
    view.targeting = false;
    if (playCard(combat, uid, -1)) sfx.play();
    afterCombatAction();
  }
}

function clickPotion(slot) {
  const combat = view.combat;
  if (!combat || combat.phase !== "player") return;
  const id = view.run.potions[slot];
  if (!id) return;
  const def = POTION_MAP[id];
  if (def.target === "enemy") {
    view.potionSlot = view.potionSlot === slot ? null : slot;
    view.selectedUid = null;
    view.targeting = view.potionSlot !== null;
    render();
  } else {
    if (usePotion(combat, slot, -1)) sfx.play();
    afterCombatAction();
  }
}

// ---------------- global click handling ----------------

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]");
  if (!el) return;
  const act = el.dataset.act;
  const run = view.run;
  switch (act) {
    case "start": {
      const input = document.getElementById("seed-input");
      const seed = (input?.value ?? "").trim() || "FORGE-1";
      sfx.click();
      startRun(seed);
      break;
    }
    case "daily": startRun(dailySeed()); break;
    case "restart": startRun(run.seed); break;
    case "title": view.screen = "title"; view.run = null; render(); break;
    case "mute":
      view.muted = !isMuted();
      setMuted(view.muted);
      render();
      break;
    case "node": sfx.click(); enterNode(el.dataset.id); break;
    case "card": clickCard(Number(el.dataset.uid)); break;
    case "enemy": tryPlaySelected(Number(el.dataset.idx)); break;
    case "potion": clickPotion(Number(el.dataset.slot)); break;
    case "endturn":
      if (view.combat?.phase === "player") {
        view.selectedUid = null;
        view.targeting = false;
        view.combat.log.push(`— Turn ${view.combat.turn + 1} —`);
        endTurn(view.combat);
        sfx.click();
        afterCombatAction();
      }
      break;
    case "deck":
      view.deckMode = "view";
      view.deckReturn = null;
      render();
      break;
    case "deck-close": {
      const back = view.deckReturn;
      view.deckMode = null;
      view.deckReturn = null;
      if (back === "camp-smith") view.screen = "campfire";
      render();
      break;
    }
    case "deck-pick": {
      const uid = Number(el.dataset.uid);
      const inst = run.deck.find((c) => c.uid === uid);
      if (!inst) break;
      if (view.deckMode === "upgrade") {
        inst.upgraded = true;
        run.stats.cardsUpgraded++;
        sfx.forge();
        view.smithPicks--;
        view.deckMode = null;
        if (view.deckReturn === "camp-smith") {
          if (view.smithPicks > 0) {
            view.deckMode = "upgrade";
            view.message = `The Apron hums: ${view.smithPicks} upgrade left.`;
            render();
          } else {
            view.deckReturn = null;
            finishNode();
          }
        } else render();
      } else if (view.deckMode === "remove") {
        run.deck = run.deck.filter((c) => c.uid !== uid);
        run.stats.cardsRemoved++;
        sfx.click();
        view.deckMode = null;
        if (view.deckReturn === "shop") {
          view.shop.removal.sold = true;
          view.deckReturn = null;
          view.screen = "shop";
        }
        render();
      }
      break;
    }
    case "reward-card": {
      const inst = view.reward.choices.find((c) => c.uid === Number(el.dataset.uid));
      if (inst) {
        run.deck.push(inst);
        view.reward.choices = [];
        view.reward.message = `${CARD_MAP[inst.id].name} added to your deck.`;
        sfx.coin();
        render();
      }
      break;
    }
    case "forge-card": {
      const cost = forgeCost(run);
      if (run.scrap < cost) break;
      run.scrap -= cost;
      run.stats.scrapForged += cost;
      run.stats.cardsForged++;
      const forged = rollCardRewards(run, 1, el.dataset.el)[0];
      if (forged) {
        run.deck.push(forged);
        view.reward.message = `⚒ Forged ${CARD_MAP[forged.id].name} from the fallen's ${el.dataset.el} scrap!`;
        if (hasRelic(run, "philosophers-stone")) { run.gold += 10; run.stats.goldEarned += 10; }
        sfx.forge();
        render();
      }
      break;
    }
    case "forge-upgrade": {
      const cost = forgeUpgradeCost(run);
      if (run.scrap < cost) break;
      const result = fx().upgradeRandom(run);
      if (result) {
        run.scrap -= cost;
        run.stats.scrapForged += cost;
        view.reward.message = `⚒ The forge sings: ${result}.`;
        view.reward.canUpgrade = run.deck.some((c) => !c.upgraded);
        sfx.forge();
        render();
      }
      break;
    }
    case "reward-continue": sfx.click(); rewardContinue(); break;
    case "shop-buy": {
      const item = view.shop[el.dataset.kind][Number(el.dataset.idx)];
      const price = Math.round(item.price * view.discount);
      if (!item || item.sold || run.gold < price) break;
      if (item.kind === "card") { run.deck.push(item.inst); view.message = `${CARD_MAP[item.inst.id].name} bought.`; }
      if (item.kind === "relic") { grantRelic(run, item.id); view.message = `${RELIC_MAP[item.id].name} bought.`; }
      if (item.kind === "potion") {
        const slot = run.potions.indexOf(null);
        if (slot === -1) break;
        run.potions[slot] = item.id;
        view.message = `${POTION_MAP[item.id].name} bought.`;
      }
      run.gold -= price;
      item.sold = true;
      sfx.coin();
      render();
      break;
    }
    case "shop-remove": {
      const price = Math.round(view.shop.removal.price * view.discount);
      if (view.shop.removal.sold || run.gold < price) break;
      run.gold -= price;
      view.deckMode = "remove";
      view.deckReturn = "shop";
      render();
      break;
    }
    case "leave": sfx.click(); finishNode(); break;
    case "event-choice": {
      const choice = view.event.choices[Number(el.dataset.idx)];
      view.eventResult = choice.apply(run, fx());
      sfx.click();
      if (run.hp <= 0) {
        view.screen = "gameover";
        render();
      } else render();
      break;
    }
    case "camp": {
      const kind = el.dataset.kind;
      if (kind === "rest") {
        fx().heal(run, Math.floor(run.maxHp * 0.3));
        sfx.click();
        finishNode();
      } else if (kind === "stoke") {
        run.scrap += 25;
        sfx.forge();
        finishNode();
      } else if (kind === "smith") {
        view.smithPicks = hasRelic(run, "smiths-apron") ? 2 : 1;
        view.deckMode = "upgrade";
        view.deckReturn = "camp-smith";
        render();
      }
      break;
    }
  }
});

document.addEventListener("keydown", (e) => {
  if (view.screen !== "combat" || !view.combat) return;
  if (e.key === "e" || e.key === "E") {
    document.querySelector('[data-act="endturn"]')?.click();
    return;
  }
  const n = Number(e.key);
  if (Number.isInteger(n) && n >= 1 && n <= 9) {
    const inst = view.combat.hand[n - 1];
    if (inst) clickCard(inst.uid);
  }
});

// ---------------- staged states for screenshots ----------------

function stageCombat(seed) {
  const run = newRun(seed);
  run.act = 2;
  run.hp = 58;
  run.gold = 142;
  run.scrap = 87;
  for (const id of ["whetstone", "ember-charm", "scrap-magnet"]) grantRelic(run, id);
  run.potions = ["fire-flask", "heal-tonic", null];
  for (const [id, up] of [["wildfire", false], ["dynamo", false], ["blizzard", false], ["shatter", true], ["surge", false], ["glacial-guard", false], ["zap", false], ["catalyst", false]]) {
    run.deck.push({ uid: 900 + run.deck.length, id, upgraded: up });
  }
  view.run = run;
  const combat = startCombat(run, ["galvanic-monk", "frost-wisp", "storm-crow"], "normal");
  combat.turn = 3;
  combat.player.block = 8;
  const [monk, wisp, crow] = combat.enemies;
  monk.hp = 19; monk.statuses.burn = 3; monk.statuses.poison = 2;
  wisp.hp = 12; wisp.statuses.chill = 4;
  crow.hp = 21; crow.statuses.shock = 2;
  combat.player.powers["dynamo"] = 1;
  combat.hand = [
    { uid: 501, id: "wildfire", upgraded: false },
    { uid: 502, id: "shatter", upgraded: true },
    { uid: 503, id: "zap", upgraded: false },
    { uid: 504, id: "glacial-guard", upgraded: false },
    { uid: 505, id: "surge", upgraded: false },
  ];
  combat.log.push("Turn 1 — Frost Wisp frays your guard. Dynamo hums online.");
  combat.log.push("Turn 2 — Wildfire brewing. The Monk is burning nicely.");
  combat.log.push("— Turn 3 —");
  view.combat = combat;
  drainEvents();
  view.screen = "combat";
  render();
}

function stageMap(seed) {
  const run = newRun(seed);
  run.act = 2;
  run.hp = 63;
  run.gold = 171;
  run.scrap = 64;
  for (const id of ["whetstone", "scrap-magnet", "energy-cell"]) grantRelic(run, id);
  run.potions = ["fire-flask", null, "swift-draught"];
  run.map = generateMap(run, 2);
  // Walk a believable path up the first six rows.
  let node = run.map.rows[0][0];
  for (let r = 0; r < 6 && node; r++) {
    node.done = true;
    run.currentNodeId = node.id;
    run.stats.floorsClimbed++;
    const nextId = node.next[0];
    node = nextId ? nodeById(run.map, nextId) : null;
  }
  run.availableIds = node ? [node.id] : run.map.rows[6].map((n) => n.id);
  view.run = run;
  view.screen = "map";
  render();
}

function stageShop(seed) {
  const run = newRun(seed);
  run.act = 2;
  run.hp = 66;
  run.gold = 284;
  run.scrap = 45;
  grantRelic(run, "merchants-scale");
  run.potions = ["heal-tonic", null, null];
  view.run = run;
  view.shop = shopStock(run);
  view.discount = 0.8;
  view.screen = "shop";
  render();
}

function stageStats(seed) {
  const run = newRun(seed);
  Object.assign(run.stats, {
    damageDealt: 8942, damageTaken: 1211, cardsPlayed: 512, enemiesKilled: 87,
    elitesKilled: 6, bossesKilled: 3, goldEarned: 2210, scrapForged: 640,
    floorsClimbed: 48, turnsTaken: 296, biggestHit: 96, combatsWon: 41,
    cardsForged: 14, cardsRemoved: 3, cardsUpgraded: 11, potionsUsed: 9,
    relicsFound: 9, eventsSeen: 8,
  });
  for (const id of ["whetstone", "scrap-magnet", "aegis-core", "forge-hammer", "lucky-die"]) grantRelic(run, id);
  run.stats.relicsFound = 9; // grantRelic counted the staged five a second time
  for (const id of ["wildfire", "dynamo", "blizzard", "surge", "catalyst", "iceberg", "pandemic", "thunderclap", "faraday-cage", "avalanche", "inferno-engine", "lethal-dose", "storm-cell", "glacial-guard"]) {
    run.deck.push({ uid: 700 + run.deck.length, id, upgraded: run.rng.chance(0.4) });
  }
  run.hp = 23;
  view.run = run;
  view.screen = "victory";
  render();
}

// ---------------- the verification autoplayer ----------------

function autoPlay(god) {
  const status = document.createElement("div");
  status.id = "autotest";
  status.textContent = "AUTOTEST RUNNING";
  document.body.appendChild(status);
  window.addEventListener("error", (e) => {
    status.textContent = `AUTOTEST ERROR: ${e.message}`;
  });
  startRun(params.get("seed") ?? "AUTO-1");
  if (god) {
    view.run.maxHp = 9999;
    view.run.hp = 9999;
  }
  let steps = 0;
  const timer = setInterval(() => {
    steps++;
    if (steps > 4000) {
      status.textContent = "AUTOTEST TIMEOUT";
      clearInterval(timer);
      return;
    }
    try {
      autoStep();
    } catch (err) {
      status.textContent = `AUTOTEST ERROR: ${err.message}`;
      clearInterval(timer);
      return;
    }
    if (view.screen === "victory" || view.screen === "gameover") {
      const s = view.run.stats;
      status.textContent = `AUTOTEST RESULT: ${view.screen.toUpperCase()} floors=${s.floorsClimbed} kills=${s.enemiesKilled} bosses=${s.bossesKilled} turns=${s.turnsTaken} steps=${steps}`;
      clearInterval(timer);
    }
  }, 30);
}

function autoStep() {
  const run = view.run;
  const click = (sel) => document.querySelector(sel)?.click();
  switch (view.screen) {
    case "map": {
      const id = run.availableIds[0];
      if (id) click(`[data-act="node"][data-id="${id}"]`);
      break;
    }
    case "combat": {
      const combat = view.combat;
      if (combat.phase !== "player") break;
      // Play the first affordable card; target the weakest enemy.
      let played = false;
      for (const inst of [...combat.hand]) {
        const def = cardDef(inst);
        if (combat.player.energy < effectiveCost(combat, inst)) continue;
        if (def.target === "enemy") {
          const alive = combat.enemies.map((e, i) => [e, i]).filter(([e]) => !e.dead);
          alive.sort((a, b) => a[0].hp - b[0].hp);
          playCard(combat, inst.uid, alive[0][1]);
        } else {
          playCard(combat, inst.uid, -1);
        }
        played = true;
        break;
      }
      if (!played) endTurn(combat);
      drainEvents();
      if (combat.phase === "won") showReward();
      else if (combat.phase === "lost") view.screen = "gameover";
      else render();
      break;
    }
    case "reward":
      if (view.reward.choices.length > 0) click('[data-act="reward-card"]');
      else click('[data-act="reward-continue"]');
      break;
    case "shop": click('[data-act="leave"]'); break;
    case "event":
      if (view.eventResult !== null) click('[data-act="leave"]');
      else click('[data-act="event-choice"]');
      break;
    case "campfire": click('[data-act="camp"][data-kind="rest"]'); break;
    case "treasure": click('[data-act="leave"]'); break;
  }
  if (view.deckMode) {
    // Should not happen in auto mode, but never get stuck behind it.
    view.deckMode = null;
    render();
  }
}

// ---------------- boot ----------------

const shot = params.get("shot");
if (params.get("auto") === "1") {
  autoPlay(params.get("god") === "1");
} else if (shot === "combat") {
  stageCombat(params.get("seed") ?? "7");
} else if (shot === "map") {
  stageMap(params.get("seed") ?? "7");
} else if (shot === "shop") {
  stageShop(params.get("seed") ?? "7");
} else if (shot === "stats") {
  stageStats(params.get("seed") ?? "7");
} else {
  render();
}
