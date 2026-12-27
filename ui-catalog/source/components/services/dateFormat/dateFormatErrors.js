// dateFormatErrors.js
//
// ERROR CATALOG.
// Every developer error and warning DateFormat can generate. DateFormat has no user-facing errors.
//
// source:     "developer" = usage of the service.
// severity:   "error" = no result; "warning" = value ignored or corrected, a result is still returned.
// visibility: console.
// Labels are UPPER_SNAKE_CASE, unique within the service and never renamed (retire instead).

export const DATE_FORMAT_DEVELOPER_ERRORS =
{
    INVALID_OPTION:           { errorLabel:'INVALID_OPTION', message:'invalid {key} "{value}"; "{fallback}" is used.', source:'developer', severity:'warning', visibility:'console' },
    SETTINGS_ALREADY_IN_USE:  { errorLabel:'SETTINGS_ALREADY_IN_USE', message:'setDateDefaults() is ignored: the page-wide settings are already {reason}. Call it once, at startup, before any component is created.', source:'developer', severity:'warning', visibility:'console' }
};

// Formats a developer catalog message, writes it to the console by severity and returns its label.
export function reportDateFormatIssue( errorLabel, values = {} )
{
    const definition = DATE_FORMAT_DEVELOPER_ERRORS[errorLabel];
    const message = definition.message.replace(/\{(\w+)\}/g,( match, key ) => String(values[key] ?? match));
    const text = `DateFormat [${errorLabel}]: ${message}`;
    if ( definition.severity === 'error' ) { console.error(text); } else { console.warn(text); }
    return errorLabel;
}
