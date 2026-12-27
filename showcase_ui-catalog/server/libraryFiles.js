// libraryFiles.js
//
// THE LIBRARY FILES THE WEBSITE USES, READ IN PLACE.
// The website keeps no copy of the library: these web addresses are answered from ../ui-catalog directly
// (server.js, "npm start") and copied only into the upload folder site/ ("npm run build", build-site.js).
//   components/design-system.css, components/app-shell.css   → ui-catalog/source/<file>
//   components/<group>/<name>/<file>                          → ui-catalog/source/components/<group>/<name>/<file>
//   components/<name>/<file>                                  → ui-catalog/source/components-js/<name>/<file> (flat layout, before 2.0)
// The addresses mirror the library's folders, so the components' own relative imports between groups work on the site;
// each component's address is in catalog.json ("path").
//   assets/fonts/<…>                                          → ui-catalog/assets/fonts/<…>
//   content/<guide>.md (the three guides)                     → ui-catalog/source/guides/<guide>.md (before 2.0: components-js/)
//   content/LICENSE.txt                                       → ui-catalog/LICENSE
// The addresses are the ones the app, the live example and design-system.css (its fonts at ../assets/fonts/) use.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { SERVER_CONFIG } from './serverConfig.js';

const SOURCE = SERVER_CONFIG.sourceDir;
const LIBRARY = path.dirname(SOURCE);
const FLAT = path.join(SOURCE,'components-js');
const GROUPED = path.join(SOURCE,'components');
const GUIDES = existsSync(path.join(SOURCE,'guides')) ? path.join(SOURCE,'guides') : FLAT;
const SYSTEM_STYLESHEETS = [ 'design-system.css', 'app-shell.css' ];
const GUIDE_FILES = [ 'framework-component-development-guidelines.md', 'how-to-use-the-framework.md', 'how-to-build-a-design-system.md' ];

// Returns the sub-folders of a folder, sorted ([] when it does not exist or is unreadable).
function folders( folder )
{
    try { return readdirSync(folder).filter(name => !name.startsWith('.') && statSync(path.join(folder,name)).isDirectory()).sort(); }
    catch { return []; }
}

// Returns the library's components in both layouts (guidelines §19): [ { id, group, folder, url, libraryPath } ], sorted by
// id. group is '' in the flat layout; url is the web address of the folder (components/common/button); libraryPath its
// path in the library (source/components/common/button). A component is a folder with an <id>Index.js file. Read again on
// each call (components can move).
// Returns the library's version from its package.json ('' when it has none or cannot be read).
export function readLibraryVersion()
{
    try { return String(JSON.parse(readFileSync(path.join(LIBRARY,'package.json'),'utf8')).version ?? ''); }
    catch { return ''; }
}

export function listComponentFolders()
{
    const found = [];
    const add = ( group, folder ) =>
    {
        const id = path.basename(folder);
        if ( !existsSync(path.join(folder,`${id}Index.js`)) ) { return; }
        found.push({ id, group, folder, url:group ? `components/${group}/${id}` : `components/${id}`, libraryPath:path.relative(LIBRARY,folder).split(path.sep).join('/') });
    };
    folders(FLAT).forEach(id => add('',path.join(FLAT,id)));
    folders(GROUPED).forEach(group => folders(path.join(GROUPED,group)).forEach(id => add(group,path.join(GROUPED,group,id))));
    return found.sort(( a, b ) => ( a.id < b.id ? -1 : a.id > b.id ? 1 : 0 ));
}

// Returns the group folders and their group.json: [ { id, label, description } ], sorted by id. A missing or invalid
// group.json gives the folder name as label (the library's npm run check reports it).
export function listGroupFolders()
{
    return folders(GROUPED).map(id =>
    {
        let config = {};
        try { config = JSON.parse(readFileSync(path.join(GROUPED,id,'group.json'),'utf8')); } catch { /* reported by the library's check */ }
        return { id, label:typeof config.label === 'string' && config.label.trim() ? config.label : id, description:typeof config.description === 'string' ? config.description : '' };
    });
}

// Returns the folder of a component, or null when there is none.
export function componentFolder( id )
{
    return listComponentFolders().find(component => component.id === id)?.folder ?? null;
}

// Returns the path of `relative` inside `root`, or null when it would leave the folder or names a hidden file.
function inside( root, relative )
{
    const target = path.resolve(root,relative);
    const back = path.relative(root,target);
    if ( back === '' || back.startsWith('..') || path.isAbsolute(back) ) { return null; }
    if ( back.split(path.sep).some(part => part.startsWith('.')) ) { return null; }
    return target;
}

// Returns the library file for a web address relative to the site root (with /), null when it is not a library address,
// or false when it is a library address that leads outside the library (refused).
export function resolveLibraryPath( relative )
{
    const parts = relative.split('/');
    if ( parts[0] === 'components' )
    {
        if ( parts.length === 2 && SYSTEM_STYLESHEETS.includes(parts[1]) ) { return path.join(SOURCE,parts[1]); }
        // components/<group>/<name>/<file> when <group> is a group folder, else components/<name>/<file> (flat layout).
        const grouped = parts.length > 3 && listComponentFolders().some(component => component.group === parts[1]);
        const [ group, id, rest ] = grouped ? [ parts[1], parts[2], parts.slice(3) ] : [ '', parts[1], parts.slice(2) ];
        const component = listComponentFolders().find(entry => entry.id === id && entry.group === group);
        return component && rest.length ? inside(component.folder,rest.join('/')) ?? false : false;
    }
    if ( parts[0] === 'assets' && parts[1] === 'fonts' ) { return inside(path.join(LIBRARY,'assets','fonts'),parts.slice(2).join('/')) ?? false; }
    if ( parts[0] === 'content' && parts.length === 2 && GUIDE_FILES.includes(parts[1]) ) { return path.join(GUIDES,parts[1]); }
    if ( relative === 'content/LICENSE.txt' ) { return path.join(LIBRARY,'LICENSE'); }
    return null;
}

// Lists the files of a folder and its subfolders (paths relative to it, with /), without hidden files.
async function listFolder( folder, prefix = '' )
{
    const files = [];
    for ( const entry of await readdir(folder,{ withFileTypes:true }).catch(() => []) )
    {
        if ( entry.name.startsWith('.') ) { continue; }
        const relative = `${prefix}${entry.name}`;
        if ( entry.isDirectory() ) { files.push(...await listFolder(path.join(folder,entry.name),`${relative}/`)); }
        else if ( entry.isFile() ) { files.push(relative); }
    }
    return files;
}

// Lists every library file the website uses as [ { from, to } ]: `to` is its web address (relative, with /).
export async function listLibraryFiles()
{
    const files = [];
    for ( const { folder, url } of listComponentFolders() )
    {
        for ( const file of await listFolder(folder) ) { files.push({ from:path.join(folder,file), to:`${url}/${file}` }); }
    }
    SYSTEM_STYLESHEETS.forEach(file => files.push({ from:path.join(SOURCE,file), to:`components/${file}` }));
    for ( const file of await listFolder(path.join(LIBRARY,'assets','fonts')) ) { files.push({ from:path.join(LIBRARY,'assets','fonts',file), to:`assets/fonts/${file}` }); }
    GUIDE_FILES.forEach(file => files.push({ from:path.join(GUIDES,file), to:`content/${file}` }));
    files.push({ from:path.join(LIBRARY,'LICENSE'), to:'content/LICENSE.txt' });
    return files;
}
