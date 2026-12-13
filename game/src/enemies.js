// enemies.js — the SCRAPFORGE bestiary: 30 enemies over 3 acts.
//
// Act I is the Ashen Yard (Ember), Act II the Sunken Conductor
// (Volt/Frost), Act III the Plague Crucible (Toxin). Each enemy is
// data: a health range, the Gold and Scrap it drops, and a weighted
// move list the combat engine turns into visible intents — attack
// (dmg × hits), block, buff (Strength), debuff (statuses on the
// player) or attackdebuff. Bosses enrage below half health.

export const ENEMIES = [
  // ---------------- Act I — The Ashen Yard ----------------
  { id: "rust-hound", name: "Rust Hound", act: 1, tier: "normal", element: "ember", icon: "🐺", hp: [26, 30], gold: [8, 14], scrap: [10, 16],
    moves: [ { kind: "attack", dmg: 5, weight: 3 }, { kind: "attack", dmg: 4, hits: 2, weight: 2 }, { kind: "buff", str: 1, weight: 1 } ] },
  { id: "cinder-imp", name: "Cinder Imp", act: 1, tier: "normal", element: "ember", icon: "👺", hp: [20, 24], gold: [6, 12], scrap: [8, 14],
    moves: [ { kind: "attack", dmg: 5, weight: 3 }, { kind: "attackdebuff", dmg: 3, apply: { burn: 2 }, weight: 2 }, { kind: "block", block: 6, weight: 1 } ] },
  { id: "scrap-golem", name: "Scrap Golem", act: 1, tier: "normal", element: "neutral", icon: "🗿", hp: [38, 44], gold: [10, 16], scrap: [18, 26],
    moves: [ { kind: "attack", dmg: 8, weight: 3 }, { kind: "block", block: 10, weight: 2 }, { kind: "attack", dmg: 5, hits: 2, weight: 1 } ] },
  { id: "soot-bat", name: "Soot Bat", act: 1, tier: "normal", element: "ember", icon: "🦇", hp: [16, 20], gold: [5, 10], scrap: [6, 12],
    moves: [ { kind: "attack", dmg: 4, weight: 3 }, { kind: "attack", dmg: 2, hits: 3, weight: 2 }, { kind: "debuff", apply: { weak: 1 }, weight: 1 } ] },
  { id: "ember-snail", name: "Ember Snail", act: 1, tier: "normal", element: "ember", icon: "🐌", hp: [32, 38], gold: [8, 13], scrap: [12, 18],
    moves: [ { kind: "block", block: 12, weight: 2 }, { kind: "attack", dmg: 6, weight: 2 }, { kind: "attackdebuff", dmg: 4, apply: { burn: 2 }, weight: 1 } ] },
  { id: "furnace-rat", name: "Furnace Rat", act: 1, tier: "normal", element: "ember", icon: "🐀", hp: [22, 26], gold: [6, 11], scrap: [9, 15],
    moves: [ { kind: "attack", dmg: 5, weight: 3 }, { kind: "attack", dmg: 8, weight: 1 }, { kind: "buff", str: 1, weight: 1 } ] },
  { id: "coal-sprite", name: "Coal Sprite", act: 1, tier: "normal", element: "ember", icon: "🧚", hp: [18, 22], gold: [7, 13], scrap: [8, 13],
    moves: [ { kind: "attack", dmg: 6, weight: 2 }, { kind: "debuff", apply: { vuln: 1 }, weight: 2 }, { kind: "block", block: 5, weight: 1 } ] },
  { id: "bellows-brute", name: "Twin-Bellows Brute", act: 1, tier: "elite", element: "ember", icon: "🦍", hp: [74, 82], gold: [30, 45], scrap: [30, 42],
    moves: [ { kind: "attack", dmg: 12, weight: 3 }, { kind: "attack", dmg: 6, hits: 2, weight: 2 }, { kind: "buff", str: 2, weight: 1 }, { kind: "block", block: 12, weight: 1 } ] },
  { id: "ashen-foreman", name: "The Ashen Foreman", act: 1, tier: "elite", element: "ember", icon: "⛏", hp: [68, 76], gold: [32, 48], scrap: [28, 40],
    moves: [ { kind: "attack", dmg: 10, weight: 3 }, { kind: "attackdebuff", dmg: 7, apply: { burn: 3 }, weight: 2 }, { kind: "debuff", apply: { frail: 1 }, weight: 1 } ] },
  { id: "magma-heart", name: "MAGMA HEART, THE FIRST FURNACE", act: 1, tier: "boss", element: "ember", icon: "🌋", hp: [150, 150], gold: [90, 110], scrap: [60, 80], enrage: { str: 3 },
    moves: [ { kind: "attack", dmg: 13, weight: 3 }, { kind: "attack", dmg: 7, hits: 2, weight: 2 }, { kind: "attackdebuff", dmg: 6, apply: { burn: 3 }, weight: 2 }, { kind: "block", block: 15, weight: 1 }, { kind: "buff", str: 2, weight: 1 } ] },

  // ---------------- Act II — The Sunken Conductor ----------------
  { id: "static-eel", name: "Static Eel", act: 2, tier: "normal", element: "volt", icon: "🐍", hp: [28, 34], gold: [10, 16], scrap: [12, 18],
    moves: [ { kind: "attack", dmg: 7, weight: 3 }, { kind: "attackdebuff", dmg: 5, apply: { weak: 1 }, weight: 2 }, { kind: "block", block: 8, weight: 1 } ] },
  { id: "storm-crow", name: "Storm Crow", act: 2, tier: "normal", element: "volt", icon: "🐦‍⬛", hp: [24, 29], gold: [9, 15], scrap: [10, 16],
    moves: [ { kind: "attack", dmg: 5, hits: 2, weight: 2 }, { kind: "attack", dmg: 9, weight: 2 }, { kind: "buff", str: 1, weight: 1 } ] },
  { id: "galvanic-monk", name: "Galvanic Monk", act: 2, tier: "normal", element: "volt", icon: "🧘", hp: [36, 42], gold: [11, 17], scrap: [14, 20],
    moves: [ { kind: "attack", dmg: 8, weight: 3 }, { kind: "block", block: 11, weight: 2 }, { kind: "buff", str: 2, weight: 1 } ] },
  { id: "frost-wisp", name: "Frost Wisp", act: 2, tier: "normal", element: "frost", icon: "🕯", hp: [22, 27], gold: [9, 14], scrap: [10, 15],
    moves: [ { kind: "attack", dmg: 6, weight: 2 }, { kind: "debuff", apply: { frail: 1 }, weight: 2 }, { kind: "attack", dmg: 10, weight: 1 } ] },
  { id: "icebound-hulk", name: "Icebound Hulk", act: 2, tier: "normal", element: "frost", icon: "🧊", hp: [50, 56], gold: [12, 19], scrap: [16, 24],
    moves: [ { kind: "attack", dmg: 11, weight: 3 }, { kind: "block", block: 14, weight: 2 }, { kind: "attack", dmg: 6, hits: 2, weight: 1 } ] },
  { id: "tesla-hound", name: "Tesla Hound", act: 2, tier: "normal", element: "volt", icon: "🐕", hp: [30, 36], gold: [10, 16], scrap: [13, 19],
    moves: [ { kind: "attack", dmg: 8, weight: 3 }, { kind: "attack", dmg: 4, hits: 3, weight: 2 }, { kind: "debuff", apply: { vuln: 1 }, weight: 1 } ] },
  { id: "mire-lurker", name: "Mire Lurker", act: 2, tier: "normal", element: "frost", icon: "🐊", hp: [34, 40], gold: [10, 15], scrap: [12, 18],
    moves: [ { kind: "attack", dmg: 9, weight: 2 }, { kind: "attackdebuff", dmg: 6, apply: { weak: 1 }, weight: 2 }, { kind: "block", block: 9, weight: 1 } ] },
  { id: "the-conductor", name: "The Conductor", act: 2, tier: "elite", element: "volt", icon: "🎩", hp: [86, 94], gold: [38, 55], scrap: [34, 46],
    moves: [ { kind: "attack", dmg: 9, hits: 2, weight: 3 }, { kind: "attack", dmg: 15, weight: 2 }, { kind: "buff", str: 2, weight: 1 }, { kind: "debuff", apply: { weak: 1, frail: 1 }, weight: 1 } ] },
  { id: "avalanche-matron", name: "Avalanche Matron", act: 2, tier: "elite", element: "frost", icon: "👸", hp: [92, 100], gold: [36, 52], scrap: [32, 44],
    moves: [ { kind: "attack", dmg: 14, weight: 3 }, { kind: "block", block: 18, weight: 2 }, { kind: "attackdebuff", dmg: 8, apply: { frail: 1 }, weight: 2 }, { kind: "buff", str: 1, weight: 1 } ] },
  { id: "tempest-sovereign", name: "TEMPEST SOVEREIGN, VOICE OF THE STORM", act: 2, tier: "boss", element: "volt", icon: "⛈", hp: [190, 190], gold: [100, 125], scrap: [70, 90], enrage: { str: 4 },
    moves: [ { kind: "attack", dmg: 11, hits: 2, weight: 3 }, { kind: "attack", dmg: 17, weight: 2 }, { kind: "attackdebuff", dmg: 8, apply: { weak: 1 }, weight: 2 }, { kind: "block", block: 18, weight: 1 }, { kind: "buff", str: 2, weight: 1 } ] },

  // ---------------- Act III — The Plague Crucible ----------------
  { id: "spore-husk", name: "Spore Husk", act: 3, tier: "normal", element: "toxin", icon: "🍄", hp: [36, 43], gold: [12, 18], scrap: [14, 20],
    moves: [ { kind: "attack", dmg: 9, weight: 3 }, { kind: "attackdebuff", dmg: 5, apply: { poison: 3 }, weight: 2 }, { kind: "block", block: 10, weight: 1 } ] },
  { id: "rot-angel", name: "Rot Angel", act: 3, tier: "normal", element: "toxin", icon: "👼", hp: [31, 37], gold: [13, 19], scrap: [12, 18],
    moves: [ { kind: "attack", dmg: 8, weight: 2 }, { kind: "attack", dmg: 5, hits: 2, weight: 2 }, { kind: "debuff", apply: { vuln: 1 }, weight: 1 } ] },
  { id: "venom-acolyte", name: "Venom Acolyte", act: 3, tier: "normal", element: "toxin", icon: "🧙", hp: [34, 40], gold: [12, 18], scrap: [14, 21],
    moves: [ { kind: "attackdebuff", dmg: 6, apply: { poison: 4 }, weight: 3 }, { kind: "attack", dmg: 10, weight: 2 }, { kind: "buff", str: 1, weight: 1 } ] },
  { id: "bile-titan", name: "Bile Titan", act: 3, tier: "normal", element: "toxin", icon: "🦖", hp: [55, 63], gold: [14, 21], scrap: [18, 26],
    moves: [ { kind: "attack", dmg: 13, weight: 3 }, { kind: "block", block: 13, weight: 2 }, { kind: "attackdebuff", dmg: 7, apply: { poison: 3 }, weight: 1 } ] },
  { id: "corpse-lantern", name: "Corpse Lantern", act: 3, tier: "normal", element: "toxin", icon: "🏮", hp: [28, 34], gold: [11, 17], scrap: [11, 17],
    moves: [ { kind: "attack", dmg: 7, weight: 2 }, { kind: "debuff", apply: { weak: 1, frail: 1 }, weight: 2 }, { kind: "attack", dmg: 11, weight: 1 } ] },
  { id: "fever-dream", name: "Fever Dream", act: 3, tier: "normal", element: "toxin", icon: "🌀", hp: [26, 32], gold: [12, 18], scrap: [10, 16],
    moves: [ { kind: "attack", dmg: 6, hits: 2, weight: 3 }, { kind: "attackdebuff", dmg: 4, apply: { poison: 2 }, weight: 2 }, { kind: "buff", str: 2, weight: 1 } ] },
  { id: "miasma-wraith", name: "Miasma Wraith", act: 3, tier: "normal", element: "toxin", icon: "👻", hp: [33, 39], gold: [12, 18], scrap: [13, 19],
    moves: [ { kind: "attack", dmg: 10, weight: 3 }, { kind: "attackdebuff", dmg: 6, apply: { vuln: 1 }, weight: 2 }, { kind: "block", block: 11, weight: 1 } ] },
  { id: "head-surgeon", name: "The Head Surgeon", act: 3, tier: "elite", element: "toxin", icon: "🩺", hp: [100, 110], gold: [45, 62], scrap: [38, 50],
    moves: [ { kind: "attack", dmg: 16, weight: 3 }, { kind: "attack", dmg: 8, hits: 2, weight: 2 }, { kind: "attackdebuff", dmg: 9, apply: { poison: 4 }, weight: 2 }, { kind: "buff", str: 2, weight: 1 } ] },
  { id: "mother-of-plagues", name: "Mother of Plagues", act: 3, tier: "elite", element: "toxin", icon: "🦠", hp: [106, 116], gold: [44, 60], scrap: [40, 52],
    moves: [ { kind: "attackdebuff", dmg: 10, apply: { poison: 5 }, weight: 3 }, { kind: "attack", dmg: 14, weight: 2 }, { kind: "debuff", apply: { weak: 1, vuln: 1 }, weight: 1 }, { kind: "block", block: 16, weight: 1 } ] },
  { id: "the-crucible", name: "THE CRUCIBLE, HEART OF ROT", act: 3, tier: "boss", element: "toxin", icon: "☣", hp: [240, 240], gold: [130, 160], scrap: [90, 120], enrage: { str: 4 },
    moves: [ { kind: "attack", dmg: 14, hits: 2, weight: 3 }, { kind: "attack", dmg: 20, weight: 2 }, { kind: "attackdebuff", dmg: 9, apply: { poison: 5 }, weight: 2 }, { kind: "block", block: 20, weight: 1 }, { kind: "buff", str: 3, weight: 1 } ] },
];

export const ENEMY_MAP = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

/** Encounter tables: per act and tier, lists of enemy-id groups. */
export const ENCOUNTERS = {
  1: {
    normal: [
      ["rust-hound"], ["cinder-imp", "cinder-imp"], ["scrap-golem"], ["soot-bat", "soot-bat", "furnace-rat"],
      ["ember-snail"], ["furnace-rat", "coal-sprite"], ["rust-hound", "coal-sprite"], ["ember-snail", "soot-bat"],
      ["scrap-golem", "cinder-imp"], ["rust-hound", "rust-hound"],
    ],
    elite: [["bellows-brute"], ["ashen-foreman"], ["ashen-foreman", "cinder-imp"]],
    boss: [["magma-heart"]],
  },
  2: {
    normal: [
      ["static-eel"], ["storm-crow", "storm-crow"], ["galvanic-monk"], ["frost-wisp", "frost-wisp"],
      ["icebound-hulk"], ["tesla-hound"], ["mire-lurker", "static-eel"], ["storm-crow", "frost-wisp"],
      ["icebound-hulk", "frost-wisp"], ["galvanic-monk", "tesla-hound"],
    ],
    elite: [["the-conductor"], ["avalanche-matron"], ["the-conductor", "storm-crow"]],
    boss: [["tempest-sovereign"]],
  },
  3: {
    normal: [
      ["spore-husk"], ["rot-angel"], ["venom-acolyte", "corpse-lantern"], ["bile-titan"],
      ["fever-dream", "fever-dream"], ["miasma-wraith"], ["spore-husk", "venom-acolyte"],
      ["bile-titan", "corpse-lantern"], ["rot-angel", "miasma-wraith"], ["venom-acolyte", "fever-dream"],
    ],
    elite: [["head-surgeon"], ["mother-of-plagues"], ["head-surgeon", "corpse-lantern"]],
    boss: [["the-crucible"]],
  },
};
