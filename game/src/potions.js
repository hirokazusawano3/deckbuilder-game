// potions.js — 8 potions for SCRAPFORGE.
//
// Potions are one-shot combat tools carried in up to 3 belt slots.
// They are data; combat.js resolves the fields when one is drunk:
//   heal / block / energy / draw   — player gains
//   dmg                            — damage to the target (or all)
//   apply / applyAll               — statuses { burn: n, ... }

export const POTIONS = [
  { id: "heal-tonic", name: "Heal Tonic", icon: "🍷", color: "#ff5d7a", target: "self", heal: 12, price: 35, text: "Heal 12 HP." },
  { id: "fire-flask", name: "Fire Flask", icon: "🧨", color: "#ff7a3c", target: "enemy", dmg: 15, apply: { burn: 2 }, price: 40, text: "Deal 15 damage and apply 2 Burn." },
  { id: "frost-flask", name: "Frost Flask", icon: "🧊", color: "#a8e6ff", target: "all", applyAll: { chill: 4 }, price: 40, text: "Apply 4 Chill to ALL enemies." },
  { id: "venom-vial", name: "Venom Vial", icon: "☠", color: "#8dff57", target: "enemy", apply: { poison: 7 }, price: 40, text: "Apply 7 Poison." },
  { id: "energy-tonic", name: "Energy Tonic", icon: "⚡", color: "#39d5ff", target: "self", energy: 2, price: 45, text: "Gain 2 Energy." },
  { id: "block-brew", name: "Block Brew", icon: "🛡", color: "#ffd23c", target: "self", block: 14, price: 35, text: "Gain 14 Block." },
  { id: "strength-serum", name: "Strength Serum", icon: "💪", color: "#ff9d3c", target: "self", selfApply: { strength: 2 }, price: 50, text: "Gain 2 Strength for this combat." },
  { id: "swift-draught", name: "Swift Draught", icon: "🌀", color: "#c39bff", target: "self", draw: 3, price: 45, text: "Draw 3 cards." },
];

export const POTION_MAP = Object.fromEntries(POTIONS.map((p) => [p.id, p]));
