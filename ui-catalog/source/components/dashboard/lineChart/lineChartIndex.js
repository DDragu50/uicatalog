// lineChartIndex.js
//
// PUBLIC ENTRY POINT.
// Code outside this folder imports LineChart only from this file.
//
// renderLineChart(container, config, onHighlightChange, onRangeChange)
//   Renders a line chart of up to 20 series on an AxesFrame, into a dedicated, consumer-owned container. At most four
//   series are emphasised (each with its own colour and point shape: circle, triangle, square, diamond); the others
//   are thin grey context lines. The user picks the emphasised series in a ChartLegend (at least one). With a target,
//   a dashed line (a dashed step when it changes by period). Values on hover and with the keyboard, and a
//   table view. Returns { id, getElement, setSeries, setTarget, setHighlighted, showTable, destroy }, or null after a
//   developer error.
//
// Enumerated values are canonical UPPER_CASE and accepted case-insensitively.
//
// Everything not exported here is internal implementation.

export { renderLineChart } from './lineChartComponent.js';
export { DEFAULT_LINE_CHART_CONFIG, LINE_CHART_MAX_SERIES, LINE_CHART_MAX_HIGHLIGHTED } from './lineChartConfig.js';
