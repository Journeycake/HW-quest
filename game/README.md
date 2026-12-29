# Pigeon catapult

A stand-alone 3D game, still being tested. HW-quest doesn't link to it or load it, and it saves nothing. The plan is a game tab in the app later, opened by finished quests.

Open `game/` through any web server (`npx serve`), or the PR's test copy at `/game/` on its own address (see the main README).

- `worlds/w1.js`: World 1's five levels and two secret ones as plain data. `levels.js` joins the worlds and explains every field. To add a world, write `worlds/wN.js`, then add it to `levels.js` and `index.html`.
- `worlds/w2.js`: World 2, the Great Pyramid while it was being built. Each world after the first is a landmark at one moment in history.
- `worlds/w3.js`: World 3, the Colosseum in AD 80.
- `worlds/w4.js`: World 4, Machu Picchu about 1450.
- `worlds/w5.js`: World 5, the Great Wall of China around 1570.
- `worlds/w6.js`: World 6, the Golden Gate Bridge being built, about 1936.
- `themes.js`: how each of those places looks (sky, stone, far scenery, props), picked by the world's `theme`. It never changes the physics, so a level can reuse any look by name.
- A hidden cuckoo nest sits in two levels of each world. Landing in one opens a secret level (`cuckoo` and `opens`). Found nests are forgotten when the page closes.
- `sim.js`: physics, with no drawing. Each bird is an entry in `BIRDS`: about 14 balls joined by springy links, with limp limbs that trail in the wind, stepped at a fixed rate, so the same aim always gives the same flight.
- `lines.js`: what each bird says.
- `acts.js`: each bird's little performances: two in the spoon when nobody touches anything, one in the nest, one after a miss. Only for show; the physics never reads it, and it plays gentler if the iPad asks for less motion.
- `pigeon.js`: Scrap's 3D model. `birds.js`: Noodle's and Mop's, and the parts all later birds share. `birds2.js`: Dumpling's, Duchess's and Zip's. `birds3.js`: Pip's, Boots's and Major's. `scene.js`: rooftops, portals, camera. `main.js`: touch controls and turns. `sound.js`: picks and varies the sounds. `sounds.js`: the clips.
- `lib/three.min.js`: three.js 0.188.0 (MIT, see `lib/THREE-LICENSE.txt`), bundled with `esbuild --bundle --minify --format=esm` from `export * from 'three'`.

## Phones and tablets

The layout goes by the room on the screen, never by the device's name. `PHONE` in `index.html` is true for a window up to 600 px wide or 500 px tall, and is checked again when a phone turns. Bigger screens, iPads included, show everything all the time. On a phone, `hud()` in `main.js` sets `data-mode` on the page and the `.phone` styles show only what that moment needs:

- `aim`: worlds, levels, sound and Start over fold into a Menu button.
- `look`: the view fills the screen, with only Done and Views. Views opens the arrows, zoom, ready-made views and the Sun/Moon picker. Without a touch screen it starts open, because a mouse can't pinch.
- `play` (in the air, landed, or a message): birds left, Next bird and the Sun/Moon picker float over the view.

`node tests/game-phone-test.js` checks this at phone sizes, upright and sideways, and that an iPad keeps the full layout.

## The birds

The aiming dots are worked out by flying the chosen bird ahead of time (`path` in `sim.js`), so they show the real path of each, and end where he meets the first thing in his way or the first portal. While aiming, the dots of the last shot end there too. Each has one quirk that no level needs:

- **Scrap** throws a tantrum when he stops short of the nest: two angry hops, straight up and down (`huff`), so they never bring him nearer.
- **Noodle** can catch the edge of a nest with his neck when he is just outside it and not too fast (`HOOK`). His neck stretches to reach it, he dangles for about a second, then it pulls him in. One catch per flight.
- **Mop** springs back as one piece off hard surfaces (`boing`), so he bounces much higher and goes on longer.
- **Dumpling** rolls when he touches hard ground (`roll`), so he goes on a long way after landing.
- **Duchess** opens her tail as she falls and floats down (`chute`), so she lands farther than the others. She folds it above a portal and at high speed.
- **Zip** is pulled into her first portal from well outside it (`tug`), with sparks. It turns her but never speeds her up.
- **Pip** is far smaller than the others, and even less of him counts against an edge or a corner (`slip`), so he slides past what they clip. Flat walls stop him like anyone. If he lands on the edge of the nest he scrambles in (`toe`, as Boots does), because he could get stuck behind it.
- **Boots** sticks where he lands (`grab`): his fluffy feet stop most of the slide and the bounce, and on the edge of the nest they walk him inwards (`toe`). Walls and portals don't hold him.
- **Major** lets the air out of his chest the first time he starts to fall (`puffs`), which pushes him on and a little up. The aiming dots show it.

To add a bird: an entry in `BIRDS` (`sim.js`), a model, lines (`lines.js`), a way of sitting (`sitting` in `main.js`), acts (`ACTS` and `REACH` in `acts.js`), two colors (`index.html`) and its own voice and clips (`VOICES` in `sound.js`, `sounds.js`).

After changing a level or a bird, run the tests: they try every level with every bird.

After changing a file, raise the `?v=` numbers so an iPad doesn't keep the old copy.

Tests: `node tests/game-sim-test.js` flies thousands of shots with every bird to check that each level, secret level and cuckoo nest can be reached, and that level 5 needs a mid-flight portal move. `node tests/game-ui-test.js` plays the game with touch at iPad size. `node tests/game-worlds-test.js 2` and `node tests/game-worlds-ui-test.js` do the same for World 2 on; a new world adds its proofs to the lists at the top of each.

## Upgrades

Five work for every bird, in `GEAR` (`sim.js`). `equip(level, names)` returns a copy of the level with the numbers changed, and everything else reads those, so basic gear always flies exactly as before.

- **Stronger catapult** (`power`): the power dial goes to 125%. Every shot up to 100% stays the same.
- **Bouncier bird** (`bounce`): any bird springs back as one piece off hard ground, and Mop a little more than before. A spring shows under each foot.
- **Bigger nest** (`nest`): wider inside, with a gold ribbon. Things that stood right beside the nest make way. The hidden cuckoo nest never grows.
- **Bigger portals** (`portal`): a wider opening, so they sit a little farther in from the edge of the cork.
- **Longer aiming dots** (`dots`): 36 dots instead of 16. Only a help to the eye; it never changes a flight.

Each bird also has an upgrade of his own that makes his quirk stronger: `QUIRK` (`sim.js`) names it and `more` in `BIRDS` holds the numbers. It only works while that bird is flying, and a gold star turns over his head.

- **Scrap, Angrier stomps:** three bigger hops. Close to the nest, they carry him towards it.
- **Noodle, Stretchier neck:** catches the nest at higher speed, from lower down and from a little farther away.
- **Mop, Superball fluff:** keeps more speed on every bounce.
- **Dumpling, Endless roll:** loses less speed as he rolls.
- **Duchess, Grander tail:** floats down slower still.
- **Zip, Extra static:** her first portal pulls from farther away.
- **Pip, Slippery feathers:** hardly anything of him catches on an edge.
- **Boots, Stickier socks:** stops almost where he lands, and pulls harder on the edge of the nest.
- **Major, Extra puff:** a second puff after the first.

A new bird needs a name in `QUIRK`, its `more`, and a line in `STRONGER` (`main.js`).

Upgrades belong to the world they were switched on in. For now the Upgrades menu gives them away for testing. Buying them with credits, saving them, and carrying one into a new world come later.

No level may need an upgrade, and none may become unwinnable with one. `node tests/game-gear-test.js` checks what each does. To fly the levels with upgrades on, name them: `node tests/game-worlds-test.js 3 all`, or `node tests/game-sim-test.js nest,portal` for World 1.

## Things to knock over

Every level has some, listed in its `cans` (see `levels.js`). `sim.js` holds their weights in `THINGS`: small ones barely slow a bird, `big` ones and a `pot` do, and `pot`, `bottle`, `pie` and `pane` (a window) break. Nothing hangs in mid-air: windows go in walls (`wall` and `inWall` in the world files, or a gap a level already has), pies on their sills and pots on ledges. `themes.js` draws the ones that fall and `things.js` the ones that break, to suit each world's place and time: glass where people had it, paper windows on the Great Wall, matting and cloth at the pyramid and Machu Picchu (those two are a best guess).

Some stand across the way to the nest. After moving any, run the tests: a thing in the wrong place can make a level too hard for one bird, or hand out a lucky win.

## Sounds

Each bird has its own voice: a table in `VOICES` (sound.js) with calls for launch, bumps, flying, missing, winning, waiting and falling, made only from that bird's own clips. Scrap squawks, scolds and mutters; Noodle honks upwards like a question; Mop laughs like a kookaburra and squawks like a parrot; Dumpling coos and hoots, low and slow; Duchess gives peacock calls and toots; Zip chirps and chatters very fast; Pip peeps like a chick and tries to crow; Boots clucks like a worried hen; Major gobbles and harrumphs like a turkey, with a gust of air for his puff. Every call must be a real bird noise, and no two birds share a clip (a test checks). Flaps, bumps, straw, cans and the hidden cuckoo are shared. A new bird needs its own table and clips.

The bird, flap, bump, straw and can clips were made with ElevenLabs sound effects on a free plan, which asks for credit (shown on the page) and does not allow commercial use. Before HW-quest is sold or carries ads, remake them on a paid plan or replace them. The portal breeze is made in code.
