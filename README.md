[![The Last Light of Gull Rock on make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Play The Last Light of Gull Rock](https://make.fun/badge/best-point-and-click-game-20261206-2000/play.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/qsc985/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/qsc985/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Last Light of Gull Rock

A point-and-click adventure at a lighthouse, painted in dusk. You are Wren, the new keeper's apprentice on Gull Rock. The lamp is dark, the old keeper Bram is dozing by the door, and the ship *Meridian* is due before midnight. Find the brass key, fetch the oil flask, open the lamp room, and light the lamp — before the ship reaches the rocks.

## How to play

- **Click** anything that glows: hotspots answer back with a look, a line, or a pickup.
- **Talk to Old Bram** — he remembers what you have already done, and his advice changes as you get closer to the light.
- **Tab** walks the hotspots in order, **Enter** uses the focused one; **1** and **2** select the things in your satchel; **Esc** closes a dialogue.
- The puzzle runs on the story, not on combining everything with everything: the key opens the lamp-room door, the oil fills the lamp, and the lit lamp is the win. Click the win screen to play again.

## Play it

Serve `game/` with any static server — `node serve.ts`, then open http://localhost:8080 — and it plays offline in a desktop browser, mouse and keyboard, no network requests, no build step. The three screenshots in `screenshots/` are real renders of the game at `?shot=start`, `?shot=play` and `?shot=end` (seed 1).

## Files

- `game/index.html` — the page; `game/src/` holds the game, one file per job: `config.js` (stage and palette), `state.js` (game state), `world.js` (hotspots and the puzzle), `dialogue.js` (Bram's remembered lines), `inventory.js` (the satchel), `render.js` (the painted scene), `input.js` (mouse and keyboard), `sound.js` (small WebAudio chimes), `shots.js` (deterministic screenshot states), `main.js` (bootstrap).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library.
- `serve.ts` — a tiny static server for local play-testing.
- `shots.json` — the three screenshot states, by name and query.
