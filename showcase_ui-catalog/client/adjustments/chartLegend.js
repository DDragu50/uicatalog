// chartLegend.js
//
// CUSTOMIZATION ADJUSTMENTS (ChartLegend).
// What the README Configuration table cannot say by itself; everything else is generated from the README.
// Start values: four sales channels in the chart colours (TOGGLE). Variants panel: the number of items (showcase only,
// 1 to 12: the list is generated), mode, orientation, selection style, longest name, maxSelected (1 to 6, and at most
// the number of items) and label.

// The generated items follow order A of the suggested strategy: up to 3 in the three Support 1 steps; 4 to 6 in the six chart
// colours with filled shapes; 7 to 12 the same six colours with empty shapes, each colour with another shape than in
// the first six (so colour and shape never repeat together).
import { chartPalette } from '../components/services/chartColors/chartColorsIndex.js';

const NAMES = [ 'Online', 'Stores', 'Phone', 'Partners', 'Events', 'Retail', 'Wholesale', 'Export', 'Kiosks', 'Catalogue', 'Social', 'Marketplace' ];
const SHAPES = [ 'CIRCLE', 'SQUARE', 'TRIANGLE', 'DIAMOND' ];
// The colours come from ChartColors: its default palettes (three steps of Support 1, or six colours alternating Support 1
// and Support 3), as the charts use them.
const MONO = chartPalette(3), SIX = chartPalette(6);
const colour = index => `var(${SIX[index % 6]})`;
function itemsOf( count )
{
    return NAMES.slice(0,count).map(( name, index ) =>
    {
        if ( count <= 3 ) { return { name, color:`var(${MONO[index]})`, shape:SHAPES[index] }; }
        if ( index < 6 ) { return { name, color:colour(index), shape:SHAPES[index % 4] }; }
        return { name, color:colour(index), shape:`EMPTY_${SHAPES[( index + 1 ) % 4]}` };
    });
}

// The suggested strategy for many differentiators (examples only; consumers combine them freely).
const C = index => `var(${SIX[index - 1]})`;
const STRATEGY =
[
    { label:'A. Six series: colour and filled shape', config:{ mode:'STATIC', label:'Series', orientation:'VERTICAL', items:itemsOf(6) } },
    { label:'A. Twelve series: filled, then the same colours empty', config:{ mode:'STATIC', label:'Series', orientation:'VERTICAL', items:itemsOf(12) } },
    { label:'B. Colour per region; this year filled, last year empty', config:{ mode:'STATIC', label:'Regions by year', orientation:'VERTICAL', items:[
        { name:'North 2026', color:C(1), shape:'CIRCLE', line:'SOLID' }, { name:'North 2025', color:C(1), shape:'EMPTY_CIRCLE', line:'SOLID' },
        { name:'South 2026', color:C(2), shape:'SQUARE', line:'SOLID' }, { name:'South 2025', color:C(2), shape:'EMPTY_SQUARE', line:'SOLID' },
        { name:'East 2026', color:C(3), shape:'TRIANGLE', line:'SOLID' }, { name:'East 2025', color:C(3), shape:'EMPTY_TRIANGLE', line:'SOLID' } ] } },
    { label:'B. One colour for filled, another for empty; shape per series', config:{ mode:'STATIC', label:'This year and last year', orientation:'VERTICAL', items:[
        { name:'Online 2026', color:C(1), shape:'CIRCLE' }, { name:'Stores 2026', color:C(1), shape:'SQUARE' }, { name:'Phone 2026', color:C(1), shape:'TRIANGLE' },
        { name:'Online 2025', color:C(2), shape:'EMPTY_CIRCLE' }, { name:'Stores 2025', color:C(2), shape:'EMPTY_SQUARE' }, { name:'Phone 2025', color:C(2), shape:'EMPTY_TRIANGLE' } ] } },
    { label:'C. Meaning by line: actual solid, forecast dotted, target dashed', config:{ mode:'STATIC', label:'Sales', orientation:'VERTICAL', items:[
        { name:'Actual', color:C(1), shape:'CIRCLE', line:'SOLID' }, { name:'Forecast', color:C(1), shape:'EMPTY_CIRCLE', line:'DOTTED' }, { name:'Target', color:C(1), shape:'LINE', line:'DASHED' },
        { name:'Last year', shape:'LINE' } ] } },
    { label:'D. One colour only: shapes and line types', config:{ mode:'STATIC', label:'Series', orientation:'VERTICAL', items:[
        { name:'Online', color:C(1), shape:'CIRCLE', line:'SOLID' }, { name:'Stores', color:C(1), shape:'EMPTY_SQUARE', line:'SOLID' }, { name:'Phone', color:C(1), shape:'TRIANGLE', line:'DASHED' },
        { name:'Partners', color:C(1), shape:'EMPTY_DIAMOND', line:'DASHED' }, { name:'Events', color:C(1), shape:'CROSS', line:'DOTTED' } ] } },
    { label:'The cross: excluded or estimated values', config:{ mode:'STATIC', label:'Values', items:[ { name:'Measured', color:C(1), shape:'CIRCLE' }, { name:'Estimated', color:C(1), shape:'EMPTY_CIRCLE' }, { name:'Excluded', color:C(1), shape:'CROSS' } ] } },
    { label:'Interactive: TOGGLE with line types (click to hide)', config:{ mode:'TOGGLE', label:'Series', items:[
        { name:'Actual', color:C(1), shape:'CIRCLE', line:'SOLID' }, { name:'Forecast', color:C(1), shape:'EMPTY_CIRCLE', line:'DOTTED' }, { name:'Target', color:C(2), shape:'LINE', line:'DASHED' } ] } }
];

export default
{
    uses:[ 'tooltip' ],
    show:[ 'itemsNumber', 'mode', 'orientation', 'selectionStyle', 'maxLabelLength', 'maxSelected', 'label' ],
    labels:{ itemsNumber:'Items (showcase only)' },
    fields:
    [
        { path:'itemsNumber', kind:'enum', allowed:[ '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12' ], defaultValue:'4', description:'Showcase only: how many items the example has (1 to 12). From the 7th on, the colours repeat with empty shapes.' }
    ],
    // maxSelected as a Select from 1 to 6 (sent as a number by prepare, and never more than the number of items).
    choices:{ maxSelected:[ '1', '2', '3', '4', '5', '6' ] },
    start:{ itemsNumber:'4' },
    // Turns the panel values into the ChartLegend configuration (in place, so the Output shows what the component received).
    prepare:( { config } ) =>
    {
        const count = Math.max(1,Math.min(12,Number(config.itemsNumber ?? 4)));
        delete config.itemsNumber;
        config.items = itemsOf(count);
        if ( config.maxSelected !== undefined && config.maxSelected !== null ) { config.maxSelected = Math.min(Number(config.maxSelected),6,count); }
        return [ config ];
    },
    examples:
    [
        { title:'Modes', items:
        [
            { label:'TOGGLE: Stores hidden', config:{ items:[ { name:'Online', color:`var(${MONO[0]})` }, { name:'Stores', color:`var(${MONO[1]})` } ], selected:[ 0 ] } },
            { label:'HIGHLIGHT, VERTICAL: two of five (as in LineChart)', config:{ mode:'HIGHLIGHT', orientation:'VERTICAL', selected:[ 0, 2 ], items:[ { name:'Bucharest', color:`var(${SIX[0]})`, shape:'CIRCLE' }, { name:'Cluj', shape:'LINE' }, { name:'Iași', color:`var(${SIX[1]})`, shape:'TRIANGLE' }, { name:'Timișoara', shape:'LINE' }, { name:'Brașov', shape:'LINE' } ] } }
        ] },
        { title:'Differentiators: a suggested strategy (not a rule)', wide:true, items:STRATEGY },
        { title:'Selection styles, orientation and long names', items:
        [
            { label:'CHIP: two of five selected', config:{ mode:'HIGHLIGHT', selectionStyle:'CHIP', selected:[ 0, 2 ], items:[ { name:'Bucharest', color:`var(${SIX[0]})`, shape:'CIRCLE' }, { name:'Cluj', color:`var(${SIX[2]})`, shape:'SQUARE' }, { name:'Iași', color:`var(${SIX[1]})`, shape:'TRIANGLE' }, { name:'Timișoara', color:`var(${SIX[3]})`, shape:'DIAMOND' }, { name:'Brașov', color:`var(${SIX[4]})`, shape:'LINE' } ] } },
            { label:'VERTICAL, a long name cut (hover it)', config:{ orientation:'VERTICAL', selected:[ 0, 1 ], items:[ { name:'Online', color:`var(${MONO[0]})` }, { name:'Beijing Super Petrochemical Corporation', color:`var(${MONO[1]})` }, { name:'Phone', color:`var(${MONO[2]})` } ] } },
            { label:'STATIC: a key of colours', config:{ mode:'STATIC', label:'Colours', items:[ { name:'On target', color:'var(--c-success)', shape:'CIRCLE' }, { name:'At risk', color:'var(--c-warning)' }, { name:'Off target', color:'var(--c-danger)', shape:'TRIANGLE' } ] } }
        ] }
    ]
};
