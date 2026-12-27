// chartLegendIndex.js
//
// PUBLIC ENTRY POINT.
// Code outside this folder imports ChartLegend only from this file.
//
// renderChartLegend(container, config, onSelectionChange)
//   Renders the legend of a chart (one toggle button per series, with its colour and shape; or, STATIC, a list) into a
//   dedicated, consumer-owned container and returns { id, getElement, getSelected, setSelected, setItems,
//   setMaxHeight, destroy }, or null after a developer error. TOGGLE: the selected series are shown; HIGHLIGHT: the
//   selected series are emphasised (at most maxSelected). At least one series stays selected. HORIZONTAL or VERTICAL;
//   MARK or CHIP; long names cut with a tooltip.
//
// Enumerated values are canonical UPPER_CASE and accepted case-insensitively.
//
// Everything not exported here is internal implementation.

export { renderChartLegend } from './chartLegendComponent.js';
export { DEFAULT_CHART_LEGEND_CONFIG, CHART_LEGEND_MODES, CHART_LEGEND_SHAPES, CHART_LEGEND_LINES, CHART_LEGEND_ORIENTATIONS, CHART_LEGEND_SELECTION_STYLES, CHART_LEGEND_WHEN_FULL, CHART_LEGEND_MAX_LABEL_LENGTH } from './chartLegendConfig.js';
