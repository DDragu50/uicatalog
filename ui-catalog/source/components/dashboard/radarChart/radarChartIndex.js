// radarChartIndex.js
//
// PUBLIC ENTRY POINT.
// Code outside this folder imports RadarChart only from this file.
//
// renderRadarChart(container, config, onSeriesChange)
//   Renders values on 3 to 9 branches (spokes) sharing one scale, as polygons, into a dedicated, consumer-owned
//   container. Up to three data sets have their own colour and point shape; with more, the reader picks the three in
//   the legend and the others are grey outlines. A branch's values show on hover and with the keyboard; a Button shows
//   them as a Table. Returns { id, getElement, setSeries, setHighlighted, showTable, destroy }, or null after a
//   developer error.
//
// Everything not exported here is internal implementation.

export { renderRadarChart } from './radarChartComponent.js';
export { DEFAULT_RADAR_CHART_CONFIG, RADAR_CHART_MIN_BRANCHES, RADAR_CHART_MAX_BRANCHES, RADAR_CHART_MAX_SERIES, RADAR_CHART_MAX_HIGHLIGHTED, RADAR_CHART_LEGEND_POSITIONS, RADAR_CHART_HEIGHTS, DEFAULT_RADAR_CHART_COLORS } from './radarChartConfig.js';
