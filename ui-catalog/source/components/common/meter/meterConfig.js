// meterConfig.js
//
// CONFIGURATION CONTRACT.
// Defaults, allowed values, normalization and developer validation.
// Messages and labels are defined in meterErrors.js.

import { reportMeterIssue } from './meterErrors.js';
import { checkNumberFormat } from '../../services/numberFormat/numberFormatIndex.js';

// The target status is decided by the app (the same statuses and shapes as TrendIndicator); NONE shows no status.
export const METER_STATUSES = [ 'NONE', 'ON_TARGET', 'AT_RISK', 'OFF_TARGET', 'EXCEPTIONAL' ];

export const DEFAULT_METER_TEXTS = Object.freeze(
{
    value:'{value} / {max}',
    valueText:'{value} of {max}',
    target:'Target {target}',
    targetText:'target {target}',
    onTarget:'On target',
    atRisk:'At risk',
    offTarget:'Off target',
    exceptional:'Exceptional'
});

export const DEFAULT_METER_CONFIG =
{
    id:'',
    label:'',
    value:null,
    min:0,
    max:100,
    target:null,
    status:'NONE',
    showValue:true,
    showStatus:true,
    format:{},
    prefix:'',
    suffix:'',
    locale:'',
    texts:DEFAULT_METER_TEXTS
};

// Returns the canonical UPPER_CASE value; warns and falls back when a supplied value is not allowed.
export function normalizeMeterEnum( id, key, value, allowed, fallback )
{
    if ( value === undefined || value === null || value === '' ) { return fallback; }
    const normalized = String(value).trim().toUpperCase().replace(/-/g,'_');
    if ( allowed.includes(normalized) ) { return normalized; }
    reportMeterIssue('INVALID_OPTION',{ id, key, value, fallback });
    return fallback;
}

// Returns whether a value is a finite number (numeric strings are not accepted: the app passes numbers).
export function isMeterNumber( value ) { return typeof value === 'number' && Number.isFinite(value); }

// Returns the target: a finite number or null (no target); warns about anything else.
export function normalizeMeterTarget( id, target )
{
    if ( target === undefined || target === null ) { return null; }
    if ( isMeterNumber(target) ) { return target; }
    reportMeterIssue('INVALID_OPTION',{ id, key:'target', value:target, fallback:'no target' });
    return null;
}

// Returns a usable locale: the configured one when the browser knows it, else '' (the page language).
function normalizeLocale( id, locale )
{
    const text = String(locale ?? '').trim();
    if ( !text ) { return ''; }
    try { Intl.getCanonicalLocales(text); return text; }
    catch { reportMeterIssue('INVALID_OPTION',{ id, key:'locale', value:text, fallback:'the page language' }); return ''; }
}

// Returns working Intl.NumberFormat options; warns and falls back to {} when the browser refuses them.
function normalizeFormat( id, locale, format )
{
    if ( format === undefined || format === null ) { return {}; }
    const checked = checkNumberFormat(format,locale);   // NumberFormat checks the options; the warning stays the component's
    if ( checked ) { return checked; }
    reportMeterIssue('INVALID_OPTION',{ id, key:'format', value:JSON.stringify(format), fallback:'{}' }); return {};
}

// Produces the normalized, immutable configuration consumed by Meter.
export function mergeMeterConfig( userConfig = {} )
{
    const id = String(userConfig.id ?? '').trim();
    const locale = normalizeLocale(id,userConfig.locale);
    const config =
    {
        id,
        label:String(userConfig.label ?? '').trim(),
        value:userConfig.value,
        min:userConfig.min ?? DEFAULT_METER_CONFIG.min,
        max:userConfig.max ?? DEFAULT_METER_CONFIG.max,
        target:normalizeMeterTarget(id,userConfig.target),
        status:normalizeMeterEnum(id,'status',userConfig.status,METER_STATUSES,DEFAULT_METER_CONFIG.status),
        showValue:Boolean(userConfig.showValue ?? DEFAULT_METER_CONFIG.showValue),
        showStatus:Boolean(userConfig.showStatus ?? DEFAULT_METER_CONFIG.showStatus),
        format:normalizeFormat(id,locale,userConfig.format),
        prefix:String(userConfig.prefix ?? ''),
        suffix:String(userConfig.suffix ?? ''),
        locale,
        texts:Object.freeze({ ...DEFAULT_METER_TEXTS, ...( userConfig.texts ?? {} ) })
    };
    return Object.freeze(config);
}

// Returns the developer error label that prevents rendering, otherwise null; the error is reported to the console.
export function validateMeterConfig( config )
{
    const id = config.id;
    if ( !id ) { return reportMeterIssue('ID_REQUIRED'); }
    if ( !/^[A-Za-z][A-Za-z0-9_:.-]*$/.test(id) ) { return reportMeterIssue('UNSAFE_ID',{ id }); }
    if ( document.getElementById(id) ) { return reportMeterIssue('DUPLICATE_ID',{ id }); }
    if ( !config.label ) { return reportMeterIssue('LABEL_REQUIRED',{ id }); }
    if ( !isMeterNumber(config.min) || !isMeterNumber(config.max) || config.max <= config.min ) { return reportMeterIssue('INVALID_RANGE',{ id, min:config.min, max:config.max }); }
    if ( !isMeterNumber(config.value) ) { return reportMeterIssue('INVALID_VALUE',{ id, key:'value', value:config.value }); }
    return null;
}
