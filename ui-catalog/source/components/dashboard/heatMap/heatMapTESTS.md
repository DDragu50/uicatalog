# HeatMap — test plan

This plan proves the HeatMap README. Every Business analysis line (its hidden code, e.g. `BA-07`), every callback and every error label is covered by at least one case below; `npm run coverage` checks that nothing is missing. Cases marked **auto** run with `npm run test:components heatMap` (code: `tests/components/heatMap.test.mjs`). What a script cannot judge (the look in each theme and direction, real devices, screen readers) is not tested here: see TESTING.md, "Your own checks".

The shared contract test (`npm test`) already proves, for every component, rendering and `destroy()`, that no callback fires without a user action, and the labels `CONTAINER_REQUIRED`, `ID_REQUIRED`, `UNSAFE_ID`, `DUPLICATE_ID` and `INVALID_OPTION`; they are not repeated here.

The test data: "Journey", three stages: "Plan" (Best, Neutral, no data), "Sell" (Worst), "Use" (Rather good, Rather bad, Best, Neutral), in a 48rem space, unless a case says otherwise.

## Test cases

| ID | Covers | Kind | Steps | Expected result |
| --- | --- | --- | --- | --- |
| T-01 | BA-01, BA-02, BA-10, BA-11 | auto | Render the journey. | Three column heads; 3, 1 and 4 cells, each column under its head; the cell without data outlined and not filled. |
| T-02 | BA-03, BA-04 | auto | Render the journey with `direction:'HORIZONTAL'` in a 20rem space. | One row per stage, its label before its cells; the four cells of "Use" wrap when the row is too narrow, none overflows. |
| T-03 | BA-05 | auto | Render ten stages with long names in a 20rem space; then in 80rem. | The heads are turned (`ui-heat-map-turned`), none cut; in 80rem the heads read across. |
| T-04 | BA-06, BA-07, BA-12, INVALID_LEVELS | auto | Render the journey; then three levels Good, OK, Poor; then `levels:[ { id:'A', name:'A' } ]`. | Best and Worst in the two outer colours, Neutral grey; the key: the five levels and "No data"; three levels: the two ends and grey; `[INVALID_LEVELS]` and the default levels. |
| T-05 | BA-08, BA-09 | auto | Render a GRID of numbers 0 to 100 (two groups, three categories); then `goodWhen:'HIGH'` with `midValue:50`. | Five blue steps, the key "0 – 20" … "80 – 100", 0 the lightest and 100 the darkest; HIGH: 100 good, 0 bad, 50 grey. |
| T-06 | BA-13, BA-14, BA-15 | auto | Hover the second cell of "Use"; then focus the map and press Down, Right, End, Control+Home. | The details "Touchpoint 2", "Use", "Rather bad", the other cells faded; the keyboard: announced "Plan, Touchpoint 1: Best", then "Plan, Touchpoint 2", "Sell, Touchpoint 1" (the last of Sell), "Sell, Touchpoint 1", "Plan, Touchpoint 1". |
| T-07 | BA-16, BA-17, onCellClick | auto | Click the first cell of "Sell"; focus the map, press Enter. | Reported `{ groupIndex:1, cellIndex:0, group:'Sell', name:'Touchpoint 1', level:'WORST', value:null }` with the instance; Enter reports the active cell; without `onCellClick` nothing is announced about opening. |
| T-08 | BA-18, BA-19, INVALID_GROUPS | auto | Call `setGroups` with one stage of two cells; then with `[]`. | One head, two cells, a new key without "No data"; `[INVALID_GROUPS]` and the cells stay. |
| T-09 | BA-20 | auto | Render the journey. | A figure named "Journey", a key named "Colours", a focusable group named "Journey: cells, use the arrow keys", the cells hidden from screen readers, a polite announcer. |
| T-10 | TITLE_REQUIRED, INVALID_CELL | auto | Render without a title; then with a cell of level "GREAT" and a GRID of numbers with a text value. | `[TITLE_REQUIRED]` and nothing rendered; `[INVALID_CELL]` once each, and those cells shown without data. |
| T-11 | BA-21, BA-22, BA-23 | auto | Render without `tableView`, call `showTable(true)`; then with `tableView:true` in 40rem, click "Show table", then "Show chart". | No Button and no table, `[INVALID_OPTION]`; the table in the chart's place and height, the drawing and the legend hidden, scrolling inside, no sticky header, no sorting, the values in rows; back to the chart. |
| T-12 | BA-21, BA-23 | auto | In a 24rem space, render with `tableView:true`; click "Show table". | The table is a grid (not cards) in a sideways scrolling region, its first column fixed, without the "#" column. |
| T-13 | BA-24, BA-25, INVALID_OPTION | auto | Render; render with `keyPosition:'bottom'`; render with `'LEFT'`. | TOP: the key above the map and first in the document, with its items; BOTTOM: under the map and after it in the document; `LEFT`: INVALID_OPTION. |
| T-14 | BA-26, BA-27, INVALID_OPTION | auto | Render numbers 0, 25, 50, 75, 100 with `palette:'support-2'`; with `palette:'PINK'`; with `palette:'BLUE'` and `scale:'LEVELS'`. | Four steps, `step-1` to `step-4` lowest to highest, the highest cell in `--c-chart-support2-1`, four ranges in the key; `PINK`: INVALID_OPTION and the five blues; levels keep their colours. |
| T-15 | BA-12, BA-28, BA-29, INVALID_OPTION | auto | Render a GRID of numbers with `cellStyle:'mark'`; a GRID of levels with `'MARK'`; a LIST with `'MARK'`; a GRID with `cellStyle:'DOT'`; read the key swatch. | Numbers: each cell has a circle in its colour and the formatted value, at the same size as with FILL, a long value cut with "…"; levels: the level's name; LIST and `DOT` (INVALID_OPTION): whole coloured cells; the key swatches are circles. |
| T-16 | BA-14 | auto | GRID with `cellStyle:'MARK'` and five rows: hover the first cell of the last row; then the first cell of the first row. | Last row: the details 8px (`--space-md-1`) above the cell, their start at the cell's start; first row (no room above among the cells; the heads stay visible): 8px under it. |
| T-17 | BA-32, BA-33, BA-34, BA-35, BA-36, onGroupToggle | auto | HORIZONTAL LIST of 5 groups with `onGroupToggle`: click the name of group 2 (3 cells); then of group 5 (3 cells); then of group 4 (8 cells). | Group 2: `aria-expanded` true, its 3 cells listed from its own row, each with its name, the other groups without cells, the line from row 2 to row 4; group 5: the list moved up to rows 3–5; group 4: from row 1 on, past the last group; each time `onGroupToggle` with the group and `open:true`. |
| T-18 | BA-37, BA-38, BA-30, BA-31 | auto | Open group 2, click it again; open group 2, then press Down on the map; with `openGroups:false`, read the names. | Closed: all cells back, `open:false` reported; open: Down moves along group 2's list only; `openGroups:false`: no buttons, the names as text. |
| T-19 | BA-14 | auto | HORIZONTAL LIST with a group open: hover a cell of its list; then move the pointer onto another group's name. | The details shown over the cell; on the name they close. |
| T-20 | BA-39, BA-40, INVALID_OPTION | auto | Render LEVELS with `levelPalette:'support_2'` and read the colours of Best, Rather good, Neutral, Rather bad and Worst; then `levelPalette:'GREEN'`; then NUMBERS with `levelPalette:'BLUE'`. | Best and Rather good in Support 2's steps 2 and 3, Neutral grey, Rather bad and Worst in red's steps 2 and 1 (the key the same); GREEN: INVALID_OPTION and the default blue and red; NUMBERS: unchanged. |

## Instructions for AI tools

- Treat the README as the contract and this file as its proof: a change of behaviour changes the README line, this plan and `tests/components/heatMap.test.mjs` in the same change.
- A new Business analysis line gets the next free code (never reuse or renumber a code) and at least one case here; a new callback or error label also gets a case.
- HeatMap uses Button and Table (table view): after any change, run `npm run test:components heatMap` and `npm test`.
- To fix a bug: first add a case (or a step to a case) that fails because of the bug, then fix the component, then run the tests and `npm run check`; keep the case.
- Every case is **auto**. What a script cannot judge (the look and screen readers) is not a case: its codes go in a "Not tested automatically" line, and the checks are left to the people who use the library.
