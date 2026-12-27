# Sparkline

## For business

### Overview

Sparkline is a small chart of a series without axes or numbers, e.g. the visits of the last 12 weeks next to the visits of this week. It shows the shape of the movement (rising, falling, steady, a peak) in the space of a word. Typical uses: next to a key figure on a dashboard, in a table column, in a list of products.

### When to use

- Use it next to a figure to show how it moved over recent periods, when the shape matters more than the exact values.
- Use TrendIndicator to show only the change since the previous period.
- Use a chart with axes when the reader must read or compare exact values.

### Key features

- A line, a filled area or bars, scaled to the lowest and highest value (bars from zero).
- The latest value marked: a dot at the end of the line, or the last bar in full colour.
- A small fixed width, or the full width of its container; the drawing follows the width, the line keeps its thickness and the dot stays round.
- The first chart colour, or grey for many sparklines side by side.
- One spoken sentence for screen readers, e.g. "Visits: from 120 to 180, lowest 95, highest 180".

### Dependencies

| Dependency | Needed when | Purpose |
| --- | --- | --- |
| Design system (`design-system.css`) | Always | Colours and sizes. |
| NumberFormat service | Always (loaded by the component's code) | The language of the numbers and the check of `format`. |
| Sparkline styles (`sparkline.css`) | Always | Line, area, bars and the end dot. |

### Not included

The application provides the series, oldest first. Axes, labels, tooltips for single values and several series in one drawing belong to charts, not to Sparkline.

## For designers

### Structure

```text
span#{id}.ui-sparkline.ui-sparkline-type-{line|area|bar}.ui-sparkline-tone-{accent|muted}.ui-sparkline-full-width   (role="img", aria-label = summary)
├── svg.ui-sparkline-plot                                         (aria-hidden; 100 × 30 box stretched to the element)
│   ├── path.ui-sparkline-fill                                    (AREA)
│   ├── path.ui-sparkline-path                                    (LINE, AREA)
│   └── rect.ui-sparkline-bar.ui-sparkline-bar-earlier            (BAR, one per value; earlier only with showLast)
└── svg.ui-sparkline-marker → circle.ui-sparkline-last            (LINE, AREA with showLast; aria-hidden)
```

All marks use the tone colour. The line is two pixels thick at any size; the end dot has a ring in the surface colour.

### Visual options

| Option | Values | CSS class or attribute |
| --- | --- | --- |
| Type | Line, area, bars | `ui-sparkline-type-line`, `-area`, `-bar` |
| Tone | First chart colour, grey | `ui-sparkline-tone-accent`, `-muted` |
| Width | Default width, full width | `ui-sparkline-full-width` |
| Latest value | Marked, not marked | `circle.ui-sparkline-last`, `rect.ui-sparkline-bar-earlier` |

### States

No states of its own.

### Styling contract

`sparkline.css` has three parts, marked in the stylesheet. Restyle by writing the same selector with a new value in your own stylesheet, inside `@layer overrides` (preferred: library updates keep your changes), or by changing a value in your copy of the stylesheet. After each token come the parts it styles, named by their class without `ui-sparkline-` (as in Structure), with the option or state in brackets (joined by “+” when they apply together).

**1. Appearance — change freely** (colours, type, borders, corners, motion: only the look changes)

- Colours
  - `--c-chart-mono-1`: sparkline (tone accent)
  - `--c-muted`: sparkline (tone muted)
  - `--c-surface`: last (ring)
- Borders and corners
  - `--border-thick`: path, last (ring)

**2. Dimensions — change with care** (sizes and spacing: the component keeps working, its size changes)

- Sizes
  - `--sparkline-width`: sparkline
  - `--sparkline-height`: sparkline

**3. Structure — don't change** (layout, behaviour, states, accessibility)

No tokens: layout and the stretching of the drawing only.

## For AI-assisted development

### Instructions

- Read this README before writing code. Import only from `sparklineIndex.js`.
- Pass the series in `data`, oldest first, as numbers (at least two).
- Give `label` the name of the series ("Visits"), so the spoken sentence is complete; pass `format` (Intl.NumberFormat options), or `prefix` / `suffix` (plain texts such as `'$'`, `' pcs'`), for the unit of the values.
- Use `BAR` for counts per period (orders per day), `LINE` or `AREA` for levels over time (visits, balance).
- Set `fullWidth:true` to follow the width of the container (e.g. under a figure in a card); the container decides the width.
- Give each sparkline a unique, DOM-safe `id` and call `destroy()` before rendering into the same container again.

### Safety

- Texts are displayed as text; do not pass HTML.

### Example prompts

```text
Under the "Visits" figure, show a full-width Sparkline area of the last 12 weeks.
```

## For developers

### Business analysis

> **Component**: the Sparkline itself. **Consumer**: the developer who configures the Sparkline in the application's code. **App**: the running application that uses the Sparkline; it provides the data.

**Content**

- App provides a series of numbers, oldest first, e.g. the visits of the last 12 weeks. <!-- BA-01 -->
- Consumer chooses a line, a filled area or bars (optional, a line by default). <!-- BA-02 -->
  - Component displays the series without axes or numbers, scaled to its lowest and highest value. <!-- BA-03 -->
  - Component displays bars from zero, so negative values go below the zero line. <!-- BA-04 -->
- Component marks the latest value: a dot at the end of the line, or the last bar in full colour (optional, on by default). <!-- BA-05 -->

**Size**

- Component displays a small fixed width by default. <!-- BA-06 -->
- Consumer enables the full width of the container (optional). <!-- BA-07 -->
  - Component adapts the drawing to the width; the line keeps its thickness and the dot stays round. <!-- BA-08 -->

**Colours**

- Consumer chooses the first chart colour or grey (optional, the chart colour by default). <!-- BA-09 -->

**Changes**

- App changes the series. <!-- BA-10 -->
  - Component displays the change in place. <!-- BA-11 -->

**Screen readers**

- Component announces one sentence with the first, last, lowest and highest value, e.g. "Visits: from 120 to 180, lowest 95, highest 180". <!-- BA-12 -->
- Consumer chooses the number format and the language of that sentence (optional). <!-- BA-13 -->
- Consumer provides a text before or after the values (optional), e.g. "$" or " pcs". <!-- BA-14 -->

### Contracts

**Contracts:** Styling: three parts (Styling contract) · Form field: no · Actions: no · Shared behaviour: yes, additions under Accessibility

### Public API

```js
import { renderSparkline, DEFAULT_SPARKLINE_CONFIG, SPARKLINE_TYPES, SPARKLINE_TONES } from './sparklineIndex.js';

const sparkline = renderSparkline(container, config); // null after a developer error
```

| Member | Returns | Description |
| --- | --- | --- |
| `id` | string | The configured id. |
| `getElement()` | Element | The image element. |
| `setData(data)` | — | Changes the series; invalid data is refused and the drawing stays. |
| `destroy()` | — | Clears the container. |

### Configuration

| Parameter | Type | Default | Allowed values / format | Applies when | Usage / description |
| --- | --- | --- | --- | --- | --- |
| `id` | string | — | Starts with a letter; letters, digits, `_ : . -`; unique in the document | Always | Required. |
| `data` | number[] | — | At least two finite numbers, oldest first | Always | Required. The series. |
| `label` | string | `''` | Text | Always | Name of the series, used in the spoken sentence. Without it a warning is logged. |
| `type` | string | `'LINE'` | `LINE`, `AREA`, `BAR` | Always | Line, filled area, or bars from zero. |
| `tone` | string | `'ACCENT'` | `ACCENT`, `MUTED` | Always | The first chart colour, or grey. |
| `showLast` | boolean | `true` | `true`, `false` | Always | Marks the latest value (a dot, or the last bar in full colour while the others are lighter). |
| `fullWidth` | boolean | `false` | `true`, `false` | Always | Takes the width of the container instead of the default width (`--sparkline-width`). |
| `format` | object | `{}` | Intl.NumberFormat options | Always | Number format of the spoken values. |
| `prefix` | string | `''` | Text, written as shown | Always | Text before each spoken value, e.g. `'$'`. |
| `suffix` | string | `''` | Text, written as shown | Always | Text after each spoken value, e.g. `' pcs'` or `'%'`. |
| `locale` | string | `''` | BCP 47 language tag | Always | Language of the spoken values; empty: the page language (`<html lang>`). |
| `texts` | object | see description | `{ summary }` | Always | The spoken sentence: `'{label}: from {first} to {last}, lowest {min}, highest {max}'`. |

### Callbacks

Sparkline has no callbacks: it is display only.

### Errors

Sparkline has no user errors of its own. Developer errors prevent rendering; warnings are logged and rendering continues. Console format: `Sparkline "id" [LABEL]: message`.

| Label | Severity | Cause |
| --- | --- | --- |
| `CONTAINER_REQUIRED` | error | No container passed. |
| `ID_REQUIRED` | error | `id` is empty. |
| `UNSAFE_ID` | error | `id` is not DOM-safe. |
| `DUPLICATE_ID` | error | An element with the same id already exists in the document. |
| `INVALID_DATA` | error | `data` is not a list of at least two finite numbers (also in `setData()`, which then keeps the previous series). |
| `NAME_MISSING` | warning | `label` is empty; the spoken sentence has no name. |
| `INVALID_OPTION` | warning | Invalid `type`, `tone`, `format` or `locale`; the default is used. |

### Accessibility

- The sparkline is one image (`role="img"`) whose name is the spoken sentence; the drawing itself is hidden from screen readers.
- The sentence gives the first, last, lowest and highest value, which is what the shape shows; exact values per period belong in a table or a chart.
- In right-to-left pages the series still runs from left (oldest) to right (latest), like every chart.

### Examples

```js
const visits = renderSparkline(host,{ id:'visits-trend', label:'Visits', data:[ 120, 95, 130, 150, 180 ], type:'AREA', fullWidth:true });
visits.setData([ 95, 130, 150, 180, 172 ]);

renderSparkline(ordersHost,{ id:'orders-trend', label:'Orders per day', data:[ 4, 7, 3, 9, 6, 8, 12 ], type:'BAR' });
```

### Files

| File | Responsibility |
| --- | --- |
| `sparklineIndex.js` | Public entry point; the only import surface. |
| `sparklineConfig.js` | Defaults, normalization, developer validation. |
| `sparklineComponent.js` | Spoken summary, updates. |
| `sparklineHTML.js` | The drawing: line, area, bars and the end dot. |
| `sparklineErrors.js` | Developer error and warning catalog. |
| `sparkline.css` | Presentation. |
| `sparklineTESTS.md` | Test plan: the cases that prove this README (automatic ones in `tests/components/sparkline.test.mjs`). |
