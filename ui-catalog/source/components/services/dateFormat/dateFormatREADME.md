# DateFormat

## For business

### Overview

DateFormat writes dates, times, months, weeks and periods as text, so every component of a page shows them the same way. It is a service: it displays nothing. The application chooses the format once for the whole page: EU ("12 Aug 26", "14:30"), ISO ("2026-08-12") or US ("Aug 12, 26", "2:30 PM"). A component can still use another format where a screen needs one.

### When to use

- Use it to show a date value as text anywhere: a table cell, a detail page, a summary, an e-mail preview.
- Set the page-wide format once, at startup, when the application's users expect ISO or US dates.
- Use Calendar to let the user pick a date; DateFormat only writes it.

### Key features

- One page-wide format, set once at startup.
- A component's own format wins over the page-wide one.
- Five kinds of values: date, time, date and time, month, ISO week; periods `{ from, to }`.
- Short and long forms, and relative texts ("yesterday", "in 2 weeks").
- The month names in the page language.

### Dependencies

| Dependency | Needed when | Purpose |
| --- | --- | --- |
| The browser's `Intl` | Always | Month names and relative texts in the page language. |

### Not included

DateFormat does not parse what a user types, convert time zones or store the setting: the setting lives in the page while it is open, and the application sets it again on every start.

## For AI-assisted development

### Instructions

- Read this README before writing code. Import only from `dateFormatIndex.js`.
- Call `setDateDefaults()` once, at startup, before rendering any component; never call it again to switch formats while the page runs.
- Pass values in ISO form (`2026-08-12`, `14:30`, `2026-08-12T14:30`, `2026-08`, `2026-W33`), as Calendar returns them.
- Use `formatDate()` instead of formatting dates by hand.

### Safety

- The returned text is plain text; insert it with `textContent` (or escape it) like any text.
- Do not let users change the page-wide format at runtime; reload the page with the new setting instead.

### Example prompts

```text
Our users are in Sweden: set the date format to ISO once at startup, then show the order dates of the table with formatDate().
```

## For developers

### Business analysis

> **Component**: the DateFormat service. **Consumer**: the developer (or the component) that calls it. **App**: the running application, which sets the page-wide format. DateFormat has no user actions.

**Page-wide format**

- App provides the page-wide format once, at startup (optional; EU when not set). <!-- BA-01 -->
  - Component keeps it while the page is open and never saves it. <!-- BA-02 -->
  - Component checks the format; an unknown format is reported in the console and EU is kept. <!-- BA-03 -->
- App changes the format a second time, or after a date was already written. <!-- BA-04 -->
  - Component keeps the first format and reports the late change in the console, so one page never shows two formats. <!-- BA-05 -->

**Text**

- Consumer provides a value, or a period `{ from, to }`, and its kind (date, time, date and time, month, week). <!-- BA-06 -->
  - Component displays it in the page-wide format, with the same text as Calendar. <!-- BA-07 -->
  - Component displays nothing for an empty or invalid value. <!-- BA-08 -->
- Consumer chooses its own format for one call or one component (optional). <!-- BA-09 -->
  - Component applies the own format instead of the page-wide one. <!-- BA-10 -->
- Consumer chooses the short or long form, and the exact, relative or both texts (optional). <!-- BA-11 -->
- Consumer provides the language and the reference time of relative texts (optional; the page language and now by default). <!-- BA-12 -->

### Contracts

**Contracts:** Kind: service · Settings: yes (setDateDefaults)

### Public API

```js
import { setDateDefaults, getDateDefaults, resolveDateFormat, formatDate, DATE_FORMATS, DATE_TYPES, DATE_DISPLAY_FORMATS, DATE_DISPLAY_MODES, DEFAULT_DATE_SETTINGS } from './dateFormatIndex.js';
```

| Function or constant | Input | Output |
| --- | --- | --- |
| `setDateDefaults(settings)` | `{ format }`: `EU`, `ISO` or `US` (any case). Call once, at startup, before any component is created. | `true` when taken. `false` when ignored: a second call, or a call after the settings were first used (`getDateDefaults()`, `resolveDateFormat()` or `formatDate()`), with `SETTINGS_ALREADY_IN_USE`. An unknown format gives `INVALID_OPTION` and `EU`. |
| `getDateDefaults()` | — | The settings in use, frozen: `{ format }`. From this call on, they can no longer be set. |
| `resolveDateFormat(own)` | `own`: a component's own format, or `null` / `undefined` / `''` for none. | `own` in upper case when allowed; else the page-wide format. A value that is not allowed gives `INVALID_OPTION`. |
| `formatDate(value, options)` | `value`: an ISO value or a period `{ from, to }`. `options`: `type` (`DATE`), `displayFormat` (`SHORT`), `dateFormat` (the page-wide format), `displayMode` (`EXACT`), `locale` (the `<html lang>`, else the browser's language), `referenceTime` (now), `texts` (`weekShort` "W{week} {year}", `weekLong` "Week {week}, {year}"). | Plain text; `''` for an empty or invalid value. A period gives "from – to". An option value that is not allowed gives `INVALID_OPTION` and its default. |
| `DATE_FORMATS` | — | `[ 'EU', 'US', 'ISO' ]` |
| `DATE_TYPES` | — | `[ 'DATE', 'TIME', 'DATETIME', 'MONTH', 'WEEK' ]` |
| `DATE_DISPLAY_FORMATS` | — | `[ 'SHORT', 'LONG' ]` |
| `DATE_DISPLAY_MODES` | — | `[ 'EXACT', 'RELATIVE', 'BOTH' ]` |
| `DEFAULT_DATE_SETTINGS` | — | `{ format:'EU' }` |

```js
formatDate('2026-08-12');                                   // "12 Aug 26"
formatDate('2026-08-12',{ displayFormat:'LONG' });         // "12 August 2026"
formatDate('2026-08-12T14:30',{ type:'DATETIME' });        // "12 Aug 26, 14:30"
formatDate({ from:'2026-08-01', to:'2026-08-31' });         // "1 Aug 26 – 31 Aug 26"
formatDate('2026-08-12',{ dateFormat:'ISO' });             // "2026-08-12"
formatDate('2026-08-12',{ displayFormat:'LONG', dateFormat:'US' });   // "August 12, 2026"
```

### Configuration

The functions take two options objects: `settings` for `setDateDefaults()` (once per page) and `options` for `formatDate()`. Enumerated values are canonical UPPER_CASE and accepted in any case; a value that is not allowed gives `INVALID_OPTION` and the default.

| Parameter | Type | Default | Allowed values / format | Applies when | Usage / description |
| --- | --- | --- | --- | --- | --- |
| `settings.format` | string | `'EU'` | `EU`, `ISO`, `US` | Always | The page-wide date format: order of day and month, 24-hour or AM/PM time. Set once, before any component reads it. |
| `options.type` | string | `'DATE'` | `DATE`, `TIME`, `DATETIME`, `MONTH`, `WEEK` | Always | What the value holds. |
| `options.displayFormat` | string | `'SHORT'` | `SHORT`, `LONG` | Always | Short ("12 Aug 26") or long ("12 August 2026") text. |
| `options.dateFormat` | string | page-wide format | `EU`, `ISO`, `US` | Always | An exception to the page-wide format for this call. |
| `options.displayMode` | string | `'EXACT'` | `EXACT`, `RELATIVE`, `BOTH` | Always | The date itself, a relative text ("in 3 days"), or both. |
| `options.locale` | string | page language | BCP 47 language tag | Always | Language of month and weekday names and relative texts. When empty, the page language (`<html lang>`), then the browser language. |
| `options.referenceTime` | string | now | ISO date and time | Always | The moment relative texts count from. |
| `options.texts` | object | see Description | `{ weekShort, weekLong }` | Always | Week texts: `weekShort` "W{week} {year}", `weekLong` "Week {week}, {year}". |

### Callbacks

No callbacks: each function returns its result at once.

### Errors

DateFormat has no user-facing errors. A warning is written to the console and a result is still returned. Console format: `DateFormat [LABEL]: message`.

| Label | Severity | Cause |
| --- | --- | --- |
| `INVALID_OPTION` | warning | An unknown `format`, `dateFormat`, `type`, `displayFormat` or `displayMode`; its default is used. |
| `SETTINGS_ALREADY_IN_USE` | warning | `setDateDefaults()` called a second time, or after the settings were first used; the call is ignored. |

### Accessibility

- The texts are read by screen readers as written; prefer the `LONG` form where a date is read out of context (for example in an accessible name).

### Examples

Set the format once at startup, then write dates anywhere:

```js
setDateDefaults({ format:'ISO' });         // first lines of the application, before any component
cell.textContent = formatDate(order.date);  // "2026-08-12"
```

A component's own format wins over the page-wide one:

```js
const format = resolveDateFormat(config.dateFormat);   // config.dateFormat 'ISO' → 'ISO'; null → the page-wide format
```

### Files

| File | Responsibility |
| --- | --- |
| `dateFormatIndex.js` | Public entry point; the only import surface. |
| `dateFormatConfig.js` | Allowed values, default settings and texts, option check. |
| `dateFormatSettings.js` | The page-wide settings: set once, then in use. |
| `dateFormatText.js` | Parsing ISO values and writing them as text. |
| `dateFormatErrors.js` | Developer warning catalog. |
| `dateFormatTESTS.md` | Test plan: the cases that prove this README (automatic ones in `tests/components/dateFormat.test.mjs`). |
