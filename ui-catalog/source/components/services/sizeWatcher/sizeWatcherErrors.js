// sizeWatcherErrors.js
//
// ERROR CATALOG.
// Every developer error and warning SizeWatcher can generate. SizeWatcher has no user-facing errors.
//
// source:     "developer" = usage of the service.
// severity:   "error" = nothing watched; "warning" = value corrected, the elements are still watched.
// visibility: console.
// Labels are UPPER_SNAKE_CASE, unique within the service and never renamed (retire instead).

export const SIZE_WATCHER_DEVELOPER_ERRORS =
{
    TARGET_REQUIRED: { errorLabel:'TARGET_REQUIRED', message:'target must be an element of the page or a list of elements; nothing is watched.', source:'developer', severity:'error', visibility:'console' },
    CALLBACK_REQUIRED: { errorLabel:'CALLBACK_REQUIRED', message:'onChange must be a function; nothing is watched.', source:'developer', severity:'error', visibility:'console' },
    INVALID_OPTION: { errorLabel:'INVALID_OPTION', message:'{key} "{value}" is not allowed; {fallback} is used.', source:'developer', severity:'warning', visibility:'console' }
};

// Formats a developer catalog message, writes it to the console by severity and returns its label.
export function reportSizeWatcherIssue( errorLabel, values = {} )
{
    const definition = SIZE_WATCHER_DEVELOPER_ERRORS[errorLabel];
    const message = definition.message.replace(/\{(\w+)\}/g,( match, key ) => String(values[key] ?? match));
    const text = `SizeWatcher [${errorLabel}]: ${message}`;
    if ( definition.severity === 'error' ) { console.error(text); } else { console.warn(text); }
    return errorLabel;
}
