# PieChart

## For business

### Overview

PieChart shows how a whole splits into a few parts, as a pie or as a donut with the total in its centre, e.g. the sales of each channel this month. It keeps at most six slices: with more items, the five largest keep their own slices and the rest are added into "Other", a slice like the others. Colours go by size: with shades of one colour the lightest is on the largest slice and the darkest on the smallest; a mix keeps its order from the largest slice. The legend names every slice with its share and hides or shows it; the details of a slice appear on hover and with the keyboard, and a button shows every item (also those in "Other") in a table.

### When to use

- Use it for the shares of one whole at one moment, with a few parts.
- Use PercentBarChart for shares that change over time.
- Use ParetoChart for many items ranked by size, or to find the few that make most of the total.

### Key features

- A pie or a donut (with the total in the centre), slices from the largest, clockwise from the top.
- At most six slices: the five largest and "Other", coloured like the others; colours in shades of one colour up to three slices, two colours for four to six.
- Colours by size: shades of one colour from the lightest on the largest slice to the darkest on the smallest; a mix in its checked order from the largest.
- A legend with each slice's share, whose buttons hide or show a slice (the shares are then of the slices shown); beside the chart (left or right; at the top, middle or bottom) or above or under it (at the left, middle or right).
- The value and share of a slice on hover and with the arrow keys; the items inside "Other" listed in its details.
- A table of every item with its value and share.

### Dependencies

| Dependency | Needed when | Purpose |
| --- | --- | --- |
| Design system (`design-system.css`) | Always | Chart colours, sizes and typography. |
| ChartColors service | Always (loaded by the chart's code) | The default series colours and the check of `colors`. |
| NumberFormat service | Always (loaded by the component's code) | The language of the numbers and the check of `format`. |
| SizeWatcher service | Legend beside the chart (loaded by the component's code) | Follows the height of the chart (the legend fits it). |
| PieChart styles (`pieChart.css`) | Always | Slices, centre and details. |
| ChartLegend component and `chartLegend.css` | Always (loaded by the chart's code) | The legend. |
| Table component and `table.css` (with its own dependencies) | When the table is shown | The table of items. |
| Button component and `button.css` | Always | The table button. |

### Not included

The app provides the values; the chart works out the shares. Negative values cannot be shares and are refused. Exploded slices, 3D and labels on the slices are not part of PieChart (the legend carries the shares).

## For designers

### Structure

```text
figure#{id}.ui-pie-chart.ui-pie-chart-{pie|donut}                          (aria-labelledby the title)
├── div.ui-pie-chart-header → h{2–6}#{id}-title.ui-pie-chart-title, p.ui-pie-chart-description
├── div.ui-pie-chart-plot  tabindex="0", role="group", named
│   ├── svg.ui-pie-chart-svg → path.ui-pie-chart-slice.ui-pie-chart-slot-{n}   (aria-hidden)
│   ├── p.ui-pie-chart-centre → span.ui-pie-chart-total "$11,200", span.ui-pie-chart-total-label "Total"   (DONUT)
│   └── div.ui-pie-chart-details  (title, ul.ui-pie-chart-details-list → li.ui-pie-chart-detail, p.ui-pie-chart-details-more)
├── p.ui-pie-chart-visually-hidden.ui-pie-chart-announcer  (aria-live)
├── div.ui-pie-chart-footer → div.ui-pie-chart-legend → ChartLegend (TOGGLE), div.ui-pie-chart-view → Button
└── div#{id}-values.ui-pie-chart-table → Table                             (when shown)
```

The drawing is square. With the legend beside the chart (the default: right, at the top) the drawing, the legend and the "Show table" button form one compact block at the start, the legend beside the drawing (at its top, middle or bottom) and the button under the legend; the free space stays at the end. With the legend above or under the chart the drawing sits at the start of the line (right on right-to-left pages), the legend is on its own line aligned within the block of the two (at the left, middle or right) and the button is under the chart. Slices are set apart by a thin line in the background colour. While a slice shows its details, the other slices are faded; the details box sits just outside the middle of the slice's outer edge, on the side the slice faces, kept inside the figure.

### Visual options

| Option | Values | CSS class or attribute |
| --- | --- | --- |
| Legend position | Left, right (beside: also `ui-pie-chart-legend-side`), top, bottom; aligned top, middle, bottom (beside) or left, middle, right (above, under) | `ui-pie-chart-legend-{left\|right\|top\|bottom}`, `ui-pie-chart-legend-align-{top\|middle\|bottom\|left\|right}` |
| Height | Default, or a size token | `ui-pie-chart-height-size-{md-1\|md-2\|md-3\|md-4\|lg-1}` |
| View | Pie, donut | `ui-pie-chart-pie`, `ui-pie-chart-donut` |
| Colours | Shades of one colour (up to 3 slices), two colours (4–6), or the consumer's `colors`; "Other" like any slice; colours by size (shades of one colour: the lightest on the largest slice) | `ui-pie-chart-slot-{1–6}` (colours `--ui-pie-chart-slot-{1–6}`, set on the root) |
| Total | Shown in the donut's centre, or not | `p.ui-pie-chart-centre` |

### States

| State | Look | Attribute |
| --- | --- | --- |
| Slice with details | The others faded; the details box shown. | `ui-pie-chart-slice-active` |
| Slice hidden | Removed; the others fill the circle with their new shares. | ChartLegend `aria-pressed="false"` |
| Focus | The focus ring around the drawing. | `:focus-visible` |

### Styling contract

`pieChart.css` has three parts, marked in the stylesheet. Restyle by writing the same selector with a new value in your own stylesheet, inside `@layer overrides` (preferred: library updates keep your changes), or by changing a value in your copy of the stylesheet. After each token come the parts it styles, named by their class without `ui-pie-chart-` (as in Structure), with the option or state in brackets (joined by “+” when they apply together). Text uses the typography roles of `design-system.css`; border sides are physical (top, right, bottom, left). The composed components keep their own styling contracts.

**1. Appearance — change freely** (colours, type, borders, corners, motion: only the look changes)

- Colours
  - `--c-text`: chart
  - `--c-muted`: description, total label, detail note, details more
  - `--c-surface`: slice (gap), details
  - `--c-border`: details
- Typography
  - `--font-ui`: chart, title
  - `--fw-ui`: chart
  - `--fs-block-title`: title
  - `--fw-ui-strong`: title, details title, detail value
  - `--lh-compact`: title, description, details
  - `--fs-caption`: description, total label, details
  - `--font-metric`: total
  - `--fs-metric-compact`: total
  - `--fw-metric`: total
  - `--lh-metric`: total
- Borders and corners
  - `--border-thick`: slice (gap)
  - `--border-thin`: details
  - `--radius-popover`: details
- Shadows
  - `--shadow-popover`: details
- States and motion
  - `--transition-1`: slice
  - `--opacity-muted`: slice (another slice active)

**2. Dimensions — change with care** (sizes and spacing: the component keeps working, its size changes)

- Spacing
  - `--space-md-1`: chart
  - `--space-sm-1`: header, details list
  - `--space-sm-2`: details list, detail, footer
  - `--space-md-3`: footer
  - `--padding-tooltip`: details
- Sizes
  - `--chart-pie-size`: plot
  - `--size-md-1`: plot (height size-md-1)
  - `--size-md-2`: plot (height size-md-2)
  - `--size-md-3`: plot (height size-md-3)
  - `--size-md-4`: plot (height size-md-4)
  - `--size-lg-1`: plot (height size-lg-1)

**3. Structure — don't change** (layout, behaviour, states, accessibility)

- States and motion
  - `--focus-outline`: plot (focus)
  - `--focus-offset`: plot (focus)
- Layering
  - `--z-raised`: details
- Hidden text
  - `--sr-only-size`: visually hidden

## For AI-assisted development

### Instructions

- Read this README before writing code. Import only from `pieChartIndex.js`.
- Pass `items` as `{ name, value }` (values of zero or more, at least two items); the chart sorts them and groups the smallest into "Other" when there are more than six.
- Pass the unit with `prefix` / `suffix` or `format`; it is used in the centre, the details and the table.
- Load the stylesheets of ChartLegend, Table (and its dependencies) and Button with `pieChart.css`.
- Give each chart a unique, DOM-safe `id` and call `destroy()` before rendering into the same container again.

### Safety

- Texts are displayed as text; do not pass HTML.

### Example prompts

```text
Show this month's sales by channel as a donut PieChart in dollars, with the total in the centre.
```

## For developers

### Business analysis

> **Component**: the PieChart itself. **Consumer**: the developer who configures the PieChart. **App**: the running application that uses the PieChart; it provides the data. **User**: the person who reads the chart.

**Slices**

- App provides the items: a name and a value (zero or more) each, at least two. <!-- BA-01 -->
  - Component displays one slice per item, from the largest, clockwise from the top, set apart by a thin gap. <!-- BA-02 -->
  - Component displays at most six slices (or as many as colours in `colors`): with more items, the largest ones and "Other" with the rest, coloured like any slice. <!-- BA-03 -->
  - Component displays shades of one colour for up to three slices, and two colours for four to six (the default colours). <!-- BA-04 -->
  - Component displays the colours by size: with shades of one colour (the default shades, or one ChartColors gradient) the lightest on the largest slice and the darkest on the smallest, in the current theme (again when the theme changes); with a mix, the colours in their order from the largest slice. <!-- BA-25 -->
- Consumer chooses the colours of the slices, two to six colour tokens (optional, the default colours). <!-- BA-24 -->
- Consumer chooses a pie or a donut, and whether the donut shows the total in its centre (optional, a donut with its total by default). <!-- BA-05 -->

**Legend**

- Component displays a legend with each slice's name and share. <!-- BA-06 -->
- User clicks a slice in the legend. <!-- BA-07 -->
  - Component hides or shows the slice, works out the shares of the slices shown again, and reports the change to the app. <!-- BA-08 -->

**Details**

- User hovers over a slice or its name in the legend, moves to the name with the keyboard, or moves from slice to slice with the arrow keys. <!-- BA-09 -->
  - Component displays the slice's value and share (for "Other", also its items), fades the other slices, and announces it with the keyboard. <!-- BA-10 -->
  - Component displays the details box just outside the middle of the slice's outer edge, on the side the slice faces (to its right when there is no room on the left). <!-- BA-21 -->
- User clicks "Show table" (with the table view). <!-- BA-11 -->
  - Component displays a table of the items shown, also those in "Other", with its value and share of the shown total, in the chart's place; when its columns do not fit, the table scrolls sideways with its first column fixed (never cards, no row numbers) <!-- BA-12 -->

**Changes**

- App changes the items or the view. <!-- BA-13 -->
  - Component displays the change in place. <!-- BA-14 -->

**Legend**

- Consumer chooses the height (the diameter) of the pie or donut from the size tokens (optional, --chart-pie-size by default). <!-- BA-22 -->
  - Component displays the pie that high when the space allows, at the start of the line. <!-- BA-23 -->
- Consumer chooses where the legend goes: beside the chart (left or right; at the top, middle or bottom) or above or under it (at the left, middle or right) (optional, right, at the top, by default), the chip style, and the longest name shown (optional; the mark style and 24 characters by default). <!-- BA-16 -->
  - Component displays the legend beside the drawing one item per line (two columns when it is taller than the drawing), and above or under it in rows; a legend beside the drawing goes under it when the space is narrow, at the left, middle or right; the "Show table" button is under the legend beside the drawing, and under the chart otherwise. <!-- BA-17 -->

**Table view**

- Consumer enables the table view (optional, off by default). <!-- BA-18 -->
  - Component displays a "Show table" button under the chart; without the table view the chart stands alone. <!-- BA-19 -->
  - Component keeps the chart's height for the table, which scrolls inside it both ways, its sideways scrollbar always in view and its column header fixed at its top (a basic table: no sorting), hides the legend and the drawing, and displays "Show chart" to bring the chart back. <!-- BA-20 -->

**Screen readers**

- Component exposes the chart as a figure named by its title, the slices through the keyboard, the legend as toggle buttons, and the table. <!-- BA-15 -->

### Contracts

**Contracts:** Styling: three parts (Styling contract) · Form field: no · Actions: yes (Button, ChartLegend) · Shared behaviour: yes, additions under Accessibility

### Public API

```js
import { renderPieChart, DEFAULT_PIE_CHART_CONFIG, PIE_CHART_VIEWS, PIE_CHART_MAX_SLICES, PIE_CHART_LEGEND_POSITIONS, PIE_CHART_HEIGHTS, PIE_CHART_MAX_COLORS } from './pieChartIndex.js';

const chart = renderPieChart(container, config, onSliceToggle); // null after a developer error
```

| Member | Returns | Description |
| --- | --- | --- |
| `id` | string | The configured id. |
| `getElement()` | Element | The figure. |
| `setItems(items)` | — | Replaces the items (all slices shown again); invalid items are refused. |
| `setView(view)` | — | Changes the view: `PIE` or `DONUT`. |
| `showTable(shown)` | — | Shows the table (`true`) or the chart (`false`); only with `tableView` (otherwise `INVALID_OPTION`). |
| `destroy()` | — | Destroys the parts, clears the container. |

### Configuration

| Parameter | Type | Default | Allowed values / format | Applies when | Usage / description |
| --- | --- | --- | --- | --- | --- |
| `id` | string | — | Starts with a letter; letters, digits, `_ : . -`; unique in the document | Always | Required. The parts get `{id}-legend`, `{id}-view`, `{id}-table`. |
| `title` | string | — | Text | Always | Required. The name of the chart (its heading). |
| `description` | string | `''` | Text | Always | A short line under the title. |
| `headingLevel` | number | `3` | `2`–`6` | Always | Heading level of the title. |
| `items` | array | — | At least two `{ name, value }`, values of zero or more, a total above zero | Always | Required. |
| `view` | string | `'DONUT'` | `PIE`, `DONUT` | Always | Full slices, or a ring with the total in its centre. |
| `showTotal` | boolean | `true` | `true`, `false` | `view` `DONUT` | Shows the total of the slices shown in the centre. |
| `format` | object | `{}` | Intl.NumberFormat options | Always | Number format of the values. |
| `prefix` | string | `''` | Text, written as shown | Always | Text before every value, e.g. `'$'`. |
| `suffix` | string | `''` | Text, written as shown | Always | Text after every value, e.g. `' pcs'`. |
| `locale` | string | `''` | BCP 47 language tag | Always | Language of the numbers; empty: the page language. |
| `tableView` | boolean | `false` | `true`, `false` | Always | `true`: a "Show table" button switches the chart to a basic table of the values shown (no sorting, no fixed header), in the chart's place and height, and back. |
| `height` | string | `'default'` | `default`, `size-md-1`, `size-md-2`, `size-md-3`, `size-md-4`, `size-lg-1` | Always | Size tokens: `size-md-1` 120px, `size-md-2` 280px, `size-md-3` 320px, `size-md-4` 400px, `size-lg-1` 560px. The diameter of the pie or donut, from a size token; `default`: `--chart-pie-size` (240px). A narrower space makes it smaller. |
| `colors` | array | `null` | 2 to 6 colour tokens (`'--c-chart-1'` or `'var(--c-chart-1)'`) | Always | The colours of the slices; as many slices as colours, the last one "Other" when there are more items. Every slice takes its colour by size: the shades of one ChartColors gradient go from the lightest on the largest slice to the darkest on the smallest; other lists go in their order from the largest. `null`: the three blues `--c-chart-mono-1…3` for up to three slices, the six chart colours `--c-chart-1…6` for four to six. Choose them as "Choosing colours" says. |
| `legend.position` | string | `'RIGHT_TOP'` | `LEFT_TOP`, `LEFT_MIDDLE`, `LEFT_BOTTOM`, `RIGHT_TOP`, `RIGHT_MIDDLE`, `RIGHT_BOTTOM`, `TOP_LEFT`, `TOP_MIDDLE`, `TOP_RIGHT`, `BOTTOM_LEFT`, `BOTTOM_MIDDLE`, `BOTTOM_RIGHT` | Always | Where the legend goes. `LEFT_`, `RIGHT_`: beside the chart, one item per line (two columns when it is taller than the drawing), at its top, middle or bottom; under the chart below 36rem, or when it does not fit beside it, at the left, middle or right. `TOP_`, `BOTTOM_`: above or under the chart, in rows, at its left, middle or right. The "Show table" button is under a legend beside the chart, and under the chart otherwise. |
| `legend.selectionStyle` | string | `'MARK'` | `MARK`, `CHIP` | Always | As in ChartLegend. |
| `legend.maxLabelLength` | number | `24` | Integer, 4 or more | Always | As in ChartLegend: longer names are cut, the full name in a tooltip. |
| `texts` | object | see description | `{ other, total, share, name, value, more, showTable, showChart, legend, table, explore }` | Always | `'Other'`, `'Total'`, the table columns `'Name'`, `'Value'`, `'Share'`, `'{count} more in the table'`, `'Show table'`, `'Show chart'`, the legend's name `'Slices'`, the table's name `'{title}: values and shares'`, the drawing's name `'{title}: shares. Use the arrow keys to read each slice.'`. |

### Callbacks

| Callback | Arguments | Fires when | Does not fire when |
| --- | --- | --- | --- |
| `onSliceToggle` | `({ index, name, visible, visibleIndexes }, instance)` | The user hides or shows a slice in the legend. | `setItems()`, a click on the last slice shown, initial render. |

### Errors

PieChart has no user errors of its own. Developer errors prevent rendering; warnings are logged and rendering continues. Console format: `PieChart "id" [LABEL]: message`. The parts report their own issues under their own names.

| Label | Severity | Cause |
| --- | --- | --- |
| `CONTAINER_REQUIRED` | error | No container passed. |
| `ID_REQUIRED` | error | `id` is empty. |
| `UNSAFE_ID` | error | `id` is not DOM-safe. |
| `DUPLICATE_ID` | error | An element with the same id already exists in the document. |
| `TITLE_REQUIRED` | error | `title` is empty. |
| `INVALID_ITEMS` | error | `items` is not at least two `{ name, value }` with values of zero or more and a total above zero (also in `setItems()`, which then keeps the previous items). |
| `PART_FAILED` | error | The ChartLegend or the Table could not be rendered; its own message says why. |
| `INVALID_OPTION` | warning | Invalid `view`, `headingLevel`, `format`, `locale`, `height`, `colors` (the default colours) or `legend.position`; the default is used. `showTable()` without `tableView` is ignored. |

### Accessibility

- The chart is a `figure` named by its title. The drawing is a named group reachable with Tab; the arrow keys move from slice to slice and each slice is announced ("Online: $5,400, 48.2%"); the slices themselves are hidden from screen readers.
- The legend names every slice with its share, so colour is never the only cue; the table lists every item.
- The slices keep their colours in forced-colours mode. The drawing stays the same in right-to-left pages.

### Choosing colours

By default a pie with up to three slices uses three blues (`--c-chart-mono-1` to `-3`) and one with four to six uses the six chart colours (`--c-chart-1` to `-6`), as RadarChart; they change with the theme. To choose others, pass 2 to 6 colour tokens in `colors` and check them:

- Use ChartColors: `chartPalette(count, { from })` gives the gradient of one design-system colour or a checked mix (`colors:chartPalette(4,{ from:'SUPPORT_2' })`).
- Shades or a mix: the shades of one gradient (`from:'SUPPORT_2'`) are placed by lightness, the lightest on the largest slice, and stay evenly apart. A mix (`from:[ 'PRIMARY', 'SUPPORT_2' ]`) keeps its order from the largest slice: ranked by lightness, colours of the same lightness would sit side by side and could not be told apart in grey-scale or by colour-blind readers.
- Visibility: each colour clearly visible against the chart's surface, in the light and in the dark theme (use tokens that change with the theme). The legend, the details and the table give every value, so WCAG 1.4.11 does not ask 3:1 of the slices.
- The legend names every slice with its share, and the details and the table give every value, so colour is never the only way to read the chart.

### Examples

```js
const chart = renderPieChart(host,{ id:'channels', title:'Sales by channel', prefix:'$',
    items:[ { name:'Online', value:5400 }, { name:'Stores', value:3100 }, { name:'Phone', value:1200 } ] });
chart.setView('PIE');
```

### Files

| File | Responsibility |
| --- | --- |
| `pieChartIndex.js` | Public entry point; the only import surface. |
| `pieChartConfig.js` | Defaults, normalization, developer validation. |
| `pieChartComponent.js` | Slices and "Other", shares, legend, details by pointer and keyboard, table, updates. |
| `pieChartHTML.js` | Figure, slice paths and the details box. |
| `pieChartErrors.js` | Developer error and warning catalog. |
| `pieChart.css` | Presentation. |
| `pieChartTESTS.md` | Test plan: the cases that prove this README (automatic ones in `tests/components/pieChart.test.mjs`). |
