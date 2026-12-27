// lineChartConfig.js
//
// CONFIGURATION CONTRACT.
// Defaults, allowed values, normalization and developer validation. The frame options (title … tooltipMode) are
// passed to AxesFrame, which checks them.
// Messages and labels are defined in lineChartErrors.js.

import { reportLineChartIssue } from './lineChartErrors.js';
import { parseColorTokens } from '../../services/chartColors/chartColorsIndex.js';
import { AXES_FRAME_X_TYPES, AXES_FRAME_X_UNITS, AXES_FRAME_START_AT, AXES_FRAME_STEPS, AXES_FRAME_LABEL_ANGLES, AXES_FRAME_TOOLTIP_MODES } from '../axesFrame/axesFrameIndex.js';

export const LINE_CHART_MAX_SERIES = 20;
export const LINE_CHART_MAX_HIGHLIGHTED = 4;

export const DEFAULT_LINE_CHART_TEXTS = Object.freeze({ aboveTarget:'{percent} above target', belowTarget:'{percent} below target', target:'Target', forecast:'forecast', more:'{count} more series in the table', showTable:'Show table', showChart:'Show chart', legend:'Series to emphasise (up to 4)', period:'Period', table:'{title}: values' });

export const DEFAULT_LINE_CHART_CONFIG =
{
    id:'',
    title:'',
    description:'',
    headingLevel:3,
    categories:[],
    series:[],
    highlighted:[ 0 ],
    colors:null,
    target:null,
    includeZero:false,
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
    texts:DEFAULT_LINE_CHART_TEXTS
};

// The options passed to AxesFrame as they are.
export const LINE_CHART_FRAME_OPTIONS = [ 'title', 'description', 'headingLevel', 'categories', 'xType', 'xUnit', 'xFormat', 'startAt', 'step', 'movable', 'maxVisible', 'includeZero', 'format', 'prefix', 'suffix', 'locale', 'xLabelAngle', 'showXAxis', 'showYAxis', 'showGrid', 'tooltipMode' ];

// Returns the canonical UPPER_CASE value; warns and falls back when a supplied value is not allowed.
export function normalizeLineChartEnum( id, key, value, allowed, fallback )
{
    if ( value === undefined || value === null || value === '' ) { return fallback; }
    const normalized = String(value).trim().toUpperCase().replace(/-/g,'_');
    if ( allowed.includes(normalized) ) { return normalized; }
    reportLineChartIssue('INVALID_OPTION',{ id, key, value, fallback });
    return fallback;
}

const isNumber = value => typeof value === 'number' && Number.isFinite(value);

// Returns whether series is 1 to 20 { name, values } with one finite number or null per category.
export function isLineChartSeries( series, categoryCount )
{
    return Array.isArray(series) && series.length >= 1 && series.length <= LINE_CHART_MAX_SERIES && series.every(item =>
        item && String(item.name ?? '').trim() && Array.isArray(item.values) && item.values.length === categoryCount
        && item.values.every(value => value === null || isNumber(value)));
}

// Returns the position of a category given as a position or as a category value; -1 when it is not found.
function positionOf( categories, value )
{
    if ( Number.isInteger(value) && value >= 0 && value < categories.length ) { return value; }
    return categories.findIndex(category => String(category) === String(value));
}

// Returns the series as { name, values, forecastFrom (a position, or null) }; an unknown forecastFrom is reported and
// ignored.
export function normalizeLineChartSeries( id, series, categories )
{
    return series.map(item =>
    {
        let forecastFrom = null;
        if ( item.forecastFrom !== undefined && item.forecastFrom !== null )
        {
            const position = positionOf(categories,item.forecastFrom);
            if ( position >= 0 ) { forecastFrom = position; }
            else { reportLineChartIssue('INVALID_OPTION',{ id, key:`forecastFrom of "${item.name}"`, value:item.forecastFrom, fallback:'no forecast' }); }
        }
        return { name:String(item.name).trim(), values:[ ...item.values ], forecastFrom };
    });
}

// Returns the target of every category (a number or null): one number for all, one number (or null) per category, or
// ranges [ { from, to, value } ] (categories given as positions or values; from and to included; the first and the
// last category when left out). Warns and returns null for anything else.
export function normalizeLineChartTarget( id, target, categories )
{
    if ( target === undefined || target === null ) { return null; }
    const invalid = () => { reportLineChartIssue('INVALID_TARGET',{ id, fallback:'no target' }); return null; };
    if ( isNumber(target) ) { return categories.map(() => target); }
    if ( !Array.isArray(target) ) { return invalid(); }
    if ( target.every(value => value === null || isNumber(value)) )
    {
        return target.length === categories.length ? [ ...target ] : invalid();
    }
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

// Returns the emphasised positions (unique, within the series, 1 to max, in the given order); warns and falls back.
export function normalizeLineChartHighlighted( id, highlighted, count, fallback, max = LINE_CHART_MAX_HIGHLIGHTED )
{
    const list = Array.isArray(highlighted) ? [ ...new Set(highlighted) ] : [];
    if ( list.length >= 1 && list.length <= max && list.every(index => Number.isInteger(index) && index >= 0 && index < count) ) { return list; }
    reportLineChartIssue('INVALID_HIGHLIGHT',{ id, max, fallback:JSON.stringify(fallback) });
    return fallback;
}

// Returns the consumer's colours of the emphasised series (2 to 4 tokens), or null: the default (INVALID_OPTION).
function normalizeColors( id, colors )
{
    if ( colors === undefined || colors === null ) { return null; }
    const list = parseColorTokens(colors,{ min:2, max:LINE_CHART_MAX_HIGHLIGHTED });
    if ( !list ) { reportLineChartIssue('INVALID_OPTION',{ id, key:'colors', value:JSON.stringify(colors), fallback:'the default colours' }); }
    return list;
}

// Produces the normalized, immutable configuration consumed by LineChart.
export function mergeLineChartConfig( userConfig = {} )
{
    const id = String(userConfig.id ?? '').trim();
    const frame = {};
    LINE_CHART_FRAME_OPTIONS.forEach(key => { if ( userConfig[key] !== undefined ) { frame[key] = userConfig[key]; } });
    // The frame's enumerated options are checked here, so their warnings name the chart.
    [ [ 'xType', AXES_FRAME_X_TYPES, 'STRING' ], [ 'xUnit', AXES_FRAME_X_UNITS, 'MONTH' ], [ 'startAt', AXES_FRAME_START_AT, '' ], [ 'step', AXES_FRAME_STEPS, '' ], [ 'xLabelAngle', AXES_FRAME_LABEL_ANGLES, 'AUTO' ], [ 'tooltipMode', AXES_FRAME_TOOLTIP_MODES, 'TOOLTIP' ] ].forEach(( [ key, allowed, fallback ] ) => { if ( key in frame ) { frame[key] = normalizeLineChartEnum(id,key,frame[key],allowed,fallback); } });
    const categories = Array.isArray(userConfig.categories) ? userConfig.categories : [];
    const valid = isLineChartSeries(userConfig.series,categories.length);
    // colors: as many emphasised series as colours (four by default).
    const colors = normalizeColors(id,userConfig.colors);
    const max = colors?.length ?? LINE_CHART_MAX_HIGHLIGHTED;
    return Object.freeze(
    {
        id,
        title:String(userConfig.title ?? '').trim(),
        frame,
        categories,
        series:valid ? normalizeLineChartSeries(id,userConfig.series,categories) : userConfig.series,
        highlighted:valid && userConfig.highlighted !== undefined && userConfig.highlighted !== null ? normalizeLineChartHighlighted(id,userConfig.highlighted,userConfig.series.length,[ 0 ],max) : [ 0 ],
        colors,
        targets:normalizeLineChartTarget(id,userConfig.target,categories),
        format:userConfig.format ?? {},
        prefix:String(userConfig.prefix ?? ''),
        suffix:String(userConfig.suffix ?? ''),
        locale:String(userConfig.locale ?? '').trim(),
        tableView:userConfig.tableView === true,
        // The legend's look, passed to ChartLegend (which checks it): orientation, selectionStyle, maxLabelLength.
        legend:Object.freeze(Object.fromEntries([ 'orientation', 'selectionStyle', 'maxLabelLength' ].filter(key => userConfig.legend?.[key] !== undefined).map(key => [ key, userConfig.legend[key] ]))),
        texts:Object.freeze({ ...DEFAULT_LINE_CHART_TEXTS, ...( userConfig.texts ?? {} ) })
    });
}

// Returns the developer error label that prevents rendering, otherwise null; the error is reported to the console.
export function validateLineChartConfig( config )
{
    const id = config.id;
    if ( !id ) { return reportLineChartIssue('ID_REQUIRED'); }
    if ( !/^[A-Za-z][A-Za-z0-9_:.-]*$/.test(id) ) { return reportLineChartIssue('UNSAFE_ID',{ id }); }
    if ( document.getElementById(id) ) { return reportLineChartIssue('DUPLICATE_ID',{ id }); }
    if ( !config.title ) { return reportLineChartIssue('TITLE_REQUIRED',{ id }); }
    if ( !isLineChartSeries(config.series,config.categories.length) ) { return reportLineChartIssue('INVALID_SERIES',{ id }); }
    return null;
}
