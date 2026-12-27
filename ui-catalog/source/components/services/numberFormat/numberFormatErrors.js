// numberFormatErrors.js
//
// ERROR CATALOG.
// Every developer error and warning NumberFormat can generate. NumberFormat has no user-facing errors.
//
// source:     "developer" = usage of the service.
// severity:   "error" = no result; "warning" = value ignored or corrected, a result is still returned.
// visibility: console.
// Labels are UPPER_SNAKE_CASE, unique within the service and never renamed (retire instead).

export const NUMBER_FORMAT_DEVELOPER_ERRORS =
{
    INVALID_OPTION: { errorLabel:'INVALID_OPTION', message:'invalid {key} "{value}"; "{fallback}" is used.', source:'developer', severity:'warning', visibility:'console' },
    INVALID_VALUE:  { errorLabel:'INVALID_VALUE', message:'"{value}" is not a finite number; nothing is written.', source:'developer', severity:'warning', visibility:'console' }
};

// Formats a developer catalog message, writes it to the console by severity and returns its label.
export function reportNumberFormatIssue( errorLabel, values = {} )
{
    const definition = NUMBER_FORMAT_DEVELOPER_ERRORS[errorLabel];
    const message = definition.message.replace(/\{(\w+)\}/g,( match, key ) => String(values[key] ?? match));
    const text = `NumberFormat [${errorLabel}]: ${message}`;
    if ( definition.severity === 'error' ) { console.error(text); } else { console.warn(text); }
    return errorLabel;
}
