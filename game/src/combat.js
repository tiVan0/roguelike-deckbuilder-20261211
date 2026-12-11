// Combat: one fight, as pure state. The renderer reads this object and
// the input code calls playCard / endTurn; nothing here touches the DOM.
// Every action returns the events it caused (hits, blocks, draws) so the
// game can play sounds and floating numbers for them.

import {
  CARDS, UPGRADE, HAND_SIZE, START_ENERGY,
} from './config.js';
import { makeCard, makePiles, drawCards, discardFromHand, discardHand } from './deck.js';
import { makeEnemy, chooseIntent, intentDamage, intendsAttack } from './enemies.js';

// The numbers a card really has once its upgrade is counted.
export function cardNumbers(card) {
  const def = CARDS[card.id];
  const up = card.up ? (UPGRADE[card.id] || {}) : {};
  return {
    damage: (def.dmg ?? damageOf(card.id)) + (up.damage || 0),
    block: (def.block ?? blockOf(card.id)) + (up.block || 0),
    draw: (drawOf(card.id)) + (up.draw || 0),
    heal: (healOf(card.id)) + (up.heal || 0),
    hits: hitsOf(card.id),
  };
}

// Base numbers live in the card text; these read them back out of the id,
// which keeps config.js the single place that describes a card.
function damageOf(id) {
  return { strike: 6, spark: 3, kindling: 4, emberSlash: 11, fanFlames: 2, drain: 4, cinderBurst: 8, backdraft: 5 }[id] || 0;
}
function blockOf(id) {
  return { guard: 5, ironWall: 12, secondWind: 6 }[id] || 0;
}
function drawOf(id) {
  return { kindling: 1, secondWind: 1, oilFlask: 1 }[id] || 0;
}
function healOf(id) {
  return { drain: 4 }[id] || 0;
}
function hitsOf(id) {
  return { fanFlames: 3 }[id] || 1;
}

// Start a fight. `run` carries the run's deck (card objects with upgrade
// flags), hp, gold and relics; `groupIds` are the enemy definition ids of
// this room.
export function startCombat(run, groupIds, rng) {
  const combat = {
    enemies: groupIds.map((id) => makeEnemy(id, rng)),
    piles: makePiles(run.deck, rng),
    energy: START_ENERGY,
    maxEnergy: START_ENERGY,
    turn: 1,
    block: 0,
    phase: 'player',
    events: [],
  };
  if (run.relics.includes('lantern')) combat.block = 6;
  if (run.relics.includes('compass')) combat.energy += 1;
  drawCards(combat.piles, rng, HAND_SIZE);
  return combat;
}

// Play the hand card at `handIndex` against enemy `targetIndex`
// (ignored for skills and for area attacks). Returns false when the card
// cannot be played; otherwise applies it and returns true.
export function playCard(combat, run, handIndex, targetIndex, rng) {
  if (combat.phase !== 'player') return false;
  const card = combat.piles.hand[handIndex];
  if (!card) return false;
  const def = CARDS[card.id];
  if (def.cost > combat.energy) return false;
  const nums = cardNumbers(card);
  combat.energy -= def.cost;
  combat.events.push({ type: 'play', card: card.id });

  if (def.kind === 'skill') {
    if (nums.block > 0) {
      combat.block += nums.block;
      combat.events.push({ type: 'block', target: 'player', amount: nums.block });
    }
    if (card.id === 'oilFlask') {
      combat.energy += 1;
      combat.events.push({ type: 'energy', amount: 1 });
    }
    if (nums.draw > 0) {
      drawCards(combat.piles, rng, nums.draw);
      combat.events.push({ type: 'draw', amount: nums.draw });
    }
  } else {
    const targets = def.aoe
      ? combat.enemies.map((_, i) => i)
      : [targetIndex];
    for (const i of targets) {
      const enemy = combat.enemies[i];
      if (!enemy) continue;
      let dmg = nums.damage;
      if (card.id === 'backdraft' && intendsAttack(enemy)) dmg += 5;
      for (let hit = 0; hit < nums.hits; hit++) {
        hurtEnemy(combat, enemy, dmg);
      }
      if (card.id === 'drain' && nums.heal > 0) {
        run.hp = Math.min(run.maxHp, run.hp + nums.heal);
        combat.events.push({ type: 'heal', target: 'player', amount: nums.heal });
      }
    }
    if (nums.draw > 0) {
      drawCards(combat.piles, rng, nums.draw);
      combat.events.push({ type: 'draw', amount: nums.draw });
    }
  }

  discardFromHand(combat.piles, handIndex);
  combat.enemies = combat.enemies.filter((e) => e.hp > 0);
  if (combat.enemies.length === 0) {
    combat.phase = 'won';
    combat.events.push({ type: 'win' });
  }
  return true;
}

// Block soaks damage first; the rest hits hp. The enemy shakes and flashes
// so the hit reads on screen.
function hurtEnemy(combat, enemy, amount) {
  let left = amount;
  if (enemy.block > 0) {
    const soaked = Math.min(enemy.block, left);
    enemy.block -= soaked;
    left -= soaked;
    combat.events.push({ type: 'blocked', target: enemy.defId, amount: soaked });
  }
  if (left > 0) {
    enemy.hp -= left;
    combat.events.push({ type: 'hit', target: enemy.defId, amount: left });
  }
  enemy.shake = 1;
  enemy.flash = 1;
}

function hurtPlayer(combat, run, amount) {
  let left = amount;
  if (combat.block > 0) {
    const soaked = Math.min(combat.block, left);
    combat.block -= soaked;
    left -= soaked;
    combat.events.push({ type: 'blocked', target: 'player', amount: soaked });
  }
  if (left > 0) {
    run.hp -= left;
    combat.events.push({ type: 'hit', target: 'player', amount: left });
  }
  if (run.hp <= 0) {
    run.hp = 0;
    combat.phase = 'lost';
    combat.events.push({ type: 'lose' });
  }
}

// End the player's turn: the hand is discarded, each living enemy acts in
// order, then a new turn starts (energy back, block gone, fresh hand, new
// intents). Returns false when the fight is already over.
export function endTurn(combat, run, rng) {
  if (combat.phase !== 'player') return false;
  combat.phase = 'enemy';
  discardHand(combat.piles);
  for (const enemy of combat.enemies) {
    enemy.block = 0;
    const move = enemy.intent;
    if (!move) continue;
    if (move.dmg !== undefined) {
      hurtPlayer(combat, run, intentDamage(enemy));
      if (combat.phase === 'lost') return true;
    } else if (move.block !== undefined) {
      enemy.block += move.block;
      combat.events.push({ type: 'block', target: enemy.defId, amount: move.block });
    } else if (move.str !== undefined) {
      enemy.strength += move.str;
      combat.events.push({ type: 'buff', target: enemy.defId, amount: move.str });
    }
    enemy.turn += 1;
    chooseIntent(enemy, rng);
  }
  if (combat.phase === 'lost') return true;
  combat.phase = 'player';
  combat.turn += 1;
  combat.block = 0;
  combat.energy = combat.maxEnergy;
  if (combat.turn === 1 && run.relics.includes('compass')) combat.energy += 1;
  drawCards(combat.piles, rng, HAND_SIZE);
  return true;
}

// A fresh card object for a reward choice (unupgraded).
export function rewardCard(id) {
  return makeCard(id);
}
