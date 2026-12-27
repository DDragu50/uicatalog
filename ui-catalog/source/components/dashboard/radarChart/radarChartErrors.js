// radarChartErrors.js
//
// ERROR CATALOG.
// Every developer error and warning RadarChart can generate. PieChart has no user-facing errors.
// The composed ChartLegend, Table and Button report their own issues under their own names.
//
// source:     "developer" = component configuration or usage.
// severity:   "error" = component not rendered (or, in a method, the change refused); "warning" = value normalized or
//             ignored, rendering continues.
// visibility: console (developer errors and warnings).
// Labels are UPPER_SNAKE_CASE, unique within the component and never renamed (retire instead).

export const RADAR_CHART_DEVELOPER_ERRORS =
{
    CONTAINER_REQUIRED:{ errorLabel:'CONTAINER_REQUIRED', message:'container is required.', source:'developer', severity:'error', visibility:'console' },
    ID_REQUIRED:       { errorLabel:'ID_REQUIRED', message:'config.id is required.', source:'developer', severity:'error', visibility:'console' },
    UNSAFE_ID:         { errorLabel:'UNSAFE_ID', message:'id must start with a letter and contain only letters, digits, "_", ":", "." or "-".', source:'developer', severity:'error', visibility:'console' },
    DUPLICATE_ID:      { errorLabel:'DUPLICATE_ID', message:'an element with this id already exists in the document.', source:'developer', severity:'error', visibility:'console' },
    TITLE_REQUIRED:    { errorLabel:'TITLE_REQUIRED', message:'title is required (the name of the chart).', source:'developer', severity:'error', visibility:'console' },
    INVALID_BRANCHES:  { errorLabel:'INVALID_BRANCHES', message:'branches must be 3 to 9 names.', source:'developer', severity:'error', visibility:'console' },
    INVALID_SERIES:    { errorLabel:'INVALID_SERIES', message:'series must be 1 to 10 { name, values }, with one number (or null) per branch{action}.', source:'developer', severity:'error', visibility:'console' },
    INVALID_HIGHLIGHT: { errorLabel:'INVALID_HIGHLIGHT', message:'highlighted must list 1 to 3 series positions; {fallback} is used.', source:'developer', severity:'warning', visibility:'console' },
    PART_FAILED:       { errorLabel:'PART_FAILED', message:'the {part} could not be rendered (see its own message).', source:'developer', severity:'error', visibility:'console' },
    INVALID_OPTION:    { errorLabel:'INVALID_OPTION', message:'invalid {key} "{value}"; "{fallback}" is used.', source:'developer', severity:'warning', visibility:'console' }
};

// Formats a developer catalog message, writes it to the console by severity and returns its label.
export function reportRadarChartIssue( errorLabel, values = {} )
{
    const definition = RADAR_CHART_DEVELOPER_ERRORS[errorLabel];
    const message = definition.message.replace(/\{(\w+)\}/g,( match, key ) => String(values[key] ?? ( key === 'action' ? '' : match )));
    const text = `RadarChart${values.id ? ` "${values.id}"` : ''} [${errorLabel}]: ${message}`;
    if ( definition.severity === 'error' ) { console.error(text); } else { console.warn(text); }
    return errorLabel;
}
