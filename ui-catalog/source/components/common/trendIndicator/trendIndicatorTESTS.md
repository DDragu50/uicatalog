# TrendIndicator — test plan

This plan proves the TrendIndicator README. Every Business analysis line (its hidden code, e.g. `BA-07`), every callback and every error label is covered by at least one case below; `npm run coverage` checks that nothing is missing. Cases marked **auto** run with `npm run test:components trendIndicator` (code: `tests/components/trendIndicator.test.mjs`). What a script cannot judge (the look in each theme and direction, real devices, screen readers) is not tested here: see TESTING.md, "Your own checks".

The shared contract test (`npm test`) already proves, for every component, rendering and `destroy()`, that no callback fires without a user action, and the labels `CONTAINER_REQUIRED`, `ID_REQUIRED`, `UNSAFE_ID`, `DUPLICATE_ID` and `INVALID_OPTION`; they are not repeated here.

The test data: the revenue changed by `4.2` (+4.2%), unless a case says otherwise.

## Test cases

| ID | Covers | Kind | Steps | Expected result |
| --- | --- | --- | --- | --- |
| T-01 | BA-01, BA-02, BA-03 | auto | Render `4.2`, then `-3.1`, then `0`. | "+4.2%" with an arrow up; "-3.1%" with an arrow down; "0%" with an arrow sideways. |
| T-02 | BA-04 | auto | Render `1234.5` without decimals, without the suffix, in the language `de`. | "+1.235". |
| T-03 | BA-05, BA-06 | auto | Render an increase; a decrease; a decrease with `goodWhen:'DOWN'`; an increase with `NEUTRAL`; no change. | Green; red; green; grey; grey. |
| T-04 | BA-07, BA-08 | auto | Render each status. | A green circle, an amber square, a red triangle, a blue diamond, each before the arrow. |
| T-05 | BA-09 | auto | Render an increase with `ON_TARGET`; a decrease with `OFF_TARGET`. | The arrow and the number are grey in both. |
| T-06 | BA-10, BA-11, BA-12 | auto | Render `AT_RISK` with `showStatusText`; then without it, and press Tab; then destroy. | "At risk" next to the shape, no tooltip; without the text, the shape is an image named "At risk", reached with Tab, and the tooltip shows "At risk"; destroy removes the tooltip. |
| T-07 | BA-13 | auto | Render each size; then the `PILL` variant with a good change. | The small text is smaller; the pill has a rounded, light green background. |
| T-08 | BA-14, BA-15 | auto | Call `setValue(-2)`, `setStatus('OFF_TARGET')`, then `setStatus('NONE')`. | "-2%" with an arrow down; a red triangle and a grey arrow; the shape is removed and the arrow is red. |
| T-09 | BA-16 | auto | Render with the label "Revenue", `ON_TARGET` and its text; then without the text; then without a label or status. | "Revenue, On target, increased by 4.2%"; "Revenue increased by 4.2%" (the shape carries the status); "Increased by 4.2%". |
| T-10 | INVALID_VALUE | auto | Render without a value; render and call `setValue('x')`. | Nothing rendered and `[INVALID_VALUE]`; the change is refused and "+4.2%" stays. |
| T-11 | OPTION_IGNORED | auto | Render `showStatusText` without a status. | `[OPTION_IGNORED]`; no status shown. |
| T-12 | BA-17 | auto | Render `1250` with the prefix "$" and no suffix; then `-12` with the suffix " pcs". | "+$1,250" and "Revenue increased by $1,250"; "-12 pcs" and "Revenue decreased by 12 pcs". |

## Instructions for AI tools

- Treat the README as the contract and this file as its proof: a change of behaviour changes the README line, this plan and `tests/components/trendIndicator.test.mjs` in the same change.
- A new Business analysis line gets the next free code (never reuse or renumber a code) and at least one case here; a new callback or error label also gets a case.
- After any change, run `npm run test:components trendIndicator` and `npm test`.
- To fix a bug: first add a case (or a step to a case) that fails because of the bug, then fix the component, then run the tests and `npm run check`; keep the case.
- Every case is **auto**. What a script cannot judge (the look and screen readers) is not a case: its codes go in a "Not tested automatically" line, and the checks are left to the people who use the library.
