# SizeWatcher — test plan

This plan proves the SizeWatcher README. Every Business analysis line (its hidden code, e.g. `BA-03`) and every error label is covered by at least one case below; `npm run coverage` checks that nothing is missing. Cases marked **auto** run with `npm run test:components sizeWatcher`. SizeWatcher is a service: the cases call it with boxes made for the test, change their size and count the reports.

## Test cases

| ID | Covers | Kind | Steps | Expected result |
| --- | --- | --- | --- | --- |
| T-01 | BA-01, BA-02, BA-03, BA-04, onChange | auto | Watch a 300×100 box; wait two frames; set its width to 200, then 150 in the same frame; wait two frames. | No report at the start; then one report only, `[ { width:150, height:100 } ]` for that box; a function returned; no console message. |
| T-02 | BA-04 | auto | Watch two boxes; change the width of the second only. | One report with the second box only. |
| T-03 | BA-05 | auto | Watch with `dimension:'width'`; change the height; then the width. With `'HEIGHT'`: change the width; then the height. | No report for the other size; one report for the followed one each time. |
| T-04 | BA-06, BA-07 | auto | Watch a box; change its width and stop at once, in the same frame; change it again. | No report at all. |
| T-05 | BA-08, BA-09, TARGET_REQUIRED, CALLBACK_REQUIRED, INVALID_OPTION | auto | Call with `null`, with a text, with no callback; then with `dimension:'DEPTH'` and change the height. | `TARGET_REQUIRED` twice and `CALLBACK_REQUIRED` once (errors), each returning a function; `INVALID_OPTION` (warning) and the height change reported (BOTH). |

## Instructions for AI tools

- Treat the README as the contract and this file as its proof: a change of behaviour changes the README line, this plan and `tests/components/sizeWatcher.test.mjs` in the same change.
- A new Business analysis line gets the next free code (never reuse or renumber a code) and at least one case here; a new error label also gets a case.
- Components that use SizeWatcher: after any change, run their component tests too.
