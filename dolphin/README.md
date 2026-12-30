# Flip Tide

A dolphin tricks game for HW-quest's Break tab. Dive deep, swim up fast, leap, flip, and land nose first. A round lasts two minutes. The name, dolphin, sounds and pictures are our own.

Open `dolphin/` through any web server (`npx serve`), or on a test copy at `/dolphin/`. There a purple Test menu tries every homework rule with made-up homework.

- `swim.js`: how he swims, leaps, turns and scores. No page access, so it is tested in Node. Speeds, landing angles (`LAND`) and points are at the top. The same moves always give the same score.
- Two inputs drive him, both from -1 to 1: `turn` (nose up or down, or a flip in the air) and `lean` (left or right, in the water). The game now uses only `turn`, because it is seen from the side. `lean` is there for a view in full 3D.
- `main.js`: rounds, controls, what is on screen. Each kind of control is one entry in `SOURCE`, and the strongest counts. Tilting the iPad would be one more entry.
- `scene.js`: the sea, the dolphin and the camera. Each camera is a function in `VIEWS`.
- `gate.js`: the homework limits, ready for other Break games. `fling/limits.js` makes the decisions. The minutes played are kept where Far Flung keeps them (`fling1`), so the daily limit is shared; the best score is `dolphin` in the same place.
- `noise.js`: sounds made in code. `cover.jpg`: the picture on the Break tab.

HW-quest opens it through `GAMES` in the root `index.html`. When a file here changes, raise its `?v=` where it is loaded, `dolphin/index.html?v=` in `GAMES`, and the cache number in `sw.js`.

Tests: `node tests/dolphin-sim-test.js`, `node tests/dolphin-ui-test.js`.
