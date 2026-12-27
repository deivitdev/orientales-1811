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
- Installs as an app from the browser and plays offline after the first visit

## Run it locally

You need Node 22.18 or later.

```sh
npm ci
npm run dev        # development server
npm run build      # type check, then build into dist/
npm run preview    # serve dist/ as it will be published, with offline support
npm test           # all tests, including both builds
npm run typecheck
```

Both servers use the path of the published site: `http://localhost:<port>/orientales-1811/`. Opening `index.html` straight from the disk no longer works.

## Publishing

> **Before merging the change to Vite:** in the repository settings, under Pages, switch the source from "Deploy from a branch" to **"GitHub Actions"**. Otherwise GitHub serves the source files and the live site stops working.

`.github/workflows/ci.yml` checks, tests and builds every pull request. A push to `main` also publishes `dist/` to GitHub Pages. If the site moves to another path, change `base` in `vite.config.ts`. Runs for `main` go one after another. Running an old one again does not publish it if `main` has moved on.

### Going back

**To an earlier version of the game:** revert the commit on `main` and let the workflow publish it. Players get it like any other update. Do not delete `sw.js` or return to "Deploy from a branch": an installed copy that finds no `sw.js` keeps the version it has, for good.

**Leaving offline play altogether:** players need a last `sw.js` that removes the old one.

- *Still publishing with the workflow:* in `.github/workflows/ci.yml`, change `npm run build` to `npm run build:retire-pwa` and push. It publishes the same game without the app and with that worker.
- *Going back to "Deploy from a branch":* copy `src/pwa/retired-sw.js` to the root of that branch as `sw.js` **before** switching the source.

Keep that `sw.js` published for as long as the site exists, or at least for a year. Each player only gets it the next time they open the game.

What a player sees:

1. The first time they open the game after the change, they still get the old version. The new worker removes it in the background.
2. If they are on the title, the page reloads once and shows the new site. If a mission is on screen, nothing happens until they return to the title. Without a connection, the reload waits for one.
3. If the old version was too broken to reload by itself, they get the new site the next time they open or reload the page.
4. Saves and progress stay. An installed icon still opens the game, but it needs a connection from then on.

## How it is made

TypeScript, HTML and CSS. The game itself uses no libraries. The service worker that makes it work offline is generated with [Workbox](https://github.com/GoogleChrome/workbox). Graphics are drawn in code on a 2D canvas, and sound and music are generated with Web Audio. Progress is saved in the browser with `localStorage`. The game requests nothing from other sites.

| Folder | What it holds |
| --- | --- |
| `src/sim` | The rules: map, guards, orders, items, saves. No page, canvas or audio, so it runs in Node |
| `src/data` | Levels, heroes, items, commanders, difficulty and texts |
| `src/render` | Everything drawn on the canvas |
| `src/ui` | Input, controls, dialogs, tutorial and saving |
| `src/audio` | Music and effects |
| `src/loop` | The frame loop, and the governor that lowers the resolution on slow devices |
| `src/pwa` | Offline support and updates |
| `src/core` | Small helpers |
| `src/main.ts` | Connects the layers and starts the game |

**State.** Shared state lives in a few plain exported objects:

| Object | Where | What it holds |
| --- | --- | --- |
| `sim`, `session` | `src/sim/state.ts` | The game, and what the player is doing with it (selection, pause, quick save) |
| `facing` | `src/sim/projection.ts` | How the view is turned |
| `view` | `src/render/state.ts` | Camera, resolution and cached layers |
| `AN`, `PREV` | `src/render/anim.ts` | Pose of each person, and where each one was a step ago |
| `ui`, `TU` | `src/ui/state.ts`, `src/ui/tutorial.ts` | Screens, panels and pointer; progress in the tutorial |
| `sound` | `src/audio/state.ts` | Audio graph and volumes |
| `locale` | `src/core/i18n.ts` | Language |

A variable that only one module uses stays private to it. The simulation reports to the page only through `src/sim/host.ts` and the `sim.events` queue. `tsconfig.sim.json` checks the rules strictly and without browser types, so a page dependency there fails the build.

**Updates.** The game looks for a new version when it is opened, when it is shown again and on the way back to the title, at most every five minutes. A new version waits while a mission is on screen. It takes over on the title screen, with one reload, or the next time the game is opened. The updater (`src/pwa/start.ts`) is a separate script that loads before the game, so a release that fails to start can still receive its fix.

**Changing the rules.** `tests/fixtures/original` holds 14 runs recorded from the original single-file game, and the simulation has to reproduce them exactly. When you change a rule on purpose, these tests fail. Check that the differences are the ones you wanted, then run:

```sh
npm run rules:accept
```

It plays the scenarios with the current rules and stores the runs that differ in `tests/fixtures/accepted`, which take precedence. Commit them with the change. The original runs stay as they are. `npm run original:record` records those again from the git history, and is only needed when the scenarios themselves change.

**Icons.** The sources are `public/icons/icon.svg` and `icon-maskable.svg`. Render the PNG files again after changing them.

Add `#debug` to the address to expose the game state as `window.T` in the console.

## Licences

The fonts Alegreya Sans and IM Fell Double Pica are under the SIL Open Font License. The service worker contains Workbox (MIT) and a small module loader (Apache 2.0). The texts are in `public/licenses` and are published with the site.
