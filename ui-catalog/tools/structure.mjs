// structure.mjs
//
// STRUCTURE CHECKS (guidelines §19): how components are placed and how they use each other. Part of check.mjs;
// a source folder can be given, so the tests (tests/tools/) check small libraries of their own.
//   groups      every group folder has a valid group.json (label, description, uses: existing groups, not itself);
//               group names are one lowercase word; the groups never use each other in a circle
//   names       a component name is unique in all groups, also when capitals are ignored; so is its CSS prefix
//   files       the file set of the kind: visual (eight files) or service (no HTML.js, no stylesheet)
//   imports     another component only through its xIndex.js, also with import(); between two grouped components only
//               '../x/xIndex.js' (same group) or '../../group/x/xIndex.js'; only groups the own group may use
//               (checked once both are in groups); no circle between components
// Returns findings per key (a component name, "group <name>" or "library") and the graph of the components each one uses.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { SOURCE, GROUPED, findComponents } from './lib.mjs';

const VISUAL_FILES = [ 'Index.js', 'Config.js', 'Component.js', 'HTML.js', 'Errors.js', '.css', 'README.md', 'TESTS.md' ];
const SERVICE_FILES = [ 'Index.js', 'Config.js', 'Errors.js', 'README.md', 'TESTS.md' ];
const SERVICE_FORBIDDEN = [ 'HTML.js', '.css' ];
const GROUP_NAME = /^[a-z][a-z0-9]*$/;
// CSS prefixes kept from before the rule "full name in kebab-case" (guidelines §19.6).
const KEPT_PREFIXES = { sideNavigation:'ui-side-nav', topNavigation:'ui-top-nav' };

const kebab = name => name.replace(/([a-z0-9])([A-Z])/g,'$1-$2').toLowerCase();   // textArea → text-area, KPIcard → kpicard

// Returns the CSS prefix of a visual component: ui-<kebab name>, or its kept short prefix.
export function cssPrefix( name )
{
    return KEPT_PREFIXES[name] ?? `ui-${kebab(name)}`;
}

// Returns the group folders and their group.json: [{ name, dir, config, problem }].
function readGroups( source )
{
    const base = join(source,GROUPED);
    if ( !existsSync(base) ) { return []; }
    return readdirSync(base).filter(name => statSync(join(base,name)).isDirectory()).sort().map(name =>
    {
        const file = join(base,name,'group.json');
        if ( !existsSync(file) ) { return { name, config:null, problem:'has no group.json' }; }
        try { return { name, config:JSON.parse(readFileSync(file,'utf8')), problem:'' }; }
        catch ( error ) { return { name, config:null, problem:`group.json is not valid JSON (${error.message})` }; }
    });
}

// Returns the imports of other files in a component's JavaScript: [{ file, spec, dynamic }].
function readImports( component )
{
    const found = [];
    for ( const file of readdirSync(component.dir).filter(entry => entry.endsWith('.js')) )
    {
        const text = readFileSync(join(component.dir,file),'utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'');
        const statements = [ ...text.matchAll(/^\s*(?:import|export)\b[^'"`;]*?\bfrom\s*'([^']+)'/gm), ...text.matchAll(/^\s*import\s*'([^']+)'/gm) ];
        statements.forEach(match => found.push({ file, spec:match[1], dynamic:false }));
        [ ...text.matchAll(/\bimport\s*\(\s*'([^']+)'\s*\)/g) ].forEach(match => found.push({ file, spec:match[1], dynamic:true }));
    }
    return found;
}

// Returns every circle in a graph { node:[ nodes ] }, each once, as a list of nodes.
function findCircles( graph )
{
    const circles = [], seen = new Set(), state = new Map();
    const visit = ( node, trail ) =>
    {
        state.set(node,'open');
        for ( const next of graph[node] ?? [] )
        {
            if ( state.get(next) === 'open' )
            {
                const circle = trail.slice(trail.indexOf(next));
                const key = [ ...circle ].sort().join(' ');
                if ( !seen.has(key) ) { seen.add(key); circles.push([ ...circle, next ]); }
            }
            else if ( !state.has(next) ) { visit(next,[ ...trail, next ]); }
        }
        state.set(node,'done');
    };
    Object.keys(graph).sort().forEach(node => { if ( !state.has(node) ) { visit(node,[ node ]); } });
    return circles;
}

// Runs the structure checks on a source folder; returns { findings, components, groups }.
export function findStructureIssues( source = SOURCE )
{
    const findings = {}, report = ( key, text ) => ( findings[key] ??= [] ).push(text);
    const components = findComponents(source), groups = readGroups(source);

    // Groups and their declared uses.
    const groupNames = new Set(groups.map(group => group.name)), uses = {};
    for ( const group of groups )
    {
        const key = `group ${group.name}`;
        if ( !GROUP_NAME.test(group.name) ) { report(key,'the name must be one lowercase word (letters and digits, no underscore)'); }
        if ( group.problem ) { report(key,group.problem); uses[group.name] = []; continue; }
        const { label, description, uses:list } = group.config ?? {};
        if ( typeof label !== 'string' || !label.trim() ) { report(key,'group.json needs a "label" (text)'); }
        if ( typeof description !== 'string' || !description.trim() ) { report(key,'group.json needs a "description" (text)'); }
        if ( !Array.isArray(list) || list.some(item => typeof item !== 'string') ) { report(key,'group.json needs "uses": a list of group names ([] for none)'); uses[group.name] = []; continue; }
        list.filter(item => !groupNames.has(item)).forEach(item => report(key,`uses "${item}", which is not a group folder`));
        if ( list.includes(group.name) ) { report(key,'lists itself in "uses"'); }
        list.filter(( item, index ) => list.indexOf(item) !== index).forEach(item => report(key,`lists "${item}" twice in "uses"`));
        uses[group.name] = list.filter(item => groupNames.has(item) && item !== group.name);
    }
    findCircles(uses).forEach(circle => report('library',`the groups use each other in a circle: ${circle.join(' → ')}`));

    // Names and CSS prefixes.
    const byLowerName = new Map(), byPrefix = new Map();
    for ( const component of components )
    {
        const where = component.group ? `${component.group}/${component.name}` : component.path;
        const lower = component.name.toLowerCase();
        if ( byLowerName.has(lower) ) { report(component.name,`the name is also used by ${byLowerName.get(lower)}`); } else { byLowerName.set(lower,where); }
        if ( component.kind !== 'visual' ) { continue; }
        const prefix = cssPrefix(component.name);
        if ( byPrefix.has(prefix) && byPrefix.get(prefix) !== component.name ) { report(component.name,`the CSS prefix ${prefix} is also used by ${byPrefix.get(prefix)}`); } else { byPrefix.set(prefix,component.name); }
        const css = join(component.dir,`${component.name}.css`);
        if ( existsSync(css) && !new RegExp(`\\.${prefix}(?![\\w])`).test(readFileSync(css,'utf8')) ) { report(component.name,`the stylesheet uses no class with its CSS prefix .${prefix}`); }
    }

    // Files of the kind.
    for ( const component of components )
    {
        const has = suffix => existsSync(join(component.dir,`${component.name}${suffix}`));
        if ( component.kind === 'service' )
        {
            SERVICE_FILES.filter(suffix => !has(suffix)).forEach(suffix => report(component.name,`missing file ${component.name}${suffix} (service)`));
            SERVICE_FORBIDDEN.filter(has).forEach(suffix => report(component.name,`${component.name}${suffix} is not allowed in a service: a service displays nothing`));
            const own = readdirSync(component.dir).filter(file => file.endsWith('.js') && ![ 'Index.js', 'Config.js', 'Errors.js' ].some(suffix => file === `${component.name}${suffix}`));
            if ( !own.length ) { report(component.name,'a service needs at least one file with its code besides xIndex.js, xConfig.js and xErrors.js'); }
        }
        else { VISUAL_FILES.filter(suffix => !has(suffix)).forEach(suffix => report(component.name,`missing file ${component.name}${suffix}`)); }
    }

    // Imports between components.
    const ownerOf = file => components.find(component => file.startsWith(component.dir + sep));
    const graph = {};
    for ( const component of components )
    {
        graph[component.name] ??= [];
        for ( const { file, spec, dynamic } of readImports(component) )
        {
            if ( !spec.startsWith('.') ) { report(component.name,`${file} imports "${spec}": only files of the library, by a relative path`); continue; }
            const target = resolve(component.dir,spec), owner = ownerOf(target);
            const how = dynamic ? 'loads with import()' : 'imports';
            if ( owner === component ) { continue; }
            if ( !owner ) { report(component.name,`${file} ${how} "${spec}", which is not a file of a component`); continue; }
            if ( target !== join(owner.dir,`${owner.name}Index.js`) ) { report(component.name,`${file} ${how} ${owner.name}/${target.split(sep).pop()}; use ${owner.name}Index.js`); continue; }
            graph[component.name].push(owner.name);
            if ( !component.group || !owner.group ) { continue; }   // a component not yet in a group: layers are checked after the move
            const expected = owner.group === component.group ? `../${owner.name}/${owner.name}Index.js` : `../../${owner.group}/${owner.name}/${owner.name}Index.js`;
            if ( spec !== expected ) { report(component.name,`${file} ${how} "${spec}"; write "${expected}"`); }
            if ( owner.group !== component.group && !( uses[component.group] ?? [] ).includes(owner.group) )
            {
                report(component.name,`${file} ${how} ${owner.name} (group ${owner.group}), but group ${component.group} may not use group ${owner.group} (group.json "uses")`);
            }
        }
        graph[component.name] = [ ...new Set(graph[component.name]) ].sort();
    }
    findCircles(graph).forEach(circle => report('library',`components use each other in a circle: ${circle.join(' → ')}`));
    return { findings, components, groups, graph };
}

