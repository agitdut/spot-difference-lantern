# Twin Lanterns — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/agitdut/spot-difference-lantern/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/agitdut/spot-difference-lantern/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Two lantern-lit pictures hang side by side — near-twins, but never identical.
Hunt down every hidden difference before the lanterns dim, across three
hand-drawn procedural scenes: a **Lantern Night Market** (8 differences), a
**Dawn Harbor** (9), and a **Clockwork Garden** (10). Each scene hides more,
smaller secrets and gives you less time.

Click a difference on either panel to ring it in green on both. Finds build a
combo multiplier; a wrong click costs 5 seconds and resets the combo. Hints
are limited, cost 150 points, cool down for 8 seconds, and only ring the
neighbourhood of a secret — the final spot is still yours to find. Clearing a
scene banks a time bonus. Procedural WebAudio chimes rise with your combo.

Mouse: click a difference on either panel. Keys: arrows move the search ring,
Enter/Space marks, H hint, P pause, R restart, M mute, 1–3 jump to a scene.

With Node 22.18+ installed, run `node serve.ts` and open http://localhost:8080.
Use `node serve.ts --port 8081` to change the port.

Build the submission with `MAKEFUN_OUTPUT_DIR=out node main.ts` (default output:
`/output`). This copies `game/` and `screenshots/` and writes `dossier.json`.
