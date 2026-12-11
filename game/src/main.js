// Lantern of Emberdeep — the game itself: screens, the run, and the loop.
// main.js owns the top-level state machine (title -> map -> combat ->
// reward/rest/treasure -> boss -> victory/game over). The rules of a fight
// live in combat.js, the rooms in map.js, the pixels in render.js.

import {
  CARDS, PLAYER_MAX_HP, STARTER_DECK, REWARD_POOL, RELIC_POOL,
  BATTLE_GROUPS, ELITE_GROUP, BOSS_GROUP, REST_HEAL, TREASURE_GOLD,
  COMBAT_GOLD_MIN, COMBAT_GOLD_MAX, ELITE_GOLD, VIEW_W, VIEW_H,
} from './config.js';
import { makeRng, rollInt, pick, shuffled } from './random.js';
import { makeMap, availableRooms, enterRoom } from './map.js';
import { startCombat, playCard, endTurn, cardNumbers } from './combat.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { ensureAudio, sfx, toggleMute } from './audio.js';

const params = new URLSearchParams(location.search);
const SEED = Number(params.get('seed') || (Date.now() % 2147483647));
const SHOT = params.get('shot') || '';

export function createGame() {
  return {
    screen: 'title',
    time: 0,
    run: null,
    combat: null,
    reward: null,
    rest: null,
    treasure: null,
    available: [],
    selected: null,
    hover: null,
    message: null,
    messageUntil: 0,
    floats: [],
    ui: { cards: [], enemies: [], buttons: [], nodes: [] },
    seed: SEED,
  };
}

function newRun(game, seed) {
  const rng = makeRng(seed);
  game.run = {
    hp: PLAYER_MAX_HP,
    maxHp: PLAYER_MAX_HP,
    gold: 0,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [],
    map: makeMap(seed + 1),
    floor: 1,
    roomsCleared: 0,
    rng,
  };
  game.available = availableRooms(game.run.map);
  game.screen = 'map';
}

function toast(game, text, ms = 2600) {
  game.message = text;
  game.messageUntil = game.time + ms / 1000;
}

// Floating damage/block numbers over the board.
function spawnFloat(game, x, y, text, color) {
  game.floats.push({ x, y, text, color, life: 1 });
}

function enemyPos(game, index) {
  const n = game.combat.enemies.length;
  return { x: VIEW_W / 2 + (index - (n - 1) / 2) * 300, y: 250 };
}

function enemyIndexByDef(game, defId) {
  return game.combat.enemies.findIndex((e) => e.defId === defId);
}

// Turn combat.events (combat.js) into floats and sounds, then clear them.
function drainEvents(game) {
  const combat = game.combat;
  if (!combat) return;
  for (const ev of combat.events) {
    if (ev.type === 'play') sfx.playCard();
    else if (ev.type === 'hit') {
      if (ev.target === 'player') {
        spawnFloat(game, 90, 500, `-${ev.amount}`, '#ff6b4a');
        sfx.hit();
      } else {
        const i = enemyIndexByDef(game, ev.target);
        if (i >= 0) {
          const p = enemyPos(game, i);
          spawnFloat(game, p.x, p.y - 60, `-${ev.amount}`, '#ff6b4a');
        }
        sfx.hit();
      }
    } else if (ev.type === 'blocked') {
      if (ev.target === 'player') spawnFloat(game, 180, 500, `Blocked ${ev.amount}`, '#7fb3d5');
      sfx.blocked();
    } else if (ev.type === 'heal') {
      spawnFloat(game, 90, 500, `+${ev.amount} HP`, '#7fb069');
      sfx.heal();
    } else if (ev.type === 'draw') sfx.draw();
    else if (ev.type === 'energy') spawnFloat(game, 90, 500, '+1 Energy', '#2b6cb0');
    else if (ev.type === 'win') sfx.win();
    else if (ev.type === 'lose') sfx.lose();
    else if (ev.type === 'block') sfx.blocked();
  }
  combat.events.length = 0;
}

function beginCombat(game, groupIds) {
  const run = game.run;
  game.combat = startCombat(run, groupIds, run.rng);
  game.selected = null;
  game.screen = 'combat';
}

function afterCombatWon(game, elite) {
  const run = game.run;
  run.roomsCleared += 1;
  const gold = elite ? ELITE_GOLD : rollInt(run.rng, COMBAT_GOLD_MIN, COMBAT_GOLD_MAX);
  const relic = elite ? takeRelic(run) : null;
  if (run.relics.includes('warmstone')) {
    run.hp = Math.min(run.maxHp, run.hp + 4);
  }
  const pool = shuffled(run.rng, REWARD_POOL);
  game.reward = {
    cards: pool.slice(0, 3).map((id) => ({ id, up: false })),
    gold,
    relic,
    elite,
  };
  run.gold += gold;
  sfx.coin();
  game.screen = 'reward';
}

function takeRelic(run) {
  const owned = new Set(run.relics);
  const left = RELIC_POOL.filter((id) => !owned.has(id));
  if (left.length === 0) return null;
  const relic = pick(run.rng, left);
  run.relics.push(relic);
  return relic;
}

function backToMap(game) {
  game.combat = null;
  game.reward = null;
  game.rest = null;
  game.treasure = null;
  game.available = availableRooms(game.run.map);
  game.screen = 'map';
}

// ---- input handlers (wired up by input.js) ----

function onCard(game, index) {
  if (game.screen !== 'combat' || !game.combat) return;
  if (index < 0) {
    game.selected = null;
    return;
  }
  const combat = game.combat;
  const card = combat.piles.hand[index];
  if (!card) return;
  const def = CARDS[card.id];
  if (game.selected === index) {
    game.selected = null;
    return;
  }
  if (combat.phase !== 'player') return;
  if (def.cost > combat.energy) {
    toast(game, 'Not enough energy.');
    return;
  }
  if (def.kind === 'skill' || def.aoe) {
    if (playCard(combat, game.run, index, 0, game.run.rng)) {
      game.selected = null;
      drainEvents(game);
      checkCombatEnd(game, false);
    }
    return;
  }
  // An attack needs a target: first click selects, second click on an
  // enemy (onEnemy) fires it.
  game.selected = index;
}

function onEnemy(game, index) {
  if (game.screen !== 'combat' || !game.combat) return;
  if (game.selected === null || game.selected === undefined) {
    toast(game, 'Pick a card first, then an enemy.');
    return;
  }
  const combat = game.combat;
  if (playCard(combat, game.run, game.selected, index, game.run.rng)) {
    game.selected = null;
    drainEvents(game);
    checkCombatEnd(game, false);
  }
}

function checkCombatEnd(game, elite) {
  const combat = game.combat;
  if (!combat) return;
  if (combat.phase === 'won') {
    const isBoss = combat.enemies.length === 0 && game.bossFight;
    if (isBoss) {
      game.run.roomsCleared += 1;
      game.combat = null;
      game.screen = 'victory';
      sfx.win();
      return;
    }
    afterCombatWon(game, !!game.eliteFight);
  } else if (combat.phase === 'lost') {
    game.combat = null;
    game.screen = 'gameover';
  }
}

function onButton(game, id) {
  if (id === 'start') {
    newRun(game, (Date.now() % 2147483647) || 7);
    sfx.click();
    return;
  }
  if (id === 'restart') {
    newRun(game, (Date.now() % 2147483647) || 7);
    sfx.click();
    return;
  }
  if (id === 'endTurn') {
    if (game.screen !== 'combat' || !game.combat) return;
    if (game.combat.phase !== 'player') return;
    sfx.enemyAct();
    endTurn(game.combat, game.run, game.run.rng);
    drainEvents(game);
    checkCombatEnd(game, false);
    return;
  }
  if (id === 'skipReward') {
    backToMap(game);
    sfx.click();
    return;
  }
  if (id === 'restHeal') {
    const run = game.run;
    run.hp = Math.min(run.maxHp, run.hp + game.rest.heal);
    sfx.heal();
    backToMap(game);
    return;
  }
  if (id === 'restUpgrade') {
    const run = game.run;
    const plain = run.deck.filter((c) => !c.up);
    if (plain.length > 0) {
      const card = pick(run.rng, plain);
      card.up = true;
      game.rest.upgraded = `${card.id} sharpened to ${card.id}+`;
      sfx.coin();
    } else {
      game.rest.upgraded = 'Every card is already sharpened.';
    }
    return;
  }
  if (id === 'restLeave' || id === 'treasureLeave') {
    backToMap(game);
    sfx.click();
    return;
  }
}

function onNode(game, nodeId) {
  const run = game.run;
  if (!run) return;
  const node = game.available.find((n) => n.id === nodeId);
  if (!node) return;
  enterRoom(run.map, nodeId);
  game.available = [];
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    game.eliteFight = node.type === 'elite';
    game.bossFight = node.type === 'boss';
    const group = node.type === 'boss' ? BOSS_GROUP : node.type === 'elite' ? ELITE_GROUP : pick(run.rng, BATTLE_GROUPS);
    beginCombat(game, group);
  } else if (node.type === 'rest') {
    game.rest = { heal: REST_HEAL, upgraded: null };
    game.screen = 'rest';
  } else if (node.type === 'treasure') {
    const relic = takeRelic(run);
    run.gold += TREASURE_GOLD;
    game.treasure = { gold: TREASURE_GOLD, relic };
    sfx.coin();
    game.screen = 'treasure';
  }
}

function onRewardCard(game, index) {
  if (game.screen !== 'reward' || !game.reward) return;
  const card = game.reward.cards[index];
  if (!card) return;
  game.run.deck.push(card);
  sfx.coin();
  backToMap(game);
}

// ---- demo states for the screenshots (real game states, fixed seed) ----

function rigHand(game, ids) {
  const combat = game.combat;
  const piles = combat.piles;
  piles.hand = ids.map((id) => ({ id, up: false }));
  piles.draw = piles.draw.filter((c) => !ids.includes(c.id));
}

function setupShot(game, shot) {
  const rng = makeRng(SEED || 7);
  newRun(game, SEED || 7);
  const run = game.run;
  if (shot === 'map') {
    // A map mid-descent: two rooms already walked, the road ahead open.
    enterRoom(run.map, 'r0c1');
    enterRoom(run.map, 'r1c1');
    game.available = availableRooms(run.map);
    game.screen = 'map';
  } else if (shot === 'combat') {
    run.gold = 34;
    run.relics = ['compass'];
    beginCombat(game, ['warden', 'mite']);
    rigHand(game, ['strike', 'guard', 'kindling', 'emberSlash', 'oilFlask']);
    game.combat.energy = 3;
  } else if (shot === 'boss') {
    run.hp = 18;
    run.gold = 86;
    run.relics = ['compass', 'lantern'];
    run.deck.push({ id: 'emberSlash', up: false }, { id: 'fanFlames', up: false });
    game.bossFight = true;
    beginCombat(game, ['king']);
    rigHand(game, ['fanFlames', 'backdraft', 'guard', 'strike', 'drain']);
    game.combat.energy = 3;
  } else if (shot === 'reward') {
    run.gold = 52;
    run.relics = ['warmstone'];
    game.reward = {
      cards: [{ id: 'cinderBurst', up: false }, { id: 'ironWall', up: false }, { id: 'oilFlask', up: false }],
      gold: 17,
      relic: null,
      elite: false,
    };
    game.screen = 'reward';
  }
  void rng;
}

// ---- boot ----

export function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const game = createGame();
  window.__lantern = game;
  window.__lanternActions = {
    playCard: (i, t = 0) => { onCard(game, i); if (game.selected !== null) onEnemy(game, t); },
    endTurn: () => onButton(game, 'endTurn'),
    enterRoom: (id) => onNode(game, id),
    chooseReward: (i) => onRewardCard(game, i),
    button: (id) => onButton(game, id),
    start: () => onButton(game, 'start'),
    state: () => ({
      screen: game.screen,
      hp: game.run ? game.run.hp : null,
      energy: game.combat ? game.combat.energy : null,
      hand: game.combat ? game.combat.piles.hand.map((c) => c.id) : null,
      enemies: game.combat ? game.combat.enemies.map((e) => ({ name: e.name, hp: e.hp })) : null,
    }),
  };
  attachInput(canvas, game, {
    ensureAudio,
    onButton: (id) => onButton(game, id),
    onNode: (id) => onNode(game, id),
    onEnemy: (i) => onEnemy(game, i),
    onCard: (i) => {
      if (game.screen === 'reward') onRewardCard(game, i);
      else onCard(game, i);
    },
    onEmptyClick: () => { game.selected = null; },
    toggleMute: () => toggleMute(),
  });
  if (SHOT) setupShot(game, SHOT);
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.time += dt;
    if (game.message && game.time > game.messageUntil) game.message = null;
    for (const f of game.floats) {
      f.y -= 34 * dt;
      f.life -= dt * 0.9;
    }
    game.floats = game.floats.filter((f) => f.life > 0);
    if (game.combat) {
      for (const e of game.combat.enemies) {
        e.shake = Math.max(0, e.shake - dt * 2.2);
        e.flash = Math.max(0, e.flash - dt * 2.5);
      }
    }
    render(ctx, game);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// The page loads this module; starting the loop is the entry point.
boot();
