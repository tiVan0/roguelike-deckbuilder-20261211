// Lantern of Emberdeep — game data.
// Every card, enemy and relic of the game lives here, so the rest of the
// code only ever talks about ids. All art is drawn in code (render.js);
// there are no borrowed names, characters or pictures in this game.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const PLAYER_MAX_HP = 40;
export const START_ENERGY = 3;
export const HAND_SIZE = 5;

// id -> card definition. `text` is what the card shows; `kind` decides
// whether the card needs a target ('attack') or not ('skill').
export const CARDS = {
  strike:      { name: 'Strike',        cost: 1, kind: 'attack', text: 'Deal 6 damage.' },
  guard:       { name: 'Guard',         cost: 1, kind: 'skill',  text: 'Gain 5 Block.' },
  spark:       { name: 'Spark',         cost: 0, kind: 'attack', text: 'Deal 3 damage.' },
  kindling:    { name: 'Kindling',      cost: 1, kind: 'attack', text: 'Deal 4 damage. Draw 1 card.' },
  emberSlash:  { name: 'Ember Slash',   cost: 2, kind: 'attack', text: 'Deal 11 damage.' },
  ironWall:    { name: 'Iron Wall',     cost: 2, kind: 'skill',  text: 'Gain 12 Block.' },
  fanFlames:   { name: 'Fan the Flames', cost: 1, kind: 'attack', text: 'Deal 2 damage 3 times.' },
  drain:       { name: 'Drain',         cost: 1, kind: 'attack', text: 'Deal 4 damage. Heal 4.' },
  oilFlask:    { name: 'Oil Flask',     cost: 0, kind: 'skill',  text: 'Gain 1 Energy. Draw 1 card.' },
  cinderBurst: { name: 'Cinder Burst',  cost: 2, kind: 'attack', text: 'Deal 8 damage to ALL enemies.', aoe: true },
  secondWind:  { name: 'Second Wind',   cost: 1, kind: 'skill',  text: 'Gain 6 Block. Draw 1 card.' },
  backdraft:   { name: 'Backdraft',     cost: 1, kind: 'attack', text: 'Deal 5 damage. +5 if the target plans to attack.' },
};

// What an upgrade adds. A card keeps its id; `up` marks the better copy.
export const UPGRADE = {
  strike:      { damage: 3 },
  guard:       { block: 3 },
  spark:       { damage: 2 },
  kindling:    { damage: 2 },
  emberSlash:  { damage: 4 },
  ironWall:    { block: 4 },
  fanFlames:   { damage: 1 },
  drain:       { damage: 2, heal: 2 },
  oilFlask:    { draw: 1 },
  cinderBurst: { damage: 3 },
  secondWind:  { block: 2 },
  backdraft:   { damage: 3 },
};

export const STARTER_DECK = [
  'strike', 'strike', 'strike', 'strike',
  'guard', 'guard', 'guard',
  'spark', 'spark',
  'kindling',
];

// Cards that can appear as a combat reward (the starter four never do).
export const REWARD_POOL = [
  'emberSlash', 'ironWall', 'fanFlames', 'drain',
  'oilFlask', 'cinderBurst', 'secondWind', 'backdraft',
  'strike', 'guard', 'spark', 'kindling',
];

// id -> enemy definition. `moves` is a weighted table; each move is either
// an attack ({dmg}), a block gain ({block}) or a strength gain ({str}).
// `shape` picks the procedural drawing in render.js; `hue` its main colour.
export const ENEMIES = {
  mite: {
    name: 'Gloom Mite', hp: 14, shape: 'mite', hue: '#7fb069',
    moves: [{ w: 7, dmg: 5, label: 'Bite' }, { w: 3, block: 4, label: 'Harden' }],
  },
  bat: {
    name: 'Shard Bat', hp: 12, shape: 'bat', hue: '#9b7ede',
    moves: [{ w: 6, dmg: 3, label: 'Bite' }, { w: 4, str: 2, label: 'Screech' }],
  },
  warden: {
    name: 'Rust Warden', hp: 30, shape: 'warden', hue: '#c98a4b',
    moves: [{ w: 6, dmg: 7, label: 'Slam' }, { w: 4, block: 6, label: 'Guard' }],
  },
  imp: {
    name: 'Ember Imp', hp: 10, shape: 'imp', hue: '#e4572e',
    moves: [{ w: 6, dmg: 5, label: 'Burn' }, { w: 4, str: 3, label: 'Stoke' }],
  },
  hound: {
    name: 'Hollow Hound', hp: 42, shape: 'hound', hue: '#5aa9e6', elite: true,
    moves: [{ w: 6, dmg: 10, label: 'Bite' }, { w: 4, str: 3, label: 'Howl' }],
  },
  king: {
    name: 'The Hollow King', hp: 72, shape: 'king', hue: '#e8c547', boss: true,
    // The boss does not roll: it cycles its three moves in order, so the
    // player can always read what comes next.
    cycle: [{ dmg: 12, label: 'Royal Slam' }, { block: 10, label: 'Royal Guard' }, { dmg: 8, label: 'Hollow Curse' }],
  },
};

// Which enemies a normal battle can hold (one or two of them).
export const BATTLE_GROUPS = [
  ['mite'],
  ['bat'],
  ['warden'],
  ['mite', 'mite'],
  ['bat', 'imp'],
  ['mite', 'bat'],
  ['imp', 'imp'],
  ['warden', 'mite'],
];
export const ELITE_GROUP = ['hound'];
export const BOSS_GROUP = ['king'];

// id -> relic definition. `hook` names the moment it applies.
export const RELICS = {
  compass:   { name: 'Brass Compass', hook: 'firstTurn', text: 'First turn of combat: +1 Energy.' },
  warmstone: { name: 'Warm Stone',    hook: 'afterCombat', text: 'Heal 4 HP after each combat.' },
  lantern:   { name: 'Heavy Lantern', hook: 'combatStart', text: 'Start each combat with 6 Block.' },
};
export const RELIC_POOL = ['compass', 'warmstone', 'lantern'];

// The floor map: five rows of rooms, then the boss. Each row lists the
// node types left to right; a node links to the nodes of the next row
// within one column of it (map.js builds the links).
export const MAP_ROWS = [
  ['battle', 'battle', 'battle'],
  ['battle', 'rest', 'battle'],
  ['battle', 'elite', 'battle'],
  ['rest', 'treasure', 'battle'],
  ['boss'],
];

export const REST_HEAL = 12;
export const TREASURE_GOLD = 40;
export const COMBAT_GOLD_MIN = 12;
export const COMBAT_GOLD_MAX = 20;
export const ELITE_GOLD = 25;
