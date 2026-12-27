// paretoChartIndex.js
//
// PUBLIC ENTRY POINT.
// Code outside this folder imports ParetoChart only from this file.
//
// renderParetoChart(container, config)
//   Renders a ranked list of items as a table with horizontal bars, from the largest: each row has its value, its share
//   and the running total. The rows up to the threshold (80% of the total by default, "the vital few") are marked and
//   a line shows where the threshold is reached. Returns { id, getElement, setItems, destroy }, or null after a
//   developer error.
//
// Everything not exported here is internal implementation.

export { renderParetoChart } from './paretoChartComponent.js';
export { PARETO_CHART_VARIANTS, PARETO_CHART_BAR_COLORS, DEFAULT_PARETO_CHART_CONFIG } from './paretoChartConfig.js';
