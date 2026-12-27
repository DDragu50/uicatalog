// chartColorsConfig.js
//
// CONSTANTS. The chart palettes, as design-system token names (design-system.css, "Chart colours"). The tokens carry the
// colours of both themes; these lists only fix their order.

// Support 1 lightness steps: dark, light, middle; any two of them are distinct (dark theme: the third is a Support 3 step).
export const CHART_MONO_COLORS = Object.freeze([ '--c-chart-mono-1', '--c-chart-mono-2', '--c-chart-mono-3' ]);

// Support 1 and Support 3 steps alternating: neighbours always differ in hue.
export const CHART_COLORS = Object.freeze([ '--c-chart-1', '--c-chart-2', '--c-chart-3', '--c-chart-4', '--c-chart-5', '--c-chart-6' ]);

// The most series that get their own colour.
export const CHART_MAX_COLORS = CHART_COLORS.length;

// The most series of the Support 1 steps; more series take CHART_COLORS.
export const CHART_MONO_MAX = CHART_MONO_COLORS.length;

// The source colours of the gradients (design-system.css): Primary, Support 1–3 and the Hues.
export const CHART_SOURCES = Object.freeze([ 'PRIMARY', 'SUPPORT_1', 'SUPPORT_2', 'SUPPORT_3', 'RED', 'AMBER', 'GREEN', 'BLUE' ]);

// The design-system token each gradient is made from (the Hues: their middle step, -60).
export const CHART_SOURCE_TOKENS = Object.freeze({ PRIMARY:'--c-primary', SUPPORT_1:'--c-support-1', SUPPORT_2:'--c-support-2', SUPPORT_3:'--c-support-3',
    RED:'--c-red-60', AMBER:'--c-amber-60', GREEN:'--c-green-60', BLUE:'--c-blue-60' });

// Steps per source and theme (--c-chart-<source>-1 … -4, made and checked by tools/chartColors.mjs): step 1 has the most
// contrast with the chart surface; the steps are evenly spread in lightness, the last one still clearly visible (1.5:1).
export const CHART_STEPS = 4;

// Each source's steps as token names: SUPPORT_1 → [ '--c-chart-support1-1', … '--c-chart-support1-4' ].
export const CHART_GRADIENTS = Object.freeze(Object.fromEntries(CHART_SOURCES.map(source =>
    [ source, Object.freeze(Array.from({ length:CHART_STEPS },( _, i ) => `--c-chart-${source.toLowerCase().replace('_','')}-${i + 1}`)) ])));

// The order of a mix of 2, 3 or 4 sources: [ source position in the list, step index ] for each colour, up to 6 colours.
// Chosen by perception (node tools/chartColors.mjs --find-orders): of all orders, the one whose closest neighbours, over
// every choice of sources in both themes, are seen farthest apart in grey-scale and with colour-blind vision.
export const CHART_MIX_ORDERS = Object.freeze(
{
    2:Object.freeze([ [ 0, 0 ], [ 1, 3 ], [ 0, 2 ], [ 1, 0 ], [ 0, 3 ], [ 1, 1 ] ]),
    3:Object.freeze([ [ 0, 0 ], [ 1, 3 ], [ 2, 0 ], [ 0, 3 ], [ 1, 0 ], [ 2, 3 ] ]),
    4:Object.freeze([ [ 0, 0 ], [ 1, 2 ], [ 2, 0 ], [ 3, 3 ], [ 0, 1 ], [ 1, 3 ] ])
});

// For a mix of two sources ('A+B' in CHART_SOURCES order): how many of its colours, in the mix order, every reader tells
// apart two by two (normal vision and protanopia, deuteranopia, tritanopia, both themes). Up to that count the colours
// can each be read on their own (a pie, a legend); beyond it, two of them look alike to some colour-blind readers
// (their neighbours still differ). Worked out by node tools/chartColors.mjs --pairs; --check keeps it up to date.
export const CHART_PAIR_SAFE_COUNTS = Object.freeze(
{
    'PRIMARY+SUPPORT_1':3, 'PRIMARY+SUPPORT_2':3, 'PRIMARY+SUPPORT_3':3, 'PRIMARY+RED':3,
    'PRIMARY+AMBER':3, 'PRIMARY+GREEN':3, 'PRIMARY+BLUE':3, 'SUPPORT_1+SUPPORT_2':3,
    'SUPPORT_1+SUPPORT_3':6, 'SUPPORT_1+RED':3, 'SUPPORT_1+AMBER':6, 'SUPPORT_1+GREEN':3,
    'SUPPORT_1+BLUE':3, 'SUPPORT_2+SUPPORT_3':6, 'SUPPORT_2+RED':3, 'SUPPORT_2+AMBER':6,
    'SUPPORT_2+GREEN':3, 'SUPPORT_2+BLUE':3, 'SUPPORT_3+RED':3, 'SUPPORT_3+AMBER':3,
    'SUPPORT_3+GREEN':3, 'SUPPORT_3+BLUE':6, 'RED+AMBER':3, 'RED+GREEN':3,
    'RED+BLUE':3, 'AMBER+GREEN':3, 'AMBER+BLUE':6, 'GREEN+BLUE':3
});

// A status scale (best to worst, e.g. HeatMap levels) with a source for "good" and red for "bad": the steps used (index
// 0 = step 1), good: best, rather good; bad: worst, rather bad. Neutral is --c-chart-neutral.
export const CHART_LEVEL_STEPS = Object.freeze({ good:Object.freeze([ 1, 2 ]), bad:Object.freeze([ 0, 1 ]) });

// The sources that pass as "good" with red as "bad" for 2 to 5 levels: every level visible, every two told apart (also
// colour-blind), neighbours apart in grey-scale, both themes. Worked out by node tools/chartColors.mjs --pairs.
export const CHART_LEVEL_SOURCES = Object.freeze([ 'PRIMARY', 'SUPPORT_1', 'SUPPORT_2', 'BLUE' ]);
