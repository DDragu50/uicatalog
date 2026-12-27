# ChartColors

## For business

### Overview

ChartColors chooses the colours of the series of a chart, so every chart in an application uses the same palettes in the same order. It is a service: it displays nothing. One to three series take lightness steps of Support 1 (`--c-chart-mono-*`; in the dark theme the third is a Support 3 step); four to six series take Support 1 and Support 3 steps alternating (`--c-chart-*`), so neighbouring series always differ in hue. On request it returns a gradient of one source colour of the design system (Primary, Support 1–3, or a Hue: red, amber, green, blue) or a mix of two to four of them, chosen by how people with impaired colour vision see them.

### When to use

- Use it when a chart or a custom visual needs the library's series colours.
- Use it to read a colour list that the consumer of a chart provides.
- Do not use it for status colours (success, warning, danger): use the semantic tokens of the design system.

### Key features

- The default palette for one to six series.
- Gradients: four lightness steps of each source colour (Primary, Support 1, Support 2, Support 3, red, amber, green, blue).
- Mixes of two to four source colours, in an order that keeps neighbouring series apart.
- Chosen by perception: the steps and the order of every mix are picked so that neighbouring colours stay apart in grey-scale and for each kind of colour blindness, and tested on each change of the design system (see Accessibility).
- The same colours in both themes: the palettes are design-system tokens, which carry the light and the dark colour.
- How many colours of a palette every reader tells apart two by two, and the colours of a status scale with red as "bad".
- A check for a consumer's own colour list.

### Dependencies

| Dependency | Needed when | Purpose |
| --- | --- | --- |
| Design system (`design-system.css`) | Always | The chart colour tokens: the default palettes (`--c-chart-mono-1` … `--c-chart-mono-3`, `--c-chart-1` … `--c-chart-6`) and the gradient steps (`--c-chart-<source>-1` … `-4`, for example `--c-chart-support2-1`). |

### Not included

ChartColors does not draw, store a choice or read the page. The chart decides how many series have their own colour and what the other series look like.

## For AI-assisted development

### Instructions

- Read this README before writing code. Import only from `chartColorsIndex.js`.
- Use the token names the functions return as `var(--token)` in styles; never copy the colour values.
- A chart with more than six series needs its own rule for the others (for example a muted colour); ChartColors stops at six.
- To colour a chart with one brand or hue colour, use `chartPalette(count,{ from:'SUPPORT_2' })`; for several, pass a list (`from:[ 'SUPPORT_1', 'GREEN' ]`). Never build gradients from your own colour values: the steps in the design system are the checked ones.

### Safety

- Pass only design-system token names in an own colour list; literal colours (`#fff`, `rgb()`) are refused.
- Colour must never be the only way to tell series apart: keep names, shapes or patterns next to it.

### Example prompts

```text
Colour the four series of my custom chart with chartPalette(4) and show the series names in a legend next to it.
Colour the three regions of the pie chart (Nordics, Benelux, Iberia) with the Support 2 gradient from ChartColors.
```

## For developers

### Business analysis

> **Component**: the ChartColors service. **Consumer**: the developer (or the chart) that calls it. ChartColors has no user actions.

**Palettes**

- Consumer provides the number of series. <!-- BA-01 -->
  - Component exposes the Support 1 steps (`--c-chart-mono-*`) for one to three series, and Support 1 and Support 3 steps alternating (`--c-chart-*`) for four to six. <!-- BA-02 -->
  - Component changes a number outside one to six into that range and reports it in the console. <!-- BA-03 -->

**Gradients and mixes**

- Consumer chooses one source colour: Primary, Support 1, Support 2, Support 3, red, amber, green or blue (optional). <!-- BA-06 -->
  - Component exposes up to four steps of that colour, the one with the most contrast first. <!-- BA-07 -->
- Consumer chooses two to four different source colours (optional). <!-- BA-08 -->
  - Component exposes their steps mixed in a fixed order, up to six colours. <!-- BA-09 -->
  - Component changes a number above that limit into the limit and reports it in the console. <!-- BA-10 -->
- Consumer chooses an unknown source, the same source twice, or more than four sources. <!-- BA-11 -->
  - Component reports it in the console and exposes the default palette. <!-- BA-12 -->
- Component exposes only steps that stay visible on the chart surface (at least 1.5:1) and whose neighbours, in every gradient and mix, differ in lightness and stay apart for colour-blind vision, in both themes. <!-- BA-13 -->

**Telling every colour apart**

- Consumer provides a source or a mix and asks how many of its colours every reader tells apart two by two (optional). <!-- BA-14 -->
  - Component exposes that count: 6 for the default palette, 4 for one source, 6 or 3 for two sources (as checked), and none for three or four sources (only their neighbours are checked). <!-- BA-15 -->
- Consumer chooses a source for the "good" side of a status scale with red as "bad" (optional). <!-- BA-16 -->
  - Component exposes its two steps for good and red's two steps for bad when the five levels pass every check with red, in both themes; otherwise it reports it in the console and exposes none. <!-- BA-17 -->

**Own colours**

- Consumer provides an own list of colour tokens (optional). <!-- BA-04 -->
  - Component checks the list: two to six token names, also written as `var(--token)`; it exposes no list when one entry is not a token name. <!-- BA-05 -->

### Contracts

**Contracts:** Kind: service · Settings: no

### Public API

```js
import { chartPalette, chartSafeCount, chartLevelColors, parseColorTokens, CHART_MONO_COLORS, CHART_COLORS, CHART_MAX_COLORS, CHART_SOURCES, CHART_SOURCE_TOKENS, CHART_GRADIENTS, CHART_PAIR_SAFE_COUNTS, CHART_LEVEL_SOURCES } from './chartColorsIndex.js';
```

| Function or constant | Input | Output |
| --- | --- | --- |
| `chartPalette(count, options)` | `count`: number of series, a whole number from 1 to the most (6; 4 for one source). `options.from` (optional): a source name, or a list of 2 to 4 different ones (see Configuration). | A new, frozen list of `count` token names. Without `from`: `CHART_MONO_COLORS` for 1–3, `CHART_COLORS` for 4–6. With one source: its steps, from step 1. With 2–4 sources: their steps in the checked order. A count outside the range is rounded and brought into it, with `INVALID_COUNT`; a wrong `from` gives `INVALID_OPTION` and the default palette. |
| `chartSafeCount(from)` | `from`: as in `chartPalette()` (empty for the default palette). | How many colours, from the first, every reader tells apart two by two: `6` (default palette), `4` (one source), `6` or `3` (two sources, `CHART_PAIR_SAFE_COUNTS`), `null` (three or four sources: only neighbours are checked). |
| `chartLevelColors(source)` | `source`: the "good" side of a status scale, one of `CHART_LEVEL_SOURCES`. | `{ good:[ best, rather good ], bad:[ worst, rather bad ] }` as token names (frozen): the source's steps 2 and 3, red's steps 1 and 2; the neutral middle is `--c-chart-neutral`. Any other source: `null`, with `INVALID_LEVEL_SOURCE`. |
| `parseColorTokens(colors, limits)` | `colors`: a list of token names, each as `'--c-chart-1'` or `'var(--c-chart-1)'`. `limits`: `{ min, max }`, by default `{ min:2, max:6 }`. | A new, frozen list of token names (without `var()`), or `null` when `colors` is not a list, has too few or too many entries, or an entry is not a token name. No console message: the calling component reports it with its own label. |
| `CHART_MONO_COLORS` | — | `[ '--c-chart-mono-1', '--c-chart-mono-2', '--c-chart-mono-3' ]` |
| `CHART_COLORS` | — | `[ '--c-chart-1', … '--c-chart-6' ]` |
| `CHART_MAX_COLORS` | — | `6` |
| `CHART_SOURCES` | — | `[ 'PRIMARY', 'SUPPORT_1', 'SUPPORT_2', 'SUPPORT_3', 'RED', 'AMBER', 'GREEN', 'BLUE' ]` |
| `CHART_SOURCE_TOKENS` | — | The design-system token each gradient is made from: `{ PRIMARY:'--c-primary', SUPPORT_1:'--c-support-1', …, RED:'--c-red-60', … }` |
| `CHART_GRADIENTS` | — | Each source's steps: `{ SUPPORT_1:[ '--c-chart-support1-1', … '--c-chart-support1-4' ], … }` |
| `CHART_PAIR_SAFE_COUNTS` | — | For each mix of two sources (`'SUPPORT_1+SUPPORT_3'`, in `CHART_SOURCES` order): `6` or `3`, see Accessibility. |
| `CHART_LEVEL_SOURCES` | — | `[ 'PRIMARY', 'SUPPORT_1', 'SUPPORT_2', 'BLUE' ]`: the sources that pass as "good" with red as "bad". |

```js
chartPalette(2);                                  // [ '--c-chart-mono-1', '--c-chart-mono-2' ]
chartPalette(4);                                  // [ '--c-chart-1', '--c-chart-2', '--c-chart-3', '--c-chart-4' ]
chartPalette(3,{ from:'SUPPORT_2' });             // [ '--c-chart-support2-1', '--c-chart-support2-2', '--c-chart-support2-3' ]
chartPalette(4,{ from:[ 'SUPPORT_1', 'GREEN' ] });   // [ '--c-chart-support1-1', '--c-chart-green-4', '--c-chart-support1-3', '--c-chart-green-1' ]
chartSafeCount([ 'SUPPORT_1', 'SUPPORT_3' ]);          // 6
chartSafeCount([ 'PRIMARY', 'SUPPORT_2' ]);            // 3
chartLevelColors('SUPPORT_2');   // { good:[ '--c-chart-support2-2', '--c-chart-support2-3' ], bad:[ '--c-chart-red-1', '--c-chart-red-2' ] }
chartLevelColors('GREEN');       // null (green and red are too close for colour-blind readers)
parseColorTokens([ 'var(--c-chart-2)', '--c-chart-5' ]);   // [ '--c-chart-2', '--c-chart-5' ]
parseColorTokens([ '#ff0000', '--c-chart-1' ]);            // null
```

### Configuration

`chartPalette()` takes one options object, `options`; `parseColorTokens()` takes one, `limits`. Source names are canonical UPPER_CASE and accepted in any case.

| Parameter | Type | Default | Allowed values / format | Applies when | Usage / description |
| --- | --- | --- | --- | --- | --- |
| `options.from` | string or list | — (the default palette) | `PRIMARY`, `SUPPORT_1`, `SUPPORT_2`, `SUPPORT_3`, `RED`, `AMBER`, `GREEN`, `BLUE`, or a list of 2 to 4 different ones | Always | One source: its gradient (up to 4 colours). Several: their steps mixed in the checked order (up to 6 colours). The Hues also mean status (red: danger, green: success); use them for data only where that reading fits. |
| `limits.min` | number | `2` | Whole number | Always | The fewest token names accepted. |
| `limits.max` | number | `6` | Whole number, not below `limits.min` | Always | The most token names accepted. |

### Callbacks

No callbacks: each function returns its result at once.

### Errors

ChartColors has no user-facing errors. A warning is written to the console and a result is still returned. Console format: `ChartColors [LABEL]: message`.

| Label | Severity | Cause |
| --- | --- | --- |
| `INVALID_COUNT` | warning | `chartPalette()` received a count that is not a whole number from 1 to the most for its `from` (6; 4 for one source). |
| `INVALID_OPTION` | warning | `chartPalette()` received a `from` that is not a source name or a list of 2 to 4 different ones; the default palette is used. |
| `INVALID_LEVEL_SOURCE` | warning | `chartLevelColors()` received a source that does not pass with red (Support 3, amber and green do not; red cannot be its own good side); it returns `null`. |

### Accessibility

- **Chosen by perception.** The four steps of each source are spread evenly in lightness over the widest range that stays visible, and the order of each mix is the one whose closest neighbours are seen farthest apart (`node tools/chartColors.mjs --find-orders`). Every gradient and every mix (4,160 lists) is checked in the light and the dark theme by `npm run test:tools` on each change:
  - **Visible:** every step has at least 1.5:1 against the chart surface, so light steps do not vanish. This is a design choice, below the 3:1 of WCAG 2.2 success criterion 1.4.11.
  - **Grey-scale:** neighbouring colours differ by at least 0.08 in OKLCH lightness, so they stay apart without colour vision and in grey-scale print.
  - **Colour-blindness:** neighbouring colours stay at least 0.08 apart (OKLab distance) with normal vision and under simulated protanopia, deuteranopia and tritanopia (Machado et al. 2009, full severity).
- **Every colour on its own (pairs).** The checks above compare neighbours. A pie, a legend or a map key asks more: every two colours must be told apart. `node tools/chartColors.mjs --pairs` works this out for each mix of two sources (all pairs of colours, normal vision and the three simulations, both themes); `--check` keeps `CHART_PAIR_SAFE_COUNTS` up to date:

  | Mix of two sources | Colours every reader tells apart |
  | --- | --- |
  | Support 1 + Support 3, Support 1 + Amber, Support 2 + Support 3, Support 2 + Amber, Support 3 + Blue, Amber + Blue | all 6 |
  | every other pair (22), e.g. Primary + Support 1, Primary + Support 2, Primary + Support 3 | 3 (with 4 to 6 colours, two of them look alike to some colour-blind readers) |

  In grey-scale alone (no colour vision at all), any two sources tell apart 3 colours: the steps of all sources share their lightness. Beyond these counts, show the names or values on the chart, not only a legend.
- **Status scales with red (levels).** With red as "bad" and a neutral grey in the middle, only Primary, Support 1, Support 2 and Blue pass as "good" for 2 to 5 levels (every two levels told apart, also colour-blind, and neighbours apart in grey-scale, both themes). Support 3 and amber are too close to red; green and red are the pair red-green colour-blind readers confuse. `chartLevelColors()` gives the steps.
- **When 3:1 is still needed (WCAG 1.4.11).** Bars, slices and lines need 3:1 against their neighbours only when the reader must rely on the colour itself. A chart that shows the values or names on the bars or slices is not bound by it; otherwise give light steps a darker outline (at least 3:1), or use steps 1 and 2.
- The default palettes (`--c-chart-mono-*`, `--c-chart-*`) keep neighbours apart for colour-blind vision, but some neighbours share a lightness; the charts that use them always show a legend, labels or a table view.
- Still pair every colour with a name, a shape or a pattern: colour must never be the only way to tell series apart.

### Examples

A custom visual with one bar per region:

```js
const regions = [ 'Nordics', 'Benelux', 'Iberia', 'Balkans' ];
const colors = chartPalette(regions.length);
host.innerHTML = regions.map(( name, index ) => `<span style="color:var(${colors[index]})">■</span> ${name}`).join('<br>');
```

A chart option that takes the consumer's colours when they are valid:

```js
const own = parseColorTokens([ '--c-chart-2', '--c-chart-4', '--c-chart-6' ]);
const colors = own ?? chartPalette(3);
```

A pie chart in the colours of one brand colour, and a chart that mixes two:

```js
renderPieChart(host,{ id:'sales-share', title:'Sales by region', colors:chartPalette(3,{ from:'SUPPORT_2' }),
    items:[ { name:'Nordics', value:42 }, { name:'Benelux', value:35 }, { name:'Iberia', value:23 } ] });
const mixed = chartPalette(4,{ from:[ 'SUPPORT_1', 'SUPPORT_3' ] });
```

### Files

| File | Responsibility |
| --- | --- |
| `chartColorsIndex.js` | Public entry point; the only import surface. |
| `chartColorsConfig.js` | The palettes, the sources, their steps, the mix orders and the limits. |
| `chartColorsPalette.js` | Choosing and reading colour tokens. |
| `chartColorsErrors.js` | Developer warning catalog. |
| `chartColorsTESTS.md` | Test plan: the cases that prove this README (automatic ones in `tests/components/chartColors.test.mjs`). |
