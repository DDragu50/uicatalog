// dateFormatText.js
//
// FORMATTING. The same rules and results as Calendar's display texts (calendarDates.js), with the page-wide format as
// the default. Reads the page language (<html lang>) when no locale is given; changes nothing.

import { DATE_TYPES, DATE_DISPLAY_FORMATS, DATE_DISPLAY_MODES, DEFAULT_DATE_TEXTS, normalizeDateEnum } from './dateFormatConfig.js';
import { resolveDateFormat } from './dateFormatSettings.js';

const pad = value => String(value).padStart(2,'0');
const makeDate = ( year, month, day, hour = 0, minute = 0 ) => new Date(year,month - 1,day,hour,minute);
const toISODate = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const toISOTime = date => `${pad(date.getHours())}:${pad(date.getMinutes())}`;
const addDays = ( date, days ) => makeDate(date.getFullYear(),date.getMonth() + 1,date.getDate() + days,date.getHours(),date.getMinutes());

// Returns { year, week } of the ISO week of a date.
function isoWeek( date )
{
    const day = ( date.getDay() + 6 ) % 7;
    const thursday = makeDate(date.getFullYear(),date.getMonth() + 1,date.getDate() - day + 3);
    const firstThursday = makeDate(thursday.getFullYear(),1,4);
    const week = 1 + Math.round(( ( thursday - firstThursday ) / 86400000 - 3 + ( firstThursday.getDay() + 6 ) % 7 ) / 7);
    return { year:thursday.getFullYear(), week };
}

// Returns the Monday of an ISO week.
function isoWeekStart( year, week )
{
    const january4 = makeDate(year,1,4);
    return addDays(january4,-( ( january4.getDay() + 6 ) % 7 ) + ( week - 1 ) * 7);
}

const PATTERNS = { DATE:/^(\d{4})-(\d{2})-(\d{2})$/, TIME:/^(\d{2}):(\d{2})$/, DATETIME:/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/, MONTH:/^(\d{4})-(\d{2})$/, WEEK:/^(\d{4})-W(\d{2})$/ };

// Parses an ISO value of a type into a local Date (TIME uses 1 Jan 2000), or null when invalid.
function parseValue( type, value )
{
    const match = PATTERNS[type]?.exec(String(value ?? ''));
    if ( !match ) { return null; }
    const n = match.slice(1).map(Number);
    let date = null;
    if ( type === 'DATE' ) { date = makeDate(n[0],n[1],n[2]); if ( date.getMonth() + 1 !== n[1] || date.getDate() !== n[2] ) { return null; } }
    if ( type === 'DATETIME' ) { date = makeDate(n[0],n[1],n[2],n[3],n[4]); if ( date.getMonth() + 1 !== n[1] || date.getDate() !== n[2] || n[3] > 23 || n[4] > 59 ) { return null; } }
    if ( type === 'TIME' ) { if ( n[0] > 23 || n[1] > 59 ) { return null; } date = makeDate(2000,1,1,n[0],n[1]); }
    if ( type === 'MONTH' ) { if ( n[1] < 1 || n[1] > 12 ) { return null; } date = makeDate(n[0],n[1],1); }
    if ( type === 'WEEK' ) { if ( n[1] < 1 || n[1] > 53 || isoWeek(isoWeekStart(n[0],n[1])).week !== n[1] ) { return null; } date = isoWeekStart(n[0],n[1]); }
    return date;
}

const monthName = ( date, style, locale ) => new Intl.DateTimeFormat(locale,{ month:style }).format(date);

// "14:30" (EU, ISO) or "2:30 PM" (US).
function formatTime( date, dateFormat )
{
    if ( dateFormat !== 'US' ) { return toISOTime(date); }
    return `${date.getHours() % 12 || 12}:${pad(date.getMinutes())} ${date.getHours() < 12 ? 'AM' : 'PM'}`;
}

// SHORT "12 Aug 26" / "Aug 12, 26", LONG "12 August 2026" / "August 12, 2026", ISO "2026-08-12".
function formatDay( date, displayFormat, dateFormat, locale )
{
    if ( dateFormat === 'ISO' ) { return toISODate(date); }
    const long = displayFormat === 'LONG';
    const month = monthName(date,long ? 'long' : 'short',locale), year = long ? String(date.getFullYear()) : pad(date.getFullYear() % 100);
    return dateFormat === 'US' ? `${month} ${date.getDate()}, ${year}` : `${date.getDate()} ${month} ${year}`;
}

// The exact text of a value.
function formatExact( type, date, displayFormat, locale, texts, dateFormat )
{
    const long = displayFormat === 'LONG';
    if ( type === 'TIME' ) { return formatTime(date,dateFormat); }
    if ( type === 'DATETIME' ) { return `${formatDay(date,displayFormat,dateFormat,locale)}, ${formatTime(date,dateFormat)}`; }
    if ( type === 'MONTH' ) { return dateFormat === 'ISO' ? `${date.getFullYear()}-${pad(date.getMonth() + 1)}` : `${monthName(date,long ? 'long' : 'short',locale)} ${long ? date.getFullYear() : pad(date.getFullYear() % 100)}`; }
    if ( type === 'WEEK' )
    {
        const { year, week } = isoWeek(date);
        if ( dateFormat === 'ISO' ) { return `${year}-W${pad(week)}`; }
        return ( long ? texts.weekLong : texts.weekShort ).replace('{week}',String(week)).replace('{year}',long ? String(year) : pad(year % 100));
    }
    return formatDay(date,displayFormat,dateFormat,locale);
}

// The relative text of a value against a reference ("3 hours ago", "yesterday", "in 2 weeks").
function formatRelative( type, date, reference, locale )
{
    const format = new Intl.RelativeTimeFormat(locale,{ numeric:'auto' });
    if ( type === 'TIME' || type === 'DATETIME' )
    {
        const target = type === 'TIME' ? makeDate(reference.getFullYear(),reference.getMonth() + 1,reference.getDate(),date.getHours(),date.getMinutes()) : date;
        const minutes = Math.round(( target - reference ) / 60000);
        if ( Math.abs(minutes) < 60 ) { return format.format(minutes,'minute'); }
        if ( Math.abs(minutes) < 1440 || type === 'TIME' ) { return format.format(Math.round(minutes / 60),'hour'); }
    }
    const today = makeDate(reference.getFullYear(),reference.getMonth() + 1,reference.getDate());
    const start = makeDate(date.getFullYear(),date.getMonth() + 1,date.getDate());
    const days = Math.round(( start - today ) / 86400000);
    if ( type === 'MONTH' ) { return format.format(( date.getFullYear() - reference.getFullYear() ) * 12 + date.getMonth() - reference.getMonth(),'month'); }
    if ( type === 'WEEK' ) { return format.format(Math.round(( start - addDays(today,-( ( today.getDay() + 6 ) % 7 )) ) / 604800000),'week'); }
    if ( Math.abs(days) < 7 ) { return format.format(days,'day'); }
    if ( Math.abs(days) < 30 ) { return format.format(Math.round(days / 7),'week'); }
    if ( Math.abs(days) < 365 ) { return format.format(Math.round(days / 30.44),'month'); }
    return format.format(Math.round(days / 365.25),'year');
}

// Formats an ISO value (or a period { from, to }) as text. options: { type, displayFormat, dateFormat, displayMode,
// referenceTime, locale, texts }; dateFormat defaults to the page-wide format. Returns '' for an empty or invalid value.
export function formatDate( value, options = {} )
{
    const given = options && typeof options === 'object' ? options : {};
    const type = normalizeDateEnum('type',given.type,DATE_TYPES,'DATE');
    const displayFormat = normalizeDateEnum('displayFormat',given.displayFormat,DATE_DISPLAY_FORMATS,'SHORT');
    const displayMode = normalizeDateEnum('displayMode',given.displayMode,DATE_DISPLAY_MODES,'EXACT');
    const dateFormat = resolveDateFormat(given.dateFormat);
    const locale = given.locale || document.documentElement.lang || navigator.language || 'en';
    const reference = given.referenceTime ? new Date(given.referenceTime) : new Date();
    const texts = { ...DEFAULT_DATE_TEXTS, ...( given.texts ?? {} ) };
    const one = entry =>
    {
        const date = entry ? parseValue(type,entry) : null;
        if ( !date ) { return ''; }
        const exact = formatExact(type,date,displayFormat,locale,texts,dateFormat);
        const relative = displayMode === 'EXACT' ? '' : formatRelative(type,date,reference,locale);
        return displayMode === 'RELATIVE' ? relative : displayMode === 'BOTH' ? `${exact} (${relative})` : exact;
    };
    if ( value && typeof value === 'object' ) { return value.from || value.to ? `${one(value.from)} – ${one(value.to)}` : ''; }
    return one(value);
}
