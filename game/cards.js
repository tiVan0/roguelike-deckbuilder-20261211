// cards.js — the 24-card catalog of Blackwater Descent: 10 Attacks, 10 Skills,
// 4 Powers. Every card has one upgrade (the "+" version). Effects are data;
// combat.js interprets them, so preview and resolution share one calculation.
(function () {
  var ED = globalThis.ED = globalThis.ED || {};

  // fx keys: dmg, hits, burn, burnIfBurning, vuln, weak, block, draw, energy,
  // heal, selfDmg, strength, intentBonus, ramBlock, power.
  ED.CARD_CATALOG = [
    // ---- Attacks (10) ----
    { id: 'coal-pick', name: 'Coal Pick', type: 'Attack', rarity: 'Common', cost: 1, target: 'enemy', art: 'pick',
      text: 'Deal 6 damage.', textUp: 'Deal 9 damage.',
      fx: { dmg: 6 }, fxUp: { dmg: 9 } },
    { id: 'ember-slash', name: 'Ember Slash', type: 'Attack', rarity: 'Common', cost: 1, target: 'enemy', art: 'flame',
      text: 'Deal 5 damage. Apply Burn 2.', textUp: 'Deal 7 damage. Apply Burn 3.',
      fx: { dmg: 5, burn: 2 }, fxUp: { dmg: 7, burn: 3 } },
    { id: 'rivet-shot', name: 'Rivet Shot', type: 'Attack', rarity: 'Common', cost: 0, target: 'enemy', art: 'rivet',
      text: 'Deal 3 damage.', textUp: 'Deal 5 damage.',
      fx: { dmg: 3 }, fxUp: { dmg: 5 } },
    { id: 'hookline', name: 'Hookline', type: 'Attack', rarity: 'Common', cost: 1, target: 'enemy', art: 'hook',
      text: 'Deal 5 damage. Draw 1.', textUp: 'Deal 8 damage. Draw 1.',
      fx: { dmg: 5, draw: 1 }, fxUp: { dmg: 8, draw: 1 } },
    { id: 'lantern-sweep', name: 'Lantern Sweep', type: 'Attack', rarity: 'Common', cost: 1, target: 'all', art: 'lantern',
      text: 'Deal 4 damage to ALL foes.', textUp: 'Deal 6 damage to ALL foes.',
      fx: { dmg: 4 }, fxUp: { dmg: 6 } },
    { id: 'fan-the-flames', name: 'Fan the Flames', type: 'Attack', rarity: 'Uncommon', cost: 1, target: 'enemy', art: 'fan',
      text: 'Deal 2 damage 3 times. If the foe is Burning, apply Burn 2.',
      textUp: 'Deal 3 damage 3 times. If the foe is Burning, apply Burn 2.',
      fx: { dmg: 2, hits: 3, burnIfBurning: 2 }, fxUp: { dmg: 3, hits: 3, burnIfBurning: 2 } },
    { id: 'backdraft', name: 'Backdraft', type: 'Attack', rarity: 'Uncommon', cost: 1, target: 'enemy', art: 'blast',
      text: 'Deal 7 damage. +5 if the foe intends to attack.',
      textUp: 'Deal 10 damage. +5 if the foe intends to attack.',
      fx: { dmg: 7, intentBonus: 5 }, fxUp: { dmg: 10, intentBonus: 5 } },
    { id: 'pressure-break', name: 'Pressure Break', type: 'Attack', rarity: 'Uncommon', cost: 2, target: 'enemy', art: 'crack',
      text: 'Deal 12 damage. Apply Vulnerable 1.', textUp: 'Deal 16 damage. Apply Vulnerable 2.',
      fx: { dmg: 12, vuln: 1 }, fxUp: { dmg: 16, vuln: 2 } },
    { id: 'shield-ram', name: 'Shield Ram', type: 'Attack', rarity: 'Uncommon', cost: 1, target: 'enemy', art: 'shield',
      text: 'Deal 4 damage, plus your Block. Block is not spent.',
      textUp: 'Deal 7 damage, plus your Block. Block is not spent.',
      fx: { dmg: 4, ramBlock: true }, fxUp: { dmg: 7, ramBlock: true } },
    { id: 'last-light', name: 'Last Light', type: 'Attack', rarity: 'Rare', cost: 'X', target: 'enemy', art: 'sun', exhaust: true,
      text: 'Deal 5 damage X times. Exhaust.', textUp: 'Deal 7 damage X times. Exhaust.',
      fx: { dmg: 5 }, fxUp: { dmg: 7 } },

    // ---- Skills (10) ----
    { id: 'brace', name: 'Brace', type: 'Skill', rarity: 'Common', cost: 1, target: 'self', art: 'shield',
      text: 'Gain 5 Block.', textUp: 'Gain 8 Block.',
      fx: { block: 5 }, fxUp: { block: 8 } },
    { id: 'oil-flask', name: 'Oil Flask', type: 'Skill', rarity: 'Common', cost: 1, target: 'enemy', art: 'flask',
      text: 'Apply Burn 3.', textUp: 'Apply Burn 5.',
      fx: { burn: 3 }, fxUp: { burn: 5 } },
    { id: 'kindling', name: 'Kindling', type: 'Skill', rarity: 'Common', cost: 0, target: 'self', art: 'twig', exhaust: true,
      text: 'Gain 2 Block. Exhaust.', textUp: 'Gain 4 Block. Exhaust.',
      fx: { block: 2 }, fxUp: { block: 4 } },
    { id: 'pump-handle', name: 'Pump Handle', type: 'Skill', rarity: 'Common', cost: 1, target: 'self', art: 'pump',
      text: 'Gain 4 Block. Draw 1.', textUp: 'Gain 6 Block. Draw 1.',
      fx: { block: 4, draw: 1 }, fxUp: { block: 6, draw: 1 } },
    { id: 'soot-veil', name: 'Soot Veil', type: 'Skill', rarity: 'Common', cost: 1, target: 'enemy', art: 'veil',
      text: 'Gain 4 Block. Apply Weak 1.', textUp: 'Gain 6 Block. Apply Weak 2.',
      fx: { block: 4, weak: 1 }, fxUp: { block: 6, weak: 2 } },
    { id: 'survey', name: 'Survey', type: 'Skill', rarity: 'Common', cost: 0, target: 'self', art: 'compass', exhaust: true,
      text: 'Draw 2. Exhaust.', textUp: 'Draw 3. Exhaust.',
      fx: { draw: 2 }, fxUp: { draw: 3 } },
    { id: 'dry-wick', name: 'Dry Wick', type: 'Skill', rarity: 'Common', cost: 1, target: 'self', art: 'lantern',
      text: 'Gain 7 Block.', textUp: 'Gain 10 Block.',
      fx: { block: 7 }, fxUp: { block: 10 } },
    { id: 'stoke', name: 'Stoke', type: 'Skill', rarity: 'Uncommon', cost: 0, target: 'self', art: 'flame', exhaust: true,
      text: 'Gain 1 Energy. Lose 3 HP. Exhaust.', textUp: 'Gain 1 Energy. Lose 1 HP. Exhaust.',
      fx: { energy: 1, selfDmg: 3 }, fxUp: { energy: 1, selfDmg: 1 } },
    { id: 'bulkhead', name: 'Bulkhead', type: 'Skill', rarity: 'Uncommon', cost: 2, target: 'self', art: 'door',
      text: 'Gain 14 Block.', textUp: 'Gain 19 Block.',
      fx: { block: 14 }, fxUp: { block: 19 } },
    { id: 'emergency-drain', name: 'Emergency Drain', type: 'Skill', rarity: 'Rare', cost: 1, target: 'self', art: 'drain', exhaust: true,
      text: 'Heal 6 HP. Exhaust.', textUp: 'Heal 9 HP. Exhaust.',
      fx: { heal: 6 }, fxUp: { heal: 9 } },

    // ---- Powers (4) — leave circulation once played ----
    { id: 'ember-engine', name: 'Ember Engine', type: 'Power', rarity: 'Uncommon', cost: 1, target: 'self', art: 'engine',
      text: 'Power: when Wick bursts, apply 2 extra Burn.',
      textUp: 'Power: when Wick bursts, apply 3 extra Burn.',
      fx: { power: 'emberEngine', powerValue: 2 }, fxUp: { power: 'emberEngine', powerValue: 3 } },
    { id: 'iron-lining', name: 'Iron Lining', type: 'Power', rarity: 'Uncommon', cost: 1, target: 'self', art: 'plate',
      text: 'Power: your first Skill each turn gains 3 extra Block.',
      textUp: 'Power: your first Skill each turn gains 5 extra Block.',
      fx: { power: 'ironLining', powerValue: 3 }, fxUp: { power: 'ironLining', powerValue: 5 } },
    { id: 'coalheart', name: 'Coalheart', type: 'Power', rarity: 'Rare', cost: 2, target: 'self', art: 'heart',
      text: 'Power: gain 2 Strength.', textUp: 'Power: gain 3 Strength.',
      fx: { power: 'coalheart', strength: 2 }, fxUp: { power: 'coalheart', strength: 3 } },
    { id: 'furnace-oath', name: 'Furnace Oath', type: 'Power', rarity: 'Rare', cost: 2, target: 'self', art: 'oath',
      text: 'Power: whenever a card Exhausts, gain 3 Block.',
      textUp: 'Power: whenever a card Exhausts, gain 5 Block.',
      fx: { power: 'furnaceOath', powerValue: 3 }, fxUp: { power: 'furnaceOath', powerValue: 5 } },
  ];

  ED.cardById = function cardById(id) {
    for (var i = 0; i < ED.CARD_CATALOG.length; i++) {
      if (ED.CARD_CATALOG[i].id === id) return ED.CARD_CATALOG[i];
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
    for (i = 0; i < 4; i++) deck.push(ED.makeCard('coal-pick'));
    for (i = 0; i < 4; i++) deck.push(ED.makeCard('brace'));
    deck.push(ED.makeCard('oil-flask'));
    deck.push(ED.makeCard('kindling'));
    return deck;
  };
})();
