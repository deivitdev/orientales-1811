# Orientales 1811

A real-time stealth tactics game for the browser, in the vein of classic isometric commando games. It is set in the Banda Oriental (today's Uruguay), in 1811 and 1825.

**Play:** https://deivitdev.github.io/orientales-1811/

You lead five heroes through two campaigns. Each one is open from the start, and its missions open in order.

**1811: La patria vieja**

1. **La caballada del Rey** (Cimarrón and Ñandú): a dawn rescue at an estancia.
2. **Víspera de Las Piedras** (Cimarrón, Ñandú, Soledad and Joaquín): night sabotage in the royalist camp.
3. **La Redota** (Cimarrón, Ñandú, Joaquín and Zorzal): escort the carts to the river.

**1825: La Cruzada Libertadora**

4. **La Agraciada** (Ñandú and Cimarrón): horses and a signal fire for the Thirty-Three.
5. **Los Portones de Haedo** (Soledad and Joaquín): open the only way out for the imperial herds.
6. **Santa Teresa** (all five): a fortress that opens from the inside.

Every hero is needed: each mission asks for a technique of each of them, and most of them for a step that takes two at once.

| Hero | What they do |
| --- | --- |
| Cimarrón | Ties guards up, throws bolas, carries bodies and prisoners |
| Ñandú | Swims, shoots arrows, imitates birds, and lays smoke that nobody sees through for 12 seconds |
| Soledad | Walks past soldiers, distracts them, puts them to sleep, heals |
| Joaquín | Sabotages muskets, alarm barrels and what an objective asks for (the howitzers of Las Piedras, the bar of the gates at Haedo) without a sound; places kegs with a fuse of 6 or 25 seconds; a blunderbuss as the last resort |
| Zorzal | A payador: while he sings, soldiers and officers nearby come to listen and watch him, and only notice others who come very close |

The heroes and everything they do are fiction, Zorzal included: payadores did sing in these lands, but he is none of them. The dates, places and named enemy commanders are based on history. In 1825 these are inventions of the game: the captured sergeant, the wounded scout, the bridge, the bell, the song, the captured commander, the blown magazine, and how the gates and the fortress were opened. The sources are linked in each briefing.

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

**To an earlier version of the game:** revert the commit on `main` and let the workflow publish it. Players get it like any other update. The version from before the abilities keeps its game in progress under `or1811-auto`, and does not see newer games, which it could not play. They wait under `or1811-game` until the site moves forward again. Do not delete `sw.js` or return to "Deploy from a branch": an installed copy that finds no `sw.js` keeps the version it has, for good.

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

TypeScript, HTML and CSS. The game itself uses no libraries. The service worker that makes it work offline is generated with [Workbox](https://github.com/GoogleChrome/workbox). Graphics are drawn in code on a 2D canvas, and sound and music are generated with Web Audio. Progress is saved in the browser with `localStorage`: results under `or1811-prog`, and the game in progress under `or1811-game`. The game requests nothing from other sites.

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

**Missions.** `src/data/levels.ts` holds the missions of 1811 and `src/data/crusade.ts` those of 1825; `campaigns.ts` groups them. What sets a mission apart (night, army, music, mist, tutorial) is a property of its level, never its number. Saves refer to missions by position, so add new ones at the end.

An objective normally asks a hero to stand at a place. Optional fields ask for more, and `src/sim/goals.ts` resolves them:

- `by` asks for a technique: `call`, `smoke`, `sabotage`, `arrow`, `heal`, `drug` (a given guard) or `bring` (a given guard, tied up and alive, to a place).
- `hold` names a guard whom Soledad has to keep talking while another hero works.
- `veil` asks for Ñandú's smoke over the place while another hero works.
- `tune` asks for Zorzal's song at a place, with the given guards listening, while another hero works.
- `lasts` undoes it after some seconds if nobody has done what comes next, and `regroup` sends guards to other posts once it is done.

`works` are things that Joaquín can ruin apart from the objectives: an alarm barrel (no reinforcements) or a rack of muskets (half of the shots fail). `src/data/tuning.ts` holds the numbers of the abilities, for the rules and for the texts that mention them. `prop` names the thing on the map that an objective puts out of use, such as the bell.

`later` hides what an objective is about until those in `need` are done, and `passages` are gates and bridges that an objective opens or destroys. The last arrow, smoke, herbs, caña or bolas that an objective needs cannot be spent on anything else, and `deadEnd` ends a mission that can no longer be won, saying why.

**Updates.** The game looks for a new version when it is opened, when it is shown again and on the way back to the title, at most every five minutes. A new version waits while a mission is on screen. It takes over on the title screen, with one reload, or the next time the game is opened. The updater (`src/pwa/start.ts`) is a separate script that loads before the game, so a release that fails to start can still receive its fix.

**Changing a mission.** A game kept in the middle of a mission may not fit a mission that has changed. Raise `EDITION` in `src/ui/session.ts` when a map, a team or an objective changes: games kept by an older edition then start again from the briefing, with a message. Completed missions and honours are kept apart and stay. A kept game of a newer edition, or of a mission this code does not have, is left as it is, and the player is asked to reload.

**Changing the rules.** `tests/fixtures/original` holds 14 runs recorded from the original single-file game, and the simulation has to reproduce them exactly. The missions of 1811 have changed since, so these runs use a frozen copy of the original level data (`tests/parity/levels-original.ts`): what they check is that the rules stay the same wherever the new abilities are not used. When you change a rule on purpose, these tests fail. Check that the differences are the ones you wanted, then run:

```sh
npm run rules:accept
```

It plays the scenarios with the current rules and stores the runs that differ in `tests/fixtures/accepted`, which take precedence. Commit them with the change. The original runs stay as they are. `npm run original:record` records those again from the git history, and is only needed when the scenarios themselves change.

**Icons.** The sources are `public/icons/icon.svg` and `icon-maskable.svg`. Render the PNG files again after changing them.

Add `#debug` to the address to expose the game state as `window.T` in the console.

## Licences

The fonts Alegreya Sans and IM Fell Double Pica are under the SIL Open Font License. The service worker contains Workbox (MIT) and a small module loader (Apache 2.0). The texts are in `public/licenses` and are published with the site.
