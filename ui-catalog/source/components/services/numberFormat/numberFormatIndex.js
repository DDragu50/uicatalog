// numberFormatIndex.js
//
// PUBLIC ENTRY POINT of the NumberFormat service (guidelines §19.5): the only file other components and applications
// import. NumberFormat writes numbers as text with the browser's Intl.NumberFormat, in the page language. It displays
// nothing and keeps no state.
//
// resolveNumberLocale(locale)       the language to use: the given one, else the page language (<html lang>)
// checkNumberFormat(format, locale) a copy of Intl.NumberFormat options the browser accepts, or null
// formatNumber(value, options)      a number as text

export { DEFAULT_NUMBER_FORMAT } from './numberFormatConfig.js';
export { resolveNumberLocale, checkNumberFormat, formatNumber } from './numberFormatText.js';
