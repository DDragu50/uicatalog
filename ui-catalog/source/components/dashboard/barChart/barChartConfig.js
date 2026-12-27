// barChartConfig.js
//
// CONFIGURATION CONTRACT.
// Defaults, allowed values, normalization and developer validation. The frame options (title … tooltipMode) are
// passed to AxesFrame, which checks them.
// Messages and labels are defined in barChartErrors.js.

import { reportBarChartIssue } from './barChartErrors.js';
import { parseColorTokens, CHART_LEVEL_SOURCES } from '../../services/chartColors/chartColorsIndex.js';
import { AXES_FRAME_X_TYPES, AXES_FRAME_X_UNITS, AXES_FRAME_START_AT, AXES_FRAME_STEPS, AXES_FRAME_LABEL_ANGLES, AXES_FRAME_TOOLTIP_MODES } from '../axesFrame/axesFrameIndex.js';

// The bar thickness (design tokens --chart-bar-slim, -medium, -large); thicker bars show fewer periods.
export const BAR_CHART_THICKNESSES = [ 'SLIM', 'MEDIUM', 'LARGE' ];
// Up to 12 series; at most 4 shown at once (as many as colours in `colors`). With more series than that, the legend
// chooses the ones shown: a new one replaces the one shown longest (never the pinned one).
export const BAR_CHART_MAX_SERIES = 12;
export const BAR_CHART_MAX_SHOWN = 4;
// DEFAULT: bars from zero, a star in the bar's colour at the top of the period for each bar above the target. DEVIATION: one series, each bar from the target (zero without
// one) up or down to its value, in the good colour on the good side and the bad colour on the other.
export const BAR_CHART_VARIANTS = [ 'DEFAULT', 'DEVIATION' ];
// DEVIATION: which side of the target is good.
export const BAR_CHART_GOOD_WHEN = [ 'ABOVE', 'BELOW' ];
// DEVIATION: the good side from a ChartColors source, red the bad side (the sources ChartColors finds safe with red).
export const BAR_CHART_LEVEL_PALETTES = CHART_LEVEL_SOURCES;

export const DEFAULT_BAR_CHART_TEXTS = Object.freeze({ aboveTarget:'{percent} above target', belowTarget:'{percent} below target', target:'Target', showTable:'Show table', showChart:'Show chart', legend:'Series', legendHighlight:'Series to show (up to {count})', period:'Period', table:'{title}: values' });

export const DEFAULT_BAR_CHART_CONFIG =
{
    id:'',
    title:'',
    description:'',
    headingLevel:3,
    categories:[],
    xTitle:'',
    yTitle:'',
    series:[],
    variant:'DEFAULT',
    target:null,
    goodWhen:'ABOVE',
    levelPalette:'',
    thickness:'MEDIUM',
    colors:null,
    highlighted:null,
    pinned:null,
    format:{},
    prefix:'',
    suffix:'',
    locale:'',
    xLabelAngle:'AUTO',
    showXAxis:true,
    showYAxis:true,
    showGrid:true,
    tooltipMode:'TOOLTIP',
    tableView:false,
    legend:{},
    texts:DEFAULT_BAR_CHART_TEXTS
};

// The options passed to AxesFrame as they are.
export const BAR_CHART_FRAME_OPTIONS = [ 'title', 'description', 'headingLevel', 'categories', 'xType', 'xUnit', 'xFormat', 'startAt', 'step', 'movable', 'maxVisible', 'xTitle', 'yTitle', 'format', 'prefix', 'suffix', 'locale', 'xLabelAngle', 'showXAxis', 'showYAxis', 'showGrid', 'tooltipMode' ];

// Returns the canonical UPPER_CASE value; warns and falls back when a supplied value is not allowed.
export function normalizeBarChartEnum( id, key, value, allowed, fallback )
{
    if ( value === undefined || value === null || value === '' ) { return fallback; }
    const normalized = String(value).trim().toUpperCase().replace(/-/g,'_');
    if ( allowed.includes(normalized) ) { return normalized; }
    reportBarChartIssue('INVALID_OPTION',{ id, key, value, fallback });
    return fallback;
}

// Returns whether series is 1 to 12 { name, values } with one finite number or null per category.
export function isBarChartSeries( series, categoryCount )
{
    return Array.isArray(series) && series.length >= 1 && series.length <= BAR_CHART_MAX_SERIES && series.every(item =>
        item && String(item.name ?? '').trim() && Array.isArray(item.values) && item.values.length === categoryCount
        && item.values.every(value => value === null || ( typeof value === 'number' && Number.isFinite(value) )));
}

// Returns the series as { name, values }.
export const normalizeBarChartSeries = series => series.map(item => ( { name:String(item.name).trim(), values:[ ...item.values ] } ));

const isNumber = value => typeof value === 'number' && Number.isFinite(value);
// The position of a category given as a position or as a category value; -1 when unknown.
function positionOf( categories, value )
{
    if ( Number.isInteger(value) && value >= 0 && value < categories.length ) { return value; }
    return categories.findIndex(category => String(category) === String(value));
}

// Returns the target of each category (a number or null), or null without a target. The target is one number, one
// number (or null) per category, or ranges [ { from, to, value } ] (positions or category values, both included; left
// out: the first or the last category; a later range wins), as in LineChart. Anything else: INVALID_TARGET, no target.
export function normalizeBarChartTarget( id, target, categories )
{
    if ( target === undefined || target === null ) { return null; }
    const invalid = () => { reportBarChartIssue('INVALID_TARGET',{ id, fallback:'no target' }); return null; };
    if ( isNumber(target) ) { return categories.map(() => target); }
    if ( !Array.isArray(target) ) { return invalid(); }
    if ( target.every(value => value === null || isNumber(value)) ) { return target.length === categories.length ? [ ...target ] : invalid(); }
    if ( target.every(range => range && typeof range === 'object' && isNumber(range.value)) )
    {
        const values = categories.map(() => null);
        for ( const range of target )
        {
            const from = range.from === undefined ? 0 : positionOf(categories,range.from), to = range.to === undefined ? categories.length - 1 : positionOf(categories,range.to);
            if ( from < 0 || to < 0 || to < from ) { return invalid(); }
            for ( let position = from; position <= to; position += 1 ) { values[position] = range.value; }
        }
        return values;
    }
    return invalid();
}

// Returns 2 to 4 colour token names, or null (the default colours); warns about anything else.
function normalizeColors( id, colors )
{
    if ( colors === undefined || colors === null ) { return null; }
    const list = parseColorTokens(colors,{ min:2, max:BAR_CHART_MAX_SHOWN });   // ChartColors: token names, without var()
    if ( list ) { return Object.freeze(list); }
    reportBarChartIssue('INVALID_OPTION',{ id, key:'colors', value:JSON.stringify(colors), fallback:'the default colours' });
    return null;
}

// Returns the series shown at the start (positions, unique, at most max); warns and falls back otherwise.
export function normalizeBarChartHighlighted( id, highlighted, count, fallback, max )
{
    const list = Array.isArray(highlighted) ? [ ...new Set(highlighted) ] : [];
    if ( list.length >= 1 && list.length <= max && list.every(index => Number.isInteger(index) && index >= 0 && index < count) ) { return Object.freeze(list); }
    reportBarChartIssue('INVALID_OPTION',{ id, key:'highlighted', value:JSON.stringify(highlighted), fallback:`series ${fallback.map(index => index + 1).join(', ')}` });
    return Object.freeze([ ...fallback ]);
}

// Returns the pinned position (an integer within the series); warns and returns null otherwise.
function normalizePinned( id, pinned, count )
{
    if ( pinned === undefined || pinned === null ) { return null; }
    if ( Number.isInteger(pinned) && pinned >= 0 && pinned < count ) { return pinned; }
    reportBarChartIssue('INVALID_OPTION',{ id, key:'pinned', value:pinned, fallback:'none' });
    return null;
}

// Produces the normalized, immutable configuration consumed by BarChart.
export function mergeBarChartConfig( userConfig = {} )
{
    const id = String(userConfig.id ?? '').trim();
    const frame = {};
    BAR_CHART_FRAME_OPTIONS.forEach(key => { if ( userConfig[key] !== undefined ) { frame[key] = userConfig[key]; } });
    // The frame's enumerated options are checked here, so their warnings name the chart.
    [ [ 'xType', AXES_FRAME_X_TYPES, 'STRING' ], [ 'xUnit', AXES_FRAME_X_UNITS, 'MONTH' ], [ 'startAt', AXES_FRAME_START_AT, '' ], [ 'step', AXES_FRAME_STEPS, '' ], [ 'xLabelAngle', AXES_FRAME_LABEL_ANGLES, 'AUTO' ], [ 'tooltipMode', AXES_FRAME_TOOLTIP_MODES, 'TOOLTIP' ] ].forEach(( [ key, allowed, fallback ] ) => { if ( key in frame ) { frame[key] = normalizeBarChartEnum(id,key,frame[key],allowed,fallback); } });
    const categories = Array.isArray(userConfig.categories) ? userConfig.categories : [];
    const variant = normalizeBarChartEnum(id,'variant',userConfig.variant,BAR_CHART_VARIANTS,DEFAULT_BAR_CHART_CONFIG.variant);
    let series = isBarChartSeries(userConfig.series,categories.length) ? normalizeBarChartSeries(userConfig.series) : userConfig.series;
    // DEVIATION draws one series: the first.
    if ( variant === 'DEVIATION' && Array.isArray(series) && series.length > 1 && isBarChartSeries(series,categories.length) )
    {
        reportBarChartIssue('INVALID_OPTION',{ id, key:'series', value:`${series.length} series`, fallback:'the first series (DEVIATION)' });
        series = series.slice(0,1);
    }
    const colors = normalizeColors(id,userConfig.colors), most = colors ? colors.length : BAR_CHART_MAX_SHOWN;
    const valid = Array.isArray(series) && isBarChartSeries(series,categories.length);
    const highlighted = () =>
    {
        const fallback = valid ? series.map(( _, index ) => index).slice(0,most) : [ 0 ];
        return valid && userConfig.highlighted !== undefined && userConfig.highlighted !== null ? normalizeBarChartHighlighted(id,userConfig.highlighted,series.length,fallback,most) : Object.freeze(fallback);
    };
    return Object.freeze(
    {
        id,
        title:String(userConfig.title ?? '').trim(),
        frame,
        categories,
        series,
        variant,
        targets:normalizeBarChartTarget(id,userConfig.target,categories),
        goodWhen:normalizeBarChartEnum(id,'goodWhen',userConfig.goodWhen,BAR_CHART_GOOD_WHEN,DEFAULT_BAR_CHART_CONFIG.goodWhen),
        levelPalette:normalizeBarChartEnum(id,'levelPalette',userConfig.levelPalette,BAR_CHART_LEVEL_PALETTES,''),
        thickness:normalizeBarChartEnum(id,'thickness',userConfig.thickness,BAR_CHART_THICKNESSES,DEFAULT_BAR_CHART_CONFIG.thickness),
        // colors: the colours of the series shown, or null (the default: shades of one colour up to three, two colours
        // for four); highlighted: the series shown at the start (with more series than colours); pinned: always shown.
        colors,
        highlighted:highlighted(),
        pinned:Array.isArray(series) ? normalizePinned(id,userConfig.pinned,series.length) : null,
        format:userConfig.format ?? {},
        prefix:String(userConfig.prefix ?? ''),
        suffix:String(userConfig.suffix ?? ''),
        locale:String(userConfig.locale ?? '').trim(),
        tableView:userConfig.tableView === true,
        // The legend's look, passed to ChartLegend (which checks it): orientation, selectionStyle, maxLabelLength.
        legend:Object.freeze(Object.fromEntries([ 'orientation', 'selectionStyle', 'maxLabelLength' ].filter(key => userConfig.legend?.[key] !== undefined).map(key => [ key, userConfig.legend[key] ]))),
        texts:Object.freeze({ ...DEFAULT_BAR_CHART_TEXTS, ...( userConfig.texts ?? {} ) })
    });
}

// Returns the developer error label that prevents rendering, otherwise null; the error is reported to the console.
export function validateBarChartConfig( config )
{
    const id = config.id;
    if ( !id ) { return reportBarChartIssue('ID_REQUIRED'); }
    if ( !/^[A-Za-z][A-Za-z0-9_:.-]*$/.test(id) ) { return reportBarChartIssue('UNSAFE_ID',{ id }); }
    if ( document.getElementById(id) ) { return reportBarChartIssue('DUPLICATE_ID',{ id }); }
    if ( !config.title ) { return reportBarChartIssue('TITLE_REQUIRED',{ id }); }
    if ( !isBarChartSeries(config.series,config.categories.length) ) { return reportBarChartIssue('INVALID_SERIES',{ id }); }
    return null;
}
