// chartColorsPalette.js
//
// PURE FUNCTIONS. Choosing and reading colour tokens. No DOM access, no state; the arguments are never changed.

import { CHART_MONO_COLORS, CHART_COLORS, CHART_MAX_COLORS, CHART_MONO_MAX, CHART_SOURCES, CHART_STEPS, CHART_GRADIENTS, CHART_MIX_ORDERS, CHART_PAIR_SAFE_COUNTS, CHART_LEVEL_STEPS, CHART_LEVEL_SOURCES } from './chartColorsConfig.js';
import { reportChartColorsIssue } from './chartColorsErrors.js';

// Reads options.from: null for the default palette, else the list of sources (one source: its gradient; 2–4: a mix).
// An unknown source, a repeated one, or more than 4 give INVALID_OPTION and the default palette.
function readSources( from )
{
    if ( from === undefined || from === null || from === '' ) { return null; }
    const list = ( Array.isArray(from) ? from : [ from ] ).map(source => String(source).trim().toUpperCase().replace(/[\s-]+/g,'_'));
    if ( list.length >= 1 && list.length <= 4 && new Set(list).size === list.length && list.every(source => CHART_SOURCES.includes(source)) ) { return list; }
    reportChartColorsIssue('INVALID_OPTION',{ value:JSON.stringify(from), allowed:CHART_SOURCES.join(', ') });
    return null;
}

// Returns the colour tokens for a number of series (a new, frozen list of that length).
//   - Without options.from: the default palette, the Support 1 steps for 1 to 3 series, Support 1 and Support 3 steps
//     alternating for 4 to 6.
//   - options.from one source ('SUPPORT_2'): its gradient, up to 4 colours, most contrast first.
//   - options.from 2 to 4 sources ([ 'SUPPORT_1', 'GREEN' ]): their steps mixed in the checked order (CHART_MIX_ORDERS),
//     up to 6 colours.
// A count that is not a whole number from 1 to the most is brought into that range with an INVALID_COUNT warning.
export function chartPalette( count, { from } = {} )
{
    const sources = readSources(from);
    const most = !sources ? CHART_MAX_COLORS : sources.length === 1 ? CHART_STEPS : CHART_MIX_ORDERS[sources.length].length;
    let wanted = Number(count);
    if ( !Number.isInteger(wanted) || wanted < 1 || wanted > most )
    {
        const corrected = Number.isFinite(wanted) ? Math.min(most,Math.max(1,Math.round(wanted))) : 1;
        reportChartColorsIssue('INVALID_COUNT',{ value:String(count), max:most, fallback:corrected });
        wanted = corrected;
    }
    if ( !sources ) { return Object.freeze(( wanted <= CHART_MONO_MAX ? CHART_MONO_COLORS : CHART_COLORS ).slice(0,wanted)); }
    if ( sources.length === 1 ) { return Object.freeze(CHART_GRADIENTS[sources[0]].slice(0,wanted)); }
    return Object.freeze(CHART_MIX_ORDERS[sources.length].slice(0,wanted).map(( [ which, step ] ) => CHART_GRADIENTS[sources[which]][step]));
}

// Returns how many colours of chartPalette(count, { from }) every reader tells apart two by two (each colour read on its
// own, as in a pie or a legend): the default palette 6, one source 4 (its steps), two sources CHART_PAIR_SAFE_COUNTS
// (3 or 6). Three or four sources: null (their neighbours are checked, not every pair). An invalid from: as the default.
export function chartSafeCount( from )
{
    const list = from === undefined || from === null || from === '' ? null : ( Array.isArray(from) ? from : [ from ] ).map(source => String(source).trim().toUpperCase().replace(/[\s-]+/g,'_'));
    if ( !list || !list.every(source => CHART_SOURCES.includes(source)) || new Set(list).size !== list.length || list.length > 4 ) { return CHART_MAX_COLORS; }
    if ( list.length === 1 ) { return CHART_STEPS; }
    if ( list.length === 2 ) { return CHART_PAIR_SAFE_COUNTS[[ ...list ].sort(( a, b ) => CHART_SOURCES.indexOf(a) - CHART_SOURCES.indexOf(b)).join('+')]; }
    return null;
}

// Returns the colours of a status scale (best to worst) with source as "good" and red as "bad": { good:[ best, rather
// good ], bad:[ worst, rather bad ] } as token names (frozen); the neutral middle is --c-chart-neutral. Only the sources
// of CHART_LEVEL_SOURCES pass the checks with red; any other gives INVALID_LEVEL_SOURCE and null (keep the default).
export function chartLevelColors( source )
{
    const name = String(source ?? '').trim().toUpperCase().replace(/[\s-]+/g,'_');
    if ( !CHART_LEVEL_SOURCES.includes(name) ) { reportChartColorsIssue('INVALID_LEVEL_SOURCE',{ value:String(source), allowed:CHART_LEVEL_SOURCES.join(', ') }); return null; }
    return Object.freeze({ good:Object.freeze(CHART_LEVEL_STEPS.good.map(step => CHART_GRADIENTS[name][step])), bad:Object.freeze(CHART_LEVEL_STEPS.bad.map(step => CHART_GRADIENTS.RED[step])) });
}

// Reads a consumer's own colour list: token names ('--c-chart-1') or the same in var() ('var(--c-chart-1)'), between
// limits.min and limits.max entries (2 and 6 by default). Returns a new, frozen list of token names, or null when the
// list is not valid; the calling component reports it with its own label (for example INVALID_OPTION) and uses its default.
export function parseColorTokens( colors, { min = 2, max = CHART_MAX_COLORS } = {} )
{
    if ( !Array.isArray(colors) ) { return null; }
    const list = colors.map(color => String(color).trim().replace(/^var\((--[\w-]+)\)$/,'$1'));
    return list.length >= min && list.length <= max && list.every(color => /^--[\w-]+$/.test(color)) ? Object.freeze(list) : null;
}
