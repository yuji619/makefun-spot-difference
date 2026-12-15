[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yuji619/makefun-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yuji619/makefun-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# Twin Lanterns — Spot the Difference

Two pictures, almost twins. A gull slips away, a sail turns violet, the
market cat vanishes between one glance and the next. **Twin Lanterns** is a
spot-the-difference game across five hand-drawn scenes: ring every hidden
change in either picture before the lanterns burn down.

![Harbor Dawn: two near-identical harbours side by side, three differences ringed, four still hiding](screenshots/2-harbor-play.jpg)

## The scenes

| # | Scene | Differences | What hides there |
| --- | --- | --- | --- |
| 1 | Harbor Dawn | 7 | a shrinking sun, teal lighthouse stripes, a missing barrel |
| 2 | Market Lane | 8 | a clock that jumps, apples turning to pears, a vanishing cat |
| 3 | Forest Camp | 8 | a violet campfire, an owl that leaves, a deer losing its antlers |
| 4 | Cozy Kitchen | 9 | eaten cake cherries, a blue kettle, a cat growing a cream patch |
| 5 | Night Fair | 10 | a golden carousel horse, a missing string bulb, a green balloon |

Every scene is procedural SVG drawn in code — the same drawing function
renders both pictures, once plain and once with each difference applied, so
the twins match pixel for pixel except where they deliberately don't.
Finishing a scene unlocks the next; stars, best scores, difficulty and mute
persist in `localStorage`.

![Market Lane with a hint lantern glowing over one hiding spot](screenshots/3-market-hint.jpg)

## How it plays

- **Click either picture** to ring a difference; found spots get a green
  ring and check on both twins, and the big **Still hiding** counter ticks
  down. Progress dots track the hunt at a glance.
- **Combos** — consecutive finds chain +25 each; a wrong click costs 5
  seconds, 40 points and the whole combo.
- **Hints** — a lantern glow pulses over one hiding spot (limited per
  difficulty, −75 points).
- **Three difficulties** — Cozy (more time, 3 hints, forgiving ring),
  Standard, and Sharp (less time, 1 hint, tight ring, 1.45× score).
- **Star settlement** — 1–3 stars from mistakes, hints and time to spare,
  with a recap naming every difference you found.
- **Sound** — chimes that climb with your combo, synthesised with WebAudio;
  no audio files. `M` mutes.

## Controls

| Input | Action |
| --- | --- |
| Mouse click | Ring a difference in either picture |
| Arrow keys + Space | Move the lantern ring, mark a spot (Shift = bigger steps) |
| Tab | Move the ring to the other picture |
| I | Spend a hint |
| R | Restart scene |
| P | Pause |
| M | Mute / unmute |
| H | Help |

## Running it

Static files under `game/`, no build step and no network requests — serve
the folder with Node 22:

```sh
node serve.ts        # then open http://localhost:8080
```

Any static HTTP server pointed at `game/` works too. Screenshot states are
deterministic: `?shot=start|play|hint|victory&seed=7` (see `shots.json`).
The make.fun entry program is `main.ts`; outside the grader,
`MAKEFUN_OUTPUT_DIR=out node main.ts` writes the dossier.

## Layout

- `game/` — the playable game (`index.html`, `style.css`, `src/scenes.js`
  with the five SVG scenes, `src/main.js`, `src/audio.js`)
- `main.ts` — entry program that hands in `game/`, `screenshots/` and the dossier
- `vendor/makefun-game.ts` — make.fun library, copied from the kit unchanged
- `serve.ts` — tiny static server for local play
- `screenshots/` — real renders of the game (see `shots.json`)

MIT licensed. Original name, art, sounds and scenes throughout.
