[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/hannanfen4157/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/hannanfen4157/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Clockmaker's Apprentice

A point-and-click tale in one room. Wren, apprentice to Master Horace the
clockmaker, arrives at the workshop on a snowy evening to find the Great
Clock stopped at midnight and her master gone — only a note: "The clock
must chime before dawn, or the town's time is lost."

The gears are rusted stiff and the winding key is missing. Find oil in the
desk drawer, free the gears, then persuade Archimedes — the clockwork owl
on his brass perch, who remembers everything said to him — to give up the
key he has kept in his nest. Wind the clock gently and it chimes midnight
as dawn breaks over Bramblewick.

## How it plays

- **Click** a hotspot and Wren walks over and uses it. Click the floor and
  she walks there. Click a pocket slot (or press 1–3) to read what's in it.
- **Arrow keys / WASD** walk. **Enter** or **Space** uses the nearest
  hotspot. **Esc** dismisses a line of dialogue.
- Hotspots glint; hovering one names it. The owl's answers change with
  what you have already done — he refuses until the gears are oiled.
- Everything is drawn in code on a canvas and every sound is synthesized
  live with Web Audio. The game runs fully offline from its own static
  files; it makes no network requests. Snow and dust are seeded, so
  `?seed=N` fixes the room.

## How to run it

```sh
node serve.ts
```

Then open <http://localhost:8080>. No build step, no dependencies.

To hand the entry in (the dossier the judge reads):

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

```
game/
  index.html        the page: canvas #game and the hidden #status line
  src/
    config.js       tuning, layout, hotspots, items, palette, copy
    random.js       the seeded generator (mulberry32)
    world.js        room state, the puzzle chain, dialogue, fixed steps
    render.js       everything the eye sees, drawn on the canvas
    input.js        mouse and keyboard
    audio.js        Web Audio synthesis, silent when unavailable
    shots.js        the four staged scenes for screenshots
    main.js         boot and the one loop
main.ts             copies game/ and screenshots/ out and writes dossier.json
serve.ts            a tiny static server for local play
shots.json          the four screenshot scenes
screenshots/       1-title.png, 2-workshop.png, 3-owl.png, 4-chimed.png
vendor/             the vendored make.fun library (not authored here)
```

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
