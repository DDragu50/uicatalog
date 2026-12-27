// pieChartIndex.js
//
// PUBLIC ENTRY POINT.
// Code outside this folder imports PieChart only from this file.
//
// renderPieChart(container, config, onSliceToggle)
//   Renders the shares of a whole as a pie or a donut (at most six slices: the five largest and "Other"), with a
//   ChartLegend that shows the shares and hides or shows slices, the details of a slice on hover and with the keyboard,
//   and a table view, into a dedicated, consumer-owned container. Returns { id, getElement, setItems, setView,
//   showTable, destroy }, or null after a developer error.
//
// Enumerated values are canonical UPPER_CASE and accepted case-insensitively.
//
// Everything not exported here is internal implementation.

export { renderPieChart } from './pieChartComponent.js';
export { DEFAULT_PIE_CHART_CONFIG, PIE_CHART_VIEWS, PIE_CHART_MAX_SLICES, PIE_CHART_LEGEND_POSITIONS, PIE_CHART_HEIGHTS, PIE_CHART_MAX_COLORS } from './pieChartConfig.js';
