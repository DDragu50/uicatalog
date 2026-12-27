// axesFrameErrors.js
//
// ERROR CATALOG.
// Every developer error and warning AxesFrame can generate. AxesFrame has no user-facing errors.
//
// source:     "developer" = component configuration or usage.
// severity:   "error" = component not rendered (or, in a method, the change refused); "warning" = value normalized or
//             ignored, rendering continues.
// visibility: console (developer errors and warnings).
// Labels are UPPER_SNAKE_CASE, unique within the component and never renamed (retire instead).

export const AXES_FRAME_DEVELOPER_ERRORS =
{
    CONTAINER_REQUIRED:{ errorLabel:'CONTAINER_REQUIRED', message:'container is required.', source:'developer', severity:'error', visibility:'console' },
    ID_REQUIRED:       { errorLabel:'ID_REQUIRED', message:'config.id is required.', source:'developer', severity:'error', visibility:'console' },
    UNSAFE_ID:         { errorLabel:'UNSAFE_ID', message:'id must start with a letter and contain only letters, digits, "_", ":", "." or "-".', source:'developer', severity:'error', visibility:'console' },
    DUPLICATE_ID:      { errorLabel:'DUPLICATE_ID', message:'an element with this id already exists in the document.', source:'developer', severity:'error', visibility:'console' },
    TITLE_REQUIRED:    { errorLabel:'TITLE_REQUIRED', message:'title is required (the name of the chart).', source:'developer', severity:'error', visibility:'console' },
    INVALID_CATEGORIES:{ errorLabel:'INVALID_CATEGORIES', message:'categories must be a list of at least one text or number (period NONE) or month ("2026-03" or a Date, period MONTH){action}.', source:'developer', severity:'error', visibility:'console' },
    INVALID_RANGE:     { errorLabel:'INVALID_RANGE', message:'minValue ({min}) and maxValue ({max}) must be finite numbers, minValue not greater than maxValue; {fallback} is used.', source:'developer', severity:'warning', visibility:'console' },
    INVALID_OPTION:    { errorLabel:'INVALID_OPTION', message:'invalid {key} "{value}"; "{fallback}" is used.', source:'developer', severity:'warning', visibility:'console' }
};

// Formats a developer catalog message, writes it to the console by severity and returns its label.
export function reportAxesFrameIssue( errorLabel, values = {} )
{
    const definition = AXES_FRAME_DEVELOPER_ERRORS[errorLabel];
    const message = definition.message.replace(/\{(\w+)\}/g,( match, key ) => String(values[key] ?? ( key === 'action' ? '' : match )));
    const text = `AxesFrame${values.id ? ` "${values.id}"` : ''} [${errorLabel}]: ${message}`;
    if ( definition.severity === 'error' ) { console.error(text); } else { console.warn(text); }
    return errorLabel;
}
