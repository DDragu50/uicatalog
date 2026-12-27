// announcer.test.mjs
//
// The "auto" cases of announcerTESTS.md (in the service's folder), by ID. Announcer is a service: each case imports it in
// the test page, gives it a live region made for the test, and checks the region's text.

// Runs a function in the test page with the service module and a fresh role="status" region; returns its result.
const run = ( t, fn, ...args ) => t.page.evaluate(async ( [ source, values ] ) =>
{
    const service = await import(componentUrl('announcer','announcerIndex.js'));
    const region = Object.assign(document.createElement('span'),{ className:'test-status' });
    region.setAttribute('role','status');
    document.querySelector('#host').append(region);
    return new Function('service','region','values',`return ( ${source} )(service,region,...values);`)(service,region,values);
},[ fn.toString(), args ]);
const messages = async ( t, label ) => ( await t.messages() ).filter(message => !label || message.text.includes(`[${label}]`));
const pageHTML = t => t.page.evaluate(() => document.body.innerHTML.replace(/<span class="test-status"[^>]*>.*?<\/span>/,''));

export const cases =
{
    'T-01':async t =>
    {
        const before = await pageHTML(t);
        const result = await run(t,( service, region ) => { const steps = []; for ( const text of [ 'Copied', 'Failed' ] ) { steps.push([ service.announce(region,text), region.textContent ]); } return steps; });
        t.equal(result,[ [ true, 'Copied' ], [ true, 'Failed' ] ],'the region reads each message');
        t.equal(await pageHTML(t),before,'nothing else in the page changed');
        t.equal(await messages(t),[],'no console message');
    },
    'T-02':async t =>
    {
        const texts = await run(t,( service, region ) => [ 1, 2, 3 ].map(() => { service.announce(region,'Copied'); return region.textContent; }));
        t.equal(texts,[ 'Copied', 'Copied\u00a0', 'Copied' ],'the text changes each time');
    },
    'T-03':async t =>
    {
        const texts = await run(t,( service, region ) => [ 'Copied', '', null ].map(text => { service.announce(region,text); return region.textContent; }));
        t.equal(texts,[ 'Copied', '', '' ],'cleared');
    },
    'T-04':async t =>
    {
        const before = await pageHTML(t);
        t.equal(await run(t,service => [ service.announce(null,'Copied'), service.announce('#status','Copied') ]),[ false, false ],'nothing written');
        t.equal(( await messages(t,'REGION_REQUIRED') ).map(message => message.level),[ 'error', 'error' ],'one REGION_REQUIRED error each');
        t.equal(await pageHTML(t),before,'the page is unchanged');
    }
};
