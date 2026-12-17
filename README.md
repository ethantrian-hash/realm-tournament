# Realm Tournament

A dark-fairytale 3D action adventure made with Three.js and packaged with Electron.
Every model, texture, drawing, tune and word was made for this game.

## Download and play

Get the latest Windows build from the [Releases page](https://github.com/ethantrian-hash/realm-tournament/releases/latest).
The release zip holds the `Realm Tournament` folder with `Realm Tournament.exe` and `README.txt`.
The same folder is in this repository at `release/Realm Tournament/`.

## Run on any 64-bit Windows PC

Use `Realm Tournament.exe` (portable single file). It needs no install and no other files.
Start it, and the game opens in its own window. The game saves by itself in
`%APPDATA%\Realm Tournament`.

If the window stays black, start the exe with `--no-sandbox` or update the graphics driver.
The game uses WebGL2. A newer integrated or dedicated GPU gives the best frame rate.

## Controls

| Action | Keyboard / mouse |
| --- | --- |
| Move | W A S D or arrow keys |
| Jump | Space |
| Dodge roll | Left Shift |
| Staff shot: Star Flick / charged Star Lance | Left click or J (hold to charge) |
| Staff sweep melee combo | F or right click |
| Lock on | Q |
| Talk, soothe, use | E |
| Spells 1 and 2 | 1 and 2 (spell wheel: R) |
| Potions | Z, X, C |
| Journal and options | P or Esc |
| Gamepad | Left stick move, A jump, B dodge, X interact, Y spell 1, RB spell 2, RT shot, LB lock, LT spell wheel |

You can change every key in Options > Key bindings.

## Attack styles

- **Star Flick** — quick staff shots. Every third tap fans out into three bolts.
- **Star Lance** — hold the shot button to charge, then release. It pierces up to three foes and bursts on each one.
- **Staff Sweep** — F or right click. Three-hit melee combo: forehand, backhand, then a full spin that hits all around you and knocks away hostile orbs.
- **Dodge Roll** — brief invulnerability and afterimages. A perfect dodge at the last moment breaks a foe's poise.
- Each enemy has its own attack style: slam, lob, slash, line, burst, pounce or volley. Some foes also mix in a second attack.

## Build from source

```bash
bun install
bun run build          # builds the web game into dist/
```

The desktop wrapper lives in `desktop/`. To make the portable exe, copy `dist/` into a
staging folder next to the `desktop/` files, run `bun install` there, then run
`node_modules/electron-builder/cli.js --win portable --x64`. The exe is written to `out/`.
