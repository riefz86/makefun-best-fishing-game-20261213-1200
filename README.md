# makefun-best-fishing-game-20261213-1200

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/riefz86/makefun-best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/riefz86/makefun-best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Lantern Tide — a dusk fishing day.** A complete, original fishing game that
plays offline in a desktop browser from its own static files: no build step,
no network requests, no libraries. Every fish is drawn procedurally on
canvas, every sound is synthesised with WebAudio.

You fish from a lantern-lit pier across three spots — Reed Shallows, Lantern
Pier, Deep Channel — while each cast turns the clock through dawn, midday,
dusk and night. Species feed at their own hours and depths, so where and
when you cast matters as much as how far.

## How to play

- **Hold SPACE or the mouse** to charge the cast, release to throw. Power
  chooses the depth: shallows, mid-water, or the deep.
- **Read the bobber.** Nibbles are lies — strike at one and you spook the
  fish. A real bite dunks the bobber with a splash and a **!**; strike then.
- **Fight the fish.** Hold to reel, ease off when it runs. Keep the line
  tension in the green: too much snaps the line, slack lets it shake the
  hook. Tired fish come in easy; fresh ones leap.
- **Sell the basket, buy gear.** Rods cast farther and steady the fight,
  lures pull rarer species, stronger line forgives hard runs.
- **Keys:** `1`/`2`/`3` change spot, `L` fish log, `B` tackle shop, `Esc`
  closes a panel. Buttons work with the mouse too.

Ten species to log, from the Lantern Minnow to the night-only Moonmoth Fish
and the Old Channel King — each with its own shape, markings, weight range,
fight and price. The log records counts and personal bests; the shop shows
what the day was worth.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html`.
The hand-in program is `main.ts`: it copies `game/` and `screenshots/` to
the output directory and writes `dossier.json` with the kit's
`vendor/makefun-game.ts`.

## Layout

- `game/index.html`, `game/style.css` — page frame
- `game/src/data.js` — species, spots, hours, gear tables
- `game/src/world.js` — simulation: cast, nibble, bite, fight, money
- `game/src/fish-art.js` — procedural art for every species
- `game/src/render.js` — sky, water, pier, angler, line and bobber
- `game/src/hud.js` — meters, catch card, fish log, tackle shop
- `game/src/audio.js` — synthesised sound effects
- `game/src/shots.js` — screenshot staging (`?shot=1` … `?shot=4`)
- `game/src/main.js` — input wiring and the render loop
- `screenshots/` — four renders of the game itself

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
