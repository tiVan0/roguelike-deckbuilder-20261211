// cards.js — the 40-card catalog of Blackwater Descent: 16 Attacks,
// 18 Skills, 6 Powers, every card with one upgrade (the "+" version).
// Effects are data; combat.js interprets them, so the preview the player
// reads and the damage that lands share one calculation.
//
// fx keys: dmg, hits, burn, burnAll, burnPlusBurn, vuln, weak, weakAll,
// block, draw, energy, wick, setWick, halfBlock, lowHpBonus, strength,
// power + powerValue. target: 'enemy' (pick a foe), 'all', or 'self'.
(function () {
  var ED = globalThis.ED = globalThis.ED || {};

  ED.CardCatalog = [
    // ---- Attacks (16) ----
    { id: 'strike', name: 'Strike', type: 'Attack', rarity: 'Common', cost: 1, target: 'enemy', art: 'pick',
      text: 'Deal 6 damage.', textUp: 'Deal 9 damage.',
      fx: { dmg: 6 }, fxUp: { dmg: 9 } },
    { id: 'coal-jab', name: 'Coal Jab', type: 'Attack', rarity: 'Common', cost: 0, target: 'enemy', art: 'rivet',
      text: 'Deal 3 damage.', textUp: 'Deal 5 damage.',
      fx: { dmg: 3 }, fxUp: { dmg: 5 } },
    { id: 'oil-flask', name: 'Oil Flask', type: 'Attack', rarity: 'Common', cost: 1, target: 'enemy', art: 'flask',
      text: 'Deal 4 damage. Apply Burn 3.', textUp: 'Deal 6 damage. Apply Burn 4.',
      fx: { dmg: 4, burn: 3 }, fxUp: { dmg: 6, burn: 4 } },
    { id: 'hook-cut', name: 'Hook Cut', type: 'Attack', rarity: 'Common', cost: 1, target: 'enemy', art: 'hook',
      text: 'Deal 7 damage. Draw 1.', textUp: 'Deal 10 damage. Draw 1.',
      fx: { dmg: 7, draw: 1 }, fxUp: { dmg: 10, draw: 1 } },
    { id: 'twin-sparks', name: 'Twin Sparks', type: 'Attack', rarity: 'Common', cost: 1, target: 'enemy', art: 'fan',
      text: 'Deal 4 damage twice.', textUp: 'Deal 5 damage twice.',
      fx: { dmg: 4, hits: 2 }, fxUp: { dmg: 5, hits: 2 } },
    { id: 'furnace-sweep', name: 'Furnace Sweep', type: 'Attack', rarity: 'Common', cost: 1, target: 'all', art: 'lantern',
      text: 'Deal 4 damage to ALL foes.', textUp: 'Deal 6 damage to ALL foes.',
      fx: { dmg: 4 }, fxUp: { dmg: 6 } },
    { id: 'breakwater', name: 'Breakwater', type: 'Attack', rarity: 'Uncommon', cost: 1, target: 'enemy', art: 'shield',
      text: 'Deal 6 damage. Gain 5 Block.', textUp: 'Deal 9 damage. Gain 7 Block.',
      fx: { dmg: 6, block: 5 }, fxUp: { dmg: 9, block: 7 } },
    { id: 'soot-needle', name: 'Soot Needle', type: 'Attack', rarity: 'Uncommon', cost: 1, target: 'enemy', art: 'needle',
      text: 'Deal 5 damage. Apply Weak 1.', textUp: 'Deal 7 damage. Apply Weak 2.',
      fx: { dmg: 5, weak: 1 }, fxUp: { dmg: 7, weak: 2 } },
    { id: 'lantern-spear', name: 'Lantern Spear', type: 'Attack', rarity: 'Uncommon', cost: 2, target: 'enemy', art: 'spear',
      text: 'Deal 15 damage.', textUp: 'Deal 20 damage.',
      fx: { dmg: 15 }, fxUp: { dmg: 20 } },
    { id: 'ash-harpoon', name: 'Ash Harpoon', type: 'Attack', rarity: 'Uncommon', cost: 1, target: 'enemy', art: 'hook',
      text: 'Deal 7 damage. If the foe is Burning, draw 2.',
      textUp: 'Deal 10 damage. If the foe is Burning, draw 2.',
      fx: { dmg: 7, drawIfBurning: 2 }, fxUp: { dmg: 10, drawIfBurning: 2 } },
    { id: 'rivet-storm', name: 'Rivet Storm', type: 'Attack', rarity: 'Uncommon', cost: 2, target: 'enemy', art: 'rivet',
      text: 'Deal 3 damage 4 times.', textUp: 'Deal 4 damage 4 times.',
      fx: { dmg: 3, hits: 4 }, fxUp: { dmg: 4, hits: 4 } },
    { id: 'pressure-strike', name: 'Pressure Strike', type: 'Attack', rarity: 'Uncommon', cost: 1, target: 'enemy', art: 'crack',
      text: 'Deal 5 damage + half your Block. Block is not spent.',
      textUp: 'Deal 8 damage + half your Block. Block is not spent.',
      fx: { dmg: 5, halfBlock: true }, fxUp: { dmg: 8, halfBlock: true } },
    { id: 'flashpoint', name: 'Flashpoint', type: 'Attack', rarity: 'Rare', cost: 1, target: 'enemy', art: 'blast',
      text: 'Deal 8 damage, +1 per Burn on the foe. Burn stays.',
      textUp: 'Deal 12 damage, +1 per Burn on the foe. Burn stays.',
      fx: { dmg: 8, burnPlusBurn: true }, fxUp: { dmg: 12, burnPlusBurn: true } },
    { id: 'last-light-lance', name: 'Last-Light Lance', type: 'Attack', rarity: 'Rare', cost: 2, target: 'enemy', art: 'sun',
      text: 'Deal 18 damage. +8 if your HP is 40 or less.',
      textUp: 'Deal 24 damage. +8 if your HP is 40 or less.',
      fx: { dmg: 18, lowHpBonus: 8 }, fxUp: { dmg: 24, lowHpBonus: 8 } },
    { id: 'blackwater-inferno', name: 'Blackwater Inferno', type: 'Attack', rarity: 'Rare', cost: 2, target: 'all', art: 'flame',
      text: 'Deal 9 damage and Burn 3 to ALL foes.',
      textUp: 'Deal 12 damage and Burn 5 to ALL foes.',
      fx: { dmg: 9, burnAll: 3 }, fxUp: { dmg: 12, burnAll: 5 } },
    { id: 'crown-splitter', name: 'Crown Splitter', type: 'Attack', rarity: 'Rare', cost: 2, target: 'enemy', art: 'crack',
      text: 'Deal 12 damage. Apply Vulnerable 2.',
      textUp: 'Deal 17 damage. Apply Vulnerable 3.',
      fx: { dmg: 12, vuln: 2 }, fxUp: { dmg: 17, vuln: 3 } },

    // ---- Skills (18) — each one primes the Wick ----
    { id: 'brace', name: 'Brace', type: 'Skill', rarity: 'Common', cost: 1, target: 'self', art: 'shield',
      text: 'Gain 5 Block.', textUp: 'Gain 8 Block.',
      fx: { block: 5 }, fxUp: { block: 8 } },
    { id: 'kindle', name: 'Kindle', type: 'Skill', rarity: 'Common', cost: 0, target: 'self', art: 'twig',
      text: 'Gain 2 Block.', textUp: 'Gain 4 Block.',
      fx: { block: 2 }, fxUp: { block: 4 } },
    { id: 'stoke', name: 'Stoke', type: 'Skill', rarity: 'Common', cost: 1, target: 'self', art: 'flame',
      text: 'Draw 2 cards.', textUp: 'Draw 3 cards.',
      fx: { draw: 2 }, fxUp: { draw: 3 } },
    { id: 'bulkhead', name: 'Bulkhead', type: 'Skill', rarity: 'Common', cost: 2, target: 'self', art: 'door',
      text: 'Gain 14 Block.', textUp: 'Gain 19 Block.',
      fx: { block: 14 }, fxUp: { block: 19 } },
    { id: 'douse', name: 'Douse', type: 'Skill', rarity: 'Common', cost: 1, target: 'enemy', art: 'drop',
      text: 'Gain 6 Block. Apply Weak 1.', textUp: 'Gain 9 Block. Apply Weak 1.',
      fx: { block: 6, weak: 1 }, fxUp: { block: 9, weak: 1 } },
    { id: 'oil-trail', name: 'Oil Trail', type: 'Skill', rarity: 'Common', cost: 1, target: 'all', art: 'flask',
      text: 'Apply Burn 3 to ALL foes.', textUp: 'Apply Burn 5 to ALL foes.',
      fx: { burnAll: 3 }, fxUp: { burnAll: 5 } },
    { id: 'mark-the-seam', name: 'Mark the Seam', type: 'Skill', rarity: 'Common', cost: 0, target: 'enemy', art: 'crack', exhaust: true,
      text: 'Apply Vulnerable 1. Exhaust.', textUp: 'Apply Vulnerable 2. Exhaust.',
      fx: { vuln: 1 }, fxUp: { vuln: 2 } },
    { id: 'salvage', name: 'Salvage', type: 'Skill', rarity: 'Common', cost: 0, target: 'self', art: 'compass', exhaust: true,
      text: 'Draw 1 card. Exhaust.', textUp: 'Draw 2 cards. Exhaust.',
      fx: { draw: 1 }, fxUp: { draw: 2 } },
    { id: 'lamp-trim', name: 'Lamp Trim', type: 'Skill', rarity: 'Uncommon', cost: 0, target: 'self', art: 'lantern',
      text: 'Gain 1 Wick and 3 Block.', textUp: 'Gain 1 Wick and 6 Block.',
      fx: { wick: 1, block: 3 }, fxUp: { wick: 1, block: 6 } },
    { id: 'reinforce', name: 'Reinforce', type: 'Skill', rarity: 'Uncommon', cost: 1, target: 'self', art: 'plate',
      text: 'Gain 8 Block. Draw 1.', textUp: 'Gain 11 Block. Draw 1.',
      fx: { block: 8, draw: 1 }, fxUp: { block: 11, draw: 1 } },
    { id: 'emergency-fuel', name: 'Emergency Fuel', type: 'Skill', rarity: 'Uncommon', cost: 0, target: 'self', art: 'flask', exhaust: true,
      text: 'Gain 1 Energy. Exhaust.', textUp: 'Gain 2 Energy. Exhaust.',
      fx: { energy: 1 }, fxUp: { energy: 2 } },
    { id: 'smoke-veil', name: 'Smoke Veil', type: 'Skill', rarity: 'Uncommon', cost: 1, target: 'all', art: 'veil',
      text: 'Weak 1 to ALL foes. Gain 4 Block.',
      textUp: 'Weak 2 to ALL foes. Gain 6 Block.',
      fx: { weakAll: 1, block: 4 }, fxUp: { weakAll: 2, block: 6 } },
    { id: 'deep-reservoir', name: 'Deep Reservoir', type: 'Skill', rarity: 'Uncommon', cost: 1, target: 'enemy', art: 'flask',
      text: 'Apply Burn 7.', textUp: 'Apply Burn 10.',
      fx: { burn: 7 }, fxUp: { burn: 10 } },
    { id: 'pressure-valve', name: 'Pressure Valve', type: 'Skill', rarity: 'Uncommon', cost: 0, target: 'self', art: 'pump', exhaust: true,
      text: 'Gain 4 Block. Exhaust.', textUp: 'Gain 7 Block. Exhaust.',
      fx: { block: 4 }, fxUp: { block: 7 } },
    { id: 'measured-breath', name: 'Measured Breath', type: 'Skill', rarity: 'Uncommon', cost: 1, target: 'self', art: 'veil',
      text: 'Gain 6 Block. Draw 2.', textUp: 'Gain 9 Block. Draw 2.',
      fx: { block: 6, draw: 2 }, fxUp: { block: 9, draw: 2 } },
    { id: 'final-match', name: 'Final Match', type: 'Skill', rarity: 'Rare', cost: 0, target: 'self', art: 'match', exhaust: true,
      text: 'Set Wick to 3. Draw 1. Exhaust.', textUp: 'Set Wick to 3. Draw 2. Exhaust.',
      fx: { setWick: 3, draw: 1 }, fxUp: { setWick: 3, draw: 2 } },
    { id: 'iron-sanctuary', name: 'Iron Sanctuary', type: 'Skill', rarity: 'Rare', cost: 2, target: 'self', art: 'door', exhaust: true,
      text: 'Gain 22 Block. Exhaust.', textUp: 'Gain 28 Block. Exhaust.',
      fx: { block: 22 }, fxUp: { block: 28 } },
    { id: 'furnace-draught', name: 'Furnace Draught', type: 'Skill', rarity: 'Rare', cost: 1, target: 'enemy', art: 'flame', exhaust: true,
      text: 'Apply Burn 5. Draw 2. Exhaust.', textUp: 'Apply Burn 8. Draw 2. Exhaust.',
      fx: { burn: 5, draw: 2 }, fxUp: { burn: 8, draw: 2 } },

    // ---- Powers (6) — leave circulation once played, may stack ----
    { id: 'oilheart', name: 'Oilheart', type: 'Power', rarity: 'Uncommon', cost: 1, target: 'self', art: 'heart',
      text: 'Power: at turn start, Burn 1 to ALL foes.',
      textUp: 'Power: at turn start, Burn 2 to ALL foes.',
      fx: { power: 'oilheart', powerValue: 1 }, fxUp: { power: 'oilheart', powerValue: 2 } },
    { id: 'riveted-coat', name: 'Riveted Coat', type: 'Power', rarity: 'Uncommon', cost: 1, target: 'self', art: 'plate',
      text: 'Power: at turn start, gain 3 Block.',
      textUp: 'Power: at turn start, gain 5 Block.',
      fx: { power: 'rivetedCoat', powerValue: 3 }, fxUp: { power: 'rivetedCoat', powerValue: 5 } },
    { id: 'bright-filament', name: 'Bright Filament', type: 'Power', rarity: 'Uncommon', cost: 1, target: 'self', art: 'lantern',
      text: 'Power: when Wick bursts, gain 4 Block.',
      textUp: 'Power: when Wick bursts, gain 6 Block.',
      fx: { power: 'brightFilament', powerValue: 4 }, fxUp: { power: 'brightFilament', powerValue: 6 } },
    { id: 'coal-memory', name: 'Coal Memory', type: 'Power', rarity: 'Uncommon', cost: 1, target: 'self', art: 'engine',
      text: 'Power: at turn start, gain 1 Wick.',
      textUp: 'Power: at turn start, gain 2 Wick.',
      fx: { power: 'coalMemory', powerValue: 1 }, fxUp: { power: 'coalMemory', powerValue: 2 } },
    { id: 'last-beacon', name: 'Last Beacon', type: 'Power', rarity: 'Rare', cost: 2, target: 'self', art: 'sun',
      text: 'Power: gain 3 Strength.', textUp: 'Power: gain 5 Strength.',
      fx: { power: 'lastBeacon', strength: 3 }, fxUp: { power: 'lastBeacon', strength: 5 } },
    { id: 'furnace-rhythm', name: 'Furnace Rhythm', type: 'Power', rarity: 'Rare', cost: 1, target: 'self', art: 'engine',
      text: 'Power: your first Skill each turn gains 4 extra Block.',
      textUp: 'Power: your first Skill each turn gains 7 extra Block.',
      fx: { power: 'furnaceRhythm', powerValue: 4 }, fxUp: { power: 'furnaceRhythm', powerValue: 7 } },
  ];
  ED.CARD_CATALOG = ED.CardCatalog;

  ED.cardById = function cardById(id) {
    for (var i = 0; i < ED.CardCatalog.length; i++) {
      if (ED.CardCatalog[i].id === id) return ED.CardCatalog[i];
    }
    return null;
  };

  // A deck entry is { id, up } — the catalog card plus its upgrade flag.
  ED.makeCard = function makeCard(id, up) { return { id: id, up: !!up }; };
  ED.cardFx = function cardFx(entry) {
    var c = ED.cardById(entry.id);
    return entry.up ? c.fxUp : c.fx;
  };
  ED.cardName = function cardName(entry) {
    return ED.cardById(entry.id).name + (entry.up ? '+' : '');
  };
  ED.cardText = function cardText(entry) {
    var c = ED.cardById(entry.id);
    return entry.up ? c.textUp : c.text;
  };
  ED.startingDeck = function startingDeck() {
    var deck = [], i;
    for (i = 0; i < 4; i++) deck.push(ED.makeCard('strike'));
    for (i = 0; i < 4; i++) deck.push(ED.makeCard('brace'));
    deck.push(ED.makeCard('oil-flask'));
    deck.push(ED.makeCard('kindle'));
    return deck;
  };
})();
