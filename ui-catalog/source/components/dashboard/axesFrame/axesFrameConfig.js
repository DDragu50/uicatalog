// axesFrameConfig.js
//
// CONFIGURATION CONTRACT.
// Defaults, allowed values, normalization and developer validation.
// Messages and labels are defined in axesFrameErrors.js.

import { reportAxesFrameIssue } from './axesFrameErrors.js';
import { checkNumberFormat } from '../../services/numberFormat/numberFormatIndex.js';

// AUTO: horizontal when every label fits its column, else 45 degrees; HORIZONTAL, DIAGONAL and VERTICAL (90 degrees,
// reading upwards) force one of them.
export const AXES_FRAME_LABEL_ANGLES = [ 'AUTO', 'HORIZONTAL', 'DIAGONAL', 'VERTICAL' ];
// What the x values are. STRING: texts (or numbers) shown as given, e.g. companies; NUMBER: numbers written with
// xFormat in the page language; DATE: dates of one unit (xUnit), written in the page language ("Mar'26", "Q1'26").
export const AXES_FRAME_X_TYPES = [ 'STRING', 'NUMBER', 'DATE' ];
// The unit of DATE values: DAY "2026-03-15", WEEK "2026-W11" (ISO week), MONTH "2026-03", QUARTER "2026-Q1", YEAR
// "2026" (or 2026); each also takes a Date or "2026-03-15" (the period that holds that day).
export const AXES_FRAME_X_UNITS = [ 'DAY', 'WEEK', 'MONTH', 'QUARTER', 'YEAR' ];
// Where the view starts (and stays when the width changes; the reset button goes back there): the FIRST or the LAST
// values. Default: LAST for DATE (the latest periods), FIRST otherwise.
export const AXES_FRAME_START_AT = [ 'FIRST', 'LAST' ];
// How far the arrows move the view: a QUARTER of it (the range bar reads "Oct'25 – Jan'26"), or a whole PAGE ("1–18 of
// 65"). Default: QUARTER for DATE, PAGE otherwise.
export const AXES_FRAME_STEPS = [ 'QUARTER', 'PAGE' ];
// How the icon buttons of the range bar show their names: as for Button and Pagination.
export const AXES_FRAME_TOOLTIP_MODES = [ 'NONE', 'TITLE', 'TOOLTIP' ];

export const DEFAULT_AXES_FRAME_TEXTS = Object.freeze(
{
    target:'Target {target}',
    range:'{first} – {last}',
    summary:'Values from {min} to {max}. Periods {first} to {last}.',
    targetSummary:'Target {target}.',
    navigation:'Periods shown',
    earlier:'Earlier periods',
    later:'Later periods',
    explore:'{title}: values by period. Use the left and right arrow keys.',
    pageRange:'{from}–{to} of {total}',
    pageSummary:'Values from {min} to {max}. Items {from} to {to} of {total}.',
    pageNavigation:'Items shown',
    previousPage:'Previous items',
    nextPage:'Next items',
    resetView:'Reset view',
    week:"W{week}'{yy}",
    weekLong:'week {week}, {year}',
    quarter:"Q{quarter}'{yy}",
    quarterLong:'Q{quarter} {year}'
});

export const DEFAULT_AXES_FRAME_CONFIG =
{
    id:'',
    title:'',
    description:'',
    headingLevel:3,
    categories:[],
    xType:'STRING',
    xUnit:'MONTH',
    xFormat:{},
    startAt:'',
    step:'',
    movable:true,
    maxVisible:0,
    xTitle:'',
    yTitle:'',
    minValue:null,
    maxValue:null,
    includeZero:true,
    target:null,
    format:{},
    prefix:'',
    suffix:'',
    locale:'',
    xLabelAngle:'AUTO',
    showXAxis:true,
    showYAxis:true,
    showGrid:true,
    tooltipMode:'TOOLTIP',
    slotWidth:0,
    texts:DEFAULT_AXES_FRAME_TEXTS
};

// Returns the canonical UPPER_CASE value; warns and falls back when a supplied value is not allowed.
function normalizeEnum( id, key, value, allowed, fallback )
{
    if ( value === undefined || value === null || value === '' ) { return fallback; }
    const normalized = String(value).trim().toUpperCase().replace(/-/g,'_');
    if ( allowed.includes(normalized) ) { return normalized; }
    reportAxesFrameIssue('INVALID_OPTION',{ id, key, value, fallback });
    return fallback;
}

// Returns whether a value is a finite number.
export const isFiniteNumber = value => typeof value === 'number' && Number.isFinite(value);

// Returns a day (UTC milliseconds at midnight) from a Date or "2026-03-15", or null.
function toDay( value )
{
    if ( value instanceof Date && !Number.isNaN(value.getTime()) ) { return Date.UTC(value.getFullYear(),value.getMonth(),value.getDate()); }
    const match = typeof value === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim()) : null;
    if ( !match ) { return null; }
    const [ year, month, day ] = match.slice(1).map(Number), time = Date.UTC(year,month - 1,day);
    return new Date(time).getUTCDate() === day && month >= 1 && month <= 12 ? time : null;
}

// Returns the ISO week { year, week } that holds a day (UTC milliseconds).
function isoWeekOf( time )
{
    const date = new Date(time), weekday = ( date.getUTCDay() + 6 ) % 7;   // Monday 0
    const thursday = new Date(time + ( 3 - weekday ) * 86400000), year = thursday.getUTCFullYear();
    return { year, week:Math.ceil(( ( thursday - Date.UTC(year,0,1) ) / 86400000 + 1 ) / 7) };
}

// Returns a DATE value of one unit as { year, month (0–11), day, week, quarter (1–4) } (the fields of that unit), or
// null when it is not one.
export function toAxesFrameDate( value, unit )
{
    const day = toDay(value);
    if ( unit === 'DAY' ) { return day === null ? null : { year:new Date(day).getUTCFullYear(), month:new Date(day).getUTCMonth(), day:new Date(day).getUTCDate() }; }
    if ( unit === 'WEEK' )
    {
        if ( day !== null ) { return isoWeekOf(day); }
        const match = typeof value === 'string' ? /^(\d{4})-W(\d{1,2})$/i.exec(value.trim()) : null;
        return match && Number(match[2]) >= 1 && Number(match[2]) <= 53 ? { year:Number(match[1]), week:Number(match[2]) } : null;
    }
    const monthMatch = typeof value === 'string' ? /^(\d{4})-(\d{2})$/.exec(value.trim()) : null;
    const month = day !== null ? { year:new Date(day).getUTCFullYear(), month:new Date(day).getUTCMonth() }
        : monthMatch && Number(monthMatch[2]) >= 1 && Number(monthMatch[2]) <= 12 ? { year:Number(monthMatch[1]), month:Number(monthMatch[2]) - 1 } : null;
    if ( unit === 'MONTH' ) { return month; }
    if ( unit === 'QUARTER' )
    {
        if ( month ) { return { year:month.year, quarter:Math.floor(month.month / 3) + 1 }; }
        const match = typeof value === 'string' ? /^(\d{4})-Q([1-4])$/i.exec(value.trim()) : null;
        return match ? { year:Number(match[1]), quarter:Number(match[2]) } : null;
    }
    if ( month ) { return { year:month.year }; }
    const year = typeof value === 'number' ? value : typeof value === 'string' && /^\d{4}$/.test(value.trim()) ? Number(value) : NaN;
    return Number.isInteger(year) && year >= 1 && year <= 9999 ? { year } : null;
}

// Returns whether categories is a list of at least one x value of the type: texts or numbers (STRING), numbers
// (NUMBER), or dates of the unit (DATE).
export function isAxesFrameCategories( categories, xType, xUnit )
{
    if ( !Array.isArray(categories) || !categories.length ) { return false; }
    if ( xType === 'DATE' ) { return categories.every(item => toAxesFrameDate(item,xUnit) !== null); }
    if ( xType === 'NUMBER' ) { return categories.every(isFiniteNumber); }
    return categories.every(item => typeof item === 'string' || isFiniteNumber(item));
}

// Returns the value range { min, max } (null when not given); warns and falls back to 0–1 when it is invalid.
export function normalizeAxesFrameRange( id, min, max )
{
    const given = value => value !== undefined && value !== null;
    if ( !given(min) && !given(max) ) { return { min:null, max:null }; }
    if ( isFiniteNumber(min) && isFiniteNumber(max) && min <= max ) { return { min, max }; }
    if ( isFiniteNumber(min) && !given(max) ) { return { min, max:min }; }
    if ( isFiniteNumber(max) && !given(min) ) { return { min:max, max }; }
    reportAxesFrameIssue('INVALID_RANGE',{ id, min, max, fallback:'0–1' });
    return { min:null, max:null };
}

// Returns the target: a finite number or null; warns about anything else.
export function normalizeAxesFrameTarget( id, target )
{
    if ( target === undefined || target === null ) { return null; }
    if ( isFiniteNumber(target) ) { return target; }
    reportAxesFrameIssue('INVALID_OPTION',{ id, key:'target', value:target, fallback:'no target' });
    return null;
}

// Returns a usable locale: the configured one when the browser knows it, else '' (the page language).
function normalizeLocale( id, locale )
{
    const text = String(locale ?? '').trim();
    if ( !text ) { return ''; }
    try { Intl.getCanonicalLocales(text); return text; }
    catch { reportAxesFrameIssue('INVALID_OPTION',{ id, key:'locale', value:text, fallback:'the page language' }); return ''; }
}

// Returns working Intl.NumberFormat options; warns and falls back to {} when the browser refuses them.
function normalizeFormat( id, locale, format, key = 'format' )
{
    if ( format === undefined || format === null ) { return {}; }
    const checked = checkNumberFormat(format,locale);   // NumberFormat checks the options; the warning stays the component's
    if ( checked ) { return checked; }
    reportAxesFrameIssue('INVALID_OPTION',{ id, key, value:JSON.stringify(format), fallback:'{}' }); return {};
}

// Returns the most values shown at once (0: as many as fit); warns about anything else.
function normalizeMaxVisible( id, value )
{
    if ( value === undefined || value === null || value === 0 ) { return 0; }
    if ( Number.isInteger(value) && value > 0 ) { return value; }
    reportAxesFrameIssue('INVALID_OPTION',{ id, key:'maxVisible', value, fallback:'as many as fit' });
    return 0;
}

// Returns the minimum width of a category column in pixels (0: none); warns about anything else.
function normalizeSlotWidth( id, value )
{
    if ( value === undefined || value === null || value === 0 ) { return 0; }
    if ( isFiniteNumber(value) && value > 0 ) { return value; }
    reportAxesFrameIssue('INVALID_OPTION',{ id, key:'slotWidth', value, fallback:0 });
    return 0;
}

// Returns a heading level between 2 and 6; warns and falls back otherwise.
function normalizeHeadingLevel( id, value )
{
    if ( value === undefined || value === null || value === '' ) { return DEFAULT_AXES_FRAME_CONFIG.headingLevel; }
    const number = Number(value);
    if ( Number.isInteger(number) && number >= 2 && number <= 6 ) { return number; }
    reportAxesFrameIssue('INVALID_OPTION',{ id, key:'headingLevel', value, fallback:DEFAULT_AXES_FRAME_CONFIG.headingLevel });
    return DEFAULT_AXES_FRAME_CONFIG.headingLevel;
}

// Produces the normalized, immutable configuration consumed by AxesFrame.
export function mergeAxesFrameConfig( userConfig = {} )
{
    const id = String(userConfig.id ?? '').trim();
    const locale = normalizeLocale(id,userConfig.locale);
    const range = normalizeAxesFrameRange(id,userConfig.minValue,userConfig.maxValue);
    const flag = key => Boolean(userConfig[key] ?? DEFAULT_AXES_FRAME_CONFIG[key]);
    const xType = normalizeEnum(id,'xType',userConfig.xType,AXES_FRAME_X_TYPES,DEFAULT_AXES_FRAME_CONFIG.xType);
    const dates = xType === 'DATE';
    return Object.freeze(
    {
        id,
        title:String(userConfig.title ?? '').trim(),
        description:String(userConfig.description ?? '').trim(),
        headingLevel:normalizeHeadingLevel(id,userConfig.headingLevel),
        categories:Array.isArray(userConfig.categories) ? [ ...userConfig.categories ] : userConfig.categories,
        xType,
        xUnit:normalizeEnum(id,'xUnit',userConfig.xUnit,AXES_FRAME_X_UNITS,DEFAULT_AXES_FRAME_CONFIG.xUnit),
        xFormat:normalizeFormat(id,locale,userConfig.xFormat,'xFormat'),
        startAt:normalizeEnum(id,'startAt',userConfig.startAt,AXES_FRAME_START_AT,dates ? 'LAST' : 'FIRST'),
        step:normalizeEnum(id,'step',userConfig.step,AXES_FRAME_STEPS,dates ? 'QUARTER' : 'PAGE'),
        movable:flag('movable'),
        maxVisible:normalizeMaxVisible(id,userConfig.maxVisible),
        xTitle:String(userConfig.xTitle ?? '').trim(),
        yTitle:String(userConfig.yTitle ?? '').trim(),
        minValue:range.min,
        maxValue:range.max,
        includeZero:flag('includeZero'),
        target:normalizeAxesFrameTarget(id,userConfig.target),
        format:normalizeFormat(id,locale,userConfig.format),
        prefix:String(userConfig.prefix ?? ''),
        suffix:String(userConfig.suffix ?? ''),
        locale,
        xLabelAngle:normalizeEnum(id,'xLabelAngle',userConfig.xLabelAngle,AXES_FRAME_LABEL_ANGLES,DEFAULT_AXES_FRAME_CONFIG.xLabelAngle),
        showXAxis:flag('showXAxis'),
        showYAxis:flag('showYAxis'),
        showGrid:flag('showGrid'),
        slotWidth:normalizeSlotWidth(id,userConfig.slotWidth),
        tooltipMode:normalizeEnum(id,'tooltipMode',userConfig.tooltipMode,AXES_FRAME_TOOLTIP_MODES,DEFAULT_AXES_FRAME_CONFIG.tooltipMode),
        texts:Object.freeze({ ...DEFAULT_AXES_FRAME_TEXTS, ...( userConfig.texts ?? {} ) })
    });
}

// Returns the developer error label that prevents rendering, otherwise null; the error is reported to the console.
export function validateAxesFrameConfig( config )
{
    const id = config.id;
    if ( !id ) { return reportAxesFrameIssue('ID_REQUIRED'); }
    if ( !/^[A-Za-z][A-Za-z0-9_:.-]*$/.test(id) ) { return reportAxesFrameIssue('UNSAFE_ID',{ id }); }
    if ( document.getElementById(id) ) { return reportAxesFrameIssue('DUPLICATE_ID',{ id }); }
    if ( !config.title ) { return reportAxesFrameIssue('TITLE_REQUIRED',{ id }); }
    if ( !isAxesFrameCategories(config.categories,config.xType,config.xUnit) ) { return reportAxesFrameIssue('INVALID_CATEGORIES',{ id }); }
    return null;
}
