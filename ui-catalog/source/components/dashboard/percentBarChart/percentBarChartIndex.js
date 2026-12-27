// percentBarChartIndex.js
//
// PUBLIC ENTRY POINT.
// Code outside this folder imports PercentBarChart only from this file.
//
// renderPercentBarChart(container, config, onSeriesToggle, onRangeChange)
//   Renders a 100% stacked bar chart (two to five series; every bar is the whole of its period, split into the shares
//   of the series) on an AxesFrame, with a ChartLegend, the values and shares on hover and with the keyboard, and a
//   table view, into a dedicated, consumer-owned container. Returns { id, getElement, setSeries, setThickness,
//   showTable, destroy }, or null after a developer error.
//
// Enumerated values are canonical UPPER_CASE and accepted case-insensitively.
//
// Everything not exported here is internal implementation.

export { renderPercentBarChart } from './percentBarChartComponent.js';
export { DEFAULT_PERCENT_BAR_CHART_CONFIG, PERCENT_BAR_CHART_THICKNESSES } from './percentBarChartConfig.js';
