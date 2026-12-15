# Math help: what the guides cover

The Math help tab has 112 guides, from counting (K) to Algebra 1. They are grouped in 5 strands. Each guide is mapped to Common Core clusters in its `cc` field in `library.js`. This page lists what is covered, what is only partly covered, and what is left out on purpose.

| Strand | Guides | Grades |
|---|---|---|
| Whole numbers and operations | 35 | K to Algebra 1 (counting, place value, the four operations, long division, order of operations, integers, exponents, roots, scientific notation, radicals, rational exponents) |
| Fractions, decimals and percents | 21 | 3 to 7 (meaning, equivalent fractions, compare, all four operations, mixed numbers, decimals, percent of, percent change, discount, tax, simple interest) |
| Ratios and proportions | 11 | 1 to 8 (ratio tables, unit rate, proportions, proportional relationships, scale drawings, unit conversion, direct variation) |
| Expressions and equations | 30 | 1 to Algebra 1 (missing numbers, expressions, one-step to multi-step equations, inequalities, absolute value, literal equations, systems, polynomials, factoring, quadratics by factoring, square roots, completing the square and the formula) |
| Graphs and functions | 15 | 1 to Algebra 1 (bar graphs, the coordinate plane, slope, the forms of a line, functions, systems by graphing, exponential functions, parabolas, graphing inequalities, sequences, transformations) |

## Clusters covered (83)

K.CC.A–C, K.NBT.A, K.OA.A · 1.OA.A–D, 1.NBT.A–C, 1.MD.C, 1.G.A · 2.OA.A–C, 2.NBT.A–B, 2.MD.D, 2.G.A · 3.OA.A–D, 3.NBT.A, 3.NF.A, 3.MD.B · 4.OA.A–C, 4.NBT.A–B, 4.NF.A–C, 4.MD.A · 5.OA.A–B, 5.NBT.A–B, 5.NF.A–B, 5.MD.A, 5.G.A · 6.RP.A, 6.NS.A–C, 6.EE.A–C · 7.RP.A, 7.NS.A, 7.EE.A–B, 7.G.A · 8.NS.A, 8.EE.A–C, 8.F.A–B · N-RN.A–B · A-SSE.A–B, A-APR.A–B, A-CED.A, A-REI.A–D · F-IF.A–C, F-BF.A–B, F-LE.A · G-GPE.B

Some of the grade 1–5 measurement and geometry clusters above (for example 1.MD.C, 2.G.A and 5.G.A) appear only because a number guide uses them, such as reading a bar graph or plotting points. The rest of those domains is not covered (see below).

## Partly covered

- 4.OA.A, multiplicative comparison ("3 times as many"): only inside word-problem guides. There is no guide of its own.
- 8.EE.A.4, operations in scientific notation: the guide writes numbers in scientific notation, but it does not multiply or divide them.
- 8.F.A.2, comparing two functions given in different forms: not covered.
- F-IF.B.5 (domain) and F-IF.C.9 (comparing functions): not covered.
- F-LE.B, interpreting the parameters of linear and exponential models: only touched on in the slope and exponential guides.

## Not covered (outside "arithmetic through algebra")

- Geometry and measurement: area, perimeter, volume, angles, the Pythagorean theorem (8.G), time and money (2.MD.C), and measurement data. Unit conversion is the exception, which is covered.
- Statistics and probability: all of 6–8.SP, and the Algebra 1 statistics (S-ID: data displays, scatter plots, lines of fit).
- Algebra 2 and later: complex numbers, polynomial division, rational and radical equations, logarithms, and trigonometry.

These would make good next strands, and geometry and measurement would be the one to add first.

## How the guides are checked

- `node tests/math-test.js` generates practice problems for every guide from 400 seeds. For each problem it checks that the app accepts the right answer and rejects a wrong one.
- It also recomputes most answers independently by substituting them back into the original equation, expression or inequality. This covers 99 of the 112 guides.
- 13 guides have no independent check: even and odd, comparing numbers and fractions, factors, absolute value, rational and irrational numbers, exponent rules, simplifying radicals, the coordinate plane, writing a line, parabola features, graphing inequalities and transformations. For these, only the app's own checker is tested.
- The same file tests problem recognition on 53 typed problems, and a table of search terms that includes misspellings. It also checks that each guide can be found by its own title.
- `node tests/math-ui-test.js` runs the tab in a browser on an iPad Pro 11 screen size, in light and dark mode. It covers search, guides, practice, linking a guide to a quest, the guide during a sprint, pins, usage counts, offline use, and what happens when the files fail to load.
