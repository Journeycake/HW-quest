# Grills and Bills

A restaurant game for HW-quest's Break tab, being built in six parts. **Built so far: Easy, Medium and Hard, with a playable day in the diner, the team and the building, and weeks with goals and saving. It is for test copies only: HW-quest does not link to it, it saves on the device only, and the homework limits are not in it yet.** "Grills and Bills" is a working name.

Open `grills/` through any web server (`npx serve`), or on a test copy at `/grills/`. There a purple strip has a Test menu: try any kind of day, skip to closing, skip to the end of the week, open the Team and Building tabs at once, have someone ask for more pay, start short of money, or jump to Medium with too little for Sunday's bills, rent five weeks late, or every choice open, or to Hard with too little for the bills, an old stove, eight good weeks, or two restaurants.

The first visit opens with a guide of five short cards. "How to play" on the first screen shows it again.

A day has three steps, about 5 minutes in all:

1. **Plan.** How much of three dishes to make, and what each costs. It opens on yesterday's plan, and Gus suggests one change. From day 2 there is a Team tab, and from day 3 a Building tab (below).
2. **Open.** About 3 minutes. Customers come in, order, wait, eat and pay. Three to five events come up. Each shows as a yellow button at the top right while the day goes on, with a bar for the time left (15 to 30 seconds, by how urgent it is). Tapping it stops the clock and offers two or three answers. If the time runs out, it goes the way it would if a manager ignored it (`WAIT` in `events.js`). There are 42: 38 that can come up on any fitting day (four of them only on hot, rainy, game or school days), and 4 with their own cause (someone is sick, or one of three machines breaks). Which ones and when is random, and the last 12 are held back; a long line, food running low and a high price may come back sooner. Tap someone who is waiting to say hi, tap a yellow bubble to carry the plate, tap a dish at the bottom to make it the special.
3. **Close.** A receipt of where the money went, what people said, and one idea for tomorrow. If money runs very low, Gus gives the day back with a better plan.

**Team (day 2).** Who works today, how each person feels and why, one thank-you a day, letting someone go, and hiring: cook, server, prep cook, dishwasher, host, shift leader, up to 6 people on Easy. Three people apply for each job every day. A pay talk has three offers; the other side accepts, meets you part of the way, or walks away. Keeping their day off free, or training, lowers what they need. A hire is stopped, with the reason, if pay would pass $45 of every $100 in sales or the bank can't cover three days of it. Low pay, work on a promised day off and a sixth day in a row make people unhappy; they warn you a day before they leave. After about a week people ask for a raise.

**Building (day 3).** Stove, fridge, dish machine and cleaning, each with a green, amber or red light, and time for one job a morning. A red machine stops during the day: a rushed repair costs about three times as much, or you work without it.

**Weeks.** Every seven days there is a goal, then a review: what each day kept, people fed, stars and food thrown out. A goal that is met gives one prize to keep (sign, bench, flowers, radio, better parts, freezer), each a small help in the rules. Then the kid picks one of three goals for the next week, and Gus points at the one that fits what went worst. Missing a goal costs nothing on Easy. Targets step up a little from last week, but stop at what steady, fair play reaches.

**Stars.** More stars help in every job: cooks, servers and prep cooks work faster, dishwashers clear tables sooner, hosts keep people patient longer, and shift leaders lift the whole team. People earn the second star after 12 days of work and the third after 28 more, then ask for more pay. Training gives one sooner.

**Leftovers.** Most of what is not sold keeps for one day and is used first. What is left of that is thrown out.

**Medium** (`level.js`). 12 tables, 6 dishes, a team of 6 that can grow to 12, and $300 to get someone new started.
- *Three days at a time:* today and the next two days are planned. Changing today is short notice, and people mind it.
- *Hard choices, one more each week:* the food you buy, what you pay, looking after the machines. A shortcut saves money at once, and its price builds up over days. The closing screen names the cause.
- *Repairs:* a guess of how long each machine will last, and a checkup ($60, and the machine wears a third slower until its next repair), a cheap patch ($120) or a proper repair ($300 to $340).
- *Bills:* the money on top is what is left after setting bills aside. On Sunday they are due. If there is too little, something waits: pay (two missed paydays in a row close it), rent (closes at 6 weeks late) or suppliers (cash up front after 1 week). One loan: $3,000, paid back as $3,300 over ten weeks.
- *Closing:* it goes back to the last Monday when every bill was paid, or starts anew. There is no second try at a day.

**Hard** (`level.js`, `places.js`). 20 tables, all ten dishes, a team of 14 that can grow to 20, a whole week of schedules at once, and $400 to get someone new started. Careful play keeps about $5 of every $100.
- *The bank:* the money on top is the bank account, and part of it is owed. Pay and food are due every Sunday. Power and supplies, payroll tax and rent each come once in four weeks. The Choices tab lists them.
- *Deadlines:* two missed paydays in a row, rent 4 weeks late, power bills 3 weeks late or tax 6 weeks late close it. Late tax grows by 5% a week. There is no loan.
- *Suppliers:* a discount warehouse (15% cheaper, worse, part of an order missing on about 1 day in 5), a big food company, or local farms (7% more, better, missing on about 1 day in 8). What does not come is not paid for. In about half the weeks one food costs 20% to 60% more.
- *Insurance:* none, basic ($25 a day, $1,000 of each accident is yours) or full ($45 a day, $250). Without it an accident costs $20,000. About once in ten weeks somebody falls however careful you are. Each claim makes insurance cost more.
- *Aging machines:* they wear out faster as they get older and repairs bring back less, so a new one is the better deal at some point ($3,200 to $4,200).
- *Inspections* come twice as often and are stricter about dirt.
- *A second restaurant* opens after eight good weeks (every bill paid and money kept) and $20,000 that is not owed. You run one of the two each day, and the shift leader runs the other. On that person's day off nobody is in charge, and it shows. Both share the bank account, the choices and the bills.

What Hard's numbers are based on:

| What | In the game | Real life |
|---|---|---|
| Insurance | $25 or $45 a day | [Insureon](https://www.insureon.com/food-beverage-business-insurance/restaurants/cost): about $337 a month for a business owner's policy with a $1,000 deductible, plus $118 for workers' compensation, so about $15 a day |
| An accident without insurance | $20,000 | [Insureon](https://www.insureon.com/small-business-insurance/general-liability/slip-and-fall-insurance): the average slip and fall claim |
| Late payroll tax | 5% more each week | [IRS](https://www.irs.gov/payments/failure-to-deposit-penalty): 2%, 5% or 10% by how late it is, up to 15% |
| New machines | $3,200 to $4,200 | [KaTom](https://www.katom.com/learning-center/restaurant-equipment-cost-comparison-supplier-prices-explained.html): ranges from $2,000, refrigerators from $2,500, dishwashers from $3,000. [7shifts](https://7shifts.com/blog/restaurant-kitchen-cost): a six-burner range can cost $1,500 |
| Opening a second place | $20,000 | far more. This is a game choice, and the screen says a real one costs much more |

How often orders are short, prices jump and people fall, how fast machines age, and when unpaid power or tax closes a place are game choices without a source.

Payroll tax is 8% of pay: the employer's share of Social Security (6.2%) and Medicare (1.45%) is 7.65% ([IRS](https://www.irs.gov/taxtopics/tc751), [Paychex](https://www.paychex.com/articles/payroll-taxes/how-to-calculate-fica-rate)), rounded up. Real places also pay unemployment tax.

**Saving.** The game is kept in `localStorage` under `grills1`, one per kid and level on this device, not synced. It is saved on the plan, after closing and at the review. A day that is closed halfway starts again from its morning. A damaged save is ignored. Starting a new diner replaces the old one, after a question.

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
| Big salad (Hard) | $11 | [Parkside](https://parksidediner.com/wp-content/uploads/2026/03/Parkside-Diner-2026.pdf) about $10 to $15, [Perkins](https://www.thirstybear.com/perkins-menu-with-prices/) $10.99 to $13.99 | 3 | estimate |
| Apple pie (slice) | $5.50 | Perkins $5.19, Village Inn $5.49, The Diner DC $6.75 | 1 | estimate, baked ahead |

Menus: [Parkside](https://parksidediner.com/wp-content/uploads/2026/03/Parkside-Diner-2026.pdf), [Swan Street](https://www.toasttab.com/swan-street-diner), [The Diner DC](https://toast.app/r/the-diner-washington-dc/order), Perkins and Village Inn as listed by [menuxp](https://www.menuxp.com/perkins-restaurant-menu) and [menupricess](https://menupricess.us/village-inn-menu/).

Food costs are estimates: 20% to 31% of the price, before waste. The usual total for a restaurant is [about 32%](https://pos.toasttab.com/blog/on-the-line/restaurant-food-cost-percentage). On the wall clock a dish takes longer than its real minutes, because nine hours pass in about three minutes, but slow dishes stay slower than quick ones. The bills (rent, power, insurance, card fees, supplies) are made-up numbers, lower than real ones.

**Not realistic on purpose:** repairs. A real service call averages about [$600 to $750](https://www.86repairs.com/hubfs/86Repairs_TheStateOfRepairs2025-Report-PreventativeMaintenance.pdf); here a planned one is $60 to $80 on Easy, $300 to $340 on Medium and $600 to $700 on Hard, and one in a hurry about three times that on every level (the three times is a game choice), because machines wear out in weeks instead of years.

Tips belong to the staff and never to the owner, and taking breakage out of pay is often illegal ([US Department of Labor](https://www.dol.gov/agencies/whd/fact-sheets/15-tipped-employees-flsa)), so the events say so.

Serious events follow real life and scale by level (`LEVELS` in `day.js`):

| Event | Easy | Medium | What it is based on |
|---|---|---|---|
| Power cut | the kitchen stops | the same, and cooking anyway goes worse | [Vermont](https://vem.vermont.gov/sites/demhs/files/documents/electrical-outage-guidance-for-food-establishments-english.pdf): stop cooking when the fans don't work; [King County](https://cd.kingcounty.gov/en/dept/dph/health-safety/food-safety/inspection-rating-system/closure-decision): no electricity means closing |
| Allergy, guessed or ignored | a scare, and a lost customer | sometimes a reaction and a 911 call | [CDC](https://cdc.gov/restaurant-food-safety/php/practices/food-allergy-reactions.html): about 1 in 3 people with food allergies report a reaction in a restaurant |
| Failed inspection | $75 for a second visit | $150, a warm fridge closes for the day, and so does a very dirty kitchen unless you walk around with the inspector and clean up | [Fort Bend County](https://www.fortbendcountytx.gov/government/departments/health-and-human-services/environmental-health/permitting/permit-fees) $150; [Madison](https://publichealthmdc.com/documents/reinspection_faqs.pdf) $37.50 to $1,125 by sales; [Virginia](https://www.vdh.virginia.gov/blue-ridge/what-to-expect-from-a-food-inspection/): closing at once for bad refrigeration or pests |
| A fall | $150 | $500 as the owner's part | [Insureon](https://www.insureon.com/small-business-insurance/general-liability/slip-and-fall-insurance): the average claim is $20,000. The owner's part is an estimate |

How often these go wrong is a game choice, not a real rate. No answer to an event is ever a surprise: the risky ones say so.

New people earn 10% less and very experienced ones 14% more: that spread is a game choice. So are the repair prices.

Files:

- `day.js`: all the rules, with no page access, so it is tested in Node. The numbers to tune are at the top: costs, prices, kinds of day, cooking times. The same seed and choices always give the same day. Food and rent are set so that a well-run diner keeps about $15 to $21 of every $100 on Easy and about $8 on Medium and $5 on Hard. The first two are kinder than real life. `LEVELS` holds what differs between them.
- `events.js`: 27 of the events. The other 15 are in `day.js`. To add one, copy an entry: when it fits, how likely it is, and its answers.
- Gus's ideas: `tip` in `day.js`, `advice` and `checkup` in `crew.js` (Easy) and `level.js` (Medium, Hard). `node tests/grills-gus-bot.js <level> <games> <weeks>` measures what each kind is worth.
- What ideas are worth (share of sales, simulated, Easy / Medium / Hard): food 8 / 6 / 4, a fair raise 2 / 1.5 / 3, cleaning 2 / 2 / 3, repairs 2.5 / 2.5 / 2 (5 on Medium and Hard with checkups skipped too), checkup - / 0.5 / 0.5. Day-off plans are worth 10 to 20 if everyone was planned for every day, and about 1 or less next to the plan the game fills in.
- `crew.js`: the rules for staff, pay talks and the building, and Gus's tips about them. Also without page access.
- `level.js`: what Medium and Hard add. Also without page access.
- `places.js`: Hard's second restaurant, and how a shift leader runs a day there. Also without page access.
- `week.js`: goals, prizes, and packing and checking a saved game. Also without page access.
- `art.js`: every picture, drawn in code, and the three screen layouts (`LAYOUT`). Each shape is a plain color with a see-through gradient from `DEFS` over it, which gives the shading. A customer's look comes from one number.
- `view.js`: moves people and plates to match the rules. It never changes the day. The room is a picture of its own (`#back`), drawn once, so only what moves is redrawn.
- `main.js`: the screens, saving, taps, and the test menu. `sound.js`: small sounds made in code.

When a file here changes, raise its `?v=` where it is loaded.

Later parts: homework limits and read-aloud (Easy goes live); the credit shop. The food truck and the pizza place come after the diner.

Tests: `node tests/grills-sim-test.js` (also runs 1,440 days with computer players), `node tests/grills-crew-test.js` (seven ways to run the place, 14 times three weeks each), `node tests/grills-week-test.js` (eight weeks each, to see that goals are fair), `node tests/grills-medium-test.js` (nine ways to run Medium for eight weeks, to see that shortcuts pay first and cost later), `node tests/grills-hard-test.js` (13 ways to run Hard for twelve weeks), `node tests/grills-ui-test.js`.

## The 3D diner (a sample, test copies only)
Open the game with `?look=3d`, or pick "Switch between 3D and drawn" in the purple Test menu. The rules, money and saves are the same: `3d/view3.js` shows the same day as `view.js`. If 3D can't start, the drawn view stays.
- `3d/people.js`: loads the bodies, dresses each person from the same look number as the drawn pictures, and works out every movement (walking, reading the menu, eating, cooking, chopping, carrying, wiping, waiting).
- `3d/room.js`: the room, its materials and the light. `plan()` places the tables for 8, 12 or 20 and for the shape of the screen.
- `3d/food.js`: every dish, built from simple shapes.
- `3d/people.bin` and the `.webp` pictures are made by `tools/build-3d-people.py`. Every part is stored twice, the second time with about half the triangles for a room with many people.
- When a device can't keep up, the picture gets a little less sharp by itself.
- Test: `node tests/grills-3d-test.js`.

Where the bodies, clothes, hair and skins come from: the MakeHuman project. Its makers released all core assets as CC0 in 2020, for any use, with no credit needed: [license](https://static.makehumancommunity.org/about/license.html), [what changed in 2020](https://static.makehumancommunity.org/oldsite/faq/what_changed_regarding_the_license_in_2020.html), and [the list of assets](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html) (every item used here is on it). The files were read from an older npm package, `makehuman-data` 0.0.2, whose labels still show the license from before 2020. Its other items, which have other licenses, are not used. The movements, room and food are our own. three.js is MIT (`game/lib/THREE-LICENSE.txt`).
