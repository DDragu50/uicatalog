// dateFormatIndex.js
//
// PUBLIC ENTRY POINT of the DateFormat service (guidelines §19.5): the only file other components and applications
// import. DateFormat writes dates, times, months, weeks and periods as text in one page-wide format (EU, US or ISO).
//
// setDateDefaults({ format })     the page-wide format, set once at startup, before any component is created
// getDateDefaults()               the page-wide settings in use
// resolveDateFormat(own)          a component's own format when it has one, else the page-wide format
// formatDate(value, options)      a value (or a period { from, to }) as text

export { DATE_FORMATS, DATE_TYPES, DATE_DISPLAY_FORMATS, DATE_DISPLAY_MODES, DEFAULT_DATE_SETTINGS } from './dateFormatConfig.js';
export { setDateDefaults, getDateDefaults, resolveDateFormat } from './dateFormatSettings.js';
export { formatDate } from './dateFormatText.js';
