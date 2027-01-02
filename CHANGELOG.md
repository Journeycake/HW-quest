# Changelog

## 2027-01-02 (Grills and Bills: a 3D sample, test copy only)
- The diner in 3D: people with moving arms and legs who walk, read the menu, eat, cook, carry plates and wipe tables, in a room with real light and shadows. Same rules, money and saves.
- Open it with `?look=3d` or from the Test menu. The drawn view stays the normal one for now.
- Bodies, clothes and hair are from MakeHuman (CC0). Details in grills/README.md.
- Fixed: speech bubbles and waiting bars showed on top of the event window in 3D. Hosts and waiting servers now stand along the wall and the counter, clear of the door and the aisle.
- New: a switch for Gus on the start screen and under the plan, on by default and remembered for each kid. Off hides his tips, "Use his idea" and his pick of a goal. Late bills and warnings about staff still show.
- Fixed: after a very bad day on Easy, the amount you get back showed as $NaN.

## 2027-01-01 (Grills and Bills: breakdowns cost more, test copy only)
- On Medium and Hard a repair in a hurry now costs about three times a planned one, as on Easy (it was one and a half times). Medium: $790 to $900. Hard: $1,800 to $2,100.

## 2027-01-01 (Grills and Bills: every idea from Gus has a point, test copy only)
- Pay talks: someone who gets no answer for more than two days, or hears no, gets less happy every work day until it is settled, and may leave.
- A checkup now makes a machine wear out a third slower until its next repair. Gus suggests it early, not when the machine is nearly done.
- On Medium and Hard, people with little to do share thin tips and get bored.
- Skipped cleaning costs less on Medium and Hard. Walking around with the inspector gives one chance to clean up. A warm fridge, or ignoring the inspector in a very dirty kitchen, still closes the day.
- Gus only suggests a hire that the pay limit allows. On Hard he only does so when a job is not filled.

## 2027-01-01 (Grills and Bills: Gus's ideas, test copy only)
- Fixed: after "Use his idea", the next idea only came after switching tabs. Now it comes at once, and it also follows changes made by hand.
- Gus no longer offers food or repairs that cost more than the money there is. Before, the repair button did nothing in that case.
- Tests: a new bot follows or ignores each kind of idea, on all three levels, to measure what it is worth (`tests/grills-gus-bot.js`).

## 2027-01-01 (Grills and Bills: Hard, test copy only)
- New level, Hard: 20 tables, 10 dishes, up to 20 staff planned a week at a time, three suppliers, price jumps, short deliveries, insurance and accidents, bills with their own due dates and no loan, and machines that get old and can be replaced. Careful play keeps about $5 of every $100.
- After eight good weeks a second restaurant can open. The player runs one of the two each day, and a shift leader runs the other.
- Easy, Medium and Hard are saved side by side.
- Tests: computer players run Hard 13 ways for twelve weeks each. Two screen tests that failed by chance now don't.

## 2027-01-01 (Grills and Bills: events with real consequences, test copy only)
- Events scale by level. A power cut stops the kitchen, because the fans stop too. Guessing about an allergy can go badly. A fall costs $150 on Easy and $500 on Medium. A very dirty kitchen or a warm fridge can be closed for the day on Medium. A second inspection costs $75 or $150.
- Returning a wallet or posing for a photo no longer brings customers in at once. It helps the diner's name over the next days.
- The closing screen on Medium says why when something serious happened.

## 2027-01-01 (Grills and Bills: Medium, test copy only)
- New level, Medium: 12 tables, 6 dishes, up to 12 staff, work planned three days at a time, one new hard choice each week, three ways to repair a machine, and bills due every Sunday with their own deadlines, one loan, and a restaurant that can close. Easy and Medium are saved side by side.
- Stars now count in every job, and people earn them by working.
- Easy is a bit more real: most leftovers keep a day, bills are shown by name, and the diner opens with two servers.
- On phones the buttons at the top fit in one row, so the diner is bigger.
- Tests: computer players run Medium nine ways for eight weeks each.

## 2026-12-31 (Grills and Bills: event button, names and accuracy, test copy only)
- Events no longer pop up over the diner. A yellow button shows at the top right while the day goes on, with 15 to 30 seconds to respond. The clock stops once it is opened. A double tap can't pick an answer.
- Every employee's picture suits their name, also under a cook's hat.
- Prices, food costs and cooking times are checked against real menus and recipes (sources in grills/README.md). Slow dishes take longer. Only hot food can get cold, and cold dishes are made on a board, not in a pan. Several events are corrected: tips, broken plates, the health inspector, allergies, fans and mats.
- Money is rebalanced for the new prices. A saved diner keeps going, with its prices set to the new fair ones once.

## 2026-12-31 (Grills and Bills: 27 more events, test copy only)
- 42 events in all, up from 15. Which ones come up, and when, is random each day, and recent ones are held back. Before, about 3 of 4 events had also come up the day before.
- Tests: every event and every answer is tried, repeats are measured, and each new card is checked at three screen sizes.

## 2026-12-31 (Grills and Bills: saving and weekly goals, test copy only)
- The restaurant is kept on the device, one per kid, and "Keep going" on the first screen opens it. A day closed halfway starts again from its morning. Starting over asks first.
- Every seven days ends in a review with a chart of the week. A goal that is met gives a prize that stays in the diner, then the kid picks one of three goals for the next week.
- Tests: tests/grills-week-test.js is new; the screen test also closes and reopens the game.

## 2026-12-31 (Grills and Bills part 2: team and building, test copy only)
- Day 2 adds the team: hire up to 6 people for six jobs, talk about hourly pay in up to three offers, pick who works, and see how each person feels. Day 3 adds the building: fix one machine or clean each morning. Staff show up at work in the diner.
- Money now follows real hourly pay: each person drawn stands for a table of four. If nobody brings a plate, people fetch it, so a day without a server still ends.
- A short opening guide on the first visit, and under "How to play". Crew names are ones common in the US, and head coverings are occasional among customers.
- Tests: tests/grills-crew-test.js is new; the other two are updated.

## 2026-12-30 (Grills and Bills, a restaurant game: part 1, test copy only)
- New folder `grills/`: one playable day in a diner, in three steps. Plan how much food to make and what to charge, open for about 3 minutes, then see where the money went. HW-quest does not link to it yet, and it saves nothing.
- Three food styles, six kinds of day, nine problems with two or three answers each. Pictures and sounds are all made in code: a flat view from inside the diner, with natural proportions, shaded food and materials, and soft light.
- Tests: tests/grills-sim-test.js, tests/grills-ui-test.js.

## 2026-12-30 (Math scratch pad)
- "Try one" in every math guide has a scratch pad: write or draw with a finger or Apple Pencil, with pen, eraser, undo, clear and grid lines. Once a pencil is used, touches on the pad are ignored so a resting hand doesn't draw.
- Nothing on the pad is saved or synced; a new problem or another guide starts a clean pad. Open or hidden is remembered on the device.
- Usage feature 'mathpad'. Tests: tests/math-pad-test.js. SW cache hq-v82.

## 2026-12-30 (Geography: search by coordinates)
- Geography > Globe has a Coordinates button: type a latitude and longitude (decimals, or degrees, minutes, seconds) and a pin goes there, on the globe or the flat map. The Geography search box takes coordinates too. Works offline; nothing is sent anywhere.
- Tapping the globe or flat map also shows that spot's coordinates.
- With a pin, the map zooms in to a few feet, with latitude and longitude lines and a scale bar.
- The panel says how exact the pin is (from the digits typed) and how far off the map drawing can be, and warns within 3 miles of a coast or border. Measurements: docs/coordinates.md.
- The pin stays when the year changes, so a spot can be followed through time. On phones the globe now sits above its panel.
- Smoother pinch zoom on the globe and flat map: the pin stays put on the screen while zooming (with no pin, the spot between the fingers does), two fingers can also move the map, and lifting one finger first no longer jerks it. While the map moves it draws simpler outlines and only what is in view, then the full picture when it rests.
- On a computer: pinching on a Mac trackpad works in Safari too, scrolling zooms evenly instead of racing, scrolling down over the whole-world map moves the page, and letting go of the mouse outside the map (or a right-click) no longer leaves the map stuck to the pointer.
- Tests: tests/coordinates-test.js. SW cache hq-v78.

## 2026-12-30 (Harder math problems)
- Math help: every one of the 183 guides has a Harder level, picked with a Usual / Harder switch in Worked examples and Try one. Usual stays the default; the choice is remembered on the device.
- 355 harder problem types (math/harder.js): more steps, mixed numbers, less friendly numbers, negatives, decimals and longer word problems, always inside the guide's own topic.
- Divide fractions: a first step changes mixed and whole numbers to fractions, plus a matching "Watch out for" line.
- Search finds Divide fractions for "2 1/4 / 3/8", "2 1/4/3/8", "divide 2 1/4 by 3/8" and "2 1/4 divided by 3/8".
- Tests: tests/math-hard-test.js (every harder answer recomputed independently) and tests/math-hard-ui-test.js. SW cache hq-v76.
## 2026-12-30 (Geography cards: Read more, batch 1)
- 12 cards have a longer story of 5 to 7 short parts behind a **Read more** button, under the bullets: Khmer, Kush, Mali, Inca, Māori, Haudenosaunee, Ainu, King Sejong, Harriet Tubman, Ibn Battuta, Siachen and the Barbary slave trade. Two reading levels, Read aloud for each part, and tappable names and words.
- Each part names at least two sources from different websites, listed with links at the end. Wikipedia and its copies don't count. `tools/build-cards.js` refuses a part without them.
- Hard history: a story about slavery on a card that isn't tagged follows the kid's setting (show, note, or ask a parent first) for the story alone.
- Closing a card and opening another straight away no longer loses the new card's place.
- Written in `tools/cards-more/`, built to `geo/more.js`, loaded the first time Read more is tapped and saved for offline. Tests: tests/read-more-test.js. SW cache hq-v75.

## 2026-12-30 (Flip Tide, a dolphin tricks game on the Break tab)
- A second Break game in `dolphin/`: dive, leap out of the sea, flip and land nose first, in rounds of two minutes. Clean landings with a trick build a chain, up to x5. Hoops give points, fish give speed. Full 3D in one lagoon, with the camera behind him. Steer by tilting the iPad or phone (it asks first, "Set level" and three strengths), with a finger as a stick, or with the arrow keys. Two buttons flip him in the air.
- New tricks, bought in three steps: barrel roll (Roll button or R), tail spin (T), and corkscrew (Roll and a flip together). Four looks to buy, just for show: Sunset, Orca, Tiger and Galaxy.
- A shop with nine upgrades, bought in steps: swim speed, leap power, flip speed, trick streak, smooth landing, fish power, fish magnet, golden hoops and streak saver. Both games spend from the same credits.
- It follows the same homework rules as Far Flung, and both games share one daily playing time. A parent's PIN override opens both.
- `dolphin/gate.js` holds the homework limits in a form that later Break games can use too.
- The Break tab shows both games, and the break screen has a button for each.
- Tests: tests/dolphin-sim-test.js, tests/dolphin-ui-test.js. SW cache hq-v74.

## 2026-12-29 (Reliability fixes, part 6)
- Settings: saving changes only the boxes you changed, so changes from another device stay. A blank box keeps the value it had.
- Many cards at once: lines like "5 - 3 = 2" and "What time is 3:00? = three" split in the right place, and the first cards show before you save.
- Dictionary: finds words typed with accents, and 30 common short forms like "don't".
- Math practice: reads °, cm², raised digits, -$11, {1, 2, 3}, "x > -2 and x <= 4" and "15 R. 2". Very long searches are cut at 200 characters.
- "Ask a parent first" cards and lessons open for one kid at a time, and the lesson list shows no question for them.
- The sprint timer scrolls and shrinks on short screens, and the keyboard stays inside it. Tab keeps its place when a page is drawn again. Long links wrap.
- Far Flung ignores play data that isn't a sensible number. Only the app's own files are saved for offline use. The family data download says what it holds.
- Tests: tests/forms-focus-files-test.js. SW cache hq-v69.

## 2026-12-29 (Far Flung: longer flights, height and speed gauges)
- A stronger launch now also makes the boosters throw harder and raises the top speed, from about 100 up to about 400 miles an hour. With everything bought, flights go more than 4 times as far as before, for every bird. The plain catapult flies as it did, up to 7,900 feet; past that, boosters slowly get rarer.
- In the air, a height gauge (feet) and a speed gauge (miles an hour). The results card shows the highest and fastest of each flight.
- High flights keep their colours: the haze used to cover everything above about 700 feet. The country now goes on to the horizon with fields, lakes and rivers, there are clouds to fly past, and the sky darkens to stars as he climbs.
- Fireball: a strong launch goes above the top of the air (230 feet). Falling back in, the bird glows like a meteor, and the air really slows him: twice as fast means four times the braking. The results card says by how much. It is `AIR` in `fling/run.js`.
- Bounciness (`BOUNCE`): after a hard fall, a spring, trampoline or explosion gives part of it back, according to the bird. Mop, Zip and Pip often go back above the air for another fireball. Gentle falls, and so the plain catapult, are unchanged.
- Five farther landmarks: Mount Everest, the deepest spot in the ocean, ten miles, Manhattan and the Chesapeake Bay Bridge-Tunnel.
- The camera keeps up at high speed, the course is drawn farther ahead, and signs past 10,000 feet stand every 500 feet.
- Tests: fling-shop-test and fling-ui-test extended. SW cache hq-v68.

## 2026-12-28 (Far Flung trebuchet and cannon)
- The shop sells a trebuchet (30 credits), which throws 3 times as far as the catapult, and a cannon (75 credits), which shoots 6 times as far. That is the first throw, before any booster. Each is bought once and works for every bird. A button beside the angle dial, or the shop, changes which one launches; the choice is kept on the device.
- Power upgrades help all three. The extra speed lasts until the bird first touches something.
- Three farther landmarks: the whole Golden Gate Bridge (8,981 ft), Mount Fuji (12,388 ft) and Mount Kilimanjaro (19,341 ft).
- Tests: fling-shop-test and fling-ui-test extended. SW cache hq-v63.

## 2026-12-28 (Reliability fixes, part 5)
- Points owed: when two offline devices trade the same points, the kid sees points owed instead of 0, and Parent > Today lets a parent undo a trade or forgive the points.
- Points earned on a day with a changed clock wait until a parent taps Count it. Days flagged before this update keep their points.
- The daily cost limit holds across devices. A quest removed on one device stays if work was done on it on another.
- Two kids can't have the same name, and the trade window names the kid.
- Family sync: gives up on a server that doesn't answer and says so, uses plainer messages, finds the family code in whatever was pasted, and has a "Lost a device?" button that makes a new family code.
- Tests: tests/offline-points-test.js. SW cache hq-v62.

## 2026-12-28 (Far Flung quirk upgrades)
- The shop sells five steps of each bird's own quirk, at 1, 2, 4, 8 and 16 credits: Scrap stomps on longer, Noodle's neck grows, Mop bounces higher, Dumpling rolls farther, Duchess falls slower, Zip's static pulls harder, Pip slips past more, Boots kicks more slow-downs away, Major flaps harder. A quirk is sold once its bird is unlocked, and works only while that bird flies.
- Tests: fling-shop-test and fling-ui-test extended. SW cache hq-v61.

## 2026-12-28 (Test copies at their own address)
- Pull request test copies are now built by Cloudflare Pages, each at its own web address. The copies under /preview/ and the workflow that built them are gone. No change to the app itself.

## 2026-12-28 (Far Flung credits and shop)
- Game credits: each finished quest earns 3 once a parent confirms it in To check. A slider in Parent > Settings sets 1 to 8, per kid. Quests marked not done earn nothing, and quests confirmed before this update earned none. Credits are separate from reward points.
- Shop in Far Flung: catapult power (5 steps of 25% launch distance), wider angles (7 steps of 2 degrees), flaps (4 steps) and boosters on the course (3 steps of 10%). Each step costs more than the one before.
- Birds: Scrap, Noodle and Mop are free. Zip, Pip, Boots, Dumpling and Duchess are bought with credits. Major joins at Level 6 (Captain).
- Purchases are events on the day (`gbuy`), so they sync and show in Today's log. The same quest confirmed, or the same step bought, on two devices counts once.
- Tests: tests/fling-shop-test.js, fling-ui-test.js shop, family-sync-test extended. SW cache hq-v60.

## 2026-12-28 (Reliability fixes, part 4)
- Parent panel: changing the PIN or making a new recovery code asks for the current PIN. The PIN box closes when the app is left or after a minute with no taps. A PIN changed on another device locks this one.
- Family sync: leaving a family clears its code from this device.
- Points: removing quests keeps the streak bonus only while the day still meets its goal.
- Far Flung stays closed on a day with a clock change until a parent counts the day. Both game pages load only from the places they need.
- Server: supabase/setup.sql has updated limits. Run it again in Supabase; it keeps every family's data.
- SW cache hq-v58.

## 2026-12-28 (Parents can read writing and reading notes)
- Parent > Today: a read-only card with each kid's writing plans and drafts (English, Science, Social studies) and reading notes. It syncs, encrypted, to every family device. A piece leaves the card when the kid clears it or after 14 days without changes. The text pasted into Reading isn't shared, only how it starts.
- The kids' writing and reading screens say that a parent can read this. A piece started before this update stays private until the kid taps OK.
- Backup codes hold the same work. A restore puts it back unless the device has a newer copy, and Undo reverses it. "Download all family data" no longer holds the parent PIN.
- Test copies: tools/build-test-copy.sh builds one for hosting at its own web address (see README).
- Tests: tests/backup-notes-test.js. SW cache hq-v57.

## 2026-12-28 (Reliability fixes, part 3)
- Streaks: a new daily goal counts from the day it is set. Earlier days keep the goal they had, also in the 14-day chart. A trip west across time zones no longer marks the day already used as a clock change.
- Works on older iPads: the writer no longer uses a text pattern that Safari before 16.4 can't read.
- Full device: writing, readings, maps and History progress are kept in the second storage when the main one is full, as quests already were.
- Backup: the code no longer holds the parent PIN, and a restore keeps the PIN the device has. The Backup card says what isn't included.
- Parent panel: "Choose your own PIN" closes and locks after the auto-lock time. A PIN box approves one request at a time.
- Tests: tests/panel-streak-test.js. SW cache hq-v56.

## 2026-12-28 (Six more birds in Far Flung)
- Dumpling, Duchess, Zip, Pip, Boots and Major join Scrap, Noodle and Mop, each with his own lines and a quirk made for this game: Dumpling rolls on, Duchess floats down (Dive button or down arrow to drop), Zip is drawn to boosters and pushed off slow-downs, Pip slips past slow-downs, Boots kicks one out of his way each flight, Major flaps harder and has one more flap.
- The bird menu fits nine birds and shows the chosen bird's quirk, on phones too.
- Tests: fling-sim-test and fling-ui-test extended. SW cache hq-v55.

## 2026-12-28 (Reliability fixes, part 2)
- Family sync: the same turn-in, self-check or school goal marked on two devices pays once. Two devices that change different settings both keep their change. Large families are compressed before they are encrypted, and Parent > Family & data warns before the space runs out. Every family device needs this version before a very large family syncs to it.
- Two open windows of the app keep each other's changes.
- Restore: with family sync on, choose whether the backup replaces the family's data or is added to it. A backup with a different family code asks before switching.
- Parent: self-checks can be reviewed for 7 days. A new PIN must be 4 to 8 digits and not 1234.
- Updates: a new version is used only once all of its files have arrived. Test copies keep their own offline files.
- The page only loads from the places it needs, and opens only as its own page.
- Math help: a slash between two fractions, such as 2 1/4 / 3/8, means divide.
- Server: supabase/setup.sql has size and hourly limits. Run it again in Supabase (see README); it keeps every family's data.
- Tests: tests/family-sync-test.js. Tests that move the clock now run at late morning (tests/midday.js), so they pass at any time of day. SW cache hq-v54.

## 2026-12-28 (Parent override for Far Flung)
- A parent can lift every Far Flung limit (homework first, breaks, daily minutes) for the kid on screen until midnight, with the Parent PIN. The button is on the Break tab and on the game's own "time is up" and "homework first" cards. The same button puts the limits back.
- It uses the usual PIN box, with the same wait after wrong PINs. It is kept as an event on the day (`gpass`), so it syncs and shows in Today's log. It ends at midnight by server time when that is known, and setting the device clock back ends it.
- Tests: tests/fling-ui-test.js pass; fling-limits-test extended. SW cache hq-v53.

## 2026-12-28 (Pip, Boots and Major)
- Pigeon game: three new birds, each with his own model, sounds, lines, acts, quirk and upgrade. The bird and Upgrades menus fit nine birds and 14 upgrades.
- Far Flung keeps its three birds and now loads the same shared bird files (?v=28).
- SW cache hq-v52.

## 2026-12-28 (Reliability fixes)
- Sprints: a sprint that runs past midnight pays on the day it started. A running or paused timer is kept on the device, so closing or reloading the app brings it back (up to 12 hours).
- Family sync: ticked steps and linked math guides keep the latest change. A later save always wins, and two devices that save at the same moment end up the same.
- Kids: when one kid is left, that kid's own sprint, goal, tools and help settings become the family settings. Pausing or clearing usage stats, or pinning a math guide, changes nothing else.
- Backup: a code is checked before it replaces anything, damaged entries are left out, and the last restore can be undone. The same check runs on synced and stored data.
- Parent lock: waiting times are measured more reliably. The 24-hour reset needs the internet to start and to finish. A reset already waiting when the app updates starts its 24 hours again.
- Tests: tests/saved-state-test.js; lockdown-test updated. SW cache hq-v51.

## 2026-12-28 (Break tab with Far Flung)
- New Break tab. It shows Far Flung with your best flight and either a Play button or what homework is still needed. The game opens on top of the app, so the break timer keeps running. While a break is on and the game is open to play, the break screen has a Play button too.
- The game uses the app's live quests and break timer. When a break ends during play, one soft alert plays and the game allows one last flight; leaving it shows "Break's over, start the next sprint".
- Parent > settings: "Game minutes a day" (0 to 60, 20 unless changed, 0 turns games off), per kid like sprint length. One new step in the kid tour.
- Tests: tests/fling-ui-test.js tab; fling-limits-test extended. SW cache hq-v50.

## 2026-12-28 (Far Flung, a distance game with the pigeons: first test version)
- New stand-alone game in fling/: launch Scrap, Noodle or Mop down a long course with six kinds of booster and three slow-downs, steer, flap, and pass landmark distances. HW-quest doesn't link to it yet; game/ is unchanged.
- Follows the homework rules agreed for the puzzle game: opened by a finished quest or study round, shut when a break ends until the next sprint is done, 20 minutes a day. It reads HW-quest's data and never writes to it.
- Tests: tests/fling-sim-test.js, tests/fling-limits-test.js, tests/fling-ui-test.js.

## 2026-12-23 (English: offline dictionary and thesaurus)
- New Dictionary section in Homework help > English (parents can hide it per kid). Type a word to get its meaning, an example, words that mean the same and opposites; tap any of those to look it up. Read aloud and "Add to my study cards" (a "Dictionary words" deck).
- Built in, always offline: 275 school words with simple meanings written for HW-quest, by grade band (K–2, 3–5, 6–8, 9–12), including their / there / they're-type words (tools/dict/school*.js → dict/school.js).
- Full dictionary: about 147,000 words and phrases from WordNet 3.1 (© Princeton University, free to use with credit; dict/WORDNET-LICENSE.txt). Looked up as needed when online, or saved once as an offline pack (25.1 MB, its own cache "hq1dictc", in the Dictionary and in Parent > Family & data). Senses WordNet tags as slang, disparaging, obscene or ethnic slurs, crude words and their phrases are left out.
- Spelling help ("Did you mean…?", swapped letters count as one change) and base words (happier → happy, children → child, running → run).
- Offline packs are now one shared mechanism (maps + dictionary). Build with `node tools/build-dict.js <WordNet dict dir>` (see the tool's header).
- Tests: tests/dictionary-test.js (30); english, usage and offline-pack tests updated. SW cache hq-v49.

## 2026-12-23 (Civilization cards batch 11)
- 28 civilization cards: Sweden, Denmark, Poland, Lithuania, Hungary, Armenia, Georgia, Serbia, Scotland, Crown of Aragon, Prussia, Germany, Italy, Bulgaria, Mossi Kingdoms, Nepal, Bhutan, Siam, Anuradhapura, Oman, Burma, Mexico, Haiti, Canada, Liberia, Brazil, Philippines, Netherlands. Every fact checked against two online sources; lines with only one source were dropped. Wave 1 civilization goal reached: 150 civ cards, 361 cards in all.
- SW cache hq-v48.

## 2026-12-22 (Geography search box)
- Search box at the top of Geography finds any place, people or person card by name (accents and ʻokina ignored, best match first) and opens it. Tests: tests/geo-search-test.js. SW cache hq-v47.

## 2026-12-23 (Geography offline maps pack)
- Offline maps pack: every border map from 3000 BC to today (51 files, 5.2 MB, listed in geo/pack.json) downloads once into its own cache, with a progress bar, a free-space check, resume after a dropped connection, and an update notice when the maps change. Shown on the Globe and in Parent > Family & data (size + Remove).
- The service worker keeps the pack cache when the app updates and serves maps from it first; pack downloads skip the app cache.
- Run `node tools/build-pack.js` after changing geo/hist or geo/today.json (tests/offline-pack-test.js fails if geo/pack.json is out of date).
- SW cache hq-v46.

## 2026-12-23 (Points part 2: parent check list)
- New "To check" card at the top of Parent > Today. Every finished quest from the past 7 days waits there, newest first, with the points it earned, any sprints finished early, and the kid's "teacher initialed" and "packed in bag" claims.
- Points are still paid right away. For each quest a parent taps Confirm, Take back some (enter a number, half is filled in), or Take back all (tap twice). Take-backs never go below zero, count toward the weekly 3-to-1 warning, and don't lower a day's goal or streak.
- A sprint finished with more than a minute (and more than a tenth of the sprint) left is marked early. Finishing inside the "5 more minutes" isn't.
- The decision is saved on the quest as q.conf ({s:'ok'|'part'|'none', at, pts}) and syncs; the later decision wins. qConfirmed(q) is the hook for later features such as game credits.
- The kid's finished quest shows "A grown-up will check this", then "Checked by a grown-up". The Today badge counts quests to check.
- Tests: tests/check-list-test.js (44 checks); tests/parent-tabs-test.js updated for the new badge count. SW cache hq-v44.

## 2026-12-22 (People cards batch 10)
- 14 fuller person cards: Ho Chi Minh, Jomo Kenyatta, Patrice Lumumba, Emperor Meiji, Booker T. Washington, W. E. B. Du Bois, Elizabeth Cady Stanton, Harriet Beecher Stowe, Andrew Jackson, Eleanor Roosevelt, Marie Curie, Galileo, Jean-Jacques Dessalines, Kamehameha I. Every fact checked against two online sources. Wave 1 people goal reached: 150 person cards, 333 cards in all.

## 2026-12-22 (People cards batch 9)
- 12 fuller person cards: John Brown, Crazy Horse, Malcolm X, Franklin D. Roosevelt, Winston Churchill, Anne Frank, Adolf Hitler, Joseph Stalin, Mao Zedong, Emiliano Zapata, Giuseppe Garibaldi, Otto von Bismarck. Every fact checked against two online sources; 136 person cards, 319 cards in all.

## 2026-12-22 (People cards batch 8)
- 13 fuller person cards (307 total), every fact checked against two online sources: Benjamin Franklin, Sojourner Truth, Nat Turner, Susan B. Anthony, Rosa Parks, Thurgood Marshall, Metacom (King Philip), Bartolomé de las Casas, William Wilberforce, Kwame Nkrumah, Mustafa Kemal Atatürk, Sun Yat-sen, Benito Juárez.
- SW cache hq-v41.

## 2026-12-22 (App tour)
- Try-it tours for students and parents, each in 3 short parts you can stop, continue or replay one at a time. You tap the real buttons. Quests and sprints in a tour are practice, and nothing is saved.
- Student parts: Your first quest, Get help when you're stuck, Points, levels and rewards. Each step can be read aloud. Hidden subjects are left out.
- Parent parts: How your child uses it (the parent tries the kid's screens), Your part each night, Set it up for your child. Steps say why they help, worded to match docs/executive-function/supports.md.
- A brand-new device offers the tour on Tonight's quests, with Skip. "Show me around" at the top replays any part.
- Tours are listed in TOURS in index.html, so a teacher tour can be added when the teacher page exists.
- Add-quest subject buttons now grow to fit their labels.
- Geography test updated: History is now the last Homework help sub tab.
- SW cache hq-v40. Tests: tests/tour-test.js (58).

## 2026-12-21 (Subject picker when adding a quest)
- Adding a quest: tap a subject (Math, English, Science, Social studies, Geography, History) or Other to type one, then an optional short note like "page 42". A quest with no note shows its subject as the title.
- The sprint timer's help button now always matches the picked subject. New History help button (opens History over the timer); a History quest no longer shows Social studies help.
- SW cache hq-v39. Tests: tests/subject-picker-test.js (23); tests/pick-subject.js helper used by the older tests; usage test updated for 1 new counter.

## 2026-12-21 (Executive function check, piece 3: kid self-check)
- Parent > Skills check has a new "own check" card: pick the grade band and tap Ask. The kid sees a "How is homework going for you?" card on Tonight's quests and answers there (no parent mode needed), and can finish later.
- Forms by age from docs/executive-function/question-bank.md: K–2 (8 questions, read aloud, faces, a picture per skill, pick the hardest one), 3–5 (11, read-aloud on by default), 6–12 (22, same how-often scale as parents). Ends with "which would you like help with" (up to 3).
- Parent results show what the kid said beside each area, mark the areas the kid asked for help with, and always list those under What may help. A 6–12 kid 2+ levels above the parent raises that area one level and is noted; K–2 and 3–5 answers never change levels.
- Kid records sync and back up with the rest of the skills check. SW cache hq-v38. Tests: tests/kid-check-test.js (41); usage test updated for 3 new feature counters.

## 2026-12-21 (Executive function check, piece 4b: more support tools)
- Four more per-kid tools, off by default, suggested in Skills check results: Calm-down button (Handle big feelings: pauses the sprint, 5 calm choices with tips, including a snack, resumes), Check-my-work list (Check my work: 4 taps before the last chunk counts), Step lists (Make a plan and Keep it in mind: 5 templates or your own lines; tick on the quest card or the timer), Weekly bag clean-out (Have my stuff: once-a-week quest with 4 steps, usual quest points).
- Sprints also record calm-down uses and how many check-list items were ticked. "Planned for the next part" lines removed from What may help.
- SW cache hq-v37. Tests: tests/tools-b-test.js; tools-test and usage-test updated for 8 tools and 4 new feature counters.

## 2026-12-21 (Executive function check, piece 4a: matching support tools)
- Skills check results now show "What may help" for each area at Watch or above: the app's existing helps for that area, plus a Turn on button for its matching tool. A Support tools card in Skills check holds the same switches.
- Four per-kid tools, off by default, no points added or taken: Tiny first step (Start it), Phone away (Stop and think), Still on it? check (Stay on it), Guess vs actual time (Watch the clock).
- Sprints record the first step, phone check, still-on-it answer and time taken (ms) for the family only.
- SW cache hq-v36. Tests: tests/tools-test.js; usage test updated for 5 new feature counters.

## 2026-12-20 (Executive function check, piece 2: adaptive parent check per kid)
- New Parent > Skills check sub tab. Per kid: pick a grade band, answer 11 quick questions, then follow-ups (2 questions + impact) only for areas answered Often, Very often or Can't tell; optional last question on mood, sleep, friendships or safety.
- Results: 11 areas with levels (Going OK, Watch, Needs support, Needs a lot of support), "quick answer only" marks, top 3 areas, professional-help note (with 988 when the parent answers Yes to the last question). Past checks list with view and delete.
- Pause and continue; Back changes answers and adds or removes follow-ups. Rechecks also follow up last time's areas.
- Stored in S.ef (one record per check), merged by id across devices, encrypted in family sync, in backups and data download. Usage stats count only starts and finishes.
- Questions generated into ef/bank.js from docs/executive-function/question-bank.md by tools/build-ef-bank.js. Docs updated with the adaptive flow (scoring.md section 2).
- SW cache hq-v35. Tests: tests/ef-check-test.js; parent-tabs and usage tests updated for the new sub tab and features.

## 2026-12-20 (Executive function check, piece 1: research and question bank)
- New docs/executive-function/: current research on executive function and ADHD with sources and evidence grades, 11 skill areas mapped to the Barkley, Dawson & Guare, BRIEF-2 and Diamond frameworks, signs at each age band (K–2 to college/adult), original parent, teacher and kid question sets, scoring with severity levels (not normed), how to combine reporters, when to suggest a professional, and research-backed supports per area marked with what HW-quest already has.
- Docs only. No app changes.

## 2026-12-20 (People cards batch 7)
- 12 fuller person cards (294 total), every fact checked against two online sources: George Washington, Thomas Jefferson, Abraham Lincoln, Martin Luther King Jr., Pocahontas, Chief Joseph, Ida B. Wells, Nanny of the Maroons, Joan of Arc, Martin Luther, Isabella I of Castile, Queen Victoria.
- SW cache hq-v34.

## 2026-12-19 (People cards batch 6)
- 12 fuller person cards (282 total), every fact checked against two online sources: Olaudah Equiano, Frederick Douglass, Harriet Tubman, Sacagawea, Liliʻuokalani, Túpac Amaru II, José Rizal, Mohandas Gandhi, Nelson Mandela, Yaa Asantewaa, Samori Touré, Emir Abdelkader.
- History search now finds place and people cards by name (accents and ʻokina ignored), listed above the lessons; before this it matched only lessons and the cards they link.
- SW cache hq-v33.

## 2026-12-19 (Geography cards batch 5)
- 39 new cards (270 total): 25 peoples (Crow, Blackfoot, Pawnee, Osage, Shoshone, Ute, Kiowa, Arapaho, Caddo, Mi'kmaq, Kwakwaka'wakw, Iñupiat, Yup'ik, Beothuk, Arawaks, Shuar, Tohono O'odham, Guanches, Oromo, Lozi, Blemmyes, Papuans, Austronesians, Curonians, Innu) and 14 civilizations plus the Dorset people (Silla, Goguryeo, Baekje, Saba, Makuria, Alwa, Tuʻi Tonga, Aceh, Arakan, Darfur, Wadai, Papal States, Swiss Confederation, Dorset).
- SW cache hq-v32.

## 2026-12-18 (Points accountability, part 1: parent lock-down)
- Parent panel auto-locks after 2 idle minutes (setting 1–15), when the app is hidden, and when leaving for Quests, Shop or Progress. A "Parent mode is on · Lock" bar shows in Homework help.
- Wrong-PIN wait: every 5 wrong PINs wait 1, 2, 4, 8, then at most 15 minutes. A right PIN, an hour without wrong PINs, or a new PIN from another family device clears it. Applies to every PIN prompt (unlock, approving trades, etc.).
- PIN recovery: "Forgot the PIN?" lists 1) change it on another unlocked family device, 2) a one-time recovery code made with each new PIN, 3) a 24-hour parent-settings reset with a notice on every device, cancelable by any parent; kids' points are kept.
- Parent > Today asks to replace PIN 1234 and offers a recovery code if there is none.
- Clock check: days with a clock set back, a future date, or a clock 10+ minutes off the sync server are flagged in Parent > Today ("Clock changes"), earn no streak or streak bonus, and can be counted again by a parent. Includes a Screen Time tip for locking the iPad's date.
- Service worker cache hq-v31. Tests: tests/lockdown-test.js.

## 2026-12-18 (History lessons batch 3)
- Four new History lessons: the Haitian Revolution, the Scramble for Africa (incl. Congo Free State and the Herero and Nama genocide), the Opium Wars and China's hard century, and the Partition of India. 15 lessons total.
- Card check round: 8 more place cards two-source verified (Vijayanagara, Maratha, Sikh Empire, Ayutthaya, Pagan, Đại Việt, Malacca, Liao).

## 2026-12-18 (Barbary and slavery numbers recheck)
- Barbary slave trade card: European estimate now shows Davis's method (back-calculated from about 35,000 held at a time) and his critics; new line on non-European captives (a few hundred Americans 1785–1815; about a million Black Africans brought across the Sahara to Morocco, Algiers, Tunis and Tripoli 1700–1880 by one estimate), with no made-up combined total; a scale line comparing the Atlantic, trans-Saharan and Red Sea / Indian Ocean trades; Toledano's critique of European-only sources.
- Trans-Saharan card: Lovejoy's 7.4 million figure, Moulay Ismail's enslaved army (about 150,000), and the trade lingering into the 1900s.
- New "Slavery today" topic card: ILO/Walk Free/IOM 2021 estimate (50 million), Mauritania (abolished 1981, crime 2007), ISIS and the Yazidis (UN genocide finding 2016), Libya migrant sales (2017). Linked from the Barbary, trans-Saharan and other slave-trade cards.
- Barbary lesson viewpoint updated to match.
- Kafala (Dave's ask): "Slavery today" card and a new History lesson, "Slavery and forced labor today" (11 lessons). The lesson uses a plain test, being controlled like property (can't leave or refuse, papers or pay held, told you were bought or paid for), and calls cases that meet it slavery. Covers Mauritania, kafala in Gulf states, Jordan and Lebanon (Amnesty 2019 testimony; Qatar 2020 and Saudi 2021 reforms), ISIS and the Yazidis, and Libya. The 50 million figure is described as one count using narrower rules.
- Service worker cache hq-v28.
## 2026-12-18 (School check-in, part 1: parent-marked report card)
- New, off by default, per kid: Parent > Kids & rewards > School check-in. Turn on a daily report card with up to 3 school goals and points for each (0–10, default 2). While it's off, nothing about it shows.
- Parent > Today gets a School report card: mark each goal Yes or Not today for today or any of the 6 days before. Yes pays the goal's points; Not today pays 0 and never takes points away; tap a mark again to clear it. An unmarked day counts as neither. An optional one-line note from school can be saved per day.
- Progress shows the kid the last week's marks, the notes, and the points earned. Marks and notes sync with family sync, and changes or clears carry across devices.
- Teacher marking (a private per-kid code and page) is the next part.
- Service worker cache hq-v28. Tests: tests/report-card-test.js.

## 2026-12-18 (History part 2: world timeline)
- History now has a Lessons / World timeline switch. The timeline puts the Lessons and seven regions of the world (Africa, Europe, Middle East & Central Asia, South Asia, East Asia, Southeast Asia & Pacific, the Americas) side by side, with time running left to right.
- Six spans from 3000 BC to today. Bars come from the place cards' and lessons' own dates; people, places and lessons have different colors, hard-history items a dashed edge. Names stay visible while scrolling.
- Tap the years strip to drop a line and see an "Around [year]" list of everything happening at that time, grouped by region. Tap any bar or name to open its card or lesson.
- Service worker cache hq-v27. Tests: tests/timeline-test.js. New usage feature: Open the world timeline.

## 2026-12-18 (History lessons, batch 2)
- Five new deep-dive lessons beyond Europe and the US: Mali and the gold of West Africa, the Ottoman Empire (rise and fall), Baghdad and the Islamic Golden Age, the Silk Roads, and the Mughal Empire. 10 lessons in all.
- Each was checked for key dates and numbers before shipping and is added to the hourly two-source verification log.
- Service worker cache hq-v26.

## 2026-12-18 (Homework help: History, part 1)
- New History sub tab after Geography (hideable per kid like the other subjects). It holds deep-dive lessons that go further than the place cards: a big question, 5–6 short steps, a timeline, different points of view, words to know, and a check-yourself with tap-to-show answers.
- First five lessons: the Atlantic slave trade, Rome from republic to fall, the Mongol Empire, the Spanish conquest of the Aztecs and Incas, and the Barbary corsairs.
- Two reading levels (grades 3–5 and 6–12, picked by the map-quiz grade, switchable), read-aloud, search and era filter, and progress kept on the device.
- Check questions and words can become a "History cards" deck in Study. Names open their Geography place cards, and place cards with a lesson get a "Go deeper in History" button.
- Hard-history lessons follow the same per-kid parent setting as the place cards and show in the Parent tab's "Hard history read" list.
- Fixes: 1834 end of slavery in British colonies now notes "apprenticeship" until 1838; the 1627 Iceland raid now says about 400 (some counts nearly 500).
- Service worker cache hq-v25. Tests: tests/history-test.js.

## 2026-12-18 (Geography place cards, batch 4: people from around the world)
- 41 new people cards, for 230 cards in all (87 people). They include Khufu, Piye, Ashurbanipal, Nebuchadnezzar II, Darius I, Chandragupta Maurya, Vercingetorix, Kanishka, Ezana, Wu Zetian, al-Khwarizmi, Ibn Sina, Murasaki Shikibu, Anawrahta, Suryavarman II, Ibn Rushd, Trần Hưng Đạo, Ulugh Beg, Sejong the Great, Ewuare, Mehmed II, Ivan III, Sunni Ali, Askia Muhammad, Babur, Afonso I of Kongo, Hayreddin Barbarossa, Lapulapu, Atahualpa, Francisco Pizarro, Shah Jahan, Shah Abbas I, Osei Tutu, Shivaji, Usman dan Fodio, Ranjit Singh, Radama I, Geronimo, Quanah Parker, Menelik II and Haile Selassie.
- Names of these people on older cards are now tappable (79 new links).
- Service worker cache hq-v24.

## 2026-12-18 (Geography place cards: fact check of all 189 cards)
- Every card was reviewed line by line at both reading levels; 22 facts were corrected or reworded (list in geo/SOURCES.md). Biggest fixes: enslaved Africans brought to Spanish America (more than 2 million, not hundreds of thousands), the 1544 Bay of Naples raid (about 7,000 captives), and the Armenian genocide range (600,000 to 1.5 million).

## 2026-12-17 (Geography place cards, batch 3: the wider world)
- 51 new cards, for 189 in all (109 civilizations and states, 25 peoples, 46 people, 5 history topics, 4 disputed areas), reaching well beyond the usual US school list.
- New "History topic" cards for things that aren't one place, with tabs What it was / Timeline / Places involved / Why it matters: the Barbary slave trade, the Atlantic slave trade, the trans-Saharan slave trade, the Indian Ocean slave trade and the Crimean–Nogai slave raids. Place cards can now show a "Related" line that links to them.
- The Barbary states (Algiers, Tunis, Tripoli) and the Moroccan sultanate, with the Barbary Wars and the fact that captive-taking in the Mediterranean ran both ways.
- Africa: Dahomey, Kanem-Bornu, the Hausa states, the Sokoto Caliphate, Oyo, Asante, the Luba and Lunda kingdoms, Buganda, Merina, Mutapa, the Funj Sultanate, the Mamluks, the Fatimids and the Almohads.
- Asia and the steppe: Vijayanagara, the Marathas, the Sikh Empire, Ayutthaya, Pagan, Đại Việt, Malacca, the Liao (Khitan), Western Xia, the Khazars, the Uyghur Khaganate, the Samanids, the Seljuks, the Ghaznavids, the Timurids, the Kushans, Gojoseon, the Magyars and Elam.
- The early Americas: Norte Chico (Caral), Chavín, Nazca, Tiwanaku, Wari, Hopewell, Hohokam, the Zapotec, the Mixtec, the Mapuche and the Muisca.
- Where historians disagree about numbers (for example, how many people the Barbary corsairs enslaved), the card says so and gives the range.
- Service worker cache hq-v23.

## 2026-12-17 (Geography place cards, batch 2)
- 53 new cards, for 138 in all (66 civilizations and states, 22 peoples, 46 people, 4 disputed areas). Every name that showed as plain text in batch 1 now has a card (Britain, Portugal, Japan, Parthia, the Sasanians, the Safavids, Tibet, Champa, Teotihuacan, Chimú, the Swahili coast, New France, the Khoisan, the Cheyenne), plus the Delhi Sultanate, Srivijaya, the Cholas, Korea, Russia, Venice, Ethiopia, Kongo, the Zulu Kingdom, the Moche, the Toltecs, the Scythians, the Comanche, the Apache, the Ainu, the Sámi, Aboriginal Australians, France and the United States.
- New people include Cleopatra, Hannibal, Attila, Saladin, Timur, Leif Erikson, Vasco da Gama, Magellan, Tokugawa Ieyasu, Peter the Great, Catherine the Great, Napoleon, Shaka, Queen Nzinga, Simón Bolívar, Toussaint Louverture, Sitting Bull, Sequoyah, Tecumseh and Elizabeth I.
- Second-source check of the key numbers on the hard-history cards; the Roman slavery estimate is now "roughly 1 in 6 to 1 in 4 people in Roman Italy".
- Service worker cache hq-v22, so iPads pick up the new cards.

## 2026-12-17 (Homework help, Geography part G3: full place cards, batch 1)
- Tap a place on the globe and choose "Open the full card". Civilizations and peoples have four tabs (Overview, Timeline, Neighbors, Why it matters), people have three (Who, What they did, Where), and disputed areas have What it is, Each side, Timeline and Why it matters. Each tab has at most 4 short bullets and a Read aloud button.
- Two reading levels: grades 3–5 wording, or grades 6–12 with "More detail". The level follows the kid's map-quiz grade (6–8 and 9–12 get the detailed wording) and can be switched on each card.
- Names with their own card are underlined (solid) and open that card; geography words are dotted and show a small meaning bubble with an example. A breadcrumb shows the path, and after 3 hops a "Jump back?" nudge appears.
- "Make a study card" adds the place or word to a "Geography cards" deck in Study. "Show on the globe" and Neighbors' "See it on the globe" turn the globe to the place and year. Timeline's "Show its whole life" plays the border maps from start to end.
- Hard history: cards about slavery, genocide or mass killing are tagged. A per-kid Parent setting (Kids & rewards > Homework help) chooses Show, Show with a talk-to-a-grown-up note (the default) or Ask a parent first (parent PIN). Opened cards appear under "Hard history read" in Parent > Today with a "new" badge; this is family data, encrypted like the rest, and never shows in the kid's log or points.
- Dispute cards report each side's claims, the treaties and the facts, and say plainly that they don't take a side. First four: Western Sahara, Northern Cyprus, Somaliland and Siachen Glacier (checked December 2026).
- Batch 1 content: 85 cards (41 civilizations, 14 peoples, 26 people, 4 disputed areas) and 49 geography words. Cards are written in tools/cards/ and built into geo/cards.js (116 KB, saved for offline use) by tools/build-cards.js, which checks links, map names, the 4-bullet limit and both reading levels. More batches follow.

## 2026-12-17 (Homework help, Geography part G2: globe and border timeline)
- Geography now opens on a Globe section (before Map quizzes and Words; the parent can hide it per kid).
- The globe uses NASA's Blue Marble Earth image. Drag to turn it, pinch or use + and − to zoom (up to 20×), and use ⤢ to reset. A Flat map button switches to a flat world map.
- Border timeline: the slider runs from 3000 BC to today in decade steps, with more room for recent centuries. Old borders come from 49 maps (historical-basemaps), so the label says which map is showing, for example "1950s · showing borders from 1945". Era buttons jump to Ancient Egypt, Ancient Greece and Persia, the Roman Empire, the Middle Ages, the Age of Exploration, the 1800s, World War I, World War II, the Cold War and Today. Play steps through the maps.
- Tap a place for its Overview card. Old maps show the name, the empire it was part of, how exact its borders are, and which country that spot is in today. Today shows the capital and continent, plus the notes for partly recognized countries and disputed areas.
- Disputed areas are striped on today's map.
- Each era's map downloads the first time it is shown (about 5 MB for all of them) and then works offline. "Save every era for offline use" downloads them all at once.
- Sources: historical-basemaps by A. Ourednik (GPL-3.0), NASA Blue Marble (public domain, from the image bundled in the three-globe package because NASA's own server couldn't be reached), d3-geo and topojson-client (ISC). tools/build-hist.js rebuilds the border files.

## 2026-12-17 (Homework help, Geography part G1: map quizzes)
- Homework help has a sixth sub tab, Geography, with Map quizzes and Words. The globe and border timeline come in part G2.
- Map quizzes: pick your grade the first time (K–2 starts on continents and oceans, 3–5 on US states, 6–8 on countries by continent, 9–12 on every country with capitals). Maps: all 50 states, the 4 US regions, the 7 continents, the 5 oceans, the countries of each continent, or every country.
- Modes: Find it (tap the place), Name it (pick from 4), Capitals (pick from 4) and Flags. Rounds are 10 places with instant feedback. After 2 misses the answer lights up and must be tapped. Missed places come back at the end of the round and first in the next round.
- Points: a finished round pays like a Study round and counts toward the same daily limit, plus the fix bonus for a place missed on an earlier day and now right first try.
- The map zooms and moves on its own: pinch or + and − to zoom (up to 12×), drag to move, ⤢ to see the whole map. A drag never counts as an answer, and tap circles for tiny countries stay the same size on screen.
- Explore: tap any place to see its name, capital and continent. "Make study cards" turns a map's capitals into a Study deck.
- 197 countries: all 193 UN members, Vatican City, and the partly recognized Taiwan, Kosovo and Palestine with a neutral note. Disputed areas (Western Sahara, Northern Cyprus, Somaliland, Siachen Glacier) are shown with stripes and a note, and are not quiz answers. Places with no single agreed capital (Israel, Palestine, Equatorial Guinea, Nauru) are left out of the Capitals quiz and explained in Explore.
- Words: paste words with meanings to make a Geography Study deck.
- The sprint timer shows a Geography help button for subjects like geography, maps, countries or capitals.
- Map data (about 0.6 MB) and flags (about 1.3 MB) load only when Geography opens and are saved for offline use. Sources: US Census Bureau and Natural Earth (public domain), flag-icons (MIT). tools/build-geo.js rebuilds them.

## 2026-12-17 (Homework help, part 4: Social studies)
- Homework help has a fifth sub tab, Social studies, with three sections: Write-ups, Timelines & causes and Words.
- Write-ups use the same 4-step writer with social studies templates: Answer a question (RACE), Read a source (who made it, when, why, what it says, can we trust it, what it tells us), Explain causes and effects, Argue with evidence (document question) and Compare. Each has sentence starters and a checklist that asks where the evidence comes from.
- Timelines & causes: Timeline, Cause and effect, or Steps (like how a bill becomes a law). A timeline turns into Study cards that ask what happened on each date.
- Words: paste words with meanings to make a Study deck tagged Social studies; rounds pay like Study.
- Write-ups and maps stay on the device only, apart from Science and English, and are cleared after 14 days without changes.
- The sprint timer shows a Social studies help button for quests whose subject looks like social studies (history, civics, geography, government, economics and similar).
- Parent > Kids & rewards: Social studies and each section can be hidden per kid.
- The finished-writing card now reads "My writing: <template>".

## 2026-12-17 (Homework help, part 3: Science)
- Homework help has a fourth sub tab, Science, with three sections: Write-ups, Process maps and Science words.
- Write-ups use the same 4-step writer as English (talk it out, plan, write one part at a time, check) with science templates: Claim, evidence, reasoning (lab conclusions), RACE (answer a question), Explain how it works, and Compare two things. Each has science sentence starters and a science checklist.
- Process maps: pick Steps, Cycle, Cause and effect or Timeline, type one box at a time, and see the boxes joined by arrows (a cycle loops back to 1). Maps can be read aloud, copied, or turned into Study cards ("what comes after...?").
- Science words: paste words with meanings (word = meaning) to make a Study deck tagged Science, then practice it right away. These decks pay like Study rounds and share the daily cap.
- Write-ups and maps stay on the device only and are cleared after 14 days without changes; they pay no points of their own (the sprint pays).
- The sprint timer shows a Science help button for quests whose subject looks like science (science, lab, biology, chemistry, physics, earth science and similar).
- Parent > Kids & rewards: Science and each of its sections can be hidden per kid.

## 2026-12-17 (Homework help, part 2: English)
- Homework help has a third sub tab, English, with three sections: Spelling & words, Reading and Writing.
- Spelling & words: word lists (one word per line, an optional meaning after =, and re+play+ing to show a word's parts). Practice is look, say, cover, write, check: the kid types the word and the app checks every letter. A wrong spelling shows the letters to fix and must be typed once correctly while looking. Spelling test mode reads the word aloud instead of showing it. Lists use the same spaced review and points as Study rounds and share the daily cap.
- Reading: paste a text (or copy it from a photo with Live Text) and optional questions. It shows one piece at a time (2 sentences, 1 paragraph or 2 paragraphs), can read each piece aloud and light up each word, and asks for a one-line recap before the next piece. The recaps become notes to copy. A "reading practice" switch turns read-aloud off. The text and notes stay on the device only and are cleared after 14 days.
- Writing: pick Opinion (POW and TREE), Story, Report or Essay. Step 1 talk it out, step 2 sort ideas into the plan, step 3 write one part at a time with "I'm stuck" sentence starters, step 4 a checklist and read-aloud. Writing stays on the device only and is cleared after 14 days without changes.
- Reading and Writing don't pay points of their own; the sprint they're used in pays.
- The sprint timer shows an English help button for quests whose subject looks like English (reading, writing, spelling, ELA, vocabulary and similar).
- Parent > Kids & rewards: each English section can be hidden per kid, and the deck form can make a spelling list.

## 2026-12-16 (Homework help, part 1: Study)
- The Math help tab is now Homework help, so the main bar still has five tabs. Inside it are sub tabs: Study (opens first) and Math (the same math guides as before). English, Science and Social studies come in later parts.
- Study is flashcards that test you. Make a deck, add cards one at a time (type, or use the keyboard microphone) or many at once (one per line: question = answer). In a round you answer in your head, flip, then tap "I got it" or "Not yet".
- Missed cards come back later in the same round and again tomorrow. Cards you know come back less often (1, 2, 4, 8, then 16 days), so each round is the cards that are due.
- Points: a finished round of 5 or more cards pays like a sprint chunk, up to 3 paid rounds a day, plus 1 point for each card missed on an earlier day and now answered right. Wrong answers never cost points.
- Parent > Kids & rewards has two new cards: Homework help (which subjects each kid sees, and study points per kid) and Study decks (make a deck for a kid by pasting a list). Kids can't change a parent's deck.
- During a sprint, the timer has a Study cards button when the kid has a deck.
- Decks sync between family devices, encrypted like everything else, and a rename on one device and a study round on another both survive.
- The usage card counts which Homework help subjects get opened.

## 2026-12-16 (Parent tab sub tabs)
- The Parent tab is split into four sub tabs: Today, Kids & rewards, Settings, and Family & data. It opens on Today after the PIN.
- Today holds what needs a parent each day: the earned-versus-lost warning, All kids today, Self-checks to review, Turned in? and Point cost. Its button shows a red count of self-checks and turn-ins waiting.
- Settings is split into short cards (sprints and goal, sprint alarm, PIN and limit, points for each step, point-cost behaviors) with one Save button that stays on screen.
- Family & data holds family sync, backup and the usage and features stats. The usage card now counts which Parent sub tabs get opened.
- Shop's "Parent: add rewards" opens Kids & rewards. Locking the panel sends it back to Today next time.

## 2026-12-15 (more than one kid, part 3)
- Parent tab, "All kids today": one line per kid with today's points against their goal, points to spend, level, streak and what is waiting for a parent. A Show button switches to that kid.
- Self-checks and turn-ins now list every kid, labeled by name, so a parent can approve them without switching. Points always go to the kid who did the work.
- Point cost has a "Take points from" picker. The daily cost limit counts per kid.
- Each kid has their own sprint length, break, daily goal and alarm sound (for example a bright chime for a younger kid and a soft tone for a teen). Settings shows them under "<kid>'s sprints and goal". PIN, point values, point-cost behaviors and the cost limit stay family-wide.
- The weekly earned-versus-lost warning shows for each kid separately.

## 2026-12-15 (more than one kid, part 2)
- Each kid has their own reward shop. The shop shows only the rewards meant for the kid selected at the top, and trades spend only that kid's points.
- Parent > Rewards shows the selected kid's list. Each reward has a "For" picker: one kid only, or all kids. New rewards default to the selected kid; starter rewards go to the selected kid.
- Rewards from before this update are for all kids until a parent changes them.
- A reward changed on one device now wins over an older copy from another device when syncing.

## 2026-12-15 (more than one kid, part 1)
- A family can track more than one kid. Parent > Kids adds, renames and removes kids (removing asks for the PIN, and hides that kid's data rather than erasing it).
- With two or more kids, their names show at the top of the screen. Tap a name to switch. Each device remembers its own kid, so two kids can each use their own iPad.
- Each kid has their own quests, points, level, streak, daily goal progress, progress page and today's log. Trades and point costs come out of the selected kid's points only. Self-checks, turn-ins and point costs in the Parent tab apply to the kid selected at the top.
- Data from before this update belongs to the first kid, so nothing is lost.
- Kids sync between family devices. The list is also stored inside settings, so a device still on the older app version can't drop it while syncing.

## 2026-12-15 (math check)
- Every worked example in Math help was checked by reworking it a different way: the arithmetic in every step, the wording, and whether each story fits its numbers. All final answers and steps were already correct. These were fixed:
- Word problems that didn't fit their numbers: "3 cards, give 14 away" (an answer of −11 cards), cards shared out as decimals ("368 cards shared by 1,000 friends"), sharing with 1 friend, 1 row of chairs, a 30-inch pencil or crayon, an "8-sided number cube", and study-hours predictions with a negative or over-100 test score. Stories now only appear when the numbers make sense.
- Money shows cents: $7.50, not $7.5.
- Answers rounded to the nearest tenth keep the tenths digit (88.0 cm, not 88).
- Clearer steps: "add 3x to both sides" instead of "subtract −3x", "add 3 to all three parts", y = 4 − x instead of y = 4 − (1)x, real minus signs, "61 ÷ 6 ≈ 10.2", the cats-to-all ratio shown before it is simplified, and 40 × 7 worked as 4 tens × 7.
- Grammar: 1 ten, 1 dime, 1 sticker, 1 foot, an 8 m room, an octagon, "1st and 2nd places".
- New tests check that stories never give negative or fractional counts, that money shows cents and that no story says "1 friends".

## 2026-12-15 (hidden family code and PIN)
- The parent PIN in Settings now shows dots instead of the numbers. A Show button next to it reveals it. It hides again when you save settings, leave the Parent tab or lock the parent panel.
- When a device joins a family, the family code box now shows dots instead of the code, so nobody looking at the screen can read it. A Show button reveals it to check for mistakes, and it hides again after joining.

## 2026-12-15 (worked examples)
- Every Math help guide now has at least 3 worked examples, as tabs, each shown one step at a time. They are picked to look different: the usual form, a word problem, the question in words, the blank in a different place, a real-life version, and so on.
- "Show another example" adds a new one, up to 12 per guide.
- 91 guides gained new problem forms: 88 written for a single guide (like a ramp's slope, coin-and-dime systems, or a job offer that doubles) and 3 kinds of form for arithmetic guides (story, in words, missing number).
- "Try one" practice now takes turns through the same forms, and every form's answers are checked by the tests.

## 2026-12-15 (math words)
- Math words in the guides are highlighted. Tap one to see what it means, explained for the student's grade (K–2, 3–5, 6–8 or high school), with a "picture it" comparison and where it is used in real life. Buttons switch to a simpler or older explanation, and it can be read aloud. 146 words are covered.
- Words that mean something else in everyday talk (like product, mean, volume, odd and range) also say how the math meaning differs.
- Every guide now starts with "Where you'll use this" and why it matters.
- Searching a word, or "what does slope mean?", offers its meaning first.
- The level comes from the grade filter in Math help if one is picked, otherwise from the guide's grades.

## 2026-12-15
- New Math help tab: 112 step-by-step guides from counting to Algebra 1. Each guide has how-to steps (some with a choice of method), a worked example shown one step at a time, common mistakes, words to know, and unlimited practice problems that are checked as you type them in. Showing steps never costs points.
- Search Math help by topic in everyday words (misspellings are fine) or by typing the problem itself, like 3/4 + 1/6 or 2x + 5 = 17. You can filter by grade band. Everything works offline.
- Math help grows to 183 guides. New strands cover geometry and measurement (shapes, time, money, area, volume, angles, Pythagoras, transformations, trig ratios) and statistics and probability (mean and median, spread, box plots, samples, probability, scatter plots, two-way tables). There are new Algebra 2 guides (complex numbers, polynomial division, rational and radical equations, logs, inverse functions, series, radians) and an Algebra 2 grade filter.
- Every K–8 and Algebra 1 Common Core standard was checked: 273 of 274 now have a guide (see math/COVERAGE.md).
- Math help search: a math symbol bar (÷ × − ² √ and more) under the search box and each answer box, and an "I'm stuck" button that reaches the right guide in 2 or 3 taps without knowing the topic's name.
- Optional smart search in Math help understands questions in the student's own words, like "how steep is the line". It is a small model that runs on the iPad itself, a one-time 38 MB download, and then works offline. Nothing typed is sent anywhere.
- Search says plainly when a topic, such as area or probability, is not covered yet.
- Link a guide to a quest. It then shows on the quest, and a Math guide button on the sprint timer opens it over the timer without stopping it. Parents can pin guides for the student.
- Usage stats now count Math help use and the most-opened guides.
- Private usage stats in the Parent tab: time in the app, sprints started, finished and stopped early, breaks, busiest sprint times, and how often each feature is used, ranked most to least with a week-by-week chart. Counts only, kept 60 days, stored in the family's own (encrypted) data and never sent anywhere else. Parents can pause or clear them.
- The screen stays on during sprints and breaks, so the iPad doesn't lock mid-sprint (iPadOS 18.4 or later, opened from the home-screen icon).
- Louder end-of-sprint alarm that keeps ringing and flashing until tapped (up to 1 minute), plus an optional heads-up 1 minute before the end.
- Alarm sound to suit the student's age, set in Parent > Settings: bright chime, soft tone, or flash only. A Test button plays it.
- A "Break's over" screen with a button to start the next sprint, instead of a toast that was easy to miss.

## 2026-12-13
- Typed entries in forms (quests, rewards, settings, family code, backup) are kept through screen redraws and syncs until saved.
- Family code and data are saved to a second store on the device and restored at launch; red banner when opened in Safari instead of the installed app or when storage is blocked.
- End-to-end encrypted family sync between devices (Supabase).
- Installable iPad/iPhone web app with offline support and backup codes.
