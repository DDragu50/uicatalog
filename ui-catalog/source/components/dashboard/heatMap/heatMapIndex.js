// heatMapIndex.js
//
// PUBLIC ENTRY POINT.
// Code outside this folder imports HeatMap only from this file.
//
// renderHeatMap(container, config, onCellClick)
//   Renders coloured cells by group: lists of cells per group (LIST) or a grid of groups × categories (GRID), with the
//   groups as columns (VERTICAL) or rows (HORIZONTAL). A cell's colour is its level, decided by the app (LEVELS), or a
//   step of a scale of numbers (NUMBERS). A key names the colours; the details of a cell show on hover and with the
//   arrow keys (announced). Returns { id, getElement, setGroups, destroy }, or null after a developer error.
//
// Enumerated values are canonical UPPER_CASE and accepted case-insensitively.
//
// Everything not exported here is internal implementation.

export { renderHeatMap } from './heatMapComponent.js';
export { DEFAULT_HEAT_MAP_CONFIG, DEFAULT_HEAT_MAP_LEVELS, HEAT_MAP_LAYOUTS, HEAT_MAP_DIRECTIONS, HEAT_MAP_KEY_POSITIONS, HEAT_MAP_CELL_STYLES, HEAT_MAP_SCALES, HEAT_MAP_GOOD_WHEN, HEAT_MAP_STEPS, HEAT_MAP_PALETTES, HEAT_MAP_LEVEL_PALETTES } from './heatMapConfig.js';
