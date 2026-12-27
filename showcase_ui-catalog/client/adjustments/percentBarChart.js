// percentBarChart.js
//
// CUSTOMIZATION ADJUSTMENTS (PercentBarChart).
// What the README Configuration table cannot say by itself; everything else is generated from the README.
// Start values: 24 months of sales in dollars, three channels (the chart works out the shares). Variants panel: the
// texts, the palette (showcase only: `colors` from ChartColors, one per series), the thickness, the number texts, the
// label angle and the axes; categories, series, format, locale and texts keep their start values.

import { paletteField, PALETTE_LABELS, applyPalette } from '../app/customization/chartPaletteField.js';

const MONTHS = Array.from({ length:24 },( _, index ) => `${2025 + Math.floor(index / 12)}-${String(index % 12 + 1).padStart(2,'0')}`);
const wave = ( base, step, swing ) => MONTHS.map(( _, index ) => Math.max(0,Math.round(base + index * step + swing * Math.sin(index / 2))));

const ADJUSTMENTS =
{
    uses:[ 'tooltip', 'chartLegend', 'table', 'pagination', 'loader', 'message', 'checkboxRadio' ],
    show:[ 'title', 'description', 'tableView', 'palette', 'thickness', 'prefix', 'suffix', 'xLabelAngle', 'showXAxis', 'showYAxis', 'showGrid' ],
    start:{ title:'Sales by channel', description:'Share of each channel per month', xType:'DATE', categories:MONTHS, prefix:'$', series:[ { name:'Online', values:wave(30000,1600,4000) }, { name:'Stores', values:wave(52000,-600,3000) }, { name:'Phone', values:wave(12000,100,2000) } ] },
    fields:[ paletteField('series') ],
    labels:{ palette:'Palette (showcase only)' },
    valueLabels:{ palette:PALETTE_LABELS },
    // The palette field becomes `colors`, one per series.
    prepare:( { config } ) => { applyPalette(config,( config.series ?? [] ).length); return [ config ]; }
};

export default ADJUSTMENTS;
