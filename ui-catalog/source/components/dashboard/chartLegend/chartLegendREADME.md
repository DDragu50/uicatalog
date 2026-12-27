# ChartLegend

## For business

### Overview

ChartLegend is the legend of a chart: one button per series, with its mark (colour, point shape and line type) and its name. The reader uses it to choose what the chart shows: in a bar chart, which series are shown; in a line chart, which series are emphasised (up to four), the others staying as grey context lines. It can also only name the colours, as a plain list. It sits under the chart in rows, or beside it, one item per line. Typical uses: BarChart, PercentBarChart, LineChart, PieChart and RadarChart.

### When to use

- Use it with a chart of two series or more, so every colour is named and the reader can choose what to compare.
- A chart of one series needs no legend: its title names it.

### Key features

- One button per series: its mark in its colour, and its name. The mark combines a point shape (filled square, circle, triangle or diamond; the same four empty; a cross; or none) and a line type (solid, dotted, dashed, or none), so a chart can tell many series apart by colour, shape, fill and line.
- Three modes: TOGGLE (a series is shown or hidden), HIGHLIGHT (a series is emphasised or stays as context) and STATIC (a list that only names the colours).
- Two selection styles, without fading: MARK (a selected series shows its colour, an unselected one a thin grey line) and CHIP (the same, and a selected series has a border and a check after its name).
- Two orientations: HORIZONTAL (rows that wrap, from the start) and VERTICAL (one item per line, mark then name; two columns when the list is taller than the chart).
- Long names are cut with "…" (24 characters by default); the full name shows in a tooltip and is read by screen readers.
- At least one series stays selected; a maximum can be set (four by default in HIGHLIGHT); the other buttons wait until one is unselected.
- The chart can change the look of the items, e.g. give an emphasised line its colour and shape.

### Dependencies

| Dependency | Needed when | Purpose |
| --- | --- | --- |
| Design system (`design-system.css`) | Always | Colours, sizes and typography. |
| ChartLegend styles (`chartLegend.css`) | Always | Buttons and marks. |
| Tooltip component and `tooltip.css` | A name is cut (loaded by the legend's code) | The full name on hover and focus. |
| Font Awesome (solid icons) | `selectionStyle` is `CHIP` | The check. |

### Not included

ChartLegend does not draw or hide anything in the chart: it reports the choice (`onSelectionChange`) and the chart reacts. The colours and shapes come from the chart.

## For designers

### Structure

```text
div#{id}.ui-chart-legend.ui-chart-legend-{toggle|highlight}.ui-chart-legend-{horizontal|vertical}.ui-chart-legend-style-{mark|chip}   role="group", aria-label "Series"
└── button.ui-chart-legend-item  aria-pressed (one per series; aria-disabled when it cannot change)
    ├── span.ui-chart-legend-mark.ui-chart-legend-mark-{shape|off} > svg   (colour from the chart; off: unselected; with a line: .ui-chart-legend-with-line;
    │                                                                       any line in the legend: the root has .ui-chart-legend-has-lines)
    ├── span.ui-chart-legend-name  "Online"                       (cut: aria-hidden, data-tooltip, then span.ui-chart-legend-visually-hidden)
    └── span.ui-chart-legend-check.fa-solid.fa-check             (CHIP)
ul#{id}.ui-chart-legend.ui-chart-legend-static… > li.ui-chart-legend-item (mark, name)   (STATIC)
div.ui-chart-legend-tooltip-host                                  (after the legend, when a name is cut)
```

HORIZONTAL: the items sit in rows that wrap, from the start; names are not cut by the width (only by `maxLabelLength`). VERTICAL: one item per line, the mark then the name; two columns, filled top to bottom, when the list would be taller than the height the chart gives. A selected item shows its mark in its colour; an unselected one shows a thin grey line; the names keep the text colour. CHIP: a selected item also has a rounded border and a check after its name; the check's space is kept on every item, so nothing moves.

### Visual options

| Option | Values | CSS class or attribute |
| --- | --- | --- |
| Mode | Toggle, highlight, static | `ui-chart-legend-toggle`, `ui-chart-legend-highlight`, `ui-chart-legend-static` |
| Orientation | Rows, one per line (one or two columns) | `ui-chart-legend-horizontal`, `ui-chart-legend-vertical`, `ui-chart-legend-two-columns` |
| Selection style | Mark, chip | `ui-chart-legend-style-mark`, `ui-chart-legend-style-chip` |
| Point shape | Square (sharp corners, never rounded, so it is not mistaken for the circle), circle, triangle, diamond; the same four empty; cross; none (line only) | `ui-chart-legend-mark-square`, `-circle`, `-triangle`, `-diamond`, `-empty-square`, `-empty-circle`, `-empty-triangle`, `-empty-diamond`, `-cross`, `-line` |
| Line type | Solid, dotted, dashed (the mark twice as wide, the shape in its middle) | `ui-chart-legend-with-line`, `ui-chart-legend-line-type-solid`, `-dotted`, `-dashed` |
| Marks aligned | With any line mark: every mark as wide as a line mark, drawn at its end, so the names line up | `ui-chart-legend-has-lines` |

### States

| State | Look | Attribute |
| --- | --- | --- |
| Selected | Its mark in its colour; CHIP: a border and a check. | `aria-pressed="true"` |
| Not selected | A thin grey line instead of the mark; the name keeps its colour. | `aria-pressed="false"` |
| Cannot change | The last selected item, or the others when the maximum (more than one) is selected. | `aria-disabled="true"` |
| Hover | A grey background. | `:hover` |
| Focus | The focus ring. | `:focus-visible` |

### Styling contract

`chartLegend.css` has three parts, marked in the stylesheet. Restyle by writing the same selector with a new value in your own stylesheet, inside `@layer overrides` (preferred: library updates keep your changes), or by changing a value in your copy of the stylesheet. After each token come the parts it styles, named by their class without `ui-chart-legend-` (as in Structure), with the option or state in brackets (joined by “+” when they apply together). Text uses the typography roles of `design-system.css`; border sides are physical (top, right, bottom, left).

**1. Appearance — change freely** (colours, type, borders, corners, motion: only the look changes)

- Colours
  - `--c-text`: item, check
  - `--c-muted`: mark (off), item (chip + selected)
  - `--c-surface-hover`: item (hover)
  - `--c-chart-context`: mark (no colour given)
  - `--c-surface`: shape-empty (inside)
- Typography
  - `--font-ui`: item
  - `--fs-caption`: item, check
  - `--fw-ui`: item
  - `--lh-compact`: item
- Borders and corners
  - `--border-thin`: item
  - `--radius-xs`: item
  - `--radius-pill`: item (chip)
- States and motion
  - `--transition-1`: item

**2. Dimensions — change with care** (sizes and spacing: the component keeps working, its size changes)

- Spacing
  - `--space-sm-1`: legend, item
  - `--space-sm-2`: legend, item
  - `--space-sm-3`: item (chip)
  - `--space-sm-1`, `--space-md-1`: legend (vertical)
- Sizes
  - `--chart-swatch-size`: mark

**3. Structure — don't change** (layout, behaviour, states, accessibility)

- States and motion
  - `--focus-outline`: item (focus)
  - `--focus-offset`: item (focus)
- Accessibility
  - `--sr-only-size`: visually-hidden

## For AI-assisted development

### Instructions

- Read this README before writing code. Import only from `chartLegendIndex.js`.
- Pass one item per series, in the chart's order, with the colour the chart uses (a CSS value such as `var(--c-chart-1)`) and its mark.
- React in `onSelectionChange`: show or hide (TOGGLE), or emphasise (HIGHLIGHT) the series in `selectedIndexes`; update the look of the items with `setItems()` when it depends on the choice.
- Use `mode:'STATIC'` when the reader has nothing to choose (a key of colours).
- To tell many series apart, a suggested strategy (not a rule): identity by colour and shape together (filled shapes in the six chart colours, then the same colours with empty shapes); meaning by line type (e.g. solid for actual values, dotted for a forecast, dashed for a target); filled and empty for two families (this year, last year); grey for context; status colours never for identity. The showcase examples show these combinations.
- With `orientation:'VERTICAL'` beside a chart, call `setMaxHeight()` with the height of the drawing whenever it changes, so a long list goes in two columns.
- Give each legend a unique, DOM-safe `id` and call `destroy()` before rendering into the same container again.

### Safety

- Texts are displayed as text; do not pass HTML. Colours are written into a style attribute: pass only CSS values of your own.

### Example prompts

```text
Under the line chart, add a ChartLegend in HIGHLIGHT mode for the 12 cities, with Bucharest emphasised.
```

## For developers

### Business analysis

> **Component**: the ChartLegend itself. **Consumer**: the developer who configures the ChartLegend (usually a chart component). **User**: the person who reads the chart.

**Items**

- Consumer provides the series: a name, a colour and a mark for each. <!-- BA-01 -->
  - Component displays one button per series, with its mark in its colour and its name. <!-- BA-02 -->
- Consumer chooses the mode: show or hide series, or emphasise series (optional, show or hide by default). <!-- BA-03 -->
- Consumer chooses the series selected at the start and the maximum (optional: all, or the first in HIGHLIGHT; four in HIGHLIGHT). <!-- BA-04 -->
- Consumer chooses series that stay selected (optional, none by default). <!-- BA-22 -->
- Consumer chooses what a click does at the maximum: nothing (the other buttons wait, disabled) or the new series replaces the oldest selected one that is not locked (optional, nothing by default). <!-- BA-24 -->
  - Component keeps those series selected: their buttons are disabled, and clicking them changes nothing. <!-- BA-23 -->

**Choice**

- User clicks a button. <!-- BA-05 -->
  - Component selects or unselects the series and reports the choice. <!-- BA-06 -->
  - Component keeps at least one series selected, and at most the maximum; the buttons that cannot change are disabled. With a maximum of one, the selection moves to the clicked series. <!-- BA-07 -->
  - Component displays a selected series with its mark in its colour, and an unselected one with a thin grey line, without fading; in the chip style, a selected series also has a border and a check after its name. <!-- BA-08 -->
- Consumer provides a new selection or a new look of the items (e.g. the colour and shape of an emphasised series). <!-- BA-09 -->
  - Component keeps the keyboard focus on the same button. <!-- BA-10 -->

**Layout and names**

- Consumer chooses the orientation: rows, or one item per line (optional, rows by default). <!-- BA-12 -->
  - Component displays the items in rows that wrap from the start, or one per line with the mark before the name. <!-- BA-13 -->
  - Component keeps the names lined up: with a line mark in the legend, every mark is as wide as a line mark and drawn at its end. <!-- BA-25 -->
  - Component displays the items in two columns when one column would be taller than the height the consumer provides (the chart's drawing). <!-- BA-14 -->
- Consumer chooses how a selection shows: the mark, or a chip with a border and a check (optional, the mark by default). <!-- BA-15 -->
- Consumer chooses a legend that only names the colours, without choices. <!-- BA-16 -->
  - Component displays a list of marks and names, without buttons. <!-- BA-17 -->
- Consumer chooses the longest name shown (optional, 24 characters by default). <!-- BA-18 -->
  - Component displays a longer name cut with "…", the full name in a tooltip on hover and focus, and announces the full name to screen readers. <!-- BA-19 -->

**Marks**

- Consumer chooses the mark of each item: its colour, its point shape (filled, empty, cross or none) and its line type (solid, dotted, dashed or none), in any combination. <!-- BA-20 -->
  - Component displays the point shape in the colour (an empty shape as an outline with the surface inside, the square with sharp corners) and, with a line type, a short line of that type across the mark with the shape in its middle. <!-- BA-21 -->

**Screen readers**

- Component exposes a named group of toggle buttons; each says whether it is selected. <!-- BA-11 -->

### Contracts

**Contracts:** Styling: three parts (Styling contract) · Form field: no · Actions: yes (toggle buttons) · Shared behaviour: yes, additions under Accessibility

### Public API

```js
import { renderChartLegend, DEFAULT_CHART_LEGEND_CONFIG, CHART_LEGEND_MODES, CHART_LEGEND_SHAPES, CHART_LEGEND_ORIENTATIONS, CHART_LEGEND_SELECTION_STYLES, CHART_LEGEND_WHEN_FULL, CHART_LEGEND_MAX_LABEL_LENGTH, CHART_LEGEND_LINES } from './chartLegendIndex.js';

const legend = renderChartLegend(container, config, onSelectionChange); // null after a developer error
```

| Member | Returns | Description |
| --- | --- | --- |
| `id` | string | The configured id. |
| `getElement()` | Element | The legend element. |
| `getSelected()` | number[] | The selected positions. |
| `setSelected(selected)` | — | Changes the selection; `onSelectionChange` does not fire. |
| `setItems(items)` | — | Replaces the items (as many as before: names, colours, marks). |
| `setMaxHeight(height)` | — | VERTICAL: the height in pixels (e.g. the chart's drawing) above which the items go in two columns; `null`: one column. |
| `destroy()` | — | Destroys the Tooltip, clears the container. |

### Configuration

| Parameter | Type | Default | Allowed values / format | Applies when | Usage / description |
| --- | --- | --- | --- | --- | --- |
| `id` | string | — | Starts with a letter; letters, digits, `_ : . -`; unique in the document | Always | Required. |
| `label` | string | `'Series'` | Text | Always | The name of the group, read by screen readers. |
| `items` | array | — | `{ name, color?, shape?, line? }`, at least one | Always | Required. `color`: a CSS value (empty: grey); `shape` (`CHART_LEGEND_SHAPES`): `SQUARE` (default), `CIRCLE`, `TRIANGLE`, `DIAMOND`, `EMPTY_SQUARE`, `EMPTY_CIRCLE`, `EMPTY_TRIANGLE`, `EMPTY_DIAMOND`, `CROSS`, or `LINE` (no point); `line` (`CHART_LEGEND_LINES`): `SOLID`, `DOTTED`, `DASHED`, or none (`LINE` alone is solid). |
| `mode` | string | `'TOGGLE'` | `TOGGLE`, `HIGHLIGHT`, `STATIC` | Always | `TOGGLE`: the selected series are shown; `HIGHLIGHT`: they are emphasised; `STATIC`: a list that only names the colours (no selection). |
| `orientation` | string | `'HORIZONTAL'` | `HORIZONTAL`, `VERTICAL` | Always | Rows that wrap, or one item per line (two columns with `setMaxHeight()`). |
| `selectionStyle` | string | `'MARK'` | `MARK`, `CHIP` | `TOGGLE`, `HIGHLIGHT` | `MARK`: the mark of a selected item, a thin grey line otherwise. `CHIP`: also a border and a check on a selected item. |
| `maxLabelLength` | number | `24` | Integer, 4 or more | Always | Longer names are cut with "…"; the full name is in a tooltip. |
| `selected` | array | all (TOGGLE) / `[ 0 ]` (HIGHLIGHT) | Positions of items, 1 to `maxSelected` | Always | The series selected at the start. |
| `maxSelected` | number | all (TOGGLE) / `4` (HIGHLIGHT) | Integer, 1 or more | Always | The most series selected at once. With 1, a click moves the selection. |
| `whenFull` | string | `'BLOCK'` | `BLOCK`, `REPLACE_OLDEST` | `TOGGLE`, `HIGHLIGHT` | At the maximum (more than 1): `BLOCK`, the unselected buttons are disabled; `REPLACE_OLDEST`, a click selects the series and unselects the oldest selected one that is not locked. |
| `locked` | array | `[]` | Positions of items, at most `maxSelected` | `TOGGLE`, `HIGHLIGHT` | Series that are always selected (e.g. the reference set of a chart): their buttons are disabled; they count towards `maxSelected`. |

### Callbacks

| Callback | Arguments | Fires when | Does not fire when |
| --- | --- | --- | --- |
| `onSelectionChange` | `({ index, selected, selectedIndexes }, instance)` | The user selects or unselects a series. | `setSelected()`, a click on a disabled button, initial render. |

### Errors

ChartLegend has no user errors of its own. Developer errors prevent rendering; warnings are logged and rendering continues. Console format: `ChartLegend "id" [LABEL]: message`.

| Label | Severity | Cause |
| --- | --- | --- |
| `CONTAINER_REQUIRED` | error | No container passed. |
| `ID_REQUIRED` | error | `id` is empty. |
| `UNSAFE_ID` | error | `id` is not DOM-safe. |
| `DUPLICATE_ID` | error | An element with the same id already exists in the document. |
| `ITEMS_REQUIRED` | error | `items` is not a list of at least one `{ name }` (also in `setItems()`, which also needs as many items as before; the items then stay). |
| `INVALID_SELECTION` | warning | `selected` is empty, too long or names positions that do not exist; the default (or, in `setSelected()`, the current selection) is used. |
| `INVALID_OPTION` | warning | Invalid `mode`, `orientation`, `selectionStyle`, `maxLabelLength`, `maxSelected`, `whenFull`, `locked` (no locked item), item `shape` or item `line`; the default (no line) is used. |

### Accessibility

- The legend is a group named by `label`; each item is a toggle button (`aria-pressed`) named by the series; a button that cannot change has `aria-disabled="true"` and stays reachable, so the reader learns why.
- The marks are hidden from screen readers; the colour is never the only cue (the name is written, the state is in `aria-pressed`, an unselected item has a line instead of its mark, and CHIP adds a check).
- STATIC is a list named by `label` (no buttons, nothing to choose).
- A cut name is hidden from screen readers and followed by the full name in hidden text; the Tooltip shows it on hover and focus.
- After a change the focus stays on the same button. The marks keep their colours in forced-colours mode.

### Examples

```js
const legend = renderChartLegend(host,{ id:'sales-legend', items:[ { name:'Online', color:'var(--c-chart-mono-1)' }, { name:'Stores', color:'var(--c-chart-mono-2)' } ] },
    change => chart.showSeries(change.selectedIndexes));

renderChartLegend(cityHost,{ id:'cities', mode:'HIGHLIGHT', selectionStyle:'CHIP', orientation:'VERTICAL', selected:[ 0 ], items:[ { name:'Bucharest', color:'var(--c-chart-1)', shape:'CIRCLE' }, { name:'Cluj', shape:'LINE' } ] });
```

### Files

| File | Responsibility |
| --- | --- |
| `chartLegendIndex.js` | Public entry point; the only import surface. |
| `chartLegendConfig.js` | Defaults, normalization of items and selection, developer validation. |
| `chartLegendComponent.js` | Selection with its limits, keyboard focus, two columns, Tooltip for cut names, updates. |
| `chartLegendHTML.js` | Group or list, buttons, marks, cut names, check. |
| `chartLegendErrors.js` | Developer error and warning catalog. |
| `chartLegend.css` | Presentation. |
| `chartLegendTESTS.md` | Test plan: the cases that prove this README (automatic ones in `tests/components/chartLegend.test.mjs`). |
