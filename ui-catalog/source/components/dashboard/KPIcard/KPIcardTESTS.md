# KPIcard — test plan

This plan proves the KPIcard README. Every Business analysis line (its hidden code, e.g. `BA-07`), every callback and every error label is covered by at least one case below; `npm run coverage` checks that nothing is missing. Cases marked **auto** run with `npm run test:components KPIcard` (code: `tests/components/KPIcard.test.mjs`). What a script cannot judge (the look in each theme and direction, real devices, screen readers) is not tested here: see TESTING.md, "Your own checks".

The shared contract test (`npm test`) already proves, for every component, rendering and `destroy()`, that no callback fires without a user action, and the labels `CONTAINER_REQUIRED`, `ID_REQUIRED`, `UNSAFE_ID`, `DUPLICATE_ID` and `INVALID_OPTION`; they are not repeated here.

The test data: "Revenue", €128,400, in a 24rem space, unless a case says otherwise.

## Test cases

| ID | Covers | Kind | Steps | Expected result |
| --- | --- | --- | --- | --- |
| T-01 | BA-01, BA-02, BA-03 | auto | Render Revenue with "Last 30 days"; then 1520 without a format. | "Revenue", "Last 30 days" and "€128,400" in large type; "1,520". |
| T-02 | BA-04 | auto | Render in euros with the language `de`; then with the compact notation. | "128.400 €"; "128K". |
| T-03 | BA-05, BA-06 | auto | Render with the change +4.2% and "vs last month". | A small pill TrendIndicator "Revenue increased by 4.2%" below the value, then "vs last month". |
| T-04 | BA-07, BA-08 | auto | Render with eight recent values; then in a 12rem space. | A Sparkline "Revenue: from … to …" at the end of the value line; below the value in the narrow card. |
| T-05 | BA-09, BA-10 | auto | Render with the goal 150,000 and the target 140,000. | A Meter "Goal" at the bottom, with the value 128,400 of 150,000. |
| T-06 | BA-11, BA-12, BA-13 | auto | Render with a link and click the description. | The linked page opens; the card has one link, the name. |
| T-07 | BA-14, BA-15 | auto | Render loading without a value; set the value and end loading. | Busy, a placeholder, a hidden "Loading" and no parts; then the value and the parts, not busy. |
| T-08 | BA-16, BA-17 | auto | Call `setValue`, `setTrend`, `setStatus`, `setSparkline`, `setComparison`, then `setTrend(null)`. | Each change shows in place; the Meter follows the value; the TrendIndicator is removed. |
| T-09 | BA-18 | auto | Render the default and the compact look. | The compact card has a smaller value and less space. |
| T-10 | BA-19 | auto | Render every part with `headingLevel:2`. | An article named "Revenue" by an h2; the texts in the order name, value, recent values, change, comparison, goal. |
| T-11 | LABEL_REQUIRED, INVALID_VALUE | auto | Render without a label; with the value "x"; render loading without a value and call `setLoading(false)`. | Nothing rendered and `[LABEL_REQUIRED]`; nothing rendered and `[INVALID_VALUE]`; `[INVALID_VALUE]` and the card stays loading. |
| T-12 | OPTION_IGNORED, PART_FAILED | auto | Render a trend with its own `id`; then a sparkline with one value. | `[OPTION_IGNORED]` and the trend gets the card's id; `[PART_FAILED]` and the card without the Sparkline. |
| T-13 | BA-20 | auto | Render with the prefix "$", a Sparkline and a Meter; then 1520 with the suffix " pcs". | "$" before "128,400", also in the Sparkline and the Meter ("$128,400 / $150,000"); "1,520 pcs". |
| T-14 | BA-21, BA-22 | auto | Render `AT_RISK` with a TrendIndicator and a Meter; then with a Meter only. | The TrendIndicator shows "At risk"; the Meter keeps only the amber bar and does not say the status; without a TrendIndicator the Meter shows "At risk". |
| T-15 | BA-23, BA-24, BA-25 | auto | Render every part with `showSparkline:false`; hide the TrendIndicator; show the Sparkline; show the TrendIndicator. | No Sparkline; the status moves to the Meter; the Sparkline appears; the status moves back to the TrendIndicator. |
| T-16 | BA-26 | auto | Render a linked card with `ON_TARGET` and `trend.showStatusText:false`. | `[OPTION_IGNORED]`; "On target" next to the shape. |

## Instructions for AI tools

- Treat the README as the contract and this file as its proof: a change of behaviour changes the README line, this plan and `tests/components/KPIcard.test.mjs` in the same change.
- A new Business analysis line gets the next free code (never reuse or renumber a code) and at least one case here; a new callback or error label also gets a case.
- KPIcard uses TrendIndicator, Sparkline and Meter: after any change, run `npm run test:components KPIcard trendIndicator sparkline meter` and `npm test`.
- To fix a bug: first add a case (or a step to a case) that fails because of the bug, then fix the component, then run the tests and `npm run check`; keep the case.
- Every case is **auto**. What a script cannot judge (the look and screen readers) is not a case: its codes go in a "Not tested automatically" line, and the checks are left to the people who use the library.
