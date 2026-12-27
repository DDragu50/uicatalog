// sparklineIndex.js
//
// PUBLIC ENTRY POINT.
// Code outside this folder imports Sparkline only from this file.
//
// renderSparkline(container, config)
//   Renders a small chart of a series (line, area or bars, no axes) into a dedicated, consumer-owned container and
//   returns { id, getElement, setData, destroy }, or null after a developer error.
//
// Enumerated values are canonical UPPER_CASE and accepted case-insensitively.
//
// Everything not exported here is internal implementation.

export { renderSparkline } from './sparklineComponent.js';
export { DEFAULT_SPARKLINE_CONFIG, SPARKLINE_TYPES, SPARKLINE_TONES } from './sparklineConfig.js';
