# Sparkline — test plan

This plan proves the Sparkline README. Every Business analysis line (its hidden code, e.g. `BA-07`), every callback and every error label is covered by at least one case below; `npm run coverage` checks that nothing is missing. Cases marked **auto** run with `npm run test:components sparkline` (code: `tests/components/sparkline.test.mjs`). What a script cannot judge (the look in each theme and direction, real devices, screen readers) is not tested here: see TESTING.md, "Your own checks".

The shared contract test (`npm test`) already proves, for every component, rendering and `destroy()`, that no callback fires without a user action, and the labels `CONTAINER_REQUIRED`, `ID_REQUIRED`, `UNSAFE_ID`, `DUPLICATE_ID` and `INVALID_OPTION`; they are not repeated here.

The test data: the visits 120, 95, 130, 150, 180, unless a case says otherwise.

## Test cases

| ID | Covers | Kind | Steps | Expected result |
| --- | --- | --- | --- | --- |
| T-01 | BA-01, BA-02, BA-03 | auto | Render the visits as a line; then as an area. | A line from the first to the last value, the lowest value at the bottom and the highest at the top, no text; the area adds a fill under the line. |
| T-02 | BA-04 | auto | Render bars of 4, -2, 6. | Three bars; the second goes below the zero line. |
| T-03 | BA-05 | auto | Render a line and bars; then both with `showLast:false`. | A dot at the end of the line; the last bar in full colour and the others lighter; without: no dot and all bars in full colour. |
| T-04 | BA-06, BA-07, BA-08 | auto | Render in a 30rem space; then with `fullWidth`; resize the space to 20rem. | The default width; 30rem; 20rem, with the dot still round and the line as thick as before. |
| T-05 | BA-09 | auto | Render each tone. | The first chart colour; grey. |
| T-06 | BA-10, BA-11 | auto | Call `setData([ 10, 20, 15 ])`. | The drawing and the spoken sentence change. |
| T-07 | BA-12, BA-13 | auto | Render the visits; then with a euro format and the language `de`. | "Visits: from 120 to 180, lowest 95, highest 180"; the values in euros, German style. |
| T-08 | INVALID_DATA | auto | Render one value; render and call `setData([ 1, 'x' ])`. | Nothing rendered and `[INVALID_DATA]`; the change is refused and the drawing stays. |
| T-09 | NAME_MISSING | auto | Render without a label. | `[NAME_MISSING]`; the sentence starts with "From 120". |
| T-10 | BA-14 | auto | Render the visits with the prefix "$"; then with the suffix " pcs". | "Visits: from $120 to $180, lowest $95, highest $180"; "… from 120 pcs …". |

## Instructions for AI tools

- Treat the README as the contract and this file as its proof: a change of behaviour changes the README line, this plan and `tests/components/sparkline.test.mjs` in the same change.
- A new Business analysis line gets the next free code (never reuse or renumber a code) and at least one case here; a new callback or error label also gets a case.
- After any change, run `npm run test:components sparkline` and `npm test`.
- To fix a bug: first add a case (or a step to a case) that fails because of the bug, then fix the component, then run the tests and `npm run check`; keep the case.
- Every case is **auto**. What a script cannot judge (the look and screen readers) is not a case: its codes go in a "Not tested automatically" line, and the checks are left to the people who use the library.
