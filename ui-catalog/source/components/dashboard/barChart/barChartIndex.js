// barChartIndex.js
//
// PUBLIC ENTRY POINT.
// Code outside this folder imports BarChart only from this file.
//
// renderBarChart(container, config, onSeriesToggle, onRangeChange)
//   Renders a vertical bar chart (one to twelve series, up to four side by side per period) on an AxesFrame, with a ChartLegend
//   (two series or more), the values on hover and with the keyboard, and a table view, into a dedicated,
//   consumer-owned container. Bars above the target get a star in their colour, just over the bar. Returns { id, getElement, setSeries,
//   setHighlighted, setTarget, setThickness, showTable, destroy }, or null after a developer error.
//
// Enumerated values are canonical UPPER_CASE and accepted case-insensitively.
//
// Everything not exported here is internal implementation.

export { renderBarChart } from './barChartComponent.js';
export { DEFAULT_BAR_CHART_CONFIG, BAR_CHART_THICKNESSES, BAR_CHART_MAX_SERIES, BAR_CHART_MAX_SHOWN, BAR_CHART_VARIANTS, BAR_CHART_GOOD_WHEN, BAR_CHART_LEVEL_PALETTES } from './barChartConfig.js';
