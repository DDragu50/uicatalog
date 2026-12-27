// chartColors.mjs
//
// CHART COLOUR STEPS (ChartColors service, DECISIONS 272). Usage:
//   node tools/chartColors.mjs           writes the steps into design-system.css (between the "chart-steps" markers)
//   node tools/chartColors.mjs --check   checks that the file holds the steps it would write and that they pass the checks
//   node tools/chartColors.mjs --find-orders   chooses the mix orders by perception (copy them into CHART_MIX_ORDERS)
//   node tools/chartColors.mjs --pairs   works out CHART_PAIR_SAFE_COUNTS and CHART_LEVEL_SOURCES (copy them into the config)
// For each source colour of the design system (Primary, Support 1–3, and the Hues red, amber, green, blue) it makes four
// lightness steps in OKLCH (same hue, chroma at most 0.16) for each theme, evenly spread over the widest range in which
// the colour stays clearly visible on the chart surface (at least 1.5:1): the farther apart the steps, the better they
// are told apart in grey-scale and with colour-blind vision. Light theme: darkest first; dark theme: lightest first, so
// step 1 always has the most contrast. WCAG 1.4.11 asks 3:1 only for chart parts that no visible label or value
// explains; that is the chart's job (labels, values or an outline), not the palette's.
// The checks (also run by tests/tools/chartColors.test.mjs) cover every gradient and every mix ChartColors can return:
//   - visible: each colour at least 1.5:1 against the surface of its theme;
//   - grey-scale: neighbouring colours differ by at least 0.08 in OKLCH lightness;
//   - colour-blindness: neighbouring colours differ by at least 0.08 (OKLab distance) with normal vision and under
//     simulated protanopia, deuteranopia and tritanopia (Machado et al. 2009, full severity).
// Two stricter checks (DECISIONS 291), for colours each read on their own (a pie, a legend, the levels of a map):
//   - pairs: for each mix of two sources, how many of its colours (3 to 6) are told apart two by two, every pair and
//     not only neighbours, with normal vision and the three simulations, in both themes (CHART_PAIR_SAFE_COUNTS). In
//     grey-scale alone, two sources tell apart only 3 colours, as the steps of all sources share their lightness;
//   - levels: which sources, with red for "bad", make the 2 to 5 levels of a status map (HeatMap): good steps 2 and 3,
//     a neutral grey, red steps 2 and 1 (CHART_LEVEL_STEPS); every level visible, every two levels told apart, and
//     neighbours apart in grey-scale, in both themes (CHART_LEVEL_SOURCES).

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { CHART_SOURCES, CHART_SOURCE_TOKENS as SOURCE_TOKENS, CHART_MIX_ORDERS, CHART_STEPS, CHART_PAIR_SAFE_COUNTS, CHART_LEVEL_STEPS, CHART_LEVEL_SOURCES } from '../source/components/services/chartColors/chartColorsConfig.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const DESIGN_SYSTEM = path.join(HERE,'..','source','design-system.css');

// The chart surface of each theme.
const SURFACE_TOKENS = { light:'--c-grey-05', dark:'--c-grey-90' };
export const LIMITS = Object.freeze({ visible:1.5, lightness:0.08, distance:0.08 });
const MAX_CHROMA = 0.16;

// --- Colour maths -------------------------------------------------------------------------------------------------
const toLinear = c => c <= 0.04045 ? c / 12.92 : ( ( c + 0.055 ) / 1.055 ) ** 2.4;
const toGamma = c => c <= 0.0031308 ? 12.92 * c : 1.055 * c ** ( 1 / 2.4 ) - 0.055;
const hexToRgb = hex => [ 1, 3, 5 ].map(i => parseInt(hex.slice(i,i + 2),16) / 255);
const rgbToHex = rgb => `#${rgb.map(v => Math.max(0,Math.min(255,Math.round(v * 255))).toString(16).padStart(2,'0')).join('')}`;
function linearToOklab( [ r, g, b ] )
{
    const [ l, m, s ] = [ 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b, 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b,
        0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b ].map(Math.cbrt);
    return [ 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s ];
}
function oklabToLinear( [ L, a, b ] )
{
    const [ l, m, s ] = [ L + 0.3963377774 * a + 0.2158037573 * b, L - 0.1055613458 * a - 0.0638541728 * b, L - 0.0894841775 * a - 1.2914855480 * b ].map(v => v ** 3);
    return [ 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s ];
}
export function hexToOklch( hex )
{
    const [ L, a, b ] = linearToOklab(hexToRgb(hex).map(toLinear));
    return [ L, Math.hypot(a,b), ( Math.atan2(b,a) * 180 / Math.PI + 360 ) % 360 ];
}
// The colour of an OKLCH value, with the chroma lowered until it fits in sRGB.
function oklchToHex( L, C, H )
{
    for ( let chroma = C; ; chroma -= 0.002 )
    {
        const rad = H * Math.PI / 180, linear = oklabToLinear([ L, chroma * Math.cos(rad), chroma * Math.sin(rad) ]);
        if ( linear.every(v => v >= -1e-4 && v <= 1 + 1e-4) || chroma <= 0.001 ) { return rgbToHex(linear.map(v => toGamma(Math.min(1,Math.max(0,v))))); }
    }
}
const luminance = hex => { const [ r, g, b ] = hexToRgb(hex).map(toLinear); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export function contrast( a, b ) { const [ x, y ] = [ luminance(a), luminance(b) ].sort(( p, q ) => q - p); return ( x + 0.05 ) / ( y + 0.05 ); }
const SIMULATIONS =
{
    protanopia:[ [ 0.152286, 1.052583, -0.204868 ], [ 0.114503, 0.786281, 0.099216 ], [ -0.003882, -0.048116, 1.051998 ] ],
    deuteranopia:[ [ 0.367322, 0.860646, -0.227968 ], [ 0.280085, 0.672501, 0.047413 ], [ -0.011820, 0.042940, 0.968881 ] ],
    tritanopia:[ [ 1.255528, -0.076749, -0.178779 ], [ -0.078411, 0.930809, 0.147602 ], [ 0.004733, 0.691367, 0.303900 ] ]
};
// OKLab of a colour as seen with normal vision (kind '') or under a simulated colour-vision deficiency.
function seen( hex, kind )
{
    const linear = hexToRgb(hex).map(toLinear);
    const shown = kind ? SIMULATIONS[kind].map(row => Math.max(0,Math.min(1,row.reduce(( sum, factor, i ) => sum + factor * linear[i],0)))) : linear;
    return linearToOklab(shown);
}
// The smallest distance between two colours over normal vision and the three simulations.
export function smallestDistance( a, b ) { return Math.min(...[ '', 'protanopia', 'deuteranopia', 'tritanopia' ].map(kind => Math.hypot(...seen(a,kind).map(( v, i ) => v - seen(b,kind)[i])))); }
export const lightnessGap = ( a, b ) => Math.abs(hexToOklch(a)[0] - hexToOklch(b)[0]);

// --- Reading design-system.css ------------------------------------------------------------------------------------
// The literal value of a token in the light theme (:root), following var() references.
export function readToken( css, name )
{
    const match = css.match(new RegExp(`${name}:\\s*([^;]+);`));
    if ( !match ) { throw new Error(`${name} not found in design-system.css`); }
    const value = match[1].trim(), reference = value.match(/^var\((--[\w-]+)\)$/);
    return reference ? readToken(css,reference[1]) : value;
}
// The surfaces: light from :root, dark from the [data-theme="dark"] block.
export function readSurfaces( css )
{
    const dark = css.slice(css.indexOf('[data-theme="dark"]'));
    const surface = block => block.match(/--c-surface:\s*var\((--[\w-]+)\)/)[1];
    return { light:readToken(css,surface(css)), dark:readToken(css,surface(dark)) };
}

// --- Making the steps ---------------------------------------------------------------------------------------------
// The four steps of one source colour for a theme.
function makeSteps( hex, surface, theme )
{
    const [ , chromaOfSource, H ] = hexToOklch(hex), C = Math.min(chromaOfSource,MAX_CHROMA);
    const passing = [];
    for ( let L = 0.15; L <= 0.95; L += 0.001 ) { if ( contrast(oklchToHex(L,C,H),surface) >= LIMITS.visible + 0.05 ) { passing.push(L); } }
    let low = Math.min(...passing), high = Math.max(...passing);
    if ( theme === 'light' ) { low = Math.max(low,0.30); high -= 0.005; }
    else { low += 0.005; high = Math.min(high,0.90); }
    const levels = Array.from({ length:CHART_STEPS },( _, i ) => theme === 'light' ? low + ( high - low ) * i / ( CHART_STEPS - 1 ) : high - ( high - low ) * i / ( CHART_STEPS - 1 ));
    return levels.map(L => oklchToHex(L,C,H));
}
// { light:{ SOURCE:[hex × 4] }, dark:{ … } } from the source colours in the file.
export function makePalettes( css )
{
    const surfaces = readSurfaces(css);
    return Object.fromEntries([ 'light', 'dark' ].map(theme => [ theme,
        Object.fromEntries(CHART_SOURCES.map(source => [ source, makeSteps(readToken(css,SOURCE_TOKENS[source]),surfaces[theme],theme) ])) ]));
}
// The token name of a step: SUPPORT_1, 2 → --c-chart-support1-2.
export const stepToken = ( source, step ) => `--c-chart-${source.toLowerCase().replace('_','')}-${step}`;

// The lines written between the markers of a theme.
function stepLines( palette, indent )
{
    return CHART_SOURCES.map(source => indent + palette[source].map(( hex, i ) => `${stepToken(source,i + 1)}: ${hex};`).join('   ')).join('\n');
}
// Replaces the marked blocks of the file with the steps; returns the new text.
export function writeSteps( css, palettes )
{
    return css.replace(/(\/\* chart-steps:(light|dark):start[^\n]*\*\/)[\s\S]*?\n([ \t]*)(\/\* chart-steps:\2:end \*\/)/g,
        ( all, start, theme, indent, end ) => `${start}\n${stepLines(palettes[theme],indent)}\n${indent}${end}`);
}
// The steps as written in the file, per theme ({ light, dark }); for the dark theme, the [data-theme="dark"] block.
export function readSteps( css )
{
    const read = block => Object.fromEntries(CHART_SOURCES.map(source => [ source, Array.from({ length:CHART_STEPS },( _, i ) =>
        ( block.match(new RegExp(`${stepToken(source,i + 1)}:\\s*(#[0-9a-f]{6})`)) ?? [] )[1]) ]));
    return { light:read(css.slice(0,css.indexOf('@media (prefers-color-scheme: dark)'))), dark:read(css.slice(css.indexOf('[data-theme="dark"]'))) };
}

// --- Checking ------------------------------------------------------------------------------------------------------
// Every list ChartColors can return for a theme: each gradient, and each mix of 2–4 different sources in every order.
export function everyList( palette )
{
    const lists = CHART_SOURCES.map(source => ( { name:source, colors:palette[source] } ));
    const orders = ( items, size ) => size === 0 ? [ [] ] : items.flatMap(item => orders(items.filter(other => other !== item),size - 1).map(rest => [ item, ...rest ]));
    for ( const size of [ 2, 3, 4 ] )
    {
        for ( const sources of orders(CHART_SOURCES,size) ) { lists.push({ name:sources.join('+'), colors:CHART_MIX_ORDERS[size].map(( [ which, step ] ) => palette[sources[which]][step]) }); }
    }
    return lists;
}
// The problems of the palettes (empty when every check passes).
export function checkPalettes( palettes, surfaces )
{
    const problems = [];
    for ( const theme of [ 'light', 'dark' ] )
    {
        for ( const source of CHART_SOURCES )
        {
            palettes[theme][source].forEach(( hex, i ) =>
            {
                if ( !/^#[0-9a-f]{6}$/.test(hex ?? '') ) { problems.push(`${theme} ${stepToken(source,i + 1)}: missing`); return; }
                const ratio = contrast(hex,surfaces[theme]);
                if ( ratio < LIMITS.visible ) { problems.push(`${theme} ${stepToken(source,i + 1)} ${hex}: contrast ${ratio.toFixed(2)} < ${LIMITS.visible}:1, too faint on the surface`); }
            });
        }
        if ( problems.length ) { continue; }
        for ( const list of everyList(palettes[theme]) )
        {
            list.colors.slice(1).forEach(( hex, i ) =>
            {
                const before = list.colors[i];
                if ( lightnessGap(before,hex) < LIMITS.lightness ) { problems.push(`${theme} ${list.name}: ${before} and ${hex} too close in grey-scale`); }
                if ( smallestDistance(before,hex) < LIMITS.distance ) { problems.push(`${theme} ${list.name}: ${before} and ${hex} too close for colour-blind vision`); }
            });
        }
    }
    return problems;
}

// --- Telling every colour apart (pairs and levels) ----------------------------------------------------------------
const toldApart = ( a, b ) => smallestDistance(a,b) >= LIMITS.distance;
// The most colours (1–6) of the mix of two sources a and b, in either order, told apart two by two in both themes.
export function pairSafeCount( palettes, a, b )
{
    let most = CHART_MIX_ORDERS[2].length;
    for ( const theme of [ 'light', 'dark' ] )
    {
        for ( const [ first, second ] of [ [ a, b ], [ b, a ] ] )
        {
            const list = CHART_MIX_ORDERS[2].map(( [ which, step ] ) => palettes[theme][[ first, second ][which]][step]);
            let n = 1;
            while ( n < list.length && list.slice(0,n).every(color => toldApart(color,list[n])) ) { n += 1; }
            most = Math.min(most,n);
        }
    }
    return most;
}
// Every pair of two sources ('A+B', in CHART_SOURCES order) with its safe count.
export function pairSafeCounts( palettes )
{
    return Object.fromEntries(CHART_SOURCES.flatMap(( a, i ) => CHART_SOURCES.slice(i + 1).map(b => [ `${a}+${b}`, pairSafeCount(palettes,a,b) ])));
}
// The neutral level of a status map, per theme (design-system.css, --c-chart-neutral).
export function readNeutral( css )
{
    const dark = css.slice(css.indexOf('[data-theme="dark"]'));
    return { light:readToken(css,'--c-chart-neutral'), dark:dark.match(/--c-chart-neutral:\s*(#[0-9a-f]{6})/)[1] };
}
// The colours of 2 to 5 levels with source as "good" and red as "bad" (CHART_LEVEL_STEPS), best first.
export function levelColors( palette, neutral, source, count )
{
    const [ good, rather ] = CHART_LEVEL_STEPS.good.map(step => palette[source][step]), [ worst, bad ] = CHART_LEVEL_STEPS.bad.map(step => palette.RED[step]);
    return { 2:[ good, worst ], 3:[ good, neutral, worst ], 4:[ good, rather, bad, worst ], 5:[ good, rather, neutral, bad, worst ] }[count];
}
// Whether a source passes as "good" with red as "bad" for 2 to 5 levels in both themes.
export function levelSourcePasses( palettes, surfaces, neutral, source )
{
    return [ 'light', 'dark' ].every(theme => [ 2, 3, 4, 5 ].every(count =>
    {
        const list = levelColors(palettes[theme],neutral[theme],source,count);
        return list.every(color => contrast(color,surfaces[theme]) >= LIMITS.visible)
            && list.every(( a, x ) => list.every(( b, y ) => y <= x || ( toldApart(a,b) && ( y - x !== 1 || lightnessGap(a,b) >= LIMITS.lightness ) )));
    }));
}
// The sources that pass as "good" with red (red itself excluded).
export function levelSources( palettes, surfaces, neutral )
{
    return CHART_SOURCES.filter(source => source !== 'RED' && levelSourcePasses(palettes,surfaces,neutral,source));
}

// --- Choosing the mix orders -------------------------------------------------------------------------------------
// How far apart two neighbours are seen: the smaller of the lightness gap (grey-scale) and the colour distance over normal
// vision and the three simulations; both must reach their limit, so each is divided by its limit.
const perceived = ( a, b ) => Math.min(lightnessGap(a,b) / LIMITS.lightness,smallestDistance(a,b) / LIMITS.distance);
// For a mix of k sources, the order of `length` colours (source position, step) whose worst neighbour pair, over every
// choice of sources in both themes, is seen as far apart as possible. Returns { order, worst } (worst ≥ 1 passes).
export function findMixOrder( palettes, k, length )
{
    const colors = [ ...new Set([ 'light', 'dark' ].flatMap(theme => Object.values(palettes[theme]).flat())) ];
    const score = new Map(colors.flatMap(a => colors.map(b => [ `${a}${b}`, perceived(a,b) ])));
    const orders = ( items, size ) => size === 0 ? [ [] ] : items.flatMap(item => orders(items.filter(other => other !== item),size - 1).map(rest => [ item, ...rest ]));
    const choices = orders(CHART_SOURCES,k);
    const positions = Array.from({ length },( _, p ) => p % k), uses = Array.from({ length:k },( _, s ) => positions.filter(p => p === s).length);
    const stepOrders = size => orders(Array.from({ length:CHART_STEPS },( _, i ) => i),size);
    let best = { order:null, worst:-1 };
    const pick = ( s, chosen ) =>
    {
        if ( s === k )
        {
            const next = chosen.map(list => [ ...list ]), order = positions.map(source => [ source, next[source].shift() ]);
            let worst = Infinity;
            for ( const theme of [ 'light', 'dark' ] )
            {
                for ( const sources of choices )
                {
                    const list = order.map(( [ which, step ] ) => palettes[theme][sources[which]][step]);
                    for ( let i = 1; i < list.length && worst > best.worst; i++ ) { worst = Math.min(worst,score.get(`${list[i - 1]}${list[i]}`)); }
                    if ( worst <= best.worst ) { return; }
                }
            }
            best = { order, worst };
            return;
        }
        for ( const steps of stepOrders(uses[s]) ) { pick(s + 1,[ ...chosen, steps ]); }
    };
    pick(0,[]);
    return best;
}

// --- Command line --------------------------------------------------------------------------------------------------
if ( process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url) )
{
    const css = readFileSync(DESIGN_SYSTEM,'utf8'), palettes = makePalettes(css), surfaces = readSurfaces(css);
    const problems = checkPalettes(palettes,surfaces);
    if ( process.argv.includes('--find-orders') )
    {
        for ( const k of [ 2, 3, 4 ] )
        {
            for ( const length of [ 6, 5, 4 ] )
            {
                const { order, worst } = findMixOrder(palettes,k,length);
                console.log(`  ${k} sources, ${length} colours: ${worst >= 1 ? 'passes' : 'fails'} (worst neighbour ${worst.toFixed(2)} × the limit) ${JSON.stringify(order)}`);
                if ( worst >= 1 ) { break; }
            }
        }
        process.exit(0);
    }
    const neutral = readNeutral(css), counts = pairSafeCounts(palettes), levels = levelSources(palettes,surfaces,neutral);
    if ( process.argv.includes('--pairs') )
    {
        console.log(`  CHART_PAIR_SAFE_COUNTS ${JSON.stringify(counts)}`);
        console.log(`  CHART_LEVEL_SOURCES ${JSON.stringify(levels)}`);
        process.exit(0);
    }
    if ( process.argv.includes('--check') )
    {
        const written = readSteps(css);
        if ( JSON.stringify(counts) !== JSON.stringify(CHART_PAIR_SAFE_COUNTS) ) { problems.push('CHART_PAIR_SAFE_COUNTS is not up to date (run node tools/chartColors.mjs --pairs)'); }
        if ( JSON.stringify(levels) !== JSON.stringify(CHART_LEVEL_SOURCES) ) { problems.push('CHART_LEVEL_SOURCES is not up to date (run node tools/chartColors.mjs --pairs)'); }
        const differ = [ 'light', 'dark' ].flatMap(theme => CHART_SOURCES.filter(source => written[theme][source].join() !== palettes[theme][source].join()).map(source => `${theme} ${source}`));
        differ.forEach(item => console.log(`  not up to date: ${item} (run node tools/chartColors.mjs)`));
        problems.forEach(problem => console.log(`  ${problem}`));
        console.log(differ.length || problems.length ? '  Chart colour steps: problems found.' : `  Chart colour steps: ${everyList(palettes.light).length * 2} lists checked, no findings.`);
        process.exit(differ.length || problems.length ? 1 : 0);
    }
    if ( problems.length ) { problems.forEach(problem => console.log(`  ${problem}`)); console.log('  Not written: the steps do not pass the checks.'); process.exit(1); }
    writeFileSync(DESIGN_SYSTEM,writeSteps(css,palettes));
    console.log(`  Written: ${CHART_SOURCES.length} × ${CHART_STEPS} steps per theme into design-system.css; ${everyList(palettes.light).length * 2} lists checked.`);
}
