// server.js
//
// LOCAL WEB SERVER.
// Serves the client folder to the browser, with the library files read in place from ../ui-catalog (libraryFiles.js),
// and answers the contact endpoint. Uses only Node.js built-in modules.
// Start it with "npm start" and open http://localhost:<PORT> (PORT from .env, default 3003).

import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { SERVER_CONFIG } from './serverConfig.js';
import { reportServerIssue } from './serverErrors.js';
import { createContactHandler } from './contactHandler.js';
import { resolveLibraryPath } from './libraryFiles.js';
import { currentFingerprint, startWatchingFiles } from './fileVersion.js';

// File types the server sends; other extensions are not served.
const MIME_TYPES =
{
    '.html':'text/html; charset=utf-8',
    '.js':'text/javascript; charset=utf-8',
    '.css':'text/css; charset=utf-8',
    '.json':'application/json; charset=utf-8',
    '.md':'text/markdown; charset=utf-8',
    '.txt':'text/plain; charset=utf-8',
    '.svg':'image/svg+xml',
    '.png':'image/png',
    '.jpg':'image/jpeg',
    '.jpeg':'image/jpeg',
    '.gif':'image/gif',
    '.webp':'image/webp',
    '.ico':'image/x-icon',
    '.woff2':'font/woff2',
    '.woff':'font/woff',
    '.ttf':'font/ttf',
    '.zip':'application/zip'
};

// Security headers sent with every response: same-origin content only, no MIME sniffing.
const SECURITY_HEADERS =
{
    'X-Content-Type-Options':'nosniff',
    'Referrer-Policy':'same-origin',
    'X-Frame-Options':'SAMEORIGIN',
    'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'"
};

// Sends a short plain-text response (errors of the static server).
function sendText( response, status, text )
{
    response.writeHead(status,{ 'Content-Type':'text/plain; charset=utf-8' });
    response.end(text);
}

// Resolves a URL path to a library file (libraryFiles.js) or to a file inside the client folder; returns null for paths
// outside them or hidden files.
function resolveClientPath( urlPath )
{
    let decoded = '';
    try { decoded = decodeURIComponent(urlPath); } catch { return null; }
    const normalized = path.posix.normalize(`/${decoded}`).slice(1);
    const library = resolveLibraryPath(normalized);
    if ( library !== null ) { return library || null; }
    const filePath = path.resolve(SERVER_CONFIG.clientDir,normalized);
    const relative = path.relative(SERVER_CONFIG.clientDir,filePath);
    if ( relative.startsWith('..') || path.isAbsolute(relative) ) { return null; }
    if ( relative.split(path.sep).some(part => part.startsWith('.')) ) { return null; }
    return filePath;
}

// Caching (fileVersion.js): the pages live under /v/<fingerprint>/, and everything they load follows (relative addresses).
//   /  → redirected to /v/<fingerprint>/ (the browser keeps the #/… part)
//   HTML pages: never kept; under an old fingerprint, redirected to the current one
//   other files under the current fingerprint: kept for good (a change makes a new fingerprint, so a new address)
//   other files under an old fingerprint or without one: asked for again each time (as before)
const VERSION_PREFIX = /^\/v\/([a-z0-9]+)(\/.*)$/;
const KEEP = 'public, max-age=31536000, immutable';

// Splits an address into its fingerprint ('' without one) and the path of the file.
function splitVersion( urlPath )
{
    const match = urlPath.match(VERSION_PREFIX);
    return match ? { version:match[1], filePath:match[2] } : { version:'', filePath:urlPath };
}

// Serves one static file (GET or HEAD); folders serve their index.html.
async function serveStatic( request, response, address )
{
    const current = currentFingerprint();
    const { version, filePath:urlPath } = splitVersion(address);
    if ( current && ( address === '/' || address === '/index.html' ) ) { redirect(response,`/v/${current}/`); return; }
    let filePath = resolveClientPath(urlPath);
    if ( !filePath ) { sendText(response,404,'Not found'); return; }
    let info = await stat(filePath).catch(() => null);
    if ( info?.isDirectory() ) { filePath = path.join(filePath,'index.html'); info = await stat(filePath).catch(() => null); }
    // The type comes from the file, or from the address when the library file has no extension (LICENSE → LICENSE.txt).
    const type = MIME_TYPES[path.extname(filePath).toLowerCase()] ?? MIME_TYPES[path.extname(urlPath).toLowerCase()];
    if ( !info?.isFile() || !type ) { sendText(response,404,'Not found'); return; }
    const page = type.startsWith('text/html');
    if ( page && version && current && version !== current ) { redirect(response,`/v/${current}${urlPath}`); return; }
    const keep = !page && version !== '' && version === current;
    response.writeHead(200,{ 'Content-Type':type, 'Content-Length':info.size, 'Cache-Control':keep ? KEEP : 'no-cache' });
    if ( request.method === 'HEAD' ) { response.end(); return; }
    createReadStream(filePath).on('error',error => { reportServerIssue('REQUEST_FAILED',{ method:request.method, url:urlPath, reason:error.message }); response.destroy(); }).pipe(response);
}

// Sends the browser to another address of the same file or page (never kept).
function redirect( response, location )
{
    response.writeHead(302,{ Location:location, 'Cache-Control':'no-store' });
    response.end();
}

// Routes one request: the contact endpoint, other API paths (404) and static files.
function createRequestHandler()
{
    const handleContact = createContactHandler(SERVER_CONFIG.messagesDir);

    // Handles one request and reports unexpected failures without stopping the server.
    return async function handleRequest( request, response )
    {
        Object.entries(SECURITY_HEADERS).forEach(( [ name, value ] ) => response.setHeader(name,value));
        const address = new URL(request.url ?? '/','http://localhost').pathname;
        const urlPath = splitVersion(address).filePath;   // the API answers under a fingerprint too (api/contact is relative)
        try
        {
            if ( urlPath === '/api/contact' ) { if ( request.method === 'POST' ) { await handleContact(request,response); } else { response.setHeader('Allow','POST'); sendText(response,405,'Method not allowed'); } return; }
            if ( urlPath.startsWith('/api/') ) { sendText(response,404,'Not found'); return; }
            if ( request.method !== 'GET' && request.method !== 'HEAD' ) { response.setHeader('Allow','GET, HEAD'); sendText(response,405,'Method not allowed'); return; }
            await serveStatic(request,response,address);
        }
        catch ( error )
        {
            reportServerIssue('REQUEST_FAILED',{ method:request.method, url:urlPath, reason:error.message });
            if ( !response.headersSent ) { sendText(response,500,'Server error'); } else { response.destroy(); }
        }
    };
}

// Starts the server on the configured port and explains port conflicts.
function startServer()
{
    const server = http.createServer(createRequestHandler());
    server.on('error',error =>
    {
        if ( error.code === 'EADDRINUSE' ) { reportServerIssue('PORT_IN_USE',{ port:SERVER_CONFIG.port }); }
        else { reportServerIssue('SERVER_FAILED',{ reason:error.message }); }
        process.exitCode = 1;
    });
    startWatchingFiles();
    server.listen(SERVER_CONFIG.port,() => console.log(`UI Catalog showcase (${SERVER_CONFIG.environment}) is running at http://localhost:${SERVER_CONFIG.port}  (stop it with Ctrl+C)`));
}

startServer();
