// axesFrame.js
//
// CUSTOMIZATION ADJUSTMENTS (AxesFrame).
// What the README Configuration table cannot say by itself; everything else is generated from the README.
// AxesFrame draws no data, so the live example shows the frame only (charts built on it will draw into it).
// Start values: monthly sales in dollars over 48 months (xType DATE by MONTH: "Mar'26"), 12 shown at a time
// (maxVisible) so the arrows move them, a target. Variants panel:
// what the x values are (xType, xUnit) and how the view behaves (startAt, step, movable, maxVisible), then the texts,
// the value range, the target, the number texts, the label angle, the visibility of the axes and the grid, and how the
// range bar's icon buttons show their names. The x values follow the type and unit chosen (prepare): texts are 40
// companies, numbers 40 distances in km, dates a run of days, weeks, months, quarters or years.

// Enough values for the arrows to work (the start view shows at most 12: maxVisible), ending in December 2026.
const MONTHS = Array.from({ length:48 },( _, index ) => `${2023 + Math.floor(index / 12)}-${String(index % 12 + 1).padStart(2,'0')}`);
const pad = value => String(value).padStart(2,'0');
const DATES =
{
    DAY:Array.from({ length:60 },( _, index ) => { const day = new Date(Date.UTC(2026,0,1 + index)); return `${day.getUTCFullYear()}-${pad(day.getUTCMonth() + 1)}-${pad(day.getUTCDate())}`; }),
    WEEK:Array.from({ length:52 },( _, index ) => `2026-W${pad(index + 1)}`),
    MONTH:MONTHS,
    QUARTER:Array.from({ length:20 },( _, index ) => `${2022 + Math.floor(index / 4)}-Q${index % 4 + 1}`),
    YEAR:Array.from({ length:20 },( _, index ) => 2007 + index)
};
const COMPANIES = Array.from({ length:40 },( _, index ) => `Company ${index + 1}`);
const DISTANCES = Array.from({ length:40 },( _, index ) => ( index + 1 ) * 25);

export default
{
    // tooltipMode TOOLTIP (the default) loads the Tooltip module for the icon buttons: its stylesheet is loaded too.
    uses:[ 'tooltip' ],
    show:[ 'title', 'description', 'xType', 'xUnit', 'startAt', 'step', 'movable', 'maxVisible', 'minValue', 'maxValue', 'includeZero', 'target', 'prefix', 'suffix', 'xLabelAngle', 'showXAxis', 'showYAxis', 'showGrid', 'tooltipMode' ],
    descriptions:
    {
        xType:'What the x values are. STRING: texts as given (here 40 companies). NUMBER: numbers written with xFormat (here 40 distances in km). DATE: dates of one unit, written short in the page language.',
        xUnit:'With DATE: the unit of the dates, and how they are written: "15 Mar\'26", "W11\'26", "Mar\'26", "Q1\'26", "2026". The example data follows the unit you choose.',
        startAt:'Where the view starts and stays when the width changes; "Reset view" (↺) goes back there. Empty: the latest dates, or the first texts and numbers.',
        step:'How far the arrows move: a quarter of the view ("Oct\'25 – Jan\'26") or a whole page ("1–18 of 40"). Empty: QUARTER for dates, PAGE otherwise.',
        movable:'Off: no arrows; the range text stays. The start view is always drawn in the space there is; when the labels do not fit, only every second (third, …) one is written.',
        maxVisible:'The most values shown at once, e.g. 12 for a year of months; fewer when they do not fit. 0: as many as fit.'
    },
    start:{ title:'Sales', description:'Monthly', xType:'DATE', xUnit:'MONTH', startAt:'', step:'', maxVisible:12, categories:MONTHS, minValue:0, maxValue:86000, target:70000, prefix:'$' },
    // The x values (and their number format) follow the type and unit chosen.
    prepare:( { config } ) =>
    {
        const type = config.xType || 'STRING';   // a default value may not be passed
        if ( type === 'STRING' ) { config.categories = COMPANIES; }
        else if ( type === 'NUMBER' ) { config.categories = DISTANCES; config.xFormat = { style:'unit', unit:'kilometer' }; }
        else { config.categories = DATES[config.xUnit || 'MONTH']; }
        return [ config ];
    }
};
