# LineChart

## For business

### Overview

LineChart follows values over time as lines, for up to 20 series, e.g. the visits of 12 cities per month. Only up to four series are emphasised, each with its own colour and point shape (circle, triangle, square, diamond); the others stay as thin grey lines, so they give context without clutter. The reader picks the emphasised series in the legend (at least one). With a target (one value, a value per period, or values by ranges of periods), a dashed line or step behind the lines; the details say how far each value is from it, as a share of it. A series can end in a forecast, drawn dashed with hollow points. It is built on AxesFrame, so it fits its space without scrolling (the latest periods that fit, with arrows for earlier ones). The values of a period appear on hover and with the keyboard, and a button shows all values as a table.

### When to use

- Use it to follow trends over many periods, or to compare a few series against many others.
- Use BarChart to compare amounts per period between a few series.
- Use Sparkline for one small trend without axes.

### Key features

- Up to 20 series; up to four emphasised, each with its own colour and point shape; the others thin and grey. Your own colours with `colors` (as many emphasised as colours).
- A legend where the reader picks the emphasised series (one to four); each series keeps its colour and shape while it stays emphasised.
- An optional target: one value for all periods (a dashed line), or a value per period or per range of periods (a dashed step).
- An optional forecast per series: from a given period on, the line is dashed and the points hollow.
- A missing value breaks the line.
- The values of the emphasised series of a period on hover and with the arrow keys, with how far above or below the target, as a share of it ("132, 10% above target"); a table of all values.

### Dependencies

| Dependency | Needed when | Purpose |
| --- | --- | --- |
| Design system (`design-system.css`) | Always | Chart colours, sizes and typography. |
| ChartColors service | Always (loaded by the chart's code) | The default series colours. |
| NumberFormat service | Always (loaded by the component's code) | The language of the numbers. |
| SizeWatcher service | Legend beside the chart (loaded by the component's code) | Follows the height of the chart (the legend fits it). |
| LineChart styles (`lineChart.css`) | Always | Lines, points and the target step. |
| AxesFrame component and `axesFrame.css` | Always (loaded by the chart's code) | Title, periods shown, axes, target, details. |
| ChartLegend component and `chartLegend.css` | Always | The legend. |
| Table component and `table.css` (with its own dependencies) | When the table is shown | The table of values. |
| Button component and `button.css` | Always | The table button (and the AxesFrame buttons). |

### Not included

The app provides the values and the targets; the chart does not load data. Statuses (on target, at risk …) and tinted sides of the target are not part of LineChart: the details say how far above or below the target a value is. Areas under the lines, smoothing and two value axes are not part of LineChart.

## For designers

### Structure

```text
div#{id}.ui-line-chart
├── div.ui-line-chart-frame → AxesFrame (figure#{id}-frame; in its marks layer:)
│     path.ui-line-chart-target                                                (a target that changes: a step)
│     path.ui-line-chart-line.ui-line-chart-context                            (each series not emphasised)
│     path.ui-line-chart-line.ui-line-chart-emphasis.ui-line-chart-slot-{1–4}  (each emphasised series)
│     path … .ui-line-chart-forecast                                           (its forecast, dashed)
│     circle | polygon | rect .ui-line-chart-point.ui-line-chart-slot-{1–4}    (its points; + -point-forecast)
├── div.ui-line-chart-footer
│   ├── div.ui-line-chart-legend → ChartLegend (HIGHLIGHT, 1 to 4)
│   └── div.ui-line-chart-view → Button "Show table" / "Show chart"   (tableView)
└── div#{id}-values.ui-line-chart-table → Table                                 (when shown)
```

The grey lines are drawn first and thin; the emphasised lines are thicker, on top, with a shape at every value, ringed in the background colour. Slot 1 is the first chart colour with circles, slot 2 the second with triangles, slot 3 the third with squares, slot 4 the fourth with diamonds. The target is a dashed line (a dashed step when it changes), behind the lines. A forecast continues the line dashed from the last actual point, with hollow points. Labels that would overlap are left out, keeping the first, the last, the lowest and the highest first.

### Visual options

| Option | Values | CSS class or attribute |
| --- | --- | --- |
| Legend | Under the chart, beside it | `ui-line-chart-legend-side` |
| Emphasised series | Slots 1–4: colour and shape | `ui-line-chart-slot-{1–4}` |
| Context series | Thin grey lines | `ui-line-chart-context` |
| Target that changes | A dashed step | `ui-line-chart-target` |
| Forecast | Dashed line, hollow points | `ui-line-chart-forecast`, `ui-line-chart-point-forecast` |

### States

| State | Look | Attribute |
| --- | --- | --- |
| Emphasised | Colour, shape, thicker line; the legend item outlined and bold. | ChartLegend `aria-pressed="true"` |
| Four emphasised | The other legend items wait until one is released. | ChartLegend `aria-disabled="true"` |
| Table shown | The table in the chart's place and height, scrolling inside; the legend and the drawing hidden; the button says "Show chart". | `ui-line-chart-table-view`, `aria-expanded="true"` |

### Styling contract

`lineChart.css` has three parts, marked in the stylesheet. Restyle by writing the same selector with a new value in your own stylesheet, inside `@layer overrides` (preferred: library updates keep your changes), or by changing a value in your copy of the stylesheet. After each token come the parts it styles, named by their class without `ui-line-chart-` (as in Structure), with the option or state in brackets (joined by “+” when they apply together). The composed components keep their own styling contracts; the point size is read by the code (below).

**1. Appearance — change freely** (colours, type, borders, corners, motion: only the look changes)

- Colours
  - `--c-chart-context`: context
  - the slot colours `--ui-line-chart-slot-1` … `-4` (set on the root from `colors` or the first four colours of ChartColors): slot (1, 2, 3, 4)
  - `--c-surface`: point (ring)
  - `--c-text`: target
  - `--c-surface`: point-forecast (fill)
- Borders and corners
  - `--border-thin`: context
  - `--border-thick`: emphasis, point (ring), target
  - `--space-sm-3`, `--space-sm-2`: forecast, target (dashes)

**2. Dimensions — change with care** (sizes and spacing: the component keeps working, its size changes)

- Spacing
  - `--space-md-1`: chart
  - `--space-sm-2`, `--space-md-3`: footer

**3. Structure — don't change** (layout, behaviour, states, accessibility)

No tokens: layout only.

**Used by the code** (read when drawing; change it in `design-system.css` or on the chart)

- `--chart-marker-size`: the point shapes

## For AI-assisted development

### Instructions

- Read this README before writing code. Import only from `lineChartIndex.js`.
- Pass `series` as `{ name, values }` with one value (or `null`, which breaks the line) per category; up to 20 series.
- Pass the series to emphasise at the start in `highlighted` (positions, one to four); the reader can change them in the legend.
- Pass `target` as one number, one number (or `null`) per category, or ranges `[ { from, to, value } ]` (categories as positions or values).
- Mark a forecast with `forecastFrom` on the series (a position or a category value).
- The value axis follows the data; set `includeZero:true` when the reader must see zero.
- Load the stylesheets of AxesFrame, ChartLegend, Table (and its dependencies), Button and Tooltip with `lineChart.css`.
- Give each chart a unique, DOM-safe `id` and call `destroy()` before rendering into the same container again.

### Safety

- Texts are displayed as text; do not pass HTML.

### Example prompts

```text
Show the monthly visits of our 12 cities as a LineChart, Bucharest and Cluj emphasised, with a target of 100 visits.
Show our monthly NPS as a LineChart with the target 20 until June and 25 after, and the last three months as a forecast.
```

## For developers

### Business analysis

> **Component**: the LineChart itself. **Consumer**: the developer who configures the LineChart. **App**: the running application that uses the LineChart; it provides the data. **User**: the person who reads the chart.

**Lines**

- App provides the periods and up to 20 series of values. <!-- BA-01 -->
  - Component displays one line per series through the periods shown; a missing value breaks the line. <!-- BA-02 -->
  - Component displays the value axis around the values (zero only when asked). <!-- BA-03 -->

**Emphasis**

- Consumer chooses the series emphasised at the start, one to four (optional, the first by default). <!-- BA-04 -->
  - Component displays each emphasised series in its own colour with its own point shape: circle, triangle, square, diamond; the others as thin grey lines without points. <!-- BA-05 -->
- User clicks a series in the legend. <!-- BA-06 -->
  - Component displays it emphasised with the first free colour and shape, or grey again, and reports the change to the app; the others keep their colour and shape. <!-- BA-07 -->
  - Component keeps at least one and at most four series emphasised; the other legend items wait until one is released. <!-- BA-08 -->
- Consumer chooses the colours of the emphasised series, two to four colour tokens (optional). <!-- BA-37 -->
  - Component displays the emphasised series in those colours, as many at once as there are colours. <!-- BA-38 -->

**Target**

- App provides a target (optional). <!-- BA-39 -->
  - Component displays the target as a dashed line with its value, behind the lines. <!-- BA-40 -->

**Values**

- User hovers over a period, or moves along the periods with the arrow keys. <!-- BA-11 -->
  - Component displays the values of the emphasised series with their colour and shape, how far above or below the target as a share of it ("132, 10% above target"), and how many other series are in the table, at the height of the highest emphasised value. <!-- BA-12 -->
- User clicks "Show table" (with the table view). <!-- BA-13 -->
  - Component displays a table of the periods shown with every series, the emphasised series first, in the chart's place.; when its columns do not fit, the table scrolls sideways with its first column fixed (never cards, no row numbers) <!-- BA-14 -->

**Changes**

- App changes the series, the target or the emphasised series. <!-- BA-15 -->
  - Component displays the change in place. <!-- BA-16 -->

**Targets that change and forecasts**

- App provides one target per period, or targets by ranges of periods. <!-- BA-18 -->
  - Component displays the target as a dashed step; the value axis keeps every target in view; the details of a period add its target. <!-- BA-19 -->
- App marks the period from which a series is a forecast. <!-- BA-20 -->
  - Component displays the series dashed from its last actual value on, with hollow points, and adds "forecast" to the values of those periods. <!-- BA-21 -->

**Retired** (the tinted sides of the target and `goodWhen`, removed in 2.0.0-beta.2: codes kept, never reused)

- App provides a target, and which side of it is good (optional; above by default). <!-- BA-09 retired -->
  - Component displays the good side tinted green and the other side tinted red, behind the lines, and the target line. <!-- BA-10 retired -->

**Retired** (the STATUS variant, removed in 2.0.0-beta.2: these behaviours no longer exist; their codes are kept and never reused)

- Consumer chooses the STATUS variant. <!-- BA-22 retired -->
  - Component displays one emphasised series in dark grey and the others as thin grey lines. <!-- BA-23 retired -->
- App decides the status of each value: on target, at risk, off target, exceptional, or none. <!-- BA-24 retired -->
  - Component displays each point in its status shape and colour: green circle, amber square, red triangle, blue diamond, grey circle. <!-- BA-25 retired -->
  - Component displays a key of the statuses shown (and the forecast). <!-- BA-26 retired -->
  - Component displays the value above each point that leaves room for it; the first, the last, the lowest and the highest come first. <!-- BA-27 retired -->
- User clicks another series in the legend. <!-- BA-28 retired -->
  - Component moves the emphasis to it, with its statuses and values, and reports the change to the app. <!-- BA-29 retired -->
- User hovers over a period. <!-- BA-30 retired -->
  - Component displays the value, its status, the target and "forecast" when it applies. <!-- BA-31 retired -->

**Legend**

- Consumer chooses the look of the legend: beside the chart, the chip style, the longest name shown (optional; under the chart, the mark style and 24 characters by default). <!-- BA-32 -->
  - Component displays the legend beside the drawing, one item per line (two columns when it is taller than the drawing), and under the drawing when the space is narrow. <!-- BA-33 -->

**Table view**

- Consumer enables the table view (optional, off by default). <!-- BA-34 -->
  - Component displays a "Show table" button under the chart; without the table view the chart stands alone. <!-- BA-35 -->
  - Component keeps the chart's height for the table, which scrolls inside it both ways, its sideways scrollbar always in view and its column header fixed at its top (a basic table: no sorting), hides the legend and the drawing, and displays "Show chart" to bring the chart back. <!-- BA-36 -->

**Screen readers**

- Component exposes the chart as a figure named by its title, the values by period through the keyboard, the legend as toggle buttons, and the table. <!-- BA-17 -->

### Contracts

**Contracts:** Styling: three parts (Styling contract) · Form field: no · Actions: yes (Button, ChartLegend) · Shared behaviour: yes, additions under Accessibility

### Public API

```js
import { renderLineChart, DEFAULT_LINE_CHART_CONFIG, LINE_CHART_MAX_SERIES, LINE_CHART_MAX_HIGHLIGHTED } from './lineChartIndex.js';

const chart = renderLineChart(container, config, onHighlightChange, onRangeChange); // null after a developer error
```

| Member | Returns | Description |
| --- | --- | --- |
| `id` | string | The configured id. |
| `getElement()` | Element | The chart block. |
| `setSeries(series)` | — | Replaces the series (the first emphasised); invalid series are refused. |
| `setTarget(target)` | — | Changes or removes (`null`) the target (the same forms as in the configuration). |
| `setHighlighted(highlighted)` | — | Changes the emphasised series (positions, one to four, at most as many as colours); `onHighlightChange` does not fire. |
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
| `series` | array | — | 1 to 20 `{ name, values, forecastFrom? }`, one number or `null` per category | Always | Required. `forecastFrom`: the first forecast category (a position or a category value). |
| `highlighted` | array | `[ 0 ]` | 1 to 4 positions of series (at most as many as colours) | Always | The series emphasised at the start, in the order of their slots. |
| `colors` | array | `null` | 2 to 4 colour tokens, e.g. `['--c-chart-support1-2', '--c-chart-amber-3']` (or the same in `var()`) | Always | The colours of the emphasised series, slot by slot (ChartColors `chartPalette()` gives checked ones); as many series emphasised at once as colours. `null`: ChartColors' first four. |
| `target` | number or array | `null` | A finite number; one number or `null` per category; or ranges `[ { from, to, value } ]` | Always | The target: a dashed line, or a dashed step when it changes. In ranges, `from` and `to` are positions or category values, both included (left out: the first or the last category); later ranges win. |
| `includeZero` | boolean | `false` | `true`, `false` | Always | Keeps zero in the value axis. |
| `format` | object | `{}` | Intl.NumberFormat options | Always | Number format of the axis, the details and the table. |
| `prefix` | string | `''` | Text, written as shown | Always | Text before every number, e.g. `'$'`. |
| `suffix` | string | `''` | Text, written as shown | Always | Text after every number, e.g. `' visits'`. |
| `locale` | string | `''` | BCP 47 language tag | Always | Language of the numbers and months; empty: the page language. |
| `xLabelAngle` | string | `'AUTO'` | `AUTO`, `HORIZONTAL`, `DIAGONAL`, `VERTICAL` | `showXAxis` | As in AxesFrame. |
| `showXAxis` | boolean | `true` | `true`, `false` | Always | The category axis. |
| `showYAxis` | boolean | `true` | `true`, `false` | Always | The value axis. |
| `showGrid` | boolean | `true` | `true`, `false` | Always | The grid lines. |
| `tooltipMode` | string | `'TOOLTIP'` | `NONE`, `TITLE`, `TOOLTIP` | Always | How the AxesFrame icon buttons show their names. |
| `tableView` | boolean | `false` | `true`, `false` | Always | `true`: a "Show table" button switches the chart to a basic table of the values shown (no sorting, no fixed header), in the chart's place and height, and back. |
| `legend` | object | `{}` | `{ orientation, selectionStyle, maxLabelLength }` | Always | The look of the legend, as in ChartLegend: `orientation:'VERTICAL'` puts it beside the chart, one item per line (two columns when it is taller than the drawing; under the chart below 36rem, or when the drawing would get less than 60% of the width); `selectionStyle:'CHIP'` adds a border and a check to the selected series; longer names are cut with a tooltip (`maxLabelLength`, 24 by default). |
| `texts` | object | see description | `{ aboveTarget, belowTarget, target, forecast, more, showTable, showChart, legend, period, table }` | Always | `'{percent} above target'`, `'{percent} below target'` (`{percent}`: how far from the target as a share of it, e.g. `10%`; empty with a target 0), `'Target'`, `'forecast'`, `'{count} more series in the table'`, `'Show table'`, `'Show chart'`, the legend's name `'Series to emphasise (up to 4)'` the table's first column `'Period'` and its name `'{title}: values'`. |

### Callbacks

| Callback | Arguments | Fires when | Does not fire when |
| --- | --- | --- | --- |
| `onHighlightChange` | `({ index, name, highlighted, highlightedIndexes }, instance)` | The user emphasises a series or returns it to grey in the legend. | `setHighlighted()`, `setSeries()`, a click on a disabled legend item, initial render. |
| `onRangeChange` | `({ first, last, count, total, atLatest, firstCategory, lastCategory }, instance)` | The user moves the periods shown with the frame's arrows or its "latest" button. | A change of width, initial render. |

### Errors

LineChart has no user errors of its own. Developer errors prevent rendering; warnings are logged and rendering continues. Console format: `LineChart "id" [LABEL]: message`. The parts report their own issues under their own names.

| Label | Severity | Cause |
| --- | --- | --- |
| `CONTAINER_REQUIRED` | error | No container passed. |
| `ID_REQUIRED` | error | `id` is empty. |
| `UNSAFE_ID` | error | `id` is not DOM-safe. |
| `DUPLICATE_ID` | error | An element with the same id already exists in the document. |
| `TITLE_REQUIRED` | error | `title` is empty. |
| `INVALID_SERIES` | error | `series` is not 1 to 20 `{ name, values }` with one number or `null` per category (also in `setSeries()`, which then keeps the previous series). |
| `PART_FAILED` | error | The AxesFrame (then nothing is rendered) or the Table could not be rendered; its own message says why. |
| `INVALID_HIGHLIGHT` | warning | `highlighted` is not 1 to 4 positions of series (at most as many as colours); the first series (or, in `setHighlighted()`, the current ones) is used. |
| `INVALID_TARGET` | warning | `target` is not a number, one number or `null` per category, or valid ranges; no target is used. |
| `INVALID_STATUS` | warning | Retired in 2.0.0-beta.2 with the STATUS variant: no longer reported (the label is kept, never reused). |
| `INVALID_OPTION` | warning | Invalid `colors`, `forecastFrom`, `xType`, `xUnit`, `startAt`, `step`, `xLabelAngle` or `tooltipMode`; the default is used. `showTable()` without `tableView` is ignored. |

### Accessibility

- The chart is the AxesFrame figure, named by its title; the drawing is reachable with Tab and the arrow keys read the values of each period (announced); the lines themselves are hidden from screen readers.
- An emphasised series is told apart by its colour and its point shape, so colour is never the only cue; how far above or below the target is written in the details.
- The legend is a group of toggle buttons; the table button says whether the table is open (`aria-expanded`) and which element it controls.
- Lines, points and the target keep their colours in forced-colours mode. The drawing stays left to right in right-to-left pages.

### Examples

```js
const chart = renderLineChart(host,{ id:'visits', title:'Visits by city', xType:'DATE', categories:months, target:100,
    highlighted:[ 0, 1 ], series:cities.map(city => ( { name:city.name, values:city.visits } )) },
    change => console.log(change.name,change.highlighted));
chart.setHighlighted([ 2 ]);

// The target changes in July; the last three months are a forecast.
renderLineChart(host,{ id:'nps', title:'NPS', xType:'DATE', categories:months, highlighted:[ 0, 1 ],
    target:[ { to:'2026-06-01', value:20 }, { from:'2026-07-01', value:25 } ],
    series:[ { name:'NPS', values:nps, forecastFrom:'2026-10-01' }, { name:'NPS last year', values:npsLastYear } ] });
```

### Files

| File | Responsibility |
| --- | --- |
| `lineChartIndex.js` | Public entry point; the only import surface. |
| `lineChartConfig.js` | Defaults, normalization, developer validation. |
| `lineChartComponent.js` | Composition (AxesFrame, ChartLegend, Table, Button), emphasis slots, lines and points, targets, forecasts, details, updates. |
| `lineChartHTML.js` | Chart block, line paths, point shapes, target steps. |
| `lineChartErrors.js` | Developer error and warning catalog. |
| `lineChart.css` | Presentation. |
| `lineChartTESTS.md` | Test plan: the cases that prove this README (automatic ones in `tests/components/lineChart.test.mjs`). |
