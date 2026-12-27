// radarChartConfig.js
//
// CONFIGURATION CONTRACT.
// Defaults, allowed values, normalization and developer validation.
// Messages and labels are defined in radarChartErrors.js.

import { reportRadarChartIssue } from './radarChartErrors.js';
import { parseColorTokens, CHART_COLORS } from '../../services/chartColors/chartColorsIndex.js';
import { checkNumberFormat } from '../../services/numberFormat/numberFormatIndex.js';

export const RADAR_CHART_MIN_BRANCHES = 3;
export const RADAR_CHART_MAX_BRANCHES = 9;
export const RADAR_CHART_MAX_SERIES = 10;
// Up to six data sets have their own colour and shape (as many as colours in `colors`; all of them when there are no
// more sets); with more, the reader picks that many (a new one replaces the oldest) and the others are grey.
export const RADAR_CHART_MAX_HIGHLIGHTED = 6;
// The default colours: the six chart colours of PieChart (they change with the theme).
export const DEFAULT_RADAR_CHART_COLORS = CHART_COLORS;   // ChartColors: blue and gold alternating, six tokens
// The height of the drawing (with its branch names): default (as wide as --chart-radar-size allows) or a size token.
export const RADAR_CHART_HEIGHTS = [ 'default', 'size-md-1', 'size-md-2', 'size-md-3', 'size-md-4', 'size-lg-1' ];
// Where the legend goes: beside the chart (LEFT_, RIGHT_: one item per line) at its top, middle or bottom, or above or
// under it (TOP_, BOTTOM_: rows) at its left, middle or right.
export const RADAR_CHART_LEGEND_POSITIONS = [ 'LEFT_TOP', 'LEFT_MIDDLE', 'LEFT_BOTTOM', 'RIGHT_TOP', 'RIGHT_MIDDLE', 'RIGHT_BOTTOM', 'TOP_LEFT', 'TOP_MIDDLE', 'TOP_RIGHT', 'BOTTOM_LEFT', 'BOTTOM_MIDDLE', 'BOTTOM_RIGHT' ];

export const DEFAULT_RADAR_CHART_TEXTS = Object.freeze({ legend:'Data sets', median:'Median', legendHighlight:'Data sets to emphasise (up to {count})', branch:'Branch', more:'{count} more in the table', showTable:'Show table', showChart:'Show chart', table:'{title}: values', explore:'{title}: values by branch. Use the arrow keys to move from branch to branch.' });

export const DEFAULT_RADAR_CHART_CONFIG =
{
    id:'',
    title:'',
    description:'',
    headingLevel:3,
    branches:[],
    series:[],
    highlighted:null,
    colors:DEFAULT_RADAR_CHART_COLORS,
    pinned:null,
    markers:true,
    showMedian:false,
    height:'default',
    minValue:0,
    maxValue:null,
    format:{},
    prefix:'',
    suffix:'',
    locale:'',
    tableView:false,
    legend:{ position:'RIGHT_TOP' },
    texts:DEFAULT_RADAR_CHART_TEXTS
};

// Returns whether branches are 3 to 9 names.
export const isRadarChartBranches = branches => Array.isArray(branches) && branches.length >= RADAR_CHART_MIN_BRANCHES && branches.length <= RADAR_CHART_MAX_BRANCHES && branches.every(name => String(name ?? '').trim());

// Returns whether series are 1 to 10 { name, values } with one finite number or null per branch.
export const isRadarChartSeries = ( series, count ) => Array.isArray(series) && series.length >= 1 && series.length <= RADAR_CHART_MAX_SERIES && series.every(item =>
    item && String(item.name ?? '').trim() && Array.isArray(item.values) && item.values.length === count && item.values.every(value => value === null || ( typeof value === 'number' && Number.isFinite(value) )));

// Returns the series as { name, values }.
export const normalizeRadarChartSeries = series => series.map(item => ( { name:String(item.name).trim(), values:[ ...item.values ] } ));

// Returns the emphasised positions (unique, 1 to 3, within the series); warns and falls back.
export function normalizeRadarChartHighlighted( id, highlighted, count, fallback, max = RADAR_CHART_MAX_HIGHLIGHTED )
{
    const list = Array.isArray(highlighted) ? [ ...new Set(highlighted) ] : [];
    if ( list.length >= 1 && list.length <= max && list.every(index => Number.isInteger(index) && index >= 0 && index < count) ) { return list; }
    reportRadarChartIssue('INVALID_HIGHLIGHT',{ id, fallback:JSON.stringify(fallback) });
    return fallback;
}

// Returns the pinned position (an integer within the series); warns and returns null otherwise.
function normalizePinned( id, pinned, count )
{
    if ( Number.isInteger(pinned) && pinned >= 0 && pinned < count ) { return pinned; }
    reportRadarChartIssue('INVALID_OPTION',{ id, key:'pinned', value:pinned, fallback:'none' });
    return null;
}

// Returns the colours: 2 to 6 custom property names ('--c-chart-1' or 'var(--c-chart-1)'); warns and returns the default otherwise.
function normalizeColors( id, colors )
{
    if ( colors === undefined || colors === null ) { return DEFAULT_RADAR_CHART_COLORS; }
    const list = parseColorTokens(colors,{ min:2, max:RADAR_CHART_MAX_HIGHLIGHTED });   // ChartColors: token names, without var()
    if ( list ) { return list; }
    reportRadarChartIssue('INVALID_OPTION',{ id, key:'colors', value:JSON.stringify(colors), fallback:'the six chart colours' });
    return DEFAULT_RADAR_CHART_COLORS;
}

// Returns the height (a value of RADAR_CHART_HEIGHTS; '--size-md-2' is read as 'size-md-2'); warns and returns default otherwise.
function normalizeHeight( id, height )
{
    if ( height === undefined || height === null ) { return 'default'; }
    const value = String(height).trim().toLowerCase().replace(/^--/,'');
    if ( RADAR_CHART_HEIGHTS.includes(value) ) { return value; }
    reportRadarChartIssue('INVALID_OPTION',{ id, key:'height', value:height, fallback:'default' });
    return 'default';
}

// Returns the legend position (upper case, one of RADAR_CHART_LEGEND_POSITIONS); warns and returns RIGHT_TOP otherwise.
function normalizeLegendPosition( id, position )
{
    if ( position === undefined || position === null ) { return DEFAULT_RADAR_CHART_CONFIG.legend.position; }
    const value = String(position).trim().toUpperCase().replace(/-/g,'_');
    if ( RADAR_CHART_LEGEND_POSITIONS.includes(value) ) { return value; }
    reportRadarChartIssue('INVALID_OPTION',{ id, key:'legend.position', value:position, fallback:DEFAULT_RADAR_CHART_CONFIG.legend.position });
    return DEFAULT_RADAR_CHART_CONFIG.legend.position;
}

// Returns the side and the alignment of a legend position: { side:'left'|'right'|'top'|'bottom', align:'top'|… }.
export const radarChartLegendPlace = position => { const [ side, align ] = position.toLowerCase().split('_'); return { side, align, beside:side === 'left' || side === 'right' }; };

// Produces the normalized, immutable configuration consumed by RadarChart.
export function mergeRadarChartConfig( userConfig = {} )
{
    const id = String(userConfig.id ?? '').trim();
    let locale = String(userConfig.locale ?? '').trim();
    if ( locale ) { try { Intl.getCanonicalLocales(locale); } catch { reportRadarChartIssue('INVALID_OPTION',{ id, key:'locale', value:locale, fallback:'the page language' }); locale = ''; } }
    let format = checkNumberFormat(userConfig.format ?? {},locale);   // NumberFormat checks the options
    if ( !format ) { reportRadarChartIssue('INVALID_OPTION',{ id, key:'format', value:JSON.stringify(userConfig.format), fallback:'{}' }); format = {}; }
    const level = Number(userConfig.headingLevel ?? 3);
    const validLevel = Number.isInteger(level) && level >= 2 && level <= 6;
    if ( !validLevel ) { reportRadarChartIssue('INVALID_OPTION',{ id, key:'headingLevel', value:userConfig.headingLevel, fallback:3 }); }
    const branches = isRadarChartBranches(userConfig.branches) ? userConfig.branches.map(name => String(name).trim()) : userConfig.branches;
    const valid = isRadarChartBranches(branches) && isRadarChartSeries(userConfig.series,branches.length);
    const series = valid ? normalizeRadarChartSeries(userConfig.series) : userConfig.series;
    const colors = normalizeColors(id,userConfig.colors);
    const defaultHighlight = valid ? series.map(( _, index ) => index).slice(0,colors.length) : [ 0 ];
    const number = ( key, value, fallback ) =>
    {
        if ( value === undefined || value === null ) { return fallback; }
        if ( typeof value === 'number' && Number.isFinite(value) ) { return value; }
        reportRadarChartIssue('INVALID_OPTION',{ id, key, value, fallback:fallback ?? 'from the data' });
        return fallback;
    };
    return Object.freeze(
    {
        id,
        title:String(userConfig.title ?? '').trim(),
        description:String(userConfig.description ?? '').trim(),
        headingLevel:validLevel ? level : 3,
        branches,
        series,
        highlighted:valid && userConfig.highlighted !== undefined && userConfig.highlighted !== null ? normalizeRadarChartHighlighted(id,userConfig.highlighted,series.length,defaultHighlight,colors.length) : defaultHighlight,
        minValue:number('minValue',userConfig.minValue,0),
        maxValue:number('maxValue',userConfig.maxValue,null),
        format,
        prefix:String(userConfig.prefix ?? ''),
        suffix:String(userConfig.suffix ?? ''),
        locale,
        tableView:userConfig.tableView === true,
        // pinned: a set always shown (the first colour and shape), or null.
        colors,
        pinned:valid && userConfig.pinned !== undefined && userConfig.pinned !== null ? normalizePinned(id,userConfig.pinned,series.length) : null,
        markers:userConfig.markers !== false,
        showMedian:userConfig.showMedian === true,
        height:normalizeHeight(id,userConfig.height),
        // The legend: its position (checked here), and its look, passed to ChartLegend (which checks it).
        legend:Object.freeze({ position:normalizeLegendPosition(id,userConfig.legend?.position), ...Object.fromEntries([ 'selectionStyle', 'maxLabelLength' ].filter(key => userConfig.legend?.[key] !== undefined).map(key => [ key, userConfig.legend[key] ])) }),
        texts:Object.freeze({ ...DEFAULT_RADAR_CHART_TEXTS, ...( userConfig.texts ?? {} ) })
    });
}

// Returns the developer error label that prevents rendering, otherwise null; the error is reported to the console.
export function validateRadarChartConfig( config )
{
    const id = config.id;
    if ( !id ) { return reportRadarChartIssue('ID_REQUIRED'); }
    if ( !/^[A-Za-z][A-Za-z0-9_:.-]*$/.test(id) ) { return reportRadarChartIssue('UNSAFE_ID',{ id }); }
    if ( document.getElementById(id) ) { return reportRadarChartIssue('DUPLICATE_ID',{ id }); }
    if ( !config.title ) { return reportRadarChartIssue('TITLE_REQUIRED',{ id }); }
    if ( !isRadarChartBranches(config.branches) ) { return reportRadarChartIssue('INVALID_BRANCHES',{ id }); }
    if ( !isRadarChartSeries(config.series,config.branches.length) ) { return reportRadarChartIssue('INVALID_SERIES',{ id }); }
    return null;
}
