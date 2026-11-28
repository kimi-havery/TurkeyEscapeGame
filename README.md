# Turkey Escape — Thanksgiving Getaway

[![bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01.svg)
[![rank](https://make.fun/badge/turkey-run-game-01/kimi-havery/TurkeyEscapeGame/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/kimi-havery/TurkeyEscapeGame/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A complete, original turkey escape game for the [make.fun bounty](https://make.fun/bounty/turkey-run-game-01) "Make the best turkey escape game". You are a turkey on Thanksgiving morning. The farmer is coming for you, the ovens are hot and the carving knives are falling — run from the farmyard, through the barn, into the kitchen, and get 1000 m away before he catches you.

## How to play

- **← → or A / D** — run left and right
- **SPACE or ↑** — jump over ovens and fences
- **↓** — duck under falling knives
- **CLICK** — dash toward that spot
- **M** — mute the sound
- **R** — restart after you are caught or escape

Eat corn for points (+10 each, and it pushes the farmer back a step). Every hit costs one of your 3 lives; when the farmer touches you, he costs one too. Reach 1000 m and you escape Thanksgiving.

## Run it

Static files, no build step, no network request:

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080
```

Or open `game/index.html` directly in desktop Chrome.

## Files

- `main.ts` — entry program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json`
- `game/index.html`, `game/style.css` — the page
- `game/src/main.js` — game loop, screens, scoring
- `game/src/turkey.js` — the turkey (drawn, moves, jumps, ducks, dashes)
- `game/src/farmer.js` — the farmer (chases, searches, corners)
- `game/src/hazards.js` — falling knives, ovens, fences, corn
- `game/src/world.js` — farmyard, barn and kitchen stages, leaves, parallax
- `game/src/audio.js` — synthesised WebAudio sounds, no audio files
- `game/src/input.js` — keyboard and mouse
- `game/src/random.js` — seeded random numbers
- `game/src/shots.js` — screenshot staging (`?shot=title|play|kitchen|caught|escaped&seed=N`)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — 4 real renders of the game

All art and sound is original, drawn and synthesised in code. No libraries, no images, no network.
