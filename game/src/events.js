// events.js — 16 events for SCRAPFORGE's ? rooms.
//
// An event is a short story with 2–3 choices. Each choice's apply()
// receives the run and an fx object of run-manipulation helpers from
// state.js, changes the run, and returns the sentence the player
// reads about what happened. Events are where the run bends: relics
// for blood, cards for gold, upgrades for scrap.

export const EVENTS = [
  {
    id: "sunken-bell", name: "The Sunken Bell", icon: "🔔", acts: null,
    text: "A cathedral bell lies half-buried in slag, still warm. Something inside it is humming your name.",
    choices: [
      { label: "Ring it", desc: "Take 6 damage. Gain a relic.", apply: (run, fx) => { fx.hurt(run, 6); const r = fx.gainRelic(run); return `The toll cracks your ribs — and shakes loose ${r}.`; } },
      { label: "Melt it down", desc: "Gain 55 Scrap.", apply: (run, fx) => { fx.gainScrap(run, 55); return "Bronze runs like honey. The humming stops."; } },
      { label: "Walk away", desc: "Nothing happens.", apply: () => "The humming follows you for three corridors. Then it gives up." },
    ],
  },
  {
    id: "gamblers-ghost", name: "A Gambler's Ghost", icon: "🎲", acts: null,
    text: "A translucent croupier rakes invisible chips. 'One hand,' he says. 'Winner takes the pot. I always did love a sucker.'",
    choices: [
      { label: "Bet 40 Gold", desc: "55%: win 80 Gold. 45%: lose it.", apply: (run, fx) => { if (run.gold < 40) return "Your purse is too light. The ghost shrugs and fades."; fx.loseGold(run, 40); if (run.rng.chance(0.55)) { fx.gainGold(run, 80); return "A pair of queens. The ghost pays out, applauding with hands that make no sound."; } return "He turns over a straight flush and rakes your gold into the dark."; } },
      { label: "Bet your blood", desc: "Take 5 damage. Gain 30 Gold.", apply: (run, fx) => { fx.hurt(run, 5); fx.gainGold(run, 30); return "'House always pays for blood,' he says, and it does."; } },
      { label: "Refuse", desc: "Nothing happens.", apply: () => "He deals a hand to the empty chair instead. It wins." },
    ],
  },
  {
    id: "kind-surgeon", name: "The Kind Surgeon", icon: "🩺", acts: null,
    text: "'You are carrying something rotten,' says the surgeon, polishing a saw. 'I can take it out. My fee is small. My hands are steady.'",
    choices: [
      { label: "Surgery — 30 Gold", desc: "Remove a random non-rare card from your deck.", apply: (run, fx) => { if (run.gold < 30) return "You cannot pay. She waves you off, kindly."; fx.loseGold(run, 30); const c = fx.removeRandomCard(run, ["common", "starter"]); return c ? `She removes ${c} and stitches you shut. You feel lighter.` : "She finds nothing worth removing and refunds your dignity, if not your gold."; } },
      { label: "Free checkup", desc: "Heal 10 HP.", apply: (run, fx) => { fx.heal(run, 10); return "Bandages, broth, and a stern lecture about blocking more."; } },
    ],
  },
  {
    id: "scrap-shrine", name: "Shrine of the Forge", icon: "⛩", acts: null,
    text: "A shrine built from a thousand broken swords. An offering bowl of black iron waits, patient as debt.",
    choices: [
      { label: "Offer 30 Scrap", desc: "Upgrade a random card.", apply: (run, fx) => { if (run.scrap < 30) return "The bowl stays empty. The shrine says nothing, eloquently."; run.scrap -= 30; const c = fx.upgradeRandom(run); return c ? `The bowl glows. ${c} comes back reforged.` : "The shrine accepts your scrap but finds nothing to improve."; } },
      { label: "Offer blood", desc: "Take 8 damage. Gain a relic.", apply: (run, fx) => { fx.hurt(run, 8); const r = fx.gainRelic(run); return `Your blood steams on the iron. The shrine gives you ${r}.`; } },
      { label: "Sweep the steps", desc: "Gain 20 Scrap.", apply: (run, fx) => { fx.gainScrap(run, 20); return "Honest work. The last worshipper left sweepings worth taking."; } },
    ],
  },
  {
    id: "drowned-library", name: "The Drowned Library", icon: "📚", acts: [2, 3],
    text: "Shelves of manuals rot in black water. One book floats open, dry as bone, to a page with your name in the margin.",
    choices: [
      { label: "Read your page", desc: "Upgrade a random card.", apply: (run, fx) => { const c = fx.upgradeRandom(run); return c ? `The margin notes are in your handwriting. ${c} is better now.` : "The page is blank. Perhaps that is the lesson."; } },
      { label: "Burn it for warmth", desc: "Heal 14 HP.", apply: (run, fx) => { fx.heal(run, 14); return "Forbidden knowledge makes excellent kindling."; } },
      { label: "Take a soggy card", desc: "Add a random card to your deck.", apply: (run, fx) => { const c = fx.addRandomCard(run); return `You dry ${c} by the fire. It still works.`; } },
    ],
  },
  {
    id: "lightning-rod", name: "The Lightning Rod", icon: "🗼", acts: [2, 3],
    text: "A copper rod juts from the floor, hair standing on end all around it. The air tastes of pennies and weather.",
    choices: [
      { label: "Grab it", desc: "Take 5 damage. Add a random Volt card.", apply: (run, fx) => { fx.hurt(run, 5); const c = fx.addRandomCard(run, null, "volt"); return `The world whites out. When it comes back, ${c} is burned into your deck.`; } },
      { label: "Strip the copper", desc: "Gain 30 Gold.", apply: (run, fx) => { fx.gainGold(run, 30); return "Copper is copper. The storm will have to ground itself elsewhere."; } },
    ],
  },
  {
    id: "frozen-merchant", name: "The Frozen Merchant", icon: "🥶", acts: [2, 3],
    text: "A merchant stands frozen mid-haggle, one hand raised, a relic glittering in his icy palm. His eyes move. His eyes definitely move.",
    choices: [
      { label: "Buy the relic — 75 Gold", desc: "Gain a relic.", apply: (run, fx) => { if (run.gold < 75) return "His eyes say: come back richer."; fx.loseGold(run, 75); const r = fx.gainRelic(run); return `The ice around his fingers cracks. ${r} is yours. Fair trade.`; } },
      { label: "Pry it loose", desc: "Take 10 damage. Gain a relic.", apply: (run, fx) => { fx.hurt(run, 10); const r = fx.gainRelic(run); return `The ice takes some of you as payment. You take ${r}.`; } },
      { label: "Thaw him out", desc: "Heal 8 HP. Gain 15 Gold.", apply: (run, fx) => { fx.heal(run, 8); fx.gainGold(run, 15); return "He insists on paying for the rescue, and on selling you soup. The soup is wonderful."; } },
    ],
  },
  {
    id: "pit-of-teeth", name: "The Pit of Teeth", icon: "🦷", acts: null,
    text: "A pit in the floor, lined with teeth like a throat that forgot its body. Gold glints at the bottom, between the molars.",
    choices: [
      { label: "Climb down", desc: "Take 9 damage. Gain 60 Gold.", apply: (run, fx) => { fx.hurt(run, 9); fx.gainGold(run, 60); return "The teeth close politely behind you. The gold is real, and so are the scars."; } },
      { label: "Feed it scrap", desc: "Lose 25 Scrap. Gain a random potion.", apply: (run, fx) => { if (run.scrap < 25) return "It sniffs your empty hands and yawns."; run.scrap -= 25; const p = fx.gainPotion(run); return p ? `It burps up ${p}. You do not ask.` : "It burps up nothing. Your belt is full anyway."; } },
      { label: "Walk around", desc: "Nothing happens.", apply: () => "The pit sighs, disappointed, like a door closing." },
    ],
  },
  {
    id: "alchemists-mistake", name: "The Alchemist's Mistake", icon: "🧫", acts: [3],
    text: "A laboratory, recently and violently vacated. Three flasks survive: one green and bubbling, two corked, all labelled in a hand that got shakier.",
    choices: [
      { label: "Drink the green one", desc: "??? (It is probably fine.)", apply: (run, fx) => { if (run.rng.chance(0.6)) { fx.heal(run, 18); return "Minty! Warm! Your wounds knit themselves while you watch."; } fx.hurt(run, 8); return "It tastes like a hospital fire. You lose 8 HP and some dignity."; } },
      { label: "Bottle the survivors", desc: "Gain 2 random potions.", apply: (run, fx) => { const a = fx.gainPotion(run); const b = fx.gainPotion(run); return a || b ? "You cork them carefully, at arm's length." : "Your belt is full. You leave them for the next optimist."; } },
      { label: "Smash everything", desc: "Add a random Toxin card.", apply: (run, fx) => { const c = fx.addRandomCard(run, null, "toxin"); return `The fumes teach you something permanent: ${c}.`; } },
    ],
  },
  {
    id: "old-battlefield", name: "The Old Battlefield", icon: "⚔", acts: null,
    text: "Rusted ranks of the last forge-war, still standing at attention under a skin of ash. Nobody collected their equipment. Or them.",
    choices: [
      { label: "Loot the field", desc: "Gain 45 Scrap and 20 Gold.", apply: (run, fx) => { fx.gainScrap(run, 45); fx.gainGold(run, 20); return "You work the rows like a harvest. The dead do not object."; } },
      { label: "Bury the dead", desc: "Gain 4 Max HP.", apply: (run, fx) => { fx.gainMaxHp(run, 4); return "It takes an hour. Your arms ache. Something in you settles."; } },
      { label: "Take a weapon", desc: "Add a random Attack card.", apply: (run, fx) => { const c = fx.addRandomCard(run, null, null, "attack"); return `You take ${c} from hands that no longer need it.`; } },
    ],
  },
  {
    id: "singing-pipe", name: "The Singing Pipe", icon: "🎵", acts: null,
    text: "A steam pipe runs the length of the corridor, humming a tune with verses. The longer you listen, the more the words sound like instructions.",
    choices: [
      { label: "Listen to the end", desc: "Add a random Power card.", apply: (run, fx) => { const c = fx.addRandomCard(run, null, null, "power"); return `The last verse is a blueprint. You build ${c} from memory.`; } },
      { label: "Kick it quiet", desc: "Take 4 damage. Gain 35 Scrap.", apply: (run, fx) => { fx.hurt(run, 4); fx.gainScrap(run, 35); return "It shrieks, sheds a panel, and shuts up. Worth it."; } },
      { label: "Hum along", desc: "Heal 6 HP.", apply: (run, fx) => { fx.heal(run, 6); return "Two-part harmony with a pipe. Strangely restful."; } },
    ],
  },
  {
    id: "mirror-of-ash", name: "The Mirror of Ash", icon: "🪞", acts: null,
    text: "A mirror of polished slag. Your reflection is you, but finished: scarred, laden with relics, smiling like the bill came due and someone else paid.",
    choices: [
      { label: "Face yourself", desc: "Take 6 damage. Upgrade 2 random cards.", apply: (run, fx) => { fx.hurt(run, 6); const a = fx.upgradeRandom(run); const b = fx.upgradeRandom(run); return a || b ? "Your reflection shows you every mistake you are about to stop making." : "Your reflection shrugs: nothing left to improve."; } },
      { label: "Shatter it", desc: "Remove a random non-rare card.", apply: (run, fx) => { const c = fx.removeRandomCard(run, ["common", "starter", "uncommon"]); return c ? `Seven years of bad luck, minus ${c}. A bargain.` : "It shatters into grey sand. Nothing was reflected worth keeping."; } },
      { label: "Look away", desc: "Nothing happens.", apply: () => "Behind you, quietly, the smiling stops." },
    ],
  },
  {
    id: "last-lantern", name: "The Last Lantern", icon: "🏮", acts: null,
    text: "A paper lantern burns at a crossroads with no wind to trouble it. The light is the exact colour of late afternoon, three floors underground.",
    choices: [
      { label: "Take the oil", desc: "Gain a Fire Flask and 20 Scrap.", apply: (run, fx) => { fx.gainPotion(run, "fire-flask"); fx.gainScrap(run, 20); return "The flame leans toward your flask like it is saying goodbye."; } },
      { label: "Rest in the light", desc: "Heal 12 HP.", apply: (run, fx) => { fx.heal(run, 12); return "For a while, the foundry is just a place, and you are just tired."; } },
      { label: "Blow it out", desc: "Take 7 damage. Add a random rare card.", apply: (run, fx) => { fx.hurt(run, 7); const c = fx.addRandomCard(run, "rare"); return `In the sudden dark, something presses ${c} into your hand and leaves.`; } },
    ],
  },
  {
    id: "wandering-smith", name: "The Wandering Smith", icon: "🧑‍🏭", acts: null,
    text: "A smith with a forge on a cart and no shop, no sign, no small talk. 'I fix edges,' she says. 'Edges is all I fix.'",
    choices: [
      { label: "Commission — 50 Gold", desc: "Upgrade a random card.", apply: (run, fx) => { if (run.gold < 50) return "'Edges costs,' she says, and rolls on."; fx.loseGold(run, 50); const c = fx.upgradeRandom(run); return c ? `She works in silence. ${c} comes back singing.` : "She finds nothing to improve and keeps the gold for the compliment."; } },
      { label: "Watch her work", desc: "Gain 15 Scrap.", apply: (run, fx) => { fx.gainScrap(run, 15); return "You sweep her floor without being asked. She pretends not to notice the payment."; } },
    ],
  },
  {
    id: "quiet-room", name: "The Quiet Room", icon: "🛋", acts: null,
    text: "A room with cushions, a low table, and a silence so complete it has texture. A sign reads: ONE GUEST. NO WEAPONS. NO HURRY.",
    choices: [
      { label: "Sleep properly", desc: "Heal 20 HP.", apply: (run, fx) => { fx.heal(run, 20); return "You dream of nothing at all, and it is the best dream of your life."; } },
      { label: "Meditate", desc: "Add a random Power card.", apply: (run, fx) => { const c = fx.addRandomCard(run, null, null, "power"); return `In the quiet, an idea finishes itself: ${c}.`; } },
      { label: "Search the cushions", desc: "Gain 30 Gold.", apply: (run, fx) => { fx.gainGold(run, 30); return "Previous guests were tippers. You are a finder. It balances out."; } },
    ],
  },
  {
    id: "heart-of-the-foundry", name: "Heart of the Foundry", icon: "❤‍🔥", acts: [3],
    text: "The foundry's first coal, burning since before the mountain had a name. It is not hot. It is honest, which is worse.",
    choices: [
      { label: "Take a coal", desc: "Take 10 damage. Gain 10 Max HP.", apply: (run, fx) => { fx.hurt(run, 10); fx.gainMaxHp(run, 10); return "It burns a brand into your palm in the shape of a door."; } },
      { label: "Forge bare-handed", desc: "Add a random upgraded card.", apply: (run, fx) => { const c = fx.addRandomCard(run, null, null, null, true); return `Your hands come out of the fire holding ${c}, unburned and humming.`; } },
      { label: "Commune", desc: "Gain a rare relic.", apply: (run, fx) => { const r = fx.gainRelic(run, "rare"); return `The coal shows you its memory of being a forest. It gives you ${r} for remembering.`; } },
    ],
  },
];

export const EVENT_MAP = Object.fromEntries(EVENTS.map((e) => [e.id, e]));
