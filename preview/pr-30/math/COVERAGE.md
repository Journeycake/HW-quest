# Math help: what the guides cover

*This file is made by `node tools/standards-audit.js --md`. Do not edit it by hand.*

Math help has **183 guides**, from counting (K) to Algebra 2.

| Strand | Guides |
|---|---|
| Whole numbers and operations | 42 |
| Fractions, decimals and percents | 22 |
| Ratios and proportions | 11 |
| Expressions and equations | 40 |
| Graphs and functions | 26 |
| Geometry and measurement | 26 |
| Statistics and probability | 16 |

## Audit against the Common Core standards

Every Common Core standard for K–8 is checked against the guides' `cc` tags, along with every Algebra 1 standard as listed in the Common Core Appendix A course. A standard counts as covered when a guide is tagged with it, or with all of its parts.

**Result: 273 of 274 covered, 1 partly covered, 0 missing.**

| Grade | Standards | Covered | Partly | Missing |
|---|---|---|---|---|
| K | 22 | 22 | 0 | 0 |
| 1 | 21 | 21 | 0 | 0 |
| 2 | 26 | 25 | 1 | 0 |
| 3 | 25 | 25 | 0 | 0 |
| 4 | 28 | 28 | 0 | 0 |
| 5 | 26 | 26 | 0 | 0 |
| 6 | 29 | 29 | 0 | 0 |
| 7 | 24 | 24 | 0 | 0 |
| 8 | 28 | 28 | 0 | 0 |
| Algebra 1 | 45 | 45 | 0 | 0 |

### Not fully covered

- **2.NBT.B.9** (partly): Explain why addition and subtraction strategies work, using place value and the properties of operations. (Explanations may be supported by drawings or objects.) *asks for an explanation; the guides show the reasoning but cannot check one.* Guides: add-regroup, sub-regroup.

## Beyond Algebra 1

These high-school standards from Geometry, Algebra 2 and Statistics are also covered by at least one guide. This is a selection of topics, not a full course.

- **A-APR**: A-APR.B.2, A-APR.D.6
- **A-REI**: A-REI.A.2
- **A-SSE**: A-SSE.B.4
- **F-BF**: F-BF.A.1b, F-BF.A.1c, F-BF.A.2, F-BF.B.4, F-BF.B.4a, F-BF.B.5
- **F-IF**: F-IF.C.7c, F-IF.C.8b
- **F-LE**: F-LE.A.4
- **F-TF**: F-TF.A.1, F-TF.A.2, F-TF.C.8
- **G-GMD**: G-GMD.A.3
- **G-GPE**: G-GPE.B.5, G-GPE.B.7
- **G-SRT**: G-SRT.C.6, G-SRT.C.8
- **N-CN**: N-CN.A.1, N-CN.A.2, N-CN.C.7
- **N-RN**: N-RN.A.1, N-RN.A.2
- **S-CP**: S-CP.A.1, S-CP.A.2, S-CP.A.3, S-CP.A.4, S-CP.A.5, S-CP.B.8, S-CP.B.9
- **S-IC**: S-IC.A.1, S-IC.B.3
- **S-ID**: S-ID.A.4

These are **not covered**: geometry proofs and constructions (G-CO), circle theorems (G-C), trig graphs and identities, matrices, vectors, conic sections and calculus. Searching for one of these says so.

## How the guides are checked

- `node tests/math-test.js` generates practice problems for every guide from 400 seeds. It checks that the app accepts the right answer and rejects a wrong one, and it recomputes most answers independently from the problem itself. It also checks that every standard code a guide cites exists, and that this audit finds nothing missing outside the known list.
- `node tests/math-ui-test.js` runs Math help in a browser on an iPad Pro 11 screen size, in light and dark mode, and offline.
- The standards list in `math/standards.json` comes from Achieve the Core, through the [allenai/achieve-the-core](https://huggingface.co/datasets/allenai/achieve-the-core) dataset (ODC-BY 1.0). The Algebra 1 list follows Common Core Appendix A.
