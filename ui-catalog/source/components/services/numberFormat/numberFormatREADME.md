# NumberFormat

## For business

### Overview

NumberFormat writes numbers as text in the page language, with the browser's own number formatting: thousands separators, decimals, percentages, currencies and units. It is a service: it displays nothing. Components that show figures use the same rules, so a number looks the same in a table, a chart and a dashboard card.

### When to use

- Use it to show a number as text: an amount, a count, a share, a measurement.
- Use it in a component to read the language and check the number format options that the consumer gives.

### Key features

- The page language by default (`<html lang>`), or a language given per call.
- Any format the browser's `Intl.NumberFormat` offers: decimals, percent, currency, unit, compact.
- A safe result: a format the browser refuses falls back to the plain number format.

### Dependencies

| Dependency | Needed when | Purpose |
| --- | --- | --- |
| The browser's `Intl.NumberFormat` | Always | Separators, decimals, currencies and units in the page language. |

### Not included

NumberFormat does not round for calculations, convert currencies or read numbers that users type; it only writes numbers as text.

## For AI-assisted development

### Instructions

- Read this README before writing code. Import only from `numberFormatIndex.js`.
- Pass the format as `Intl.NumberFormat` options, for example `{ style:'currency', currency:'EUR' }` or `{ maximumFractionDigits:1 }`.
- Use `formatNumber()` instead of joining digits and separators by hand.

### Safety

- The returned text is plain text; insert it with `textContent` (or escape it) like any text.
- Keep raw numbers for sorting and calculations; format only what is shown.

### Example prompts

```text
Show the order totals in euros with formatNumber(), in the page language, with two decimals.
```

## For developers

### Business analysis

> **Component**: the NumberFormat service. **Consumer**: the developer (or the component) that calls it. NumberFormat has no user actions.

**Language**

- Consumer provides the language (optional). <!-- BA-01 -->
  - Component applies the page language when none is given, else the browser's language. <!-- BA-02 -->

**Format**

- Consumer provides the format as `Intl.NumberFormat` options (optional). <!-- BA-03 -->
  - Component checks the format with the browser; a refused format gives no options, so the calling component reports it and uses the plain format. <!-- BA-04 -->

**Text**

- Consumer provides a number. <!-- BA-05 -->
  - Component displays it in the language and the format. <!-- BA-06 -->
  - Component displays nothing for a value that is not a finite number, and reports it in the console. <!-- BA-07 -->
  - Component applies the plain format when the browser refuses the given one, and reports it in the console. <!-- BA-08 -->

### Contracts

**Contracts:** Kind: service · Settings: no

### Public API

```js
import { resolveNumberLocale, checkNumberFormat, formatNumber, DEFAULT_NUMBER_FORMAT } from './numberFormatIndex.js';
```

| Function or constant | Input | Output |
| --- | --- | --- |
| `resolveNumberLocale(locale)` | `locale`: a language tag such as `'de'`, or empty. | `locale` when given; else the page language (`<html lang>`); else `undefined` (the browser's language). |
| `checkNumberFormat(format, locale)` | `format`: `Intl.NumberFormat` options, or `null` / `undefined`. `locale`: the language to check with. | A copy of `format` when the browser accepts it (`{}` for none); `null` when it is refused or not an object. No console message: the calling component reports it with its own label. |
| `formatNumber(value, options)` | `value`: a number (or a numeric string). `options`: `{ locale, format }`. | The text; `''` for a value that is not a finite number (`INVALID_VALUE`). A refused format gives `INVALID_OPTION` and the plain format. |
| `DEFAULT_NUMBER_FORMAT` | — | `{}`: the browser's plain number format. |

```js
formatNumber(1234.5,{ locale:'de' });                                     // "1.234,5"
formatNumber(1234.5,{ locale:'en-GB' });                                  // "1,234.5"
formatNumber(1234.5,{ locale:'de', format:{ style:'currency', currency:'EUR' } });   // "1.234,50 €"
formatNumber(0.256,{ locale:'de', format:{ style:'percent', maximumFractionDigits:1 } });   // "25,6 %"
checkNumberFormat({ style:'money' },'de');                                // null
```

### Configuration

`formatNumber()` takes one options object; `resolveNumberLocale()` and `checkNumberFormat()` take the same values as plain arguments.

| Parameter | Type | Default | Allowed values / format | Applies when | Usage / description |
| --- | --- | --- | --- | --- | --- |
| `options.locale` | string | page language | BCP 47 language tag | Always | Language of the number. When empty, the page language (`<html lang>`), then the browser language. |
| `options.format` | object | `{}` | `Intl.NumberFormat` options | Always | Style of the number (decimals, percent, currency, units). A format the browser refuses gives `INVALID_OPTION` and the plain format. |

### Callbacks

No callbacks: each function returns its result at once.

### Errors

NumberFormat has no user-facing errors. A warning is written to the console and a result is still returned. Console format: `NumberFormat [LABEL]: message`.

| Label | Severity | Cause |
| --- | --- | --- |
| `INVALID_OPTION` | warning | `formatNumber()` received a `format` the browser refuses; the plain format is used. |
| `INVALID_VALUE` | warning | `formatNumber()` received a value that is not a finite number; `''` is returned. |

### Accessibility

- Screen readers read the text as written; a currency or unit style names the unit ("€", "km"), which a bare number does not.

### Examples

An amount in the page language:

```js
total.textContent = formatNumber(order.total,{ format:{ style:'currency', currency:'EUR' } });
```

A component that checks its consumer's format once and reports it with its own label:

```js
const locale = resolveNumberLocale(config.locale);
const format = checkNumberFormat(config.format,locale) ?? {};   // null: the component warns INVALID_OPTION
```

### Files

| File | Responsibility |
| --- | --- |
| `numberFormatIndex.js` | Public entry point; the only import surface. |
| `numberFormatConfig.js` | The plain number format. |
| `numberFormatText.js` | Language, format check and writing numbers as text. |
| `numberFormatErrors.js` | Developer warning catalog. |
| `numberFormatTESTS.md` | Test plan: the cases that prove this README (automatic ones in `tests/components/numberFormat.test.mjs`). |
