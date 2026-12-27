// KPIcardConfig.js
//
// CONFIGURATION CONTRACT.
// Defaults, allowed values, normalization and developer validation.
// Messages and labels are defined in KPIcardErrors.js.

import { reportKPIcardIssue } from './KPIcardErrors.js';
import { checkNumberFormat } from '../../services/numberFormat/numberFormatIndex.js';

// DEFAULT: label above a large value; COMPACT: less space and a smaller value, for rows of many cards.
export const KPICARD_VARIANTS = [ 'DEFAULT', 'COMPACT' ];
// The target status of the figure, decided by the app; shown once, by the TrendIndicator (else by the Meter).
export const KPICARD_STATUSES = [ 'NONE', 'ON_TARGET', 'AT_RISK', 'OFF_TARGET', 'EXCEPTIONAL' ];
// The parts that setPartVisible() can show or hide.
export const KPICARD_PARTS = [ 'TREND', 'SPARKLINE', 'METER' ];

export const DEFAULT_KPICARD_TEXTS = Object.freeze({ loading:'Loading', goal:'Goal' });

export const DEFAULT_KPICARD_CONFIG =
{
    id:'',
    label:'',
    description:'',
    value:null,
    prefix:'',
    suffix:'',
    format:{},
    locale:'',
    status:'NONE',
    trend:null,
    comparison:'',
    sparkline:null,
    meter:null,
    showTrend:true,
    showSparkline:true,
    showMeter:true,
    href:'',
    headingLevel:3,
    variant:'DEFAULT',
    loading:false,
    texts:DEFAULT_KPICARD_TEXTS
};

// Keys of the parts that the card sets itself (they are ignored, with a warning, when the consumer passes them).
const SET_BY_CARD = { trend:[ 'id', 'label', 'locale', 'size', 'status' ], sparkline:[ 'id', 'label', 'locale' ], meter:[ 'id', 'value', 'locale', 'status', 'showStatus' ] };

// Returns the canonical UPPER_CASE value; warns and falls back when a supplied value is not allowed.
export function normalizeKPIcardEnum( id, key, value, allowed, fallback )
{
    if ( value === undefined || value === null || value === '' ) { return fallback; }
    const normalized = String(value).trim().toUpperCase().replace(/-/g,'_');
    if ( allowed.includes(normalized) ) { return normalized; }
    reportKPIcardIssue('INVALID_OPTION',{ id, key, value, fallback });
    return fallback;
}

// Returns a usable locale: the configured one when the browser knows it, else '' (the page language).
function normalizeLocale( id, locale )
{
    const text = String(locale ?? '').trim();
    if ( !text ) { return ''; }
    try { Intl.getCanonicalLocales(text); return text; }
    catch { reportKPIcardIssue('INVALID_OPTION',{ id, key:'locale', value:text, fallback:'the page language' }); return ''; }
}

// Returns working Intl.NumberFormat options; warns and falls back to {} when the browser refuses them.
function normalizeFormat( id, locale, format )
{
    if ( format === undefined || format === null ) { return {}; }
    const checked = checkNumberFormat(format,locale);   // NumberFormat checks the options; the warning stays the component's
    if ( checked ) { return checked; }
    reportKPIcardIssue('INVALID_OPTION',{ id, key:'format', value:JSON.stringify(format), fallback:'{}' }); return {};
}

// Returns a part configuration without the keys set by the card (warning for each), or null.
export function normalizeKPIcardPart( id, part, value )
{
    if ( value === undefined || value === null || value === false ) { return null; }
    if ( typeof value !== 'object' || Array.isArray(value) ) { reportKPIcardIssue('INVALID_OPTION',{ id, key:part, value:String(value), fallback:'none' }); return null; }
    const clean = { ...value };
    SET_BY_CARD[part].filter(key => key in clean).forEach(key => { reportKPIcardIssue('OPTION_IGNORED',{ id, key:`${part}.${key}`, condition:'the part is inside a KPIcard (the card sets it)' }); delete clean[key]; });
    return clean;
}

// Returns whether a value is a finite number.
export function isKPIcardValue( value ) { return typeof value === 'number' && Number.isFinite(value); }

// Returns a heading level between 2 and 6; warns and falls back otherwise.
function normalizeHeadingLevel( id, value )
{
    if ( value === undefined || value === null || value === '' ) { return DEFAULT_KPICARD_CONFIG.headingLevel; }
    const number = Number(value);
    if ( Number.isInteger(number) && number >= 2 && number <= 6 ) { return number; }
    reportKPIcardIssue('INVALID_OPTION',{ id, key:'headingLevel', value, fallback:DEFAULT_KPICARD_CONFIG.headingLevel });
    return DEFAULT_KPICARD_CONFIG.headingLevel;
}

// Produces the normalized, immutable configuration consumed by KPIcard.
export function mergeKPIcardConfig( userConfig = {} )
{
    const id = String(userConfig.id ?? '').trim();
    const locale = normalizeLocale(id,userConfig.locale);
    const config =
    {
        id,
        label:String(userConfig.label ?? '').trim(),
        description:String(userConfig.description ?? '').trim(),
        value:userConfig.value ?? null,
        prefix:String(userConfig.prefix ?? ''),
        suffix:String(userConfig.suffix ?? ''),
        format:normalizeFormat(id,locale,userConfig.format),
        locale,
        status:normalizeKPIcardEnum(id,'status',userConfig.status,KPICARD_STATUSES,DEFAULT_KPICARD_CONFIG.status),
        trend:normalizeKPIcardPart(id,'trend',userConfig.trend),
        comparison:String(userConfig.comparison ?? '').trim(),
        sparkline:normalizeKPIcardPart(id,'sparkline',userConfig.sparkline),
        meter:normalizeKPIcardPart(id,'meter',userConfig.meter),
        showTrend:Boolean(userConfig.showTrend ?? DEFAULT_KPICARD_CONFIG.showTrend),
        showSparkline:Boolean(userConfig.showSparkline ?? DEFAULT_KPICARD_CONFIG.showSparkline),
        showMeter:Boolean(userConfig.showMeter ?? DEFAULT_KPICARD_CONFIG.showMeter),
        href:String(userConfig.href ?? '').trim(),
        headingLevel:normalizeHeadingLevel(id,userConfig.headingLevel),
        variant:normalizeKPIcardEnum(id,'variant',userConfig.variant,KPICARD_VARIANTS,DEFAULT_KPICARD_CONFIG.variant),
        loading:Boolean(userConfig.loading ?? DEFAULT_KPICARD_CONFIG.loading),
        texts:Object.freeze({ ...DEFAULT_KPICARD_TEXTS, ...( userConfig.texts ?? {} ) })
    };
    if ( config.href && config.trend?.showStatusText === false ) { reportKPIcardIssue('OPTION_IGNORED',{ id, key:'trend.showStatusText false', condition:'the card is a link (the tooltip cannot open under the link, so the status text is shown)' }); }
    return Object.freeze(config);
}

// Returns the developer error label that prevents rendering, otherwise null; the error is reported to the console.
export function validateKPIcardConfig( config )
{
    const id = config.id;
    if ( !id ) { return reportKPIcardIssue('ID_REQUIRED'); }
    if ( !/^[A-Za-z][A-Za-z0-9_:.-]*$/.test(id) ) { return reportKPIcardIssue('UNSAFE_ID',{ id }); }
    if ( document.getElementById(id) ) { return reportKPIcardIssue('DUPLICATE_ID',{ id }); }
    if ( !config.label ) { return reportKPIcardIssue('LABEL_REQUIRED',{ id }); }
    if ( !isKPIcardValue(config.value) && !( config.loading && config.value === null ) ) { return reportKPIcardIssue('INVALID_VALUE',{ id, value:config.value }); }
    return null;
}
