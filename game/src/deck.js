// The draw pile, hand, discard pile and exhaust pile of one run.
// Pure data functions: they take the piles object and the rng, and return
// nothing — the piles are mutated in place, which keeps the combat code
// short and the tests direct.

import { shuffled } from './random.js';

// A card in play: { id, up }. `up` marks an upgraded copy.
export function makeCard(id, up = false) {
  return { id, up };
}

// Build the four piles from the run's deck: an array of card objects
// { id, up }. The piles hold copies, so playing never mutates the run.
export function makePiles(deckCards, rng) {
  const cards = deckCards.map((c) => ({ id: c.id, up: !!c.up }));
  return {
    draw: shuffled(rng, cards),
    hand: [],
    discard: [],
    exhaust: [],
  };
}

// Move the discard pile back into the draw pile, shuffled.
export function reshuffle(piles, rng) {
  piles.draw = shuffled(rng, piles.discard);
  piles.discard = [];
}

// Draw `n` cards into the hand, reshuffling when the draw pile runs out.
export function drawCards(piles, rng, n) {
  for (let i = 0; i < n; i++) {
    if (piles.draw.length === 0) {
      if (piles.discard.length === 0) return;
      reshuffle(piles, rng);
    }
    piles.hand.push(piles.draw.pop());
  }
}

// Take a card out of the hand (by index) and put it in the discard pile.
export function discardFromHand(piles, handIndex) {
  const [card] = piles.hand.splice(handIndex, 1);
  if (card) piles.discard.push(card);
  return card;
}

// Throw the whole hand away at the end of the turn.
export function discardHand(piles) {
  while (piles.hand.length > 0) piles.discard.push(piles.hand.pop());
}

// The run's deck as plain ids, for the deck-view screen and for saving.
export function deckList(piles) {
  const ids = [];
  for (const pile of [piles.draw, piles.hand, piles.discard, piles.exhaust]) {
    for (const card of pile) ids.push(card.up ? `${card.id}+` : card.id);
  }
  return ids;
}
