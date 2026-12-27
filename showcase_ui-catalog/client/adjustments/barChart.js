// barChart.js
//
// CUSTOMIZATION ADJUSTMENTS (BarChart).
// What the README Configuration table cannot say by itself; everything else is generated from the README.
// Start values: 24 months of sales in twelve markets (the most BarChart takes), four shown at once and chosen in the
// legend (a new click replaces the one shown longest), a target for every two months from $46,000 to $64,000 (a dashed
// step; a star over each bar above its period's target). Variants panel: the texts, the variant (DEFAULT or DEVIATION, a
// toggle), the palette (showcase only: `colors` from ChartColors, up to four), the DEVIATION options (good side, level
// palette: a ChartColors colour with red as bad), the target, the thickness, the number texts, the label angle and the
// axes. DEVIATION draws one series: Italy, which crosses the target.

import { paletteField, PALETTE_LABELS, applyPalette } from '../app/customization/chartPaletteField.js';

const MONTHS = Array.from({ length:24 },( _, index ) => `${2025 + Math.floor(index / 12)}-${String(index % 12 + 1).padStart(2,'0')}`);
// Each market: its own level, growth and season, so the bars differ from market to market.
const MARKETS = [ 'Germany', 'France', 'Italy', 'Spain', 'Poland', 'Romania', 'Netherlands', 'Sweden', 'Austria', 'Portugal', 'Canada', 'USA' ];
const SALES = MARKETS.map(( name, market ) => ( { name, values:MONTHS.map(( _, index ) => Math.round(( 36 + ( market * 7 ) % 26 + index * ( 0.4 + ( market % 4 ) * 0.25 ) + 9 * Math.sin(index / 2 + market) ) * 1000)) } ));

// A target for every two months that rises, so the six months shown have three values.
const TWO_MONTHS = [ 46000, 47000, 48000, 49000, 50000, 52000, 54000, 55000, 57000, 59000, 61000, 64000 ];
const SALES_TARGET = TWO_MONTHS.map(( value, pair ) => ( { from:pair * 2, to:pair * 2 + 1, value } ));

const ADJUSTMENTS =
{
    uses:[ 'tooltip', 'chartLegend', 'table', 'pagination', 'loader', 'message', 'checkboxRadio' ],
    show:[ 'title', 'description', 'tableView', 'variant', 'palette', 'goodWhen', 'levelPalette', 'target', 'thickness', 'prefix', 'suffix', 'xLabelAngle', 'showXAxis', 'showYAxis', 'showGrid' ],
    fields:[ paletteField('series shown (at most four)') ],
    labels:{ palette:'Palette (showcase only)' },
    toggles:{ variant:{ off:'DEFAULT', on:'DEVIATION' } },
    appliesWhen:{ palette:values => values.variant !== 'DEVIATION' },
    descriptions:{ target:'One number, one per period, or ranges { from, to, value } (from, to: positions or periods).', levelPalette:'With DEVIATION: the good side from a ChartColors colour, red staying bad. Only the colours every reader tells apart from red.' },
    valueLabels:{ palette:PALETTE_LABELS, levelPalette:{ '':'Default (blue + red)', PRIMARY:'Primary + Red', SUPPORT_1:'Support 1 + Red', SUPPORT_2:'Support 2 + Red', BLUE:'Blue + Red' } },
    start:{ title:'Sales', description:'Monthly, by market', xType:'DATE', categories:MONTHS, series:SALES, target:SALES_TARGET, prefix:'$' },
    // The palette field becomes `colors` (as many as series shown, at most four); DEVIATION draws Italy only (it crosses the target).
    prepare:( { config } ) =>
    {
        if ( config.variant === 'DEVIATION' ) { delete config.palette; config.series = ( config.series ?? [] ).filter(item => item.name === 'Italy').slice(0,1); if ( !config.series.length ) { config.series = SALES.slice(2,3); } }
        else { applyPalette(config,Math.min(( config.series ?? [] ).length,4)); }
        return [ config ];
    }
};

export default ADJUSTMENTS;
