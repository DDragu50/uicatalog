// chartColorsIndex.js
//
// PUBLIC ENTRY POINT of the ChartColors service (guidelines §19.5): the only file other components and applications
// import. ChartColors chooses the colour tokens of chart series; it displays nothing and keeps no state.
//
// chartPalette(count, options)      the colour tokens for a number of series: by default the Support 1 steps for 1–3,
//                                    Support 1 and Support 3 alternating for 4–6; with options.from the gradient of one
//                                    source (Primary, Support 1–3, a Hue) or a checked mix of 2–4 sources
// parseColorTokens(colors, limits)  reads a consumer's own colour list (token names); null when it is not valid
// CHART_MONO_COLORS, CHART_COLORS   the two default palettes; CHART_MAX_COLORS the most series with their own colour
// CHART_SOURCES, CHART_GRADIENTS    the source names and each one's steps (token names)
// CHART_SOURCE_TOKENS               the design-system token each gradient is made from

export { CHART_MONO_COLORS, CHART_COLORS, CHART_MAX_COLORS, CHART_SOURCES, CHART_SOURCE_TOKENS, CHART_GRADIENTS, CHART_PAIR_SAFE_COUNTS, CHART_LEVEL_SOURCES } from './chartColorsConfig.js';
export { chartPalette, chartSafeCount, chartLevelColors, parseColorTokens } from './chartColorsPalette.js';
