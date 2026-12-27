# ParetoChart

## For business

### Overview

ParetoChart ranks items from the largest and shows how quickly they add up, e.g. the reasons for returns: each row has a bar, its value, its share and the running total. With previous values, it also shows the previous value and an arrow for the trend (up, down, or "–" for unchanged). The rows that together reach 80% of the total (the "vital few") are marked, and a line says where 80% is reached. It reads well on phones: long names fit, and on narrow screens the less important columns step aside.

### When to use

- Use it to find the few items that make most of a total (causes, products, customers, costs).
- Use PieChart for the shares of a few parts of one whole.
- Use BarChart to compare values per period.

### Key features

- Items sorted from the largest, with a horizontal bar each (the largest is the longest).
- The value, the share of the total and the running total of each row.
- The rows up to the threshold (80% by default) marked in a strong shade of the bar colour, the others in a soft shade, and a line where the threshold is reached; the bar colour chosen from the primary and support colours.
- Optional previous values: a "Previous" column and a trend column (↑, ↓, "–" in neutral grey; a tolerance can count small changes as unchanged). Without previous values neither column appears.
- Two layouts: the bar after the name (default), or the values first, before the trend and the bar.
- All numbers aligned right, under their headers.
- An optional limit: the largest items, and the rest added into one "Other" row at the end.
- A real table, so screen readers read every row and column.

### Dependencies

| Dependency | Needed when | Purpose |
| --- | --- | --- |
| Design system (`design-system.css`) | Always | Chart colours, sizes and typography. |
| NumberFormat service | Always (loaded by the component's code) | The language of the numbers and the check of `format`. |
| ParetoChart styles (`paretoChart.css`) | Always | Table, bars and threshold line. |

### Not included

The app provides the values; the chart sorts them and works out the shares. A second value axis and a cumulative line (the textbook Pareto drawing) are replaced by the running-total column.

## For designers

### Structure

```text
figure#{id}.ui-pareto-chart.ui-pareto-chart-{default|values-first}.ui-pareto-chart-color-{primary|support-1|support-2|support-3}   (aria-labelledby the title)
├── div.ui-pareto-chart-header → h{2–6}#{id}-title.ui-pareto-chart-title, p.ui-pareto-chart-description
└── table.ui-pareto-chart-table
    ├── thead → rank "#", name "Name", then (DEFAULT) trend, bar cell, value "Value"
    │           or (VALUES_FIRST) value, trend, bar cell; then previous "Previous", share "Share", cumulative "Running total"
    └── tbody
        ├── tr.ui-pareto-chart-row.ui-pareto-chart-row-vital(.ui-pareto-chart-row-last-vital)
        │     td.ui-pareto-chart-rank, th.ui-pareto-chart-name (+ hidden ", within the first 80%"),
        │     td.ui-pareto-chart-trend → span.ui-pareto-chart-trend-icon(.ui-pareto-chart-trend-up|-down) (a slim SVG arrow, or "–") + hidden "up from 400",
        │     td.ui-pareto-chart-bar-cell → span.ui-pareto-chart-bar (aria-hidden), td.ui-pareto-chart-value, -previous, -share, -cumulative
        ├── tr.ui-pareto-chart-threshold → td "80% of the total reached"
        └── tr.ui-pareto-chart-row(.ui-pareto-chart-row-other)
```

The bars are two shades of the chosen colour (`barColor`, a support blue by default): the vital few the strong shade, the other bars the soft shade; every value has the same weight. A dashed line with "80% of the total reached" separates them, with more space above it. The trend arrows are slim and neutral grey. Every number aligns right, under its header. Narrower than 30rem, the previous, share and running-total cells step aside (screen readers still read them) and the bars take less room.

### Visual options

| Option | Values | CSS class or attribute |
| --- | --- | --- |
| Columns | Share, running total (each shown or not); previous and trend (when an item has a previous value) | `th.ui-pareto-chart-share`, `th.ui-pareto-chart-cumulative`, `th.ui-pareto-chart-previous`, `th.ui-pareto-chart-trend` |
| Variant | Bar after the name, values first | `ui-pareto-chart-default`, `ui-pareto-chart-values-first` |
| Bar colours | Dark, light | `ui-pareto-chart-colors-dark`, `ui-pareto-chart-colors-light` |
| Threshold | A percentage, or none (0) | `tr.ui-pareto-chart-threshold`, `ui-pareto-chart-row-vital` |
| Limit | All items, or the largest and "Other" | `ui-pareto-chart-row-other` |

### States

No states of its own.

### Styling contract

`paretoChart.css` has three parts, marked in the stylesheet. Restyle by writing the same selector with a new value in your own stylesheet, inside `@layer overrides` (preferred: library updates keep your changes), or by changing a value in your copy of the stylesheet. After each token come the parts it styles, named by their class without `ui-pareto-chart-` (as in Structure), with the option or state in brackets (joined by “+” when they apply together). Text uses the typography roles of `design-system.css`; border sides are physical (top, right, bottom, left).

**1. Appearance — change freely** (colours, type, borders, corners, motion: only the look changes)

- Colours
  - `--c-text`: chart, threshold
  - `--c-muted`: description, table (head), rank, previous, share, cumulative, trend
  - `--c-primary-light-60`: bar (color primary); bar (color primary + row vital, dark theme)
  - `--c-primary`: bar (color primary + row vital)
  - `--c-primary-light-20`: bar (color primary, dark theme)
  - `--c-support-1-light-60`: bar (color support-1); bar (color support-1 + row vital, dark theme)
  - `--c-support-1`: bar (color support-1 + row vital)
  - `--c-support-1-light-20`: bar (color support-1, dark theme)
  - `--c-support-2-light-60`: bar (color support-2); bar (color support-2 + row vital, dark theme)
  - `--c-support-2`: bar (color support-2 + row vital)
  - `--c-support-2-light-20`: bar (color support-2, dark theme)
  - `--c-support-3-light-60`: bar (color support-3); bar (color support-3 + row vital, dark theme)
  - `--c-support-3`: bar (color support-3 + row vital)
  - `--c-support-3-light-20`: bar (color support-3, dark theme)
- Typography
  - `--font-ui`: chart, title
  - `--fw-ui`: chart, table (head), name
  - `--fs-block-title`: title
  - `--fw-ui-strong`: title, threshold
  - `--lh-compact`: title, description, table
  - `--fs-caption`: description, table (head), threshold, trend
  - `--fs-label`: table
- Borders and corners
  - `--radius-xs`: bar
  - `--border-thick`: threshold

**2. Dimensions — change with care** (sizes and spacing: the component keeps working, its size changes)

- Spacing
  - `--space-md-1`: chart, row-last-vital (space above the threshold line)
  - `--space-sm-1`: header, trend
  - `--space-sm-2`, `--space-sm-3`: table cells
- Sizes
  - `--chart-bar-medium`: bar
  - `--icon-size-small`: trend icon

**3. Structure — don't change** (layout, behaviour, states, accessibility)

- Hidden text
  - `--sr-only-size`: visually hidden

**Set by the component — don't change**

- Variables
  - `--ui-pareto-chart-length`: the length of each bar against the largest (0–100 %)

## For AI-assisted development

### Instructions

- Read this README before writing code. Import only from `paretoChartIndex.js`.
- Pass `items` as `{ name, value, previous? }` in any order; the chart sorts them. Give `previous` to show the previous column and the trend; set `trendTolerance` (a percentage of the previous value) to count small changes as unchanged.
- Choose `variant:'VALUES_FIRST'` to read the value before the bar, `barColor` for the colour of the bars (the component picks its two shades), and `showPrevious:false` to keep the trend without the previous column.
- Set `maxItems` for long lists (e.g. 10): the largest are kept and the rest become one "Other" row.
- Change `threshold` for another rule than 80/20 (0 removes it).
- Give each chart a unique, DOM-safe `id` and call `destroy()` before rendering into the same container again.

### Safety

- Texts are displayed as text; do not pass HTML.

### Example prompts

```text
Show the reasons for returns this quarter as a ParetoChart, the top 8 and "Other", marking the reasons that make 80% of returns.
```

## For developers

### Business analysis

> **Component**: the ParetoChart itself. **Consumer**: the developer who configures the ParetoChart. **App**: the running application that uses the ParetoChart; it provides the data.

**Ranking**

- App provides the items: a name and a value (zero or more) each. <!-- BA-01 -->
  - Component displays them from the largest, one row each with its rank, a bar as long as its value against the largest, the value, its share and the running total. <!-- BA-02 -->
- Consumer chooses a limit (optional): the largest items, and the rest in one "Other" row at the end. <!-- BA-03 -->
- Consumer disables the share or the running-total column (optional). <!-- BA-04 -->

**Vital few**

- Consumer chooses the threshold (optional, 80% by default; 0 for none). <!-- BA-05 -->
  - Component marks the rows up to the one where the running total reaches the threshold, and displays a line after it, e.g. "80% of the total reached". <!-- BA-06 -->

**Previous values and trend**

- App provides a previous value for some or all items (optional). <!-- BA-11 -->
  - Component displays a "Previous" column and, in front of the bars, a slim arrow up or down, or "–" when unchanged, in neutral grey; without any previous value neither column appears. <!-- BA-12 -->
- Consumer chooses a tolerance for "unchanged", as a percentage of the previous value (optional, 0 by default). <!-- BA-13 -->

**Layout and colours**

- Consumer chooses the variant: the bar after the name, or the value first, before the trend and the bar; the previous value, share and running total stay after the bar (optional, the bar first by default). <!-- BA-14 -->
  - Component displays every number aligned right under its header, in the same weight, and more space above the threshold line. <!-- BA-15 -->
- Consumer chooses the bar colour: the primary colour or a support colour; the component displays the vital few in a strong shade of it and the others in a soft shade, in light and dark themes (optional, the first support colour by default). <!-- BA-16 -->
- Consumer disables the "Previous" column; the trend stays (optional, shown by default). <!-- BA-17 -->

**Size**

- Component adapts to narrow spaces: the previous, share and running-total columns step aside (screen readers still read them), long names wrap. <!-- BA-07 -->

**Changes**

- App changes the items. <!-- BA-08 -->
  - Component displays the new ranking in place. <!-- BA-09 -->

**Screen readers**

- Component exposes a table named by the title, with column and row headers; the marked rows say "within the first 80%". <!-- BA-10 -->

### Contracts

**Contracts:** Styling: three parts (Styling contract) · Form field: no · Actions: no · Shared behaviour: yes, additions under Accessibility

### Public API

```js
import { renderParetoChart, DEFAULT_PARETO_CHART_CONFIG, PARETO_CHART_VARIANTS, PARETO_CHART_BAR_COLORS } from './paretoChartIndex.js';

const chart = renderParetoChart(container, config); // null after a developer error
```

| Member | Returns | Description |
| --- | --- | --- |
| `id` | string | The configured id. |
| `getElement()` | Element | The figure. |
| `setItems(items)` | — | Replaces the items; invalid items are refused. |
| `destroy()` | — | Clears the container. |

### Configuration

| Parameter | Type | Default | Allowed values / format | Applies when | Usage / description |
| --- | --- | --- | --- | --- | --- |
| `id` | string | — | Starts with a letter; letters, digits, `_ : . -`; unique in the document | Always | Required. |
| `title` | string | — | Text | Always | Required. The name of the chart (its heading and the table's name). |
| `description` | string | `''` | Text | Always | A short line under the title. |
| `headingLevel` | number | `3` | `2`–`6` | Always | Heading level of the title. |
| `items` | array | — | At least one `{ name, value, previous? }`, values (and previous values: a number or `null`) of zero or more, a total above zero | Always | Required. With a previous value on any item, the "Previous" and trend columns appear; "Other" adds up the previous values of its items. |
| `variant` | string | `'DEFAULT'` | `DEFAULT`, `VALUES_FIRST` | Always | `DEFAULT`: rank, name, trend, bar, value, previous, share, running total. `VALUES_FIRST`: rank, name, value, trend, bar, previous, share, running total. |
| `barColor` | string | `'SUPPORT_1'` | `PRIMARY`, `SUPPORT_1`, `SUPPORT_2`, `SUPPORT_3` | Always | The colour of the bars; the component takes two shades of it from its tokenized steps. Light theme: the vital few the colour itself (`--c-support-1`), the others its `-light-60` step. Dark theme: `-light-60` and `-light-20`. |
| `trendTolerance` | number | `0` | 0–100 | Always | With previous values: a change of at most this percentage of the previous value counts as unchanged ("–"). |
| `threshold` | number | `80` | 0–100 | Always | The percentage of the total that marks the vital few; 0: no mark. |
| `maxItems` | number | `null` | Integer, 2 or more | Always | Shows the largest items and one "Other" row; `null`: all items. |
| `showPrevious` | boolean | `true` | `true`, `false` | Always | The "Previous" column, when an item has a previous value (the trend column stays). |
| `showShare` | boolean | `true` | `true`, `false` | Always | The share column. |
| `showCumulative` | boolean | `true` | `true`, `false` | Always | The running-total column. |
| `format` | object | `{}` | Intl.NumberFormat options | Always | Number format of the values. |
| `prefix` | string | `''` | Text, written as shown | Always | Text before every value, e.g. `'$'`. |
| `suffix` | string | `''` | Text, written as shown | Always | Text after every value, e.g. `' pcs'`. |
| `locale` | string | `''` | BCP 47 language tag | Always | Language of the numbers; empty: the page language. |
| `texts` | object | see description | `{ rank, name, value, previous, trend, share, cumulative, other, threshold, vital, up, down, same, noPrevious }` | Always | The column names `'#'`, `'Name'`, `'Value'`, `'Previous'`, the hidden `'Trend'`, `'Share'`, `'Running total'`; `'Other ({count})'`, `'{threshold}% of the total reached'`, the hidden `'within the first {threshold}%'`, and the hidden trends `'up from {previous}'`, `'down from {previous}'`, `'unchanged from {previous}'`, `'no previous value'`. |

### Callbacks

ParetoChart has no callbacks: it is display only.

### Errors

ParetoChart has no user errors of its own. Developer errors prevent rendering; warnings are logged and rendering continues. Console format: `ParetoChart "id" [LABEL]: message`.

| Label | Severity | Cause |
| --- | --- | --- |
| `CONTAINER_REQUIRED` | error | No container passed. |
| `ID_REQUIRED` | error | `id` is empty. |
| `UNSAFE_ID` | error | `id` is not DOM-safe. |
| `DUPLICATE_ID` | error | An element with the same id already exists in the document. |
| `TITLE_REQUIRED` | error | `title` is empty. |
| `INVALID_ITEMS` | error | `items` is not at least one `{ name, value }` with values of zero or more and a total above zero (also in `setItems()`, which then keeps the previous items). |
| `INVALID_OPTION` | warning | Invalid `threshold`, `maxItems`, `variant`, `barColor`, `trendTolerance`, `headingLevel`, `format` or `locale`; the default is used. |

### Accessibility

- The chart is a real table named by the title, with column headers and the item names as row headers, so every value is read in context; the bars are hidden from screen readers.
- The vital few are marked by the stronger shade of their bars, and their names carry a hidden "within the first 80%"; the threshold line is written text.
- The trend arrows are hidden from screen readers, which read "up from 400", "down from 400" or "unchanged from 400" instead; the arrow is a shape, so the trend never depends on colour.
- On narrow screens the previous, share and running-total cells are hidden visually only: screen readers still read them.
- The bars keep their colours in forced-colours mode.

### Examples

```js
renderParetoChart(host,{ id:'returns', title:'Return reasons', maxItems:8,
    items:[ { name:'Wrong size', value:412 }, { name:'Damaged', value:250 }, { name:'Not as described', value:180 }, { name:'Late delivery', value:90 } ] });

// Values first, with last quarter's values and a 2% tolerance, in the second support colour.
renderParetoChart(other,{ id:'returns-trend', title:'Return reasons', variant:'VALUES_FIRST', barColor:'SUPPORT_2', trendTolerance:2,
    items:[ { name:'Wrong size', value:412, previous:380 }, { name:'Damaged', value:250, previous:290 }, { name:'Not as described', value:180, previous:178 } ] });
```

### Files

| File | Responsibility |
| --- | --- |
| `paretoChartIndex.js` | Public entry point; the only import surface. |
| `paretoChartConfig.js` | Defaults, normalization, developer validation. |
| `paretoChartComponent.js` | Ranking, "Other", shares, running total, vital few, previous values and trend, column order. |
| `paretoChartHTML.js` | Figure, columns, table head and rows. |
| `paretoChartErrors.js` | Developer error and warning catalog. |
| `paretoChart.css` | Presentation. |
| `paretoChartTESTS.md` | Test plan: the cases that prove this README (automatic ones in `tests/components/paretoChart.test.mjs`). |
