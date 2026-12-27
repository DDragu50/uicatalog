// percentBarChartConfig.js
//
// CONFIGURATION CONTRACT.
// Defaults, allowed values, normalization and developer validation. The frame options (title … tooltipMode) are
// passed to AxesFrame, which checks them.
// Messages and labels are defined in percentBarChartErrors.js.

import { reportPercentBarChartIssue } from './percentBarChartErrors.js';
import { parseColorTokens } from '../../services/chartColors/chartColorsIndex.js';
import { AXES_FRAME_X_TYPES, AXES_FRAME_X_UNITS, AXES_FRAME_START_AT, AXES_FRAME_STEPS, AXES_FRAME_LABEL_ANGLES, AXES_FRAME_TOOLTIP_MODES } from '../axesFrame/axesFrameIndex.js';

// The bar thickness (design tokens --chart-bar-slim, -medium, -large); thicker bars show fewer periods.
export const PERCENT_BAR_CHART_THICKNESSES = [ 'SLIM', 'MEDIUM', 'LARGE' ];

export const DEFAULT_PERCENT_BAR_CHART_TEXTS = Object.freeze({ showTable:'Show table', showChart:'Show chart', legend:'Series', period:'Period', table:'{title}: values and shares', total:'Total' });

export const DEFAULT_PERCENT_BAR_CHART_CONFIG =
{
    id:'',
    title:'',
    description:'',
    headingLevel:3,
    categories:[],
    series:[],
    colors:null,
    thickness:'MEDIUM',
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
    texts:DEFAULT_PERCENT_BAR_CHART_TEXTS
};

// The options passed to AxesFrame as they are (the value axis is always 0–100 %).
export const PERCENT_BAR_CHART_FRAME_OPTIONS = [ 'title', 'description', 'headingLevel', 'categories', 'xType', 'xUnit', 'xFormat', 'startAt', 'step', 'movable', 'maxVisible', 'locale', 'xLabelAngle', 'showXAxis', 'showYAxis', 'showGrid', 'tooltipMode' ];

// Returns the canonical UPPER_CASE value; warns and falls back when a supplied value is not allowed.
export function normalizePercentBarChartEnum( id, key, value, allowed, fallback )
{
    if ( value === undefined || value === null || value === '' ) { return fallback; }
    const normalized = String(value).trim().toUpperCase().replace(/-/g,'_');
    if ( allowed.includes(normalized) ) { return normalized; }
    reportPercentBarChartIssue('INVALID_OPTION',{ id, key, value, fallback });
    return fallback;
}

// Returns whether series is 2 to 5 { name, values } with one number of zero or more (or null) per category.
export function isPercentBarChartSeries( series, categoryCount )
{
    return Array.isArray(series) && series.length >= 2 && series.length <= 5 && series.every(item =>
        item && String(item.name ?? '').trim() && Array.isArray(item.values) && item.values.length === categoryCount
        && item.values.every(value => value === null || ( typeof value === 'number' && Number.isFinite(value) && value >= 0 )));
}

// Returns the series as { name, values }.
export const normalizePercentBarChartSeries = series => series.map(item => ( { name:String(item.name).trim(), values:[ ...item.values ] } ));

// Returns the consumer's colour tokens (2 to 5), or null: the default palette (INVALID_OPTION when not valid).
function normalizeColors( id, colors )
{
    if ( colors === undefined || colors === null ) { return null; }
    const list = parseColorTokens(colors,{ min:2, max:5 });
    if ( !list ) { reportPercentBarChartIssue('INVALID_OPTION',{ id, key:'colors', value:JSON.stringify(colors), fallback:'the default palette' }); }
    return list;
}

// Produces the normalized, immutable configuration consumed by PercentBarChart.
export function mergePercentBarChartConfig( userConfig = {} )
{
    const id = String(userConfig.id ?? '').trim();
    const frame = {};
    PERCENT_BAR_CHART_FRAME_OPTIONS.forEach(key => { if ( userConfig[key] !== undefined ) { frame[key] = userConfig[key]; } });
    // The frame's enumerated options are checked here, so their warnings name the chart.
    [ [ 'xType', AXES_FRAME_X_TYPES, 'STRING' ], [ 'xUnit', AXES_FRAME_X_UNITS, 'MONTH' ], [ 'startAt', AXES_FRAME_START_AT, '' ], [ 'step', AXES_FRAME_STEPS, '' ], [ 'xLabelAngle', AXES_FRAME_LABEL_ANGLES, 'AUTO' ], [ 'tooltipMode', AXES_FRAME_TOOLTIP_MODES, 'TOOLTIP' ] ].forEach(( [ key, allowed, fallback ] ) => { if ( key in frame ) { frame[key] = normalizePercentBarChartEnum(id,key,frame[key],allowed,fallback); } });
    if ( userConfig.target !== undefined && userConfig.target !== null ) { reportPercentBarChartIssue('OPTION_IGNORED',{ id, key:'target', reason:'every bar is 100%, so there is no target line' }); }
    const categories = Array.isArray(userConfig.categories) ? userConfig.categories : [];
    return Object.freeze(
    {
        id,
        title:String(userConfig.title ?? '').trim(),
        frame,
        categories,
        series:isPercentBarChartSeries(userConfig.series,categories.length) ? normalizePercentBarChartSeries(userConfig.series) : userConfig.series,
        // colors: one colour token per series (2 to 5), or null: the default palette of ChartColors.
        colors:normalizeColors(id,userConfig.colors),
        thickness:normalizePercentBarChartEnum(id,'thickness',userConfig.thickness,PERCENT_BAR_CHART_THICKNESSES,DEFAULT_PERCENT_BAR_CHART_CONFIG.thickness),
        format:userConfig.format ?? {},
        prefix:String(userConfig.prefix ?? ''),
        suffix:String(userConfig.suffix ?? ''),
        locale:String(userConfig.locale ?? '').trim(),
        tableView:userConfig.tableView === true,
        // The legend's look, passed to ChartLegend (which checks it): orientation, selectionStyle, maxLabelLength.
        legend:Object.freeze(Object.fromEntries([ 'orientation', 'selectionStyle', 'maxLabelLength' ].filter(key => userConfig.legend?.[key] !== undefined).map(key => [ key, userConfig.legend[key] ]))),
        texts:Object.freeze({ ...DEFAULT_PERCENT_BAR_CHART_TEXTS, ...( userConfig.texts ?? {} ) })
    });
}

// Returns the developer error label that prevents rendering, otherwise null; the error is reported to the console.
export function validatePercentBarChartConfig( config )
{
    const id = config.id;
    if ( !id ) { return reportPercentBarChartIssue('ID_REQUIRED'); }
    if ( !/^[A-Za-z][A-Za-z0-9_:.-]*$/.test(id) ) { return reportPercentBarChartIssue('UNSAFE_ID',{ id }); }
    if ( document.getElementById(id) ) { return reportPercentBarChartIssue('DUPLICATE_ID',{ id }); }
    if ( !config.title ) { return reportPercentBarChartIssue('TITLE_REQUIRED',{ id }); }
    if ( !isPercentBarChartSeries(config.series,config.categories.length) ) { return reportPercentBarChartIssue('INVALID_SERIES',{ id }); }
    return null;
}
