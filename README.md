# Orientales 1811

A real-time stealth tactics game for the browser, in the vein of classic isometric commando games. It is set in the Banda Oriental (today's Uruguay) in 1811.

**Play:** https://deivitdev.github.io/orientales-1811/

You lead four heroes through three missions:

1. **La caballada del Rey**: a dawn rescue at an estancia.
2. **Víspera de Las Piedras**: night sabotage in the royalist camp.
3. **La Redota**: escort the carts to the river.

The heroes and their missions are fiction. The dates, places and enemy commanders are based on history.

## Features

- Guards with vision cones who patrol, search, follow footprints and call each other
- Guard dogs, staged accidents, houses to enter, loot and an inventory
- Plan mode: queue one order per hero and run them together
- Three difficulty levels and a tutorial in the first mission
- Rotating isometric view, mouse and touch controls
- Rioplatense Spanish and English

## Run it locally

Open `index.html` in a browser. There is nothing to install or build.

## How it is made

One file with plain JavaScript, HTML and CSS, and no libraries. Graphics are drawn in code on a 2D canvas, and sound and music are generated with Web Audio. Progress is saved in the browser with `localStorage`. The only external resource is Google Fonts.

Add `#debug` to the address to expose the game state as `window.T` in the console.
