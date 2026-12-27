// dateFormatSettings.js
//
// THE PAGE-WIDE SETTINGS (guidelines §19.5, services with settings). The setting is kept in this module while the page is
// open and never saved: the only module-level state the guidelines allow. It may be set once, at startup; a later call
// is ignored with SETTINGS_ALREADY_IN_USE, so one page never shows two formats.

import { DATE_FORMATS, DEFAULT_DATE_SETTINGS, normalizeDateEnum } from './dateFormatConfig.js';
import { reportDateFormatIssue } from './dateFormatErrors.js';

let settings = DEFAULT_DATE_SETTINGS, state = 'OPEN';   // OPEN → SET (setDateDefaults) or USED (first use)

// Sets the page-wide format: { format:'EU' | 'US' | 'ISO' }. Returns true when the settings were taken; false when they
// were ignored (a second call, or a call after the first use), with a warning.
export function setDateDefaults( values = {} )
{
    if ( state !== 'OPEN' ) { reportDateFormatIssue('SETTINGS_ALREADY_IN_USE',{ reason:state === 'SET' ? 'set' : 'in use' }); return false; }
    const given = values && typeof values === 'object' ? values : {};
    settings = Object.freeze({ format:normalizeDateEnum('format',given.format,DATE_FORMATS,DEFAULT_DATE_SETTINGS.format) });
    state = 'SET';
    return true;
}

// Returns the page-wide settings in use (a frozen object); from now on they can no longer be set.
export function getDateDefaults()
{
    if ( state === 'OPEN' ) { state = 'USED'; }
    return settings;
}

// Returns the format to use: the component's own format when it gives one (EU, US or ISO, any case), else the page-wide
// format. An own value that is not allowed gives INVALID_OPTION and the page-wide format.
export function resolveDateFormat( own )
{
    const pageFormat = getDateDefaults().format;
    return normalizeDateEnum('dateFormat',own,DATE_FORMATS,pageFormat);
}
