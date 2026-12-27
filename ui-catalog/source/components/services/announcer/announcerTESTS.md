# Announcer — test plan

This plan proves the Announcer README. Every Business analysis line (its hidden code, e.g. `BA-03`) and every error label is covered by at least one case below; `npm run coverage` checks that nothing is missing. Cases marked **auto** run with `npm run test:components announcer`. Announcer is a service: the cases call it with a live region made for the test and check the region's text.

## Test cases

| ID | Covers | Kind | Steps | Expected result |
| --- | --- | --- | --- | --- |
| T-01 | BA-01, BA-02 | auto | Add a `role="status"` region; announce "Copied", then "Failed". | The region reads "Copied", then "Failed"; `true` each time; nothing else in the page changed; no console message. |
| T-02 | BA-03 | auto | Announce "Copied" three times in a row. | "Copied", "Copied" with a no-break space, "Copied": each time the text changes. |
| T-03 | BA-04 | auto | Announce "Copied", then `''`, then `null`. | The region is empty after the second and the third call. |
| T-04 | BA-05, REGION_REQUIRED | auto | Announce into `null` and into a text that is not an element. | `false` each time, with one `REGION_REQUIRED` error each; the page is unchanged. |

## Instructions for AI tools

- Treat the README as the contract and this file as its proof: a change of behaviour changes the README line, this plan and `tests/components/announcer.test.mjs` in the same change.
- A new Business analysis line gets the next free code (never reuse or renumber a code) and at least one case here; a new error label also gets a case.
- Components that use Announcer: after any change, run their component tests too.
