// numberFormatText.js
//
// FORMATTING. The same steps the components take today: the language is the given one, else the page language; the
// format options are checked by the browser. Reads <html lang>; changes nothing; the arguments are never changed.

import { DEFAULT_NUMBER_FORMAT } from './numberFormatConfig.js';
import { reportNumberFormatIssue } from './numberFormatErrors.js';

// Returns the language to use: the given locale, else the page language (<html lang>), else undefined (the browser's).
export function resolveNumberLocale( locale )
{
    return locale || document.documentElement.lang || undefined;
}

// Returns a copy of Intl.NumberFormat options when the browser accepts them for the locale ({} for none), or null when it
// refuses them; no console message (the calling component reports it with its own label and uses {}).
export function checkNumberFormat( format, locale )
{
    if ( format === undefined || format === null ) { return { ...DEFAULT_NUMBER_FORMAT }; }
    if ( typeof format !== 'object' || Array.isArray(format) ) { return null; }
    try { new Intl.NumberFormat(locale || undefined,format); return { ...format }; }
    catch { return null; }
}

// Writes a number as text. options: { locale, format } (format: Intl.NumberFormat options). Returns '' for a value that is
// not a finite number (INVALID_VALUE); a refused format gives INVALID_OPTION and the plain format.
export function formatNumber( value, { locale = '', format } = {} )
{
    const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
    if ( typeof number !== 'number' || !Number.isFinite(number) ) { reportNumberFormatIssue('INVALID_VALUE',{ value:String(value) }); return ''; }
    const language = resolveNumberLocale(locale);
    let options = checkNumberFormat(format,language);
    if ( !options ) { reportNumberFormatIssue('INVALID_OPTION',{ key:'format', value:JSON.stringify(format), fallback:'{}' }); options = { ...DEFAULT_NUMBER_FORMAT }; }
    return new Intl.NumberFormat(language,options).format(number);
}
