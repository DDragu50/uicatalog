# Meter — test plan

This plan proves the Meter README. Every Business analysis line (its hidden code, e.g. `BA-07`), every callback and every error label is covered by at least one case below; `npm run coverage` checks that nothing is missing. Cases marked **auto** run with `npm run test:components meter` (code: `tests/components/meter.test.mjs`). What a script cannot judge (the look in each theme and direction, real devices, screen readers) is not tested here: see TESTING.md, "Your own checks".

The shared contract test (`npm test`) already proves, for every component, rendering and `destroy()`, that no callback fires without a user action, and the labels `CONTAINER_REQUIRED`, `ID_REQUIRED`, `UNSAFE_ID`, `DUPLICATE_ID` and `INVALID_OPTION`; they are not repeated here.

The test data: "Storage", 72 of 100, in a 20rem space, unless a case says otherwise.

## Test cases

| ID | Covers | Kind | Steps | Expected result |
| --- | --- | --- | --- | --- |
| T-01 | BA-01, BA-02, BA-03 | auto | Render "Storage" 72; then 30 with the range 20–120. | "Storage" and "72 / 100"; the fill covers 72% of the bar; then 10% and "30 / 120". |
| T-02 | BA-04 | auto | Render 130. | A full bar and "130 / 100". |
| T-03 | BA-05 | auto | Render in gigabytes, with the language `de`, 72.5. | "72,5 GB / 100 GB". |
| T-04 | BA-06 | auto | Render with `showValue:false`. | No value next to the label; screen readers still hear "72 of 100". |
| T-05 | BA-07, BA-08 | auto | Render with the target 80. | A mark at 80% of the bar and "Target 80" below it. |
| T-06 | BA-09, BA-10, BA-11 | auto | Render each status; then no status. | The bar green, amber, red, blue, each with its shape (circle, square, triangle, diamond) and text; without a status the bar is the first chart colour and nothing is below it. |
| T-07 | BA-12, BA-13 | auto | Call `setValue(91)`, `setTarget(95)`, `setStatus('OFF_TARGET')`, then `setTarget(null)` and `setStatus('NONE')`. | Each change shows in place; the spoken value follows; the target and the status are removed. |
| T-08 | BA-14 | auto | Render 72 with the target 80 and `ON_TARGET`. | A meter named "Storage", range 0–100, value 72, "72 of 100, target 80, On target". |
| T-09 | LABEL_REQUIRED, INVALID_RANGE | auto | Render without a label; render with `min:10, max:10`. | Nothing rendered and `[LABEL_REQUIRED]`; nothing rendered and `[INVALID_RANGE]`. |
| T-10 | INVALID_VALUE | auto | Render without a value; render and call `setValue('x')`. | Nothing rendered and `[INVALID_VALUE]`; the change is refused and "72 / 100" stays. |
| T-11 | BA-15 | auto | Render 72 with the prefix "$" and the target 80. | "$72 / $100", "Target $80" and "$72 of $100, target $80". |
| T-12 | BA-16, BA-17 | auto | Render `AT_RISK` with `showStatus:false`. | The bar in the status colour, no shape or text below it, and "72 of 100" without the status. |

## Instructions for AI tools

- Treat the README as the contract and this file as its proof: a change of behaviour changes the README line, this plan and `tests/components/meter.test.mjs` in the same change.
- A new Business analysis line gets the next free code (never reuse or renumber a code) and at least one case here; a new callback or error label also gets a case.
- After any change, run `npm run test:components meter` and `npm test`.
- To fix a bug: first add a case (or a step to a case) that fails because of the bug, then fix the component, then run the tests and `npm run check`; keep the case.
- Every case is **auto**. What a script cannot judge (the look and screen readers) is not a case: its codes go in a "Not tested automatically" line, and the checks are left to the people who use the library.
