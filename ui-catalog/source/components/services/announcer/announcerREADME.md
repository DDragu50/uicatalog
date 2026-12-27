# Announcer

## For business

### Overview

Announcer writes a short message into a live region of a component, so screen readers read it out: "Copied", "File uploaded", "3 results". It is a service: it displays nothing of its own. When the same message comes twice in a row, it is still read out the second time.

### When to use

- Use it in a component that tells screen-reader users about the result of an action without moving the focus.
- Use Message for results that everyone should see; Announcer only feeds the hidden region that screen readers read.

### Key features

- One way to announce for every component.
- A repeated message is read out again.
- An empty message clears the region.

### Dependencies

| Dependency | Needed when | Purpose |
| --- | --- | --- |
| A live region of the caller | Always | An element with `role="status"` (polite) or `role="alert"` (urgent), already in the page. |

### Not included

Announcer does not create or style the live region: the component that announces owns it, keeps it in the page and hides it visually.

## For AI-assisted development

### Instructions

- Read this README before writing code. Import only from `announcerIndex.js`.
- Put the live region in the page before the first message; screen readers may miss a message written into a region that has just been added.
- Use `role="status"` for most messages, `role="alert"` only for problems that need attention now.

### Safety

- The message is written as text, never as HTML.
- Keep messages short and in the user's language (through the component's `texts`).

### Example prompts

```text
After a successful copy, announce "Copied" in the component's status region with announce(), so screen readers read it out even when the user copies twice.
```

## For developers

### Business analysis

> **Component**: the Announcer service. **Consumer**: the component (or developer) that calls it, and owns the live region. Announcer has no user actions.

**Announcing**

- Consumer provides its live region and a message. <!-- BA-01 -->
  - Component changes the text of the region to the message, so screen readers read it out. <!-- BA-02 -->
  - Component adds a no-break space to a message equal to the current text, so it is read out again. <!-- BA-03 -->
  - Component clears the region when the message is empty. <!-- BA-04 -->
  - Component reports in the console when the region is not an element, and changes nothing. <!-- BA-05 -->

### Contracts

**Contracts:** Kind: service · Settings: no

### Public API

```js
import { announce, ANNOUNCER_REPEAT_MARK } from './announcerIndex.js';
```

| Function or constant | Input | Output |
| --- | --- | --- |
| `announce(region, text)` | `region`: the caller's live region (an element). `text`: the message; `''`, `null` or `undefined` clears the region. | `true` when written. The text of the region becomes the message; the same message as the current text gets `ANNOUNCER_REPEAT_MARK` at the end. `false` with `REGION_REQUIRED` when `region` is not an element. Changes nothing else in the page. |
| `ANNOUNCER_REPEAT_MARK` | — | `'\u00a0'` (a no-break space). |

```js
announce(status,'Copied');   // region text "Copied"
announce(status,'Copied');   // region text "Copied\u00a0": read out again
announce(status,'');         // region cleared
```

### Configuration

No options object: `announce()` takes the region and the text as plain arguments, and the service has no settings.

### Callbacks

No callbacks: each function returns its result at once.

### Errors

Announcer has no user-facing errors. Console format: `Announcer [LABEL]: message`.

| Label | Severity | Cause |
| --- | --- | --- |
| `REGION_REQUIRED` | error | `announce()` received no element as `region`; nothing is announced. |

### Accessibility

- The live region must exist before the first message and stay in the page; `role="status"` is polite (read after the current speech), `role="alert"` interrupts.
- Hide the region visually with a visually-hidden class, never with `display:none` or `hidden` (screen readers would ignore it).

### Examples

A component's own status region:

```js
// <span class="ui-x-visually-hidden" role="status"></span> is part of the component's markup
const status = root.querySelector('[role="status"]');
announce(status,texts.copied);
```

### Files

| File | Responsibility |
| --- | --- |
| `announcerIndex.js` | Public entry point; the only import surface. |
| `announcerConfig.js` | The repeat mark. |
| `announcerRegion.js` | Writing a message into a live region. |
| `announcerErrors.js` | Developer error catalog. |
| `announcerTESTS.md` | Test plan: the cases that prove this README (automatic ones in `tests/components/announcer.test.mjs`). |
