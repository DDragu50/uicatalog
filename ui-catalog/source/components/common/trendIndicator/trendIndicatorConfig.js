// trendIndicatorConfig.js
//
// CONFIGURATION CONTRACT.
// Defaults, allowed values, normalization and developer validation.
// Messages and labels are defined in trendIndicatorErrors.js.

import { reportTrendIndicatorIssue } from './trendIndicatorErrors.js';
import { checkNumberFormat } from '../../services/numberFormat/numberFormatIndex.js';

// UP: an increase is good; DOWN: a decrease is good (costs, errors, waiting time); NEUTRAL: neither.
export const TREND_INDICATOR_GOOD_WHEN = [ 'UP', 'DOWN', 'NEUTRAL' ];
// The target status is decided by the app; NONE shows no status (the arrow then carries the good / bad colour).
export const TREND_INDICATOR_STATUSES = [ 'NONE', 'ON_TARGET', 'AT_RISK', 'OFF_TARGET', 'EXCEPTIONAL' ];
export const TREND_INDICATOR_SIZES = [ 'SMALL', 'MEDIUM' ];
export const TREND_INDICATOR_VARIANTS = [ 'TEXT', 'PILL' ];

export const DEFAULT_TREND_INDICATOR_TEXTS = Object.freeze(
{
    increased:'increased by {value}',
    decreased:'decreased by {value}',
    unchanged:'unchanged',
    onTarget:'On target',
    atRisk:'At risk',
    offTarget:'Off target',
    exceptional:'Exceptional'
});

export const DEFAULT_TREND_INDICATOR_CONFIG =
{
    id:'',
    value:null,
    label:'',
    format:{ maximumFractionDigits:1 },
    prefix:'',
    suffix:'%',
    locale:'',
    goodWhen:'UP',
    status:'NONE',
    showStatusText:false,
    size:'MEDIUM',
    variant:'TEXT',
    texts:DEFAULT_TREND_INDICATOR_TEXTS
};

// Returns the canonical UPPER_CASE value; warns and falls back when a supplied value is not allowed.
export function normalizeTrendIndicatorEnum( id, key, value, allowed, fallback )
{
    if ( value === undefined || value === null || value === '' ) { return fallback; }
    const normalized = String(value).trim().toUpperCase().replace(/-/g,'_');
    if ( allowed.includes(normalized) ) { return normalized; }
    reportTrendIndicatorIssue('INVALID_OPTION',{ id, key, value, fallback });
    return fallback;
}

// Returns whether a value is a finite number (numeric strings are not accepted: the app passes numbers).
export function isTrendValue( value ) { return typeof value === 'number' && Number.isFinite(value); }

// Returns a working Intl.NumberFormat options object; warns and falls back to the default when the browser refuses it.
function normalizeFormat( id, locale, format )
{
    if ( format === undefined || format === null ) { return DEFAULT_TREND_INDICATOR_CONFIG.format; }
    const checked = checkNumberFormat(format,locale);   // NumberFormat checks the options; the warning stays the component's
    if ( checked ) { return checked; }
    reportTrendIndicatorIssue('INVALID_OPTION',{ id, key:'format', value:JSON.stringify(format), fallback:JSON.stringify(DEFAULT_TREND_INDICATOR_CONFIG.format) });
    return DEFAULT_TREND_INDICATOR_CONFIG.format;
}

// Returns a usable locale: the configured one when the browser knows it, else the page language.
function normalizeLocale( id, locale )
{
    const text = String(locale ?? '').trim();
    if ( !text ) { return ''; }
    try { Intl.getCanonicalLocales(text); return text; }
    catch { reportTrendIndicatorIssue('INVALID_OPTION',{ id, key:'locale', value:text, fallback:'the page language' }); return ''; }
}

// Produces the normalized, immutable configuration consumed by TrendIndicator.
export function mergeTrendIndicatorConfig( userConfig = {} )
{
    const id = String(userConfig.id ?? '').trim();
    const locale = normalizeLocale(id,userConfig.locale);
    const status = normalizeTrendIndicatorEnum(id,'status',userConfig.status,TREND_INDICATOR_STATUSES,DEFAULT_TREND_INDICATOR_CONFIG.status);
    const config =
    {
        id,
        value:userConfig.value,
        label:String(userConfig.label ?? '').trim(),
        format:normalizeFormat(id,locale,userConfig.format),
        prefix:String(userConfig.prefix ?? DEFAULT_TREND_INDICATOR_CONFIG.prefix),
        suffix:String(userConfig.suffix ?? DEFAULT_TREND_INDICATOR_CONFIG.suffix),
        locale,
        goodWhen:normalizeTrendIndicatorEnum(id,'goodWhen',userConfig.goodWhen,TREND_INDICATOR_GOOD_WHEN,DEFAULT_TREND_INDICATOR_CONFIG.goodWhen),
        status,
        showStatusText:Boolean(userConfig.showStatusText ?? DEFAULT_TREND_INDICATOR_CONFIG.showStatusText),
        size:normalizeTrendIndicatorEnum(id,'size',userConfig.size,TREND_INDICATOR_SIZES,DEFAULT_TREND_INDICATOR_CONFIG.size),
        variant:normalizeTrendIndicatorEnum(id,'variant',userConfig.variant,TREND_INDICATOR_VARIANTS,DEFAULT_TREND_INDICATOR_CONFIG.variant),
        texts:Object.freeze({ ...DEFAULT_TREND_INDICATOR_TEXTS, ...( userConfig.texts ?? {} ) })
    };
    if ( config.showStatusText && status === 'NONE' ) { reportTrendIndicatorIssue('OPTION_IGNORED',{ id, key:'showStatusText', condition:'there is no status' }); }
    return Object.freeze(config);
}

// Returns the developer error label that prevents rendering, otherwise null; the error is reported to the console.
export function validateTrendIndicatorConfig( config )
{
    const id = config.id;
    if ( !id ) { return reportTrendIndicatorIssue('ID_REQUIRED'); }
    if ( !/^[A-Za-z][A-Za-z0-9_:.-]*$/.test(id) ) { return reportTrendIndicatorIssue('UNSAFE_ID',{ id }); }
    if ( document.getElementById(id) ) { return reportTrendIndicatorIssue('DUPLICATE_ID',{ id }); }
    if ( !isTrendValue(config.value) ) { return reportTrendIndicatorIssue('INVALID_VALUE',{ id, value:config.value }); }
    return null;
}
