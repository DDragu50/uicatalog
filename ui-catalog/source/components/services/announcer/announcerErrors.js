// announcerErrors.js
//
// ERROR CATALOG.
// Every developer error and warning Announcer can generate. Announcer has no user-facing errors.
//
// source:     "developer" = usage of the service.
// severity:   "error" = nothing written; "warning" = value corrected, the message is still written.
// visibility: console.
// Labels are UPPER_SNAKE_CASE, unique within the service and never renamed (retire instead).

export const ANNOUNCER_DEVELOPER_ERRORS =
{
    REGION_REQUIRED: { errorLabel:'REGION_REQUIRED', message:'region must be an element of the page (a live region the caller owns); nothing is announced.', source:'developer', severity:'error', visibility:'console' }
};

// Formats a developer catalog message, writes it to the console by severity and returns its label.
export function reportAnnouncerIssue( errorLabel, values = {} )
{
    const definition = ANNOUNCER_DEVELOPER_ERRORS[errorLabel];
    const message = definition.message.replace(/\{(\w+)\}/g,( match, key ) => String(values[key] ?? match));
    const text = `Announcer [${errorLabel}]: ${message}`;
    if ( definition.severity === 'error' ) { console.error(text); } else { console.warn(text); }
    return errorLabel;
}
