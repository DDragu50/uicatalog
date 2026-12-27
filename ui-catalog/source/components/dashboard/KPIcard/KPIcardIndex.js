// KPIcardIndex.js
//
// PUBLIC ENTRY POINT.
// Code outside this folder imports KPIcard only from this file.
//
// renderKPIcard(container, config)
//   Renders a key figure card (label, large value, and optionally a TrendIndicator, a Sparkline and a Meter) into a
//   dedicated, consumer-owned container and returns { id, getElement, setValue, setStatus, setTrend,
//   setSparkline, setComparison, setPartVisible, setLoading, destroy }, or null after a developer error.
//
// Enumerated values are canonical UPPER_CASE and accepted case-insensitively.
//
// Everything not exported here is internal implementation.

export { renderKPIcard } from './KPIcardComponent.js';
export { DEFAULT_KPICARD_CONFIG, KPICARD_VARIANTS, KPICARD_STATUSES, KPICARD_PARTS } from './KPIcardConfig.js';
