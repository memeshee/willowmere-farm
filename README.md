# Willowmere Farm

[![make.fun · best-farming-game-20261210-0800](https://make.fun/badge/best-farming-game-20261210-0800.svg)](https://make.fun/bounty/best-farming-game-20261210-0800)
[![rank](https://make.fun/badge/best-farming-game-20261210-0800/memeshee/willowmere-farm/rank.svg)](https://make.fun/bounty/best-farming-game-20261210-0800/leaderboard)
[![reward](https://make.fun/badge/best-farming-game-20261210-0800/memeshee/willowmere-farm/reward.svg)](https://make.fun/bounty/best-farming-game-20261210-0800)

A storybook riverside farm you can play in the browser: till, plant, water and harvest carrots, wheat and pumpkins across the seasons, collect eggs from the hens, and grow the farm at the market. Everything is drawn procedurally on a single 1280×720 canvas — no images, fonts, audio files or network requests.

The farm is one full-bleed screen: a farmhouse with a bed, a fenced field of eight by five plots (the top row is an overgrown paddock until you buy it), a red barn, a river with a dock, a coop with three hens, a market stall, and paths between them all. The sky warms and cools with the clock.

Each night, a crop grows one stage — but only if you watered it that day. Carrots ripen in three nights, wheat in four, pumpkins in five, and the market pays 22 c, 35 c and 80 c for them. Rain at dawn waters the whole field, so tomorrow's weather is worth planning around, and the HUD's fair countdown counts down to day 28, when the season turns over.

## Controls

- **WASD** or **arrow keys** — walk the farmer.
- **Click a plot** or **Space** — use the selected tool on the tile under the cursor, or the tile in front of the farmer.
- **1** — Hoe: breaks grass into tilled soil.
- **2** — Watering can: waters tilled soil (darkens it, and it stays wet until the night).
- **3** — Seed pouch: plants the selected crop on tilled soil.
- **4** — Harvest: picks a ripe crop into the basket.
- **Q / E** or **mouse wheel** — cycle carrot → wheat → pumpkin in the seed pouch.
- **N** or **click the bed plaque on the farmhouse** — sleep: crops grow, soil dries, hens lay eggs, energy returns, the day and weather advance.
- **M** or **click the market stall** — open the market; **Esc** closes it.
- **Click an egg** by the coop door to collect it.
- **P** — mute or unmute the synth.

The market buys seed (carrot 8 c, wheat 12 c, pumpkin 25 c), sells produce (carrot 22 c, wheat 35 c, pumpkin 80 c, egg 40 c), and sells two upgrades: **Clear the north paddock** for 150 c (eight more tilled plots) and the **Copper watering can** for 200 c (each pour waters three plots in a row).

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — `serve.ts` serves `game/` on port 8080 with the MIME types the browser game needs, and nothing else.

Screenshots of the four staged scenes live in `screenshots/` and can be reproduced with `?shot=cover`, `?shot=watering`, `?shot=harvest` and `?shot=market` (add `&seed=1` for the same farm every time).

## Hand-in

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
