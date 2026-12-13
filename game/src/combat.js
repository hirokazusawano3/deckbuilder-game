// combat.js — the SCRAPFORGE combat engine.
//
// A combat is plain state plus the functions that change it:
// startCombat builds the encounter, playCard resolves a card from
// the hand, endTurn runs the enemies' intents, usePotion drinks a
// potion. Everything visual (floaters, shakes) is reported through
// combat.events, which render.js drains after every action.
//
// Status rules, once, here:
//   Burn    damage equal to stacks at the victim's turn start; never decays.
//   Poison  damage equal to stacks at the victim's turn start, then -1 stack.
//   Chill   each stack cuts the enemy's attack damage by 1; at 6 stacks the
//           enemy freezes solid and skips its next action. Decays 1/turn.
//   Shock   when the enemy takes Attack damage, all stacks discharge for
//           +2 damage each and clear.
//   Vulnerable  takes 50% more Attack damage.   Weak  deals 25% less.
//   Frail   gains 25% less Block.               Strength  +1 per stack to attacks.

import { makeStream } from "./rng.js";
import { cardDef } from "./cards.js";
import { ENEMY_MAP } from "./enemies.js";
import { POTION_MAP } from "./potions.js";
import { hasRelic } from "./state.js";

export const STATUS_INFO = {
  burn: { icon: "🔥", name: "Burn" },
  poison: { icon: "☠", name: "Poison" },
  chill: { icon: "❄", name: "Chill" },
  shock: { icon: "⚡", name: "Shock" },
  vuln: { icon: "🎯", name: "Vulnerable" },
  weak: { icon: "🥀", name: "Weak" },
  frail: { icon: "🍂", name: "Frail" },
  strength: { icon: "💪", name: "Strength" },
};

const DEBUFFS = ["vuln", "weak", "frail", "poison", "burn"];

function ev(combat, type, data = {}) {
  combat.events.push({ type, ...data });
}

function livingEnemies(combat) {
  return combat.enemies.filter((e) => !e.dead);
}

function randomLiving(combat) {
  const alive = livingEnemies(combat);
  return alive.length > 0 ? combat.rng.pick(alive) : null;
}

// ---------------- setup ----------------

export function startCombat(run, enemyIds, tier) {
  const rng = makeStream(`combat:${run.seed}:${run.stats.floorsClimbed}:${run.stats.combatsWon}`);
  const combat = {
    run, rng, tier,
    turn: 0, phase: "player",
    enemies: enemyIds.map((id) => spawnEnemy(rng, id)),
    player: { block: 0, energy: 3, statuses: {}, powers: {}, aegisReady: hasRelic(run, "aegis-core") },
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    lootGold: 0, lootScrap: 0,
    events: [], log: [],
    firstAttackUsed: false,
    forgeSparkKills: 0,
  };
  // Relic openings.
  if (hasRelic(run, "padded-gloves")) combat.player.block += 6;
  if (hasRelic(run, "war-banner")) combat.player.statuses.strength = 1;
  for (const e of combat.enemies) {
    if (hasRelic(run, "frost-rune")) addStatus(combat, e, "chill", 2);
    if (hasRelic(run, "venom-flask")) addStatus(combat, e, "poison", 2);
  }
  if (hasRelic(run, "ember-charm")) { const e = randomLiving(combat); if (e) addStatus(combat, e, "burn", 2); }
  if (hasRelic(run, "volt-coil")) { const e = randomLiving(combat); if (e) addStatus(combat, e, "shock", 2); }
  for (const e of combat.enemies) chooseIntent(combat, e);
  startPlayerTurn(combat);
  return combat;
}

function spawnEnemy(rng, id) {
  const def = ENEMY_MAP[id];
  const hp = rng.int(def.hp[0], def.hp[1]);
  return {
    defId: id, name: def.name, icon: def.icon, element: def.element, tier: def.tier,
    hp, maxHp: hp, block: 0, statuses: {}, intent: null,
    lastMove: null, sameMoveCount: 0, enraged: false, frozen: false, dead: false,
    lootGold: rng.int(def.gold[0], def.gold[1]),
    lootScrap: rng.int(def.scrap[0], def.scrap[1]),
  };
}

// ---------------- intents ----------------

export function chooseIntent(combat, e) {
  if (e.dead) return;
  if (e.frozen) {
    e.intent = { kind: "frozen" };
    return;
  }
  const def = ENEMY_MAP[e.defId];
  let move = null;
  for (let tries = 0; tries < 6; tries++) {
    move = combat.rng.weighted(def.moves.map((m) => [m, m.weight]));
    if (move !== e.lastMove || e.sameMoveCount < 2) break;
  }
  e.sameMoveCount = move === e.lastMove ? e.sameMoveCount + 1 : 1;
  e.lastMove = move;
  e.intent = { ...move };
}

/** Attack damage one hit of this enemy's intent will deal right now. */
export function intentHitDamage(e) {
  if (!e.intent || (e.intent.kind !== "attack" && e.intent.kind !== "attackdebuff")) return 0;
  let dmg = e.intent.dmg + (e.statuses.strength ?? 0);
  if (e.statuses.weak) dmg = Math.floor(dmg * 0.75);
  dmg -= e.statuses.chill ?? 0;
  return Math.max(0, dmg);
}

/** A short label + icon for the intent badge over an enemy. */
export function intentSummary(e) {
  if (e.dead) return { icon: "💀", label: "Dead" };
  const i = e.intent;
  if (!i) return { icon: "?", label: "" };
  switch (i.kind) {
    case "attack": {
      const d = intentHitDamage(e);
      return { icon: "⚔", label: i.hits && i.hits > 1 ? `${d}×${i.hits}` : `${d}` };
    }
    case "attackdebuff": {
      const d = intentHitDamage(e);
      return { icon: "🗡", label: i.hits && i.hits > 1 ? `${d}×${i.hits}` : `${d}` };
    }
    case "block": return { icon: "🛡", label: `${i.block}` };
    case "buff": return { icon: "⬆", label: "Buff" };
    case "debuff": return { icon: "💫", label: "Debuff" };
    case "frozen": return { icon: "🧊", label: "Frozen" };
    default: return { icon: "?", label: "" };
  }
}

// ---------------- status & damage primitives ----------------

export function addStatus(combat, target, status, n) {
  if (n <= 0 || target.dead) return;
  target.statuses[status] = (target.statuses[status] ?? 0) + n;
  if (status === "chill" && target.defId && target.statuses.chill >= 6) {
    target.statuses.chill = 0;
    target.frozen = true;
    ev(combat, "freeze", { enemy: target });
    chooseIntent(combat, target);
  }
  // Inferno Engine: burn application bites immediately.
  if (status === "burn" && target.defId && combat.player.powers["inferno-engine"]) {
    dealDamageToEnemy(combat, target, combat.player.powers["inferno-engine"], { isAttack: false });
  }
}

function playerAttackDamage(combat, base) {
  let dmg = base + (combat.player.statuses.strength ?? 0);
  if (combat.player.statuses.weak) dmg = Math.floor(dmg * 0.75);
  if (!combat.firstAttackUsed && hasRelic(combat.run, "whetstone")) {
    dmg += 4;
    combat.firstAttackUsed = true;
  }
  return Math.max(0, dmg);
}

export function dealDamageToEnemy(combat, e, amount, { isAttack = true, bypassBlock = false } = {}) {
  if (e.dead || amount <= 0) return 0;
  let dmg = amount;
  if (isAttack && e.statuses.shock) {
    dmg += e.statuses.shock * 2;
    ev(combat, "shock", { enemy: e, amount: e.statuses.shock * 2 });
    e.statuses.shock = 0;
  }
  if (isAttack && e.statuses.vuln) dmg = Math.floor(dmg * 1.5);
  const blocked = bypassBlock ? 0 : Math.min(e.block, dmg);
  e.block -= blocked;
  const dealt = dmg - blocked;
  e.hp -= dealt;
  combat.run.stats.damageDealt += dealt;
  if (isAttack) combat.run.stats.biggestHit = Math.max(combat.run.stats.biggestHit, dealt);
  ev(combat, "damage", { enemy: e, amount: dealt, blocked });
  if (e.hp <= 0) killEnemy(combat, e);
  else checkEnrage(combat, e);
  return dealt;
}

function checkEnrage(combat, e) {
  const def = ENEMY_MAP[e.defId];
  if (!e.enraged && def.enrage && e.hp <= e.maxHp / 2) {
    e.enraged = true;
    e.statuses.strength = (e.statuses.strength ?? 0) + def.enrage.str;
    ev(combat, "enrage", { enemy: e });
  }
}

function killEnemy(combat, e) {
  e.dead = true;
  e.hp = 0;
  const run = combat.run;
  run.stats.enemiesKilled++;
  if (e.tier === "elite") run.stats.elitesKilled++;
  if (e.tier === "boss") run.stats.bossesKilled++;
  let gold = e.lootGold;
  let scrap = e.lootScrap;
  if (hasRelic(run, "midas-wrench")) gold = Math.round(gold * 1.25);
  if (hasRelic(run, "scrap-magnet")) scrap = Math.round(scrap * 1.3);
  if (hasRelic(run, "scrap-compactor")) scrap += 4;
  combat.lootGold += gold;
  combat.lootScrap += scrap;
  ev(combat, "kill", { enemy: e, gold, scrap });
  if (combat.player.powers["plaguebearer"]) {
    run.hp = Math.min(run.maxHp, run.hp + combat.player.powers["plaguebearer"]);
    ev(combat, "heal", { amount: combat.player.powers["plaguebearer"] });
  }
  if (livingEnemies(combat).length === 0 && combat.phase !== "won") {
    combat.phase = "won";
    ev(combat, "won", {});
  }
}

export function dealDamageToPlayer(combat, amount, { ignoreBlock = false } = {}) {
  const run = combat.run;
  if (amount <= 0 || combat.phase === "lost") return 0;
  if (!ignoreBlock && combat.player.aegisReady && amount > 0) {
    combat.player.aegisReady = false;
    ev(combat, "aegis", {});
    return 0;
  }
  let dmg = amount;
  if (combat.player.statuses.vuln) dmg = Math.floor(dmg * 1.5);
  let dealt = dmg;
  if (!ignoreBlock) {
    const blocked = Math.min(combat.player.block, dmg);
    combat.player.block -= blocked;
    dealt = dmg - blocked;
  }
  run.hp -= dealt;
  run.stats.damageTaken += dealt;
  ev(combat, "playerDamage", { amount: dealt });
  if (run.hp <= 0) {
    run.hp = 0;
    combat.phase = "lost";
    ev(combat, "lost", {});
  }
  return dealt;
}

export function gainBlock(combat, n) {
  let amount = n;
  if (combat.player.statuses.frail) amount = Math.floor(amount * 0.75);
  combat.player.block += amount;
  ev(combat, "block", { amount });
  if (combat.player.powers["winters-grasp"]) {
    const e = randomLiving(combat);
    if (e) addStatus(combat, e, "chill", combat.player.powers["winters-grasp"]);
  }
}

export function drawCards(combat, n) {
  for (let i = 0; i < n; i++) {
    if (combat.drawPile.length === 0) {
      combat.drawPile = combat.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
    }
    if (combat.drawPile.length === 0) return;
    combat.hand.push(combat.drawPile.pop());
    ev(combat, "draw", {});
  }
}

// ---------------- turn flow ----------------

function tickDots(combat, target, isPlayer) {
  const s = target.statuses;
  if (s.poison) {
    let dmg = s.poison + (!isPlayer && combat.player.powers["virulence"] ? combat.player.powers["virulence"] : 0);
    if (isPlayer) dealDamageToPlayer(combat, dmg, { ignoreBlock: true });
    else dealDamageToEnemy(combat, target, dmg, { isAttack: false, bypassBlock: true });
    s.poison = Math.max(0, s.poison - 1);
    if (s.poison === 0) delete s.poison;
  }
  if (s.burn && (isPlayer ? combat.phase !== "lost" : !target.dead)) {
    if (isPlayer) dealDamageToPlayer(combat, s.burn, { ignoreBlock: true });
    else dealDamageToEnemy(combat, target, s.burn, { isAttack: false, bypassBlock: true });
  }
}

export function startPlayerTurn(combat) {
  if (combat.phase === "won" || combat.phase === "lost") return;
  combat.phase = "player";
  combat.turn++;
  combat.run.stats.turnsTaken++;
  combat.player.block = 0;
  combat.player.energy = 3 + (combat.turn === 1 && hasRelic(combat.run, "energy-cell") ? 1 : 0);
  // Player damage-over-time first: poison and burn bite before you act.
  tickDots(combat, combat.player, true);
  if (combat.phase === "lost") return;
  const p = combat.player.powers;
  if (p["rime-armor"]) gainBlock(combat, p["rime-armor"]);
  if (p["molten-core"]) { const e = randomLiving(combat); if (e) addStatus(combat, e, "burn", p["molten-core"]); }
  if (p["pandemic"]) for (const e of livingEnemies(combat)) addStatus(combat, e, "poison", p["pandemic"]);
  if (p["storm-cell"]) {
    for (const e of livingEnemies(combat)) {
      dealDamageToEnemy(combat, e, p["storm-cell"], { isAttack: false });
      if (!e.dead) addStatus(combat, e, "shock", 1);
    }
  }
  if (combat.phase === "won") return;
  let draw = 5 + (p["dynamo"] ?? 0) + (combat.turn === 1 && hasRelic(combat.run, "iron-lung") ? 1 : 0);
  drawCards(combat, draw);
}

export function endTurn(combat) {
  if (combat.phase !== "player") return;
  const p = combat.player.powers;
  if (p["tesla-coil"]) {
    for (const e of livingEnemies(combat)) {
      if (e.statuses.shock) dealDamageToEnemy(combat, e, p["tesla-coil"], { isAttack: false });
    }
  }
  // Discard the hand, decay player debuffs.
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  for (const s of DEBUFFS) {
    if (combat.player.statuses[s] && s !== "poison" && s !== "burn") {
      combat.player.statuses[s]--;
      if (combat.player.statuses[s] <= 0) delete combat.player.statuses[s];
    }
  }
  if (combat.phase === "won") return;
  combat.phase = "enemy";
  for (const e of combat.enemies) {
    if (combat.phase === "lost") break;
    if (e.dead) continue;
    enemyAct(combat, e);
  }
  if (combat.phase !== "lost" && combat.phase !== "won") startPlayerTurn(combat);
}

function enemyAct(combat, e) {
  e.block = 0;
  tickDots(combat, e, false);
  if (e.dead || combat.phase === "won") return;
  const intent = e.intent;
  if (intent) {
    switch (intent.kind) {
      case "frozen":
        e.frozen = false;
        ev(combat, "frozenSkip", { enemy: e });
        break;
      case "attack":
      case "attackdebuff": {
        const hits = intent.hits ?? 1;
        for (let h = 0; h < hits; h++) {
          if (combat.phase === "lost") break;
          dealDamageToPlayer(combat, intentHitDamage(e));
        }
        if (intent.apply) {
          for (const [s, n] of Object.entries(intent.apply)) {
            combat.player.statuses[s] = (combat.player.statuses[s] ?? 0) + n;
          }
          ev(combat, "playerDebuff", { enemy: e });
        }
        break;
      }
      case "block": {
        let b = intent.block;
        if (e.statuses.frail) b = Math.floor(b * 0.75);
        e.block += b;
        ev(combat, "enemyBlock", { enemy: e, amount: b });
        break;
      }
      case "buff":
        e.statuses.strength = (e.statuses.strength ?? 0) + (intent.str ?? 1);
        ev(combat, "enemyBuff", { enemy: e });
        break;
      case "debuff":
        for (const [s, n] of Object.entries(intent.apply ?? {})) {
          combat.player.statuses[s] = (combat.player.statuses[s] ?? 0) + n;
        }
        ev(combat, "playerDebuff", { enemy: e });
        break;
    }
  }
  // Chill thaws a little; debuffs fade.
  if (e.statuses.chill) {
    e.statuses.chill--;
    if (e.statuses.chill <= 0) delete e.statuses.chill;
  }
  for (const s of ["weak", "vuln", "frail"]) {
    if (e.statuses[s]) {
      e.statuses[s]--;
      if (e.statuses[s] <= 0) delete e.statuses[s];
    }
  }
  chooseIntent(combat, e);
}

// ---------------- playing cards & potions ----------------

export function effectiveCost(combat, inst) {
  const def = cardDef(inst);
  let cost = def.cost;
  if (def.type === "power" && hasRelic(combat.run, "conductor-baton")) cost = Math.max(0, cost - 1);
  return cost;
}

export function canPlay(combat, inst) {
  return combat.phase === "player" && combat.player.energy >= effectiveCost(combat, inst);
}

export function playCard(combat, uid, targetIdx = -1) {
  if (combat.phase !== "player") return false;
  const handIdx = combat.hand.findIndex((c) => c.uid === uid);
  if (handIdx === -1) return false;
  const inst = combat.hand[handIdx];
  const def = cardDef(inst);
  const cost = effectiveCost(combat, inst);
  if (combat.player.energy < cost) return false;
  const target = targetIdx >= 0 ? combat.enemies[targetIdx] : null;
  if (def.target === "enemy" && (!target || target.dead)) return false;

  combat.player.energy -= cost;
  combat.hand.splice(handIdx, 1);
  combat.run.stats.cardsPlayed++;
  ev(combat, "play", { card: def, target });

  const wasAlive = target ? !target.dead : false;

  if (def.type === "power" && def.power) {
    const cur = combat.player.powers[def.power] ?? 0;
    combat.player.powers[def.power] = def.power === "rime-armor" ? cur + def.powerValue : Math.max(cur, def.powerValue);
    if (def.power === "cryo-chamber") {
      for (const e of livingEnemies(combat)) addStatus(combat, e, "chill", def.powerValue);
    }
    ev(combat, "power", { card: def });
  }

  // Self effects.
  if (def.block) gainBlock(combat, def.block);
  if (def.energy) combat.player.energy += def.energy;
  if (def.heal) {
    combat.run.hp = Math.min(combat.run.maxHp, combat.run.hp + def.heal);
    ev(combat, "heal", { amount: def.heal });
  }
  if (def.selfApply) {
    for (const [s, n] of Object.entries(def.selfApply)) {
      combat.player.statuses[s] = (combat.player.statuses[s] ?? 0) + n;
    }
  }
  if (def.special === "cleanse") {
    for (const s of DEBUFFS) delete combat.player.statuses[s];
    ev(combat, "cleanse", {});
  }
  if (def.draw) drawCards(combat, def.draw);

  // Damage.
  const mult = def.specialMult ?? 2;
  const hadShock = target ? (target.statuses.shock ?? 0) > 0 : false;
  if (def.special === "backdraft" && target) {
    dealDamageToEnemy(combat, target, playerAttackDamage(combat, (target.statuses.burn ?? 0) * mult), {});
  } else if (def.special === "pyre" && target) {
    dealDamageToEnemy(combat, target, playerAttackDamage(combat, (target.statuses.burn ?? 0) * (def.specialMult ?? 4)), {});
  } else if (def.special === "surge" && target) {
    const stacks = target.statuses.shock ?? 0;
    target.statuses.shock = 0;
    dealDamageToEnemy(combat, target, playerAttackDamage(combat, stacks * (def.specialMult ?? 5)), {});
  } else if (def.special === "lethaldose" && target) {
    dealDamageToEnemy(combat, target, playerAttackDamage(combat, (target.statuses.poison ?? 0) * mult), {});
  } else if (def.special === "absolutezero" && target) {
    dealDamageToEnemy(combat, target, playerAttackDamage(combat, (target.statuses.chill ?? 0) * (def.specialMult ?? 6)), {});
  } else {
    if (def.dmg && target) {
      dealDamageToEnemy(combat, target, playerAttackDamage(combat, def.dmg), {});
      if (def.special === "livewire" && !target.dead && hadShock) {
        // the shock discharged into the first hit; this is the sizzle that follows
        dealDamageToEnemy(combat, target, def.specialMult ?? 4, { isAttack: false });
      }
      if (def.special === "shatter" && !target.dead && ((target.statuses.chill ?? 0) >= 4 || target.frozen)) {
        dealDamageToEnemy(combat, target, def.specialMult ?? 8, { isAttack: false });
      }
      if (def.special === "chain") {
        for (const e of livingEnemies(combat)) {
          if (e !== target) dealDamageToEnemy(combat, e, def.specialMult ?? 3, { isAttack: false });
        }
      }
      if (def.special === "rot" && !target.dead && (target.statuses.poison ?? 0) > 0) {
        dealDamageToEnemy(combat, target, def.specialMult ?? 6, { isAttack: false });
        addStatus(combat, target, "poison", 2);
      }
    }
    if (def.aoe) {
      const before = combat.enemies.map((e) => ({ e, poison: e.statuses.poison ?? 0, dead: e.dead }));
      for (const e of [...livingEnemies(combat)]) {
        dealDamageToEnemy(combat, e, playerAttackDamage(combat, def.aoe), {});
      }
      if (def.special === "bloom") {
        let spread = 0;
        for (const b of before) if (!b.dead && b.e.dead) spread += b.poison;
        if (spread > 0) for (const e of livingEnemies(combat)) addStatus(combat, e, "poison", spread);
      }
    }
  }

  // Status application.
  if (def.apply && target && !target.dead) {
    for (const [s, n] of Object.entries(def.apply)) addStatus(combat, target, s, n);
  }
  if (def.applyAll) {
    for (const e of livingEnemies(combat)) {
      for (const [s, n] of Object.entries(def.applyAll)) addStatus(combat, e, s, n);
    }
  }
  if (def.applyRandom) {
    const e = randomLiving(combat);
    if (e) for (const [s, n] of Object.entries(def.applyRandom)) addStatus(combat, e, s, n);
  }
  if (def.special === "catalyst" && target && !target.dead) {
    const cur = target.statuses.poison ?? 0;
    if (cur > 0) target.statuses.poison = cur * (def.specialMult ?? 2);
    ev(combat, "catalyst", { enemy: target });
  }

  // Forge Spark pays out on a kill.
  if (def.special === "spark" && wasAlive && target && target.dead) {
    combat.lootScrap += 10;
    combat.forgeSparkKills++;
    ev(combat, "spark", { enemy: target });
  }

  if (def.selfDamage) {
    combat.run.hp -= def.selfDamage;
    combat.run.stats.damageTaken += def.selfDamage;
    ev(combat, "playerDamage", { amount: def.selfDamage });
    if (combat.run.hp <= 0) {
      combat.run.hp = 0;
      combat.phase = "lost";
      ev(combat, "lost", {});
    }
  }

  if (def.exhaust || def.type === "power") combat.exhaustPile.push(inst);
  else combat.discardPile.push(inst);
  return true;
}

export function usePotion(combat, slotIdx, targetIdx = -1) {
  if (combat.phase !== "player") return false;
  const id = combat.run.potions[slotIdx];
  if (!id) return false;
  const def = POTION_MAP[id];
  const target = targetIdx >= 0 ? combat.enemies[targetIdx] : null;
  if (def.target === "enemy" && (!target || target.dead)) return false;
  combat.run.potions[slotIdx] = null;
  combat.run.stats.potionsUsed++;
  ev(combat, "potion", { potion: def, target });
  if (def.heal) combat.run.hp = Math.min(combat.run.maxHp, combat.run.hp + def.heal);
  if (def.block) gainBlock(combat, def.block);
  if (def.energy) combat.player.energy += def.energy;
  if (def.draw) drawCards(combat, def.draw);
  if (def.selfApply) {
    for (const [s, n] of Object.entries(def.selfApply)) {
      combat.player.statuses[s] = (combat.player.statuses[s] ?? 0) + n;
    }
  }
  if (def.dmg && target) dealDamageToEnemy(combat, target, def.dmg, { isAttack: false });
  if (def.apply && target && !target.dead) {
    for (const [s, n] of Object.entries(def.apply)) addStatus(combat, target, s, n);
  }
  if (def.applyAll) {
    for (const e of livingEnemies(combat)) {
      for (const [s, n] of Object.entries(def.applyAll)) addStatus(combat, e, s, n);
    }
  }
  return true;
}
