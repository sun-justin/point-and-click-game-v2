[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/sun-justin/point-and-click-game-v2/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/sun-justin/point-and-click-game-v2/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

# Lanterns of Pasar Senja

Bounty: [Make the best point and click game](https://make.fun/c/best-point-and-click-game-20261206-2000)

An original point-and-click adventure, drawn entirely in code. Tonight is
the Festival of Lights in Pasar Senja, and the grand sky lantern will not
rise until its three festival lanterns burn in the right order. Mira, the
lantern-maker, has until midnight — but Pak Darma's lucky sambal jar is
stuck on the high shelf, Kiko the cat guards it like a dragon, and only
Madame Sari's brass fortune machine knows the lanterns' order.

Play the story, not the inventory: tempt Kiko away with a grilled fish
from Ibu Wulan's stall, carry the sambal back to Pak Darma for his last
brass token, feed the token to the fortune machine, and light the red,
gold and teal lanterns in the fortune's order. Pak Darma and Madame Sari
remember everything you do for them, and their lines change as the night
goes on. A wrong lantern sputters out and the chain resets — read the
paper fortune again.

Click what glows: the satay stall, the fish stall, the kite stall, the
fortune machine, the wishing well, the ferris wheel, Kiko, and Mira
herself. Keys 1–4 select inventory, R restarts, Esc puts an item away.
No build step, no network: open `game/index.html` in desktop Chrome and
play. Sounds are synthesised with Web Audio; there are no audio files.

## Layout

- `game/index.html` + `game/style.css` — the page around the canvas.
- `game/src/config.js` — scene geometry, hotspots and palette.
- `game/src/world.js` — the market, its stalls, and every story line.
- `game/src/dialogue.js` — dialogue, and the NPCs' memory of your deeds.
- `game/src/inventory.js` — the inventory strip and its items.
- `game/src/state.js` — the puzzle chain (fish → cat → sambal → token → fortune → lanterns).
- `game/src/input.js` — mouse, hover glow, cursor labels, keyboard.
- `game/src/audio.js` — small synthesised sounds, Web Audio only.
- `game/src/render.js` — every pixel of the night market, drawn in canvas.
- `game/src/shots.js` — staged screenshot scenes (`?shot=cover|start|end`).
- `game/src/main.js` — boot and the one loop.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` with `buildDossier` from
  `vendor/makefun-game.ts`.

## License

0BSD — see [LICENSE](LICENSE).
