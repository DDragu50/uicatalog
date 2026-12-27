# SizeWatcher

## For business

### Overview

SizeWatcher tells a component when the space it has changed: a window made narrower, a phone turned, a side panel opened. The component then lays itself out again, for example turns its column heads, fits its legend or draws its chart again. It is a service: it displays nothing of its own. It reports a change once, after the browser has finished the layout, and only when the size really changed.

### When to use

- Use it in a component whose layout depends on the space it gets, not only on the width of the window.
- Use CSS (container queries, flex, grid) when the change can be made by styles alone; SizeWatcher is for changes that need code.

### Key features

- One way to follow a size for every component.
- At most one report per animation frame, even when the size changes many times.
- Only real changes: the width, the height or both, as the caller chooses.
- One call stops watching and cancels a report not yet made.

### Dependencies

| Dependency | Needed when | Purpose |
| --- | --- | --- |
| The elements of the caller | Always | One element, or a list of elements, already in the page. |
| `ResizeObserver` in the browser | Always | Without it nothing is watched (every current browser has it). |

### Not included

SizeWatcher does not change the elements and does not decide what to do with a new size: the component does, in its callback.

## For AI-assisted development

### Instructions

- Read this README before writing code. Import only from `sizeWatcherIndex.js`.
- Keep the function that `watchSize()` returns and call it when the component is destroyed.
- Choose `dimension:'WIDTH'` when only the width matters, so a component that grows taller is not laid out again for nothing.

### Safety

- The callback runs in an animation frame, never inside the observer, so changing the layout there cannot start a loop.
- The size at the start is the known one: draw once at the start, then react to the reports.

### Example prompts

```text
Lay out my custom card list again when its width changes, with watchSize(list, relayout, { dimension:'WIDTH' }), and stop watching when the list is destroyed.
```

## For developers

### Business analysis

> **Component**: the SizeWatcher service. **Consumer**: the component (or developer) that calls it, and owns the elements. SizeWatcher has no user actions.

**Watching**

- Consumer provides one element or a list of elements, a callback, and which size to follow (optional, width and height by default). <!-- BA-01 -->
  - Component keeps the size of each element at the start as the known size, and reports nothing for it. <!-- BA-02 -->
  - Component reports a change of the followed size to the callback in the next animation frame, once per frame however many changes came. <!-- BA-03 -->
  - Component sends the callback only the elements whose followed size changed, each with its new width and height in whole pixels. <!-- BA-04 -->
  - Component reports nothing when only the other size changed (width followed, height changed, or the reverse). <!-- BA-05 -->
- Consumer disables the watching: calls the function that `watchSize()` returned. <!-- BA-06 -->
  - Component prevents any further report, also one already waiting for its frame. <!-- BA-07 -->
- Consumer provides no element, no callback or an unknown size to follow. <!-- BA-08 -->
  - Component reports it in the console: without an element or a callback it watches nothing; with an unknown size it follows both. <!-- BA-09 -->

### Contracts

**Contracts:** Kind: service · Settings: no

### Public API

```js
import { watchSize, SIZE_WATCHER_DIMENSIONS, DEFAULT_SIZE_WATCHER_OPTIONS } from './sizeWatcherIndex.js';
```

| Function or constant | Input | Output |
| --- | --- | --- |
| `watchSize(target, onChange, options)` | `target`: an element or a list of elements. `onChange`: the function called with the changes. `options.dimension` (optional): `WIDTH`, `HEIGHT` or `BOTH`. | A function that stops watching. Later, in an animation frame after a change: `onChange([ { element, width, height } ])`, one entry per element whose followed size changed (inner size: content and padding, whole pixels). With `TARGET_REQUIRED` or `CALLBACK_REQUIRED`: a function that does nothing, and nothing is watched. |
| `SIZE_WATCHER_DIMENSIONS` | — | `[ 'WIDTH', 'HEIGHT', 'BOTH' ]` |
| `DEFAULT_SIZE_WATCHER_OPTIONS` | — | `{ dimension:'BOTH' }` |

```js
watchSize(panel,relayout,{ dimension:'WIDTH' });   // stop(); the panel then goes from 640 to 480 pixels wide: relayout([ { element:panel, width:480, height:320 } ]) once, in the next frame
watchSize(panel,relayout,{ dimension:'WIDTH' });   // stop(); the panel then grows taller only: no call (the width did not change)
```

### Configuration

`watchSize()` takes one options object, `options`. The size names are canonical UPPER_CASE and accepted in any case.

| Parameter | Type | Default | Allowed values / format | Applies when | Usage / description |
| --- | --- | --- | --- | --- | --- |
| `options.dimension` | string | `'BOTH'` | `WIDTH`, `HEIGHT`, `BOTH` | Always | The size followed: a change of the other one alone is not reported. |

### Callbacks

| Callback | Called when | Receives |
| --- | --- | --- |
| `onChange` | In the next animation frame after the followed size of one or more elements changed; at most once per frame. | The list of the elements that changed, each `{ element, width, height }`. |

### Errors

SizeWatcher has no user-facing errors. Console format: `SizeWatcher [LABEL]: message`.

| Label | Severity | Cause |
| --- | --- | --- |
| `TARGET_REQUIRED` | error | `target` is not an element or a list of elements; nothing is watched. |
| `CALLBACK_REQUIRED` | error | `onChange` is not a function; nothing is watched. |
| `INVALID_OPTION` | warning | `options.dimension` is not `WIDTH`, `HEIGHT` or `BOTH`; `BOTH` is used. |

### Accessibility

- SizeWatcher changes nothing that screen readers or keyboards use. A component that lays itself out again keeps the focus where it was and the reading order the same.

### Examples

A component that turns its column heads when its width changes, and stops watching when it is destroyed:

```js
const stopWatching = watchSize(plot,() => fitHeads(),{ dimension:'WIDTH' });
// in destroy():
stopWatching();
```

### Files

| File | Responsibility |
| --- | --- |
| `sizeWatcherIndex.js` | Public entry point; the only import surface. |
| `sizeWatcherConfig.js` | The sizes that can be followed and the default. |
| `sizeWatcherObserver.js` | Watching the elements and reporting the changes. |
| `sizeWatcherErrors.js` | Developer error catalog. |
| `sizeWatcherTESTS.md` | Test plan: the cases that prove this README (automatic ones in `tests/components/sizeWatcher.test.mjs`). |
