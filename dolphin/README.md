# Flip Tide

A dolphin tricks game for HW-quest's Break tab. Dive deep, swim up fast, leap, flip, and land nose first. A round lasts two minutes. The name, dolphin, sounds and pictures are our own.

Open `dolphin/` through any web server (`npx serve`), or on a test copy at `/dolphin/`. There a purple Test menu tries every homework rule with made-up homework.

- `swim.js`: how he swims, leaps, turns and scores. No page access, so it is tested in Node. Speeds, landing angles (`LAND`) and points are at the top. The same moves always give the same score.
- These inputs drive him, each from -1 to 1: `turn` (how steeply up or down, in the water), `lean` (left or right, in the water) and `flip` (1 back, -1 front, in the air), and once bought `twist` (barrel roll) and `twirl` (tail spin). A twist and a flip together make a corkscrew. A roll or spin that is let go settles on the nearest whole turn. `lagoon(seed)` lays out the hoops and fish. Past the buoys he is turned back.
- `tilt.js`: steering by tilting the device. `angles` and `steer` are sums tested in Node; the class `Tilt` asks for motion access (only straight from a tap, as Safari requires), and keeps the "level" the player set. The app's frame needs `allow="accelerometer; gyroscope; magnetometer"`.
- `main.js`: rounds, controls, what is on screen. Each kind of control (keys, touch stick, tilt) is one entry in `SOURCE`, and the strongest counts.
- `scene.js`: the lagoon, the dolphin and the camera, which follows behind him and never rolls.
- `gate.js`: the homework limits, ready for other Break games. `fling/limits.js` makes the decisions. The minutes played are kept where Far Flung keeps them (`fling1`), so the daily limit is shared; the best score is `dolphin` in the same place.
- `shop.js`: the shop window. What there is, the prices and the words are in `fling/shop.js` (things with `game:'dolphin'`, ids `d_…`), so both games share one lot of credits. What a step adds is in `UP` in `swim.js`; a test compares the two. On a test copy the credits are made up (250).
- Looks are `COATS` in `scene.js`; the one he wears is `look` in `fling1`, kept per kid on the device.
- `noise.js`: sounds made in code. `cover.jpg`: the picture on the Break tab.

HW-quest opens it through `GAMES` in the root `index.html`. When a file here changes, raise its `?v=` where it is loaded, `dolphin/index.html?v=` in `GAMES`, and the cache number in `sw.js`.

Tests: `node tests/dolphin-sim-test.js`, `node tests/dolphin-ui-test.js`.
