# KPIcard

## For business

### Overview

KPIcard shows one key figure on a dashboard: its name, the value in large type and, when useful, how it changed, whether it meets its target, how it moved recently and how much of a goal it reaches. It brings together TrendIndicator, Sparkline and Meter in one card, e.g. "Revenue — €128,400 — ↑ +4.2% ● On target, vs last month". Typical uses: the row of key figures at the top of a dashboard, a summary page, a report.

### When to use

- Use it for each key figure that a reader should see at a glance, alone or in a row of cards.
- Use TrendIndicator, Sparkline or Meter on their own inside tables and lists, where a card would be too large.
- Use a chart when the reader must compare many values or periods.

### Key features

- The name of the figure, an optional description ("Last 30 days") and the value, formatted for the page language, with an optional text before or after it ("$", " pcs").
- The change since the previous period (a TrendIndicator), with a comparison text such as "vs last month".
- The target status of the figure, decided by the app and shown once: first in the TrendIndicator, else on the Meter.
- Each part can be shown or hidden, also while the card is on screen.
- The recent values as a Sparkline beside the value.
- The value against a goal as a Meter, which follows the value.
- The whole card as a link to the details (optional).
- A loading placeholder while the data arrives; a compact look for rows of many cards.

### Dependencies

| Dependency | Needed when | Purpose |
| --- | --- | --- |
| Design system (`design-system.css`) | Always | Colours, sizes and typography. |
| NumberFormat service | Always (loaded by the component's code) | The language of the numbers and the check of `format`. |
| KPIcard styles (`KPIcard.css`) | Always | Card, value and layout of the parts. |
| TrendIndicator component and `trendIndicator.css` | Always (loaded by the card's code) | The change and the target status. |
| Sparkline component and `sparkline.css` | Always (loaded by the card's code) | The recent values. |
| Meter component and `meter.css` | Always (loaded by the card's code) | The value against a goal. |

### Not included

The application provides the values and decides the target status; the card does not compare or calculate. The layout of several cards (a grid) is not part of KPIcard.

## For designers

### Structure

```text
article#{id}.ui-kpicard.ui-kpicard-{default|compact}.ui-kpicard-linked     (aria-labelledby the label; linked with href; aria-busy while loading)
├── div.ui-kpicard-header
│   ├── h{2–6}#{id}-label.ui-kpicard-label  "Revenue"  (→ a.ui-kpicard-link with href)
│   └── p.ui-kpicard-description  "Last 30 days"                                 (optional)
├── div.ui-kpicard-main
│   ├── p.ui-kpicard-value → span.ui-kpicard-prefix "$" (optional) + span.ui-kpicard-number "128,400" + span.ui-kpicard-suffix (optional)
│   │                         (loading: span.ui-kpicard-placeholder + span.ui-kpicard-visually-hidden "Loading")
│   └── div.ui-kpicard-sparkline → Sparkline                                      (optional)
├── div.ui-kpicard-footer                                                         (optional)
│   ├── div.ui-kpicard-trend → TrendIndicator (small, pill by default)
│   └── span.ui-kpicard-comparison  "vs last month"
└── div.ui-kpicard-meter → Meter                                                  (optional)
```

The label is small and grey, the value large. The Sparkline sits at the end of the value line and moves below it when the card is narrow. Empty parts take no space.

### Visual options

| Option | Values | CSS class or attribute |
| --- | --- | --- |
| Variant | Default, compact | `ui-kpicard-default`, `ui-kpicard-compact` |
| Link | With or without | `ui-kpicard-linked`, `a.ui-kpicard-link` |
| Parts | Trend, comparison, sparkline, meter | `div.ui-kpicard-trend`, `span.ui-kpicard-comparison`, `div.ui-kpicard-sparkline`, `div.ui-kpicard-meter` |

### States

| State | Look | Attribute |
| --- | --- | --- |
| Loading | A grey placeholder instead of the value; the parts are hidden. | `aria-busy="true"` |
| Hover (linked) | A grey background and the label underlined. | `:hover` |
| Focus (linked) | The focus ring around the whole card. | `:has(:focus-visible)` |

### Styling contract

`KPIcard.css` has three parts, marked in the stylesheet. Restyle by writing the same selector with a new value in your own stylesheet, inside `@layer overrides` (preferred: library updates keep your changes), or by changing a value in your copy of the stylesheet. After each token come the parts it styles, named by their class without `ui-kpicard-` (as in Structure), with the option or state in brackets (joined by “+” when they apply together). Text uses the typography roles of `design-system.css`; border sides are physical (top, right, bottom, left). The composed components keep their own styling contracts.

**1. Appearance — change freely** (colours, type, borders, corners, motion: only the look changes)

- Colours
  - `--c-border`: card
  - `--c-surface`: card
  - `--c-surface-hover`: card (linked + hover)
  - `--c-text`: card
  - `--c-muted`: label, description, prefix, suffix, comparison
  - `--c-surface-muted`: placeholder
- Typography
  - `--font-ui`: card, label, prefix, suffix
  - `--fw-ui`: card, prefix, suffix
  - `--fs-label`: label, prefix, suffix
  - `--fw-ui-medium`: label
  - `--lh-compact`: label, description
  - `--fs-caption`: description, comparison
  - `--font-metric`: value
  - `--fs-metric`: value
  - `--fw-metric`: value
  - `--lh-metric`: value
  - `--fs-metric-compact`: value (compact)
- Borders and corners
  - `--border-thin`: card
  - `--radius-panel`: card
  - `--radius-xs`: placeholder
- States and motion
  - `--transition-1`: card (linked)

**2. Dimensions — change with care** (sizes and spacing: the component keeps working, its size changes)

- Spacing
  - `--space-md-1`: card
  - `--padding-card`: card
  - `--space-sm-2`: card (compact), main, footer
  - `--space-md-3`: card (compact), main, footer
  - `--space-sm-1`: header
- Sizes
  - `--size-md-1`: placeholder

**3. Structure — don't change** (layout, behaviour, states, accessibility)

- States and motion
  - `--focus-outline`: card (linked + focus)
  - `--focus-offset`: card (linked + focus)
- Hidden text
  - `--sr-only-size`: visually hidden

## For AI-assisted development

### Instructions

- Read this README and the READMEs of TrendIndicator, Sparkline and Meter before writing code. Import only from `KPIcardIndex.js`.
- Pass the parts as configurations of their components, without the keys the card sets: `trend` without `id`, `label`, `locale`, `size`; `sparkline` without `id`, `label`, `locale`; `meter` without `id`, `value`, `locale`.
- The app decides the target status and passes it in the card's `status` (never in `trend` or `meter`); the card shows it once and never computes it.
- For the unit use `prefix` / `suffix` (plain texts, also used by the Sparkline and the Meter), or `format`.
- Load the stylesheets of TrendIndicator, Sparkline and Meter with `KPIcard.css`.
- Use `loading:true` (and later `setLoading(false)`) while the data arrives, instead of rendering a zero.
- Give each card a unique, DOM-safe `id` and call `destroy()` before rendering into the same container again.

### Safety

- Texts are displayed as text; do not pass HTML. Use link addresses from trusted sources.

### Example prompts

```text
At the top of the sales dashboard, show four KPIcards: Revenue (euros, +4.2% on target vs last month, 12-week sparkline), Orders, Average order value and Returns (less is better).
```

## For developers

### Business analysis

> **Component**: the KPIcard itself. **Consumer**: the developer who configures the KPIcard in the application's code. **App**: the running application that uses the KPIcard; it provides the data and decides the target status.

**Content**

- Consumer provides the name of the figure, e.g. "Revenue", and a description (optional), e.g. "Last 30 days". <!-- BA-01 -->
- App provides the value. <!-- BA-02 -->
  - Component displays the value in large type, formatted for the page language. <!-- BA-03 -->
- Consumer provides a text before or after the value (optional), e.g. "$" or " pcs"; the Sparkline and the Meter use it too. <!-- BA-20 -->
- Consumer chooses the number format and the language (optional), e.g. euros or "128K". <!-- BA-04 -->

**Change and target**

- App provides the change since the previous period (optional). <!-- BA-05 -->
  - Component displays them as a TrendIndicator below the value, with a comparison text (optional), e.g. "vs last month". <!-- BA-06 -->
- App provides the recent values (optional). <!-- BA-07 -->
  - Component displays them as a Sparkline at the end of the value line, or below the value when the card is narrow. <!-- BA-08 -->
- App provides a goal (optional), e.g. 150,000 with a target of 140,000. <!-- BA-09 -->
  - Component displays a Meter of the value against the goal, at the bottom of the card. <!-- BA-10 -->
- App decides the target status of the figure (optional). <!-- BA-21 -->
  - Component displays the status once: first in the TrendIndicator; when there is no TrendIndicator, below the Meter. The Meter's bar keeps the status colour. <!-- BA-22 -->

**Parts shown**

- Consumer chooses which parts are shown: the change, the recent values, the goal (optional, all by default). <!-- BA-23 -->
- App changes which parts are shown while the card is on screen. <!-- BA-24 -->
  - Component displays or hides the part in place; the status moves between the TrendIndicator and the Meter. <!-- BA-25 -->

**Link**

- Consumer provides a link to the details (optional). <!-- BA-11 -->
- User clicks anywhere on the card. <!-- BA-12 -->
  - Component opens the linked page. <!-- BA-13 -->
  - Component displays the status text next to its shape, since no tooltip can open under the link. <!-- BA-26 -->

**Loading**

- App marks the card as loading while the data arrives. <!-- BA-14 -->
  - Component displays a placeholder instead of the value, hides the parts and reports the busy state to screen readers. <!-- BA-15 -->

**Changes**

- App changes the value, the status, the change, the recent values or the comparison. <!-- BA-16 -->
  - Component displays the change in place; the Meter follows the value. <!-- BA-17 -->

**Look**

- Consumer chooses the default or the compact look (optional). <!-- BA-18 -->

**Screen readers**

- Component exposes the card as a named article, read in order: the name, the value, the recent values, the change and the comparison, the goal. <!-- BA-19 -->

### Contracts

**Contracts:** Styling: three parts (Styling contract) · Form field: no · Actions: no · Shared behaviour: yes, additions under Accessibility

### Public API

```js
import { renderKPIcard, DEFAULT_KPICARD_CONFIG, KPICARD_VARIANTS, KPICARD_STATUSES, KPICARD_PARTS } from './KPIcardIndex.js';

const card = renderKPIcard(container, config); // null after a developer error
```

| Member | Returns | Description |
| --- | --- | --- |
| `id` | string | The configured id. |
| `getElement()` | Element | The card element. |
| `setValue(value)` | — | Changes the value; the Meter follows. A value that is not a finite number is refused. |
| `setStatus(status)` | — | Changes the target status, or removes it (`'NONE'`). |
| `setTrend(trend)` | — | Replaces the TrendIndicator configuration, or removes it (`null`). |
| `setSparkline(sparkline)` | — | Replaces the Sparkline configuration, or removes it (`null`). |
| `setComparison(text)` | — | Changes or removes (`''`) the comparison text. |
| `setPartVisible(part, visible)` | — | Shows or hides a configured part: `'TREND'`, `'SPARKLINE'` or `'METER'`. |
| `setLoading(loading)` | — | Shows the placeholder (`true`) or the value and the parts (`false`; needs a value). |
| `destroy()` | — | Destroys the parts, clears the container. |

### Configuration

| Parameter | Type | Default | Allowed values / format | Applies when | Usage / description |
| --- | --- | --- | --- | --- | --- |
| `id` | string | — | Starts with a letter; letters, digits, `_ : . -`; unique in the document | Always | Required. The parts get `{id}-trend`, `{id}-sparkline`, `{id}-meter`. |
| `label` | string | — | Text | Always | Required. The name of the figure (the card's heading). |
| `description` | string | `''` | Text | Always | A short line under the name, e.g. "Last 30 days". |
| `value` | number | — | Finite number | Always | Required, except while `loading` (then it may be `null`). |
| `prefix` | string | `''` | Text, written as shown | Always | Text before the value, e.g. `'$'`; also for the Sparkline and the Meter unless they have their own. |
| `suffix` | string | `''` | Text, written as shown | Always | Text after the value, e.g. `' pcs'` (the space is part of the text); also for the Sparkline and the Meter unless they have their own. |
| `format` | object | `{}` | Intl.NumberFormat options | Always | Number format of the value; also of the Sparkline and the Meter unless they have their own. |
| `locale` | string | `''` | BCP 47 language tag | Always | Language of every number in the card; empty: the page language (`<html lang>`). |
| `status` | string | `'NONE'` | `NONE`, `ON_TARGET`, `AT_RISK`, `OFF_TARGET`, `EXCEPTIONAL` | Always | Target status of the figure, decided by the app; shown by the TrendIndicator, else by the Meter. |
| `trend` | object | `null` | TrendIndicator configuration (without `id`, `label`, `locale`, `size`, `status`) | Always | The change, e.g. `{ value:4.2 }` ("+4.2%"); `variant` is `PILL` unless set; with `href` the status text is always shown. |
| `comparison` | string | `''` | Text | Always | Text after the change, e.g. "vs last month". |
| `sparkline` | object | `null` | Sparkline configuration (without `id`, `label`, `locale`) | Always | The recent values, e.g. `{ data:[ … ], type:'AREA' }`. |
| `meter` | object | `null` | Meter configuration (without `id`, `value`, `locale`, `status`, `showStatus`) | Always | The value against a goal, e.g. `{ max:150000, target:140000 }`; `label` is "Goal" unless set. |
| `showTrend` | boolean | `true` | `true`, `false` | `trend` | Shows the TrendIndicator and the comparison. |
| `showSparkline` | boolean | `true` | `true`, `false` | `sparkline` | Shows the Sparkline. |
| `showMeter` | boolean | `true` | `true`, `false` | `meter` | Shows the Meter. |
| `href` | string | `''` | URL | Always | Makes the whole card a link to the details. |
| `headingLevel` | number | `3` | `2`–`6` | Always | Heading level of the name, to fit the page outline. |
| `variant` | string | `'DEFAULT'` | `DEFAULT`, `COMPACT` | Always | Compact: less space and a smaller value. |
| `loading` | boolean | `false` | `true`, `false` | Always | Shows a placeholder instead of the value and hides the parts. |
| `texts` | object | see description | `{ loading, goal }` | Always | `'Loading'` (spoken while loading) and `'Goal'` (the Meter's default label). |

### Callbacks

KPIcard has no callbacks: with `href` the card is a link; otherwise it is display only.

### Errors

KPIcard has no user errors of its own. Developer errors prevent rendering; warnings are logged and rendering continues. Console format: `KPIcard "id" [LABEL]: message`. The parts report their own issues under their own names (e.g. `Sparkline "revenue-sparkline" [INVALID_DATA]`).

| Label | Severity | Cause |
| --- | --- | --- |
| `CONTAINER_REQUIRED` | error | No container passed. |
| `ID_REQUIRED` | error | `id` is empty. |
| `UNSAFE_ID` | error | `id` is not DOM-safe. |
| `DUPLICATE_ID` | error | An element with the same id already exists in the document. |
| `LABEL_REQUIRED` | error | `label` is empty. |
| `INVALID_VALUE` | error | `value` is not a finite number and the card is not loading (also in `setValue()` and `setLoading(false)`, which then change nothing). |
| `INVALID_OPTION` | warning | Invalid `variant`, `status`, `headingLevel`, `format`, `locale`, a part that is not an object, or an unknown part in `setPartVisible()`; the default is used (in `setStatus()` the current status stays). |
| `OPTION_IGNORED` | warning | A key that the card sets, passed in `trend`, `sparkline` or `meter` (e.g. `trend.id`, `trend.status`); `trend.showStatusText:false` on a linked card. |
| `PART_FAILED` | warning | A part could not be rendered (its own message says why); the card is shown without it. |

### Accessibility

- The card is an `article` named by its heading; the heading level fits the page outline (`headingLevel`).
- Reading order follows the visual order: name, description, value, Sparkline summary, change and comparison, Meter. Each part keeps its own accessibility (the TrendIndicator sentence, the Sparkline image, the Meter's `role="meter"`).
- With `href` the card has one link (the name) that covers the whole card, so there are no nested controls; the focus ring is drawn around the card. The status text is then always shown next to its shape, since no tooltip can open under the link.
- The status is said once: in the TrendIndicator's sentence or shape, else in the Meter's value; the Meter's bar keeps only the colour when the TrendIndicator says it.
- While loading, the card has `aria-busy="true"` and a hidden "Loading" instead of a misleading zero.

### Examples

```js
const revenue = renderKPIcard(host,{ id:'revenue', label:'Revenue', description:'Last 30 days', value:128400,
    format:{ style:'currency', currency:'EUR', maximumFractionDigits:0 }, href:'/reports/revenue',
    status:'ON_TARGET', trend:{ value:4.2 }, comparison:'vs last month',
    sparkline:{ data:[ 96, 101, 99, 108, 112, 118, 121, 128 ].map(value => value * 1000), type:'AREA' },
    meter:{ max:150000, target:140000 } });
revenue.setValue(131200);
revenue.setTrend({ value:6.5 });
revenue.setStatus('EXCEPTIONAL');
revenue.setPartVisible('SPARKLINE',false);

renderKPIcard(stockHost,{ id:'stock', label:'Stock', value:1520, suffix:' pcs', status:'AT_RISK', meter:{ max:2000, target:1800 } }); // the Meter shows the status

renderKPIcard(returnsHost,{ id:'returns', label:'Returns', value:null, loading:true });
```

### Files

| File | Responsibility |
| --- | --- |
| `KPIcardIndex.js` | Public entry point; the only import surface. |
| `KPIcardConfig.js` | Defaults, normalization of the card and its parts, developer validation. |
| `KPIcardComponent.js` | Composition with TrendIndicator, Sparkline and Meter, loading, updates. |
| `KPIcardHTML.js` | Card, heading, value and part hosts. |
| `KPIcardErrors.js` | Developer error and warning catalog. |
| `KPIcard.css` | Presentation. |
| `KPIcardTESTS.md` | Test plan: the cases that prove this README (automatic ones in `tests/components/KPIcard.test.mjs`). |
