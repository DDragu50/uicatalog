// dateFormatConfig.js
//
// CONSTANTS AND NORMALIZATION. The allowed values (the same as Calendar's), the default settings, and the check of an
// enumerated option (case-insensitive; an invalid value gives INVALID_OPTION and the default).

import { reportDateFormatIssue } from './dateFormatErrors.js';

export const DATE_FORMATS = Object.freeze([ 'EU', 'US', 'ISO' ]);
export const DATE_TYPES = Object.freeze([ 'DATE', 'TIME', 'DATETIME', 'MONTH', 'WEEK' ]);
export const DATE_DISPLAY_FORMATS = Object.freeze([ 'SHORT', 'LONG' ]);
export const DATE_DISPLAY_MODES = Object.freeze([ 'EXACT', 'RELATIVE', 'BOTH' ]);

// The page-wide settings before setDateDefaults().
export const DEFAULT_DATE_SETTINGS = Object.freeze({ format:'EU' });

// The texts of week numbers ({week}, {year}).
export const DEFAULT_DATE_TEXTS = Object.freeze({ weekShort:'W{week} {year}', weekLong:'Week {week}, {year}' });

// Returns an allowed value in UPPER_CASE; warns and returns the fallback for any other given value.
export function normalizeDateEnum( key, value, allowed, fallback )
{
    if ( value === undefined || value === null || value === '' ) { return fallback; }
    const upper = String(value).toUpperCase();
    if ( allowed.includes(upper) ) { return upper; }
    reportDateFormatIssue('INVALID_OPTION',{ key, value:String(value), fallback });
    return fallback;
}
