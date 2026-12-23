# Pigeon catapult: three-level test

A stand-alone 3D prototype. HW-quest doesn't link to it or load it, and it saves nothing. The plan is a game tab in the app later, opened by finished quests.

Open `game/` through any web server (`npx serve`), or the PR's test copy at `/preview/pr-N/game/`.

- `levels.js`: the three levels as plain data (walls, cork, portals, nest).
- `sim.js`: physics, with no drawing. Scrap is 14 balls held at set distances, stepped at a fixed rate, so the same aim always gives the same flight.
- `pigeon.js`: Scrap's 3D model. `scene.js`: rooftops, portals, camera. `main.js`: touch controls and turns. `sound.js`: sounds made in code.
- `lib/three.min.js`: three.js 0.188.0 (MIT, see `lib/THREE-LICENSE.txt`), bundled with `esbuild --bundle --minify --format=esm` from `export * from 'three'`.

After changing a file, raise the `?v=` numbers so an iPad doesn't keep the old copy.

Tests: `node tests/game-sim-test.js` flies about 2,000 shots to check each level can be won and that level 3 needs a mid-flight portal move. `node tests/game-ui-test.js` plays all three levels with touch at iPad size.
