// rooms.js — the non-combat floors: shop, rest, treasure and the 4
// events. Stock and choices are fixed once opened; gold and HP costs
// are exact, and the deck never drops below 5 cards.
(function () {
  var ED = globalThis.ED = globalThis.ED || {};

  ED.CARD_PRICE = { Common: 35, Uncommon: 55, Rare: 80 };
  ED.RELIC_PRICE = 90;
  ED.REMOVE_PRICE = 45;
  ED.MIN_DECK = 5;

  function stockOfRarity(run, rarity, taken) {
    var pool = ED.CardCatalog.filter(function (c) {
      return c.rarity === rarity && taken.indexOf(c.id) < 0;
    });
    if (!pool.length) return null;
    var card = pool[Math.floor(run.rng() * pool.length)];
    taken.push(card.id);
    return { entry: ED.makeCard(card.id), price: ED.CARD_PRICE[rarity], sold: false };
  }

  ED.openShop = function openShop(run) {
    var taken = [], cards = [];
    ['Common', 'Common', 'Uncommon', 'Uncommon', 'Rare'].forEach(function (rarity) {
      var item = stockOfRarity(run, rarity, taken);
      if (item) cards.push(item);
    });
    var relic = ED.randomUnownedRelic(run);
    run.room = {
      kind: 'shop', cards: cards,
      relic: relic ? { id: relic.id, price: ED.RELIC_PRICE, sold: false } : null,
      removeUsed: false, picking: null,
    };
    run.screen = 'shop';
    run.message = 'A drowned quartermaster keeps shop behind a bulkhead.';
  };

  ED.shopBuyCard = function shopBuyCard(run, index) {
    var item = run.room.cards[index];
    if (!item || item.sold || run.gold < item.price) return { ok: false, reason: 'cannot buy' };
    run.gold -= item.price;
    item.sold = true;
    run.deck.push(item.entry);
    run.message = 'Bought ' + ED.cardName(item.entry) + ' for ' + item.price + ' gold.';
    if (ED.audio) ED.audio.coin();
    return { ok: true };
  };

  ED.shopBuyRelic = function shopBuyRelic(run) {
    var item = run.room.relic;
    if (!item || item.sold || run.gold < item.price) return { ok: false, reason: 'cannot buy' };
    run.gold -= item.price;
    item.sold = true;
    ED.grantRelic(run, ED.relicById(item.id));
    run.message = 'Bought ' + ED.relicById(item.id).name + ' for ' + item.price + ' gold.';
    if (ED.audio) ED.audio.coin();
    return { ok: true };
  };

  // Remove service: pay once, then pick a deck card to cut.
  ED.shopRemove = function shopRemove(run, deckIndex) {
    var room = run.room;
    if (room.removeUsed) return { ok: false, reason: 'already used' };
    if (deckIndex === undefined) {
      if (run.gold < ED.REMOVE_PRICE) return { ok: false, reason: 'not enough gold' };
      if (run.deck.length <= ED.MIN_DECK) return { ok: false, reason: 'deck too small' };
      room.picking = 'remove';
      return { ok: true, picking: true };
    }
    if (run.deck.length <= ED.MIN_DECK) return { ok: false, reason: 'deck too small' };
    var cut = run.deck.splice(deckIndex, 1)[0];
    run.gold -= ED.REMOVE_PRICE;
    room.removeUsed = true;
    room.picking = null;
    run.message = 'Cut ' + ED.cardName(cut) + ' from your deck (' + run.deck.length + ' cards).';
    return { ok: true };
  };

  ED.restHealAmount = function restHealAmount() { return 24; };

  ED.restHeal = function restHeal(run) {
    if (run.room.done) return { ok: false };
    var healed = ED.healRun(run, ED.restHealAmount());
    run.room.done = true;
    run.message = 'You rest by the pump and heal ' + healed + ' HP.';
    ED.backToMap(run);
    return { ok: true, healed: healed };
  };

  ED.restUpgrade = function restUpgrade(run, deckIndex) {
    if (run.room.done) return { ok: false };
    if (deckIndex === undefined) { run.room.picking = 'upgrade'; return { ok: true, picking: true }; }
    var entry = run.deck[deckIndex];
    if (!entry || entry.up) return { ok: false, reason: 'already upgraded' };
    entry.up = true;
    run.room.done = true;
    run.message = 'Upgraded ' + ED.cardName(entry) + '.';
    ED.backToMap(run);
    return { ok: true };
  };

  ED.openTreasure = function openTreasure(run) {
    var relic = ED.randomUnownedRelic(run);
    run.room = {
      kind: 'treasure', gold: 15 + (relic ? 0 : 40),
      relic: relic, claimed: false,
    };
    run.screen = 'treasure';
    run.message = 'A sealed strongbox, dry inside.';
  };

  ED.claimTreasure = function claimTreasure(run) {
    var room = run.room;
    if (room.claimed) return { ok: false };
    room.claimed = true;
    run.gold += room.gold;
    run.stats.goldEarned += room.gold;
    if (room.relic) ED.grantRelic(run, room.relic);
    run.message = 'Took ' + room.gold + ' gold' +
      (room.relic ? ' and the ' + room.relic.name + '.' : '.');
    if (ED.audio) ED.audio.coin();
    ED.backToMap(run);
    return { ok: true };
  };

  ED.EVENTS = [
    { id: 'drowned-locker', name: 'Drowned Locker',
      text: 'A pay locker rusts in the current, its brass tag still legible. ' +
        'Inside: a wage packet, or a dry place to catch your breath.',
      choices: [
        { label: 'Take the wage packet — +35 gold', gold: 35 },
        { label: 'Rest in the dry alcove — heal 12 HP', heal: 12 },
      ] },
    { id: 'broken-forge', name: 'Broken Forge',
      text: 'A forge on its side, coals still warm under the waterline. ' +
        'A blind smith will re-edge one card for coin.',
      choices: [
        { label: 'Pay 25 gold — upgrade a card', gold: -25, upgrade: true },
        { label: 'Sweep the floor — +10 gold', gold: 10 },
      ] },
    { id: 'oil-shrine', name: 'Oil Shrine',
      text: 'A shrine of oil cans and wick ends. The keeper’s tithe is blood; ' +
        'the gift is fire, in one of three shapes.',
      choices: [
        { label: 'Pay 6 HP — choose a fire card', hp: -6, cardChoice: ['oil-flask', 'oil-trail', 'deep-reservoir'] },
        { label: 'Pray and rest — heal 8 HP', heal: 8 },
      ] },
    { id: 'ferrymans-ledger', name: 'Ferryman’s Ledger',
      text: 'The ferryman weighs your deck like luggage. "One card stays ' +
        'with me," he says, "and the crossing is lighter."',
      choices: [
        { label: 'Pay 20 gold — remove a card', gold: -20, remove: true },
        { label: 'Tip him instead — +15 gold found', gold: 15 },
      ] },
  ];

  // Events draw from a shuffled bag: no repeat until all four are seen.
  ED.openEvent = function openEvent(run) {
    if (!run.eventBag.length) {
      run.eventBag = ED.shuffle(run, ED.EVENTS.slice());
    }
    var ev = run.eventBag.pop();
    run.room = { kind: 'event', event: ev, picking: null, done: false, pendingChoice: null };
    run.screen = 'event';
    run.message = '';
  };

  ED.eventChoiceEnabled = function eventChoiceEnabled(run, choice) {
    if (choice.gold && choice.gold < 0 && run.gold < -choice.gold) return false;
    if (choice.hp && choice.hp < 0 && run.hp <= -choice.hp) return false;
    if (choice.remove && run.deck.length <= ED.MIN_DECK) return false;
    if (choice.upgrade && !run.deck.some(function (e) { return !e.up; })) return false;
    return true;
  };

  // Resolve event choice; deckIndex picks the card for upgrade/remove,
  // cardIndex picks among cardChoice offers.
  ED.resolveEvent = function resolveEvent(run, choiceIndex, deckIndex) {
    var room = run.room, choice = room.event.choices[choiceIndex];
    if (!choice || room.done) return { ok: false };
    if (!ED.eventChoiceEnabled(run, choice)) return { ok: false, reason: 'choice unavailable' };
    if ((choice.upgrade || choice.remove) && deckIndex === undefined) {
      room.picking = choice.upgrade ? 'event-upgrade' : 'event-remove';
      room.pendingChoice = choiceIndex;
      return { ok: true, picking: true };
    }
    if (choice.cardChoice && deckIndex === undefined) {
      room.picking = 'event-card';
      room.pendingChoice = choiceIndex;
      return { ok: true, picking: true };
    }
    if (choice.hp) run.hp += choice.hp;
    if (choice.heal) ED.healRun(run, choice.heal);
    if (choice.gold) {
      run.gold += choice.gold;
      if (choice.gold > 0) run.stats.goldEarned += choice.gold;
    }
    var note = '';
    if (choice.upgrade && deckIndex !== undefined) {
      var up = run.deck[deckIndex];
      if (up && !up.up) { up.up = true; note = ' Upgraded ' + ED.cardName(up) + '.'; }
    }
    if (choice.remove && deckIndex !== undefined && run.deck.length > ED.MIN_DECK) {
      var cut = run.deck.splice(deckIndex, 1)[0];
      note = ' Left ' + ED.cardName(cut) + ' with the ferryman.';
    }
    if (choice.cardChoice && deckIndex !== undefined) {
      var taken = ED.makeCard(choice.cardChoice[deckIndex]);
      run.deck.push(taken);
      note = ' Took ' + ED.cardName(taken) + '.';
    }
    room.done = true;
    room.picking = null;
    run.message = room.event.name + ': done.' + note;
    if (run.hp <= 0) { run.hp = 0; ED.onRunLost(run); return { ok: true, died: true }; }
    ED.backToMap(run);
    return { ok: true };
  };
})();
