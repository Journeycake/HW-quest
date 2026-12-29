# Far Flung

A second pigeon game: launch a bird down a long 3D course and see how far he goes. Bombs, dynamite, springs, trampolines, fans and cannons send him on; mud, hay and pillows slow him down. The bird is never hurt: smoke, loose feathers and a sooty face that wears off. HW-quest opens it from the Break tab. The puzzle game in `game/` is separate and unchanged.

Open `fling/` through any web server (`npx serve`), or the PR's test copy at `/fling/` on its own address (see the main README).

- `run.js`: the flight. It builds on the puzzle game's floppy birds (`game/sim.js`) and adds the course, boosters, slow-downs, steering, flaps and landmarks. The same course and moves always give the same flight. Strengths are in `THINGS`, how many stand where in `lay`.
- HW-quest's Break tab opens the game in a frame on top of the app (`gameOpen` in the root `index.html`). `window.HQGAME` there hands the game the live quests, the running break timer and a way back. Opened on its own, the game reads the app's saved data instead. When files here change, raise the `?v=` numbers here, in the root `index.html` (`GAMEV`, `limits.js`) and in `sw.js`.
- `cover.jpg`: the picture on the Break tab.
- Parent override: `gamePass` in the root `index.html` asks for the Parent PIN and adds a `gpass` event to the day; rule 5 in `limits.js` reads it. The game's cards reach it through `HQGAME.pass()`.
- `shop.js`: what the shop sells, the prices, and the sum of a kid's credits and purchases from HW-quest's saved data (`q.conf.cr` on confirmed quests, `gbuy` events). HW-quest does the saving (`gameBuy` in the root `index.html`). `Run`'s `gear` and `course`'s `more` in `run.js` are what the upgrades change. Raise `shop.js?v=` in the same three places when it changes. On a test copy opened on its own, the shop has 200 made-up credits and forgets what was bought.
- `limits.js`: the homework rules (below). No page access, so it can be tested alone and reused.
- `scene.js`: how it looks, and the camera. `noise.js`: booms and springs, made in code. `lines.js`: what the birds say. `main.js`: controls and turns.
- From `game/` it borrows the bird models, voices, little acts and three.js. **A change to those files changes this game too.** Raise the `?v=` numbers here when they change.

Each bird has one quirk (`PERK` in `run.js`): Scrap stomps on twice after he stops, Noodle's neck reaches boosters he would just miss, Mop bounces higher, Dumpling rolls on, Duchess floats down until she dives (Dive button or down arrow), Zip is drawn sideways to boosters and pushed off slow-downs, Pip slips past slow-downs, Boots kicks one slow-down away per flight, Major flaps harder and has one more flap. The shop's quirk steps are `MORE` in `run.js`; their texts in `shop.js` quote the same numbers. The rigs that launch him (catapult, trebuchet, cannon) are `RIGS` in `run.js`; which one is in use is kept as `rig` in `fling1`. `AIR` in `run.js` is the top of the air: a bird falling back in from above it glows like a meteor and is slowed by drag (null takes it out, picture included). The glow is mostly air squeezed in front of him, and the drag slows him (cneos.jpl.nasa.gov, space.com). `BOUNCE` is how much of a hard fall a booster gives back to each bird. `LIFT` in `run.js` makes boosters throw harder, and raises his top speed, as launch power grows. Models, voices and acts come from `game/`; lines are in `lines.js`.

## Homework rules

The game reads HW-quest's saved data on the same device and never writes to it. In order:

1. One finished quest or study round opens it for the day.
2. On the first quest ever, it is also open in the breaks between that quest's sprints, and says why.
3. While any of today's quests is unfinished, it is only open during a break: the parent's break length, counted from the last finished sprint or study round. When the break ends, the flight stops and the unfinished quests are listed. One last flight, then it stays shut until the next sprint is finished.
4. 20 minutes of play a day (`DAY_MIN`), then the same stop.

Known limits: Safari and the home-screen app keep separate data on an iPad, so the game only sees quests from wherever it is opened. The app doesn't save when a break starts, so the break is counted from the end of the sprint. The puzzle game has none of these rules yet.

On a test copy (Cloudflare address or localhost) a purple Test menu pretends different homework, so each rule can be tried. It never shows on the live address.

It keeps each kid's best distance and today's playing time in its own `fling1` key.

## Landmark lengths, each checked in two sources (2026-12-28)

| Landmark | Feet | Sources |
|---|---|---|
| Statue of Liberty, ground to torch | 305 | nps.gov, worldatlas.com |
| Great Pyramid, when new | 481 | history.com, dailypassport.com |
| Washington Monument | 555 | history.com, mentalfloss.com |
| Titanic | 882 | emmacruises.com, scaleofuniverse.com |
| Empire State Building, to the roof | 1,250 | history.com, mentalfloss.com |
| Burj Khalifa | 2,717 | skyscrapercenter.com, history.com |
| Golden Gate Bridge, between the towers | 4,200 | goldengate.org, pbs.org |
| Golden Gate Bridge, whole length with approaches | 8,981 | goldengate.org, newworldencyclopedia.org |
| Mount Fuji | 12,388 | worldatlas.com, mentalfloss.com |
| Mount Kilimanjaro | 19,341 | altezzatravel.com, ebsco.com |
| Mount Everest | 29,032 | npr.org, nationalgeographic.com |
| Challenger Deep, the deepest spot in the ocean (estimates differ by about 200 feet) | 35,876 | rmg.co.uk, livescience.com |
| Ten miles | 52,800 | exact |
| Manhattan, 13.4 miles | 70,752 | worldatlas.com, kiddle.co |
| Chesapeake Bay Bridge-Tunnel, shore to shore, 17.6 miles | 92,928 | cbbt.com, pbs.org |

## Tests

`node tests/fling-sim-test.js` (flights), `node tests/fling-shop-test.js` (credits, prices and upgrades), `node tests/fling-limits-test.js` (homework rules), `node tests/fling-ui-test.js` (in a browser, with the real app; add `play`, `gate`, `app` or `sizes` to run one part).
