# PercentBarChart

## For business

### Overview

PercentBarChart shows how a whole splits into parts, period by period: every bar is 100% of its period, divided into the shares of two to five series, e.g. the share of each sales channel per month. The app gives the values; the chart works out the shares. It is built on AxesFrame, so it fits its space without scrolling (the latest periods that fit, with arrows for earlier ones). The bar thickness decides how many periods fit. A legend shows or hides series (the shares are then of the series shown), the values and shares of a period appear on hover and with the keyboard, and a button shows them as a table.

### When to use

- Use it to compare how the parts of a whole change over time (mix, shares, split).
- Use BarChart to compare the amounts themselves.
- Use a single bar or a donut for one period only.

### Key features

- Two to five series stacked in every bar, bottom to top in their order, in shades of one colour (up to three) or two colours (four and five), or in your own colours (`colors`), with a thin gap between parts; one series or six are refused.
- A value axis from 0% to 100%; the shares are worked out from the values.
- Bars of a chosen thickness; thicker bars show fewer periods, without scrolling.
- A legend whose buttons show or hide a series; the shares are then of the series shown.
- The values and shares of a period on hover and with the arrow keys; a table of values, shares and totals.

### Dependencies

| Dependency | Needed when | Purpose |
| --- | --- | --- |
| Design system (`design-system.css`) | Always | Chart colours, sizes and typography. |
| ChartColors service | Always (loaded by the chart's code) | The default series colours. |
| NumberFormat service | Always (loaded by the component's code) | The language of the numbers. |
| SizeWatcher service | Legend beside the chart (loaded by the component's code) | Follows the height of the chart (the legend fits it). |
| PercentBarChart styles (`percentBarChart.css`) | Always | The colours of the parts. |
| AxesFrame component and `axesFrame.css` | Always (loaded by the chart's code) | Title, periods shown, axes, details. |
| ChartLegend component and `chartLegend.css` | Always | The legend. |
| Table component and `table.css` (with its own dependencies) | When the table is shown | The table of values and shares. |
| Button component and `button.css` | Always | The table button (and the AxesFrame buttons). |

### Not included

There is no target: every bar is 100%. Negative values cannot be shares and are refused. Stacked amounts (not percentages) are not part of PercentBarChart.

## For designers

### Structure

```text
div#{id}.ui-percent-bar-chart
├── div.ui-percent-bar-chart-frame → AxesFrame (figure#{id}-frame, axis 0–100 %; the parts in its marks layer)
│     rect.ui-percent-bar-chart-part.ui-percent-bar-chart-slot-{1–5}   (per period and shown series; the series' position)
├── div.ui-percent-bar-chart-footer
│   ├── div.ui-percent-bar-chart-legend → ChartLegend (TOGGLE)
│   └── div.ui-percent-bar-chart-view → Button "Show table" / "Show chart"   (tableView)
└── div#{id}-values.ui-percent-bar-chart-table → Table                   (when shown)
```

Every bar reaches 100%. The parts are stacked from the bottom in the order of the series, separated by a thin gap in the background colour.

### Visual options

| Option | Values | CSS class or attribute |
| --- | --- | --- |
| Legend | Under the chart, beside it | `ui-percent-bar-chart-legend-side` |
| Thickness | Slim, medium, large | `--chart-bar-slim`, `--chart-bar-medium`, `--chart-bar-large` |
| Colours | `colors`, or by default shades of one colour (2–3 series), two colours (4–5 series) | `ui-percent-bar-chart-slot-{1–5}` |

### States

| State | Look | Attribute |
| --- | --- | --- |
| Series hidden | Its parts are removed; the others fill the bar again with their shares. | ChartLegend `aria-pressed="false"` |
| Table shown | The table in the chart's place and height, scrolling inside; the legend and the drawing hidden; the button says "Show chart". | `ui-percent-bar-chart-table-view`, `aria-expanded="true"` |

### Styling contract

`percentBarChart.css` has three parts, marked in the stylesheet. Restyle by writing the same selector with a new value in your own stylesheet, inside `@layer overrides` (preferred: library updates keep your changes), or by changing a value in your copy of the stylesheet. After each token come the parts it styles, named by their class without `ui-percent-bar-chart-` (as in Structure), with the option or state in brackets (joined by “+” when they apply together). The composed components keep their own styling contracts; the bar sizes are read by the code (below).

**1. Appearance — change freely** (colours, type, borders, corners, motion: only the look changes)

- Colours
  - the slot colours `--ui-percent-bar-chart-slot-1` … `-5` (set on the root from `colors` or ChartColors' default palette): slot-{1–5}

**2. Dimensions — change with care** (sizes and spacing: the component keeps working, its size changes)

- Spacing
  - `--space-md-1`: chart
  - `--space-sm-2`, `--space-md-3`: footer

**3. Structure — don't change** (layout, behaviour, states, accessibility)

No tokens: layout only.

**Used by the code** (read when drawing; change them in `design-system.css` or on the chart)

- `--chart-bar-slim`, `--chart-bar-medium`, `--chart-bar-large`: the bar thickness
- `--chart-bar-gap`: the gap between parts
- `--chart-group-gap`: the space between periods

## For AI-assisted development

### Instructions

- Read this README before writing code. Import only from `percentBarChartIndex.js`.
- Pass the values (not the percentages): `series` as `{ name, values }` with one value of zero or more (or `null`) per category, two to five series.
- Pass the unit of the values with `prefix` / `suffix` or `format` (used in the details and the table); the axis is always in percent.
- Do not pass a target: it is ignored with a warning.
- Load the stylesheets of AxesFrame, ChartLegend, Table (and its dependencies), Button and Tooltip with `percentBarChart.css`.
- Give each chart a unique, DOM-safe `id` and call `destroy()` before rendering into the same container again.

### Safety

- Texts are displayed as text; do not pass HTML.

### Example prompts

```text
Show the share of each sales channel (Online, Stores, Phone) per month for the last 24 months as a PercentBarChart.
```

## For developers

### Business analysis

> **Component**: the PercentBarChart itself. **Consumer**: the developer who configures the PercentBarChart. **App**: the running application that uses the PercentBarChart; it provides the data. **User**: the person who reads the chart.

**Bars**

- App provides the periods and two to five series of values (zero or more). <!-- BA-01 -->
  - Component displays one bar per period, of the full height, split into the shares of the series, bottom to top in their order, with a thin gap between parts. <!-- BA-02 -->
  - Component displays the value axis from 0% to 100%. <!-- BA-03 -->
  - Component displays, by default, shades of one colour for up to three series, and two colours for four and five. <!-- BA-04 -->
  - Component prevents one series or six and more: nothing is drawn and the error is reported (`setSeries` keeps the previous series). <!-- BA-21 -->
- Consumer chooses the colours of the series, one colour token for each, two to five (optional). <!-- BA-22 -->
  - Component displays each series in its colour; with fewer colours than series it keeps the default palette and reports it. <!-- BA-23 -->
- Consumer chooses the thickness of the bars: slim, medium or large (optional, medium by default). <!-- BA-05 -->
  - Component displays fewer periods when the bars need more width, without scrolling. <!-- BA-06 -->

**Legend**

- User clicks a series in the legend. <!-- BA-07 -->
  - Component hides or shows its parts, works out the shares of the series shown again, and reports the change to the app. <!-- BA-08 -->

**Values**

- User hovers over a period, or moves along the periods with the arrow keys. <!-- BA-09 -->
  - Component displays each part from top to bottom with its value and its share, e.g. "Online $1,240 62%". <!-- BA-10 -->
- User clicks "Show table" (with the table view). <!-- BA-11 -->
  - Component displays a table of the periods shown: each series shown as value and share, and the total, in the chart's place.; when its columns do not fit, the table scrolls sideways with its first column fixed (never cards, no row numbers) <!-- BA-12 -->

**Changes**

- App changes the series or the thickness. <!-- BA-13 -->
  - Component displays the change in place. <!-- BA-14 -->

**Legend**

- Consumer chooses the look of the legend: beside the chart, the chip style, the longest name shown (optional; under the chart, the mark style and 24 characters by default). <!-- BA-16 -->
  - Component displays the legend beside the drawing, one item per line (two columns when it is taller than the drawing), and under the drawing when the space is narrow. <!-- BA-17 -->

**Table view**

- Consumer enables the table view (optional, off by default). <!-- BA-18 -->
  - Component displays a "Show table" button under the chart; without the table view the chart stands alone. <!-- BA-19 -->
  - Component keeps the chart's height for the table, which scrolls inside it both ways, its sideways scrollbar always in view and its column header fixed at its top (a basic table: no sorting), hides the legend and the drawing, and displays "Show chart" to bring the chart back. <!-- BA-20 -->

**Screen readers**

- Component exposes the chart as a figure named by its title, the values and shares by period through the keyboard, the legend as toggle buttons, and the table. <!-- BA-15 -->

### Contracts

**Contracts:** Styling: three parts (Styling contract) · Form field: no · Actions: yes (Button, ChartLegend) · Shared behaviour: yes, additions under Accessibility

### Public API

```js
import { renderPercentBarChart, DEFAULT_PERCENT_BAR_CHART_CONFIG, PERCENT_BAR_CHART_THICKNESSES } from './percentBarChartIndex.js';

const chart = renderPercentBarChart(container, config, onSeriesToggle, onRangeChange); // null after a developer error
```

| Member | Returns | Description |
| --- | --- | --- |
| `id` | string | The configured id. |
| `getElement()` | Element | The chart block. |
| `setSeries(series)` | — | Replaces the series (all shown again); invalid series are refused. |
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
| `series` | array | — | 2 to 5 `{ name, values }`, one number of zero or more (or `null`) per category | Always | Required. |
| `colors` | array | `null` | 2 to 5 colour tokens, e.g. `['--c-chart-support1-2', '--c-chart-amber-3']` (or the same in `var()`) | Always | The colour of each series, in their order (ChartColors `chartPalette()` gives checked ones); fewer than the series: the default palette. `null`: the default palette (shades of one colour for 2–3 series, two colours for 4–5). |
| `thickness` | string | `'MEDIUM'` | `SLIM`, `MEDIUM`, `LARGE` | Always | The bar thickness; thicker bars show fewer periods. |
| `format` | object | `{}` | Intl.NumberFormat options | Always | Number format of the values in the details and the table. |
| `prefix` | string | `''` | Text, written as shown | Always | Text before every value, e.g. `'$'`. |
| `suffix` | string | `''` | Text, written as shown | Always | Text after every value, e.g. `' pcs'`. |
| `locale` | string | `''` | BCP 47 language tag | Always | Language of the numbers and months; empty: the page language. |
| `xLabelAngle` | string | `'AUTO'` | `AUTO`, `HORIZONTAL`, `DIAGONAL`, `VERTICAL` | `showXAxis` | As in AxesFrame. |
| `showXAxis` | boolean | `true` | `true`, `false` | Always | The category axis. |
| `showYAxis` | boolean | `true` | `true`, `false` | Always | The value axis (0–100 %). |
| `showGrid` | boolean | `true` | `true`, `false` | Always | The grid lines. |
| `tooltipMode` | string | `'TOOLTIP'` | `NONE`, `TITLE`, `TOOLTIP` | Always | How the AxesFrame icon buttons show their names. |
| `tableView` | boolean | `false` | `true`, `false` | Always | `true`: a "Show table" button switches the chart to a basic table of the values shown (no sorting, no fixed header), in the chart's place and height, and back. |
| `legend` | object | `{}` | `{ orientation, selectionStyle, maxLabelLength }` | Always | The look of the legend, as in ChartLegend: `orientation:'VERTICAL'` puts it beside the chart, one item per line (two columns when it is taller than the drawing; under the chart below 36rem, or when the drawing would get less than 60% of the width); `selectionStyle:'CHIP'` adds a border and a check to the selected series; longer names are cut with a tooltip (`maxLabelLength`, 24 by default). |
| `texts` | object | see description | `{ showTable, showChart, legend, period, table, total }` | Always | `'Show table'`, `'Show chart'`, the legend's name `'Series'`, the table's first column `'Period'`, its name `'{title}: values and shares'` and its last column `'Total'`. |

### Callbacks

| Callback | Arguments | Fires when | Does not fire when |
| --- | --- | --- | --- |
| `onSeriesToggle` | `({ index, name, visible, visibleIndexes }, instance)` | The user shows or hides a series in the legend. | `setSeries()`, a click on the last series shown, initial render. |
| `onRangeChange` | `({ first, last, count, total, atLatest, firstCategory, lastCategory }, instance)` | The user moves the periods shown with the frame's arrows or its "latest" button. | A change of width, initial render. |

### Errors

PercentBarChart has no user errors of its own. Developer errors prevent rendering; warnings are logged and rendering continues. Console format: `PercentBarChart "id" [LABEL]: message`. The parts report their own issues under their own names.

| Label | Severity | Cause |
| --- | --- | --- |
| `CONTAINER_REQUIRED` | error | No container passed. |
| `ID_REQUIRED` | error | `id` is empty. |
| `UNSAFE_ID` | error | `id` is not DOM-safe. |
| `DUPLICATE_ID` | error | An element with the same id already exists in the document. |
| `TITLE_REQUIRED` | error | `title` is empty. |
| `INVALID_SERIES` | error | `series` is not 2 to 5 `{ name, values }` with one number of zero or more (or `null`) per category (also in `setSeries()`, which then keeps the previous series). |
| `PART_FAILED` | error | The AxesFrame (then nothing is rendered) or the Table could not be rendered; its own message says why. |
| `OPTION_IGNORED` | warning | A `target` was passed: every bar is 100%. |
| `INVALID_OPTION` | warning | Invalid `colors` (not 2 to 5 tokens, or fewer than the series), `thickness`, `xType`, `xUnit`, `startAt`, `step`, `xLabelAngle` or `tooltipMode`; the default is used. `showTable()` without `tableView` is ignored. |

### Accessibility

- The chart is the AxesFrame figure, named by its title; the drawing is reachable with Tab and the arrow keys read the values and shares of each period (announced); the parts themselves are hidden from screen readers.
- The legend is a group of toggle buttons; the table button says whether the table is open (`aria-expanded`) and which element it controls.
- The parts keep their colours in forced-colours mode. The drawing stays left to right in right-to-left pages.

### Examples

```js
const chart = renderPercentBarChart(host,{ id:'channels', title:'Sales by channel', xType:'DATE', categories:months, prefix:'$',
    series:[ { name:'Online', values:online }, { name:'Stores', values:stores }, { name:'Phone', values:phone } ] });
chart.setThickness('LARGE');
```

### Files

| File | Responsibility |
| --- | --- |
| `percentBarChartIndex.js` | Public entry point; the only import surface. |
| `percentBarChartConfig.js` | Defaults, normalization, developer validation. |
| `percentBarChartComponent.js` | Composition (AxesFrame, ChartLegend, Table, Button), shares, stacking, details, updates. |
| `percentBarChartHTML.js` | Chart block and the stacked parts. |
| `percentBarChartErrors.js` | Developer error and warning catalog. |
| `percentBarChart.css` | Presentation. |
| `percentBarChartTESTS.md` | Test plan: the cases that prove this README (automatic ones in `tests/components/percentBarChart.test.mjs`). |
