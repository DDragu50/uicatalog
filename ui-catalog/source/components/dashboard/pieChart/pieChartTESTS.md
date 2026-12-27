# PieChart — test plan

This plan proves the PieChart README. Every Business analysis line (its hidden code, e.g. `BA-07`), every callback and every error label is covered by at least one case below; `npm run coverage` checks that nothing is missing. Cases marked **auto** run with `npm run test:components pieChart` (code: `tests/components/pieChart.test.mjs`). What a script cannot judge (the look in each theme and direction, real devices, screen readers) is not tested here: see TESTING.md, "Your own checks".

The shared contract test (`npm test`) already proves, for every component, rendering and `destroy()`, that no callback fires without a user action, and the labels `CONTAINER_REQUIRED`, `ID_REQUIRED`, `UNSAFE_ID`, `DUPLICATE_ID` and `INVALID_OPTION`; they are not repeated here.

The test data: "Channels" in dollars, "Stores" 300, "Online" 600, "Phone" 100 (in this order), unless a case says otherwise.

## Test cases

| ID | Covers | Kind | Steps | Expected result |
| --- | --- | --- | --- | --- |
| T-01 | BA-01, BA-02, BA-03, BA-04 | auto | Render the three items; then seven items. | Three slices from the largest (Online first, from the top, clockwise), shades of one colour from the lightest, with gaps; seven items: six slices, the last "Other" coloured like the others, the six colours in their order by size. |
| T-02 | BA-05 | auto | Render a donut; with `showTotal:false`; a pie. | "$1,000" and "Total" in the centre; no centre; full slices, no centre. |
| T-03 | BA-06, BA-07, BA-08, onSliceToggle | auto | Read the legend; click "Phone". | "Online 60%", "Stores 30%", "Phone 10%"; Phone removed, "Online 66.7%", reported (`onSliceToggle` with the instance). |
| T-04 | BA-09, BA-10 | auto | Focus the drawing; press Right; render seven items and move to "Other"; hover over a slice. | Online "$600 60%", the others faded; Stores announced; "Other" lists its items; the slice under the pointer shows its details. |
| T-05 | BA-11, BA-12 | auto | Render seven items; click "Show table". | Seven rows from the largest, with value and share. |
| T-06 | BA-13, BA-14 | auto | Call `setItems` with two items, then `setView('PIE')`. | Two slices; a pie. |
| T-07 | BA-15 | auto | Render. | A figure named "Channels", a drawing to explore (group), the slices hidden, the table button controls the table. |
| T-08 | TITLE_REQUIRED, INVALID_ITEMS, PART_FAILED | auto | Render without a title; with one item; with a negative value; with an element already using the legend's id. | Nothing rendered and `[TITLE_REQUIRED]`; `[INVALID_ITEMS]` twice; the ChartLegend's `[DUPLICATE_ID]`, then `[PART_FAILED]`, the chart without a legend. |
| T-09 | BA-16, BA-17 | auto | Render with `legend:{ position:'RIGHT_MIDDLE', selectionStyle:'CHIP' }` in 60rem; then in 22rem. | The legend beside the drawing, one item per line, in the chip style; in 22rem it goes under the drawing. |
| T-10 | BA-18, BA-19, BA-20 | auto | Render without `tableView`, call `showTable(true)`; then with `tableView:true` in 40rem, click "Show table", then "Show chart". | No Button and no table, `[INVALID_OPTION]`; the table in the chart's place and height, the drawing and the legend hidden, scrolling inside, no sticky header, no sorting, the values in rows; back to the chart (to the right of the point when there is no room on the left). |
| T-11 | BA-21 | auto | Render without `legend` in 60rem; focus the drawing, press Right twice. | The drawing at the start, the legend beside it (RIGHT_TOP), the free space at the end; the details box on the side each slice faces, moving with the slice. |
| T-12 | BA-16, BA-17, INVALID_OPTION | auto | Render two items with each of the 12 `legend.position` values in 60rem; `RIGHT_MIDDLE` in 22rem; `position:'UP'`. | Each on its side (left, right, above, under), at its alignment, VERTICAL beside and HORIZONTAL above or under, with "Show table" under the chart when the legend is above or under it; narrow: under the chart, in the middle; `UP`: INVALID_OPTION. |
| T-13 | BA-11, BA-12 | auto | In a 24rem space, render with `tableView:true`; click "Show table". | The table is a grid (not cards) in a sideways scrolling region, its first column fixed, without the "#" column. |
| T-14 | BA-22, BA-23, INVALID_OPTION | auto | In 60rem render with `height:'size-md-3'` and `BOTTOM_MIDDLE`; then the default; in 12rem with `'size-lg-1'`; then `'tall'`. | A 320px pie at the left edge; default 240px; in 12rem 192px; `tall`: INVALID_OPTION. |
| T-15 | BA-03, BA-24, INVALID_OPTION | auto | Render seven items with four support colours in `colors` (one as `var(...)`); three items with two colours; `colors:'blue'`. | Four slices in the four colours in their order by size, "Other" (110) third, the legend in the same colours; two colours: the largest and "Other" in the two colours; `blue`: INVALID_OPTION and the default blues. |
| T-16 | BA-09, BA-10 | auto | Hover the name "Stores" in the legend; move away; focus "Phone"; hide Phone and hover it. | Stores highlighted with its details; away: hidden; Phone with the focus: its details; a hidden slice shows nothing. |
| T-17 | BA-25 | auto | Render four items with the four steps of one ChartColors gradient in `colors`, given darkest first; switch the page to the dark theme (`data-theme="dark"` on `<html>`); render seven items with a mix of six from ChartColors. | Shades: the largest slice has the lightest colour, the smallest the darkest; after the switch the order follows the dark colours; the legend matches. Mix: the colours in their order from the largest slice, "Other" ranked by its size. |

## Instructions for AI tools

- Treat the README as the contract and this file as its proof: a change of behaviour changes the README line, this plan and `tests/components/pieChart.test.mjs` in the same change.
- A new Business analysis line gets the next free code (never reuse or renumber a code) and at least one case here; a new callback or error label also gets a case.
- PieChart uses ChartLegend, Table and Button: after any change, run `npm run test:components pieChart chartLegend` and `npm test`.
- To fix a bug: first add a case (or a step to a case) that fails because of the bug, then fix the component, then run the tests and `npm run check`; keep the case.
- Every case is **auto**. What a script cannot judge (the look and screen readers) is not a case: its codes go in a "Not tested automatically" line, and the checks are left to the people who use the library.
