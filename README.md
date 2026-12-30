# HW-quest
Homework task gamification

A points-and-rewards homework tracker for students with ADHD. Assignments from the
planner become quests split into short timed work sprints. Each step pays points right
away, points build levels and streaks, and a parent approves trades in a reward shop.

## Install on an iPad
1. Open the GitHub Pages address for this repo in Safari.
2. Tap Share, then Add to Home Screen, then Add.
3. Always open it from the new icon. After the first launch it works offline.

## App tour
A new device offers a tour for a student or a parent, each in 3 short parts. The parent tour starts with how the child uses the app and why each step helps. Tap **Show me around** at the top to run any part again. You tap the real buttons, but quests, points and settings don't change. Tests: `node tests/tour-test.js`.

## More than one kid
Parent > Kids adds a kid. With two or more, tap a name at the top of the screen to switch. Each kid has their own quests, points, level and streak, and each device remembers which kid uses it. Each kid has their own reward shop: in Parent > Rewards, pick whether a reward is for one kid or all kids. Data from before kids were added belongs to the first kid. Each kid also has their own sprint length, break, daily goal and alarm sound. The Parent tab shows all kids at a glance, and self-checks and turn-ins for every kid. Tests: `node tests/kids-test.js`, `node tests/kids-rewards-test.js` and `node tests/kids-parent-test.js`.

## How points are earned (defaults, editable in the Parent tab)
| Step | Points |
| --- | --- |
| Write down an assignment | 2 |
| Teacher initialed it | +1 |
| Finish a work sprint | 3 |
| Finish the assignment | +3 |
| Packed in bag | 2 |
| Parent agrees with focus self-rating | +1 |
| Parent confirms it was turned in | 3 |
| 5-day goal streak | +10 |

Starting parent PIN: 1234. Change it in Parent > Settings.

### Parent lock-down
- The Parent panel locks itself after 2 idle minutes (1–15 in Parent > Settings), when the app is closed or hidden, and when you go to Quests, Shop or Progress. Homework help keeps it open (parent tools live there) and shows a Lock bar.
- 5 wrong PINs start a wait on that device: 1 minute, then 2, 4, 8 and at most 15. It never locks for good.
- Parent > Today asks you to replace PIN 1234. Every new PIN comes with a one-time recovery code (12 characters, shown once; only a salted hash is kept). It works without internet.
- Forgot the PIN? Change it on another unlocked family device (it syncs), use the recovery code, or as a last resort start a 24-hour reset of the parent settings (PIN back to 1234, point values, costs and limit back to defaults; kids' points, quests and rewards stay). Every family device shows a notice during the 24 hours and any parent can cancel it.
- Clock check: if the device's clock is set back, a day is dated in the future, or the clock is 10+ minutes off the sync server, that day is flagged in Parent > Today and earns no streak (it doesn't break one either) until a parent taps Count it.
- Tests: `node tests/lockdown-test.js`.
## School report card

Off by default, per kid. In Parent > Kids & rewards > School check-in, turn on a daily report card with up to 3 school goals and points for each. After school, mark each goal Yes or Not today in Parent > Today (today or up to 6 days back), with an optional note from school. Yes pays the goal's points; Not today pays 0 and never takes points away; an unmarked day counts as neither. The kid sees the week's marks in Progress. Teacher marking comes in a later part. Tests: `node tests/report-card-test.js`.

## Math help

The Math help tab has 183 offline guides, from counting to Algebra 2, covering 273 of the 274 K–8 and Algebra 1 Common Core standards. Search by topic, or type the problem itself. Each guide has steps, a worked example, common mistakes and practice problems that are checked as you answer. You can link a guide to a quest, and it then opens from the sprint timer. Coverage and gaps are listed in [math/COVERAGE.md](math/COVERAGE.md). The symbol bar and the "I'm stuck" picker help students who can't type or name the problem. Optional smart search (turned on in Math help) runs a small sentence model on the device itself. It is a one-time download of about 38 MB from this site. Its third-party licenses are in [math/ai/LICENSES.md](math/ai/LICENSES.md). After changing guides, rebuild `math/embeddings.json` with `tools/build-embeddings.js` and the coverage report with `node tools/standards-audit.js --md`.

Tests: `node tests/math-test.js` checks the content and engine, and `node tests/math-ui-test.js` runs the tab in a browser on an iPad screen size.

## Sprint alarm
- While a sprint or break is running, the app keeps the iPad screen on (needs iPadOS 18.4 or later and the home-screen app). On older iPads, set Settings > Display & Brightness > Auto-Lock to Never during homework.
- When time is up, the timer screen flashes and the alarm repeats every 4 seconds for up to a minute, until someone taps.
- Parent > Settings > Sprint alarm picks the sound: a bright chime for younger kids, a soft tone for older kids and teens, or flash only. A heads-up 1 minute before the end can be turned off there.
- Limit: if someone presses the lock button, the app can't make a sound while it is locked. The flashing alarm screen shows as soon as the app is opened again. If the iPad is muted, only the flash shows.

## Skills check (executive function check)

Parent > Skills check runs a short home check of the everyday skills behind homework (remembering, getting started, staying on task, planning, keeping track of things and time, sticking with it, handling big feelings, checking work) for the kid selected at the top. Pick the kid's grade band; the check asks 11 quick questions, then 2 more plus "how much does it get in the way" only for areas answered Often, Very often or Can't tell, so it takes 11 to 44 questions. It can be paused and continued. Results show each area as Going OK, Watch, Needs support or Needs a lot of support, the top areas to start with, and a note suggesting a professional when answers are very high or the parent says mood, sleep, friendships or safety are affected. A recheck also asks the follow-ups for every area followed up last time. Checks are kept per kid in the family's data (encrypted when synced), included in backups, and can be deleted.

Kid's own check: in Skills check a parent taps **Ask** and picks the grade band; the kid then sees "How is homework going for you?" on Tonight's quests. Grades K–2 get questions read aloud with faces to tap, grades 3–5 get read-aloud on by default, and grades 6–12 get the teen form. Kids pick up to 3 areas they want help with (one for K–2), and those areas always get suggestions. The parent's results show what the kid said beside each area; a 6–12 kid who rates an area 2+ levels higher raises it by one level. Test: `node tests/kid-check-test.js`.

Rechecks: 3 months after a kid's last skills check (or 4 or 6, or off, set in Skills check), Parent > Today shows "Skills recheck due". "Start the recheck" asks the same questions and can ask the kid again, and results show each area as better, about the same or harder since the last check. Test: `node tests/recheck-test.js`.

It is a home screener that points to supports, not a diagnosis; its levels are not normed, and its questions are original (none copied from published scales). Research, question bank and scoring rules are in [docs/executive-function/](docs/executive-function/README.md). The app's questions in `ef/bank.js` are built from those docs with `node tools/build-ef-bank.js`. Results also list "What may help" for each area that needs it, with a Turn on button for its matching support tool. The tools are per kid, off by default, and never add or take points: **Tiny first step** (before a quest's first sprint the kid picks a first step, shown on the timer), **Phone away** (a one-tap "phone and games out of reach" before each sprint), **Still on it?** (a soft check halfway through sprints of 6+ minutes) **Guess vs actual time** (guess the minutes when adding a quest, compared when it is done), **Calm-down button** (on the timer: pauses the sprint and offers calm choices), **Check-my-work list** (before a quest's last chunk counts as done), **Step lists** (pick a worksheet, reading, writing, project or test list, or write your own; tick steps on the quest card or the timer) and **Weekly bag clean-out** (a once-a-week quest with its own steps). The same switches are in the Support tools card. Kid and teacher versions and more tools come in later parts. Tests: `node tests/ef-check-test.js`, `node tests/tools-test.js`, `node tests/tools-b-test.js`.

## Privacy and family sync
By default all data stays on the device it was entered on.

Optional family sync (Parent tab > Family sync) shares data between a family's devices:
- Data is encrypted on the device (AES-GCM, 256-bit) before upload. The server stores only ciphertext.
- The family code holds the encryption key. It never leaves the family's devices except in the backup code.
- Anyone with the family code can read and change that family's data, so keep it private.
- Parents can download all family data or delete it from the server at any time.

### Usage stats
Parent > How the app is used and Features used show how the app gets used: days and minutes in the app, times opened, sprints started, finished and stopped early, breaks, busiest sprint times, and how often each feature is used, ranked and week by week.
- Counts only. No assignment text, subjects, names, focus ratings or health information are recorded.
- They live in the family's own data: on each device, and inside the encrypted blob when family sync is on. Nothing is sent to the app maker or to any analytics service, and no new data goes to the server.
- Each device keeps its own counters, so syncing adds devices together without double counting.
- Kept for 60 days. A parent can pause them or clear them on every family device (PIN required).
- They are included in "Download all family data" and in backup codes.

### One-time server setup (Supabase)
1. In the Supabase project, open SQL Editor > New query.
2. Paste the contents of `supabase/setup.sql` and click Run.

Run it again when the file changes. It can be run any number of times and keeps every family's data.
Its limits for new families are listed at the top of `hwq_put`.

The app uses the project URL and publishable key in `index.html`. Both are meant to be public.
Never put the secret (`sb_secret_...`) or service_role key in this repo.

### Test copies at their own web address (Cloudflare Pages)
Each branch gets its own address, so a test copy can't read the live app's data on the same device. Project settings:
production branch `main`, framework preset None, build command `bash tools/build-test-copy.sh`, output folder `test-copy`.
A branch's copy is at `https://<branch>.hwquest-test.pages.dev/`, with the branch name in lower case and every other character than a letter or digit turned into a hyphen. The Cloudflare check on the pull request links to it.
The test copies still use the same Supabase project as the live app.

### Before other families use it
- Move the Supabase project to a paid plan (free projects pause after a week of low activity).
- Add a privacy policy, a data retention and deletion policy, and parental notice and consent.
- Have a lawyer confirm what the children's privacy rule (COPPA) requires.

## License
GPL-3.0. See LICENSE.
