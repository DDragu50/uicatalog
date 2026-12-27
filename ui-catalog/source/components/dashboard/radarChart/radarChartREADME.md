# RadarChart

## For business

### Overview

RadarChart compares several measures at once, on 3 to 9 branches that share one scale, e.g. the skills of two teams from 0 to 10. Each data set is a shape: the larger and rounder it is, the better it scores everywhere. Up to six sets have their own colour and point shape; with more, the reader picks the six to emphasise in the legend (a new pick replaces the oldest) and the others stay as light grey outlines for context. The values of a branch appear on hover and with the keyboard, and a button shows every value in a table.

### When to use

- Use it to compare profiles over several measures on the same scale (skills, ratings, scores).
- Use BarChart when the reader must compare exact values, or when the measures have different units.
- Use LineChart for values over time.

### Key features

- 3 to 9 branches, the first pointing up, the others clockwise; four rings with the scale written on the first branch.
- One shared scale, from `minValue` (0 by default) to `maxValue` (or a round value above the data).
- Up to six sets in colour (the six chart colours by default, or the consumer's `colors`), each with its own point shape (circle, triangle, square, diamond, empty circle, cross) and a light fill; with more, six emphasised and the others light grey.
- A legend: with up to six sets it lists them; with more, the reader picks the six to emphasise, a new pick replacing the oldest (a pinned set stays).
- The height of the drawing chosen from the size tokens.
- A set can be pinned: always shown, in the first colour and shape.
- Point shapes on the sets, or none (`markers:false`).
- The median of each branch over every set, drawn as a dotted grey outline (`showMedian`).
- The values of a branch on hover (of the branch or of its name) and with the arrow keys; a table of every value.
- The legend beside the chart (left or right; at the top, middle or bottom) or above or under it (at the left, middle or right).

### Dependencies

| Dependency | Needed when | Purpose |
| --- | --- | --- |
| Design system (`design-system.css`) | Always | Chart colours, sizes and typography. |
| ChartColors service | Always (loaded by the chart's code) | The default series colours and the check of `colors`. |
| NumberFormat service | Always (loaded by the component's code) | The language of the numbers and the check of `format`. |
| SizeWatcher service | Always (loaded by the component's code) | Follows the width of the chart (draws again) and its height (the legend beside it fits it). |
| RadarChart styles (`radarChart.css`) | Always | Web, shapes, points and details. |
| ChartLegend component and `chartLegend.css` | Always (loaded by the chart's code) | The legend. |
| Table component and `table.css` (with its own dependencies) | When the table is shown | The table of values. |
| Button component and `button.css` | Always | The table button. |

### Not included

The app provides comparable values on one scale; branches with their own scales or units are not supported (their shapes would mislead). Targets and more than 9 branches are not part of RadarChart.

## For designers

### Structure

```text
figure#{id}.ui-radar-chart                                               (aria-labelledby the title)
├── div.ui-radar-chart-header → h{2–6}#{id}-title.ui-radar-chart-title, p.ui-radar-chart-description
├── div.ui-radar-chart-plot  tabindex="0", role="group", named
│   ├── svg.ui-radar-chart-svg (aria-hidden) → g.ui-radar-chart-drawing:
│   │     polygon.ui-radar-chart-ring, line.ui-radar-chart-spoke(-active), text.ui-radar-chart-scale, text.ui-radar-chart-branch(-active),
│   │     polygon.ui-radar-chart-context (grey sets), polygon.ui-radar-chart-area.ui-radar-chart-slot-{1–3} and its points
│   │     (not with markers:false), polygon.ui-radar-chart-median (showMedian)
│   └── div.ui-radar-chart-details  (title, list with mark, name and value, more)
├── p.ui-radar-chart-visually-hidden.ui-radar-chart-announcer  (aria-live)
├── div.ui-radar-chart-footer → div.ui-radar-chart-keys (one row above or under the chart, one column beside it):
│                                   div.ui-radar-chart-legend → ChartLegend, div.ui-radar-chart-reference → ChartLegend
│                                   STATIC ("Median", with a median); div.ui-radar-chart-view → Button
└── div#{id}-values.ui-radar-chart-table → Table                           (when shown)
```

The drawing sits at the start of the line (right on right-to-left pages), with the legend above or under it aligned within the block of the two, and is as high as what it draws (the names and the web: no empty band above or under it); its width follows the space, and the radius leaves room for the branch names (long names are shortened, the full name in a tooltip). The coloured sets have a light fill and a thicker outline with points (no points with `markers:false`); the grey sets are thin outlines; the median is a dotted grey outline. The legend is beside the drawing (right, at the top, by default) or above or under it.

### Visual options

| Option | Values | CSS class or attribute |
| --- | --- | --- |
| Legend position | Left, right (beside: also `ui-radar-chart-legend-side`), top, bottom; aligned top, middle, bottom (beside) or left, middle, right (above, under) | `ui-radar-chart-legend-{left\|right\|top\|bottom}`, `ui-radar-chart-legend-align-{top\|middle\|bottom\|left\|right}` |
| Median | With `showMedian` and two or more sets | `ui-radar-chart-median` |
| Coloured sets | Slot 1 (first chart colour, circles), 2 (second, triangles), 3 (third, squares) | `ui-radar-chart-slot-{1–3}` |
| Grey sets | With more sets than colours | `ui-radar-chart-context` |
| Height | Default, or a size token | `ui-radar-chart-height-size-{md-1\|md-2\|md-3\|md-4\|lg-1}` |

### States

| State | Look | Attribute |
| --- | --- | --- |
| Branch with details | Its spoke darker, its name bold, the details box shown. | `ui-radar-chart-spoke-active`, `ui-radar-chart-branch-active` |
| Focus | The focus ring around the drawing. | `:focus-visible` |

### Styling contract

`radarChart.css` has three parts, marked in the stylesheet. Restyle by writing the same selector with a new value in your own stylesheet, inside `@layer overrides` (preferred: library updates keep your changes), or by changing a value in your copy of the stylesheet. After each token come the parts it styles, named by their class without `ui-radar-chart-` (as in Structure), with the option or state in brackets (joined by “+” when they apply together). Text uses the typography roles of `design-system.css`; border sides are physical (top, right, bottom, left). The composed components keep their own styling contracts; the point size is read by the code (below).

**1. Appearance — change freely** (colours, type, borders, corners, motion: only the look changes)

- Colours
  - `--c-text`: chart, branch, median, detail mark (median)
  - `--c-muted`: description, label, details more
  - `--c-chart-grid`: ring, spoke, context
  - `--c-chart-axis`: spoke (active)
  - `--c-surface`: point (ring), details
  - `--c-border`: details
- Typography
  - `--font-ui`: chart, title, label
  - `--fw-ui`: chart, label
  - `--fs-block-title`: title
  - `--fw-ui-strong`: title, branch (active), details title, detail value
  - `--lh-compact`: title, description, details
  - `--fs-caption`: description, label, details
- Borders and corners
  - `--border-thin`: ring, spoke, context, details
  - `--border-thick`: spoke (active), area, point (ring), median, detail mark (median)
  - `--radius-popover`: details
- Shadows
  - `--shadow-popover`: details

**2. Dimensions — change with care** (sizes and spacing: the component keeps working, its size changes)

- Spacing
  - `--space-md-1`: chart
  - `--space-sm-1`: header, details list
  - `--space-sm-2`: details list, detail, footer
  - `--space-md-3`: footer
  - `--padding-tooltip`: details
- Sizes
  - `--chart-radar-size`: plot
  - `--size-md-1`: plot (height size-md-1)
  - `--size-md-2`: plot (height size-md-2)
  - `--size-md-3`: plot (height size-md-3)
  - `--size-md-4`: plot (height size-md-4)
  - `--size-lg-1`: plot (height size-lg-1)
  - `--chart-swatch-size`: detail mark
  - `--border-thick`: detail mark (line)

**3. Structure — don't change** (layout, behaviour, states, accessibility)

- States and motion
  - `--focus-outline`: plot (focus)
  - `--focus-offset`: plot (focus)
- Layering
  - `--z-raised`: details
- Hidden text
  - `--sr-only-size`: visually hidden

**Used by the code** (read when drawing; change it in `design-system.css` or on the chart)

- `--chart-marker-size`: the point shapes

## For AI-assisted development

### Instructions

- Read this README before writing code. Import only from `radarChartIndex.js`.
- Pass `branches` (3 to 9 names) and `series` as `{ name, values }` with one value (or `null`, drawn at the centre) per branch, all on the same scale; set `minValue` / `maxValue` for a fixed scale (e.g. 0–10).
- With more than six sets, pass the six to emphasise at the start in `highlighted`.
- Keep the default `colors` unless the brand asks otherwise; to choose others, follow "Choosing colours" below.
- `height` takes a size token (`size-md-2` is 280px): the drawing, with its branch names, is that high when the space allows.
- To keep one set always visible (e.g. the person being compared), pass its position in `pinned`.
- `showMedian:true` adds the median of each branch; it needs two or more sets.
- Load the stylesheets of ChartLegend, Table (and its dependencies) and Button with `radarChart.css`.
- Give each chart a unique, DOM-safe `id` and call `destroy()` before rendering into the same container again.

### Safety

- Texts are displayed as text; do not pass HTML.

### Example prompts

```text
Compare the skills of Team A and Team B (0–10) on Design, Frontend, Backend, Testing, Data, Security and Communication with a RadarChart.
```

## For developers

### Business analysis

> **Component**: the RadarChart itself. **Consumer**: the developer who configures the RadarChart. **App**: the running application that uses the RadarChart; it provides the data. **User**: the person who reads the chart.

**Web**

- App provides 3 to 9 branches and one to ten data sets with one value per branch. <!-- BA-01 -->
  - Component displays a branch per measure, the first pointing up, the others clockwise, and four rings with the scale on the first branch. <!-- BA-02 -->
- Consumer chooses the scale: the lowest and the highest value (optional, from 0 to a round value above the data). <!-- BA-03 -->
  - Component displays every set as a shape on that one scale. <!-- BA-04 -->
- Component adapts the drawing to its width, keeping the branch names inside it (long names are shortened), and its height to what it draws. <!-- BA-05 -->

**Sets**

- Component displays up to six sets (as many as colours) each in its own colour, with its own point shape (circle, triangle, square, diamond, empty circle, cross) and a light fill. <!-- BA-06 -->
- User clicks a set in the legend (with more sets than colours). <!-- BA-07 -->
  - Component displays it in colour, or in grey again (at least one stays in colour); when all colours are used, the new one replaces the one coloured first (never the pinned one); it sends the change to the app. <!-- BA-08 -->
- Consumer chooses the sets emphasised at the start when there are more sets than colours (optional, the first ones). <!-- BA-09 -->
- Consumer chooses the colours of the sets, two to six colour tokens (optional, the six chart colours). <!-- BA-32 -->
  - Component displays the other sets as light grey outlines (the grey of the rings); with no more sets than colours, all are coloured and the legend only lists them. <!-- BA-10 -->
- Consumer chooses a set that stays visible (optional, none by default). <!-- BA-24 -->
  - Component displays it in the first colour and point shape, first in the details, and keeps it emphasised: its legend button is disabled and a new pick never replaces it. <!-- BA-25 -->
- Consumer disables the point shapes (optional, shown by default). <!-- BA-26 -->
  - Component displays the sets as outlines with a light fill only; the legend and the details mark each set with a short line in its colour. <!-- BA-27 -->
- Consumer chooses the height of the drawing from the size tokens (optional, as wide as --chart-radar-size allows by default). <!-- BA-30 -->
  - Component displays the drawing, with its branch names, that high when the space allows (narrower spaces make it smaller). <!-- BA-31 -->
- Consumer enables the median (optional, off by default). <!-- BA-28 -->
  - Component displays, with two or more sets, the median of each branch over every set (hidden ones too) as a dotted outline in the text colour (black), a "Median" key after the sets in the legend (in the same row above or under the chart, under them beside it), a "Median" line in the details and a "Median" column in the table; with one set there is no median. <!-- BA-29 -->

**Values**

- User hovers near a branch or over its name, taps it, or moves from branch to branch with the arrow keys. <!-- BA-11 -->
  - Component displays the values of the coloured sets on that branch, highlights it, and announces them with the keyboard. <!-- BA-12 -->
  - Component displays the details box at the outer end of the branch, beside its name, facing outwards (to its right when there is no room on the left). <!-- BA-23 -->
- User clicks "Show table" (with the table view). <!-- BA-13 -->
  - Component displays a table with one row per branch and one column per set, in the chart's place; when its columns do not fit, the table scrolls sideways with its first column fixed (never cards, no row numbers). <!-- BA-14 -->

**Changes**

- App changes the sets or the emphasised sets. <!-- BA-15 -->
  - Component displays the change in place. <!-- BA-16 -->

**Legend**

- Consumer chooses where the legend goes: beside the chart (left or right; at the top, middle or bottom) or above or under it (at the left, middle or right) (optional, right, at the top, by default), the chip style, and the longest name shown (optional; the mark style and 24 characters by default). <!-- BA-18 -->
  - Component displays the legend beside the drawing one item per line (two columns when it is taller than the drawing), and above or under it in rows; a legend beside the drawing goes under it when the space is narrow, at the left, middle or right; the "Show table" button is under the legend beside the drawing, and under the chart otherwise. <!-- BA-19 -->

**Table view**

- Consumer enables the table view (optional, off by default). <!-- BA-20 -->
  - Component displays a "Show table" button under the chart; without the table view the chart stands alone. <!-- BA-21 -->
  - Component keeps the chart's height for the table, which scrolls inside it both ways, its sideways scrollbar always in view and its column header fixed at its top (a basic table: no sorting), hides the legend and the drawing, and displays "Show chart" to bring the chart back. <!-- BA-22 -->

**Screen readers**

- Component exposes the chart as a figure named by its title, the branches through the keyboard, the legend as toggle buttons (a list with no more sets than colours), and the table. <!-- BA-17 -->

### Contracts

**Contracts:** Styling: three parts (Styling contract) · Form field: no · Actions: yes (Button, ChartLegend) · Shared behaviour: yes, additions under Accessibility

### Public API

```js
import { renderRadarChart, DEFAULT_RADAR_CHART_CONFIG, RADAR_CHART_MIN_BRANCHES, RADAR_CHART_MAX_BRANCHES, RADAR_CHART_MAX_SERIES, RADAR_CHART_MAX_HIGHLIGHTED, RADAR_CHART_LEGEND_POSITIONS, RADAR_CHART_HEIGHTS, DEFAULT_RADAR_CHART_COLORS } from './radarChartIndex.js';

const chart = renderRadarChart(container, config, onSeriesChange); // null after a developer error
```

| Member | Returns | Description |
| --- | --- | --- |
| `id` | string | The configured id. |
| `getElement()` | Element | The figure. |
| `setSeries(series)` | — | Replaces the sets (the first ones coloured again); invalid sets are refused. |
| `setHighlighted(highlighted)` | — | With more sets than colours: changes the emphasised ones (1 to as many positions as colours; a pinned set stays, first); `onSeriesChange` does not fire. |
| `showTable(shown)` | — | Shows the table (`true`) or the chart (`false`); only with `tableView` (otherwise `INVALID_OPTION`). |
| `destroy()` | — | Stops following the size, destroys the parts, clears the container. |

### Configuration

| Parameter | Type | Default | Allowed values / format | Applies when | Usage / description |
| --- | --- | --- | --- | --- | --- |
| `id` | string | — | Starts with a letter; letters, digits, `_ : . -`; unique in the document | Always | Required. The parts get `{id}-legend`, `{id}-view`, `{id}-table`. |
| `title` | string | — | Text | Always | Required. The name of the chart (its heading). |
| `description` | string | `''` | Text | Always | A short line under the title. |
| `headingLevel` | number | `3` | `2`–`6` | Always | Heading level of the title. |
| `branches` | array | — | 3 to 9 names | Always | Required. The measures, the first at the top, then clockwise. |
| `series` | array | — | 1 to 10 `{ name, values }`, one number or `null` per branch | Always | Required. The data sets. |
| `highlighted` | array | the first six | 1 to 6 positions of sets (at most as many as colours) | Always | With more sets than colours: the ones emphasised at the start. |
| `colors` | array | `['--c-chart-1', … '--c-chart-6']` | 2 to 6 colour tokens (`'--c-chart-1'` or `'var(--c-chart-1)'`) | Always | The colours of the coloured sets, in order; as many sets are coloured as there are colours. Choose them as "Choosing colours" says. |
| `height` | string | `'default'` | `default`, `size-md-1`, `size-md-2`, `size-md-3`, `size-md-4`, `size-lg-1` | Always | Size tokens: `size-md-1` 120px, `size-md-2` 280px, `size-md-3` 320px, `size-md-4` 400px, `size-lg-1` 560px. The height of the drawing with its branch names, from a size token (the width follows); `default`: as wide as `--chart-radar-size` allows. A narrower space makes it smaller. |
| `pinned` | number | `null` | Position of a set | Always | A set always emphasised: the first colour and shape, first in the details; its legend button is disabled and a new pick never replaces it. With no more sets than colours all sets are shown anyway. |
| `markers` | boolean | `true` | `true`, `false` | Always | The point shapes on the sets; `false`: outlines with a light fill only, and a short line as the mark in the legend and the details. |
| `showMedian` | boolean | `false` | `true`, `false` | Always | The median of each branch, over every set (hidden ones too): a dotted grey outline, a key under the legend, a line in the details and a column in the table. Needs two or more sets; with one, there is no median. |
| `minValue` | number | `0` | Finite number | Always | The centre of the scale. |
| `maxValue` | number | `null` | Finite number above `minValue` | Always | The outer ring; `null`: a round value above the data. |
| `format` | object | `{}` | Intl.NumberFormat options | Always | Number format of the scale, the details and the table. |
| `prefix` | string | `''` | Text, written as shown | Always | Text before every value. |
| `suffix` | string | `''` | Text, written as shown | Always | Text after every value, e.g. `' pts'`. |
| `locale` | string | `''` | BCP 47 language tag | Always | Language of the numbers; empty: the page language. |
| `tableView` | boolean | `false` | `true`, `false` | Always | `true`: a "Show table" button switches the chart to a basic table of the values shown (no sorting, no fixed header), in the chart's place and height, and back. |
| `legend.position` | string | `'RIGHT_TOP'` | `LEFT_TOP`, `LEFT_MIDDLE`, `LEFT_BOTTOM`, `RIGHT_TOP`, `RIGHT_MIDDLE`, `RIGHT_BOTTOM`, `TOP_LEFT`, `TOP_MIDDLE`, `TOP_RIGHT`, `BOTTOM_LEFT`, `BOTTOM_MIDDLE`, `BOTTOM_RIGHT` | Always | Where the legend goes. `LEFT_`, `RIGHT_`: beside the chart, one item per line (two columns when it is taller than the drawing), at its top, middle or bottom; under the chart below 36rem, or when it does not fit beside it, at the left, middle or right. `TOP_`, `BOTTOM_`: above or under the chart, in rows, at its left, middle or right. The "Show table" button is under a legend beside the chart, and under the chart otherwise. |
| `legend.selectionStyle` | string | `'MARK'` | `MARK`, `CHIP` | Always | As in ChartLegend. |
| `legend.maxLabelLength` | number | `24` | Integer, 4 or more | Always | As in ChartLegend: longer names are cut, the full name in a tooltip. |
| `texts` | object | see description | `{ legend, legendHighlight, median, branch, more, showTable, showChart, table, explore }` | Always | The legend's names `'Data sets'` and `'Data sets to emphasise (up to {count})'` ({count}: the number of colours), the median's name `'Median'`, the table's first column `'Branch'`, `'{count} more in the table'`, `'Show table'`, `'Show chart'`, the table's name `'{title}: values'` and the drawing's name `'{title}: values by branch. Use the arrow keys to move from branch to branch.'`. |

### Callbacks

| Callback | Arguments | Fires when | Does not fire when |
| --- | --- | --- | --- |
| `onSeriesChange` | `({ index, name, selected, selectedIndexes, mode }, instance)` | The user emphasises a set or makes it grey (more sets than colours; `mode` `HIGHLIGHT`) in the legend. | `setSeries()`, `setHighlighted()`, a click on a disabled legend item, initial render. |

### Errors

RadarChart has no user errors of its own. Developer errors prevent rendering; warnings are logged and rendering continues. Console format: `RadarChart "id" [LABEL]: message`. The parts report their own issues under their own names.

| Label | Severity | Cause |
| --- | --- | --- |
| `CONTAINER_REQUIRED` | error | No container passed. |
| `ID_REQUIRED` | error | `id` is empty. |
| `UNSAFE_ID` | error | `id` is not DOM-safe. |
| `DUPLICATE_ID` | error | An element with the same id already exists in the document. |
| `TITLE_REQUIRED` | error | `title` is empty. |
| `INVALID_BRANCHES` | error | `branches` is not 3 to 9 names. |
| `INVALID_SERIES` | error | `series` is not 1 to 10 `{ name, values }` with one number or `null` per branch (also in `setSeries()`, which then keeps the previous sets). |
| `PART_FAILED` | error | The ChartLegend or the Table could not be rendered; its own message says why. |
| `INVALID_HIGHLIGHT` | warning | `highlighted` is not 1 to as many positions of sets as colours (the first ones, or the current ones, are used), or `setHighlighted()` with no more sets than colours (all are coloured). |
| `INVALID_OPTION` | warning | Invalid `minValue`, `maxValue`, `headingLevel`, `format`, `locale`, `colors` (the six chart colours), `pinned` (no pinned set), `height` or `legend.position`; the default is used. `showTable()` without `tableView` is ignored. |

### Accessibility

- The chart is a `figure` named by its title. The drawing is a named group reachable with Tab; the arrow keys move from branch to branch and the values are announced ("Frontend, Team A 7, Team B 6"); the shapes themselves are hidden from screen readers.
- A coloured set is told apart by its colour and its point shape (with `markers:false`, by its colour and its name in the details and the legend); the legend names every set; the table lists every value.
- A pinned set's legend button is disabled (`aria-disabled`), so it stays announced as shown. The median is a line of its own in the details, the announcement and the table.
- The shapes and points keep their colours in forced-colours mode. The drawing stays the same in right-to-left pages.

### Choosing colours

The default colours are the six chart colours (`--c-chart-1` to `--c-chart-6`), the ones PieChart uses; they change with the theme. To choose others, pass 2 to 6 colour tokens in `colors` and check them:

- Contrast: each colour at least 3:1 against the chart's surface, in the light and in the dark theme (use tokens that change with the theme, or check both).
- Telling them apart: every pair of colours clearly different for normal vision and for the three kinds of colour blindness (deuteranopia, protanopia, tritanopia); a distance of 8 or more in OKLab (×100) between the simulated colours is the target, 15 or more for normal vision. Pairs of two shades of one hue are the weakest; spread the hues.
- Order: alternate the hues (e.g. blue, gold, blue, gold), so that the first sets are the most different.
- Keep the point shapes (`markers:true`) with more than four colours: with six, colour alone is not enough for every reader. The values are also in the details and in the table.
- Grey is taken: the sets not emphasised are light grey and the median is in the text colour, so leave grey and black out of `colors`.

The six chart colours pass the colour-blind distance in the light theme (the closest pair 11) but two of them have less than 3:1 contrast, and in the dark theme some pairs are close (about 7); the point shapes and the table make up for it. Four colours from the support tokens (blue `--c-support-1-dark-20`, dark gold `--c-support-3-dark-20`, teal `--c-support-2`, light gold `--c-support-3-light-20`) meet every check in the light theme.

### Median

The median of a branch is the middle value of the sets on that branch, once sorted: half of the sets score at or above it, half at or below it. With an even number of sets it is the mean of the two middle values; an empty value (`null`) is left out. It is computed over every set the app provides, so it does not move when the reader hides or emphasises sets.

The median outline joins the medians of the branches: it is a typical profile of the group, not a set of its own — no single set has to match it. With one set there is no median; with two it is their mean.

### Examples

```js
const chart = renderRadarChart(host,{ id:'skills', title:'Team skills', minValue:0, maxValue:10,
    branches:[ 'Design', 'Frontend', 'Backend', 'Testing', 'Data', 'Security', 'Communication' ],
    series:[ { name:'Team A', values:[ 8, 7, 5, 6, 4, 3, 9 ] }, { name:'Team B', values:[ 4, 6, 9, 7, 8, 6, 5 ] } ] });

// Me against five colleagues: me always shown, the median of the group, no point shapes, the legend under the chart.
renderRadarChart(other,{ id:'me', title:'My skills', minValue:0, maxValue:10, branches:SKILLS, series:PEOPLE, pinned:0,
    showMedian:true, markers:false, legend:{ position:'BOTTOM_MIDDLE' } });
```

### Files

| File | Responsibility |
| --- | --- |
| `radarChartIndex.js` | Public entry point; the only import surface. |
| `radarChartConfig.js` | Defaults, normalization, developer validation. |
| `radarChartComponent.js` | Scale, measuring and drawing, colour slots, legend, details by pointer and keyboard, table, updates. |
| `radarChartHTML.js` | Figure, web, shapes, points and the details box. |
| `radarChartErrors.js` | Developer error and warning catalog. |
| `radarChart.css` | Presentation. |
| `radarChartTESTS.md` | Test plan: the cases that prove this README (automatic ones in `tests/components/radarChart.test.mjs`). |
