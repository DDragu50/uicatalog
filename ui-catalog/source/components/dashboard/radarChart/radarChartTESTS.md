# RadarChart — test plan

This plan proves the RadarChart README. Every Business analysis line (its hidden code, e.g. `BA-07`), every callback and every error label is covered by at least one case below; `npm run coverage` checks that nothing is missing. Cases marked **auto** run with `npm run test:components radarChart` (code: `tests/components/radarChart.test.mjs`). What a script cannot judge (the look in each theme and direction, real devices, screen readers) is not tested here: see TESTING.md, "Your own checks".

The shared contract test (`npm test`) already proves, for every component, rendering and `destroy()`, that no callback fires without a user action, and the labels `CONTAINER_REQUIRED`, `ID_REQUIRED`, `UNSAFE_ID`, `DUPLICATE_ID` and `INVALID_OPTION`; they are not repeated here.

The test data: "Skills" on five branches A–E, from 0 to 10, "Team 1" 8, 6, 4, 6, 8 and "Team 2" 4, 8, 6, 8, 4, in a 24rem space, unless a case says otherwise.

## Test cases

| ID | Covers | Kind | Steps | Expected result |
| --- | --- | --- | --- | --- |
| T-01 | BA-01, BA-02, BA-03, BA-04 | auto | Render the two teams. | Five spokes, the first straight up; four rings; "10" on the first branch; Team 1's first point at 8/10 of the radius. |
| T-02 | BA-05 | auto | Render in 24rem and 14rem with a long branch name. | Smaller in 14rem; every branch name inside the drawing; the long name shortened with "…" and its full text in a title. |
| T-03 | BA-06, BA-10 | auto | Render two teams in 24rem. | Two shapes in `--c-chart-1` and `--c-chart-2`, circles and triangles; the legend lists them without buttons. |
| T-04 | BA-07, BA-08, BA-09, BA-10, onSeriesChange | auto | Render eight sets with `highlighted:[1,4,0,2,5,6]`; click Set 4. | Six coloured, two grey; the grey ones stay clickable; Set 4 replaces the oldest (Set 1) and takes its square; reported as `HIGHLIGHT` with `[1,2,3,4,5,6]`. |
| T-05 | BA-11, BA-12 | auto | Focus the drawing; press Right; hover near the third branch. | Branch A with both values; branch B announced; the third branch highlighted. |
| T-06 | BA-13, BA-14 | auto | Click "Show table" in a 48rem space. | Five rows (branches) and the two teams. |
| T-07 | BA-15, BA-16 | auto | Call `setSeries` with one team; render eight sets and call `setHighlighted([ 2 ])`. | One coloured shape; one coloured set, not reported. |
| T-08 | BA-17 | auto | Render. | A figure named "Skills", a drawing to explore (group), the shapes hidden, the table button controls the table. |
| T-09 | TITLE_REQUIRED, INVALID_BRANCHES, INVALID_SERIES, INVALID_HIGHLIGHT, PART_FAILED | auto | Render without a title; with two branches; with too few values; with eight sets and `highlighted:[ 9 ]`; with an element using the legend's id. | `[TITLE_REQUIRED]`; `[INVALID_BRANCHES]`; `[INVALID_SERIES]`; `[INVALID_HIGHLIGHT]` and the first six coloured; `[PART_FAILED]`, the chart without a legend. |
| T-10 | BA-18, BA-19 | auto | Render eight sets with `legend:{ position:'RIGHT_MIDDLE', selectionStyle:'CHIP' }` in 60rem; then in 22rem. | The legend beside the drawing, one item per line, in the chip style; in 22rem it goes under the drawing. |
| T-11 | BA-20, BA-21, BA-22 | auto | Render without `tableView`, call `showTable(true)`; then with `tableView:true` in 40rem, click "Show table", then "Show chart". | No Button and no table, `[INVALID_OPTION]`; the table in the chart's place and height, the drawing and the legend hidden, scrolling inside, no sticky header, no sorting, the values in rows; back to the chart. |
| T-12 | BA-23 | auto | Render without `legend` in 60rem; focus the drawing, press Right through every branch. | The legend beside the drawing by default (RIGHT_TOP); for each branch, the details box at the outer end of its spoke, on its outer side, at its height (to the right of the point when there is no room on the left). |
| T-13 | BA-11 | auto | Render in 40rem; move the pointer to the far end of the name of branch C (outside the web), then of E; then away. | The details of C, its name bold and its spoke highlighted; then E; away: hidden. |
| T-14 | BA-24, BA-25, INVALID_OPTION | auto | Render eight sets, `highlighted:[0,1,2,4,5]`, `pinned:3`; focus the drawing; click Set 7, then Set 8; `setHighlighted([0])`; render with `pinned:9`. | Sets 1–6 emphasised, Set 4's button disabled, first in the details with the circle; Set 7 replaces Set 1, Set 8 replaces Set 2, Set 4 stays; after `setHighlighted`: Set 1 and Set 4; `9`: INVALID_OPTION. |
| T-15 | BA-26, BA-27 | auto | Render with `markers:false`; focus the drawing. | Two shapes, no point shapes; the legend and the details mark each set with a line. |
| T-16 | BA-28, BA-29 | auto | Render three sets (the third with an empty value on E) with `showMedian:true`; focus the drawing, press Left; hide Team 1; show the table; render one set; render with `texts.median:'Middle'`. | A dotted outline without fill; a "Median" key; branch A: Median 4 (8, 4, 2); E: Median 6 (8 and 4), announced; hiding a set does not move it; the table's last column 4, 6, 4, 6, 6; one set: no outline, no key, no message; the key named "Middle". |
| T-17 | BA-18, BA-19, INVALID_OPTION | auto | Render each of the 12 `legend.position` values in 60rem; `LEFT_BOTTOM` in 22rem; `position:'MIDDLE'`. | Each on its side (left, right, above, under), at its alignment, VERTICAL beside and HORIZONTAL above or under, with "Show table" under the chart when the legend is above or under it; narrow: under the chart, at the right; `MIDDLE`: INVALID_OPTION. |
| T-18 | BA-05, BA-19, BA-29 | auto | Render with `legend.position:'LEFT_TOP'` in 60rem; focus the drawing; render with `showMedian` and `BOTTOM_MIDDLE`; then `RIGHT_TOP`. | The drawing as high as the names and the web (no empty band above or under it); the legend level with its top; the details box at the outer end of the first branch; `BOTTOM_MIDDLE`: the "Median" key after the sets in the same row; `RIGHT_TOP`: the key under the sets. |
| T-19 | BA-13, BA-14 | auto | In a 24rem space, render with `tableView:true`; click "Show table". | The table is a grid (not cards) in a sideways scrolling region, its first column fixed, without the "#" column. |
| T-20 | BA-06, BA-10, BA-29, BA-32, INVALID_OPTION | auto | Light theme: six sets; dark theme; render six sets with four support colours in `colors`; `colors:['red']`; eight sets with the median. | The six chart colours in both themes; circle, triangle, square, diamond, hollow empty circle, cross; four colours: four coloured sets and up to four picked; `red`: INVALID_OPTION; the grey sets in the ring grey, the median in the text colour; the legend names line up. |
| T-21 | BA-30, BA-31, INVALID_OPTION | auto | In 60rem render with `height:'size-md-2'`, then `'--size-md-4'`; in 16rem with `'size-lg-1'`; seven sets on seven skills (long names), `pinned:3`, `'size-md-2'` from 30rem to 60rem; then `'huge'`. | The drawing 280px high, then 400px (±4px); in 16rem at most 256px wide; with long names the drawing settles at one width; `huge`: INVALID_OPTION. |
| T-22 | BA-19 | auto | In 60rem render with `BOTTOM_MIDDLE`; again in a right-to-left container. | The drawing at the left edge; right-to-left: at the right edge. |
| T-23 | BA-14 | auto | In 28rem render eight sets on nine branches with `height:'size-md-1'` and `tableView:true`; click "Show table"; scroll the table sideways, then down. | The table's scrolling area ends inside the table box and scrolls both ways (the box itself does not scroll), so the sideways scrollbar is always in view; the column header stays at the top of the area. |

## Instructions for AI tools

- Treat the README as the contract and this file as its proof: a change of behaviour changes the README line, this plan and `tests/components/radarChart.test.mjs` in the same change.
- A new Business analysis line gets the next free code (never reuse or renumber a code) and at least one case here; a new callback or error label also gets a case.
- RadarChart uses ChartLegend, Table and Button: after any change, run `npm run test:components radarChart chartLegend` and `npm test`.
- To fix a bug: first add a case (or a step to a case) that fails because of the bug, then fix the component, then run the tests and `npm run check`; keep the case.
- Every case is **auto**. What a script cannot judge (the look and screen readers) is not a case: its codes go in a "Not tested automatically" line, and the checks are left to the people who use the library.
