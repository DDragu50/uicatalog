// sizeWatcher.test.mjs
//
// The "auto" cases of sizeWatcherTESTS.md (in the service's folder), by ID. SizeWatcher is a service: each case imports
// it in the test page, watches boxes made for the test, changes their size and reads the reports it collected.

// Runs a function in the test page with the service module, a list for the reports and a box maker; returns its result.
const run = ( t, fn, ...args ) => t.page.evaluate(async ( [ source, values ] ) =>
{
    const service = await import(componentUrl('sizeWatcher','sizeWatcherIndex.js'));
    const frames = ( count = 2 ) => new Promise(resolve => { const step = left => ( left ? requestAnimationFrame(() => step(left - 1)) : resolve() ); step(count); });
    const box = ( width, height ) => { const element = document.createElement('div'); Object.assign(element.style,{ width:`${width}px`, height:`${height}px` }); document.querySelector('#host').append(element); return element; };
    const reports = [];
    const record = changes => reports.push(changes.map(change => ( { box:change.element.dataset.name ?? '', width:change.width, height:change.height } )));
    return new Function('service','frames','box','reports','record','values',`return ( ${source} )(service,frames,box,reports,record,...values);`)(service,frames,box,reports,record,values);
},[ fn.toString(), args ]);
const messages = async ( t, label ) => ( await t.messages() ).filter(message => !label || message.text.includes(`[${label}]`));

export const cases =
{
    'T-01':async t =>
    {
        const result = await run(t,async ( service, frames, box, reports, record ) =>
        {
            const element = box(300,100);
            const stop = service.watchSize(element,record);
            await frames(3);
            const start = reports.length;
            element.style.width = '200px'; await new Promise(resolve => setTimeout(resolve,0));
            element.style.width = '150px';
            await frames(3);
            stop();
            return { type:typeof stop, start, reports };
        });
        t.equal(result,{ type:'function', start:0, reports:[ [ { box:'', width:150, height:100 } ] ] },'no report at the start, then one with the new size');
        t.equal(await messages(t),[],'no console message');
    },
    'T-02':async t =>
    {
        const reports = await run(t,async ( service, frames, box, reports, record ) =>
        {
            const first = box(300,100), second = box(300,100);
            first.dataset.name = 'first'; second.dataset.name = 'second';
            const stop = service.watchSize([ first, second ],record);
            await frames(3);
            second.style.width = '120px';
            await frames(3);
            stop();
            return reports;
        });
        t.equal(reports,[ [ { box:'second', width:120, height:100 } ] ],'only the box that changed');
    },
    'T-03':async t =>
    {
        const result = await run(t,async ( service, frames, box, reports, record ) =>
        {
            const counts = [];
            for ( const [ dimension, other, followed ] of [ [ 'width', 'height', 'width' ], [ 'HEIGHT', 'width', 'height' ] ] )
            {
                reports.length = 0;
                const element = box(300,100);
                const stop = service.watchSize(element,record,{ dimension });
                await frames(3);
                element.style[other] = '50px'; await frames(3);
                counts.push(reports.length);
                element.style[followed] = '80px'; await frames(3);
                counts.push(reports.length);
                stop();
            }
            return counts;
        });
        t.equal(result,[ 0, 1, 0, 1 ],'the other size is not reported; the followed one is, each time');
    },
    'T-04':async t =>
    {
        const count = await run(t,async ( service, frames, box, reports, record ) =>
        {
            const element = box(300,100);
            const stop = service.watchSize(element,record);
            await frames(3);
            element.style.width = '200px';
            await new Promise(resolve => setTimeout(resolve,0));
            stop();
            await frames(3);
            element.style.width = '100px';
            await frames(3);
            return reports.length;
        });
        t.equal(count,0,'no report after stop, also not one already waiting');
    },
    'T-05':async t =>
    {
        const result = await run(t,async ( service, frames, box, reports, record ) =>
        {
            const types = [ service.watchSize(null,record), service.watchSize('#box',record), service.watchSize(box(10,10)) ].map(stop => typeof stop);
            const element = box(300,100);
            const stop = service.watchSize(element,record,{ dimension:'DEPTH' });
            await frames(3);
            element.style.height = '40px';
            await frames(3);
            stop();
            return { types, reports };
        });
        t.equal(result,{ types:[ 'function', 'function', 'function' ], reports:[ [ { box:'', width:300, height:40 } ] ] },'a function each time; an unknown size follows both');
        t.equal(( await messages(t,'TARGET_REQUIRED') ).map(message => message.level),[ 'error', 'error' ],'TARGET_REQUIRED twice');
        t.equal(( await messages(t,'CALLBACK_REQUIRED') ).map(message => message.level),[ 'error' ],'CALLBACK_REQUIRED once');
        t.equal(( await messages(t,'INVALID_OPTION') ).map(message => message.level),[ 'warning' ],'INVALID_OPTION once');
    }
};
