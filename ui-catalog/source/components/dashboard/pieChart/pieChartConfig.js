// pieChartConfig.js
//
// CONFIGURATION CONTRACT.
// Defaults, allowed values, normalization and developer validation.
// Messages and labels are defined in pieChartErrors.js.

import { reportPieChartIssue } from './pieChartErrors.js';
import { parseColorTokens } from '../../services/chartColors/chartColorsIndex.js';
import { checkNumberFormat } from '../../services/numberFormat/numberFormatIndex.js';

// PIE: full slices; DONUT: a ring with the total in its centre.
export const PIE_CHART_VIEWS = [ 'PIE', 'DONUT' ];
// At most six slices: with more items, the five largest and "Other" (the rest added together).
export const PIE_CHART_MAX_SLICES = 6;
// Where the legend goes: beside the chart (LEFT_, RIGHT_: one item per line) at its top, middle or bottom, or above or
// under it (TOP_, BOTTOM_: rows) at its left, middle or right.
// The colours a consumer may set: 2 to 6 colour tokens (the default palette is chosen by the number of slices).
export const PIE_CHART_MAX_COLORS = 6;
// The height (the diameter) of the pie or donut: default (--chart-pie-size) or a size token.
export const PIE_CHART_HEIGHTS = [ 'default', 'size-md-1', 'size-md-2', 'size-md-3', 'size-md-4', 'size-lg-1' ];
export const PIE_CHART_LEGEND_POSITIONS = [ 'LEFT_TOP', 'LEFT_MIDDLE', 'LEFT_BOTTOM', 'RIGHT_TOP', 'RIGHT_MIDDLE', 'RIGHT_BOTTOM', 'TOP_LEFT', 'TOP_MIDDLE', 'TOP_RIGHT', 'BOTTOM_LEFT', 'BOTTOM_MIDDLE', 'BOTTOM_RIGHT' ];

export const DEFAULT_PIE_CHART_TEXTS = Object.freeze({ other:'Other', total:'Total', share:'Share', name:'Name', value:'Value', more:'{count} more in the table', showTable:'Show table', showChart:'Show chart', legend:'Slices', table:'{title}: values and shares', explore:'{title}: shares. Use the arrow keys to read each slice.' });

export const DEFAULT_PIE_CHART_CONFIG =
{
    id:'',
    title:'',
    description:'',
    headingLevel:3,
    items:[],
    view:'DONUT',
    showTotal:true,
    format:{},
    prefix:'',
    suffix:'',
    locale:'',
    tableView:false,
    legend:{ position:'RIGHT_TOP' },
    height:'default',
    colors:null,
    texts:DEFAULT_PIE_CHART_TEXTS
};

// Returns the canonical UPPER_CASE value; warns and falls back when a supplied value is not allowed.
export function normalizePieChartEnum( id, key, value, allowed, fallback )
{
    if ( value === undefined || value === null || value === '' ) { return fallback; }
    const normalized = String(value).trim().toUpperCase().replace(/-/g,'_');
    if ( allowed.includes(normalized) ) { return normalized; }
    reportPieChartIssue('INVALID_OPTION',{ id, key, value, fallback });
    return fallback;
}

// Returns whether items are at least two { name, value } with values of zero or more and a total above zero.
export const isPieChartItems = items => Array.isArray(items) && items.length >= 2
    && items.every(item => item && String(item.name ?? '').trim() && typeof item.value === 'number' && Number.isFinite(item.value) && item.value >= 0)
    && items.reduce(( sum, item ) => sum + item.value,0) > 0;

// Returns the items as { name, value }.
export const normalizePieChartItems = items => items.map(item => ( { name:String(item.name).trim(), value:item.value } ));

// Returns a heading level between 2 and 6; warns and falls back otherwise.
function normalizeHeadingLevel( id, value )
{
    if ( value === undefined || value === null || value === '' ) { return DEFAULT_PIE_CHART_CONFIG.headingLevel; }
    const number = Number(value);
    if ( Number.isInteger(number) && number >= 2 && number <= 6 ) { return number; }
    reportPieChartIssue('INVALID_OPTION',{ id, key:'headingLevel', value, fallback:DEFAULT_PIE_CHART_CONFIG.headingLevel });
    return DEFAULT_PIE_CHART_CONFIG.headingLevel;
}

// Returns working Intl.NumberFormat options; warns and falls back to {} when the browser refuses them.
function normalizeFormat( id, locale, format )
{
    if ( format === undefined || format === null ) { return {}; }
    const checked = checkNumberFormat(format,locale);   // NumberFormat checks the options; the warning stays the component's
    if ( checked ) { return checked; }
    reportPieChartIssue('INVALID_OPTION',{ id, key:'format', value:JSON.stringify(format), fallback:'{}' }); return {};
}

// Returns the colours: null (the default palette) or 2 to 6 custom property names ('--c-chart-1' or 'var(--c-chart-1)');
// warns and returns null otherwise.
function normalizeColors( id, colors )
{
    if ( colors === undefined || colors === null ) { return null; }
    const list = parseColorTokens(colors,{ min:2, max:PIE_CHART_MAX_COLORS });   // ChartColors: token names, without var()
    if ( list ) { return list; }
    reportPieChartIssue('INVALID_OPTION',{ id, key:'colors', value:JSON.stringify(colors), fallback:'the default colours' });
    return null;
}

// Returns the height (a value of PIE_CHART_HEIGHTS; '--size-md-2' is read as 'size-md-2'); warns and returns default otherwise.
function normalizeHeight( id, height )
{
    if ( height === undefined || height === null ) { return 'default'; }
    const value = String(height).trim().toLowerCase().replace(/^--/,'');
    if ( PIE_CHART_HEIGHTS.includes(value) ) { return value; }
    reportPieChartIssue('INVALID_OPTION',{ id, key:'height', value:height, fallback:'default' });
    return 'default';
}

// Returns the legend position (upper case, one of PIE_CHART_LEGEND_POSITIONS); warns and returns RIGHT_TOP otherwise.
function normalizeLegendPosition( id, position )
{
    if ( position === undefined || position === null ) { return DEFAULT_PIE_CHART_CONFIG.legend.position; }
    const value = String(position).trim().toUpperCase().replace(/-/g,'_');
    if ( PIE_CHART_LEGEND_POSITIONS.includes(value) ) { return value; }
    reportPieChartIssue('INVALID_OPTION',{ id, key:'legend.position', value:position, fallback:DEFAULT_PIE_CHART_CONFIG.legend.position });
    return DEFAULT_PIE_CHART_CONFIG.legend.position;
}

// Returns the side and the alignment of a legend position: { side:'left'|'right'|'top'|'bottom', align:'top'|…, beside }.
export const pieChartLegendPlace = position => { const [ side, align ] = position.toLowerCase().split('_'); return { side, align, beside:side === 'left' || side === 'right' }; };

// Produces the normalized, immutable configuration consumed by PieChart.
export function mergePieChartConfig( userConfig = {} )
{
    const id = String(userConfig.id ?? '').trim();
    let locale = String(userConfig.locale ?? '').trim();
    if ( locale ) { try { Intl.getCanonicalLocales(locale); } catch { reportPieChartIssue('INVALID_OPTION',{ id, key:'locale', value:locale, fallback:'the page language' }); locale = ''; } }
    return Object.freeze(
    {
        id,
        title:String(userConfig.title ?? '').trim(),
        description:String(userConfig.description ?? '').trim(),
        headingLevel:normalizeHeadingLevel(id,userConfig.headingLevel),
        items:isPieChartItems(userConfig.items) ? normalizePieChartItems(userConfig.items) : userConfig.items,
        view:normalizePieChartEnum(id,'view',userConfig.view,PIE_CHART_VIEWS,DEFAULT_PIE_CHART_CONFIG.view),
        showTotal:Boolean(userConfig.showTotal ?? DEFAULT_PIE_CHART_CONFIG.showTotal),
        format:normalizeFormat(id,locale,userConfig.format),
        prefix:String(userConfig.prefix ?? ''),
        suffix:String(userConfig.suffix ?? ''),
        locale,
        tableView:userConfig.tableView === true,
        // The legend: its position (checked here), and its look, passed to ChartLegend (which checks it).
        height:normalizeHeight(id,userConfig.height),
        colors:normalizeColors(id,userConfig.colors),
        legend:Object.freeze({ position:normalizeLegendPosition(id,userConfig.legend?.position), ...Object.fromEntries([ 'selectionStyle', 'maxLabelLength' ].filter(key => userConfig.legend?.[key] !== undefined).map(key => [ key, userConfig.legend[key] ])) }),
        texts:Object.freeze({ ...DEFAULT_PIE_CHART_TEXTS, ...( userConfig.texts ?? {} ) })
    });
}

// Returns the developer error label that prevents rendering, otherwise null; the error is reported to the console.
export function validatePieChartConfig( config )
{
    const id = config.id;
    if ( !id ) { return reportPieChartIssue('ID_REQUIRED'); }
    if ( !/^[A-Za-z][A-Za-z0-9_:.-]*$/.test(id) ) { return reportPieChartIssue('UNSAFE_ID',{ id }); }
    if ( document.getElementById(id) ) { return reportPieChartIssue('DUPLICATE_ID',{ id }); }
    if ( !config.title ) { return reportPieChartIssue('TITLE_REQUIRED',{ id }); }
    if ( !isPieChartItems(config.items) ) { return reportPieChartIssue('INVALID_ITEMS',{ id }); }
    return null;
}
