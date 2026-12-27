# ChartColors — test plan

This plan proves the ChartColors README. Every Business analysis line (its hidden code, e.g. `BA-03`) and every error label is covered by at least one case below; `npm run coverage` checks that nothing is missing. Cases marked **auto** run with `npm run test:components chartColors`. ChartColors is a service: the cases call its functions and check what they return; there is nothing to render.

## Test cases

| ID | Covers | Kind | Steps | Expected result |
| --- | --- | --- | --- | --- |
| T-01 | BA-01, BA-02 | auto | Call `chartPalette()` with 1, 2, 3, 4, 5 and 6. | 1–3: the first `--c-chart-mono-*` tokens (Support 1 steps); 4–6: the first `--c-chart-*` tokens (Support 1 and Support 3 alternating); each list as long as the count, frozen; no console message. |
| T-02 | BA-03, INVALID_COUNT | auto | Call `chartPalette()` with 0, 9, 2.6 and "many". | 1, 6, 3 and 1 tokens; one `INVALID_COUNT` warning per call. |
| T-03 | BA-04, BA-05 | auto | Call `parseColorTokens()` with two token names, with `var()` forms, with a literal colour, with one entry, with seven entries, with something that is not a list, and with `{ min:1, max:4 }` and one entry. | Token names without `var()`, frozen; `null` for the literal colour, too few, too many and not a list; the single entry accepted with the own limits; no console message; the given list is unchanged. |
| T-04 | BA-06, BA-07 | auto | Call `chartPalette()` with 1 to 4 and `{ from:'SUPPORT_2' }`, and with 2 and `{ from:'red' }`. | The first 1 to 4 steps of Support 2 (`--c-chart-support2-1` …), from step 1; `--c-chart-red-1`, `--c-chart-red-2` (any case accepted); frozen; no console message. |
| T-05 | BA-08, BA-09 | auto | Call `chartPalette()` with 6 and `{ from:[ 'SUPPORT_1', 'GREEN' ] }`, with 6 and three sources, with 6 and four sources. | The steps in the order of `CHART_MIX_ORDERS` for 2, 3 and 4 sources; no console message. |
| T-06 | BA-10, INVALID_COUNT | auto | Call `chartPalette()` with 6 and one source, and with 8 and two sources. | 4 and 6 tokens; one `INVALID_COUNT` warning per call. |
| T-07 | BA-11, BA-12, INVALID_OPTION | auto | Call `chartPalette()` with 3 and `{ from:'PURPLE' }`, with `[ 'RED', 'RED' ]`, and with five sources. | The default palette of 3 (`--c-chart-mono-*`); one `INVALID_OPTION` warning per call. |
| T-08 | BA-13 | auto | In the test page, read the computed colour of every step in the light and the dark theme. | Every step is a colour (the tokens exist in both themes) and differs between the themes. The checks themselves (visible 1.5:1, grey-scale, colour-blindness on 4,160 lists) run in `npm run test:tools` (`tests/tools/chartColors.test.mjs`). |
| T-09 | BA-14, BA-15 | auto | Call `chartSafeCount()` with nothing, 'blue', [ SUPPORT_3, SUPPORT_1 ], [ PRIMARY, SUPPORT_2 ], [ PRIMARY, RED, AMBER ]; count `CHART_PAIR_SAFE_COUNTS`. | 6, 4, 6, 3, null; 28 pairs; no console message. |
| T-10 | BA-16, BA-17, INVALID_LEVEL_SOURCE | auto | Call `chartLevelColors()` with 'support 2', 'GREEN', 'RED'; read `CHART_LEVEL_SOURCES`. | Support 2's steps 2 and 3 with red's 1 and 2; null twice with INVALID_LEVEL_SOURCE; [ PRIMARY, SUPPORT_1, SUPPORT_2, BLUE ]. |

## Instructions for AI tools

- Treat the README as the contract and this file as its proof: a change of behaviour changes the README line, this plan and `tests/components/chartColors.test.mjs` in the same change.
- A new Business analysis line gets the next free code (never reuse or renumber a code) and at least one case here; a new error label also gets a case.
- Charts that use ChartColors: after any change, run their component tests too.
