// fileVersion.js
//
// THE FINGERPRINT OF THE FILES ("npm start" only).
// The pages are served under /v/<fingerprint>/…, so the browser may keep every file (JS, CSS, fonts, data) for good: a
// changed file always gets a new address. The fingerprint changes whenever a file the website serves changes (the
// client folder, the library's source, fonts, licence and package.json), so a normal reload shows every edit or
// "git pull" at once. The HTML pages are never kept (server.js). Where the folders cannot be watched, nothing is kept
// (every file is asked for again, as before).

import { watch } from 'node:fs';
import path from 'node:path';
import { SERVER_CONFIG } from './serverConfig.js';
import { reportServerIssue } from './serverErrors.js';

let fingerprint = Date.now().toString(36);
let watching = false;
let timer = null;

// A burst of changes (a save, a pull, "npm run catalog") makes one new fingerprint, a moment after the last change.
function changed()
{
    clearTimeout(timer);
    timer = setTimeout(() => { fingerprint = Date.now().toString(36); },100);
}

// Starts watching the folders the website serves; returns whether every watch works.
export function startWatchingFiles()
{
    const library = path.dirname(SERVER_CONFIG.sourceDir);
    const targets = [ [ SERVER_CONFIG.clientDir, true ], [ SERVER_CONFIG.sourceDir, true ], [ path.join(library,'assets'), true ], [ library, false ] ];
    try
    {
        targets.forEach(( [ folder, recursive ] ) => watch(folder,{ recursive, persistent:false },changed).on('error',error =>
        {
            watching = false;
            reportServerIssue('WATCH_FAILED',{ path:folder, reason:error.message });
        }));
        watching = true;
    }
    catch ( error ) { reportServerIssue('WATCH_FAILED',{ path:targets.map(( [ folder ] ) => folder).join(', '), reason:error.message }); }
    return watching;
}

// The current fingerprint, or '' when the files are not watched (then nothing may be kept).
export function currentFingerprint() { return watching ? fingerprint : ''; }
