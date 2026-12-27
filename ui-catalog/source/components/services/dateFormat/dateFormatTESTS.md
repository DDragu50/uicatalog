# DateFormat — test plan

This plan proves the DateFormat README. Every Business analysis line (its hidden code, e.g. `BA-05`) and every error label is covered by at least one case below; `npm run coverage` checks that nothing is missing. Cases marked **auto** run with `npm run test:components dateFormat`. DateFormat is a service: the cases call its functions in a fresh page each (so the page-wide setting starts empty) and check what they return.

## Test cases

| ID | Covers | Kind | Steps | Expected result |
| --- | --- | --- | --- | --- |
| T-01 | BA-01, BA-02, BA-06, BA-07 | auto | Without any setting, write 2026-08-12 as a date; then, in a new page, set US and write it again; read the settings. | "12 Aug 26" (EU); after the US setting "Aug 12, 26"; the settings are `{ format:'US' }`, frozen; `setDateDefaults()` returned `true`; no console message. |
| T-02 | BA-03, INVALID_OPTION | auto | Set the format "German"; write a date with the type "YEAR". | `INVALID_OPTION` for `format` (EU kept) and for `type` (DATE used); the date in EU. |
| T-03 | BA-04, BA-05, SETTINGS_ALREADY_IN_USE | auto | Set ISO, then US; in a new page, write a date, then set US. | Both late calls return `false` with `SETTINGS_ALREADY_IN_USE`; the first format stays (ISO; EU in the second page). |
| T-04 | BA-07 | auto | For each type, each format, the short and long forms and the three display modes, write sample values and periods with DateFormat and with Calendar's `formatCalendarValue()` (same options, fixed reference time). | The same text every time. |
| T-05 | BA-08 | auto | Write an empty value, an invalid date (2026-02-30), a wrong kind (a time as a date) and an empty period. | `''` each time; no console message. |
| T-06 | BA-09, BA-10 | auto | Set EU; write a date with `dateFormat:'iso'`; call `resolveDateFormat('us')`, `resolveDateFormat(null)` and `resolveDateFormat('XX')`. | "2026-08-12"; "US", "EU", and "EU" with `INVALID_OPTION`. |
| T-07 | BA-11, BA-12 | auto | Write a date in the long form, a date and time relative to a reference time two hours later, both texts, the week 2026-W33 short and long, and a month in German. | "12 August 2026"; "2 hours ago"; "12 Aug 26, 14:30 (2 hours ago)"; "W33 26" and "Week 33, 2026"; the browser's German short month name followed by "26". |

## Instructions for AI tools

- Treat the README as the contract and this file as its proof: a change of behaviour changes the README line, this plan and `tests/components/dateFormat.test.mjs` in the same change.
- A new Business analysis line gets the next free code (never reuse or renumber a code) and at least one case here; a new error label also gets a case.
- T-04 keeps DateFormat and Calendar in step; components that use DateFormat: after any change, run their component tests too.
