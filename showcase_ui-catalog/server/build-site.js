// build-site.js
//
// THE FOLDER TO UPLOAD TO THE HOSTING ("npm run build").
// Writes site/ next to client/: everything in client/, plus the library files the website uses, at the web addresses
// the app expects (libraryFiles.js: components, design-system.css, app-shell.css, fonts, guides, licence).
// site/ is replaced at every run and ignored by Git; upload its contents (not the folder itself). The download zip in
// client/assets/uicatalog.zip is made by "npm run public"; run it first when the zip should be refreshed.

import { cp, copyFile, mkdir, readdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { SERVER_CONFIG } from './serverConfig.js';
import { listLibraryFiles } from './libraryFiles.js';

// Counts the files of a folder and its subfolders.
async function countFiles( folder )
{
    let count = 0;
    for ( const entry of await readdir(folder,{ withFileTypes:true }) )
    {
        count += entry.isDirectory() ? await countFiles(path.join(folder,entry.name)) : 1;
    }
    return count;
}

async function buildSite()
{
    const site = SERVER_CONFIG.siteDir;
    await rm(site,{ recursive:true, force:true });
    await cp(SERVER_CONFIG.clientDir,site,{ recursive:true });
    const library = await listLibraryFiles();
    for ( const { from, to } of library )
    {
        const target = path.join(site,...to.split('/'));
        await mkdir(path.dirname(target),{ recursive:true });
        await copyFile(from,target);
    }
    const zip = await stat(path.join(site,'assets','uicatalog.zip')).catch(() => null);
    console.log(`site/ is ready: ${await countFiles(site)} files (${library.length} from the library).`);
    if ( !zip ) { console.log('Note: assets/uicatalog.zip is missing; run "npm run public" and build again to include the download.'); }
    console.log('Upload the contents of site/ (zip them, upload, extract into the site folder on the hosting).');
}

buildSite().catch(error => { console.error(`Build failed: ${error.message}`); process.exitCode = 1; });
