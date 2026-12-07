# makefun-point-and-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/kskbl123868/makefun-point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/kskbl123868/makefun-point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Wren and the Last Lighthouse** — a complete, original point-and-click adventure game, built for make.fun's "Make the best point and click game" bounty. You are Wren, the lighthouse keeper's granddaughter, on the night of the year's worst storm. The great lamp is dark, and the supply boat *Merryweather* comes at dawn. Oil a stuck drawer, feed a clockwork seagull who remembers what you did, find the dry wick behind your grandfather's portrait, and bring the light home.

Two hand-painted rooms (the keeper's cottage and the lamp room), a six-step story-driven puzzle chain, an NPC with a memory, walk-to-use actions, a cursor that names what answers back, keyboard and mouse play, and an original music-box melody and storm soundscape synthesised live with WebAudio. No network requests, no libraries — the game is plain static files under `game/`.

## Run it

```sh
cd game && python3 -m http.server 8080
```

Then open http://localhost:8080 in a desktop browser and click to begin.

## How to play

- **Click** to walk, look, take, talk and use. Wren walks to a hotspot first, then acts.
- **Click an object** in the satchel (bottom strip), then click the world, to use it.
- **Tab** cycles hotspots, **Enter** uses the highlighted one, **arrow keys** walk, **1–6** arm satchel objects, **Esc** puts things away, **M** mutes the music.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the kit's `vendor/makefun-game.ts`.
- `game/index.html` + `game/style.css` — the page shell.
- `game/src/` — the game's own source, one job per file: `config.js` (numbers), `state.js` (world state), `paint.js` (canvas helpers), `art.js` (the painted rooms, Wren, the gull), `scenes.js` (hotspots), `dialogue.js` (lines and the gull's memory), `inventory.js` (the satchel strip), `puzzles.js` (the puzzle chain), `audio.js` (synthesised music and effects), `input.js` (mouse, keyboard and cursor), `shots.js` (screenshot presets), `main.js` (boot, loop and rendering).
- `screenshots/` — four fresh renders of the game itself.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
