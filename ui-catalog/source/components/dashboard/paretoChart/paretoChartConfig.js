// paretoChartConfig.js
//
// CONFIGURATION CONTRACT.
// Defaults, normalization and developer validation.
// Messages and labels are defined in paretoChartErrors.js.

import { reportParetoChartIssue } from './paretoChartErrors.js';
import { checkNumberFormat } from '../../services/numberFormat/numberFormatIndex.js';

// DEFAULT: the bar after the name, then the values. VALUES_FIRST: the value before the trend and the bar; previous,
// share and running total stay after the bar.
export const PARETO_CHART_VARIANTS = [ 'DEFAULT', 'VALUES_FIRST' ];
// The bar colour: the primary colour or a support colour; the component takes a dark shade of it for the vital few and
// a light shade for the others, from the colour's tokenized steps.
export const PARETO_CHART_BAR_COLORS = [ 'PRIMARY', 'SUPPORT_1', 'SUPPORT_2', 'SUPPORT_3' ];

export const DEFAULT_PARETO_CHART_TEXTS = Object.freeze({ rank:'#', name:'Name', value:'Value', previous:'Previous', trend:'Trend', share:'Share', cumulative:'Running total', other:'Other ({count})', threshold:'{threshold}% of the total reached', vital:'within the first {threshold}%', up:'up from {previous}', down:'down from {previous}', same:'unchanged from {previous}', noPrevious:'no previous value' });

export const DEFAULT_PARETO_CHART_CONFIG =
{
    id:'',
    title:'',
    description:'',
    headingLevel:3,
    items:[],
    variant:'DEFAULT',
    barColor:'SUPPORT_1',
    trendTolerance:0,
    threshold:80,
    maxItems:null,
    showPrevious:true,
    showShare:true,
    showCumulative:true,
    format:{},
    prefix:'',
    suffix:'',
    locale:'',
    texts:DEFAULT_PARETO_CHART_TEXTS
};

const isAmount = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;

// Returns whether items are at least one { name, value, previous? } with values (and previous values: a number or
// null) of zero or more and a total above zero.
export const isParetoChartItems = items => Array.isArray(items) && items.length >= 1
    && items.every(item => item && String(item.name ?? '').trim() && isAmount(item.value) && ( item.previous === undefined || item.previous === null || isAmount(item.previous) ))
    && items.reduce(( sum, item ) => sum + item.value,0) > 0;

// Returns the items as { name, value, previous (a number, or null) }.
export const normalizeParetoChartItems = items => items.map(item => ( { name:String(item.name).trim(), value:item.value, previous:isAmount(item.previous) ? item.previous : null } ));

// Returns the canonical UPPER_CASE value; warns and falls back when a supplied value is not allowed.
function normalizeEnum( id, key, value, allowed, fallback )
{
    if ( value === undefined || value === null || value === '' ) { return fallback; }
    const normalized = String(value).trim().toUpperCase().replace(/-/g,'_');
    if ( allowed.includes(normalized) ) { return normalized; }
    reportParetoChartIssue('INVALID_OPTION',{ id, key, value, fallback });
    return fallback;
}

// Returns a number within limits, or the fallback with a warning; null allowed when nullable.
function normalizeNumber( id, key, value, min, max, fallback, integer = false )
{
    if ( value === undefined || ( value === null && fallback === null ) ) { return fallback; }
    if ( typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max && ( !integer || Number.isInteger(value) ) ) { return value; }
    reportParetoChartIssue('INVALID_OPTION',{ id, key, value, fallback:fallback ?? 'all' });
    return fallback;
}

// Produces the normalized, immutable configuration consumed by ParetoChart.
export function mergeParetoChartConfig( userConfig = {} )
{
    const id = String(userConfig.id ?? '').trim();
    let locale = String(userConfig.locale ?? '').trim();
    if ( locale ) { try { Intl.getCanonicalLocales(locale); } catch { reportParetoChartIssue('INVALID_OPTION',{ id, key:'locale', value:locale, fallback:'the page language' }); locale = ''; } }
    let format = checkNumberFormat(userConfig.format ?? {},locale);   // NumberFormat checks the options
    if ( !format ) { reportParetoChartIssue('INVALID_OPTION',{ id, key:'format', value:JSON.stringify(userConfig.format), fallback:'{}' }); format = {}; }
    const level = Number(userConfig.headingLevel ?? 3);
    if ( !( Number.isInteger(level) && level >= 2 && level <= 6 ) ) { reportParetoChartIssue('INVALID_OPTION',{ id, key:'headingLevel', value:userConfig.headingLevel, fallback:3 }); }
    return Object.freeze(
    {
        id,
        title:String(userConfig.title ?? '').trim(),
        description:String(userConfig.description ?? '').trim(),
        headingLevel:Number.isInteger(level) && level >= 2 && level <= 6 ? level : 3,
        items:isParetoChartItems(userConfig.items) ? normalizeParetoChartItems(userConfig.items) : userConfig.items,
        variant:normalizeEnum(id,'variant',userConfig.variant,PARETO_CHART_VARIANTS,DEFAULT_PARETO_CHART_CONFIG.variant),
        barColor:normalizeEnum(id,'barColor',userConfig.barColor,PARETO_CHART_BAR_COLORS,DEFAULT_PARETO_CHART_CONFIG.barColor),
        trendTolerance:normalizeNumber(id,'trendTolerance',userConfig.trendTolerance,0,100,DEFAULT_PARETO_CHART_CONFIG.trendTolerance),
        threshold:normalizeNumber(id,'threshold',userConfig.threshold,0,100,DEFAULT_PARETO_CHART_CONFIG.threshold),
        maxItems:normalizeNumber(id,'maxItems',userConfig.maxItems,2,1000,null,true),
        showPrevious:Boolean(userConfig.showPrevious ?? true),
        showShare:Boolean(userConfig.showShare ?? true),
        showCumulative:Boolean(userConfig.showCumulative ?? true),
        format,
        prefix:String(userConfig.prefix ?? ''),
        suffix:String(userConfig.suffix ?? ''),
        locale,
        texts:Object.freeze({ ...DEFAULT_PARETO_CHART_TEXTS, ...( userConfig.texts ?? {} ) })
    });
}

// Returns the developer error label that prevents rendering, otherwise null; the error is reported to the console.
export function validateParetoChartConfig( config )
{
    const id = config.id;
    if ( !id ) { return reportParetoChartIssue('ID_REQUIRED'); }
    if ( !/^[A-Za-z][A-Za-z0-9_:.-]*$/.test(id) ) { return reportParetoChartIssue('UNSAFE_ID',{ id }); }
    if ( document.getElementById(id) ) { return reportParetoChartIssue('DUPLICATE_ID',{ id }); }
    if ( !config.title ) { return reportParetoChartIssue('TITLE_REQUIRED',{ id }); }
    if ( !isParetoChartItems(config.items) ) { return reportParetoChartIssue('INVALID_ITEMS',{ id }); }
    return null;
}
