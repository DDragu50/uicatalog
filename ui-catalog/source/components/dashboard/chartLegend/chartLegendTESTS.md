# ChartLegend — test plan

This plan proves the ChartLegend README. Every Business analysis line (its hidden code, e.g. `BA-07`), every callback and every error label is covered by at least one case below; `npm run coverage` checks that nothing is missing. Cases marked **auto** run with `npm run test:components chartLegend` (code: `tests/components/chartLegend.test.mjs`). What a script cannot judge (the look in each theme and direction, real devices, screen readers) is not tested here: see TESTING.md, "Your own checks".

The shared contract test (`npm test`) already proves, for every component, rendering and `destroy()`, that no callback fires without a user action, and the labels `CONTAINER_REQUIRED`, `ID_REQUIRED`, `UNSAFE_ID`, `DUPLICATE_ID` and `INVALID_OPTION`; they are not repeated here.

The test data: "Online" (first chart colour) and "Stores" (second), unless a case says otherwise.

## Test cases

| ID | Covers | Kind | Steps | Expected result |
| --- | --- | --- | --- | --- |
| T-01 | BA-01, BA-02, BA-03, BA-04 | auto | Render two items; then five items in HIGHLIGHT mode with circle, triangle and line marks. | Two buttons with a square in each colour and the names, both selected; HIGHLIGHT: only the first selected with its circle, the others a thin grey line; the square has sharp corners. |
| T-02 | BA-05, BA-06, BA-08, onSelectionChange | auto | Click "Stores". | Unselected: a thin grey line instead of its square, not faded, its name in the text colour; reported (`onSelectionChange` with the instance). |
| T-03 | BA-07 | auto | Unselect "Stores", click "Online"; in HIGHLIGHT with `maxSelected:2`, select two; with `maxSelected:1`, click "C". | "Online" cannot be unselected (disabled, not reported); with two selected the others are disabled; with one, the selection moves to "C" and is reported. |
| T-04 | BA-09, BA-10 | auto | Focus "Stores", press Space; call `setItems` with new colours and `setSelected([0, 1])`; `setSelected([1])`. | The focus stays on "Stores"; the new colours; the new selection, not reported. |
| T-05 | BA-11 | auto | Render two items. | A group named "Series" of toggle buttons named "Online" and "Stores", the marks hidden. |
| T-06 | ITEMS_REQUIRED, INVALID_SELECTION | auto | Render without items; with `selected:[ 5 ]`; call `setItems` with one item. | Nothing rendered and `[ITEMS_REQUIRED]`; `[INVALID_SELECTION]` and both selected; `[ITEMS_REQUIRED]`, the items stay. |
| T-07 | BA-12, BA-13, BA-14 | auto | Render ten items with `orientation:'VERTICAL'` in 40rem; call `setMaxHeight(100)`, then `setMaxHeight(null)`; render ten items HORIZONTAL. | One item per line, the mark before the name; taller than 100px: two columns filled top to bottom; no limit: one column; HORIZONTAL: rows that wrap from the start. |
| T-08 | BA-15 | auto | Render with `selectionStyle:'CHIP'`; click "Stores". | Selected: a border and a check; unselected: no border, no check, the same width, a thin grey line. |
| T-09 | BA-16, BA-17 | auto | Render with `mode:'STATIC'`; click "Stores". | A list named "Series", no buttons, each colour then its name; the click does nothing. |
| T-10 | BA-18, BA-19 | auto | Render a 39-character name; hover it; then `maxLabelLength:10`. | Cut at 24 characters with "…", the full name for screen readers and in a tooltip on hover; with 10: "Advance A…". |
| T-11 | BA-20, BA-21 | auto | Render STATIC with the nine point shapes in one colour, then Actual (circle, solid), Forecast (empty circle, dotted), Target (`LINE`, dashed) and Context (`LINE`). | Filled shapes in the colour; empty shapes outlined with the surface inside; the cross stroked; solid, dotted and dashed lines; `LINE` without a point; with a line type in the legend, every mark as wide as a line mark. |
| T-12 | BA-22, BA-23 | auto | Render four items HIGHLIGHT, `maxSelected:3`, `locked:[0]`, `selected:[2]`; click the locked item; click "Anna"; unselect "Bob" and "Anna"; `setSelected([3])`; render with `locked:[7]`. | The locked item pressed and disabled; its click changes nothing; it counts towards the maximum ("Carla" waits); it stays when the others are unselected and after `setSelected`; `[7]`: INVALID_OPTION, no locked item. |
| T-13 | BA-24 | auto | Render six items HIGHLIGHT, `maxSelected:3`, `whenFull:'REPLACE_OLDEST'`, `locked:[0]`, `selected:[0,2,1]`; click E, then F; render with `maxSelected:2` (BLOCK). | At the maximum the other buttons stay enabled; E replaces B (the oldest not locked), then F replaces C; reported `[0,4,5]`; BLOCK: the other buttons disabled. |
| T-14 | BA-25 | auto | Render VERTICAL STATIC items: a circle with a solid line, a grey line, a square. | The names start at the same x and the marks end at the same x; `ui-chart-legend-has-lines` on the root. |
