// cards.js — the SCRAPFORGE card library: 67 distinct cards.
//
// Four elements, one job each: EMBER burns, VOLT shocks and draws,
// FROST chills and blocks, TOXIN poisons. Every card has an upgraded
// form (the `up` field overrides numbers; the name gains a "+").
// Cards are data: combat.js interprets the fields. Fields:
//   dmg / aoe        attack damage to one enemy / to all enemies
//   block            Block gained        draw     cards drawn
//   energy / heal    Energy gained / HP healed
//   apply            statuses to the target enemy   { burn: 2, ... }
//   applyAll         statuses to every enemy
//   applyRandom      statuses to one random enemy
//   selfApply        statuses to the player (strength, ...)
//   selfDamage       HP lost when played
//   power            power id granted (see combat.js power hooks)
//   special          named extra rule resolved by combat.js
//   exhaust          the card leaves the combat after use

export const ELEMENTS = {
  ember: { name: "Ember", icon: "🔥", color: "#ff7a3c" },
  volt: { name: "Volt", icon: "⚡", color: "#39d5ff" },
  frost: { name: "Frost", icon: "❄", color: "#a8e6ff" },
  toxin: { name: "Toxin", icon: "☠", color: "#8dff57" },
  neutral: { name: "Salvage", icon: "⚙", color: "#c9c9c9" },
};

export const CARDS = [
  // ---------------- Salvage basics (the starter deck) ----------------
  { id: "strike", name: "Strike", element: "neutral", type: "attack", rarity: "starter", cost: 1, target: "enemy", dmg: 6, text: "Deal 6 damage.", up: { dmg: 9 }, upText: "Deal 9 damage." },
  { id: "defend", name: "Defend", element: "neutral", type: "skill", rarity: "starter", cost: 1, target: "self", block: 5, text: "Gain 5 Block.", up: { block: 8 }, upText: "Gain 8 Block." },
  { id: "forge-spark", name: "Forge Spark", element: "neutral", type: "attack", rarity: "starter", cost: 1, target: "enemy", dmg: 4, special: "spark", text: "Deal 4 damage. If this kills, gain 10 Scrap.", up: { dmg: 6 }, upText: "Deal 6 damage. If this kills, gain 10 Scrap." },

  // ---------------- EMBER: burn them down ----------------
  { id: "ember-strike", name: "Ember Strike", element: "ember", type: "attack", rarity: "common", cost: 1, target: "enemy", dmg: 7, apply: { burn: 1 }, text: "Deal 7 damage. Apply 1 Burn.", up: { dmg: 10 }, upText: "Deal 10 damage. Apply 1 Burn." },
  { id: "cinder-jab", name: "Cinder Jab", element: "ember", type: "attack", rarity: "common", cost: 0, target: "enemy", dmg: 3, apply: { burn: 1 }, text: "Deal 3 damage. Apply 1 Burn.", up: { dmg: 4, apply: { burn: 2 } }, upText: "Deal 4 damage. Apply 2 Burn." },
  { id: "flame-lash", name: "Flame Lash", element: "ember", type: "attack", rarity: "common", cost: 1, target: "enemy", dmg: 9, text: "Deal 9 damage.", up: { dmg: 12 }, upText: "Deal 12 damage." },
  { id: "furnace-guard", name: "Furnace Guard", element: "ember", type: "skill", rarity: "common", cost: 1, target: "self", block: 8, text: "Gain 8 Block.", up: { block: 11 }, upText: "Gain 11 Block." },
  { id: "coal-rush", name: "Coal Rush", element: "ember", type: "skill", rarity: "common", cost: 0, target: "self", block: 4, draw: 1, text: "Gain 4 Block. Draw 1 card.", up: { block: 6 }, upText: "Gain 6 Block. Draw 1 card." },
  { id: "kindling", name: "Kindling", element: "ember", type: "skill", rarity: "common", cost: 0, target: "enemy", apply: { burn: 2 }, text: "Apply 2 Burn.", up: { apply: { burn: 3 } }, upText: "Apply 3 Burn." },
  { id: "wildfire", name: "Wildfire", element: "ember", type: "attack", rarity: "uncommon", cost: 2, target: "all", aoe: 5, applyAll: { burn: 1 }, text: "Deal 5 damage to ALL enemies. Apply 1 Burn to all.", up: { aoe: 7 }, upText: "Deal 7 damage to ALL enemies. Apply 1 Burn to all." },
  { id: "immolate", name: "Immolate", element: "ember", type: "attack", rarity: "uncommon", cost: 1, target: "enemy", dmg: 13, selfDamage: 3, text: "Deal 13 damage. Take 3 damage.", up: { dmg: 17 }, upText: "Deal 17 damage. Take 3 damage." },
  { id: "heat-shield", name: "Heat Shield", element: "ember", type: "skill", rarity: "uncommon", cost: 1, target: "self", block: 9, draw: 1, text: "Gain 9 Block. Draw 1 card.", up: { block: 12 }, upText: "Gain 12 Block. Draw 1 card." },
  { id: "stoker", name: "Stoker", element: "ember", type: "skill", rarity: "uncommon", cost: 1, target: "enemy", energy: 1, apply: { burn: 1 }, text: "Gain 1 Energy. Apply 1 Burn.", up: { apply: { burn: 2 }, draw: 1 }, upText: "Gain 1 Energy. Apply 2 Burn. Draw 1 card." },
  { id: "molten-core", name: "Molten Core", element: "ember", type: "power", rarity: "uncommon", cost: 1, target: "self", power: "molten-core", powerValue: 1, text: "Power: at the start of your turn, apply 1 Burn to a random enemy.", up: { cost: 0 }, upText: "Power: at the start of your turn, apply 1 Burn to a random enemy." },
  { id: "backdraft", name: "Backdraft", element: "ember", type: "attack", rarity: "uncommon", cost: 1, target: "enemy", special: "backdraft", exhaust: true, text: "Deal damage equal to twice the enemy's Burn. Exhaust.", up: { specialMult: 3 }, upText: "Deal damage equal to three times the enemy's Burn. Exhaust." },
  { id: "pyre-blast", name: "Pyre Blast", element: "ember", type: "attack", rarity: "rare", cost: 2, target: "enemy", special: "pyre", text: "Deal 4 damage for each Burn on the enemy.", up: { specialMult: 5 }, upText: "Deal 5 damage for each Burn on the enemy." },
  { id: "inferno-engine", name: "Inferno Engine", element: "ember", type: "power", rarity: "rare", cost: 2, target: "self", power: "inferno-engine", powerValue: 3, text: "Power: whenever you apply Burn, deal 3 damage to that enemy.", up: { cost: 1 }, upText: "Power: whenever you apply Burn, deal 3 damage to that enemy." },
  { id: "phoenix-feather", name: "Phoenix Feather", element: "ember", type: "skill", rarity: "rare", cost: 2, target: "self", heal: 8, exhaust: true, text: "Heal 8 HP. Exhaust.", up: { heal: 12 }, upText: "Heal 12 HP. Exhaust." },
  { id: "overheat", name: "Overheat", element: "ember", type: "skill", rarity: "uncommon", cost: 0, target: "self", selfDamage: 3, selfApply: { strength: 2 }, text: "Lose 3 HP. Gain 2 Strength.", up: { selfApply: { strength: 3 } }, upText: "Lose 3 HP. Gain 3 Strength." },

  // ---------------- VOLT: shock, speed, card flow ----------------
  { id: "zap", name: "Zap", element: "volt", type: "attack", rarity: "common", cost: 0, target: "enemy", dmg: 4, apply: { shock: 1 }, text: "Deal 4 damage. Apply 1 Shock.", up: { dmg: 6 }, upText: "Deal 6 damage. Apply 1 Shock." },
  { id: "arc-strike", name: "Arc Strike", element: "volt", type: "attack", rarity: "common", cost: 1, target: "enemy", dmg: 8, text: "Deal 8 damage.", up: { dmg: 11 }, upText: "Deal 11 damage." },
  { id: "ground-wire", name: "Ground Wire", element: "volt", type: "skill", rarity: "common", cost: 1, target: "self", block: 8, text: "Gain 8 Block.", up: { block: 11 }, upText: "Gain 11 Block." },
  { id: "live-wire", name: "Live Wire", element: "volt", type: "attack", rarity: "common", cost: 1, target: "enemy", dmg: 5, special: "livewire", text: "Deal 5 damage. If the enemy is Shocked, deal 4 more.", up: { dmg: 7, specialMult: 6 }, upText: "Deal 7 damage. If the enemy is Shocked, deal 6 more." },
  { id: "spark-draw", name: "Spark Draw", element: "volt", type: "skill", rarity: "common", cost: 1, target: "self", draw: 2, text: "Draw 2 cards.", up: { draw: 3 }, upText: "Draw 3 cards." },
  { id: "static-field", name: "Static Field", element: "volt", type: "skill", rarity: "common", cost: 1, target: "self", block: 6, applyRandom: { shock: 1 }, text: "Gain 6 Block. Apply 1 Shock to a random enemy.", up: { block: 9 }, upText: "Gain 9 Block. Apply 1 Shock to a random enemy." },
  { id: "chain-lightning", name: "Chain Lightning", element: "volt", type: "attack", rarity: "uncommon", cost: 1, target: "enemy", dmg: 6, special: "chain", text: "Deal 6 damage. Deal 3 damage to every other enemy.", up: { dmg: 8, specialMult: 4 }, upText: "Deal 8 damage. Deal 4 damage to every other enemy." },
  { id: "thunderclap", name: "Thunderclap", element: "volt", type: "attack", rarity: "uncommon", cost: 2, target: "all", aoe: 9, applyAll: { shock: 1 }, text: "Deal 9 damage to ALL enemies. Apply 1 Shock to all.", up: { aoe: 12 }, upText: "Deal 12 damage to ALL enemies. Apply 1 Shock to all." },
  { id: "overcharge", name: "Overcharge", element: "volt", type: "skill", rarity: "uncommon", cost: 0, target: "self", energy: 1, draw: 1, selfDamage: 3, text: "Gain 1 Energy. Draw 1 card. Take 3 damage.", up: { draw: 2 }, upText: "Gain 1 Energy. Draw 2 cards. Take 3 damage." },
  { id: "short-circuit", name: "Short Circuit", element: "volt", type: "skill", rarity: "uncommon", cost: 1, target: "enemy", apply: { shock: 3, weak: 1 }, text: "Apply 3 Shock and 1 Weak.", up: { apply: { shock: 4, weak: 1 } }, upText: "Apply 4 Shock and 1 Weak." },
  { id: "tesla-coil", name: "Tesla Coil", element: "volt", type: "power", rarity: "uncommon", cost: 1, target: "self", power: "tesla-coil", powerValue: 3, text: "Power: at the end of your turn, deal 3 damage to each Shocked enemy.", up: { cost: 0 }, upText: "Power: at the end of your turn, deal 3 damage to each Shocked enemy." },
  { id: "surge", name: "Surge", element: "volt", type: "attack", rarity: "rare", cost: 1, target: "enemy", special: "surge", exhaust: true, text: "Consume all Shock: deal 5 damage per stack. Exhaust.", up: { specialMult: 6 }, upText: "Consume all Shock: deal 6 damage per stack. Exhaust." },
  { id: "voltage-spike", name: "Voltage Spike", element: "volt", type: "attack", rarity: "rare", cost: 3, target: "enemy", dmg: 24, text: "Deal 24 damage.", up: { dmg: 32 }, upText: "Deal 32 damage." },
  { id: "faraday-cage", name: "Faraday Cage", element: "volt", type: "skill", rarity: "rare", cost: 2, target: "self", block: 17, text: "Gain 17 Block.", up: { block: 23 }, upText: "Gain 23 Block." },
  { id: "dynamo", name: "Dynamo", element: "volt", type: "power", rarity: "rare", cost: 2, target: "self", power: "dynamo", powerValue: 1, text: "Power: draw 1 additional card each turn.", up: { cost: 1 }, upText: "Power: draw 1 additional card each turn." },
  { id: "storm-cell", name: "Storm Cell", element: "volt", type: "power", rarity: "rare", cost: 2, target: "self", power: "storm-cell", powerValue: 2, text: "Power: at the start of your turn, deal 2 damage and apply 1 Shock to ALL enemies.", up: { cost: 1 }, upText: "Power: at the start of your turn, deal 2 damage and apply 1 Shock to ALL enemies." },

  // ---------------- FROST: chill them, freeze them, shatter them ----------------
  { id: "frost-fang", name: "Frostbite Fang", element: "frost", type: "attack", rarity: "common", cost: 1, target: "enemy", dmg: 6, apply: { chill: 1 }, text: "Deal 6 damage. Apply 1 Chill.", up: { dmg: 8, apply: { chill: 2 } }, upText: "Deal 8 damage. Apply 2 Chill." },
  { id: "ice-shard", name: "Ice Shard", element: "frost", type: "attack", rarity: "common", cost: 0, target: "enemy", dmg: 3, apply: { chill: 1 }, text: "Deal 3 damage. Apply 1 Chill.", up: { dmg: 5 }, upText: "Deal 5 damage. Apply 1 Chill." },
  { id: "glacial-guard", name: "Glacial Guard", element: "frost", type: "skill", rarity: "common", cost: 1, target: "self", block: 9, text: "Gain 9 Block.", up: { block: 13 }, upText: "Gain 13 Block." },
  { id: "cold-snap", name: "Cold Snap", element: "frost", type: "skill", rarity: "common", cost: 0, target: "enemy", apply: { chill: 2 }, text: "Apply 2 Chill. (6 Chill freezes an enemy solid.)", up: { apply: { chill: 3 } }, upText: "Apply 3 Chill. (6 Chill freezes an enemy solid.)" },
  { id: "sleet-veil", name: "Sleet Veil", element: "frost", type: "skill", rarity: "common", cost: 1, target: "self", block: 6, applyRandom: { chill: 1 }, text: "Gain 6 Block. Apply 1 Chill to a random enemy.", up: { block: 9 }, upText: "Gain 9 Block. Apply 1 Chill to a random enemy." },
  { id: "shatter", name: "Shatter", element: "frost", type: "attack", rarity: "uncommon", cost: 1, target: "enemy", dmg: 8, special: "shatter", text: "Deal 8 damage. If the enemy has 4+ Chill or is Frozen, deal 8 more.", up: { dmg: 11, specialMult: 10 }, upText: "Deal 11 damage. If the enemy has 4+ Chill or is Frozen, deal 10 more." },
  { id: "blizzard", name: "Blizzard", element: "frost", type: "attack", rarity: "uncommon", cost: 2, target: "all", aoe: 6, applyAll: { chill: 2 }, text: "Deal 6 damage to ALL enemies. Apply 2 Chill to all.", up: { aoe: 9 }, upText: "Deal 9 damage to ALL enemies. Apply 2 Chill to all." },
  { id: "permafrost", name: "Permafrost", element: "frost", type: "skill", rarity: "uncommon", cost: 2, target: "self", block: 12, applyAll: { chill: 1 }, text: "Gain 12 Block. Apply 1 Chill to ALL enemies.", up: { block: 16 }, upText: "Gain 16 Block. Apply 1 Chill to ALL enemies." },
  { id: "deep-freeze", name: "Deep Freeze", element: "frost", type: "skill", rarity: "uncommon", cost: 1, target: "enemy", apply: { chill: 4 }, text: "Apply 4 Chill.", up: { apply: { chill: 5 } }, upText: "Apply 5 Chill." },
  { id: "winters-grasp", name: "Winter's Grasp", element: "frost", type: "power", rarity: "uncommon", cost: 1, target: "self", power: "winters-grasp", powerValue: 1, text: "Power: whenever you gain Block, apply 1 Chill to a random enemy.", up: { cost: 0 }, upText: "Power: whenever you gain Block, apply 1 Chill to a random enemy." },
  { id: "rime-armor", name: "Rime Armor", element: "frost", type: "power", rarity: "uncommon", cost: 1, target: "self", power: "rime-armor", powerValue: 4, text: "Power: gain 4 Block at the start of your turn.", up: { powerValue: 6 }, upText: "Power: gain 6 Block at the start of your turn." },
  { id: "cryo-chamber", name: "Cryo Chamber", element: "frost", type: "power", rarity: "uncommon", cost: 1, target: "self", power: "cryo-chamber", powerValue: 2, text: "Power: enemies enter combat with 2 Chill.", up: { cost: 0 }, upText: "Power: enemies enter combat with 2 Chill." },
  { id: "iceberg", name: "Iceberg", element: "frost", type: "skill", rarity: "rare", cost: 2, target: "self", block: 20, text: "Gain 20 Block.", up: { block: 27 }, upText: "Gain 27 Block." },
  { id: "hypothermia", name: "Hypothermia", element: "frost", type: "skill", rarity: "rare", cost: 2, target: "all", applyAll: { chill: 3, weak: 2 }, exhaust: true, text: "Apply 3 Chill and 2 Weak to ALL enemies. Exhaust.", up: { applyAll: { chill: 4, weak: 2 } }, upText: "Apply 4 Chill and 2 Weak to ALL enemies. Exhaust." },
  { id: "avalanche", name: "Avalanche", element: "frost", type: "attack", rarity: "rare", cost: 3, target: "enemy", dmg: 19, apply: { chill: 3 }, text: "Deal 19 damage. Apply 3 Chill.", up: { dmg: 26 }, upText: "Deal 26 damage. Apply 3 Chill." },
  { id: "absolute-zero", name: "Absolute Zero", element: "frost", type: "attack", rarity: "rare", cost: 2, target: "enemy", special: "absolutezero", exhaust: true, text: "Deal 6 damage for each Chill on the enemy. Exhaust.", up: { specialMult: 8 }, upText: "Deal 8 damage for each Chill on the enemy. Exhaust." },

  // ---------------- TOXIN: poison, rot, patience ----------------
  { id: "venom-strike", name: "Venom Strike", element: "toxin", type: "attack", rarity: "common", cost: 1, target: "enemy", dmg: 5, apply: { poison: 2 }, text: "Deal 5 damage. Apply 2 Poison.", up: { dmg: 7, apply: { poison: 3 } }, upText: "Deal 7 damage. Apply 3 Poison." },
  { id: "spit-vial", name: "Spit Vial", element: "toxin", type: "skill", rarity: "common", cost: 0, target: "enemy", apply: { poison: 2 }, text: "Apply 2 Poison.", up: { apply: { poison: 3 } }, upText: "Apply 3 Poison." },
  { id: "toxic-slash", name: "Toxic Slash", element: "toxin", type: "attack", rarity: "common", cost: 1, target: "enemy", dmg: 9, text: "Deal 9 damage.", up: { dmg: 12 }, upText: "Deal 12 damage." },
  { id: "sludge-guard", name: "Sludge Guard", element: "toxin", type: "skill", rarity: "common", cost: 1, target: "self", block: 8, applyRandom: { poison: 1 }, text: "Gain 8 Block. Apply 1 Poison to a random enemy.", up: { block: 11 }, upText: "Gain 11 Block. Apply 1 Poison to a random enemy." },
  { id: "dose", name: "Dose", element: "toxin", type: "skill", rarity: "common", cost: 0, target: "enemy", apply: { poison: 1 }, draw: 1, text: "Apply 1 Poison. Draw 1 card.", up: { apply: { poison: 2 } }, upText: "Apply 2 Poison. Draw 1 card." },
  { id: "antidote", name: "Antidote", element: "toxin", type: "skill", rarity: "common", cost: 0, target: "self", special: "cleanse", draw: 1, text: "Remove all your debuffs. Draw 1 card.", up: { block: 4 }, upText: "Gain 4 Block. Remove all your debuffs. Draw 1 card." },
  { id: "plague-cloud", name: "Plague Cloud", element: "toxin", type: "skill", rarity: "uncommon", cost: 1, target: "all", applyAll: { poison: 3 }, text: "Apply 3 Poison to ALL enemies.", up: { applyAll: { poison: 4 } }, upText: "Apply 4 Poison to ALL enemies." },
  { id: "catalyst", name: "Catalyst", element: "toxin", type: "skill", rarity: "uncommon", cost: 1, target: "enemy", special: "catalyst", text: "Double the enemy's Poison.", up: { specialMult: 3 }, upText: "Triple the enemy's Poison." },
  { id: "neurotoxin", name: "Neurotoxin", element: "toxin", type: "skill", rarity: "uncommon", cost: 1, target: "enemy", apply: { poison: 2, weak: 1 }, text: "Apply 2 Poison and 1 Weak.", up: { apply: { poison: 2, weak: 2 } }, upText: "Apply 2 Poison and 2 Weak." },
  { id: "corpse-bloom", name: "Corpse Bloom", element: "toxin", type: "attack", rarity: "uncommon", cost: 2, target: "all", aoe: 7, special: "bloom", text: "Deal 7 damage to ALL enemies. Enemies that die spread their Poison to the others.", up: { aoe: 10 }, upText: "Deal 10 damage to ALL enemies. Enemies that die spread their Poison to the others." },
  { id: "miasma", name: "Miasma", element: "toxin", type: "skill", rarity: "uncommon", cost: 2, target: "self", block: 10, applyAll: { poison: 2 }, text: "Gain 10 Block. Apply 2 Poison to ALL enemies.", up: { block: 14 }, upText: "Gain 14 Block. Apply 2 Poison to ALL enemies." },
  { id: "rot-bite", name: "Rot Bite", element: "toxin", type: "attack", rarity: "uncommon", cost: 1, target: "enemy", dmg: 4, special: "rot", text: "Deal 4 damage. If the enemy is Poisoned, deal 6 more and apply 2 Poison.", up: { dmg: 6, specialMult: 8 }, upText: "Deal 6 damage. If the enemy is Poisoned, deal 8 more and apply 2 Poison." },
  { id: "virulence", name: "Virulence", element: "toxin", type: "power", rarity: "uncommon", cost: 1, target: "self", power: "virulence", powerValue: 2, text: "Power: Poison deals 2 extra damage whenever it ticks.", up: { cost: 0 }, upText: "Power: Poison deals 2 extra damage whenever it ticks." },
  { id: "lethal-dose", name: "Lethal Dose", element: "toxin", type: "attack", rarity: "rare", cost: 2, target: "enemy", special: "lethaldose", exhaust: true, text: "Deal damage equal to twice the enemy's Poison. Exhaust.", up: { specialMult: 3 }, upText: "Deal damage equal to three times the enemy's Poison. Exhaust." },
  { id: "pandemic", name: "Pandemic", element: "toxin", type: "power", rarity: "rare", cost: 2, target: "self", power: "pandemic", powerValue: 1, text: "Power: at the start of your turn, apply 1 Poison to ALL enemies.", up: { cost: 1 }, upText: "Power: at the start of your turn, apply 1 Poison to ALL enemies." },
  { id: "plaguebearer", name: "Plaguebearer", element: "toxin", type: "power", rarity: "rare", cost: 2, target: "self", power: "plaguebearer", powerValue: 3, text: "Power: whenever an enemy dies, heal 3 HP.", up: { powerValue: 5 }, upText: "Power: whenever an enemy dies, heal 5 HP." },
];

export const CARD_MAP = Object.fromEntries(CARDS.map((c) => [c.id, c]));

/** The effective definition of a card instance (base def + upgrades). */
export function cardDef(inst) {
  const base = CARD_MAP[inst.id];
  if (!inst.upgraded) return base;
  const merged = { ...base, ...base.up, name: `${base.name}+`, text: base.upText ?? base.text, upgraded: true };
  return merged;
}

/** Card pools by rarity, for rewards, shops and the forge. */
export function poolByRarity(rarity, element = null) {
  return CARDS.filter((c) => c.rarity === rarity && (element === null || c.element === element)).map((c) => c.id);
}

/** The starter deck: 10 cards every run begins with. */
export const STARTER_DECK = [
  "strike", "strike", "strike", "strike",
  "defend", "defend", "defend", "defend",
  "forge-spark", "cinder-jab",
];
