# Grills and Bills

A restaurant game for HW-quest's Break tab, being built in six parts. **Built so far, all on Easy: a playable day in the diner, the team and the building, and weeks with goals and saving. It is for test copies only: HW-quest does not link to it, it saves on the device only, and the homework limits are not in it yet.** "Grills and Bills" is a working name.

Open `grills/` through any web server (`npx serve`), or on a test copy at `/grills/`. There a purple strip has a Test menu: try any kind of day, skip to closing, skip to the end of the week, open the Team and Building tabs at once, have someone ask for more pay, or start short of money.

The first visit opens with a guide of five short cards. "How to play" on the first screen shows it again.

A day has three steps, about 5 minutes in all:

1. **Plan.** How much of three dishes to make, and what each costs. It opens on yesterday's plan, and Gus suggests one change. From day 2 there is a Team tab, and from day 3 a Building tab (below).
2. **Open.** About 3 minutes. Customers come in, order, wait, eat and pay. Three to five events come up. Each shows as a yellow button at the top right while the day goes on, with a bar for the time left (15 to 30 seconds, by how urgent it is). Tapping it stops the clock and offers two or three answers. If the time runs out, it goes the way it would if a manager ignored it (`WAIT` in `events.js`). There are 42: 38 that can come up on any fitting day (four of them only on hot, rainy, game or school days), and 4 with their own cause (someone is sick, or one of three machines breaks). Which ones and when is random, and the last 12 are held back; a long line, food running low and a high price may come back sooner. Tap someone who is waiting to say hi, tap a yellow bubble to carry the plate, tap a dish at the bottom to make it the special.
3. **Close.** A receipt of where the money went, what people said, and one idea for tomorrow. If money runs very low, Gus gives the day back with a better plan.

**Team (day 2).** Who works today, how each person feels and why, one thank-you a day, letting someone go, and hiring: cook, server, prep cook, dishwasher, host, shift leader, up to 6 people on Easy. Three people apply for each job every day. A pay talk has three offers; the other side accepts, meets you part of the way, or walks away. Keeping their day off free, or training, lowers what they need. A hire is stopped, with the reason, if pay would pass $45 of every $100 in sales or the bank can't cover three days of it. Low pay, work on a promised day off and a sixth day in a row make people unhappy; they warn you a day before they leave. After about a week people ask for a raise.

**Building (day 3).** Stove, fridge, dish machine and cleaning, each with a green, amber or red light, and time for one job a morning. A red machine stops during the day: a rushed repair costs about three times as much, or you work without it.

**Weeks.** Every seven days there is a goal, then a review: what each day kept, people fed, stars and food thrown out. A goal that is met gives one prize to keep (sign, bench, flowers, radio, better parts, freezer), each a small help in the rules. Then the kid picks one of three goals for the next week, and Gus points at the one that fits what went worst. Missing a goal costs nothing on Easy. Targets step up a little from last week, but stop at what steady, fair play reaches.

**Saving.** The game is kept in `localStorage` under `grills1`, one per kid on this device, not synced. It is saved on the plan, after closing and at the review. A day that is closed halfway starts again from its morning. A damaged save is ignored. Starting a new diner replaces the old one, after a question.

Each person drawn stands for a table of four, so real hourly pay fits the sales.

| Job | In the game, an hour | Sources |
|---|---|---|
| Cook | $18 | [BLS](https://www.bls.gov/OOH/food-preparation-and-serving/cooks.htm) $17.98, May 2025; [7shifts](https://www.7shifts.com/blog/dishwasher-salary/) $16 to $25 |
| Server | $16 | [BLS](https://www.bls.gov/ooh/food-preparation-and-serving/waiters-and-waitresses.htm) $16.94 with tips; 7shifts $15 |
| Prep cook | $17 | [BLS](https://www.bls.gov/ooh/food-preparation-and-serving/food-preparation-workers.htm) $16.98; 7shifts $14 to $22 |
| Dishwasher | $16.50 | [O*NET](https://www.onetonline.org/link/localwages/35-9021.00) $16.73; 7shifts $14 to $16 |
| Host | $15 | [O*NET](https://www.onetonline.org/link/localwages/35-9031.00) $15.00; [7shifts](https://www.7shifts.com/blog/host-salary/) $14.06 |
| Shift leader | $20 | [O*NET](https://www.onetonline.org/link/localwages/35-1012.00) $21.19 for first-line supervisors; [ZipRecruiter](https://www.ziprecruiter.com/Jobs/Restaurant-Shift-Leader) $15.17, December 2026. **These disagree**, so $20 is a judgment call |

Dishes. Price is close to what US diners charged in 2026, and minutes are from order to plate:

| Dish | Price | Seen on menus | Minutes | Sources for the time |
|---|---|---|---|---|
| Burger | $13 | [Toast](https://pos.toasttab.com/blog/data/menu-price-monitor) US median $14.85, Swan Street Diner $12, Perkins $14.39 | 8 | [Taste of Home](https://www.tasteofhome.com/article/pan-fried-burgers/) 8 to 10, [Made In](https://www.madeincookware.com/blogs/how-to-cook-burgers-on-a-griddle) 3 for thin ones |
| Loaded fries | $9.50 | Parkside Diner $10.99, The Diner DC $8 | 5 | [Lamb Weston](https://www.lambweston.com/en/products/L0084.html) 2.5 in the fryer; toppings are an estimate |
| Milkshake | $7.50 | Parkside $7.99, Swan Street $8, Village Inn $5.29 | 3 | estimate |
| Pancakes | $10 | Parkside $9.49, Swan Street $10, Perkins $9.99 | 5 | [Laura Fuentes](https://www.laurafuentes.com/how-long-cook-pancakes) 3 to 4 on the griddle |
| Eggs and toast | $8 | Perkins $7.68 for both, The Diner DC $10.25 with a side | 4 | [Traeger](https://www.traeger.com/learn/how-to-eggs-on-griddle) 2 to 3 for the eggs |
| Fruit cup | $5 | The Diner DC $5, Perkins $4.59 | 1 | estimate, cut ahead of time |
| Grilled cheese | $10 | Swan Street $10, Village Inn $11.99, Parkside $5.99 | 7 | [Jessica Gavin](https://www.jessicagavin.com/how-to-make-grilled-cheese/) 6 to 10, [Natasha's Kitchen](https://natashaskitchen.com/grilled-cheese-sandwich/) 5 to 7 |
| Tomato soup (bowl) | $6 | Swan Street $6, Parkside $5.29 | 2 | estimate, kept hot |
| Apple pie (slice) | $5.50 | Perkins $5.19, Village Inn $5.49, The Diner DC $6.75 | 1 | estimate, baked ahead |

Menus: [Parkside](https://parksidediner.com/wp-content/uploads/2026/03/Parkside-Diner-2026.pdf), [Swan Street](https://www.toasttab.com/swan-street-diner), [The Diner DC](https://toast.app/r/the-diner-washington-dc/order), Perkins and Village Inn as listed by [menuxp](https://www.menuxp.com/perkins-restaurant-menu) and [menupricess](https://menupricess.us/village-inn-menu/).

Food costs are estimates: 20% to 31% of the price, before waste. The usual total for a restaurant is [about 32%](https://pos.toasttab.com/blog/on-the-line/restaurant-food-cost-percentage). On the wall clock a dish takes longer than its real minutes, because nine hours pass in about three minutes, but slow dishes stay slower than quick ones. Rent, power, insurance and card fees are one made-up number.

**Not realistic on purpose:** repairs. A real service call averages about [$600 to $750](https://www.86repairs.com/hubfs/86Repairs_TheStateOfRepairs2025-Report-PreventativeMaintenance.pdf); here it is $60 to $260, because machines wear out in weeks instead of years.

Tips belong to the staff and never to the owner, and taking breakage out of pay is often illegal ([US Department of Labor](https://www.dol.gov/agencies/whd/fact-sheets/15-tipped-employees-flsa)), so the events say so.

New people earn 10% less and very experienced ones 14% more: that spread is a game choice. So are the repair prices.

Files:

- `day.js`: all the rules, with no page access, so it is tested in Node. The numbers to tune are at the top: costs, prices, kinds of day, cooking times. The same seed and choices always give the same day. Food and rent are set so that a well-run diner keeps about $15 to $25 of every $100, which is kinder than real life (Easy).
- `events.js`: 27 of the events. The other 15 are in `day.js`. To add one, copy an entry: when it fits, how likely it is, and its answers.
- `crew.js`: the rules for staff, pay talks and the building, and Gus's tips about them. Also without page access.
- `week.js`: goals, prizes, and packing and checking a saved game. Also without page access.
- `art.js`: every picture, drawn in code, and the three screen layouts (`LAYOUT`). Each shape is a plain color with a see-through gradient from `DEFS` over it, which gives the shading. A customer's look comes from one number.
- `view.js`: moves people and plates to match the rules. It never changes the day. The room is a picture of its own (`#back`), drawn once, so only what moves is redrawn.
- `main.js`: the screens, saving, taps, and the test menu. `sound.js`: small sounds made in code.

When a file here changes, raise its `?v=` where it is loaded.

Later parts: homework limits and read-aloud (Easy goes live); Medium; Hard; the credit shop. The food truck and the pizza place come after the diner.

Tests: `node tests/grills-sim-test.js` (also runs 1,440 days with computer players), `node tests/grills-crew-test.js` (seven ways to run the place, 14 times three weeks each), `node tests/grills-week-test.js` (eight weeks each, to see that goals are fair), `node tests/grills-ui-test.js`.
