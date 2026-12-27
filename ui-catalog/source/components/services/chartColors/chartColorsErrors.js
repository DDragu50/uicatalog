// chartColorsErrors.js
//
// ERROR CATALOG.
// Every developer error and warning ChartColors can generate. ChartColors has no user-facing errors.
//
// source:     "developer" = usage of the service.
// severity:   "error" = no result; "warning" = value corrected, a result is still returned.
// visibility: console.
// Labels are UPPER_SNAKE_CASE, unique within the service and never renamed (retire instead).

export const CHART_COLORS_DEVELOPER_ERRORS =
{
    INVALID_COUNT: { errorLabel:'INVALID_COUNT', message:'count "{value}" is not a whole number from 1 to {max}; {fallback} is used.', source:'developer', severity:'warning', visibility:'console' },
    INVALID_OPTION: { errorLabel:'INVALID_OPTION', message:'from "{value}" is not a source or a list of 2 to 4 different sources ({allowed}); the default palette is used.', source:'developer', severity:'warning', visibility:'console' },
    INVALID_LEVEL_SOURCE: { errorLabel:'INVALID_LEVEL_SOURCE', message:'"{value}" cannot be the good side of a status scale with red ({allowed}); null is returned, so the default status colours are used.', source:'developer', severity:'warning', visibility:'console' }
};

// Formats a developer catalog message, writes it to the console by severity and returns its label.
export function reportChartColorsIssue( errorLabel, values = {} )
{
    const definition = CHART_COLORS_DEVELOPER_ERRORS[errorLabel];
    const message = definition.message.replace(/\{(\w+)\}/g,( match, key ) => String(values[key] ?? match));
    const text = `ChartColors [${errorLabel}]: ${message}`;
    if ( definition.severity === 'error' ) { console.error(text); } else { console.warn(text); }
    return errorLabel;
}
