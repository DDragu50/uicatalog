// pieChart.js
//
// CUSTOMIZATION ADJUSTMENTS (PieChart).
// What the README Configuration table cannot say by itself; everything else is generated from the README.
// Start values: this month's sales by channel in dollars (seven channels: the five largest and "Other"). Variants
// panel, in the order of RadarChart: title, description, the palette (colours from ChartColors, showcase only), legend
// position and chip style, the view, the total, the table view, the height and the number texts; items, format,
// locale and texts keep their start values. Short
// descriptions (two lines at most); the README keeps the full ones. No examples under the demo: the Variants panel
// covers the cases.

import { paletteField, PALETTE_LABELS, applyPalette } from '../app/customization/chartPaletteField.js';

const ADJUSTMENTS =
{
    uses:[ 'chartLegend', 'table', 'pagination', 'loader', 'message', 'checkboxRadio' ],
    show:[ 'title', 'description', 'palette', 'legend.position', 'legend.selectionStyle', 'view', 'showTotal', 'tableView', 'height', 'prefix', 'suffix' ],
    descriptions:
    {
        'title':'The chart\'s title (required).',
        'description':'A short line under the title.',
        'legend.position':'Where the legend goes: beside the chart (one item per line) or above or under it (rows).',
        'legend.selectionStyle':'How the legend marks the slices shown: MARK (the mark) or CHIP (a framed chip).',
        'view':'A full pie, or a donut (a ring).',
        'showTotal':'With the donut: the total of the slices shown in its centre.',
        'tableView':'A "Show table" button that switches the chart to a table of every value.',
        'height':'The diameter of the pie, from a size token; default: the current size.',
        'prefix':'Text before every value (e.g. a currency sign).',
        'suffix':'Text after every value (e.g. a unit).'
    },
    // height: the size tokens (lower case token names, so listed here as a Select)
    choices:{ height:[ 'default', 'size-md-1', 'size-md-2', 'size-md-3', 'size-md-4', 'size-lg-1' ] },
    fields:[ paletteField('slices') ],
    labels:{ palette:'Palette (showcase only)' },
    valueLabels:{ palette:PALETTE_LABELS },
    start:{ title:'Sales by channel', description:'This month', prefix:'$', items:[ { name:'Online', value:5400 }, { name:'Stores', value:3100 }, { name:'Phone', value:1200 }, { name:'Partners', value:900 }, { name:'Events', value:300 }, { name:'Mail', value:200 }, { name:'Kiosk', value:100 } ] },
    // The palette chosen becomes the colors of the slices (in place, so the Output shows what the component received).
    prepare:( { config } ) => { applyPalette(config,Math.min(( config.items ?? [] ).length,6)); return [ config ]; },
};

export default ADJUSTMENTS;
