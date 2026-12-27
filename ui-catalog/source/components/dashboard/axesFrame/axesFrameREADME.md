# AxesFrame

## For business

### Overview

AxesFrame is the frame of a chart: the title, the periods shown with buttons to move them, the value axis with round steps, the category axis (e.g. the months, written "Mar'26"), the grid lines and an optional target line. It draws no data itself: bar and line charts draw into it, and they bring their own legend with the table of values. It always fits its space: when not all periods fit the width, it shows the latest ones that fit, without scrolling, e.g. "Oct'25 – Jan'26"; the arrows show earlier or later periods, a quarter of the range at a time. Typical uses: the base of every bar, line and area chart on a dashboard.

### When to use

- Use it as the base of a chart with a category axis and a value axis (bars, lines, areas).
- Use Sparkline for a small chart without axes.
- Use a pie or donut chart (not based on AxesFrame) for the shares of one whole.

### Key features

- A title and an optional description.
- The consumer says what the x values are (`xType`): texts as given (companies), numbers (written with `xFormat`), or dates by day, week, month, quarter or year (`xUnit`), written short in the page language, e.g. "15 Mar'26", "W11'26", "Mar'26", "Q1'26", "2026".
- The values shown, e.g. "Oct'25 – Jan'26" or "1–18 of 65", with the Pagination arrows (a quarter of the view, or a whole page, at a time: `step`) and a reset button (↺, "Reset view") back to the start view (`startAt`: the latest dates, the first texts or numbers).
- All values when they fit (at most `maxVisible`), otherwise as many as fit, from the start side; labels horizontal when they fit, else at 45 degrees. With `movable:false`, no arrows: the start view is always drawn (the range bar still says which values), and labels that do not fit are written every second (third, …) one.
- A value axis with round steps that covers the data, zero and the target, with the page's number format and an optional text before or after the numbers ("$", "%").
- A dashed target line with its value.
- Each axis (line, ticks, labels) and the grid lines can be hidden.
- It follows the size of its space and redraws when it changes.
- Optional titles for the category axis and the value axis.
- For charts: a minimum column width (bars), and the values of a period on hover and with the arrow keys.

### Dependencies

| Dependency | Needed when | Purpose |
| --- | --- | --- |
| Design system (`design-system.css`) | Always | Chart colours, sizes and typography. |
| NumberFormat service | Always (loaded by the component's code) | The language of the numbers and the check of `format`. |
| SizeWatcher service | Always (loaded by the component's code) | Follows the size of the drawing area (draws again). |
| Button component and `button.css` | Always (loaded by the frame's code) | The arrows and the reset button of the range bar. |
| Tooltip component and `tooltip.css` | `tooltipMode` `TOOLTIP` (default) | The names of the three icon buttons. |
| Font Awesome | Always | The icons of the three buttons. |
| AxesFrame styles (`axesFrame.css`) | Always | Title, range bar, axes, grid and target. |

### Not included

AxesFrame draws no bars, lines or points, and has no legend, tooltips for values or table view: those belong to the charts that use it. The arrows move within the categories given; loading more data is the app's choice (`onRangeChange`). Horizontal bar charts (categories on the vertical axis) and two value axes are not supported (two measures of different scale belong in two charts).

## For designers

### Structure

```text
figure#{id}.ui-axes-frame                                                  (aria-labelledby the title)
├── div.ui-axes-frame-header
│   ├── h{2–6}#{id}-title.ui-axes-frame-title  "Sales"
│   └── p.ui-axes-frame-description  "Last 12 months"                     (optional)
├── div.ui-axes-frame-navigation  role="group"
│   ├── p.ui-axes-frame-range  "Oct'25 – Jan'26"                          (aria-live="polite")
│   └── span.ui-axes-frame-button × 3 → Button (icon, tertiary): earlier ‹, later ›, reset ↺ (step PAGE: previous ‹, next ›, reset ↺); data-button earlier, later, reset; movable false: none (the range text stays)
├── p.ui-axes-frame-y-title  "Score"                                       (yTitle)
├── div.ui-axes-frame-plot                                                (with setDetails: tabindex="0", role="group", named)
│   ├── svg.ui-axes-frame-svg                                             (aria-hidden)
│   ├── g.ui-axes-frame-focus → rect.ui-axes-frame-focus-band             (the period with its details)
│   ├── g.ui-axes-frame-grid → line.ui-axes-frame-grid-line
│   ├── g.ui-axes-frame-marks                                             (drawn by charts)
│   ├── g.ui-axes-frame-axes → line.ui-axes-frame-axis-line, line.ui-axes-frame-tick, text.ui-axes-frame-label.ui-axes-frame-{x|y}-label
│   ├── g.ui-axes-frame-target → line.ui-axes-frame-target-line, text.ui-axes-frame-label.ui-axes-frame-target-label
│   └── div.ui-axes-frame-details                                         (aria-hidden; the box with the values)
│       ├── p.ui-axes-frame-details-title  "Mar'26"
│       ├── ul.ui-axes-frame-details-list → li.ui-axes-frame-detail → span.ui-axes-frame-detail-mark.ui-axes-frame-detail-mark-{square|circle|triangle|diamond|line}, -name, -value, -note (noteMark STAR: svg.ui-axes-frame-detail-note-mark first)   (the square keeps sharp corners)
│       └── p.ui-axes-frame-details-more
├── p.ui-axes-frame-x-title  "Companies"                                   (xTitle)
├── p.ui-axes-frame-visually-hidden.ui-axes-frame-announcer               (aria-live: the values read with the keyboard)
└── p.ui-axes-frame-visually-hidden.ui-axes-frame-summary
```

The title is above the range bar; the drawing takes the full width. The range bar shows the periods, then the arrows and the reset button (↺), the same icon buttons as Pagination. Labels are small and grey, the grid is light, the axes are a little darker. The target is a dashed dark line with its value at the right end, on a halo so it stays readable over marks. The x axis line is drawn at zero when the values go below zero. The axis titles are small and grey: the value axis title above the drawing at its start, the category axis title centred under it.

### Visual options

| Option | Values | CSS class or attribute |
| --- | --- | --- |
| X labels | Automatic, horizontal, 45 degrees, 90 degrees | `transform="rotate(-45 …)"` (VERTICAL: `rotate(-90 …)`) on `text.ui-axes-frame-x-label` |
| Axes | Category axis, value axis, grid lines (each shown or hidden) | — |
| Target | Shown, none | `g.ui-axes-frame-target` |
| Navigation | By a quarter (`step` QUARTER: "Oct'25 – Jan'26"), by pages (`step` PAGE: "1–18 of 65"), or none (`movable:false`: the range text without buttons) | `p.ui-axes-frame-range` text |
| Axis titles | Category axis, value axis (each optional) | `p.ui-axes-frame-x-title`, `p.ui-axes-frame-y-title` |
| Hidden drawing | The title and the range bar only | `ui-axes-frame-plot-hidden` |

### States

| State | Look | Attribute |
| --- | --- | --- |
| Nothing to move | The arrow (or the reset button) is disabled: earlier at the first value, later at the last, reset in the start view (`startAt`). | Button `disabled` |
| Details (with `setDetails`) | The period under the pointer, or chosen with the arrow keys, has a grey column and a box with its values. | `g.ui-axes-frame-focus`, `div.ui-axes-frame-details` |
| Focus (with `setDetails`) | The focus ring around the drawing. | `:focus-visible` |

### Styling contract

`axesFrame.css` has three parts, marked in the stylesheet. Restyle by writing the same selector with a new value in your own stylesheet, inside `@layer overrides` (preferred: library updates keep your changes), or by changing a value in your copy of the stylesheet. After each token come the parts it styles, named by their class without `ui-axes-frame-` (as in Structure), with the option or state in brackets (joined by “+” when they apply together). Text uses the typography roles of `design-system.css`; border sides are physical (top, right, bottom, left).

**1. Appearance — change freely** (colours, type, borders, corners, motion: only the look changes)

- Colours
  - `--c-text`: frame, range, target line, target label, details
  - `--c-muted`: description, label, detail note, details more, x title, y title
  - `--c-surface`: target label (halo), details
  - `--c-surface-hover`: focus band
  - `--c-border`: details
  - `--c-chart-axis`: axis line, tick
  - `--c-chart-grid`: grid line
- Typography
  - `--font-ui`: frame, title, label
  - `--fw-ui`: frame, label
  - `--fs-block-title`: title
  - `--fw-ui-strong`: title, target label, details title, detail value
  - `--fw-ui-medium`: range, x title, y title
  - `--fs-label`: range
  - `--lh-compact`: title, description, range, details, x title, y title
  - `--fs-caption`: description, label, details, x title, y title
- Borders and corners
  - `--border-thin`: axis line, tick, grid line, details
  - `--border-thick`: target line, target label (halo)
  - `--radius-popover`: details
- Shadows
  - `--shadow-popover`: details
- Spacing
  - `--space-sm-3`, `--space-sm-2`: target line (dashes)

**2. Dimensions — change with care** (sizes and spacing: the component keeps working, its size changes)

- Spacing
  - `--space-md-1`: frame
  - `--space-sm-1`: header, navigation, details list
  - `--space-sm-2`: range, details list, detail
  - `--padding-tooltip`: details
- Sizes
  - `--chart-plot-height`: plot
  - `--size-md-2`: details
  - `--chart-swatch-size`: detail mark
  - `--chart-star-size`: detail note mark (`noteMark:'STAR'`)
  - `--border-thick`: detail mark (line)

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

- Read this README before writing code. Import only from `axesFrameIndex.js`.
- AxesFrame is a frame: draw the data with `observeLayout(layout => …)` into `layout.marks` (an SVG group), using `layout.categories` (the categories shown, with their `index` and `x`), `layout.band` (the column width), `layout.y(value)` and `layout.baseline` (the zero line). Redraw everything on every call: it comes after each resize, each move of the range and each change.
- Draw only the categories in `layout.categories`; never add scrolling: the frame shows the periods that fit, and its arrows move them.
- Say what the x values are: `xType:'DATE'` with `xUnit` (`'2026-03'` for months, `'2026-Q1'` for quarters, Dates also work), `xType:'NUMBER'` with `xFormat`, or texts (the default); the frame writes the labels and chooses where the view starts and how it moves (change it with `startAt` and `step`).
- Pass `minValue` and `maxValue` (the lowest and highest value of all your data, not only of the periods shown) so the value axis does not jump when the range moves; the target and zero are added.
- The legend, the series colours and the table of values belong to the chart built on the frame.
- Bar charts: pass the width one period needs (bars and gaps, in pixels) with `slotWidth` / `setSlotWidth()`; the frame then fits fewer periods.
- Pass `setDetails(index => ( { title, rows:[ { name, value, note, noteMark, color, shape, line } ], more, anchor } ))` to show the values of a period on hover and with the arrow keys (texts, already formatted; `shape` and `line` as in ChartLegend items, so a row shows the same mark as the legend; `noteMark:'STAR'` puts a small star in the row's colour before the note); `anchor` (a number, optional) is the value whose height the box takes.
- Give each frame a unique, DOM-safe `id`, a `title`, and call `destroy()` before rendering into the same container again.

### Safety

- Texts are displayed as text; do not pass HTML.

### Example prompts

```text
Build a monthly sales bar chart on AxesFrame: 24 months from 2025-01, a target of $70,000, values in dollars.
```

## For developers

### Business analysis

> **Component**: the AxesFrame itself. **Consumer**: the developer who configures the AxesFrame and draws a chart on it. **App**: the running application that uses the AxesFrame; it provides the data. **User**: the person who reads the chart.

**Title**

- Consumer provides the title, e.g. "Sales", and a description (optional), e.g. "Last 12 months". <!-- BA-01 -->

**Categories**

- App provides the categories: texts, or months (e.g. "2026-03"). <!-- BA-07 -->
  - Component displays all of them when they fit the width; otherwise as many as fit, from the start side (the latest dates, the first texts or numbers, or as chosen), without scrolling. <!-- BA-08 -->
  - Component displays the labels horizontally when they fit, otherwise at 45 degrees; very long labels are shortened with "…". <!-- BA-09 -->
  - Component displays months short with the year, e.g. "Mar'26", in the page language. <!-- BA-23 -->
- Consumer chooses horizontal or 45-degree labels instead of the automatic choice (optional). <!-- BA-10 -->

**Periods shown**

- Component displays the periods shown above the drawing, e.g. "Oct'25 – Jan'26", with an arrow for earlier periods, an arrow for later periods and a reset button (↺, "Reset view") back to the start view, the same for every type of x values. <!-- BA-24 -->
- User clicks an arrow. <!-- BA-25 -->
  - Component moves the periods shown by a quarter of them (at least one), within the categories given, and reports the new range to the app. <!-- BA-26 -->
- User clicks the reset button. <!-- BA-27 -->
  - Component displays the start view again: the values that fit from the start side. <!-- BA-28 -->
- Component disables the arrows and the reset button when there is nothing to move, e.g. when every period fits. <!-- BA-29 -->
- Component keeps the start side of the values shown when the width changes (the end when the view starts at the last values). <!-- BA-30 -->

**What the x values are, and how the view moves**

- Consumer chooses moving page by page (the default for texts and numbers). <!-- BA-36 -->
  - Component displays the range as "1–18 of 65", arrows for the previous and next page, and the reset button back to the start view. <!-- BA-37 -->
- User clicks an arrow, or the reset button. <!-- BA-38 -->
  - Component moves by a whole page (the last page stays full, so it may repeat values), or back to the start view, and reports the new range to the app. <!-- BA-39 -->
- Consumer provides the type of the x values: texts, numbers or dates of one unit (day, week, month, quarter, year). <!-- BA-48 -->
  - Component displays the labels for that type: texts as given, numbers in the number format given, dates short in the page language ("15 Mar'26", "W11'26", "Mar'26", "Q1'26", "2026"), and says them in full to screen readers. <!-- BA-49 -->
  - Component displays the view from the latest dates, or from the first texts or numbers, and moves dates by a quarter of the view and texts or numbers by pages, unless the consumer chooses otherwise. <!-- BA-50 -->
- Consumer provides the most values to show at once (optional). <!-- BA-51 -->
  - Component displays at most that many, fewer when they do not fit. <!-- BA-52 -->
- Consumer disables moving the view (optional). <!-- BA-53 -->
  - Component removes the arrows and the reset button and always displays the start view (at most the most values given) in the space there is, writing only every second (third, …) label when they do not fit. <!-- BA-54 -->

**Axis titles**

- Consumer provides a title for the category axis and for the value axis (optional), e.g. "Companies" and "Score". <!-- BA-40 -->
  - Component displays the value axis title above the drawing and the category axis title under it. <!-- BA-41 -->

**Hidden drawing**

- Consumer chooses to hide the drawing while a chart shows its table in its place. <!-- BA-42 -->
  - Component hides the drawing and the axis titles, keeps the title and the range bar, and keeps moving the range by the same number of categories. <!-- BA-43 -->

**Values**

- App provides the lowest and highest value of the data (optional). <!-- BA-11 -->
  - Component displays a value axis with round steps covering the values, zero and the target. <!-- BA-12 -->
- Consumer disables zero in the value axis (optional). <!-- BA-13 -->
- Consumer chooses the number format, the language and a text before or after the numbers (optional). <!-- BA-14 -->

**Target**

- App provides a target (optional). <!-- BA-15 -->
  - Component displays a dashed line across the drawing with its value, e.g. "Target $70,000". <!-- BA-16 -->

**Axes and grid**

- Consumer disables the category axis, the value axis or the grid lines (optional). <!-- BA-17 -->
  - Component hides the axis line, its ticks and its labels; the grid lines have their own option. <!-- BA-18 -->

**Size**

- Component adapts to the width and height of its space, and redraws when they change. <!-- BA-19 -->

**Charts**

- Consumer adds the marks of a chart with the layout: the categories shown with their positions, the value scale, the zero line and the layer to draw into. <!-- BA-20 -->
  - Component sends the new layout after every change: size, periods shown, categories, values, target. <!-- BA-21 -->
- Consumer provides the minimum width of one period, e.g. the bars of a bar chart (optional). <!-- BA-31 -->
  - Component displays fewer periods when they need more width, still without scrolling. <!-- BA-32 -->
- Consumer provides the details of a period, e.g. the value of each series (optional). <!-- BA-33 -->
- User hovers over a period, or moves along the periods with the arrow keys. <!-- BA-34 -->
  - Component displays the period's column in grey and a box with its details, and announces them when the keyboard moves. <!-- BA-35 -->
  - Component marks a note with a small star in the row's colour when the details ask for it (`noteMark:'STAR'`). <!-- BA-55 -->
  - Component displays each row's mark as in ChartLegend: its point shape (filled, empty, cross or none) and its line type, in its colour. <!-- BA-45 -->
- Consumer chooses vertical labels for the categories (optional). <!-- BA-46 -->
  - Component displays each label at 90 degrees, reading upwards, under its tick, in the narrowest columns; a long label takes at most 40% of the height and is shortened with "…". <!-- BA-47 -->
  - Component displays the box beside the period, at the height of the anchor value the consumer provides (e.g. the highest emphasised value), or at the top without one. <!-- BA-44 -->

**Screen readers**

- Component exposes the chart as a figure named by its title, with the range bar as a named group whose text is announced when it changes, and a hidden summary of the value range, the periods shown and the target. <!-- BA-22 -->

### Contracts

**Contracts:** Styling: three parts (Styling contract) · Form field: no · Actions: yes (Button) · Shared behaviour: yes, additions under Accessibility

### Public API

```js
import { renderAxesFrame, DEFAULT_AXES_FRAME_CONFIG, AXES_FRAME_LABEL_ANGLES, AXES_FRAME_X_TYPES, AXES_FRAME_X_UNITS, AXES_FRAME_START_AT, AXES_FRAME_STEPS, AXES_FRAME_TOOLTIP_MODES } from './axesFrameIndex.js';

const frame = renderAxesFrame(container, config, onRangeChange); // null after a developer error
const stop = frame.observeLayout(layout => { /* draw into layout.marks */ });
```

| Member | Returns | Description |
| --- | --- | --- |
| `id` | string | The configured id. |
| `getElement()` | Element | The figure element. |
| `getLayout()` | object | The current layout (below), or `null` while the frame has no size. |
| `observeLayout(observer)` | function | Calls `observer(layout)` now (when there is a layout) and after every change; returns the function that stops it. |
| `setCategories(categories)` | — | Replaces the categories and shows the start view; an invalid list is refused. |
| `setValueRange(min, max)` | — | Replaces the value range. |
| `setTarget(target)` | — | Changes or removes (`null`) the target. |
| `setSlotWidth(width)` | — | Changes the minimum width of one period, in pixels (`0`: none). |
| `setDetails(details)` | — | Sets (or removes, `null`) `details(index) → { title, rows:[ { name, value, note, noteMark, color, shape, line } ], more, anchor }` (`shape`: as in ChartLegend, `SQUARE` by default; `line`: `SOLID`, `DOTTED`, `DASHED` or none) (`anchor`: the value whose height the box takes); the drawing then shows them on hover and with the arrow keys (Left, Right, Home, End, Escape). |
| `setPlotHidden(hidden)` | — | Hides (`true`) or shows the drawing and the axis titles; the title and the range bar stay, and the layout keeps its last size while hidden. |
| `showEarlier()`, `showLater()`, `showLatest()`, `showFirst()` | — | Move the values shown like the buttons (`showLatest`: to the last categories, `showFirst`: to the first); `onRangeChange` does not fire; nothing with `movable:false`. |
| `destroy()` | — | Stops following the size, destroys the buttons, clears the container. |

The layout: `{ width, height, plot:{ left, top, width, height }, categories:[ { index, value, label, text, x } ], labels, first, last, count, total, offset, atLatest, band, labelAngle, x(index), y(value), baseline, domain:{ min, max }, ticks:[ { value, y, text } ], target:{ value, y, text } | null, marks }`. Coordinates are pixels of the SVG; `index` is the position in `categories` (use it to find the data); `labels` are the labels of all categories (e.g. for a table); `marks` is the SVG group to draw into (never cleared by the frame).

### Configuration

| Parameter | Type | Default | Allowed values / format | Applies when | Usage / description |
| --- | --- | --- | --- | --- | --- |
| `id` | string | — | Starts with a letter; letters, digits, `_ : . -`; unique in the document | Always | Required. |
| `title` | string | — | Text | Always | Required. The name of the chart (its heading). |
| `description` | string | `''` | Text | Always | A short line under the title, e.g. "Last 12 months". |
| `headingLevel` | number | `3` | `2`–`6` | Always | Heading level of the title, to fit the page outline. |
| `categories` | array | — | At least one value of `xType`: texts or numbers (STRING), numbers (NUMBER), dates of `xUnit` (DATE, see there); in order (dates oldest first) | Always | Required. The x values; the chart's values match them by position. |
| `xType` | string | `'STRING'` | `STRING`, `NUMBER`, `DATE` | Always | What the x values are. `STRING`: texts shown as given (companies). `NUMBER`: numbers written with `xFormat`. `DATE`: dates of `xUnit`, written short in the page language. |
| `xUnit` | string | `'MONTH'` | `DAY` (`'2026-03-15'`), `WEEK` (`'2026-W11'`, ISO), `MONTH` (`'2026-03'`), `QUARTER` (`'2026-Q1'`), `YEAR` (`'2026'` or `2026`); each also takes a Date or `'2026-03-15'` | `xType:'DATE'` | The unit of the dates: "15 Mar'26", "W11'26", "Mar'26", "Q1'26", "2026". |
| `xFormat` | object | `{}` | Intl.NumberFormat options | `xType:'NUMBER'` | How the x numbers are written, e.g. `{ style:'unit', unit:'kilogram' }`. |
| `startAt` | string | `'LAST'` for DATE, else `'FIRST'` | `FIRST`, `LAST` | Always | Where the view starts and stays when the width changes; the reset button goes back there. |
| `step` | string | `'QUARTER'` for DATE, else `'PAGE'` | `QUARTER`, `PAGE` | `movable` | How far the arrows move: a quarter of the view (the range bar reads "Oct'25 – Jan'26") or a whole page ("1–18 of 65"). |
| `movable` | boolean | `true` | `true`, `false` | Always | `false`: no arrows and no reset button (the range bar keeps its text); the start view (at most `maxVisible` values) is always drawn in the space there is, every second (third, …) label written when they do not fit; `slotWidth` is not used. |
| `maxVisible` | number | `0` | Whole number, 0 or more (`0`: as many as fit) | Always | The most values shown at once (e.g. `12` for a year of months); fewer when they do not fit. |
| `xTitle` | string | `''` | Text | Always | The title of the category axis, under the drawing. |
| `yTitle` | string | `''` | Text | Always | The title of the value axis, above the drawing. |
| `minValue` | number | `null` | Finite number, not greater than `maxValue` | Always | The lowest value of the data. |
| `maxValue` | number | `null` | Finite number, not less than `minValue` | Always | The highest value of the data. |
| `includeZero` | boolean | `true` | `true`, `false` | Always | Keeps zero in the value axis (bars need it). |
| `target` | number | `null` | Finite number, or `null` | Always | A dashed target line with its value. |
| `format` | object | `{}` | Intl.NumberFormat options | Always | Number format of the value axis and the target. |
| `prefix` | string | `''` | Text, written as shown | Always | Text before every number, e.g. `'$'`. |
| `suffix` | string | `''` | Text, written as shown | Always | Text after every number, e.g. `'%'` or `' pcs'`. |
| `locale` | string | `''` | BCP 47 language tag | Always | Language of the numbers; empty: the page language (`<html lang>`). |
| `xLabelAngle` | string | `'AUTO'` | `AUTO`, `HORIZONTAL`, `DIAGONAL`, `VERTICAL` | `showXAxis` | `AUTO`: horizontal when the labels fit, else 45 degrees. `HORIZONTAL` shows fewer periods instead. `DIAGONAL`: always 45 degrees. `VERTICAL`: always 90 degrees, reading upwards (the narrowest columns; long labels take at most 40% of the height, cut with "…"). |
| `showXAxis` | boolean | `true` | `true`, `false` | Always | The category axis: line, ticks and labels. |
| `showYAxis` | boolean | `true` | `true`, `false` | Always | The value axis: line, ticks and labels. |
| `showGrid` | boolean | `true` | `true`, `false` | Always | The horizontal grid lines. |
| `slotWidth` | number | `0` | Pixels, 0 or more | Always | The minimum width of one period (charts with bars); fewer periods are shown when they need more. |
| `tooltipMode` | string | `'TOOLTIP'` | `NONE`, `TITLE`, `TOOLTIP` | Always | How the three icon buttons show their names on hover and keyboard focus (as in Button and Pagination). |
| `texts` | object | see description | `{ target, range, summary, targetSummary, navigation, earlier, later, explore, pageRange, pageSummary, pageNavigation, previousPage, nextPage, resetView, week, weekLong, quarter, quarterLong }` | Always | `'Target {target}'`, `'{first} – {last}'`, the hidden `'Values from {min} to {max}. Periods {first} to {last}.'` and `'Target {target}.'`, the range bar's name `'Periods shown'`, the button names `'Earlier periods'`, `'Later periods'`, the reset button's name and hint `'Reset view'` (`resetView`, for every x type), the week and quarter labels `"W{week}'{yy}"`, `'week {week}, {year}'`, `"Q{quarter}'{yy}"`, `'Q{quarter} {year}'` (short, then spoken), and the name of the drawing with details `'{title}: values by period. Use the left and right arrow keys.'`. With `step` PAGE: `'{from}–{to} of {total}'`, the hidden `'Values from {min} to {max}. Items {from} to {to} of {total}.'`, `'Items shown'`, `'Previous items'`, `'Next items'`. |

### Callbacks

| Callback | Arguments | Fires when | Does not fire when |
| --- | --- | --- | --- |
| `onRangeChange` | `({ first, last, count, total, atLatest, atFirst, firstCategory, lastCategory }, instance)` | The user moves the periods shown with an arrow or the reset button. | `showEarlier()`, `showLater()`, `showLatest()`, `showFirst()`, `setCategories()`, a change of width, initial render. |

### Errors

AxesFrame has no user errors of its own. Developer errors prevent rendering; warnings are logged and rendering continues. Console format: `AxesFrame "id" [LABEL]: message`.

| Label | Severity | Cause |
| --- | --- | --- |
| `CONTAINER_REQUIRED` | error | No container passed. |
| `ID_REQUIRED` | error | `id` is empty. |
| `UNSAFE_ID` | error | `id` is not DOM-safe. |
| `DUPLICATE_ID` | error | An element with the same id already exists in the document. |
| `TITLE_REQUIRED` | error | `title` is empty. |
| `INVALID_CATEGORIES` | error | `categories` is not a list of at least one value of `xType` (texts or numbers, numbers, or dates of `xUnit`) (also in `setCategories()`, which then keeps the previous list). |
| `INVALID_RANGE` | warning | `minValue` or `maxValue` is not a finite number, or `minValue` is greater than `maxValue`; 0–1 is used. |
| `INVALID_OPTION` | warning | Invalid `xType`, `xUnit`, `xFormat`, `startAt`, `step`, `maxVisible`, `xLabelAngle`, `tooltipMode`, `slotWidth`, `headingLevel`, `target`, `format`, `locale`, or an observer that is not a function; the default is used. |

### Accessibility

- The chart is a `figure` named by its title; the heading level fits the page outline.
- The range bar is a group named "Periods shown"; its text is announced when it changes (`aria-live="polite"`). The three buttons are Buttons with names; disabled buttons say so.
- The drawing is hidden from screen readers; a hidden summary gives the value range, the periods shown and the target. Charts built on AxesFrame add the values (e.g. a table view).
- With details, the drawing is a named group reachable with Tab; the arrow keys move along the periods shown and the values are announced (`aria-live`); the box itself is hidden from screen readers, so nothing is read twice.
- The drawing and the range bar stay left to right in right-to-left pages (earlier periods on the left).
- The axis titles are plain text in the figure, read in order: the value axis title before the drawing, the category axis title after it.

### Examples

```js
const months = Array.from({ length:24 },( _, index ) => `${2025 + Math.floor(index / 12)}-${String(index % 12 + 1).padStart(2,'0')}`);
const sales = months.map(( _, index ) => 30000 + index * 2000);
const frame = renderAxesFrame(host,{ id:'sales-chart', title:'Sales', description:'Monthly', xType:'DATE', xUnit:'MONTH', categories:months,
    minValue:0, maxValue:Math.max(...sales), target:70000, prefix:'$' },
    range => console.log(range.firstCategory,range.lastCategory));

// A simple bar chart, redrawn on every layout (size, range moved, changes).
frame.observeLayout(layout =>
{
    layout.marks.innerHTML = layout.categories.map(category =>
        `<rect x="${category.x - layout.band * 0.3}" width="${layout.band * 0.6}" y="${layout.y(sales[category.index])}" height="${layout.baseline - layout.y(sales[category.index])}" fill="var(--c-chart-mono-1)"/>`).join('');
});
```

### Files

| File | Responsibility |
| --- | --- |
| `axesFrameIndex.js` | Public entry point; the only import surface. |
| `axesFrameConfig.js` | Defaults, normalization, developer validation. |
| `axesFrameComponent.js` | Measuring, the values shown and their moves, the labels by x type, label angle, value scale, layout, resizing. |
| `axesFrameHTML.js` | Figure, range bar and the SVG layers (grid, axes, target). |
| `axesFrameErrors.js` | Developer error and warning catalog. |
| `axesFrame.css` | Presentation. |
| `axesFrameTESTS.md` | Test plan: the cases that prove this README (automatic ones in `tests/components/axesFrame.test.mjs`). |
