# PercentBarChart — test plan

This plan proves the PercentBarChart README. Every Business analysis line (its hidden code, e.g. `BA-07`), every callback and every error label is covered by at least one case below; `npm run coverage` checks that nothing is missing. Cases marked **auto** run with `npm run test:components percentBarChart` (code: `tests/components/percentBarChart.test.mjs`). What a script cannot judge (the look in each theme and direction, real devices, screen readers) is not tested here: see TESTING.md, "Your own checks".

The shared contract test (`npm test`) already proves, for every component, rendering and `destroy()`, that no callback fires without a user action, and the labels `CONTAINER_REQUIRED`, `ID_REQUIRED`, `UNSAFE_ID`, `DUPLICATE_ID` and `INVALID_OPTION`; they are not repeated here. The frame itself is proved by AxesFrame's plan.

The test data: "Channels" in dollars, the 12 months of 2026, "Online" 600, "Stores" 300, "Phone" 100 every month (60%, 30%, 10%), in a 48rem space, unless a case says otherwise.

## Test cases

| ID | Covers | Kind | Steps | Expected result |
| --- | --- | --- | --- | --- |
| T-01 | BA-01, BA-02, BA-03, BA-04 | auto | Render the three series; then four series. | Every bar from 0% to 100%, Online at the bottom (60%), then Stores (30%), Phone at the top (10%), with gaps; the axis ends at "100%"; one slot per series, shades of one colour (the ChartColors default for three); four series in the ChartColors default for four. |
| T-02 | BA-05, BA-06 | auto | Render slim, then large bars in 20rem. | The bars as thick as the tokens; large bars show fewer months; no scrolling. |
| T-03 | BA-07, BA-08, onSeriesToggle | auto | Click "Phone" in the legend. | Its parts removed; Online is two thirds of the bar; reported (`onSeriesToggle` with the instance). |
| T-04 | BA-09, BA-10 | auto | Focus the drawing. | December: "Phone $100 10%", "Stores $300 30%", "Online $600 60%", top to bottom. |
| T-05 | BA-11, BA-12 | auto | Click "Show table" in an 80rem space. | 12 months; Online "$600 (60%)"; the total "$1,000". |
| T-06 | BA-13, BA-14 | auto | Call `setSeries` with two series, then `setThickness('LARGE')`. | Two parts per bar; large bars. |
| T-07 | BA-15 | auto | Render. | A figure named "Channels", a drawing to explore, the parts hidden, the table button controls the table. |
| T-08 | TITLE_REQUIRED, INVALID_SERIES, OPTION_IGNORED, BA-21 | auto | Render without a title; with one series; with a negative value; with six series; with a target; call `setSeries` with six, then one series. | Nothing rendered and `[TITLE_REQUIRED]`; `[INVALID_SERIES]` three times, nothing drawn; `[OPTION_IGNORED]` and the chart without a target line; `setSeries`: `[INVALID_SERIES]` twice, the three series kept. |
| T-09 | PART_FAILED, onRangeChange | auto | Render without categories; render 24 months in 20rem and click earlier. | `[PART_FAILED]` after the AxesFrame's message; the move reported (`onRangeChange` with the chart). |
| T-10 | BA-16, BA-17 | auto | Render with `legend:{ orientation:'VERTICAL', selectionStyle:'CHIP' }` in 60rem; then in 22rem. | The legend beside the drawing, one item per line, in the chip style; in 22rem it goes under the drawing. |
| T-11 | BA-18, BA-19, BA-20 | auto | Render without `tableView`, call `showTable(true)`; then with `tableView:true` in 40rem, click "Show table", then "Show chart". | No Button and no table, `[INVALID_OPTION]`; the table in the chart's place and height, the drawing and the legend hidden, scrolling inside, no sticky header, no sorting, the periods shown, the range bar moves them; back to the chart. |
| T-12 | BA-11, BA-12 | auto | In a 24rem space, render with `tableView:true`; click "Show table". | The table is a grid (not cards) in a sideways scrolling region, its first column fixed, without the "#" column. |
| T-13 | BA-22, BA-23, INVALID_OPTION | auto | Render with three `colors`; call `setSeries` with four series; render with one colour. | Each series and its legend mark in its colour; four series: `[INVALID_OPTION]` and the default palette; one colour: `[INVALID_OPTION]`. |

## Instructions for AI tools

- Treat the README as the contract and this file as its proof: a change of behaviour changes the README line, this plan and `tests/components/percentBarChart.test.mjs` in the same change.
- A new Business analysis line gets the next free code (never reuse or renumber a code) and at least one case here; a new callback or error label also gets a case.
- PercentBarChart uses AxesFrame, ChartLegend, Table and Button: after any change, run `npm run test:components percentBarChart axesFrame chartLegend` and `npm test`.
- To fix a bug: first add a case (or a step to a case) that fails because of the bug, then fix the component, then run the tests and `npm run check`; keep the case.
- Every case is **auto**. What a script cannot judge (the look and screen readers) is not a case: its codes go in a "Not tested automatically" line, and the checks are left to the people who use the library.
