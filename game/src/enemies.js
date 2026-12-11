// Enemies: their live state and the intent they show before they act.
// An enemy instance is plain data; combat.js decides what an intent does.

import { ENEMIES } from './config.js';
import { pickWeighted } from './random.js';

// A live enemy from a definition id. `turn` counts the enemy's own turns
// (the boss uses it to walk its cycle); `intent` is the move it will play
// next, chosen at spawn and after every turn it takes.
export function makeEnemy(defId, rng) {
  const def = ENEMIES[defId];
  const enemy = {
    defId,
    name: def.name,
    hp: def.hp,
    maxHp: def.hp,
    block: 0,
    strength: 0,
    turn: 0,
    intent: null,
    // Animation state, written by the renderer and the combat code.
    shake: 0,
    flash: 0,
  };
  chooseIntent(enemy, rng);
  return enemy;
}

// Pick the enemy's next intent. The boss cycles; everyone else rolls its
// weighted move table (a move it just played may come up again).
export function chooseIntent(enemy, rng) {
  const def = ENEMIES[enemy.defId];
  if (def.cycle) {
    enemy.intent = def.cycle[enemy.turn % def.cycle.length];
    return;
  }
  enemy.intent = pickWeighted(rng, def.moves);
}

// The damage an attack intent will deal right now (base + strength).
export function intentDamage(enemy) {
  if (!enemy.intent || enemy.intent.dmg === undefined) return 0;
  return enemy.intent.dmg + enemy.strength;
}

// A short line describing the intent, for the tooltip under the enemy.
export function intentText(enemy) {
  const move = enemy.intent;
  if (!move) return '';
  if (move.dmg !== undefined) return `${move.label} ${intentDamage(enemy)}`;
  if (move.block !== undefined) return `${move.label} +${move.block}`;
  if (move.str !== undefined) return `${move.label} +${move.str} Str`;
  return move.label;
}

// Does this enemy plan to attack on its next turn?
export function intendsAttack(enemy) {
  return !!enemy.intent && enemy.intent.dmg !== undefined;
}
