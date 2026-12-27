// KPIcardErrors.js
//
// ERROR CATALOG.
// Every developer error and warning KPIcard can generate. KPIcard has no user-facing errors.
// The composed TrendIndicator, Sparkline and Meter report their own issues under their own names.
//
// source:     "developer" = component configuration or usage.
// severity:   "error" = component not rendered (or, in a method, the change refused); "warning" = value normalized or
//             ignored, rendering continues.
// visibility: console (developer errors and warnings).
// Labels are UPPER_SNAKE_CASE, unique within the component and never renamed (retire instead).

export const KPICARD_DEVELOPER_ERRORS =
{
    CONTAINER_REQUIRED:{ errorLabel:'CONTAINER_REQUIRED', message:'container is required.', source:'developer', severity:'error', visibility:'console' },
    ID_REQUIRED:       { errorLabel:'ID_REQUIRED', message:'config.id is required.', source:'developer', severity:'error', visibility:'console' },
    UNSAFE_ID:         { errorLabel:'UNSAFE_ID', message:'id must start with a letter and contain only letters, digits, "_", ":", "." or "-".', source:'developer', severity:'error', visibility:'console' },
    DUPLICATE_ID:      { errorLabel:'DUPLICATE_ID', message:'an element with this id already exists in the document.', source:'developer', severity:'error', visibility:'console' },
    LABEL_REQUIRED:    { errorLabel:'LABEL_REQUIRED', message:'label is required (the name of the figure).', source:'developer', severity:'error', visibility:'console' },
    INVALID_VALUE:     { errorLabel:'INVALID_VALUE', message:'value "{value}" is not a finite number{action}.', source:'developer', severity:'error', visibility:'console' },
    INVALID_OPTION:    { errorLabel:'INVALID_OPTION', message:'invalid {key} "{value}"; "{fallback}" is used.', source:'developer', severity:'warning', visibility:'console' },
    OPTION_IGNORED:    { errorLabel:'OPTION_IGNORED', message:'{key} is ignored when {condition}.', source:'developer', severity:'warning', visibility:'console' },
    PART_FAILED:       { errorLabel:'PART_FAILED', message:'the {part} could not be rendered (see its own message); the card is shown without it.', source:'developer', severity:'warning', visibility:'console' }
};

// Formats a developer catalog message, writes it to the console by severity and returns its label.
export function reportKPIcardIssue( errorLabel, values = {} )
{
    const definition = KPICARD_DEVELOPER_ERRORS[errorLabel];
    const message = definition.message.replace(/\{(\w+)\}/g,( match, key ) => String(values[key] ?? ( key === 'action' ? '' : match )));
    const text = `KPIcard${values.id ? ` "${values.id}"` : ''} [${errorLabel}]: ${message}`;
    if ( definition.severity === 'error' ) { console.error(text); } else { console.warn(text); }
    return errorLabel;
}
