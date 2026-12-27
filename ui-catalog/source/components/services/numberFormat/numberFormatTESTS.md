# NumberFormat — test plan

This plan proves the NumberFormat README. Every Business analysis line (its hidden code, e.g. `BA-04`) and every error label is covered by at least one case below; `npm run coverage` checks that nothing is missing. Cases marked **auto** run with `npm run test:components numberFormat`. NumberFormat is a service: the cases call its functions and check what they return.

## Test cases

| ID | Covers | Kind | Steps | Expected result |
| --- | --- | --- | --- | --- |
| T-01 | BA-01, BA-02 | auto | Call `resolveNumberLocale()` with "de"; set the page language to "fr" and call it without a language; remove the page language and call it again. | "de"; "fr"; `undefined`. |
| T-02 | BA-03, BA-04 | auto | Call `checkNumberFormat()` with `{ maximumFractionDigits:1 }`, with nothing, with `{ style:'money' }` and with a text. | A copy of the options (not the same object); `{}`; `null`; `null`; no console message. |
| T-03 | BA-05, BA-06 | auto | Write 1234.5 in English and German, 1234.5 as euros in German, 0.256 as a percent with one decimal, and "42" given as text. | The same texts as `Intl.NumberFormat` gives for these options; "42"; no console message. |
| T-04 | BA-07, INVALID_VALUE | auto | Write `NaN`, `Infinity`, "abc" and `null`. | `''` each time, with one `INVALID_VALUE` warning each. |
| T-05 | BA-08, INVALID_OPTION | auto | Write 1234.5 in English with `{ style:'money' }`. | "1,234.5" (the plain format), with one `INVALID_OPTION` warning. |

## Instructions for AI tools

- Treat the README as the contract and this file as its proof: a change of behaviour changes the README line, this plan and `tests/components/numberFormat.test.mjs` in the same change.
- A new Business analysis line gets the next free code (never reuse or renumber a code) and at least one case here; a new error label also gets a case.
- Components that use NumberFormat: after any change, run their component tests too.
