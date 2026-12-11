# Lantern of Emberdeep — a roguelike deckbuilder

[![best-roguelike-deckbuilder-game-20261211-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/TiVan0/roguelike-deckbuilder-20261211/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/TiVan0/roguelike-deckbuilder-20261211/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)

You are the lantern-keeper of a flooded ember mine. Descend through a
branching map of rooms, fight cave creatures with a deck you build as you
go, and face the Hollow King at the bottom — or let your lantern die
trying.

## How it plays

- **Deckbuilder combat:** 3 energy a turn, a hand of 5, a deck that grows
  with every victory. 12 original cards: strikes, guards, draws, drains,
  area bursts, and a Backdraft that hits harder when the enemy plans to
  attack.
- **Readable enemies:** every enemy shows its intent before it acts —
  Bite 5, Harden +4, Screech +2 Str — so every turn is a plan, not a guess.
- **A real roguelike map:** battle, elite, rest, treasure and boss rooms
  on a branching road. Rest heals or sharpens a card; treasure pays gold
  and relics; the boss ends the run, one way or the other.
- **Relics:** a Brass Compass (+1 energy on the first turn), a Warm Stone
  (heal after combat), a Heavy Lantern (start each fight behind 6 Block).
- **Feel:** floating damage numbers, enemy shake and flash, procedural
  WebAudio blips, and a canvas world drawn entirely in code — no borrowed
  art, names, or music.

## Controls

- Mouse: click a card, then click an enemy. Click **End Turn** (or press
  **E**) when the turn is done. Number keys **1–7** play cards from the
  hand; **Esc** cancels a selection; **M** mutes.
- The game runs offline in a desktop browser from static files:
  `node serve.ts`, then open http://localhost:8080.

## Layout

- `game/index.html` — the page; `game/src/main.js` — screens and the run;
  `game/src/combat.js` — the fight; `game/src/map.js` — the room map;
  `game/src/deck.js` — draw/discard piles; `game/src/enemies.js` —
  intents; `game/src/render.js` — every pixel; `game/src/config.js` —
  cards, enemies, relics; `game/src/random.js` — seeded RNG;
  `game/src/input.js` — mouse and keyboard; `game/src/audio.js` —
  procedural sounds.
- `main.ts` hands the game in (Node 22, standard library only);
  `vendor/makefun-game.ts` is the kit's copy, unchanged;
  `screenshots/` holds four real renders of the game.

Entry for the make.fun bounty
[Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600).
