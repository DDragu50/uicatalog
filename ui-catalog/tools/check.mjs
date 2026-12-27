// check.mjs
//
// STATIC CHECKS. No browser, a few seconds. Usage: node tools/check.mjs [component …]
// For the whole library (tools/structure.mjs, guidelines §19): groups and group.json, unique names and CSS prefixes, the
// file set of each kind, imports through xIndex.js with the allowed paths and layers, no circles.
// Per component:
//   files       the README Files table lists every code and document file of the folder (.js, .css, .md); no console
//               calls outside xErrors.js
//   labels      every catalog label is used in the code; every label the code reports is in the catalog;
//               README Errors tables and catalog list the same labels with the same severity
//   tokens      every token used by the stylesheet exists in design-system.css and is listed in the Styling contract
//   values      the stylesheet writes no raw design values: no lengths (px, rem, em, vh, vw…) except 0, 100vh and 100vw;
//               no z-index numbers, durations or colour literals; no primitive colours (--c-<hue>-<n>; the chart slots --c-chart-<n> are roles); @media and
//               @container conditions use only the breakpoints of design-system.css (30rem, 36rem, 48rem)
//   README      tables have the same number of cells per row; Business analysis lines start with an allowed actor and
//               verb and carry a code (<!-- BA-07 -->), codes are unique
//   permanence  labels and codes published by an earlier release still exist (tests/published.json)
// Exit code 1 when there are findings.

import { readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { findStructureIssues } from './structure.mjs';
import { componentDir, listComponents, readComponentFile, readmeSection, readTables, readCatalog, readReadmeErrors, readBusinessAnalysis, readDesignTokens, readRegistry, printFindings } from './lib.mjs';

const VERBS =
{
    User:'clicks taps presses types pastes selects changes drags hovers leaves',
    Component:'displays hides opens closes selects clears ticks unticks marks adds removes moves sorts changes adapts wraps shortens scrolls keeps checks prevents disables asks requests reports sends submits resets applies announces exposes',
    App:'provides performs stores sends opens adds changes marks disables forbids decides',
    Consumer:'chooses provides enables disables adds'
};

// Returns the JavaScript of a component except its error catalog.
function codeOf( name )
{
    return readdirSync(componentDir(name)).filter(file => file.endsWith('.js') && !file.endsWith('Errors.js')).map(file => readComponentFile(name,file.slice(name.length))).join('\n');
}

// File roles: the README Files table, console calls (the file set and imports: structure.mjs).
function checkFiles( name, readme = '' )
{
    const findings = [];
    const listed = new Set([ ...readmeSection(readme,'Files').matchAll(/^\|\s*`([^`]+)`/gm) ].map(match => match[1]));
    readdirSync(componentDir(name)).filter(file => /\.(js|css|md)$/.test(file) && file !== `${name}README.md` && !listed.has(file))
        .forEach(file => findings.push(`${file} is not listed in the README Files table`));
    for ( const file of readdirSync(componentDir(name)).filter(file => file.endsWith('.js')) )
    {
        const text = readComponentFile(name,file.slice(name.length));
        if ( !file.endsWith('Errors.js') && /console\.(log|warn|error|info)\(/.test(text) ) { findings.push(`${file} writes to the console directly; report through the error catalog`); }
    }
    return findings;
}

// Error labels: catalog, code and README agree.
function checkLabels( name, readme )
{
    const findings = [];
    const catalog = readCatalog(name);
    const code = `${codeOf(name)}\n${readComponentFile(name,'Errors.js').split('\n').filter(line => !/errorLabel\s*:/.test(line)).join('\n')}`;
    const known = new Set(catalog.map(entry => entry.label));
    // A retired label stays in the catalog and the README but is no longer reported.
    catalog.filter(entry => !entry.retired && !code.includes(`'${entry.label}'`) && !new RegExp(`\\.${entry.label}\\b`).test(code)).forEach(entry => findings.push(`label ${entry.label} is in the catalog but not used by the code`));
    catalog.filter(entry => entry.retired && ( code.includes(`'${entry.label}'`) || new RegExp(`\\.${entry.label}\\b`).test(code) )).forEach(entry => findings.push(`label ${entry.label} is retired but still used by the code`));
    const reported = new Set([ ...code.matchAll(/report\w*\(\s*'([A-Z][A-Z0-9_]+)'/g), ...code.matchAll(/errorLabel\s*:\s*'([A-Z][A-Z0-9_]+)'/g) ].map(match => match[1]));
    [ ...reported ].filter(label => !known.has(label)).forEach(label => findings.push(`label ${label} is used by the code but not in the catalog`));
    const documented = readReadmeErrors(readme);
    const documentedLabels = new Set(documented.map(entry => entry.label));
    catalog.filter(entry => !documentedLabels.has(entry.label)).forEach(entry => findings.push(`label ${entry.label} is in the catalog but not in the README Errors section`));
    // Only table rows claim a label; a word in capitals inside a sentence may be an option value.
    [ ...new Set(documented.filter(entry => !entry.prose).map(entry => entry.label)) ].filter(label => !known.has(label)).forEach(label => findings.push(`label ${label} is in the README Errors section but not in the catalog`));
    documented.filter(entry => entry.severity && known.has(entry.label)).forEach(entry =>
    {
        const severities = catalog.filter(item => item.label === entry.label).map(item => item.severity);
        if ( !severities.includes(entry.severity) ) { findings.push(`label ${entry.label}: README severity "${entry.severity}", catalog "${severities.join('/')}"`); }
    });
    return findings;
}

// Tokens: exist in the design system and are listed in the Styling contract (both ways).
function checkTokens( name, readme, tokens )
{
    const css = readComponentFile(name,'.css').replace(/\/\*[\s\S]*?\*\//g,'');   // comments are not rules
    // Custom properties set by the component itself (--ui-…) are its own variables, not design tokens.
    const used = new Set([ ...css.matchAll(/var\((--[a-z0-9-]+)/g) ].map(match => match[1]).filter(token => !token.startsWith('--ui-')));
    const contract = readmeSection(readme,'Styling contract').split('**Set by the component')[0].split('**Used by the code')[0];
    const listed = new Set([ ...contract.matchAll(/`(--[a-z0-9-]+)`/g) ].map(match => match[1]).filter(token => !token.startsWith('--ui-')));
    return [
        ...[ ...used ].filter(token => !tokens.has(token)).map(token => `token ${token} is used by the stylesheet but not defined in design-system.css`),
        ...[ ...used ].filter(token => !listed.has(token)).map(token => `token ${token} is used by the stylesheet but not in the Styling contract`),
        ...[ ...listed ].filter(token => !used.has(token)).map(token => `token ${token} is in the Styling contract but not used by the stylesheet`)
    ];
}

const BREAKPOINTS = new Set([ '30rem', '36rem', '48rem' ]);

// Raw design values in a component stylesheet (design-system.css: roles and scales instead).
function checkValues( name )
{
    const findings = [];
    const css = readComponentFile(name,'.css').replace(/\/\*[\s\S]*?\*\//g,'');
    for ( const match of css.matchAll(/@(?:media|container)[^{]*\{/g) )
    {
        for ( const width of match[0].matchAll(/(\d*\.?\d+)(px|rem|em)/g) ) { if ( !BREAKPOINTS.has(width[0]) ) { findings.push(`breakpoint ${width[0]} is not one of ${[ ...BREAKPOINTS ].join(', ')}`); } }
    }
    const rules = css.replace(/@(?:media|container)[^{]*\{/g,'{');
    const raw = new Set();
    for ( const match of rules.matchAll(/(?<![\w.#-])(-?\d*\.?\d+)(px|rem|em|ex|ch|vh|vw|vmin|vmax|pt|cm|mm|in)\b/g) )
    {
        if ( Number(match[1]) === 0 || [ '100vh', '100vw' ].includes(match[0]) ) { continue; }
        raw.add(match[0]);
    }
    raw.forEach(value => findings.push(`raw value ${value}: use a role or a scale step of design-system.css`));
    if ( /z-index\s*:\s*-?\d/.test(rules) ) { findings.push('z-index with a number: use a layering role (--z-…)'); }
    for ( const match of rules.matchAll(/(?<![\w.-])(\d*\.?\d+)(ms|s)\b/g) ) { findings.push(`raw duration ${match[0]}: use a motion token`); }
    if ( /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|lab)\(/.test(rules) ) { findings.push('colour literal: use a colour role (--c-…)'); }
    for ( const match of new Set([ ...rules.matchAll(/var\((--c-(?!chart-|support-)[a-z]+-\d+)\)/g) ].map(item => item[1])) ) { findings.push(`primitive colour ${match}: use a colour role`); }
    return findings;
}

// Returns whether an "Applies when" cell follows the fixed form (guidelines, Configuration table): "Always", or terms
// joined by " + " (or ", not"), each made only of code tokens, "not", "and", "or", commas and brackets.
function isFormalCondition( text )
{
    const clean = String(text ?? '').trim();
    if ( /^always$/i.test(clean) ) { return true; }
    return clean !== '' && clean.split(/\s\+\s|,\s+(?=not\s)/i).every(part => /`[^`]+`/.test(part)
        && part.replace(/`[^`]+`/g,'').replace(/^\s*not\s/i,'').replace(/\b(and|or)\b/gi,'').replace(/[\s,()]/g,'') === '');
}

// README: table shape, "Applies when" form, Business analysis wording and codes.
function checkReadme( readme )
{
    const findings = [];
    readTables(readme).filter(table => table[0].includes('Applies when')).forEach(table =>
    {
        const column = table[0].indexOf('Applies when');
        table.slice(1).forEach(row => { if ( row[column] !== undefined && !/^-+$/.test(row[column].trim()) && !isFormalCondition(row[column]) ) { findings.push(`"Applies when" of ${row[0]} is not in the fixed form (guidelines, Configuration table): "${row[column].slice(0,60)}"`); } });
    });
    readTables(readme).forEach(table => { const size = table[0].length; table.forEach(( row, index ) => { if ( row.length !== size ) { findings.push(`table "${table[0].join(' | ').slice(0,50)}…" row ${index + 1} has ${row.length} cells, expected ${size}`); } }); });
    const lines = readBusinessAnalysis(readme), seen = new Set();
    lines.forEach(line =>
    {
        if ( !VERBS[line.actor]?.split(' ').includes(line.verb) ) { findings.push(`Business analysis wording: "${line.text.slice(0,70)}"`); }
        if ( !line.code ) { findings.push(`Business analysis line without a code: "${line.text.slice(0,70)}"`); }
        else if ( seen.has(line.code) ) { findings.push(`Business analysis code ${line.code} is used twice`); }
        seen.add(line.code);
    });
    return findings;
}

// Permanence: labels and codes of the last release still exist.
function checkPermanence( name, readme, registry )
{
    const published = registry?.components?.[name];
    if ( !published ) { return []; }
    const labels = new Set(readCatalog(name).map(entry => entry.label));
    const codes = new Set(readBusinessAnalysis(readme).map(line => line.code));
    return [
        ...published.labels.filter(label => !labels.has(label)).map(label => `label ${label} was published in ${registry.version} and is now missing (labels are retired, never renamed or removed)`),
        ...published.codes.filter(code => !codes.has(code)).map(code => `code ${code} was published in ${registry.version} and is now missing (codes are permanent)`)
    ];
}

// Runs every check on the given components and returns the number of findings.
export function runChecks( names = listComponents() )
{
    const tokens = readDesignTokens(), registry = readRegistry(), findings = {}, structure = findStructureIssues();
    // Findings of groups and of the whole library are shown first, also when only some components are checked.
    Object.entries(structure.findings).filter(( [ key ] ) => !structure.components.some(component => component.name === key)).forEach(( [ key, list ] ) => { findings[key] = list; });
    for ( const name of names )
    {
        const readme = readComponentFile(name,'README.md');
        findings[name] = [ ...( structure.findings[name] ?? [] ), ...checkFiles(name,readme), ...checkLabels(name,readme), ...checkTokens(name,readme,tokens), ...checkValues(name), ...checkReadme(readme), ...checkPermanence(name,readme,registry) ];
    }
    return { total:printFindings(`Static checks (${names.length} components)`,findings), findings };
}

if ( import.meta.url === pathToFileURL(process.argv[1]).href )
{
    const { total } = runChecks(process.argv.slice(2).length ? process.argv.slice(2) : undefined);
    process.exitCode = total ? 1 : 0;
}
