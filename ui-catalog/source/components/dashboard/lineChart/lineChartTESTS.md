# LineChart — test plan

This plan proves the LineChart README. Every Business analysis line (its hidden code, e.g. `BA-07`), every callback and every error label is covered by at least one case below; `npm run coverage` checks that nothing is missing. Cases marked **auto** run with `npm run test:components lineChart` (code: `tests/components/lineChart.test.mjs`). What a script cannot judge (the look in each theme and direction, real devices, screen readers) is not tested here: see TESTING.md, "Your own checks".

The shared contract test (`npm test`) already proves, for every component, rendering and `destroy()`, that no callback fires without a user action, and the labels `CONTAINER_REQUIRED`, `ID_REQUIRED`, `UNSAFE_ID`, `DUPLICATE_ID` and `INVALID_OPTION`; they are not repeated here. The frame itself is proved by AxesFrame's plan.

The test data: "Visits", the 12 months of 2026, six cities A–F with values 50 + 10 × city + month, in a 48rem space, unless a case says otherwise.

## Test cases

| ID | Covers | Kind | Steps | Expected result |
| --- | --- | --- | --- | --- |
| T-01 | BA-01, BA-02, BA-03 | auto | Render the six cities; then city A with a missing value in June. | Six lines of 12 points; the axis starts above zero; A's line breaks at June. |
| T-02 | BA-04, BA-05 | auto | Render with A and D emphasised. | A in the first colour with circles, D in the second with triangles, 12 points each; the four others thin and grey without points. |
| T-03 | BA-06, BA-07, onHighlightChange | auto | Click C, then A in the legend. | C gets slot 3 (third colour, squares), reported (`onHighlightChange` with the instance); A returns to grey (a thin grey line in the legend); D keeps triangles. |
| T-04 | BA-08 | auto | Emphasise four cities; click a fifth; release all but one. | The other items disabled at four; the last one cannot be released. |
| T-05 | BA-39, BA-40 | auto | Render with the target 100. | One dashed target line; no tinted sides and no step. |
| T-06 | BA-11, BA-12 | auto | Render A and D emphasised with the target 100; focus the drawing. | December: A and D with their shapes, values and how far from the target: "61, 39% below target" and "91, 9% below target"; "4 more series in the table". |
| T-07 | BA-13, BA-14 | auto | Click "Show table" in an 80rem space. | 12 months; the columns: Period, A and D (emphasised) first, then the others. |
| T-08 | BA-15, BA-16 | auto | Call `setHighlighted([ 5 ])`, `setTarget(null)`, `setSeries` with two cities. | F emphasised (not reported); no target line; two lines, the first emphasised. |
| T-09 | BA-17 | auto | Render. | A figure named "Visits", a drawing to explore, the lines hidden, the table button controls the table. |
| T-10 | TITLE_REQUIRED, INVALID_SERIES, INVALID_HIGHLIGHT, PART_FAILED, onRangeChange | auto | Render without a title; with 21 series; with five emphasised; without categories; 24 months in 20rem and click earlier. | `[TITLE_REQUIRED]`; `[INVALID_SERIES]`; `[INVALID_HIGHLIGHT]` and the first city emphasised; `[PART_FAILED]`; the move reported (`onRangeChange` with the chart). |
| T-11 | BA-18, BA-19 | auto | Render A with the target 60 until June and 100 from July; focus the drawing; then one target per month without June. | A dashed step (no tints), no frame line, the axis reaches 100; December: "A 61 below target" and "Target 100"; June breaks the step. |
| T-12 | BA-20, BA-21 | auto | Render A with a forecast from October, and B. | A continues dashed from September, three hollow points; December says "forecast". |
| T-14 | BA-18, BA-19 | auto | Render B emphasised, targets by ranges (70 to June, 60 from July); focus the drawing. | December: "B 71, 18% above target" and "Target 60". |
| T-15 | INVALID_TARGET | auto | Render with `target:'high'`. | `[INVALID_TARGET]` and no target. |
| T-16 | BA-32, BA-33 | auto | Render with `legend:{ orientation:'VERTICAL', selectionStyle:'CHIP' }` in 60rem; then in 22rem. | The legend beside the drawing, one item per line, in the chip style; in 22rem it goes under the drawing. |
| T-17 | BA-34, BA-35, BA-36 | auto | Render without `tableView`, call `showTable(true)`; then with `tableView:true` in 40rem, click "Show table", then "Show chart". | No Button and no table, `[INVALID_OPTION]`; the table in the chart's place and height, the drawing and the legend hidden, scrolling inside, no sticky header, no sorting, the periods shown, the range bar moves them; back to the chart. |
| T-18 | BA-13, BA-14 | auto | In a 24rem space, render with `tableView:true`; click "Show table". | The table is a grid (not cards) in a sideways scrolling region, its first column fixed, without the "#" column. |
| T-19 | BA-37, BA-38, INVALID_OPTION | auto | Render three emphasised series with three `colors`; then one colour. | Each emphasised line and its legend mark in its colour; the other legend items disabled (three at most); one colour: `[INVALID_OPTION]`. |
