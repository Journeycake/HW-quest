# Pigeon catapult

A stand-alone 3D game, still being tested. HW-quest doesn't link to it or load it, and it saves nothing. The plan is a game tab in the app later, opened by finished quests.

Open `game/` through any web server (`npx serve`), or the PR's test copy at `/preview/pr-N/game/`.

- `worlds/w1.js`: World 1's five levels and two secret ones as plain data. `levels.js` joins the worlds and explains every field. To add a world, write `worlds/wN.js`, then add it to `levels.js` and `index.html`.
- `worlds/w2.js`: World 2, the Great Pyramid while it was being built. Each world after the first is a landmark at one moment in history.
- `worlds/w3.js`: World 3, the Colosseum in AD 80.
- `worlds/w4.js`: World 4, Machu Picchu about 1450.
- `worlds/w5.js`: World 5, the Great Wall of China around 1570.
- `worlds/w6.js`: World 6, the Golden Gate Bridge being built, about 1936.
- `themes.js`: how each of those places looks (sky, stone, far scenery, props), picked by the world's `theme`. It never changes the physics, so a level can reuse any look by name.
- A hidden cuckoo nest sits in two levels of each world. Landing in one opens a secret level (`cuckoo` and `opens`). Found nests are forgotten when the page closes.
- `sim.js`: physics, with no drawing. Scrap is 14 balls joined by springy links (`RODS`), with limp limbs that trail in the wind (`WIND`), stepped at a fixed rate, so the same aim always gives the same flight.
- `lines.js`: what Scrap, Noodle and Mop say. Only Scrap is playable so far.
- `pigeon.js`: Scrap's 3D model. `scene.js`: rooftops, portals, camera. `main.js`: touch controls and turns. `sound.js`: picks and varies the sounds. `sounds.js`: the clips.
- `lib/three.min.js`: three.js 0.188.0 (MIT, see `lib/THREE-LICENSE.txt`), bundled with `esbuild --bundle --minify --format=esm` from `export * from 'three'`.

After changing a file, raise the `?v=` numbers so an iPad doesn't keep the old copy.

Tests: `node tests/game-sim-test.js` flies thousands of shots to check that each level, secret level and cuckoo nest can be reached, and that level 5 needs a mid-flight portal move. `node tests/game-ui-test.js` plays the game with touch at iPad size. `node tests/game-worlds-test.js 2` and `node tests/game-worlds-ui-test.js` do the same for World 2 on; a new world adds its proofs to the lists at the top of each.

## Sounds

The bird, flap, bump, straw and can clips were made with ElevenLabs sound effects on a free plan, which asks for credit (shown on the page) and does not allow commercial use. Before HW-quest is sold or carries ads, remake them on a paid plan or replace them. The portal breeze is made in code.
