// heatMapErrors.js
//
// ERROR CATALOG.
// Every developer error and warning HeatMap can generate. HeatMap has no user-facing errors.
//
// source:     "developer" = component configuration or usage.
// severity:   "error" = component not rendered (or, in a method, the change refused); "warning" = value normalized or
//             ignored, rendering continues.
// visibility: console (developer errors and warnings).
// Labels are UPPER_SNAKE_CASE, unique within the component and never renamed (retire instead).

export const HEAT_MAP_DEVELOPER_ERRORS =
{
    CONTAINER_REQUIRED:{ errorLabel:'CONTAINER_REQUIRED', message:'container is required.', source:'developer', severity:'error', visibility:'console' },
    ID_REQUIRED:       { errorLabel:'ID_REQUIRED', message:'config.id is required.', source:'developer', severity:'error', visibility:'console' },
    UNSAFE_ID:         { errorLabel:'UNSAFE_ID', message:'id must start with a letter and contain only letters, digits, "_", ":", "." or "-".', source:'developer', severity:'error', visibility:'console' },
    DUPLICATE_ID:      { errorLabel:'DUPLICATE_ID', message:'an element with this id already exists in the document.', source:'developer', severity:'error', visibility:'console' },
    TITLE_REQUIRED:    { errorLabel:'TITLE_REQUIRED', message:'title is required (the name of the map).', source:'developer', severity:'error', visibility:'console' },
    INVALID_GROUPS:    { errorLabel:'INVALID_GROUPS', message:'groups must be 1 to 50 { name, cells }: LIST, 0 to 100 cells each; GRID, one cell per category (1 to 100 categories){action}.', source:'developer', severity:'error', visibility:'console' },
    INVALID_LEVELS:    { errorLabel:'INVALID_LEVELS', message:'levels must be 2 to 5 { id, name } with unique ids, best first; the default levels are used.', source:'developer', severity:'warning', visibility:'console' },
    INVALID_CELL:      { errorLabel:'INVALID_CELL', message:'{count} cell(s) have an unknown level or a value that is not a number; they are shown without data.', source:'developer', severity:'warning', visibility:'console' },
    INVALID_OPTION:    { errorLabel:'INVALID_OPTION', message:'invalid {key} "{value}"; "{fallback}" is used.', source:'developer', severity:'warning', visibility:'console' }
};

// Formats a developer catalog message, writes it to the console by severity and returns its label.
export function reportHeatMapIssue( errorLabel, values = {} )
{
    const definition = HEAT_MAP_DEVELOPER_ERRORS[errorLabel];
    const message = definition.message.replace(/\{(\w+)\}/g,( match, key ) => String(values[key] ?? ( key === 'action' ? '' : match )));
    const text = `HeatMap${values.id ? ` "${values.id}"` : ''} [${errorLabel}]: ${message}`;
    if ( definition.severity === 'error' ) { console.error(text); } else { console.warn(text); }
    return errorLabel;
}
