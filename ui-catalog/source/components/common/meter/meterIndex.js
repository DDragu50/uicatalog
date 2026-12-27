// meterIndex.js
//
// PUBLIC ENTRY POINT.
// Code outside this folder imports Meter only from this file.
//
// renderMeter(container, config)
//   Renders how much of a range is used (a bar, the value, an optional target and target status) into a dedicated,
//   consumer-owned container and returns { id, getElement, setValue, setTarget, setStatus, destroy }, or null after a
//   developer error.
//
// Enumerated values are canonical UPPER_CASE and accepted case-insensitively.
//
// Everything not exported here is internal implementation.

export { renderMeter } from './meterComponent.js';
export { DEFAULT_METER_CONFIG, METER_STATUSES } from './meterConfig.js';
