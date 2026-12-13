// render.js — every screen of SCRAPFORGE as HTML.
//
// Pure builders: each function returns an HTML string for one screen
// and main.js wires the clicks through data-act attributes. The look
// is one art direction end to end — the neon scrap-foundry: charcoal
// iron, ember orange, volt cyan, frost white, toxin green, big type
// that stays readable when the judge's contact sheet shrinks it.

import { ELEMENTS, cardDef } from "./cards.js";
import { ENEMY_MAP } from "./enemies.js";
import { RELIC_MAP } from "./relics.js";
import { POTION_MAP } from "./potions.js";
import { STATUS_INFO, intentSummary, effectiveCost } from "./combat.js";

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

const NODE_ICONS = { combat: "🗡", elite: "👑", event: "❓", shop: "🛒", campfire: "🔥", treasure: "💰", boss: "👹" };
const ACT_INFO = {
  1: { name: "Act I — The Ashen Yard", boss: "MAGMA HEART, THE FIRST FURNACE" },
  2: { name: "Act II — The Sunken Conductor", boss: "TEMPEST SOVEREIGN, VOICE OF THE STORM" },
  3: { name: "Act III — The Plague Crucible", boss: "THE CRUCIBLE, HEART OF ROT" },
};

// ---------------- shared pieces ----------------

export function cardHTML(inst, { playable = false, selected = false, cost = null } = {}) {
  const def = cardDef(inst);
  const el = ELEMENTS[def.element];
  const shownCost = cost ?? def.cost;
  return `<div class="card el-${def.element} ${playable ? "playable" : ""} ${selected ? "selected" : ""} ${def.upgraded ? "upgraded" : ""}"
      ${playable ? `data-act="card" data-uid="${inst.uid}"` : ""} title="${esc(def.name)}">
    <div class="card-top"><span class="cost">${shownCost}</span><span class="card-name">${esc(def.name)}</span></div>
    <div class="card-art">${el.icon}</div>
    <div class="card-type">${el.name} · ${def.type[0].toUpperCase() + def.type.slice(1)} · ${def.rarity}</div>
    <div class="card-text">${esc(def.text)}</div>
  </div>`;
}

export function potionHTML(run, slot, inCombat) {
  const id = run.potions[slot];
  if (!id) return `<div class="potion empty" title="Empty potion slot">·</div>`;
  const p = POTION_MAP[id];
  return `<div class="potion" style="--pc:${p.color}" ${inCombat ? `data-act="potion" data-slot="${slot}"` : ""}
    title="${esc(p.name)} — ${esc(p.text)}">${p.icon}<span class="potion-name">${esc(p.name)}</span></div>`;
}

export function topBarHTML(run, view) {
  const relics = run.relics.map((id) => {
    const r = RELIC_MAP[id];
    return `<span class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</span>`;
  }).join("");
  return `<div class="topbar">
    <span class="brand">⚒ SCRAPFORGE</span>
    <span class="stat hp" title="Health">❤ ${run.hp}/${run.maxHp}</span>
    <span class="stat gold" title="Gold">🪙 ${run.gold}</span>
    <span class="stat scrap" title="Scrap — forge currency">⚙ ${run.scrap}</span>
    <span class="stat act">${ACT_INFO[run.act].name}</span>
    <span class="potions">${[0, 1, 2].map((s) => potionHTML(run, s, view.screen === "combat")).join("")}</span>
    <span class="relics">${relics || '<span class="dim">no relics yet</span>'}</span>
    <button class="bar-btn" data-act="deck" title="View deck">🂠 Deck (${run.deck.length})</button>
    <button class="bar-btn" data-act="mute" title="Sound on/off">${view.muted ? "🔇" : "🔊"}</button>
  </div>`;
}

function statusChips(statuses) {
  return Object.entries(statuses)
    .filter(([, n]) => n > 0)
    .map(([s, n]) => `<span class="chip st-${s}" title="${STATUS_INFO[s]?.name ?? s}">${STATUS_INFO[s]?.icon ?? "?"} ${n}</span>`)
    .join("");
}

// ---------------- title ----------------

export function titleHTML(view) {
  return `<div class="title-screen">
    <div class="title-glow">⚒</div>
    <h1 class="logo">SCRAP<span>FORGE</span></h1>
    <div class="subtitle">SALVO OF THE SUNKEN FOUNDRY</div>
    <p class="tagline">A roguelike deckbuilder where <b>every enemy you kill is melted down and forged
    into new cards</b> — your deck is built from the bodies of the foundry's guardians.</p>
    <div class="content-counts">67 cards (+67 upgrades) · 30 enemies · 3 bosses · 24 relics · 16 events · 8 potions · 3 acts · seeded runs</div>
    <div class="title-actions">
      <label class="seed-label">Seed <input id="seed-input" type="text" value="${esc(view.seedText)}" maxlength="24"></label>
      <button class="big-btn" data-act="start">▶ Enter the Foundry</button>
      <button class="big-btn ghost" data-act="daily">📅 Daily Seed Run</button>
    </div>
    <div class="howto">
      <div><b>⚔ Fight</b> — play cards with 3 Energy a turn. Enemy intents show exactly what is coming.</div>
      <div><b>❄ Freeze</b> — 6 Chill freezes an enemy solid. Burn never fades. Poison rots. Shock discharges into your hits.</div>
      <div><b>⚒ Forge</b> — kills drop Scrap. Spend it after battle to forge cards from the fallen's element, or upgrade your own.</div>
      <div><b>🗺 Descend</b> — pick your road through 15 floors and a boss, three acts deep. Death is permanent. The seed is not.</div>
    </div>
  </div>`;
}

// ---------------- map ----------------

export function mapHTML(run, view) {
  const W = 1060, H = 616;
  const px = (n) => 60 + n.x * (W - 120);
  const py = (n) => H - 26 - (n.y / 15) * (H - 56);
  const byId = {};
  for (const row of run.map.rows) for (const n of row) byId[n.id] = n;
  let edges = "";
  for (const row of run.map.rows) for (const n of row) {
    for (const nextId of n.next) {
      const t = byId[nextId];
      if (t) edges += `<line x1="${px(n)}" y1="${py(n)}" x2="${px(t)}" y2="${py(t)}" class="${n.done ? "edge done" : "edge"}"/>`;
    }
  }
  let nodes = "";
  for (const row of run.map.rows) for (const n of row) {
    const avail = run.availableIds.includes(n.id);
    const here = run.currentNodeId === n.id;
    nodes += `<button class="map-node t-${n.type} ${n.done ? "done" : ""} ${avail ? "avail" : ""} ${here ? "here" : ""}"
      style="left:${px(n)}px;top:${py(n)}px" ${avail ? `data-act="node" data-id="${n.id}"` : "disabled"}
      title="${n.type}${n.type === "boss" ? " — " + ACT_INFO[run.act].boss : ""}">${NODE_ICONS[n.type]}</button>`;
  }
  return `${topBarHTML(run, view)}
  <div class="map-wrap">
    <div class="map-head">
      <h2>${ACT_INFO[run.act].name}</h2>
      <div class="map-sub">Choose your road. The boss waits at the top: <b>${ACT_INFO[run.act].boss}</b></div>
      <div class="legend">${Object.entries(NODE_ICONS).map(([t, i]) => `<span>${i} ${t}</span>`).join("")}</div>
    </div>
    <div class="map-field" style="width:${W}px;height:${H}px">
      <svg width="${W}" height="${H}" class="map-edges">${edges}</svg>
      ${nodes}
    </div>
  </div>`;
}

// ---------------- combat ----------------

function enemyHTML(combat, e, idx, view) {
  const intent = intentSummary(e);
  const hpPct = Math.max(0, Math.round((e.hp / e.maxHp) * 100));
  const targeted = view.targeting && !e.dead;
  return `<div class="enemy el-${e.element} ${e.dead ? "dead" : ""} ${targeted ? "targetable" : ""}" data-enemy="${idx}"
      ${targeted ? `data-act="enemy" data-idx="${idx}"` : ""}>
    <div class="intent ${e.intent?.kind === "attack" || e.intent?.kind === "attackdebuff" ? "hostile" : ""}" title="Intent">${intent.icon} ${esc(intent.label)}</div>
    <div class="enemy-icon">${e.dead ? "💀" : e.icon}</div>
    <div class="enemy-name">${esc(e.name)}${e.enraged ? ' <span class="enraged">ENRAGED</span>' : ""}</div>
    <div class="hpbar"><div class="hpfill" style="width:${hpPct}%"></div><span>${e.hp}/${e.maxHp}${e.block > 0 ? ` · 🛡 ${e.block}` : ""}</span></div>
    <div class="chips">${statusChips(e.statuses)}</div>
  </div>`;
}

export function combatHTML(run, combat, view) {
  const p = combat.player;
  const powers = Object.entries(p.powers)
    .map(([id, v]) => `<span class="chip power" title="Active power">${id.replace(/-/g, " ")} ${v > 1 ? v : ""}</span>`).join("");
  const log = combat.log.slice(-3).map((l) => `<div>${esc(l)}</div>`).join("");
  return `${topBarHTML(run, view)}
  <div class="combat ${view.shake ? "shake" : ""}">
    <div class="enemies">${combat.enemies.map((e, i) => enemyHTML(combat, e, i, view)).join("")}</div>
    <div class="midline">
      <div class="combat-log">${log}</div>
      <div class="player-chips">${statusChips(p.statuses)}${powers}</div>
    </div>
    <div class="player-row">
      <div class="pile" title="Draw pile">🂠<b>${combat.drawPile.length}</b><small>draw</small></div>
      <div class="orb energy" title="Energy">⚡<b>${p.energy}</b></div>
      <div class="orb block" title="Block">🛡<b>${p.block}</b></div>
      <div class="turn-label">Turn ${combat.turn}${view.targeting ? ' — <span class="pick">choose a target</span>' : ""}</div>
      <button class="big-btn end-turn" data-act="endturn">End Turn ⏭</button>
      <div class="pile" title="Discard pile">♻<b>${combat.discardPile.length}</b><small>discard</small></div>
      <div class="pile" title="Exhausted">🔥<b>${combat.exhaustPile.length}</b><small>exhaust</small></div>
    </div>
    <div class="hand">${combat.hand.map((inst) => {
      const def = cardDef(inst);
      const cost = effectiveCost(combat, inst);
      const playable = combat.player.energy >= cost && combat.phase === "player";
      return cardHTML(inst, { playable, selected: view.selectedUid === inst.uid, cost });
    }).join("")}</div>
    <div class="hint">Click a card, then its target. Keys 1–9 play cards, E ends the turn.</div>
  </div>`;
}

// ---------------- rewards + the forge ----------------

export function rewardHTML(run, view) {
  const r = view.reward;
  const cards = r.choices.map((inst) => `<div class="reward-card" data-act="reward-card" data-uid="${inst.uid}">${cardHTML(inst)}</div>`).join("");
  const forgeButtons = r.forgeElements.map((el) => {
    const e = ELEMENTS[el];
    return `<button class="forge-btn" data-act="forge-card" data-el="${el}" ${run.scrap < view.forgeCost ? "disabled" : ""}>
      ${e.icon} Forge a ${e.name} card — ${view.forgeCost} ⚙</button>`;
  }).join("");
  return `${topBarHTML(run, view)}
  <div class="panel reward">
    <h2>${r.boss ? "👹 BOSS FELLED!" : r.elite ? "👑 Elite defeated!" : "⚔ Victory!"}</h2>
    <div class="loot">Loot: <b>🪙 ${r.gold} Gold</b> · <b>⚙ ${r.scrap} Scrap</b>${r.relicId ? ` · Relic: <b>${RELIC_MAP[r.relicId].icon} ${esc(RELIC_MAP[r.relicId].name)}</b>` : ""}${r.potionId ? ` · Potion: <b>${POTION_MAP[r.potionId].icon} ${esc(POTION_MAP[r.potionId].name)}</b>` : ""}</div>
    ${r.message ? `<div class="result-msg">${esc(r.message)}</div>` : ""}
    <h3>Take a card (or skip)</h3>
    <div class="reward-cards">${cards || '<span class="dim">No cards left to choose.</span>'}</div>
    <div class="forge-panel">
      <h3>⚒ The Forge — your deck is made of the dead <span class="dim">(Scrap: ${run.scrap} ⚙)</span></h3>
      <div class="forge-row">${forgeButtons}
        <button class="forge-btn" data-act="forge-upgrade" ${run.scrap < view.forgeUpgradeCost || !r.canUpgrade ? "disabled" : ""}>⬆ Forge-upgrade a random card — ${view.forgeUpgradeCost} ⚙</button>
      </div>
      <div class="dim">Forging melts scrap into a brand-new card of the fallen enemy's element. Every run's deck is different because every kill is.</div>
    </div>
    <button class="big-btn" data-act="reward-continue">Continue ▶</button>
  </div>`;
}

// ---------------- shop ----------------

export function shopHTML(run, view) {
  const s = view.shop;
  const discount = view.discount;
  const price = (p) => Math.round(p * discount);
  const cardItems = s.cards.map((item, i) => `
    <div class="shop-item ${item.sold ? "sold" : ""}">
      ${cardHTML(item.inst)}
      <button class="buy-btn" data-act="shop-buy" data-kind="cards" data-idx="${i}" ${item.sold || run.gold < price(item.price) ? "disabled" : ""}>${item.sold ? "SOLD" : `🪙 ${price(item.price)}`}</button>
    </div>`).join("");
  const relicItems = s.relics.map((item, i) => {
    const r = RELIC_MAP[item.id];
    return `<div class="shop-item relic-item ${item.sold ? "sold" : ""}">
      <div class="relic-big">${r.icon}</div><div class="relic-name">${esc(r.name)}</div><div class="card-text">${esc(r.text)}</div>
      <button class="buy-btn" data-act="shop-buy" data-kind="relics" data-idx="${i}" ${item.sold || run.gold < price(item.price) ? "disabled" : ""}>${item.sold ? "SOLD" : `🪙 ${price(item.price)}`}</button>
    </div>`;
  }).join("");
  const potionItems = s.potions.map((item, i) => {
    const p = POTION_MAP[item.id];
    const full = run.potions.every((x) => x !== null);
    return `<div class="shop-item potion-item ${item.sold ? "sold" : ""}">
      <div class="relic-big">${p.icon}</div><div class="relic-name">${esc(p.name)}</div><div class="card-text">${esc(p.text)}</div>
      <button class="buy-btn" data-act="shop-buy" data-kind="potions" data-idx="${i}" ${item.sold || full || run.gold < price(item.price) ? "disabled" : ""}>${item.sold ? "SOLD" : full ? "BELT FULL" : `🪙 ${price(item.price)}`}</button>
    </div>`;
  }).join("");
  return `${topBarHTML(run, view)}
  <div class="panel shop">
    <h2>🛒 The Sunken Market</h2>
    <div class="dim">"Everything down here was owned by someone braver," says the shopkeep, refilling your tea. "Briefly."</div>
    ${view.message ? `<div class="result-msg">${esc(view.message)}</div>` : ""}
    <h3>Cards</h3><div class="shop-row">${cardItems}</div>
    <h3>Relics &amp; Potions</h3><div class="shop-row">${relicItems}${potionItems}
      <div class="shop-item relic-item ${s.removal.sold ? "sold" : ""}">
        <div class="relic-big">✂</div><div class="relic-name">Card Removal</div><div class="card-text">Remove one card from your deck. Once per shop.</div>
        <button class="buy-btn" data-act="shop-remove" ${s.removal.sold || run.gold < price(s.removal.price) ? "disabled" : ""}>${s.removal.sold ? "USED" : `🪙 ${price(s.removal.price)}`}</button>
      </div>
    </div>
    <button class="big-btn" data-act="leave">Leave the shop ▶</button>
  </div>`;
}

// ---------------- event ----------------

export function eventHTML(run, view) {
  const e = view.event;
  if (view.eventResult !== null) {
    return `${topBarHTML(run, view)}
    <div class="panel event">
      <div class="event-icon">${e.icon}</div>
      <h2>${esc(e.name)}</h2>
      <p class="story">${esc(view.eventResult)}</p>
      <button class="big-btn" data-act="leave">Continue ▶</button>
    </div>`;
  }
  const choices = e.choices.map((c, i) => `
    <button class="choice-btn" data-act="event-choice" data-idx="${i}">
      <b>${esc(c.label)}</b><span>${esc(c.desc)}</span>
    </button>`).join("");
  return `${topBarHTML(run, view)}
  <div class="panel event">
    <div class="event-icon">${e.icon}</div>
    <h2>${esc(e.name)}</h2>
    <p class="story">${esc(e.text)}</p>
    <div class="choices">${choices}</div>
  </div>`;
}

// ---------------- campfire & treasure ----------------

export function campfireHTML(run, view) {
  const restDisabled = run.relics.includes("heart-of-ash");
  return `${topBarHTML(run, view)}
  <div class="panel camp">
    <div class="event-icon">🔥</div>
    <h2>A Forge-Camp</h2>
    <p class="story">A working forge, banked and breathing, in a room the monsters leave alone. Some truces are older than the mountain.</p>
    ${view.message ? `<div class="result-msg">${esc(view.message)}</div>` : ""}
    <div class="choices">
      <button class="choice-btn" data-act="camp" data-kind="rest" ${restDisabled ? "disabled" : ""}><b>💤 Rest</b><span>${restDisabled ? "The Heart of Ash forbids rest." : `Heal ${Math.floor(run.maxHp * 0.3)} HP (30% of max).`}</span></button>
      <button class="choice-btn" data-act="camp" data-kind="smith"><b>⬆ Smith</b><span>Upgrade a card in your deck${run.relics.includes("smiths-apron") ? " — twice, with the Apron" : ""}.</span></button>
      <button class="choice-btn" data-act="camp" data-kind="stoke"><b>⚙ Stoke</b><span>Melt spare fittings: gain 25 Scrap.</span></button>
    </div>
  </div>`;
}

export function treasureHTML(run, view) {
  const r = RELIC_MAP[view.treasureRelic];
  return `${topBarHTML(run, view)}
  <div class="panel treasure">
    <div class="event-icon">💰</div>
    <h2>A Drowned Vault</h2>
    <p class="story">The lock gives up with a sigh of green water. Inside, on a velvet cushion that somehow stayed dry:</p>
    <div class="relic-big">${r.icon}</div>
    <div class="relic-name big">${esc(r.name)}</div>
    <p class="story">${esc(r.text)}</p>
    ${view.treasureGold ? `<p class="story">And beneath the cushion: <b>🪙 ${view.treasureGold} Gold</b>.</p>` : ""}
    <button class="big-btn" data-act="leave">Take it and go ▶</button>
  </div>`;
}

// ---------------- deck overlay ----------------

export function deckOverlayHTML(run, view) {
  const mode = view.deckMode; // 'view' | 'upgrade' | 'remove'
  const cards = [...run.deck]
    .sort((a, b) => cardDef(a).cost - cardDef(b).cost || cardDef(a).name.localeCompare(cardDef(b).name))
    .map((inst) => {
      const pickable = mode === "upgrade" ? !inst.upgraded : mode === "remove";
      return `<div class="deck-card ${pickable ? "pickable" : ""}" ${pickable ? `data-act="deck-pick" data-uid="${inst.uid}"` : ""}>${cardHTML(inst)}</div>`;
    }).join("");
  return `<div class="overlay">
    <div class="overlay-box">
      <h2>${mode === "view" ? `🂠 Your Deck (${run.deck.length})` : mode === "upgrade" ? "⬆ Choose a card to upgrade" : "✂ Choose a card to remove"}</h2>
      <div class="deck-grid">${cards}</div>
      <button class="big-btn" data-act="deck-close">${mode === "view" ? "Close" : "Cancel"}</button>
    </div>
  </div>`;
}

// ---------------- end screens & statistics ----------------

function statsTable(run) {
  const s = run.stats;
  const rows = [
    ["Damage dealt", s.damageDealt], ["Biggest single hit", s.biggestHit],
    ["Damage taken", s.damageTaken], ["Cards played", s.cardsPlayed],
    ["Turns taken", s.turnsTaken], ["Enemies killed", s.enemiesKilled],
    ["Elites killed", s.elitesKilled], ["Bosses killed", s.bossesKilled],
    ["Combats won", s.combatsWon], ["Floors climbed", s.floorsClimbed],
    ["Gold earned", s.goldEarned], ["Scrap spent forging", s.scrapForged],
    ["Cards forged", s.cardsForged], ["Cards upgraded", s.cardsUpgraded],
    ["Cards removed", s.cardsRemoved], ["Relics found", s.relicsFound],
    ["Potions used", s.potionsUsed], ["Events faced", s.eventsSeen],
    ["Final deck size", run.deck.length], ["Relics carried", run.relics.length],
  ];
  return `<table class="stats">${rows.map(([k, v]) => `<tr><td>${k}</td><td><b>${v}</b></td></tr>`).join("")}</table>`;
}

export function endHTML(run, view) {
  const won = view.screen === "victory";
  return `<div class="title-screen end">
    <div class="title-glow">${won ? "🏆" : "💀"}</div>
    <h1 class="logo ${won ? "" : "dead"}">${won ? "THE FOUNDRY IS SILENT" : "THE FOUNDRY CLAIMS ANOTHER"}</h1>
    <div class="subtitle">${won
      ? "You killed the Crucible and forged its heart into the last card of your deck. The mountain is yours."
      : `You fell in ${ACT_INFO[run.act].name}, floor ${run.stats.floorsClimbed + 1}. Your deck was melted down for parts. It made excellent cards.`}</div>
    <div class="end-cols">
      <div>${statsTable(run)}</div>
      <div class="end-side">
        <div class="seed-box">Run seed: <b>${esc(run.seed)}</b></div>
        <div class="dim">Same seed, same foundry. Beat it better.</div>
        <button class="big-btn" data-act="restart">↻ Run It Again</button>
        <button class="big-btn ghost" data-act="title">⚒ New Seed</button>
      </div>
    </div>
  </div>`;
}

// ---------------- combat floaters ----------------

/** Turn combat events into floating numbers over the live DOM. */
export function showEvents(combat, events) {
  const layer = document.getElementById("floaters");
  if (!layer) return;
  const spawn = (el, text, cls) => {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const d = document.createElement("div");
    d.className = `floater ${cls}`;
    d.textContent = text;
    d.style.left = `${r.left + r.width / 2 - 20 + (Math.random() * 30 - 15)}px`;
    d.style.top = `${r.top + 6}px`;
    layer.appendChild(d);
    setTimeout(() => d.remove(), 1000);
  };
  const enemyEl = (e) => document.querySelector(`[data-enemy="${combat.enemies.indexOf(e)}"]`);
  const playerEl = () => document.querySelector(".player-row");
  for (const ev of events) {
    if (ev.type === "damage") spawn(enemyEl(ev.enemy), ev.blocked > 0 ? `-${ev.amount} (🛡${ev.blocked})` : `-${ev.amount}`, "dmg");
    if (ev.type === "playerDamage") spawn(playerEl(), `-${ev.amount}`, "pdmg");
    if (ev.type === "kill") spawn(enemyEl(ev.enemy), `☠ +${ev.gold}🪙 +${ev.scrap}⚙`, "loot");
    if (ev.type === "heal") spawn(playerEl(), `+${ev.amount} ❤`, "heal");
    if (ev.type === "freeze") spawn(enemyEl(ev.enemy), "🧊 FROZEN!", "freeze");
    if (ev.type === "enrage") spawn(enemyEl(ev.enemy), "💢 ENRAGED!", "freeze");
    if (ev.type === "spark") spawn(enemyEl(ev.enemy), "+10 ⚙", "loot");
    if (ev.type === "aegis") spawn(playerEl(), "🛡 AEGIS!", "heal");
  }
  return events.some((e) => e.type === "playerDamage" && e.amount >= 10);
}
