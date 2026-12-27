# TrendIndicator

## For business

### Overview

TrendIndicator shows how a value changed, at a glance: an arrow and the signed change, e.g. "↑ +4.2%", in green when the change is good and in red when it is bad. It can also show, first, where the value stands against its target, with a shape and a colour: a green circle (on target), an orange square (at risk), a red triangle (off target) or a blue diamond (exceptional), e.g. "● On target ↑ +4.2%". Typical uses: next to a key figure on a dashboard, in a table of results, in a report summary.

### When to use

- Use it next to a figure to show how it changed since the previous period, and whether it meets its target.
- Use Sparkline to show how the figure moved over many periods.
- Use Meter to show how much of a limit or a goal is used.
- Use Chip for a status without a change, e.g. "Paid".

### Key features

- An arrow up, down or sideways, and the change with its sign, formatted for the page language, with a text before or after the number ("%" by default; e.g. "$", " pcs").
- Green for a good change and red for a bad one; the consumer says whether an increase is good (sales), bad (costs) or neither.
- An optional target status, decided by the app, shown first as a shape and a colour, with its text next to it or in a tooltip.
- Two sizes, as plain text or on a rounded background.
- One spoken sentence for screen readers, e.g. "Revenue, On target, increased by 4.2%".

### Dependencies

| Dependency | Needed when | Purpose |
| --- | --- | --- |
| Design system (`design-system.css`) | Always | Colours, sizes and typography. |
| NumberFormat service | Always (loaded by the component's code) | The language of the numbers and the check of `format`. |
| TrendIndicator styles (`trendIndicator.css`) | Always | Arrow, number and status shape. |
| Tooltip component and `tooltip.css` | A status without its text (loaded by the indicator's code only then) | The status text on the shape. |

### Not included

The application provides the change and decides the status: TrendIndicator does not compare values with each other or with the target. Charts of the history are in Sparkline.

## For designers

### Structure

```text
span#{id}.ui-trend-indicator.ui-trend-indicator-size-{small|medium}.ui-trend-indicator-{text|pill}.ui-trend-indicator-tone-{good|bad|neutral}.ui-trend-indicator-direction-{up|down|flat}
├── span.ui-trend-indicator-status                                        (optional)
│   ├── span.ui-trend-indicator-mark.ui-trend-indicator-mark-{on-target|at-risk|off-target|exceptional}
│   │                                                                     (without the text: role="img", tabindex="0", named by the status)
│   └── span.ui-trend-indicator-status-text  "On target"                   (showStatusText; then the status is aria-hidden)
├── svg.ui-trend-indicator-arrow                                          (aria-hidden)
├── span.ui-trend-indicator-value  "+4.2%"                                 (aria-hidden)
└── span.ui-trend-indicator-visually-hidden  "Revenue, On target, increased by 4.2%"
Other components: span.ui-tooltip-host → the Tooltip (a status without its text; after the indicator, takes no place)
```

The status comes first, so the reader sees the judgement before the number. The arrow and the number share the tone colour. With a status, the arrow and the number are grey and only the shape is coloured, so the reader sees one judgement, not two. Shape and colour always go together, so the status does not depend on colour alone.

### Visual options

| Option | Values | CSS class or attribute |
| --- | --- | --- |
| Size | Small, medium | `ui-trend-indicator-size-small`, `-medium` |
| Variant | Plain text, rounded background | `ui-trend-indicator-text`, `ui-trend-indicator-pill` |
| Tone | Good, bad, neutral | `ui-trend-indicator-tone-good`, `-bad`, `-neutral` |
| Status | On target, at risk, off target, exceptional | `ui-trend-indicator-mark-on-target` (circle), `-at-risk` (square), `-off-target` (triangle), `-exceptional` (diamond) |

### States

| State | Look | Attribute |
| --- | --- | --- |
| Focus (status shape without text) | The focus ring around the shape, and the tooltip. | `:focus-visible` |

### Styling contract

`trendIndicator.css` has three parts, marked in the stylesheet. Restyle by writing the same selector with a new value in your own stylesheet, inside `@layer overrides` (preferred: library updates keep your changes), or by changing a value in your copy of the stylesheet. After each token come the parts it styles, named by their class without `ui-trend-indicator-` (as in Structure), with the option or state in brackets (joined by “+” when they apply together). Text uses the typography roles of `design-system.css`; border sides are physical (top, right, bottom, left).

**1. Appearance — change freely** (colours, type, borders, corners, motion: only the look changes)

- Colours
  - `--c-success-text`: indicator (tone good)
  - `--c-danger-text`: indicator (tone bad)
  - `--c-muted`: indicator (tone neutral)
  - `--c-success-soft`: indicator (pill + tone good)
  - `--c-danger-soft`: indicator (pill + tone bad)
  - `--c-surface-muted`: indicator (pill + tone neutral)
  - `--c-success`: mark (on target)
  - `--c-warning`: mark (at risk)
  - `--c-danger`: mark (off target)
  - `--c-info`: mark (exceptional)
  - `--c-text`: status text
- Typography
  - `--font-ui`: indicator
  - `--fs-label`: indicator
  - `--fs-caption`: indicator (size small)
  - `--fw-ui-strong`: indicator
  - `--fw-ui`: status text
  - `--lh-compact`: indicator
- Borders and corners
  - `--radius-pill`: indicator (pill)

**2. Dimensions — change with care** (sizes and spacing: the component keeps working, its size changes)

- Spacing
  - `--space-sm-2`: indicator, status
  - `--space-sm-1`: indicator (pill)
  - `--space-md-1`: indicator (pill)
- Sizes
  - `--icon-size-small`: arrow
  - `--status-mark-size`: mark

**3. Structure — don't change** (layout, behaviour, states, accessibility)

- States and motion
  - `--focus-outline`: mark (focus)
  - `--focus-offset`: mark (focus)
- Hidden text
  - `--sr-only-size`: visually hidden

## For AI-assisted development

### Instructions

- Read this README before writing code. Import only from `trendIndicatorIndex.js`.
- Pass the change as a number, as it should be read: `4.2` is shown as "+4.2%" (the default suffix is `'%'`). For other units set `prefix` / `suffix` (`prefix:'$', suffix:''`; `suffix:' pcs'`), or use `format` (Intl.NumberFormat options) with `suffix:''`, e.g. `{ style:'currency', currency:'EUR' }`.
- Set `goodWhen:'DOWN'` for figures where less is better (costs, errors, waiting time), `'NEUTRAL'` where a change is neither good nor bad.
- The app decides the status against the target and passes it in `status`; TrendIndicator never computes it.
- Give `label` the name of the figure ("Revenue"), so the spoken sentence is complete.
- Give each indicator a unique, DOM-safe `id` and call `destroy()` before rendering into the same container again.

### Safety

- Texts are displayed as text; do not pass HTML.

### Example prompts

```text
Next to the revenue figure, show a TrendIndicator for +4.2% compared with last month, with the status "on target" as a shape with a tooltip.
```

## For developers

### Business analysis

> **Component**: the TrendIndicator itself. **Consumer**: the developer who configures the TrendIndicator in the application's code. **App**: the running application that uses the TrendIndicator; it provides the data and decides the status.

**Change**

- App provides the change as a number, e.g. 4.2 for +4.2%. <!-- BA-01 -->
  - Component displays the change with its sign, formatted for the page language. <!-- BA-02 -->
  - Component displays an arrow: up for an increase, down for a decrease, sideways for no change. <!-- BA-03 -->
- Consumer chooses the number format and the language (optional, one decimal in the page language by default). <!-- BA-04 -->
- Consumer provides a text before or after the number (optional, "%" after it by default), e.g. "$" or " pcs". <!-- BA-17 -->
- Consumer chooses whether an increase is good, bad or neither (optional, good by default). <!-- BA-05 -->
  - Component displays a good change in green and a bad change in red; no change and neutral changes in grey. <!-- BA-06 -->

**Target status**

- App decides the status against the target: on target, at risk, off target or exceptional (optional). <!-- BA-07 -->
  - Component displays the status first, as a shape and a colour: a green circle, an orange square, a red triangle or a blue diamond. <!-- BA-08 -->
  - Component displays the arrow and the change in grey, so only the status carries a colour. <!-- BA-09 -->
- Consumer enables the status text next to the shape (optional). <!-- BA-10 -->
- User hovers over a shape without text, or reaches it with the keyboard. <!-- BA-11 -->
  - Component displays the status text in a tooltip. <!-- BA-12 -->

**Look**

- Consumer chooses one of two sizes, and plain text or a rounded background (optional). <!-- BA-13 -->

**Changes**

- App changes the value or the status. <!-- BA-14 -->
  - Component displays the change in place. <!-- BA-15 -->

**Screen readers**

- Component announces one sentence, e.g. "Revenue, On target, increased by 4.2%"; without the visible status text, the shape is announced on its own ("On target") before the sentence. <!-- BA-16 -->

### Contracts

**Contracts:** Styling: three parts (Styling contract) · Form field: no · Actions: no · Shared behaviour: yes, additions under Accessibility

### Public API

```js
import { renderTrendIndicator, DEFAULT_TREND_INDICATOR_CONFIG, TREND_INDICATOR_GOOD_WHEN, TREND_INDICATOR_STATUSES, TREND_INDICATOR_SIZES, TREND_INDICATOR_VARIANTS } from './trendIndicatorIndex.js';

const trend = renderTrendIndicator(container, config); // null after a developer error
```

| Member | Returns | Description |
| --- | --- | --- |
| `id` | string | The configured id. |
| `getElement()` | Element | The indicator element. |
| `setValue(value)` | — | Changes the change; a value that is not a finite number is refused and the previous one stays. |
| `setStatus(status)` | — | Changes the status, or removes it (`'NONE'`). |
| `destroy()` | — | Removes the Tooltip, clears the container. |

### Configuration

| Parameter | Type | Default | Allowed values / format | Applies when | Usage / description |
| --- | --- | --- | --- | --- | --- |
| `id` | string | — | Starts with a letter; letters, digits, `_ : . -`; unique in the document | Always | Required. |
| `value` | number | — | Finite number | Always | Required. The change as it is read, e.g. `4.2` (shown as "+4.2%" with the default suffix). |
| `label` | string | `''` | Text | Always | Name of the figure, used in the spoken sentence ("Revenue increased by 4.2%"). |
| `format` | object | `{ maximumFractionDigits:1 }` | Intl.NumberFormat options | Always | Number format (decimals, notation, style); the sign is shown unless `signDisplay` says otherwise. |
| `prefix` | string | `''` | Text, written as shown | Always | Text before the number, after the sign, e.g. `'$'` → "+$1,250". |
| `suffix` | string | `'%'` | Text, written as shown | Always | Text after the number, e.g. `' pcs'` → "+12 pcs"; `''` when `format` gives the unit. |
| `locale` | string | `''` | BCP 47 language tag | Always | Language of the number; empty: the page language (`<html lang>`). |
| `goodWhen` | string | `'UP'` | `UP`, `DOWN`, `NEUTRAL` | `status` `NONE` | Whether an increase is good (green) or bad (red), or neither (grey). |
| `status` | string | `'NONE'` | `NONE`, `ON_TARGET`, `AT_RISK`, `OFF_TARGET`, `EXCEPTIONAL` | Always | Target status decided by the app: green circle, orange square, red triangle, blue diamond. The arrow and the number are then grey. |
| `showStatusText` | boolean | `false` | `true`, `false` | `status` not `NONE` | Shows the status text next to the shape; without it the shape can be reached with the keyboard and shows the text in a Tooltip. |
| `size` | string | `'MEDIUM'` | `SMALL`, `MEDIUM` | Always | Text size. |
| `variant` | string | `'TEXT'` | `TEXT`, `PILL` | Always | Plain text, or a rounded background in the tone. |
| `texts` | object | see description | `{ increased, decreased, unchanged, onTarget, atRisk, offTarget, exceptional }` | Always | Words of the spoken sentence and the status texts: `'increased by {value}'`, `'decreased by {value}'`, `'unchanged'`, `'On target'`, `'At risk'`, `'Off target'`, `'Exceptional'`. |

### Callbacks

TrendIndicator has no callbacks: it is display only.

### Errors

TrendIndicator has no user errors of its own. Developer errors prevent rendering; warnings are logged and rendering continues. Console format: `TrendIndicator "id" [LABEL]: message`.

| Label | Severity | Cause |
| --- | --- | --- |
| `CONTAINER_REQUIRED` | error | No container passed. |
| `ID_REQUIRED` | error | `id` is empty. |
| `UNSAFE_ID` | error | `id` is not DOM-safe. |
| `DUPLICATE_ID` | error | An element with the same id already exists in the document. |
| `INVALID_VALUE` | error | `value` is not a finite number (also in `setValue()`, which then keeps the previous value). |
| `INVALID_OPTION` | warning | Invalid `goodWhen`, `status`, `size`, `variant`, `format` or `locale`; the default is used (in `setStatus()`, the current status stays). |
| `OPTION_IGNORED` | warning | `showStatusText` without a status. |

### Accessibility

- Screen readers read one sentence from a visually hidden text, e.g. "Revenue, On target, increased by 4.2%"; the arrow and the number are hidden from them, so nothing is read twice.
- Without the visible status text, the shape is an image named by the status (`role="img"`, `aria-label`), reachable with the Tab key; the Tooltip shows the name on pointer and keyboard focus, and the sentence leaves the status out.
- The status is never shown by colour alone: each status has its own shape, and the text is available next to it or in its tooltip.
- The shapes keep their colours in forced-colours mode (Windows high contrast), so they stay visible.

### Examples

```js
const trend = renderTrendIndicator(host,{ id:'revenue-trend', label:'Revenue', value:4.2, status:'ON_TARGET', showStatusText:true });
trend.setValue(-1.3);
trend.setStatus('AT_RISK');

renderTrendIndicator(costHost,{ id:'cost-trend', label:'Costs', value:-1250, goodWhen:'DOWN', prefix:'$', suffix:'', format:{ maximumFractionDigits:0 } });
renderTrendIndicator(stockHost,{ id:'stock-trend', label:'Stock', value:12, suffix:' pcs', status:'AT_RISK' }); // status shape with a tooltip
```

### Files

| File | Responsibility |
| --- | --- |
| `trendIndicatorIndex.js` | Public entry point; the only import surface. |
| `trendIndicatorConfig.js` | Defaults, normalization, developer validation. |
| `trendIndicatorComponent.js` | Direction, tone, number formatting, spoken sentence, the status Tooltip, updates. |
| `trendIndicatorHTML.js` | Arrow, number and status markup. |
| `trendIndicatorErrors.js` | Developer error and warning catalog. |
| `trendIndicator.css` | Presentation. |
| `trendIndicatorTESTS.md` | Test plan: the cases that prove this README (automatic ones in `tests/components/trendIndicator.test.mjs`). |
