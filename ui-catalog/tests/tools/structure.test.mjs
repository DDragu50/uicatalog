// structure.test.mjs
//
// TESTS OF THE STRUCTURE CHECKS (tools/structure.mjs) and of the discovery of components (tools/lib.mjs), in both folder
// layouts (guidelines §19). Each test builds a small library of its own in a temporary folder.
// Usage: npm run test:tools (Node's own test runner, no browser).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findComponents } from '../../tools/lib.mjs';
import { findStructureIssues } from '../../tools/structure.mjs';

const VISUAL = [ 'Index.js', 'Config.js', 'Component.js', 'HTML.js', 'Errors.js', '.css', 'README.md', 'TESTS.md' ];
const SERVICE = [ 'Index.js', 'Config.js', 'Errors.js', 'Format.js', 'README.md', 'TESTS.md' ];
const kebab = name => name.replace(/([a-z0-9])([A-Z])/g,'$1-$2').toLowerCase();

// Builds a library: { groups:{ name:{ uses } | 'NONE' | 'BROKEN' }, components:[ { name, group?, kind?, imports?, without?, extra? } ] }.
// imports: import paths written in xIndex.js ('import(…)' for an optional one); without: suffixes left out; extra: more suffixes.
// Returns the source folder; the temporary folder is removed after the test.
function library( t, { groups = {}, components = [] } )
{
    const root = mkdtempSync(join(tmpdir(),'ui-structure-')), source = join(root,'source');
    t.after(() => rmSync(root,{ recursive:true, force:true }));
    for ( const [ name, group ] of Object.entries(groups) )
    {
        const dir = join(source,'components',name);
        mkdirSync(dir,{ recursive:true });
        if ( group === 'NONE' ) { continue; }
        writeFileSync(join(dir,'group.json'),group === 'BROKEN' ? '{ "label": ' : JSON.stringify({ label:name, description:`The ${name} group.`, uses:[], ...group }));
    }
    for ( const { name, group = '', kind = 'visual', imports = [], without = [], extra = [] } of components )
    {
        const dir = group ? join(source,'components',group,name) : join(source,'components-js',name);
        mkdirSync(dir,{ recursive:true });
        const files = [ ...( kind === 'service' ? SERVICE : VISUAL ), ...extra ].filter(suffix => !without.includes(suffix));
        const content =
        {
            'Index.js':imports.map(spec => spec.startsWith('import(') ? `const later = () => ${spec};` : `import { x } from '${spec}';`).join('\n') + `\nexport const ${name}Ready = true;\n`,
            '.css':`.ui-${kebab(name)} { display:block; }\n`,
            'README.md':`# ${name}\n\n**Contracts:** ${kind === 'service' ? 'Kind: service · Settings: no' : 'Styling: three parts'}\n`
        };
        files.forEach(suffix => writeFileSync(join(dir,`${name}${suffix}`),content[suffix] ?? `// ${name}${suffix}\n`));
    }
    return source;
}

// Returns every finding as "key: text", for easy matching.
const findingsOf = source => Object.entries(findStructureIssues(source).findings).flatMap(( [ key, list ] ) => list.map(text => `${key}: ${text}`));
const has = ( list, key, part ) => assert.ok(list.some(line => line.startsWith(`${key}: `) && line.includes(part)),`expected a finding for ${key} with "${part}", got:\n${list.join('\n')}`);

const GROUPS = { common:{ uses:[ 'services' ] }, dashboard:{ uses:[ 'common', 'services' ] }, services:{} };

test('the library as it is today has no structure findings',() =>
{
    assert.deepEqual(findStructureIssues().findings,{});
});

test('components are found in both layouts, with group, web path and kind',t =>
{
    const source = library(t,{ groups:GROUPS, components:[
        { name:'button', group:'common' }, { name:'dateFormat', group:'services', kind:'service' }, { name:'KPIcard' } ] });
    const found = findComponents(source).map(( { name, group, path, kind } ) => ( { name, group, path, kind } ));
    assert.deepEqual(found,[
        { name:'KPIcard', group:'', path:'source/components-js/KPIcard', kind:'visual' },
        { name:'button', group:'common', path:'source/components/common/button', kind:'visual' },
        { name:'dateFormat', group:'services', path:'source/components/services/dateFormat', kind:'service' }
    ]);
});

test('a grouped library that follows the rules has no findings',t =>
{
    const source = library(t,{ groups:GROUPS, components:[
        { name:'tooltip', group:'common' },
        { name:'button', group:'common', imports:[ '../tooltip/tooltipIndex.js', '../../services/dateFormat/dateFormatIndex.js' ] },
        { name:'barChart', group:'dashboard', imports:[ '../../common/button/buttonIndex.js', "import('../../common/tooltip/tooltipIndex.js')" ] },
        { name:'KPIcard', group:'dashboard', imports:[ '../barChart/barChartIndex.js' ] },
        { name:'dateFormat', group:'services', kind:'service' } ] });
    assert.deepEqual(findingsOf(source),[]);
});

test('a group may not use a group it does not declare, also with import()',t =>
{
    const source = library(t,{ groups:GROUPS, components:[
        { name:'barChart', group:'dashboard' },
        { name:'table', group:'common', imports:[ '../../dashboard/barChart/barChartIndex.js' ] },
        { name:'chip', group:'common', imports:[ "import('../../dashboard/barChart/barChartIndex.js')" ] } ] });
    const list = findingsOf(source);
    has(list,'table','group common may not use group dashboard');
    has(list,'chip','loads with import() barChart (group dashboard)');
});

test('other components only through xIndex.js and with the allowed path',t =>
{
    const source = library(t,{ groups:GROUPS, components:[
        { name:'button', group:'common' }, { name:'chip', group:'common' },
        { name:'barChart', group:'dashboard', imports:[ '../../common/button/buttonConfig.js', '../../dashboard/KPIcard/KPIcardIndex.js' ] },
        { name:'KPIcard', group:'dashboard' },
        { name:'table', group:'common', imports:[ '../../common/chip/chipIndex.js', 'some-package', '../../../design-system.js' ] } ] });
    const list = findingsOf(source);
    has(list,'barChart','button/buttonConfig.js; use buttonIndex.js');
    has(list,'barChart','write "../KPIcard/KPIcardIndex.js"');
    has(list,'table','write "../chip/chipIndex.js"');
    has(list,'table','"some-package": only files of the library');
    has(list,'table','not a file of a component');
});

test('while components are moved, a flat component may use a grouped one and the other way round',t =>
{
    const source = library(t,{ groups:GROUPS, components:[
        { name:'button', group:'common', imports:[ '../../../components-js/KPIcard/KPIcardIndex.js' ] },
        { name:'KPIcard', imports:[ '../../components/common/button/buttonIndex.js' ] },
        { name:'chip', imports:[ '../KPIcard/KPIcardIndex.js' ] } ] });
    const list = findingsOf(source);
    assert.deepEqual(list.filter(line => !line.startsWith('library: ')),[]);
    has(list,'library','components use each other in a circle: KPIcard → button → KPIcard');
});

test('names and CSS prefixes are unique in all groups, also when capitals are ignored',t =>
{
    const source = library(t,{ groups:GROUPS, components:[ { name:'chip', group:'common' }, { name:'Chip', group:'dashboard' } ] });
    const list = findingsOf(source);
    has(list,'chip','the name is also used by');
    has(list,'chip','the CSS prefix ui-chip is also used by Chip');
});

test('group folders: group.json, names, declared groups and no circle',t =>
{
    const source = library(t,{ groups:{ common:{ uses:[ 'charts', 'common', 'missing', 'charts' ] }, charts:{ uses:[ 'common' ] }, no_json:'NONE', broken:'BROKEN', Extra:{ uses:'common' } }, components:[] });
    const list = findingsOf(source);
    has(list,'group common','uses "missing", which is not a group folder');
    has(list,'group common','lists itself');
    has(list,'group common','lists "charts" twice');
    has(list,'group no_json','has no group.json');
    has(list,'group no_json','one lowercase word');
    has(list,'group broken','not valid JSON');
    has(list,'group Extra','one lowercase word');
    has(list,'group Extra','"uses": a list of group names');
    has(list,'library','the groups use each other in a circle: charts → common → charts');
});

test('files of the kind: eight files for a visual component, no stylesheet and some code for a service',t =>
{
    const source = library(t,{ groups:GROUPS, components:[
        { name:'chip', group:'common', without:[ 'HTML.js', 'TESTS.md' ] },
        { name:'dateFormat', group:'services', kind:'service', extra:[ '.css', 'HTML.js' ] },
        { name:'announcer', group:'services', kind:'service', without:[ 'Format.js', 'Errors.js' ] } ] });
    const list = findingsOf(source);
    has(list,'chip','missing file chipHTML.js');
    has(list,'chip','missing file chipTESTS.md');
    has(list,'dateFormat','dateFormat.css is not allowed in a service');
    has(list,'dateFormat','dateFormatHTML.js is not allowed in a service');
    has(list,'announcer','missing file announcerErrors.js (service)');
    has(list,'announcer','at least one file with its code');
});
