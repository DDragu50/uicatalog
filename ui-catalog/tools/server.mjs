// server.mjs
//
// A small static web server: serves the library folder (source/, tests/, assets/) on this computer only. Used by
// contract.mjs and component-tests.mjs; nothing to install. addComponentUrls tells the test pages where components are.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, normalize, extname } from 'node:path';
import { createRequire } from 'node:module';
import { ROOT, componentUrls } from './lib.mjs';

const TYPES = { '.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.md':'text/markdown', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.woff2':'font/woff2' };

// Starts the server on a port (0 = any free port); returns { url, close() }.
export function startServer( port = 0 )
{
    const server = createServer(async ( request, response ) =>
    {
        const path = normalize(decodeURIComponent(new URL(request.url,'http://localhost').pathname)).replace(/^([/\\])+/,'');
        const file = join(ROOT,path.endsWith('/') || path.endsWith('\\') || path === '.' || path === '' ? join(path,'index.html') : path);
        if ( !file.startsWith(ROOT) ) { response.writeHead(403).end(); return; }
        try { const body = await readFile(file); response.writeHead(200,{ 'Content-Type':TYPES[extname(file)] ?? 'application/octet-stream' }).end(body); }
        catch { response.writeHead(404).end('Not found'); }
    });
    return new Promise(( resolve, reject ) => server.once('error',reject).listen(port,'127.0.0.1',() => resolve({ url:`http://127.0.0.1:${server.address().port}`, close:() => new Promise(done => server.close(done)) })));
}

// Gives the test pages of a browser context or page componentUrl( name, file ): the web address of a component file,
// wherever its folder is (flat or grouped layout, guidelines §19). Tests never name a folder themselves.
export function addComponentUrls( target )
{
    return target.addInitScript(urls =>
    {
        window.componentUrl = ( name, file ) =>
        {
            if ( !Object.hasOwn(urls,name) ) { throw new Error(`componentUrl: no component named "${name}"`); }
            return `${urls[name]}/${file}`;
        };
    },componentUrls());
}

// Opens a Chromium page through Playwright (the only tool the tests need); explains how to install it when missing.
export async function openBrowser()
{
    let playwright;
    try { playwright = await import('playwright'); }
    catch { try { playwright = createRequire(import.meta.url)('playwright'); } catch { /* reported below */ } }
    if ( !playwright ) { console.error('Playwright is not installed. Run: npm install --save-dev playwright && npx playwright install chromium'); process.exit(2); }
    const browser = await playwright.chromium.launch();
    return browser;
}
