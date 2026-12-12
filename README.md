# Blackwater Descent — a Wick-primed roguelike deckbuilder

[![best-roguelike-deckbuilder-game-20261211-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/TiVan0/roguelike-deckbuilder-20261211/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/TiVan0/roguelike-deckbuilder-20261211/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)

You are **The Wickkeeper**, pump-keeper of a drowned coal mine. Descend
12 floors of black water, pass the **Bell Warden** at floor 6, and kill
the two-phase **Hollow King** at floor 12 before your lantern dies.

**Blackwater Descent — Wick-Primed Roguelike Deckbuilder: 40 Cards + Upgrades, 12 Relics, 14 Foes, 12-Floor Branching Mine, Elites, Shop, Rest, Events & Two Bosses**

## How it plays

- **Wick, the signature mechanic:** every Skill you play primes your
  lantern (+1 Wick, max 3, shown as three lit segments). At 3 Wick your
  next Attack bursts — +4 damage on the first hit and Burn 2 on the
  target. Skills feed Attacks, so every hand is a plan: block the
  incoming hit, or ignite the Wick and kill.
- **40 cards, three archetypes:** Oil/Burn (Oil Trail → Flashpoint,
  which hits harder the more Burn is stacked), Bulkhead/Block
  (Bulkhead + Pressure Strike, which turns Block into damage), and
  Last-Light Burst (Final Match sets Wick to 3 for a primed finisher).
  16 Attacks, 18 Skills, 6 Powers — every card has a stronger `+`
  upgrade, earned at rest sites and forges.
- **Readable foes:** 10 normal foes, 2 elites (Iron Undertaker,
  Furnace Widow) and two bosses all telegraph their intent —
  `ATTACK 7×2`, `GUARD 10`, `HEX · WEAK 1` — with an incoming-damage
  total and an HP-loss projection against your Block. Burn ticks at
  the start of a foe's turn, through Block: a foe marked BURNS OUT
  never swings. Vulnerable takes ×1.5, Weak deals ×0.75, Strength
  adds per hit. One damage calculation serves preview and resolution,
  so the number you read is the number that lands.
- **A 12-floor branching mine:** 30 rooms in three columns — battle,
  elite, shop, rest, treasure and four events — one room per floor,
  steps to the same or a neighbouring column, the whole road to the
  King visible in the route screen and as a mini-map during combat.
  Rewards are pick 1 of 3 cards; elites, treasure and the Bell Warden
  grant relics (12 total, no duplicates, shown as a 12-slot row); the
  shop stocks five cards, a relic and card removal.
- **Seeded runs:** the seed is on screen; the same seed deals the same
  run. Win and the flood is sealed — the victory screen shows your
  build, relics, turns and both bosses down. Hit 0 HP and the lantern
  dies.
- **Feel:** floating damage numbers, foe shake, primed-lantern glow,
  procedural WebAudio, and every picture drawn as inline SVG in code —
  no borrowed art, names or music, no network requests.

## Controls

- Mouse: click a card, then click a foe. **End Turn** button or **E**
  ends the turn; keys **1–9** and **0** pick a card; **Esc** cancels.
- Runs offline in a desktop browser from static files:
  `node serve.ts`, then open http://localhost:8080
  (add `?seed=4&autostart=1` for a known run).

## Layout

- `game/cards.js` — the 40-card catalog and upgrades;
  `game/enemies.js` — 14 foes and intent cycles;
  `game/relics.js` — 12 relics; `game/combat.js` — the turn engine
  (Wick, statuses, preview = resolution); `game/run.js` — seeded run,
  rewards, win/lose; `game/map.js` — the 12-floor branching route;
  `game/rooms.js` — shop, rest, treasure, events; `game/art.js` — all
  SVG art; `game/ui.js` — screens and input; `game/audio.js` —
  procedural sound; `game/index.html` + `game/styles.css` — the shell.
- `main.ts` hands the game in (Node 22, standard library only);
  `vendor/makefun-game.ts` is the kit's copy, unchanged;
  `screenshots/` holds four real renders from one seeded run
  (floor-9 three-foe combat, the route after the Bell falls, the
  King's phase II, run won).

Entry for the make.fun bounty
[Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600).
