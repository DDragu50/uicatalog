# HeatMap

## For business

### Overview

HeatMap shows many small results at once as coloured cells, grouped, e.g. the feedback on every touchpoint of each stage of a customer journey, or the visits per weekday and hour. In the LIST layout each group has its own cells (any number); in the GRID layout every group has one cell per category. The groups are columns (vertical) or rows (horizontal). A cell's colour is either its level, decided by the app (e.g. Best, Rather good, Neutral, Rather bad, Worst), or a step of a scale of numbers. A key names the colours; a cell without data is an empty outlined square. The details of a cell appear on hover and with the keyboard, and a click can open it in the app.

### When to use

- Use it to spot the good and bad spots among many results, grouped by stage, team, region or day.
- Use the LIST layout when the groups have different numbers of items (touchpoints per stage); the GRID layout when every group has the same categories (hours, quarters).
- Use a LineChart or a BarChart to read exact values over time.

### Key features

- LIST or GRID, vertical or horizontal.
- Levels from the app (2 to 5, best first; five by default) or numbers placed on five steps by the component.
- Colours that colour-blind readers can tell apart: good in two blues, bad in two reds, a grey middle; for numbers without a good side, one blue from light to dark.
- A key of the colours shown, with the ranges of the steps for numbers, and "No data" when a cell has none.
- Details of a cell on hover and with the arrow keys (announced); a click, Enter or Space reports the cell to the app.
- Column heads that do not fit are turned to read upwards, so narrow screens keep every name.
- An optional table view: a button shows the values as a basic table in the map's place and height, and the map again.

### Dependencies

| Dependency | Needed when | Purpose |
| --- | --- | --- |
| Design system (`design-system.css`) | Always | Chart colours, sizes and typography. |
| NumberFormat service | Always (loaded by the component's code) | The language of the numbers. |
| ChartColors service | `palette` (loaded by the component's code) | The four steps of the chosen colour. |
| SizeWatcher service | Always (loaded by the component's code) | Follows the width of the map (the column heads turn or not). |
| HeatMap styles (`heatMap.css`) | Always | Heads, cells, key and details. |
| Button component and `button.css` | `tableView` | "Show table" / "Show chart". |
| Table component and `table.css` | `tableView` | The table of values. |

### Not included

The app provides the groups, the cells and their levels or numbers; HeatMap does not load data, decide levels, or open anything on a click. Text inside the cells is not part of HeatMap; the table view is basic (no sorting, no fixed header, no pages).

## For designers

### Structure

```text
figure#{id}.ui-heat-map.ui-heat-map-layout-{list|grid}.ui-heat-map-{vertical|horizontal}
├── div.ui-heat-map-header
│   ├── h{2–6}#{id}-title.ui-heat-map-title
│   └── p.ui-heat-map-description                                   (description)
├── ul.ui-heat-map-key > li.ui-heat-map-key-item > span.ui-heat-map-swatch.ui-heat-map-colour-{colour}   (keyPosition BOTTOM: after the plot)
├── div.ui-heat-map-plot (tabindex 0, role group)
│   ├── div.ui-heat-map-grid (aria-hidden, except in a HORIZONTAL LIST with openGroups, where only its cells are; a CSS grid)
│   │   ├── span.ui-heat-map-label.ui-heat-map-column-label > span.ui-heat-map-label-text   (column heads)
│   │   ├── span.ui-heat-map-label.ui-heat-map-row-label > span.ui-heat-map-label-text      (row labels; HORIZONTAL LIST with
│   │   │       openGroups: > button.ui-heat-map-group[aria-expanded] with the group's name)
│   │   ├── span.ui-heat-map-link > span.ui-heat-map-link-bar + span.ui-heat-map-link-tick   (an open group: the joining line)
│   │   ├── span.ui-heat-map-item-name + span.ui-heat-map-cell                               (an open group: each cell's name, then its square)
│   │   ├── span.ui-heat-map-cells > span.ui-heat-map-cell.ui-heat-map-colour-{colour}       (LIST: a group's cells)
│   │   └── span.ui-heat-map-cell.ui-heat-map-colour-{colour}                                (GRID: each cell; cellStyle MARK:
│   │       > span.ui-heat-map-swatch.ui-heat-map-colour-{colour} + span.ui-heat-map-cell-text, on figure.ui-heat-map-cell-style-mark)
│   └── div.ui-heat-map-details (aria-hidden) → p.ui-heat-map-details-title, p.ui-heat-map-details-group, p.ui-heat-map-details-value
├── p.ui-heat-map-visually-hidden.ui-heat-map-announcer (aria-live polite)
├── div#{id}-values.ui-heat-map-table → Table   (tableView; hidden until shown)
└── div.ui-heat-map-footer > div.ui-heat-map-view → Button "Show table" / "Show chart"   (tableView)
```

Vertical LIST: the group names are heads on a grey band, each group's cells are a column of squares under its head. Horizontal LIST: the name starts the row, the squares follow and wrap; with `openGroups` the name is a button that opens the group: its cells are listed top to bottom, each name followed by its square, and the other groups show their names only. GRID: heads above the columns, labels before the rows, and each cell fills its column. Colours: `good-2`, `good-1`, `neutral`, `bad-1`, `bad-2` (levels, and numbers where high or low is good), `seq-1` to `seq-5` (numbers without a good side), `none` (no data: outlined).

### Visual options

| Option | Values | CSS class or attribute |
| --- | --- | --- |
| Layout | List, grid | `ui-heat-map-layout-list`, `ui-heat-map-layout-grid` |
| Direction | Groups as columns, groups as rows | `ui-heat-map-vertical`, `ui-heat-map-horizontal` |
| Key position | Above the map, under it | `ui-heat-map-key-top`, `ui-heat-map-key-bottom` |
| Colour | Diverging, sequential, no data | `ui-heat-map-colour-{good-2, good-1, neutral, bad-1, bad-2}`, `ui-heat-map-colour-seq-{1–5}`, `ui-heat-map-colour-step-{1–4}` (with a palette, lowest first), `ui-heat-map-colour-none` |
| Turned heads | Column heads read upwards | `ui-heat-map-turned` |
| Table view | The table in the map's place and height | `ui-heat-map-table-view` |

### States

| State | Look | Attribute |
| --- | --- | --- |
| Active cell | Ringed; the other cells faded; its details above it when there is room among the cells (the heads stay visible), else under it when there is room in the figure, else above it; `--space-md-1` away. | `ui-heat-map-cell-active` |
| Clickable | A pointer over the cells. | `ui-heat-map-clickable` |
| Focus | Focus ring around the cells. | `:focus-visible` on the plot |
| Open group | Its name framed in the accent colour (secondary button look; the other names: tertiary look); its cells listed beside it, joined to the name by a line. | `aria-expanded="true"` on `ui-heat-map-group` |

### Styling contract

`heatMap.css` has three parts, marked in the stylesheet. Restyle by writing the same selector with a new value in your own stylesheet, inside `@layer overrides` (preferred: library updates keep your changes), or by changing a value in your copy of the stylesheet. After each token come the parts it styles, named by their class without `ui-heat-map-` (as in Structure), with the option or state in brackets (joined by “+” when they apply together).

**1. Appearance — change freely** (colours, type, borders, corners, motion: only the look changes)

- Colours
  - `--c-text`: heat-map, cell-active (ring), details (border)
  - `--c-muted`: description, details-group, colour-none (border)
  - `--c-surface-hover`: column-label, group (hover)
  - `--c-accent`: group (open: border and text), link-bar, link-tick
  - `--c-chart-good-2`, `--c-chart-good-1`, `--c-chart-neutral`, `--c-chart-bad-1`, `--c-chart-bad-2`: colour-good-2, colour-good-1, colour-neutral, colour-bad-1, colour-bad-2
  - `--c-chart-<source>-2`, `--c-chart-<source>-3` and red's steps 1 and 2 (with `levelPalette`, from ChartColors `chartLevelColors()`, set on the root): colour-good-2, colour-good-1, colour-bad-2, colour-bad-1
  - `--c-chart-seq-1`, `--c-chart-seq-2`, `--c-chart-seq-3`, `--c-chart-seq-4`, `--c-chart-seq-5`: colour-seq-1 … colour-seq-5
  - `--c-chart-<source>-1` … `--c-chart-<source>-4` (with `palette`, from ChartColors): colour-step-4 … colour-step-1
  - `--c-surface`: colour-none, details, group (open)
  - `--c-border`: cell (MARK)
- Typography
  - `--font-ui`, `--fw-ui`: heat-map
  - `--font-ui`, `--fs-block-title`, `--fw-ui-strong`, `--lh-compact`: title
  - `--fs-caption`, `--lh-compact`: description, key, details
  - `--fs-caption`, `--fw-ui-medium`, `--lh-compact`: label, group (inherits the label's)
  - `--fs-caption`, `--lh-compact`: item-name
  - `--fw-ui-strong`: details-title, details-value
- Borders and corners
  - `--radius-xs`: cell
  - `--radius-control-small`: group
  - `--radius-pill`: swatch (a circle: key, details box, MARK cells)
  - `--border-thin`: colour-none, cell (MARK), group, link-bar, link-tick
  - `--border-thick`: cell-active (ring), details (the same line as the ring)
  - `--focus-outline`, `--focus-offset`: group (focus)
  - `--radius-popover`: details
- Elevation
  - `--shadow-popover`: details
- Motion
  - `--transition-1`: cell
  - `--opacity-muted`: cell (another cell active)

**2. Dimensions — change with care** (sizes and spacing: the component keeps working, its size changes)

- Spacing
  - `--space-md-1`: heat-map (the footer); key (columns); details (from the cell, set by the component)
  - `--space-xl-1`: header (to the key or the map that follows)
  - `--space-lg-1`: key (to the map: under the key when TOP, above it when BOTTOM)
  - `--space-sm-1`: header, column-label, details
  - `--space-sm-2`: key (rows), key-item, column-label, row-label, details-value, cell (MARK: gap)
  - `--space-sm-1`: cell (MARK: side padding)
  - `--chart-heat-gap`: grid, cells, link-tick (reaches across the gap to the name)
  - `--space-lg-1`: grid (HORIZONTAL LIST with openGroups: the column of the joining line)
  - `--space-md-1`: item-name (to its square)
  - `--space-sm-2`: group (side padding), link-tick
  - `--space-sm-2`: footer
  - `--padding-tooltip`: details
- Sizes
  - `--chart-heat-cell-size`: cell (LIST: side; GRID: least height), row-label (LIST), group, item-name (height: every row of an open list is one cell high), link-bar and link-tick (the middle of a row)
  - `--status-mark-size`: swatch (MARK: smaller in a cell narrower than it)

**3. Structure — don't change** (layout, behaviour, states, accessibility)

- `--focus-outline`, `--focus-offset`: plot (focus)
- `--z-raised`: details
- `--sr-only-size`: visually-hidden

## For AI-assisted development

### Instructions

- Read this README before writing code. Import only from `heatMapIndex.js`.
- LIST: pass `groups` as `{ name, cells:[ { name, level } ] }` (or `value` with `scale:'NUMBERS'`); a cell with `level:null` has no data.
- GRID: pass `categories` and, in each group, one cell per category: `{ level }`, `{ value }`, or the level or number itself, or `null`.
- The app decides the levels: pass your own `levels` (2 to 5 `{ id, name }`, best first) to rename or translate them, and the cells' `level` as one of the ids.
- With numbers, set `goodWhen:'HIGH'` or `'LOW'` for a diverging scale around `midValue` (e.g. 0 for NPS); leave `'NONE'` for amounts.
- Give each map a unique, DOM-safe `id`, and call `destroy()` before rendering into the same container again.

### Safety

- Texts are displayed as text; do not pass HTML.

### Example prompts

```text
Show our customer journey as a HeatMap: one column per stage with its touchpoints, coloured by feedback level, "No feedback" for those without, and open a touchpoint on click.
Show the visits per weekday and hour as a HeatMap grid, one row per weekday.
```

## For developers

### Business analysis

> **Component**: the HeatMap itself. **Consumer**: the developer who configures the HeatMap. **App**: the running application that uses the HeatMap; it provides the data. **User**: the person who reads the map.

**Cells**

- App provides the groups and their cells: each group with its own cells, or one cell per category. <!-- BA-01 -->
  - Component displays each group with its name and its cells: a column of squares per group, or a grid with heads and row labels. <!-- BA-02 -->
- Consumer chooses the direction: groups as columns or as rows (optional, columns by default). <!-- BA-03 -->
  - Component displays the groups as columns, or as rows whose cells wrap. <!-- BA-04 -->
  - Component adapts the column heads that do not fit: all heads are turned to read upwards. <!-- BA-05 -->

**Colours**

- App decides the level of each cell, from 2 to 5 levels, best first (optional, five by default). <!-- BA-06 -->
  - Component displays each level in its colour: good in blues, bad in reds, a grey middle. <!-- BA-07 -->
- App provides a number for each cell instead, and the consumer chooses which side is good (optional, none by default). <!-- BA-08 -->
  - Component displays each number in one of five steps: one blue from light to dark, or the diverging colours around a middle value. <!-- BA-09 -->
- Consumer chooses a palette from ChartColors for numbers with no good side (optional, the five blues by default). <!-- BA-26 -->
  - Component displays each number in one of the four steps of that colour, the highest values in the step with the most contrast; levels and the diverging colours keep their meaning. <!-- BA-27 -->
- Consumer chooses how a GRID cell shows its colour: the whole cell, or a circle followed by the value or the level's name (optional, the whole cell by default). <!-- BA-28 -->
  - Component displays each cell at its usual size with a circle in its colour and the value or the level's name, cut with "…" when it is too long; hovering keeps showing the whole cell in the box. <!-- BA-29 -->
- Consumer disables opening the groups of a HORIZONTAL LIST by their names (optional, enabled by default). <!-- BA-30 -->
  - Component displays the names as plain text. <!-- BA-31 -->
- User clicks a group's name, or presses Enter or Space on it. <!-- BA-32 -->
  - Component displays that group's cells top to bottom, each name followed by its square, starting level with the name, or moved up just enough to end on the last group when there is no room under it. <!-- BA-33 -->
  - Component hides the cells of the other groups; their names stay. <!-- BA-34 -->
  - Component marks the open name with a frame and joins it to its cells with a line. <!-- BA-35 -->
  - Component sends the group and whether it is now open to the app. <!-- BA-36 -->
- User clicks the open name again, or another name. <!-- BA-37 -->
  - Component closes the group and displays the whole map again, or opens the other group in its place. <!-- BA-38 -->
- Consumer chooses a colour for the good side of the levels, red staying the bad side (optional). <!-- BA-39 -->
  - Component displays the good levels in that colour's checked steps and the bad levels in red, in the cells, the key and the box on hover; it allows only colours that every reader tells apart from red. <!-- BA-40 -->
- App marks a cell without data. <!-- BA-10 -->
  - Component displays it as an empty outlined square. <!-- BA-11 -->
  - Component displays a key of the colours, with the ranges of the steps, and "No data" when a cell has none; each colour is a circle, also in the box shown on hover. <!-- BA-12 -->
- Consumer chooses where the key of the colours goes: above the map or under it (optional, above by default). <!-- BA-24 -->
  - Component displays the key there, in that order for screen readers too. <!-- BA-25 -->

**Details**

- User hovers over a cell, or moves from cell to cell with the arrow keys. <!-- BA-13 -->
  - Component displays the cell's name, its group and its level or value just above the cell (under it when there is no room above among the cells and there is room under it in the map, so the heads stay visible), and fades the other cells; the details close when the pointer leaves the map or moves onto a name or a heading. <!-- BA-14 -->
  - Component announces the group, the cell and its level or value. <!-- BA-15 -->
- User clicks a cell, or presses Enter or Space. <!-- BA-16 -->
  - Component sends the cell to the app. <!-- BA-17 -->

**Changes**

- App changes the groups. <!-- BA-18 -->
  - Component displays the new cells and key in place. <!-- BA-19 -->

**Table view**

- Consumer enables the table view (optional, off by default). <!-- BA-21 -->
  - Component displays a "Show table" button under the map; without the table view the map stands alone. <!-- BA-22 -->
  - Component keeps the map's height for a basic table of the values (GRID: one row per group, one column per category; LIST: one row per cell with its group and level or value), which scrolls inside it both ways (its sideways scrollbar always in view, its column header and first column fixed; never cards, no row numbers), hides the key and the cells, and displays "Show chart" to bring the map back. <!-- BA-23 -->

**Screen readers**

- Component exposes the map as a figure named by its title, the key as a named list, and the cells as a named group explored with the arrow keys. <!-- BA-20 -->

### Contracts

**Contracts:** Styling: three parts (Styling contract) · Form field: no · Actions: yes (onCellClick, the group names with onGroupToggle, the table Button) · Shared behaviour: yes, additions under Accessibility

### Public API

```js
import { renderHeatMap, DEFAULT_HEAT_MAP_CONFIG, DEFAULT_HEAT_MAP_LEVELS, HEAT_MAP_LAYOUTS, HEAT_MAP_DIRECTIONS, HEAT_MAP_KEY_POSITIONS, HEAT_MAP_SCALES, HEAT_MAP_GOOD_WHEN, HEAT_MAP_STEPS } from './heatMapIndex.js';

const map = renderHeatMap(container, config, onCellClick, onGroupToggle); // null after a developer error
```

| Member | Returns | Description |
| --- | --- | --- |
| `id` | string | The configured id. |
| `getElement()` | Element | The figure. |
| `setGroups(groups)` | — | Replaces the groups (the same rules as in the configuration); invalid groups are refused. |
| `showTable(shown)` | — | Shows the table (`true`) or the map (`false`); only with `tableView` (otherwise `INVALID_OPTION`). |
| `destroy()` | — | Stops watching the size, destroys the Button and the Table, clears the container. |

### Configuration

| Parameter | Type | Default | Allowed values / format | Applies when | Usage / description |
| --- | --- | --- | --- | --- | --- |
| `id` | string | — | Starts with a letter; letters, digits, `_ : . -`; unique in the document | Always | Required. The title gets `{id}-title`. |
| `title` | string | — | Text | Always | Required. The name of the map. |
| `description` | string | `''` | Text | Always | A short line under the title. |
| `headingLevel` | number | `3` | `2`–`6` | Always | Heading level of the title. |
| `layout` | string | `'LIST'` | `LIST`, `GRID` | Always | `LIST`: each group has its own cells. `GRID`: one cell per category. |
| `direction` | string | `'VERTICAL'` | `VERTICAL`, `HORIZONTAL` | Always | The groups as columns or as rows. |
| `cellStyle` | string | `'FILL'` | `FILL`, `MARK` | `layout:'GRID'` | `FILL`: each cell in its colour. `MARK`: each cell holds a circle in its colour, then the value (`NUMBERS`) or the level's name (`LEVELS`); the cell keeps its size and a long text is cut with "…" (hover shows it whole). |
| `keyPosition` | string | `'TOP'` | `TOP`, `BOTTOM` | Always | The key of the colours above the map (`TOP`) or under it (`BOTTOM`); the document order follows. |
| `groups` | array | — | 1 to 50 `{ name, cells }`; LIST: 0 to 100 cells `{ name, level }` or `{ name, value }`; GRID: one cell per category, `{ level }`, `{ value }`, the level, the number, or `null` | Always | Required. A cell without a name is called "Item n". |
| `categories` | array | `[]` | 1 to 100 names | `GRID` | The columns (VERTICAL: the rows) shared by every group. |
| `scale` | string | `'LEVELS'` | `LEVELS`, `NUMBERS` | Always | Whether the cells carry a level or a number. |
| `levels` | array | Best, Rather good, Neutral, Rather bad, Worst | 2 to 5 `{ id, name }`, unique ids, best first | `LEVELS` | The levels and their names; a cell's `level` is one of the ids (case-insensitive). |
| `goodWhen` | string | `'NONE'` | `NONE`, `HIGH`, `LOW` | `NUMBERS` | `NONE`: one blue, light to dark. `HIGH` or `LOW`: the diverging colours, that side good. |
| `palette` | string | `''` | `PRIMARY`, `SUPPORT_1`, `SUPPORT_2`, `SUPPORT_3`, `RED`, `AMBER`, `GREEN`, `BLUE` | `NUMBERS`, `goodWhen:'NONE'` | A ChartColors source: its four checked steps replace the five blues; the highest values take the step with the most contrast. `''`: the five blues. |
| `levelPalette` | string | `''` | `PRIMARY`, `SUPPORT_1`, `SUPPORT_2`, `BLUE` | `LEVELS` | The good side of the levels from a ChartColors source, red staying the bad side (its steps 2 and 3, red's 1 and 2; the middle stays grey). Only the sources that ChartColors finds safe with red for every reader, also colour-blind; Support 3, amber and green are not. `''`: the default blue and red. |
| `minValue` | number | `null` | Finite number, or `null` (from the data) | `NUMBERS` | The lowest value of the scale; lower values take the first step. |
| `maxValue` | number | `null` | Finite number, or `null` (from the data) | `NUMBERS` | The highest value of the scale; higher values take the last step. |
| `midValue` | number | `null` | Finite number, or `null` (halfway) | `HIGH`, `LOW` | The middle of the grey step. |
| `format` | object | `{}` | Intl.NumberFormat options | `NUMBERS` | Number format of the key and the details. |
| `prefix` | string | `''` | Text, written as shown | `NUMBERS` | Text before every number. |
| `suffix` | string | `''` | Text, written as shown | `NUMBERS` | Text after every number. |
| `openGroups` | boolean | `true` | `true`, `false` | `layout:'LIST'`, `direction:'HORIZONTAL'` | `true`: each group's name is a button that opens the group: its cells listed top to bottom with their names, beside the name (moved up just enough to end on the last group when there is no room under it), joined to it by a line; the other groups show their names only; one group open at a time. `false`: the names are plain text. |
| `tableView` | boolean | `false` | `true`, `false` | Always | `true`: a "Show table" button switches the map to a basic table of its values, in the map's place and height, and back. |
| `locale` | string | `''` | BCP 47 language tag | Always | Language of the numbers; empty: the page language. |
| `texts` | object | see description | `{ noData, cell, key, explore, range, open, showTable, showChart, group, item, value, table }` | Always | `'No data'`, the name of a cell without one `'Item {index}'`, the key's name `'Colours'`, the cells' name `'{title}: cells, use the arrow keys'`, a step `'{from} – {to}'`, `'press Enter to open'` (announced when `onCellClick` is given), and for the table view `'Show table'`, `'Show chart'`, the columns `'Group'`, `'Item'`, `'Value'`, and its name `'{title}: values'`. |

### Callbacks

| Callback | Arguments | Fires when | Does not fire when |
| --- | --- | --- | --- |
| `onCellClick` | `({ groupIndex, cellIndex, group, name, level, value }, instance)` | The user clicks a cell, or presses Enter or Space on the active cell. | Hover, the arrow keys, `setGroups()`, initial render. |
| `onGroupToggle` | `({ groupIndex, group, open }, instance)` | The user opens or closes a group by its name (HORIZONTAL LIST with `openGroups`): `open` is `true` when the group is now open. | Hover, the arrow keys, `setGroups()`, initial render. |

### Errors

HeatMap has no user errors. Developer errors prevent rendering; warnings are logged and rendering continues. Console format: `HeatMap "id" [LABEL]: message`.

| Label | Severity | Cause |
| --- | --- | --- |
| `CONTAINER_REQUIRED` | error | No container passed. |
| `ID_REQUIRED` | error | `id` is empty. |
| `UNSAFE_ID` | error | `id` is not DOM-safe. |
| `DUPLICATE_ID` | error | An element with the same id already exists in the document. |
| `TITLE_REQUIRED` | error | `title` is empty. |
| `INVALID_GROUPS` | error | `groups` do not fit the layout (also in `setGroups()`, which then keeps the previous groups). |
| `INVALID_LEVELS` | warning | `levels` is not 2 to 5 `{ id, name }` with unique ids; the default levels are used. |
| `INVALID_CELL` | warning | Cells with an unknown level or a value that is not a number (counted in one message); they are shown without data. |
| `INVALID_OPTION` | warning | Invalid `layout`, `direction`, `keyPosition`, `cellStyle`, `levelPalette`, `scale`, `goodWhen`, `minValue`, `maxValue` or `midValue`; the default is used. `showTable()` without `tableView` is ignored. |

### Accessibility

- The map is a `figure` named by its title. The cells are a named group reachable with Tab: the arrow keys move along a group and across groups (in the direction they are drawn, mirrored in right-to-left pages), Home and End go to the first and last cell of the group (with Control, of the map), Escape hides the details, and each cell is announced ("Plan, Touchpoint 2: Rather good"). The cells themselves are hidden from screen readers.
- The key is a named list, so every colour has a name; the details and the announcement write the level or the value, so colour is never the only cue. The colours keep apart for colour-blind readers.
- With `onCellClick`, Enter and Space report the active cell, and the announcement says so.
- HORIZONTAL LIST with `openGroups`: each group's name is a button (`aria-expanded`), reached with Tab after the cells and opened or closed with Enter or Space. With a group open, only its cells are in the map: Up and Down move along its list. The joining line and the cells' names are hidden from screen readers (the announcement reads them).
- The cells and swatches keep their colours in forced-colours mode.

### Examples

```js
// LIST: each stage has its own touchpoints (any number), each with a feedback level (null: no feedback yet).
const journey = renderHeatMap(host,{ id:'journey', title:'Touchpoints map', description:'Feedback per touchpoint, by stage',
    texts:{ noData:'No feedback' },
    groups:[
        { name:'Understand', cells:[ { name:'Website', level:'BEST' }, { name:'Product blog', level:'RATHER_GOOD' }, { name:'Analyst report', level:null } ] },
        { name:'Sell', cells:[ { name:'Sales call', level:'NEUTRAL' }, { name:'Product demo', level:'RATHER_GOOD' }, { name:'Quote', level:'RATHER_BAD' }, { name:'Contract', level:null } ] },
        { name:'Use', cells:[ { name:'Onboarding', level:'RATHER_GOOD' }, { name:'Help centre', level:'WORST' } ] }
    ] },
    cell => openTouchpoint(cell.groupIndex,cell.cellIndex));

// GRID: every stage on the same channels, with a satisfaction score; the key under the map.
renderHeatMap(other,{ id:'channels', title:'Satisfaction by channel', layout:'GRID', scale:'NUMBERS', goodWhen:'HIGH', midValue:50,
    minValue:0, maxValue:100, suffix:'%', keyPosition:'BOTTOM', categories:[ 'Website', 'Email', 'Phone', 'Store', 'App' ],
    groups:[ { name:'Understand', cells:[ 88, 72, null, 64, 80 ] }, { name:'Sell', cells:[ 70, 58, 45, 81, 62 ] }, { name:'Use', cells:[ 76, 40, 52, null, 90 ] } ] });
```

### Files

| File | Responsibility |
| --- | --- |
| `heatMapIndex.js` | Public entry point; the only import surface. |
| `heatMapConfig.js` | Defaults, levels, normalization of groups and cells, developer validation. |
| `heatMapComponent.js` | Colours and steps, key, grid, turned heads, details, keyboard, click, table view, updates. |
| `heatMapHTML.js` | Figure, key, grid placement, details box. |
| `heatMapErrors.js` | Developer error and warning catalog. |
| `heatMap.css` | Presentation. |
| `heatMapTESTS.md` | Test plan: the cases that prove this README (automatic ones in `tests/components/heatMap.test.mjs`). |
