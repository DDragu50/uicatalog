// lineChart.js
//
// CUSTOMIZATION ADJUSTMENTS (LineChart).
// What the README Configuration table cannot say by itself; everything else is generated from the README.
// Start values: 24 months of visits (thousands) for 12 European countries, two emphasised, a target that rises each
// quarter (88 to 120: a dashed step). Variants panel: the texts, the palette (showcase only: `colors` from
// ChartColors), the target, zero, the number texts, the label angle and the axes; categories, series, highlighted,
// format, locale and texts keep their start values. No examples below the demo.

import { paletteField, PALETTE_LABELS, applyPalette } from '../app/customization/chartPaletteField.js';

const MONTHS = Array.from({ length:24 },( _, index ) => `${2025 + Math.floor(index / 12)}-${String(index % 12 + 1).padStart(2,'0')}`);
const COUNTRIES = [ 'Germany', 'France', 'Italy', 'Spain', 'Poland', 'Romania', 'Netherlands', 'Austria', 'Greece', 'Sweden', 'Portugal', 'Croatia' ];
// Realistic monthly visits (thousands): each country's size, a slow growth, its season (Mediterranean summers, Alpine
// winters and summers, Nordic summers, December shopping elsewhere), a few events and a fixed random noise.
const PROFILES =
{
    seaside:[ 0.55, 0.55, 0.65, 0.8, 1.05, 1.45, 1.9, 1.95, 1.2, 0.8, 0.65, 0.75 ],
    alpine:[ 1.45, 1.35, 1.05, 0.85, 0.85, 1.0, 1.2, 1.2, 0.9, 0.8, 0.85, 1.4 ],
    nordic:[ 0.8, 0.8, 0.85, 0.95, 1.1, 1.3, 1.35, 1.2, 1.0, 0.9, 0.85, 1.0 ],
    shopping:[ 0.9, 0.9, 1.0, 1.0, 1.05, 1.0, 0.95, 0.9, 1.0, 1.05, 1.1, 1.25 ]
};
// size (thousands), profile, growth per month, events { 'YYYY-MM': factor }
const COUNTRY_DATA =
[
    [ 132, 'shopping', 0.008, { '2026-07':0.82 } ], [ 118, 'shopping', 0.006, { '2026-03':1.2 } ], [ 82, 'seaside', 0.009, {} ],
    [ 90, 'seaside', 0.011, { '2026-05':1.25 } ], [ 64, 'shopping', 0.014, {} ], [ 48, 'shopping', 0.012, { '2025-11':1.22 } ],
    [ 72, 'shopping', 0.004, {} ], [ 58, 'alpine', 0.007, { '2026-02':1.18 } ], [ 44, 'seaside', 0.01, {} ],
    [ 50, 'nordic', 0.003, {} ], [ 46, 'seaside', 0.009, {} ], [ 34, 'seaside', 0.012, { '2026-08':1.2 } ]
];
// A fixed pseudo-random sequence, so the demo looks the same at every visit.
let seed = 20261226;
const noise = () => { seed = ( seed * 1103515245 + 12345 ) % 2147483648; return 0.93 + 0.14 * seed / 2147483648; };
// The target rises each quarter (eight values, all in view).
const VISITS_TARGET = [ 88, 92, 96, 100, 104, 108, 114, 120 ].map(( value, quarter ) => ( { from:quarter * 3, to:quarter * 3 + 2, value } ));
const SERIES = COUNTRIES.map(( name, country ) =>
{
    const [ size, profile, growth, events ] = COUNTRY_DATA[country];
    return { name, values:MONTHS.map(( month, index ) => Math.round(size * ( 1 + growth * index ) * PROFILES[profile][index % 12] * ( events[month] ?? 1 ) * noise())) };
});

const ADJUSTMENTS =
{
    // panel help shortened to at most 4 lines (the README keeps the full text)
    descriptions:
    {
        'target':'One number, one per period, or ranges { from, to, value } (from, to: positions or periods).'
    },
    uses:[ 'tooltip', 'chartLegend', 'table', 'pagination', 'loader', 'message', 'checkboxRadio' ],
    show:[ 'title', 'description', 'tableView', 'palette', 'target', 'includeZero', 'prefix', 'suffix', 'xLabelAngle', 'showXAxis', 'showYAxis', 'showGrid' ],
    fields:[ paletteField('emphasised series (as many emphasised as colours, up to four)') ],
    labels:{ palette:'Palette (showcase only)' },
    valueLabels:{ palette:PALETTE_LABELS },
    // The palette field becomes `colors` (four, so four series can be emphasised; Default: none).
    prepare:( { config } ) => { applyPalette(config,4); return [ config ]; },
    start:{ title:'Visits by country', description:'Thousands of visits per month; pick up to four countries in the legend', xType:'DATE', categories:MONTHS, series:SERIES, highlighted:[ 0, 3 ], target:VISITS_TARGET }
};

export default ADJUSTMENTS;
