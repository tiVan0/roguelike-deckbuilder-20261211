# Lantern of Emberdeep: Blackwater Descent — a roguelike deckbuilder

[![best-roguelike-deckbuilder-game-20261211-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/TiVan0/roguelike-deckbuilder-20261211/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/TiVan0/roguelike-deckbuilder-20261211/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)

You are **The Wickkeeper**, pump-keeper of a drowned coal mine. Descend
9 floors of black water, build a deck as you go, and kill the two-phase
**Hollow King** before your lantern dies.

**24 Cards + Upgrades, 8 Relics, 11 Foes, 9-Floor Mine & Two-Phase King**

## How it plays

- **Wick, the signature mechanic:** every Skill you play primes your
  lantern (+1 Wick, max 3, shown as three lit segments). At 3 Wick your
  next Attack bursts — +4 damage on the first hit and Burn 2 on the
  target. Skills feed Attacks, so every hand is a plan.
- **24 cards, three archetypes:** Oil/Burn (Oil Flask → Ember Slash →
  Fan the Flames), Bulkhead/Block (Brace + Iron Lining → Shield Ram),
  and Last-Light Burst (Survey/Stoke → primed X-cost finisher). Every
  card has a stronger `+` upgrade.
- **Readable foes:** 8 normal foes, 2 elites (Bell Diver, Boiler Widow)
  and the Hollow King all telegraph their intent — `HARPOON 14`,
  `GUARD 10`, `HEX · WEAK 1` — with an incoming-damage total, so every
  turn is a decision. Statuses: Burn ticks after the foe acts,
  Vulnerable takes ×1.5, Weak deals ×0.75, Strength adds per hit. One
  damage calculation serves preview and resolution.
- **A 9-floor route:** battle, elite, shop, rest, treasure and event
  rooms, two choices a floor, the whole road to the King visible — in
  the route screen and as a mini-map during combat. Rewards are pick
  1 of 3 cards; elites and treasure grant relics (8 total, no
  duplicates); the shop sells cards, a relic and card removal.
- **Seeded runs:** the seed is on screen; the same seed deals the same
  run. Win and the flood is sealed; hit 0 HP and the lantern dies.
- **Feel:** floating damage numbers, foe shake, primed-lantern glow,
  procedural WebAudio, and every picture drawn as inline SVG in code —
  no borrowed art, names or music, no network requests.

## Controls

- Mouse: click a card, then click a foe. **End Turn** button or **E**
  ends the turn; keys **1–8** pick a card; **Esc** cancels.
- Runs offline in a desktop browser from static files:
  `node serve.ts`, then open http://localhost:8080
  (add `?seed=4&autostart=1` for a known run).

## Layout

- `game/cards.js` — the 24-card catalog and upgrades;
  `game/enemies.js` — 11 foes and intent cycles;
  `game/relics.js` — 8 relics; `game/combat.js` — the turn engine
  (Wick, statuses, preview = resolution); `game/run.js` — seeded run,
  rewards, win/lose; `game/map.js` — the 9-floor route;
  `game/rooms.js` — shop, rest, treasure, events; `game/art.js` — all
  SVG art; `game/ui.js` — screens and input; `game/audio.js` —
  procedural sound; `game/index.html` + `game/styles.css` — the shell.
- `main.ts` hands the game in (Node 22, standard library only);
  `vendor/makefun-game.ts` is the kit's copy, unchanged;
  `screenshots/` holds four real renders from one seeded run
  (seed 4: floor-6 combat, the route, the King's phase II, run won).

Entry for the make.fun bounty
[Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600).
