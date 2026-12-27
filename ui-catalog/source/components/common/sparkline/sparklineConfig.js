// sparklineConfig.js
//
// CONFIGURATION CONTRACT.
// Defaults, allowed values, normalization and developer validation.
// Messages and labels are defined in sparklineErrors.js.

import { reportSparklineIssue } from './sparklineErrors.js';
import { checkNumberFormat } from '../../services/numberFormat/numberFormatIndex.js';

export const SPARKLINE_TYPES = [ 'LINE', 'AREA', 'BAR' ];
// ACCENT: the first chart colour; MUTED: grey, for many sparklines side by side or a secondary series.
export const SPARKLINE_TONES = [ 'ACCENT', 'MUTED' ];

export const DEFAULT_SPARKLINE_TEXTS = Object.freeze({ summary:'{label}: from {first} to {last}, lowest {min}, highest {max}' });

export const DEFAULT_SPARKLINE_CONFIG =
{
    id:'',
    data:[],
    label:'',
    type:'LINE',
    tone:'ACCENT',
    showLast:true,
    fullWidth:false,
    format:{},
    prefix:'',
    suffix:'',
    locale:'',
    texts:DEFAULT_SPARKLINE_TEXTS
};

// Returns the canonical UPPER_CASE value; warns and falls back when a supplied value is not allowed.
function normalizeEnum( id, key, value, allowed, fallback )
{
    if ( value === undefined || value === null || value === '' ) { return fallback; }
    const normalized = String(value).trim().toUpperCase().replace(/-/g,'_');
    if ( allowed.includes(normalized) ) { return normalized; }
    reportSparklineIssue('INVALID_OPTION',{ id, key, value, fallback });
    return fallback;
}

// Returns whether data is a list of at least two finite numbers.
export function isSparklineData( data ) { return Array.isArray(data) && data.length >= 2 && data.every(value => typeof value === 'number' && Number.isFinite(value)); }

// Returns a usable locale: the configured one when the browser knows it, else '' (the page language).
function normalizeLocale( id, locale )
{
    const text = String(locale ?? '').trim();
    if ( !text ) { return ''; }
    try { Intl.getCanonicalLocales(text); return text; }
    catch { reportSparklineIssue('INVALID_OPTION',{ id, key:'locale', value:text, fallback:'the page language' }); return ''; }
}

// Returns working Intl.NumberFormat options; warns and falls back to {} when the browser refuses them.
function normalizeFormat( id, locale, format )
{
    if ( format === undefined || format === null ) { return {}; }
    const checked = checkNumberFormat(format,locale);   // NumberFormat checks the options; the warning stays the component's
    if ( checked ) { return checked; }
    reportSparklineIssue('INVALID_OPTION',{ id, key:'format', value:JSON.stringify(format), fallback:'{}' }); return {};
}

// Produces the normalized, immutable configuration consumed by Sparkline.
export function mergeSparklineConfig( userConfig = {} )
{
    const id = String(userConfig.id ?? '').trim();
    const locale = normalizeLocale(id,userConfig.locale);
    const config =
    {
        id,
        data:Array.isArray(userConfig.data) ? [ ...userConfig.data ] : userConfig.data,
        label:String(userConfig.label ?? '').trim(),
        type:normalizeEnum(id,'type',userConfig.type,SPARKLINE_TYPES,DEFAULT_SPARKLINE_CONFIG.type),
        tone:normalizeEnum(id,'tone',userConfig.tone,SPARKLINE_TONES,DEFAULT_SPARKLINE_CONFIG.tone),
        showLast:Boolean(userConfig.showLast ?? DEFAULT_SPARKLINE_CONFIG.showLast),
        fullWidth:Boolean(userConfig.fullWidth ?? DEFAULT_SPARKLINE_CONFIG.fullWidth),
        format:normalizeFormat(id,locale,userConfig.format),
        prefix:String(userConfig.prefix ?? ''),
        suffix:String(userConfig.suffix ?? ''),
        locale,
        texts:Object.freeze({ ...DEFAULT_SPARKLINE_TEXTS, ...( userConfig.texts ?? {} ) })
    };
    return Object.freeze(config);
}

// Returns the developer error label that prevents rendering, otherwise null; the error is reported to the console.
export function validateSparklineConfig( config )
{
    const id = config.id;
    if ( !id ) { return reportSparklineIssue('ID_REQUIRED'); }
    if ( !/^[A-Za-z][A-Za-z0-9_:.-]*$/.test(id) ) { return reportSparklineIssue('UNSAFE_ID',{ id }); }
    if ( document.getElementById(id) ) { return reportSparklineIssue('DUPLICATE_ID',{ id }); }
    if ( !isSparklineData(config.data) ) { return reportSparklineIssue('INVALID_DATA',{ id }); }
    if ( !config.label ) { reportSparklineIssue('NAME_MISSING',{ id }); }
    return null;
}
