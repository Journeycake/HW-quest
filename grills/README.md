# Grills and Bills

A restaurant game for HW-quest's Break tab, being built in six parts. **Part 1 (this one) is one playable day in the diner. It is for test copies only: HW-quest does not link to it, it saves nothing, and the homework limits are not in it yet.** "Grills and Bills" is a working name.

Open `grills/` through any web server (`npx serve`), or on a test copy at `/grills/`. There a purple strip has a Test menu: try any kind of day, skip to closing, or start short of money.

A day has three steps, about 5 minutes in all:

1. **Plan.** How much of three dishes to make, and what each costs. It opens on yesterday's plan, and Gus suggests one change.
2. **Open.** About 3 minutes. Customers come in, order, wait, eat and pay. Three or four problems stop the clock and offer two or three answers. Tap someone who is waiting to say hi, tap a yellow bubble to carry the plate, tap a dish at the bottom to make it the special.
3. **Close.** A receipt of where the money went, what people said, and one idea for tomorrow. If money runs very low, Gus gives the day back with a better plan.

Files:

- `day.js`: all the rules, with no page access, so it is tested in Node. The numbers to tune are at the top: costs, prices, kinds of day, cooking times. The same seed and choices always give the same day. Money is game money: food, staff and rent are set so that a well-run day keeps about $20 of every $100, which is kinder than real life (Easy).
- `art.js`: every picture, drawn in code, and the three screen layouts (`LAYOUT`). Each shape is a plain color with a see-through gradient from `DEFS` over it, which gives the shading. A customer's look comes from one number.
- `view.js`: moves people and plates to match the rules. It never changes the day. The room is a picture of its own (`#back`), drawn once, so only what moves is redrawn.
- `main.js`: the four screens, taps, and the test menu. `sound.js`: small sounds made in code.

When a file here changes, raise its `?v=` where it is loaded.

Later parts: staff, schedules, cleaning and repairs; then weeks, saving, homework limits and read-aloud (Easy goes live); Medium; Hard; the credit shop. The food truck and the pizza place come after the diner.

Tests: `node tests/grills-sim-test.js` (also runs 2,160 days with computer players), `node tests/grills-ui-test.js`.
