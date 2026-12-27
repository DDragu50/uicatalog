// chartColors.test.mjs
//
// The "auto" cases of chartColorsTESTS.md (in the service's folder), by ID. ChartColors is a service: each case imports
// it in the test page and checks what its functions return, and which console messages they write.

// Runs a function in the test page with the service module as its first argument; returns its result.
const run = ( t, fn, ...args ) => t.page.evaluate(async ( [ source, values ] ) =>
{
    const service = await import(componentUrl('chartColors','chartColorsIndex.js'));
    return new Function('service','values',`return ( ${source} )(service,...values);`)(service,values);
},[ fn.toString(), args ]);
const messages = async ( t, label ) => ( await t.messages() ).filter(message => !label || message.text.includes(`[${label}]`));

export const cases =
{
    'T-01':async t =>
    {
        const lists = await run(t,service => [ 1, 2, 3, 4, 5, 6 ].map(count => { const list = service.chartPalette(count); return { list:[ ...list ], frozen:Object.isFrozen(list) }; }));
        t.equal(lists.map(entry => entry.list),[
            [ '--c-chart-mono-1' ], [ '--c-chart-mono-1', '--c-chart-mono-2' ], [ '--c-chart-mono-1', '--c-chart-mono-2', '--c-chart-mono-3' ],
            [ '--c-chart-1', '--c-chart-2', '--c-chart-3', '--c-chart-4' ], [ '--c-chart-1', '--c-chart-2', '--c-chart-3', '--c-chart-4', '--c-chart-5' ],
            [ '--c-chart-1', '--c-chart-2', '--c-chart-3', '--c-chart-4', '--c-chart-5', '--c-chart-6' ] ],'Support 1 steps for 1–3, Support 1 and Support 3 for 4–6');
        t.assert(lists.every(entry => entry.frozen),'every list is frozen');
        t.equal(await messages(t),[],'no console message');
    },
    'T-02':async t =>
    {
        const lengths = await run(t,service => [ 0, 9, 2.6, 'many' ].map(count => service.chartPalette(count).length));
        t.equal(lengths,[ 1, 6, 3, 1 ],'brought into 1–6');
        t.equal(( await messages(t,'INVALID_COUNT') ).map(message => message.level),[ 'warning', 'warning', 'warning', 'warning' ],'one INVALID_COUNT warning per call');
        t.assert(( await messages(t,'INVALID_COUNT') )[0].text.startsWith('ChartColors [INVALID_COUNT]: '),'console format');
    },
    'T-03':async t =>
    {
        const result = await run(t,service =>
        {
            const given = [ 'var(--c-chart-2)', ' --c-chart-5 ' ];
            const read = service.parseColorTokens(given);
            return {
                read:[ ...read ], frozen:Object.isFrozen(read), unchanged:given[0] === 'var(--c-chart-2)' && given.length === 2,
                names:service.parseColorTokens([ '--c-chart-1', '--c-chart-3' ]),
                literal:service.parseColorTokens([ '#ff0000', '--c-chart-1' ]),
                few:service.parseColorTokens([ '--c-chart-1' ]),
                many:service.parseColorTokens(Array.from({ length:7 },( _, index ) => `--c-chart-${index % 6 + 1}`)),
                notList:service.parseColorTokens('--c-chart-1'),
                ownLimits:service.parseColorTokens([ '--c-chart-1' ],{ min:1, max:4 })
            };
        });
        t.equal(result.read,[ '--c-chart-2', '--c-chart-5' ],'var() and spaces removed');
        t.assert(result.frozen && result.unchanged,'a frozen new list; the given list is unchanged');
        t.equal(result.names,[ '--c-chart-1', '--c-chart-3' ],'token names accepted');
        t.equal([ result.literal, result.few, result.many, result.notList ],[ null, null, null, null ],'literal colour, too few, too many, not a list: null');
        t.equal(result.ownLimits,[ '--c-chart-1' ],'own limits');
        t.equal(await messages(t),[],'no console message');
    },
    'T-04':async t =>
    {
        const result = await run(t,service => ( { support:[ 1, 2, 3, 4 ].map(count => [ ...service.chartPalette(count,{ from:'SUPPORT_2' }) ]),
            red:[ ...service.chartPalette(2,{ from:'red' }) ], frozen:Object.isFrozen(service.chartPalette(2,{ from:'SUPPORT_2' })) } ));
        const steps = [ 1, 2, 3, 4 ].map(step => `--c-chart-support2-${step}`);
        t.equal(result.support,[ 1, 2, 3, 4 ].map(count => steps.slice(0,count)),'the first steps of Support 2, from step 1');
        t.equal(result.red,[ '--c-chart-red-1', '--c-chart-red-2' ],'any case accepted');
        t.assert(result.frozen,'frozen');
        t.equal(await messages(t),[],'no console message');
    },
    'T-05':async t =>
    {
        const result = await run(t,service => [
            [ ...service.chartPalette(6,{ from:[ 'SUPPORT_1', 'GREEN' ] }) ],
            [ ...service.chartPalette(6,{ from:[ 'PRIMARY', 'SUPPORT_3', 'BLUE' ] }) ],
            [ ...service.chartPalette(6,{ from:[ 'SUPPORT_1', 'SUPPORT_2', 'SUPPORT_3', 'AMBER' ] }) ] ]);
        t.equal(result,[
            [ '--c-chart-support1-1', '--c-chart-green-4', '--c-chart-support1-3', '--c-chart-green-1', '--c-chart-support1-4', '--c-chart-green-2' ],
            [ '--c-chart-primary-1', '--c-chart-support3-4', '--c-chart-blue-1', '--c-chart-primary-4', '--c-chart-support3-1', '--c-chart-blue-4' ],
            [ '--c-chart-support1-1', '--c-chart-support2-3', '--c-chart-support3-1', '--c-chart-amber-4', '--c-chart-support1-2', '--c-chart-support2-4' ] ],'the checked mix orders');
        t.equal(await messages(t),[],'no console message');
    },
    'T-06':async t =>
    {
        const lengths = await run(t,service => [ service.chartPalette(6,{ from:'GREEN' }).length, service.chartPalette(8,{ from:[ 'RED', 'BLUE' ] }).length ]);
        t.equal(lengths,[ 4, 6 ],'at most 4 for one source, 6 for a mix');
        t.equal(( await messages(t,'INVALID_COUNT') ).length,2,'one INVALID_COUNT warning per call');
    },
    'T-07':async t =>
    {
        const lists = await run(t,service => [ service.chartPalette(3,{ from:'PURPLE' }), service.chartPalette(3,{ from:[ 'RED', 'RED' ] }),
            service.chartPalette(3,{ from:[ 'PRIMARY', 'SUPPORT_1', 'SUPPORT_2', 'SUPPORT_3', 'RED' ] }) ].map(list => [ ...list ]));
        const fallback = [ '--c-chart-mono-1', '--c-chart-mono-2', '--c-chart-mono-3' ];
        t.equal(lists,[ fallback, fallback, fallback ],'the default palette');
        t.equal(( await messages(t,'INVALID_OPTION') ).map(message => message.level),[ 'warning', 'warning', 'warning' ],'one INVALID_OPTION warning per call');
    },
    'T-08':async t =>
    {
        const result = await t.page.evaluate(async () =>
        {
            const { CHART_GRADIENTS } = await import(componentUrl('chartColors','chartColorsIndex.js'));
            const tokens = Object.values(CHART_GRADIENTS).flat(), root = document.documentElement;
            const read = () => tokens.map(token => getComputedStyle(root).getPropertyValue(token).trim());
            const light = read(); root.dataset.theme = 'dark'; const dark = read(); delete root.dataset.theme;
            return { count:tokens.length, light, dark };
        });
        t.equal(result.count,32,'8 sources × 4 steps');
        t.assert(result.light.every(value => /^#[0-9a-f]{6}$/.test(value)) && result.dark.every(value => /^#[0-9a-f]{6}$/.test(value)),'every step is a colour in both themes');
        t.assert(result.light.every(( value, index ) => value !== result.dark[index]),'each step has its own dark colour');
    },
    'T-09':async t =>
    {
        const counts = await run(t,service => [ service.chartSafeCount(), service.chartSafeCount('blue'), service.chartSafeCount([ 'SUPPORT_3', 'SUPPORT_1' ]), service.chartSafeCount([ 'PRIMARY', 'SUPPORT_2' ]),
            service.chartSafeCount([ 'PRIMARY', 'RED', 'AMBER' ]), Object.keys(service.CHART_PAIR_SAFE_COUNTS).length ]);
        t.equal(counts,[ 6, 4, 6, 3, null, 28 ],'6 by default, 4 for one source, 6 or 3 for two (either order), none for three; 28 pairs');
        t.equal(( await messages(t) ).length,0,'no console message');
    },
    'T-10':async t =>
    {
        const result = await run(t,service => [ service.chartLevelColors('support 2'), service.chartLevelColors('GREEN'), service.chartLevelColors('RED'), [ ...service.CHART_LEVEL_SOURCES ] ]);
        t.equal(result[0],{ good:[ '--c-chart-support2-2', '--c-chart-support2-3' ], bad:[ '--c-chart-red-1', '--c-chart-red-2' ] },'Support 2 with red: its steps 2 and 3, red\'s 1 and 2');
        t.equal([ result[1], result[2] ],[ null, null ],'green and red itself: null');
        t.equal(result[3],[ 'PRIMARY', 'SUPPORT_1', 'SUPPORT_2', 'BLUE' ],'the sources that pass');
        t.equal(( await messages(t,'INVALID_LEVEL_SOURCE') ).map(message => message.level),[ 'warning', 'warning' ],'INVALID_LEVEL_SOURCE twice');
    }
};
