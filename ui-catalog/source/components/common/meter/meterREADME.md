# Meter

## For business

### Overview

Meter shows how much of a range is used, as a filled bar with its value, e.g. "Storage 72 GB / 100 GB". It can also show a target on the bar and where the value stands against it, with the same shapes and colours as TrendIndicator: a green circle (on target), an orange square (at risk), a red triangle (off target) or a blue diamond (exceptional). Typical uses: storage or licences used, budget spent, a sales goal reached, a quota.

### When to use

- Use it for a value within a known range: used against available, spent against budget, reached against goal.
- Use Loader for the progress of a task that is running.
- Use TrendIndicator for a change since the previous period.

### Key features

- A filled bar with the label and the value, e.g. "72 GB / 100 GB", formatted for the page language.
- A value above the range fills the whole bar and is still shown in full.
- An optional target: a mark on the bar and "Target 80 GB" below it.
- An optional target status, decided by the app: the bar takes the status colour, with the status shape and text below it.
- Screen readers hear the name, the value, the target and the status.

### Dependencies

| Dependency | Needed when | Purpose |
| --- | --- | --- |
| Design system (`design-system.css`) | Always | Colours, sizes and typography. |
| NumberFormat service | Always (loaded by the component's code) | The language of the numbers and the check of `format`. |
| Meter styles (`meter.css`) | Always | Bar, target mark and status shape. |

### Not included

The application provides the values and decides the status: Meter does not compare the value with the target. Several values in one bar (stacked shares) belong to charts.

## For designers

### Structure

```text
div#{id}.ui-meter.ui-meter-status-{on-target|at-risk|off-target|exceptional}      (status class optional)
├── div.ui-meter-header
│   ├── span#{id}-label.ui-meter-label  "Storage"
│   └── span.ui-meter-value  "72 GB / 100 GB"                                   (optional, aria-hidden)
├── div.ui-meter-track  role="meter"
│   ├── span.ui-meter-fill
│   └── span.ui-meter-target                                                    (optional)
└── div.ui-meter-footer                                                         (optional, aria-hidden)
    ├── span.ui-meter-status → span.ui-meter-mark.ui-meter-mark-{on-target|…}  "On target"
    └── span.ui-meter-target-text  "Target 80 GB"
```

The bar is rounded; the fill is the first chart colour, or the status colour when there is a status. The target is a thin dark mark across the bar. The status shape and text sit below the bar at the start, the target text at the end.

### Visual options

| Option | Values | CSS class or attribute |
| --- | --- | --- |
| Status | None, on target, at risk, off target, exceptional | `ui-meter-status-on-target`, `-at-risk`, `-off-target`, `-exceptional`; marks `ui-meter-mark-…` (circle, square, triangle, diamond) |
| Value | Shown, hidden | `span.ui-meter-value` |
| Target | Shown, none | `span.ui-meter-target`, `span.ui-meter-target-text` |

### States

No states of its own.

### Styling contract

`meter.css` has three parts, marked in the stylesheet. Restyle by writing the same selector with a new value in your own stylesheet, inside `@layer overrides` (preferred: library updates keep your changes), or by changing a value in your copy of the stylesheet. After each token come the parts it styles, named by their class without `ui-meter-` (as in Structure), with the option or state in brackets (joined by “+” when they apply together). Text uses the typography roles of `design-system.css`; border sides are physical (top, right, bottom, left).

**1. Appearance — change freely** (colours, type, borders, corners, motion: only the look changes)

- Colours
  - `--c-text`: meter, status, target
  - `--c-muted`: footer
  - `--c-surface-muted`: track
  - `--c-chart-mono-1`: fill
  - `--c-success`: fill (on target), mark (on target)
  - `--c-warning`: fill (at risk), mark (at risk)
  - `--c-danger`: fill (off target), mark (off target)
  - `--c-info`: fill (exceptional), mark (exceptional)
- Typography
  - `--font-ui`: meter
  - `--fs-label`: meter
  - `--fw-ui`: meter
  - `--lh-compact`: meter
  - `--fw-ui-strong`: value
  - `--fs-caption`: footer
- Borders and corners
  - `--radius-pill`: track, fill

**2. Dimensions — change with care** (sizes and spacing: the component keeps working, its size changes)

- Spacing
  - `--space-sm-3`: meter
  - `--gap-inline-items`: header, footer
  - `--space-sm-2`: target (above and below the bar), status
- Sizes
  - `--meter-track-height`: track
  - `--border-thick`: target
  - `--status-mark-size`: mark

**3. Structure — don't change** (layout, behaviour, states, accessibility)

No tokens: layout, the position of the fill and the target, and the status shapes only.

**Set by the component — don't change**

- Variables
  - `--ui-meter-share`, `--ui-meter-target`: the share of the range for the fill and the target mark (0–100 %)

## For AI-assisted development

### Instructions

- Read this README before writing code. Import only from `meterIndex.js`.
- Pass `value`, and `min` and `max` when the range is not 0–100. For the unit pass `prefix` / `suffix` (plain texts such as `'$'`, `' pcs'`), or `format` (Intl.NumberFormat options), e.g. `{ style:'unit', unit:'gigabyte' }` or `{ style:'currency', currency:'EUR' }`.
- The app decides the status against the target and passes it in `status`; Meter never computes it.
- Change values through `setValue()`, `setTarget()` and `setStatus()`, so the spoken value follows.
- Give each meter a unique, DOM-safe `id` and call `destroy()` before rendering into the same container again.

### Safety

- Texts are displayed as text; do not pass HTML.

### Example prompts

```text
Show a Meter "Budget spent" of 42,000 € out of 50,000 €, with a target of 45,000 € and the status "at risk".
```

## For developers

### Business analysis

> **Component**: the Meter itself. **Consumer**: the developer who configures the Meter in the application's code. **App**: the running application that uses the Meter; it provides the data and decides the status.

**Content**

- Consumer provides the label, e.g. "Storage". <!-- BA-01 -->
- App provides the value, and the lowest and highest value of the range (optional, 0 and 100 by default). <!-- BA-02 -->
  - Component displays the share as a filled bar, and the value next to the label, e.g. "72 GB / 100 GB". <!-- BA-03 -->
  - Component displays a full bar when the value is above the range, and the value in full. <!-- BA-04 -->
- Consumer chooses the number format and the language (optional). <!-- BA-05 -->
- Consumer disables the value next to the label (optional). <!-- BA-06 -->
- Consumer provides a text before or after the numbers (optional), e.g. "$" or " pcs". <!-- BA-15 -->

**Target**

- App provides a target (optional). <!-- BA-07 -->
  - Component displays a mark on the bar and the target below it, e.g. "Target 80 GB". <!-- BA-08 -->

**Target status**

- App decides the status: on target, at risk, off target or exceptional (optional). <!-- BA-09 -->
  - Component displays the bar in the status colour, and the status shape and text below it: a green circle, an orange square, a red triangle or a blue diamond. <!-- BA-10 -->
  - Component displays the bar in the first chart colour when there is no status. <!-- BA-11 -->
- Consumer disables the status shape and text, when another part already shows the status (optional). <!-- BA-16 -->
  - Component keeps only the status colour on the bar. <!-- BA-17 -->

**Changes**

- App changes the value, the target or the status. <!-- BA-12 -->
  - Component displays the change in place. <!-- BA-13 -->

**Screen readers**

- Component exposes the bar as a meter with its name, value and range, e.g. "Storage, 72 GB of 100 GB, target 80 GB, On target". <!-- BA-14 -->

### Contracts

**Contracts:** Styling: three parts (Styling contract) · Form field: no · Actions: no · Shared behaviour: yes, additions under Accessibility

### Public API

```js
import { renderMeter, DEFAULT_METER_CONFIG, METER_STATUSES } from './meterIndex.js';

const meter = renderMeter(container, config); // null after a developer error
```

| Member | Returns | Description |
| --- | --- | --- |
| `id` | string | The configured id. |
| `getElement()` | Element | The meter block. |
| `setValue(value)` | — | Changes the value; a value that is not a finite number is refused and the previous one stays. |
| `setTarget(target)` | — | Changes the target, or removes it (`null`). |
| `setStatus(status)` | — | Changes the status, or removes it (`'NONE'`). |
| `destroy()` | — | Clears the container. |

### Configuration

| Parameter | Type | Default | Allowed values / format | Applies when | Usage / description |
| --- | --- | --- | --- | --- | --- |
| `id` | string | — | Starts with a letter; letters, digits, `_ : . -`; unique in the document | Always | Required. |
| `label` | string | — | Text | Always | Required. The visible name of the meter. |
| `value` | number | — | Finite number | Always | Required. Values outside the range are shown in full; the bar stays between empty and full. |
| `min` | number | `0` | Finite number, less than `max` | Always | The lowest value of the range. |
| `max` | number | `100` | Finite number, greater than `min` | Always | The highest value of the range. |
| `target` | number | `null` | Finite number, or `null` | Always | A target: a mark on the bar and "Target …" below it. |
| `status` | string | `'NONE'` | `NONE`, `ON_TARGET`, `AT_RISK`, `OFF_TARGET`, `EXCEPTIONAL` | Always | Target status decided by the app: the bar colour, and a green circle, orange square, red triangle or blue diamond with its text below the bar. |
| `showValue` | boolean | `true` | `true`, `false` | Always | Shows the value next to the label. Screen readers hear it in any case. |
| `showStatus` | boolean | `true` | `true`, `false` | `status` not `NONE` | Shows the status shape and text below the bar, and says the status. `false`: the bar keeps the status colour, nothing else (for a status shown by another part, e.g. in KPIcard). |
| `format` | object | `{}` | Intl.NumberFormat options | Always | Number format of the value, the range and the target. |
| `prefix` | string | `''` | Text, written as shown | Always | Text before every number, e.g. `'$'`. |
| `suffix` | string | `''` | Text, written as shown | Always | Text after every number, e.g. `' pcs'` or `'%'`. |
| `locale` | string | `''` | BCP 47 language tag | Always | Language of the numbers; empty: the page language (`<html lang>`). |
| `texts` | object | see description | `{ value, valueText, target, targetText, onTarget, atRisk, offTarget, exceptional }` | Always | `'{value} / {max}'`, the spoken `'{value} of {max}'`, `'Target {target}'`, the spoken `'target {target}'`, and the status texts `'On target'`, `'At risk'`, `'Off target'`, `'Exceptional'`. |

### Callbacks

Meter has no callbacks: it is display only.

### Errors

Meter has no user errors of its own. Developer errors prevent rendering; warnings are logged and rendering continues. Console format: `Meter "id" [LABEL]: message`.

| Label | Severity | Cause |
| --- | --- | --- |
| `CONTAINER_REQUIRED` | error | No container passed. |
| `ID_REQUIRED` | error | `id` is empty. |
| `UNSAFE_ID` | error | `id` is not DOM-safe. |
| `DUPLICATE_ID` | error | An element with the same id already exists in the document. |
| `LABEL_REQUIRED` | error | `label` is empty. |
| `INVALID_RANGE` | error | `min` or `max` is not a finite number, or `max` is not greater than `min`. |
| `INVALID_VALUE` | error | `value` is not a finite number (also in `setValue()`, which then keeps the previous value). |
| `INVALID_OPTION` | warning | Invalid `status`, `target`, `format` or `locale`; the default is used (in `setStatus()`, the current status stays). |

### Accessibility

- The bar has `role="meter"`, is named by the visible label and carries `aria-valuemin`, `aria-valuemax`, `aria-valuenow` (kept within the range) and `aria-valuetext` with the formatted value, the target and the status, e.g. "72 GB of 100 GB, target 80 GB, On target".
- The visible value, status and target are hidden from screen readers, so nothing is read twice.
- The status is never shown by colour alone: each status has its own shape and its text. With `showStatus:false` the bar keeps only the colour and the status is left out of `aria-valuetext`; use it only when another part shows and says the status. The fill, the target and the shapes keep their colours in forced-colours mode.

### Examples

```js
const storage = renderMeter(host,{ id:'storage', label:'Storage', value:72, target:80, status:'ON_TARGET', format:{ style:'unit', unit:'gigabyte' } });
storage.setValue(91);
storage.setStatus('OFF_TARGET');

renderMeter(budgetHost,{ id:'budget', label:'Budget spent', value:42000, max:50000, target:45000, status:'AT_RISK', format:{ style:'currency', currency:'EUR', maximumFractionDigits:0 } });
```

### Files

| File | Responsibility |
| --- | --- |
| `meterIndex.js` | Public entry point; the only import surface. |
| `meterConfig.js` | Defaults, normalization, developer validation. |
| `meterComponent.js` | Share of the range, number formatting, spoken value, updates. |
| `meterHTML.js` | Label, value, bar, target and status markup. |
| `meterErrors.js` | Developer error and warning catalog. |
| `meter.css` | Presentation. |
| `meterTESTS.md` | Test plan: the cases that prove this README (automatic ones in `tests/components/meter.test.mjs`). |
