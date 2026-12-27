// trendIndicatorIndex.js
//
// PUBLIC ENTRY POINT.
// Code outside this folder imports TrendIndicator only from this file.
//
// renderTrendIndicator(container, config)
//   Renders the change of a value (arrow, signed number) and an optional target status (shape and colour) into a
//   dedicated, consumer-owned container and returns { id, getElement, setValue, setStatus, destroy }, or null after a
//   developer error.
//
// Enumerated values are canonical UPPER_CASE and accepted case-insensitively.
//
// Everything not exported here is internal implementation.

export { renderTrendIndicator } from './trendIndicatorComponent.js';
export { DEFAULT_TREND_INDICATOR_CONFIG, TREND_INDICATOR_GOOD_WHEN, TREND_INDICATOR_STATUSES, TREND_INDICATOR_SIZES, TREND_INDICATOR_VARIANTS } from './trendIndicatorConfig.js';
