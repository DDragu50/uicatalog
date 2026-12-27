# ParetoChart — test plan

This plan proves the ParetoChart README. Every Business analysis line (its hidden code, e.g. `BA-07`), every callback and every error label is covered by at least one case below; `npm run coverage` checks that nothing is missing. Cases marked **auto** run with `npm run test:components paretoChart` (code: `tests/components/paretoChart.test.mjs`). What a script cannot judge (the look in each theme and direction, real devices, screen readers) is not tested here: see TESTING.md, "Your own checks".

The shared contract test (`npm test`) already proves, for every component, rendering and `destroy()`, that no callback fires without a user action, and the labels `CONTAINER_REQUIRED`, `ID_REQUIRED`, `UNSAFE_ID`, `DUPLICATE_ID` and `INVALID_OPTION`; they are not repeated here.

The test data: "Return reasons": Damaged 250, Wrong size 400, Late 100, Other reasons 50, Lost 200 (in this order; total 1,000), in a 40rem space, unless a case says otherwise.

## Test cases

| ID | Covers | Kind | Steps | Expected result |
| --- | --- | --- | --- | --- |
| T-01 | BA-01, BA-02 | auto | Render the items. | Wrong size, Damaged, Lost, Late, Other reasons; ranks 1–5; bars from 100% down; "400", "40%", "40%", then running totals 65%, 85%, 95%, 100%. |
| T-02 | BA-03, BA-04 | auto | Render with `maxItems:3`; without share and running total. | Wrong size, Damaged and "Other (3)" with 350 at the end, no rank; no share and running-total columns. |
| T-03 | BA-05, BA-06 | auto | Render; then with the threshold 60; then 0. | The first three marked, "80% of the total reached" after Lost; two marked, "60% …" after Damaged; nothing marked, no line. |
| T-04 | BA-07 | auto | Render items with previous values in a 20rem space. | Visible headers "#", "Name", "Value" (and the trend); the previous, share and running-total cells hidden visually but still in the table; no overflow. |
| T-05 | BA-08, BA-09 | auto | Call `setItems` with two items. | Two rows, the new ranking. |
| T-06 | BA-10 | auto | Render. | A table named "Return reasons", column headers, the names as row headers, the marked rows with ", within the first 80%", the bars hidden. |
| T-07 | TITLE_REQUIRED, INVALID_ITEMS | auto | Render without a title; with no items; call `setItems` with a negative value. | Nothing rendered and `[TITLE_REQUIRED]`; nothing rendered and `[INVALID_ITEMS]`; refused, the rows stay. |
| T-08 | BA-11, BA-12, BA-13 | auto | Render with previous values 380, 300, 200, none, 49; then with `trendTolerance:6`; then `maxItems:3`; then without previous values. | Previous values ("–" when missing), arrows up, down, "–", none, up, in grey, slim (a 1.25 stroke, no fill; down the same arrow turned), at its full icon size, with hidden "up from 380"…; within 6%: "–", down, "–", none, "–"; "Other" shows 249 and up; no previous or trend column. |
| T-09 | BA-14, BA-15 | auto | Render with previous values; then `variant:'VALUES_FIRST'` without share. | DEFAULT: rank, name, trend, bar, value, previous, share, running total; numbers aligned right; every value in the same weight; more space above the threshold line; VALUES_FIRST: rank, name, value, trend, bar, previous, running total. |
| T-10 | BA-16 | auto | Light theme: render; then `barColor` `primary`, `support_2`, `SUPPORT-3`; dark theme; then `barColor:'PURPLE'`. | The vital few the colour (`--c-support-1`, `--c-primary`, `--c-support-2`, `--c-support-3`), the others its `-light-60` step; dark theme: `-light-60` and `-light-20`; PURPLE: INVALID_OPTION and the default colour. |
| T-11 | BA-17 | auto | Render with previous values and `showPrevious:false`. | No previous column; the trend arrows stay. |

## Instructions for AI tools

- Treat the README as the contract and this file as its proof: a change of behaviour changes the README line, this plan and `tests/components/paretoChart.test.mjs` in the same change.
- A new Business analysis line gets the next free code (never reuse or renumber a code) and at least one case here; a new callback or error label also gets a case.
- After any change, run `npm run test:components paretoChart` and `npm test`.
- To fix a bug: first add a case (or a step to a case) that fails because of the bug, then fix the component, then run the tests and `npm run check`; keep the case.
- Every case is **auto**. What a script cannot judge (the look and screen readers) is not a case: its codes go in a "Not tested automatically" line, and the checks are left to the people who use the library.
