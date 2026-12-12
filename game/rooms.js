// rooms.js — the non-combat floors: shop, rest, treasure and the 3 events.
// Stock and choices are fixed once opened; gold and HP costs are exact.
(function () {
  var ED = globalThis.ED = globalThis.ED || {};

  ED.CARD_PRICE = { Common: 30, Uncommon: 45, Rare: 65 };
  ED.RELIC_PRICE = 70;
  ED.REMOVE_PRICE = 40;

  ED.openShop = function openShop(run) {
    var cards = [], guard = 0;
    while (cards.length < 3 && guard++ < 200) {
      var c = ED.CARD_CATALOG[Math.floor(run.rng() * ED.CARD_CATALOG.length)];
      if (cards.some(function (x) { return x.entry.id === c.id; })) continue;
      cards.push({ entry: ED.makeCard(c.id), price: ED.CARD_PRICE[c.rarity], sold: false });
    }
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
      room.picking = 'remove';
      return { ok: true, picking: true };
    }
    var cut = run.deck.splice(deckIndex, 1)[0];
    run.gold -= ED.REMOVE_PRICE;
    room.removeUsed = true;
    room.picking = null;
    run.message = 'Cut ' + ED.cardName(cut) + ' from your deck (' + run.deck.length + ' cards).';
    return { ok: true };
  };

  ED.restHealAmount = function restHealAmount(run) {
    return 18 + (ED.hasRelic(run, 'glass-reservoir') ? 6 : 0);
  };

  ED.restHeal = function restHeal(run) {
    if (run.room.done) return { ok: false };
    var healed = Math.min(run.maxHp - run.hp, ED.restHealAmount(run));
    run.hp += healed;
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
    run.room = { kind: 'treasure', gold: 30, relic: relic, claimed: false };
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
    { id: 'trapped-cart', name: 'Trapped Cart',
      text: 'A coal cart pins a strongbox under black water. Hauling it free will tear your hands.',
      choices: [
        { label: 'Haul it free — lose 6 HP, gain 35 gold', hp: -6, gold: 35 },
        { label: 'Leave it', hp: 0, gold: 0 },
      ] },
    { id: 'abandoned-locker', name: 'Abandoned Locker',
      text: 'A fitter’s locker with a whetstone, oil and spare rivets. Everything you need to improve one card.',
      choices: [
        { label: 'Pay 25 gold — upgrade a card', gold: -25, upgrade: true },
        { label: 'Leave it', hp: 0, gold: 0 },
      ] },
    { id: 'floodgate', name: 'Floodgate',
      text: 'Beyond the gate, something brass glints in the current. The water will take its toll.',
      choices: [
        { label: 'Wade in — lose 8 HP, take a relic', hp: -8, relic: true },
        { label: 'Leave it', hp: 0, gold: 0 },
      ] },
  ];

  ED.openEvent = function openEvent(run) {
    var ev = ED.EVENTS[Math.floor(run.rng() * ED.EVENTS.length)];
    run.room = { kind: 'event', event: ev, picking: null, done: false };
    run.screen = 'event';
    run.message = '';
  };

  ED.resolveEvent = function resolveEvent(run, choiceIndex, deckIndex) {
    var room = run.room, choice = room.event.choices[choiceIndex];
    if (!choice || room.done) return { ok: false };
    if (choice.gold && choice.gold < 0 && run.gold < -choice.gold) {
      return { ok: false, reason: 'not enough gold' };
    }
    if (choice.upgrade && deckIndex === undefined) {
      room.picking = 'event-upgrade';
      room.pendingChoice = choiceIndex;
      return { ok: true, picking: true };
    }
    if (choice.hp) run.hp += choice.hp;
    if (choice.gold) { run.gold += choice.gold; if (choice.gold > 0) run.stats.goldEarned += choice.gold; }
    var note = '';
    if (choice.relic) {
      var relic = ED.randomUnownedRelic(run);
      if (relic && ED.grantRelic(run, relic)) note = ' Took the ' + relic.name + '.';
    }
    if (choice.upgrade && deckIndex !== undefined) {
      var entry = run.deck[deckIndex];
      if (entry && !entry.up) { entry.up = true; note = ' Upgraded ' + ED.cardName(entry) + '.'; }
    }
    room.done = true;
    run.message = room.event.name + ': done.' + note;
    if (run.hp <= 0) { run.hp = 0; ED.onRunLost(run); return { ok: true, died: true }; }
    ED.backToMap(run);
    return { ok: true };
  };
})();
