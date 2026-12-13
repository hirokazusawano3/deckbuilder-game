// relics.js — 24 relics for SCRAPFORGE.
//
// Relics are passive run-long modifiers. Each is data plus a `hook`
// name; combat.js and state.js check the hooks at the moments that
// matter (combat start, turn start, kills, the shop, the forge).
// Rarity drives where they drop: elites and treasure always give one,
// shops stock them, events hand out the strange ones.

export const RELICS = [
  { id: "whetstone", name: "Whetstone", icon: "🪨", rarity: "common", hook: "firstAttackBonus", text: "Your first Attack each combat deals 4 extra damage." },
  { id: "ember-charm", name: "Ember Charm", icon: "📿", rarity: "common", hook: "startBurn", text: "Start each combat: apply 2 Burn to a random enemy." },
  { id: "padded-gloves", name: "Padded Gloves", icon: "🧤", rarity: "common", hook: "startBlock", text: "Start each combat with 6 Block." },
  { id: "blood-vial", name: "Blood Vial", icon: "🧪", rarity: "common", hook: "postCombatHeal", text: "Heal 2 HP after each combat." },
  { id: "golden-gear", name: "Golden Gear", icon: "⚙", rarity: "common", hook: "postCombatGold", text: "Gain 12 Gold after each combat." },
  { id: "scrap-compactor", name: "Scrap Compactor", icon: "🗜", rarity: "common", hook: "killScrap", text: "Whenever an enemy dies, gain 4 Scrap." },
  { id: "thick-hide", name: "Thick Hide", icon: "🦏", rarity: "common", hook: "maxHp8", text: "Gain 8 Max HP." },
  { id: "volt-coil", name: "Volt Coil", icon: "🧲", rarity: "common", hook: "startShock", text: "Start each combat: apply 2 Shock to a random enemy." },
  { id: "frost-rune", name: "Frost Rune", icon: "🔷", rarity: "common", hook: "startChill", text: "Start each combat: apply 2 Chill to ALL enemies." },
  { id: "venom-flask", name: "Venom Flask", icon: "⚗", rarity: "common", hook: "startPoison", text: "Start each combat: apply 2 Poison to ALL enemies." },
  { id: "scrap-magnet", name: "Scrap Magnet", icon: "🧲", rarity: "uncommon", hook: "scrapBonus", text: "Enemies drop 30% more Scrap." },
  { id: "midas-wrench", name: "Midas Wrench", icon: "🔧", rarity: "uncommon", hook: "goldBonus", text: "Enemies drop 25% more Gold." },
  { id: "energy-cell", name: "Energy Cell", icon: "🔋", rarity: "uncommon", hook: "firstTurnEnergy", text: "Start each combat with +1 Energy on your first turn." },
  { id: "iron-lung", name: "Iron Lung", icon: "🫁", rarity: "uncommon", hook: "firstTurnDraw", text: "Draw 1 extra card on your first turn of each combat." },
  { id: "war-banner", name: "War Banner", icon: "🚩", rarity: "uncommon", hook: "startStrength", text: "Gain 1 Strength at the start of each combat." },
  { id: "forge-hammer", name: "Forge Hammer", icon: "🔨", rarity: "uncommon", hook: "forgeDiscount", text: "Forging cards costs 15 less Scrap." },
  { id: "lucky-die", name: "Lucky Die", icon: "🎲", rarity: "uncommon", hook: "extraChoice", text: "Card rewards offer 4 choices instead of 3." },
  { id: "merchants-scale", name: "Merchant's Scale", icon: "⚖", rarity: "uncommon", hook: "shopDiscount", text: "Shop prices are 20% lower." },
  { id: "aegis-core", name: "Aegis Core", icon: "🛡", rarity: "rare", hook: "aegis", text: "The first time you would take damage each combat, prevent it." },
  { id: "conductor-baton", name: "Conductor's Baton", icon: "🎼", rarity: "rare", hook: "powerDiscount", text: "Your Powers cost 1 less Energy." },
  { id: "smiths-apron", name: "Smith's Apron", icon: "👕", rarity: "rare", hook: "doubleSmith", text: "At Campfires, the Smith can upgrade 2 cards." },
  { id: "treasure-map", name: "Treasure Map", icon: "🗺", rarity: "rare", hook: "treasureGold", text: "Treasure rooms also hold 40 Gold." },
  { id: "philosophers-stone", name: "Philosopher's Stone", icon: "💎", rarity: "rare", hook: "forgeGold", text: "Whenever you forge a card, gain 10 Gold." },
  { id: "heart-of-ash", name: "Heart of Ash", icon: "❤‍🔥", rarity: "rare", hook: "ashHeart", text: "Gain 14 Max HP. Campfires can no longer heal you." },
];

export const RELIC_MAP = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function relicsByRarity(rarity) {
  return RELICS.filter((r) => r.rarity === rarity).map((r) => r.id);
}
