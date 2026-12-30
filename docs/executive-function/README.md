# Executive function check (planned feature)

Status: **pieces 1 to 4 of 5, plus the recheck half of piece 5.** Rechecks are built (reminder every 3 months by default, change since the last check; see [scoring.md](scoring.md) section 6). The teacher form waits for the teacher link. Piece 3, the kid self-check, is built: a parent asks from Skills check, the kid answers the K2, K5 or 6–12 form on the Quests screen, and the answers show beside the parent's results using the rules in [scoring.md](scoring.md) sections 3 and 4. Piece 4 (parts 4a and 4b) adds 8 matching support tools (see [supports.md](supports.md)). Piece 1 is these research files and the question bank. Piece 2, the adaptive parent check per kid, is in the app under Parent > Skills check and uses the parent questions from [question-bank.md](question-bank.md) (built into `ef/bank.js` by `tools/build-ef-bank.js`).

HW-quest will offer each kid a starting check of executive function (EF) skills: which skills get in the way of homework, how much, and which tools in the app can help. These files are the research base and the question bank the later pieces will be built from.

## What this is and is not

- It is a **screener for home use** that points to supports. It is **not a diagnosis** and cannot say whether a child has ADHD or any other condition. Many things that are not ADHD (poor sleep, stress, anxiety, low mood, a learning disability, hearing or vision problems, a hard week) also make EF skills look weak.
- The questions are **original**, written for HW-quest. They cover the same skill areas that published scales cover, but they do not copy the wording, items, scoring or norms of the BRIEF-2, BDEFS, the Dawson & Guare questionnaires, or any other published measure. Those are copyrighted.
- The severity levels are **not normed**. Nobody has tested these questions on a large group of children, so the cut points are reasoned judgment, not statistics. The most trustworthy use is comparing a kid with themselves over time (piece 5 rechecks), not comparing a kid with other kids.
- Results are for the family. Under the app's privacy design they stay on the family's devices, encrypted when family sync is on (see the main README). Nothing here is sent to the app maker.

## Files

| File | What it holds |
| --- | --- |
| [research.md](research.md) | What current research says about EF and ADHD, with sources and how strong each finding is |
| [skill-areas.md](skill-areas.md) | The 11 skill areas HW-quest uses, how they map to the main frameworks, and how strongly each is tied to ADHD |
| [age-signs.md](age-signs.md) | How each skill area shows up at home and school in K–2, 3–5, 6–8, 9–12 and college/adult |
| [question-bank.md](question-bank.md) | Original question sets: parent, teacher and kid/self forms for each age band |
| [scoring.md](scoring.md) | Answer scale, scoring per area, severity levels, combining parent, teacher and kid answers, and when to suggest a professional |
| [supports.md](supports.md) | Supports research backs for each area, how strong the evidence is, and which ones HW-quest already has |
| [SOURCES.md](SOURCES.md) | Every source cited, with links and what was checked |

## The five pieces

1. **Research and question bank** (this folder). No app changes.
2. **Parent check per kid** in the Parent tab, asked adaptively (11 quick questions, then follow-ups only where needed), results kept encrypted per kid, with a profile of top struggle areas and their levels.
3. **Kid self-check** with age-based questions and read-aloud for young kids, shown side by side with the parent's answers. *(Built.)*
4. **Matching supports**: each area with a need turns on or suggests the tools in [supports.md](supports.md).
5. **Teacher version and rechecks**: a teacher form tied to the planned teacher code, and a recheck every few months to show change.

Pieces 3 to 5 wait for Dave's go.

## Evidence grades used in these files

- **A**: several randomized trials or a meta-analysis agree, including outcomes rated by people who did not know who got the help.
- **B**: some randomized trials or meta-analyses, but with caveats (mostly parent-rated, small, or mixed results).
- **C**: small studies, lab-only results, expert practice or theory. Reasonable to try, not proven.
- **X**: tested and mostly did not work for the outcome that matters (for example, school work).

## How the facts were checked

Each key number in [research.md](research.md) was read from the paper itself, its publisher or PubMed Central page, or a university repository copy, and where practical against a second source that reports it (a later review that cites it, or an evidence-summary site). Places where only one source was reachable say so in [SOURCES.md](SOURCES.md). Checked December 20, 2026.
