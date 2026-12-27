# BarChart

## For business

### Overview

BarChart compares values per period with vertical bars, e.g. the monthly sales of up to four channels side by side, chosen from up to twelve. It is built on AxesFrame, so it fits its space without scrolling (the latest periods that fit, with arrows for earlier ones) and can show a target line. Bars above the target get a gold band at their end; with one series the whole bar turns gold. The bar thickness (slim, medium, large) decides how many periods fit. A legend shows or hides series, the values of a period appear on hover and with the keyboard, and a button shows them as a table. The DEVIATION variant shows how far one series is above or below a target (zero without one), e.g. a score for each of 65 companies: each bar starts at the target and goes up or down, in blue on the good side and red on the other.

### When to use

- Use it to compare amounts per period and between a few series (up to five).
- Use PercentBarChart to compare the shares of a whole per period.
- Use the DEVIATION variant to show, item by item, how far a figure is above or below its target.
- Use LineChart for many series, or to follow a trend over many periods.

### Key features

- One to five series side by side, in shades of one colour (up to three) or two colours (four and five).
- Bars of a chosen thickness; thicker bars or more series show fewer periods, without scrolling.
- An optional target, the same for every period or changing by period (one per period, or by ranges of periods, as in LineChart): a dashed line (a dashed step when it changes), and a star in the bar's colour just over each bar above it; the details on hover say how far each value is from the target, as a share of it (as in LineChart: "$74,000, 5.7% above target"), with the star above it.
- Up to 12 series, at most 4 shown at once: the legend chooses them (a new one replaces the one shown longest; one can be pinned).
- Your own colours (`colors`, from ChartColors), as in PieChart and RadarChart.
- A legend (two series or more) whose buttons show or hide a series.
- The values of a period on hover and with the arrow keys; a table of all values.
- DEVIATION: one series, bars from the target up or down, the good side (above by default) in blue, the other in red; `levelPalette` takes the good side from Primary, Support 1, Support 2 or blue; the details say how far above or below.
- For names rather than periods, the frame's pages ("1–18 of 65"), and optional axis titles.
- Months written "Mar'26", numbers in the page's format with an optional text before or after them.

### Dependencies

| Dependency | Needed when | Purpose |
| --- | --- | --- |
| Design system (`design-system.css`) | Always | Chart colours, sizes and typography. |
| ChartColors service | Always (loaded by the chart's code) | The default series colours. |
| NumberFormat service | Always (loaded by the component's code) | The language of the numbers. |
| SizeWatcher service | Legend beside the chart (loaded by the component's code) | Follows the height of the chart (the legend fits it). |
| BarChart styles (`barChart.css`) | Always | Bar colours and the stars. |
| AxesFrame component and `axesFrame.css` | Always (loaded by the chart's code) | Title, periods shown, axes, target, details. |
| ChartLegend component and `chartLegend.css` | Two series or more | The legend. |
| Table component and `table.css` (with its own dependencies) | When the table is shown | The table of values. |
| Button component and `button.css` | Always | The table button (and the AxesFrame buttons). |

### Not included

The app provides the values and the target; the chart does not load data. Stacked bars, horizontal bars and two value axes are not part of BarChart.

## For designers

### Structure

```text
div#{id}.ui-bar-chart
├── div.ui-bar-chart-frame → AxesFrame (figure#{id}-frame; the bars in its marks layer)
│     path.ui-bar-chart-bar.ui-bar-chart-slot-{1–4}                   (one per period and shown series; the series' slot)
│     path.ui-bar-chart-star.ui-bar-chart-slot-{1–4}                  (a bar above the target: a star just over the bar)
│     path.ui-bar-chart-bar.ui-bar-chart-{good|bad}                   (DEVIATION: from the target up or down)
│     path.ui-bar-chart-target                                        (a target that changes: a dashed step over the bars)
├── div.ui-bar-chart-footer
│   ├── div.ui-bar-chart-legend → ChartLegend (TOGGLE; HIGHLIGHT with more series than colours) (two series or more)
│   └── div.ui-bar-chart-view → Button "Show table" / "Show chart"   (tableView)
└── div#{id}-values.ui-bar-chart-table → Table                       (when shown)
```

Bars of one period stand side by side with a thin gap; periods are apart. Bars are rounded at their end. A bar above the target gets a small star in its own colour just over the bar (a bar gap between them), so it shows which series passed the target; the value axis keeps a twentieth more room above the highest value for it (a star that would still leave the drawing stops at its top).

### Visual options

| Option | Values | CSS class or attribute |
| --- | --- | --- |
| Legend | Under the chart, beside it | `ui-bar-chart-legend-side` |
| Thickness | Slim, medium, large | `--chart-bar-slim`, `--chart-bar-medium`, `--chart-bar-large` |
| Colours | `colors`, or shades of one colour (1–3 series) and two colours (4 or more) | `ui-bar-chart-slot-{1–4}` (`--ui-bar-chart-slot-{1–4}` on the root) |
| Above target | A star in the bar's colour just over the bar | `path.ui-bar-chart-star` |
| Variant | Deviation from the target: good side blue (or the `levelPalette` source), other side red | `ui-bar-chart-good`, `ui-bar-chart-bad` |

### States

| State | Look | Attribute |
| --- | --- | --- |
| Series hidden | Its bars are removed; the other bars keep their colours. | ChartLegend `aria-pressed="false"` |
| Table shown | The table in the chart's place and height, scrolling inside; the legend and the drawing hidden; the button says "Show chart". | `ui-bar-chart-table-view`, `aria-expanded="true"` |

### Styling contract

`barChart.css` has three parts, marked in the stylesheet. Restyle by writing the same selector with a new value in your own stylesheet, inside `@layer overrides` (preferred: library updates keep your changes), or by changing a value in your copy of the stylesheet. After each token come the parts it styles, named by their class without `ui-bar-chart-` (as in Structure), with the option or state in brackets (joined by “+” when they apply together). The composed components keep their own styling contracts; the bar sizes are read by the code (below).

**1. Appearance — change freely** (colours, type, borders, corners, motion: only the look changes)

- Colours
  - the slot colours `--ui-bar-chart-slot-1` … `-4` (set on the root from `colors` or ChartColors' default palette): slot-{1–4} (bars and stars)
  - `--c-chart-good-2`: good (DEVIATION; with `levelPalette`, the source's step 2 set on the root as `--ui-bar-chart-good`)
  - `--c-chart-bad-2`: bad (DEVIATION; with `levelPalette`, red's step 2 set on the root as `--ui-bar-chart-bad`)
  - `--c-text`: target (a target that changes)
- Borders
  - `--border-thick`: target (a target that changes)
  - `--space-sm-3`, `--space-sm-2`: target (dashes)

**2. Dimensions — change with care** (sizes and spacing: the component keeps working, its size changes)

- Spacing
  - `--space-md-1`: chart
  - `--space-sm-2`, `--space-md-3`: footer

**3. Structure — don't change** (layout, behaviour, states, accessibility)

No tokens: layout only.

**Used by the code** (read when drawing; change them in `design-system.css` or on the chart)

- `--chart-bar-slim`, `--chart-bar-medium`, `--chart-bar-large`: the bar thickness
- `--chart-bar-gap`: the gap between the bars of a period; the rounding of the bar ends
- `--chart-group-gap`: the space between periods
- `--chart-star-size`: the width of a star (no wider than its bar)

## For AI-assisted development

### Instructions

- Read this README before writing code. Import only from `barChartIndex.js`.
- Pass `categories` (with `xType:'DATE'` for months as `'2026-03'`; other units with `xUnit`) and `series` as `{ name, values }` with one value (or `null`) per category, in the same order.
- Use at most five series; for more, use LineChart or fold the smallest into "Other".
- Pass the unit with `prefix` / `suffix` or `format`; it is used on the axis, in the details and in the table.
- Load the stylesheets of AxesFrame, ChartLegend, Table (and its dependencies), Button and Tooltip with `barChart.css`.
- Give each chart a unique, DOM-safe `id` and call `destroy()` before rendering into the same container again.

### Safety

- Texts are displayed as text; do not pass HTML.

### Example prompts

```text
Show the monthly sales of the last 24 months as a BarChart with two series (Online, Stores), a target of $60,000 and medium bars.
```

## For developers

### Business analysis

> **Component**: the BarChart itself. **Consumer**: the developer who configures the BarChart. **App**: the running application that uses the BarChart; it provides the data. **User**: the person who reads the chart.

**Bars**

- App provides the periods and one to twelve series of values. <!-- BA-01 -->
  - Component displays one bar per period and series, side by side, from zero (below zero for negative values). <!-- BA-02 -->
  - Component displays shades of one colour for up to three series, and two colours for four or more; at most four series at once. <!-- BA-03 -->
- Consumer chooses the thickness of the bars: slim, medium or large (optional, medium by default). <!-- BA-04 -->
  - Component displays fewer periods when the bars need more width, without scrolling (the frame's arrows show the others). <!-- BA-05 -->

**Target**

- App provides a target (optional). <!-- BA-06 -->
  - Component displays a star in the bar's colour just over each bar above the target; the bars keep their colour. <!-- BA-07 -->
- App provides one target per period, or targets by ranges of periods (optional). <!-- BA-38 -->
  - Component displays the target as a dashed step over the bars, compares each bar with its own period's target (stars, DEVIATION), adds the target to the details and the table, and keeps every target in view. <!-- BA-39 -->

**Deviation**

- Consumer chooses the DEVIATION variant, and which side of the target is good (optional, above by default). <!-- BA-18 -->
  - Component displays one bar per item from the target (zero without one) up or down to its value, in blue on the good side and red on the other. <!-- BA-19 -->
- Consumer chooses the good side's colour source for DEVIATION, Primary, Support 1, Support 2 or blue (optional). <!-- BA-36 -->
  - Component displays the good side in that source's colour and the bad side in red, a pair ChartColors keeps apart for every reader. <!-- BA-37 -->
  - Component displays the value axis around the values and the target, with its grid lines. <!-- BA-20 -->
- User hovers over an item, or moves along the items with the arrow keys. <!-- BA-21 -->
  - Component displays the value and how far it is above or below the target, as a share of it ("20, 33% above target"). <!-- BA-22 -->

**Legend**

- Component displays a legend with each series and its colour, when there are two series or more. <!-- BA-08 -->
- User clicks a series in the legend. <!-- BA-09 -->
  - Component hides or shows its bars, keeps the other colours, and reports the change to the app. <!-- BA-10 -->
- App provides more series than colours (four by default). <!-- BA-28 -->
  - Component displays the series chosen at the start (by default the first ones) and lists all of them in the legend, the series not shown with an empty mark. <!-- BA-29 -->
- User clicks a series not shown, with every colour in use. <!-- BA-30 -->
  - Component displays it in the colour of the series shown longest, which it hides (never the pinned one), and reports the change to the app; a shown series keeps its colour. <!-- BA-31 -->
- Consumer chooses a series always shown (optional). <!-- BA-32 -->
  - Component displays it in the first colour, and disables its legend button. <!-- BA-33 -->
- Consumer chooses the colours of the series, two to four colour tokens (optional). <!-- BA-34 -->
  - Component displays the series shown in those colours, as many at once as there are colours. <!-- BA-35 -->

**Values**

- User hovers over a period, or moves along the periods with the arrow keys. <!-- BA-11 -->
  - Component displays the values of the shown series, each with how far above or below the target as a share of it ("$74,000, 5.7% above target", with a star in the series' colour above it), and the target when it changes, beside the tallest bar of the period. <!-- BA-12 -->
- User clicks "Show table" (with the table view). <!-- BA-13 -->
  - Component displays a table of the periods shown and the series shown, in the chart's place; the button then brings the chart back.; when its columns do not fit, the table scrolls sideways with its first column fixed (never cards, no row numbers) <!-- BA-14 -->

**Changes**

- App changes the series, the target or the thickness. <!-- BA-15 -->
  - Component displays the change in place. <!-- BA-16 -->

**Legend**

- Consumer chooses the look of the legend: beside the chart, the chip style, the longest name shown (optional; under the chart, the mark style and 24 characters by default). <!-- BA-23 -->
  - Component displays the legend beside the drawing, one item per line (two columns when it is taller than the drawing), and under the drawing when the space is narrow. <!-- BA-24 -->

**Table view**

- Consumer enables the table view (optional, off by default). <!-- BA-25 -->
  - Component displays a "Show table" button under the chart; without the table view the chart stands alone. <!-- BA-26 -->
  - Component keeps the chart's height for the table, which scrolls inside it both ways, its sideways scrollbar always in view and its column header fixed at its top (a basic table: no sorting), hides the legend and the drawing, and displays "Show chart" to bring the chart back. <!-- BA-27 -->

**Screen readers**

- Component exposes the chart as a figure named by its title, the values by period through the keyboard, the legend as toggle buttons, and the table. <!-- BA-17 -->

### Contracts

**Contracts:** Styling: three parts (Styling contract) · Form field: no · Actions: yes (Button, ChartLegend) · Shared behaviour: yes, additions under Accessibility

### Public API

```js
import { renderBarChart, DEFAULT_BAR_CHART_CONFIG, BAR_CHART_THICKNESSES, BAR_CHART_MAX_SERIES, BAR_CHART_VARIANTS, BAR_CHART_GOOD_WHEN } from './barChartIndex.js';

const chart = renderBarChart(container, config, onSeriesToggle, onRangeChange); // null after a developer error
```

| Member | Returns | Description |
| --- | --- | --- |
| `id` | string | The configured id. |
| `getElement()` | Element | The chart block. |
| `setSeries(series)` | — | Replaces the series (the first ones shown again, as many as colours); invalid series are refused. |
| `setHighlighted(highlighted)` | — | With more series than colours: changes the series shown (1 to as many positions as colours; a pinned series stays); `onSeriesToggle` does not fire. Otherwise `INVALID_OPTION`. |
| `setTarget(target)` | — | Changes or removes (`null`) the target: one number, one number (or `null`) per category, or ranges (as the option). |
| `setThickness(thickness)` | — | Changes the bar thickness. |
| `showTable(shown)` | — | Shows the table (`true`) or the chart (`false`); only with `tableView` (otherwise `INVALID_OPTION`). |
| `destroy()` | — | Destroys the parts, clears the container. |

### Configuration

| Parameter | Type | Default | Allowed values / format | Applies when | Usage / description |
| --- | --- | --- | --- | --- | --- |
| `id` | string | — | Starts with a letter; letters, digits, `_ : . -`; unique in the document | Always | Required. The parts get `{id}-frame`, `{id}-legend`, `{id}-view`, `{id}-table`. |
| `title` | string | — | Text | Always | Required. The name of the chart. |
| `description` | string | `''` | Text | Always | A short line under the title. |
| `headingLevel` | number | `3` | `2`–`6` | Always | Heading level of the title. |
| `categories` | array | — | As in AxesFrame | Always | Required. The periods, oldest first. |
| `xType` | string | `'STRING'` | `STRING`, `NUMBER`, `DATE` | Always | As in AxesFrame: what the x values are; `DATE` with `xUnit` for periods, e.g. months as `'2026-03'` written "Mar'26". |
| `xUnit` | string | `'MONTH'` | `DAY`, `WEEK`, `MONTH`, `QUARTER`, `YEAR` | `xType:'DATE'` | As in AxesFrame. |
| `xFormat` | object | `{}` | Intl.NumberFormat options | `xType:'NUMBER'` | As in AxesFrame. |
| `startAt` | string | `'LAST'` for DATE, else `'FIRST'` | `FIRST`, `LAST` | Always | As in AxesFrame: where the view starts. |
| `step` | string | `'QUARTER'` for DATE, else `'PAGE'` | `QUARTER`, `PAGE` | `movable` | As in AxesFrame: how far the arrows move ("1–18 of 65" for pages). |
| `movable` | boolean | `true` | `true`, `false` | Always | As in AxesFrame: `false` draws the start view only, without arrows. |
| `maxVisible` | number | `0` | Whole number, 0 or more | Always | As in AxesFrame: the most values shown at once. |
| `xTitle` | string | `''` | Text | Always | The title of the category axis, under the drawing. |
| `yTitle` | string | `''` | Text | Always | The title of the value axis, above the drawing. |
| `series` | array | — | 1 to 12 `{ name, values }`, one number or `null` per category | Always | Required. At most 4 are shown at once (as many as `colors`); the legend chooses them. DEVIATION draws the first series only. |
| `colors` | array | `null` | 2 to 4 colour tokens (`'--c-chart-support1-1'` or `'var(--c-chart-1)'`) | Always | The colours of the series shown, in order; as many series are shown at once as there are colours. `null`: shades of one colour for up to three series, two colours for four or more (ChartColors). Choose a mix that ChartColors tells apart for every reader (`chartSafeCount`). |
| `highlighted` | array | the first four | 1 to 4 positions of series (at most as many as colours) | Always | With more series than colours: the ones shown at the start. |
| `pinned` | number | `null` | Position of a series | Always | A series always shown, in the first colour; its legend button is disabled and a new pick never replaces it. With no more series than colours, it behaves like the others. |
| `variant` | string | `'DEFAULT'` | `DEFAULT`, `DEVIATION` | Always | `DEVIATION`: one series, bars from the target up or down, good side blue, other side red. |
| `target` | number or array | `null` | A finite number; one number or `null` per category; or ranges `[ { from, to, value } ]` | Always | The target, as in LineChart: a line, or a dashed step when it changes; a star over each bar above its period's target (DEVIATION: where each bar starts; zero without one). In ranges, `from` and `to` are positions or category values, both included (left out: the first or the last category); a later range wins; a period in no range has no target. |
| `goodWhen` | string | `'ABOVE'` | `ABOVE`, `BELOW` | `DEVIATION` | Which side of the target is good (blue). |
| `levelPalette` | string | `''` | `PRIMARY`, `SUPPORT_1`, `SUPPORT_2`, `BLUE` | `DEVIATION` | The good side from a ChartColors source (its step 2), red staying the bad side (its step 2), as ChartColors `chartLevelColors()` gives them (the sources safe with red for every reader). `''`: the default blue and red. |
| `thickness` | string | `'MEDIUM'` | `SLIM`, `MEDIUM`, `LARGE` | Always | The bar thickness; thicker bars show fewer periods. |
| `format` | object | `{}` | Intl.NumberFormat options | Always | Number format of the axis, the details and the table. |
| `prefix` | string | `''` | Text, written as shown | Always | Text before every number, e.g. `'$'`. |
| `suffix` | string | `''` | Text, written as shown | Always | Text after every number, e.g. `' pcs'`. |
| `locale` | string | `''` | BCP 47 language tag | Always | Language of the numbers and months; empty: the page language. |
| `xLabelAngle` | string | `'AUTO'` | `AUTO`, `HORIZONTAL`, `DIAGONAL`, `VERTICAL` | `showXAxis` | As in AxesFrame. |
| `showXAxis` | boolean | `true` | `true`, `false` | Always | The category axis. |
| `showYAxis` | boolean | `true` | `true`, `false` | Always | The value axis. |
| `showGrid` | boolean | `true` | `true`, `false` | Always | The grid lines. |
| `tooltipMode` | string | `'TOOLTIP'` | `NONE`, `TITLE`, `TOOLTIP` | Always | How the AxesFrame icon buttons show their names. |
| `tableView` | boolean | `false` | `true`, `false` | Always | `true`: a "Show table" button switches the chart to a basic table of the values shown (no sorting, no fixed header), in the chart's place and height, and back. |
| `legend` | object | `{}` | `{ orientation, selectionStyle, maxLabelLength }` | Always | The look of the legend, as in ChartLegend: `orientation:'VERTICAL'` puts it beside the chart, one item per line (two columns when it is taller than the drawing; under the chart below 36rem, or when the drawing would get less than 60% of the width); `selectionStyle:'CHIP'` adds a border and a check to the selected series; longer names are cut with a tooltip (`maxLabelLength`, 24 by default). |
| `texts` | object | see description | `{ aboveTarget, belowTarget, target, showTable, showChart, legend, legendHighlight, period, table }` | Always | `'{percent} above target'`, `'{percent} below target'` (`{percent}`: how far from the target as a share of it, e.g. `14%`; empty with a target 0), `'Target'` (the details and the table, with a target that changes; the table always), `'Show table'`, `'Show chart'`, the legend's name `'Series'` (with more series than colours `'Series to show (up to {count})'`, `legendHighlight`), the table's first column `'Period'` and its name `'{title}: values'`. |

### Callbacks

| Callback | Arguments | Fires when | Does not fire when |
| --- | --- | --- | --- |
| `onSeriesToggle` | `({ index, name, visible, visibleIndexes, mode }, instance)` | The user shows or hides a series in the legend (as in PieChart and PercentBarChart): `mode` `TOGGLE` when all series fit, `HIGHLIGHT` with more series than colours (then `visibleIndexes` also tells which series was replaced, as RadarChart's legend does). | `setSeries()`, `setHighlighted()`, a click on a disabled legend item, initial render. |
| `onRangeChange` | `({ first, last, count, total, atLatest, atFirst, firstCategory, lastCategory }, instance)` | The user moves the periods shown with the frame's arrows or its reset button. | A change of width, initial render. |

### Errors

BarChart has no user errors of its own. Developer errors prevent rendering; warnings are logged and rendering continues. Console format: `BarChart "id" [LABEL]: message`. The parts report their own issues under their own names.

| Label | Severity | Cause |
| --- | --- | --- |
| `CONTAINER_REQUIRED` | error | No container passed. |
| `ID_REQUIRED` | error | `id` is empty. |
| `UNSAFE_ID` | error | `id` is not DOM-safe. |
| `DUPLICATE_ID` | error | An element with the same id already exists in the document. |
| `TITLE_REQUIRED` | error | `title` is empty. |
| `INVALID_SERIES` | error | `series` is not 1 to 5 `{ name, values }` with one number or `null` per category (also in `setSeries()`, which then keeps the previous series). |
| `PART_FAILED` | error | The AxesFrame (then nothing is rendered) or the Table could not be rendered; its own message says why. |
| `INVALID_TARGET` | warning | `target` is not a number, one number or `null` per category, or ranges `{ from, to, value }` with known categories; no target is used. |
| `INVALID_OPTION` | warning | Invalid `variant`, `goodWhen`, `levelPalette`, `thickness`, `xType`, `xUnit`, `startAt`, `step`, `xLabelAngle` or `tooltipMode`; the default is used. With DEVIATION and more than one series, only the first is drawn. `showTable()` without `tableView` is ignored. |

### Accessibility

- The chart is the AxesFrame figure, named by its title; the drawing is reachable with Tab and the arrow keys read the values of each period (announced); the bars themselves are hidden from screen readers.
- How far above or below the target is written in the details, beside the star above it, and the star is a shape, so colour is not the only cue. In DEVIATION, the details say how far above or below the target a value is, and the bars go up or down, so colour is never the only cue.
- The legend is a group of toggle buttons; the table button says whether the table is open (`aria-expanded`) and which element it controls.
- The bars keep their colours in forced-colours mode. The drawing stays left to right in right-to-left pages.

### Examples

```js
const months = Array.from({ length:24 },( _, index ) => `${2025 + Math.floor(index / 12)}-${String(index % 12 + 1).padStart(2,'0')}`);
const chart = renderBarChart(host,{ id:'sales', title:'Sales', xType:'DATE', categories:months, target:60000, prefix:'$',
    series:[ { name:'Online', values:online }, { name:'Stores', values:stores } ] },
    change => console.log(change.name,change.visible));
chart.setThickness('SLIM');

// DEVIATION: a score for each company, a page of names at a time; the app sorts the names.
renderBarChart(other,{ id:'scores', title:'Score fulfilment', variant:'DEVIATION', xTitle:'Companies', yTitle:'Points',
    categories:companies.map(company => company.name), series:[ { name:'Score', values:companies.map(company => company.score) } ] });
```

### Files

| File | Responsibility |
| --- | --- |
| `barChartIndex.js` | Public entry point; the only import surface. |
| `barChartConfig.js` | Defaults, normalization, developer validation. |
| `barChartComponent.js` | Composition (AxesFrame, ChartLegend, Table, Button), bar layout, the target (line or step), deviation bars, details, updates. |
| `barChartHTML.js` | Chart block and the bar paths. |
| `barChartErrors.js` | Developer error and warning catalog. |
| `barChart.css` | Presentation. |
| `barChartTESTS.md` | Test plan: the cases that prove this README (automatic ones in `tests/components/barChart.test.mjs`). |
