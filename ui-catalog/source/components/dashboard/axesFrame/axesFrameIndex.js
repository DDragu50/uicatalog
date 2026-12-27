// axesFrameIndex.js
//
// PUBLIC ENTRY POINT.
// Code outside this folder imports AxesFrame only from this file.
//
// renderAxesFrame(container, config, onRangeChange)
//   Renders the frame of a chart (title, the range bar with the periods shown and its buttons, value and category
//   axes, grid, target line) into a dedicated, consumer-owned container. It draws no data: charts draw their marks
//   into its marks layer with the layout it gives (observeLayout). Shows the latest categories that fit the width,
//   without scrolling; the arrows move the range by a quarter of it. Returns { id, getElement, getLayout,
//   observeLayout, setCategories, setValueRange, setTarget, setSlotWidth, setDetails,
//   showEarlier, showLater, showLatest, destroy }, or null
//   after a developer error.
//
// Enumerated values are canonical UPPER_CASE and accepted case-insensitively.
//
// Everything not exported here is internal implementation.

export { renderAxesFrame } from './axesFrameComponent.js';
export { DEFAULT_AXES_FRAME_CONFIG, AXES_FRAME_LABEL_ANGLES, AXES_FRAME_X_TYPES, AXES_FRAME_X_UNITS, AXES_FRAME_START_AT, AXES_FRAME_STEPS, AXES_FRAME_TOOLTIP_MODES } from './axesFrameConfig.js';
