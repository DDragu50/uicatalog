// dateFormat.test.mjs
//
// The "auto" cases of dateFormatTESTS.md (in the service's folder), by ID. DateFormat is a service: each case imports it
// in a fresh test page (the page-wide setting starts empty) and checks what its functions return and which console
// messages they write. T-04 compares the texts with Calendar's formatCalendarValue().

// Runs a function in the test page with the service module (and Calendar's module) as arguments; returns its result.
const run = ( t, fn, ...args ) => t.page.evaluate(async ( [ source, values ] ) =>
{
    const service = await import(componentUrl('dateFormat','dateFormatIndex.js'));
    const calendar = await import(componentUrl('calendar','calendarIndex.js'));
    return new Function('service','calendar','values',`return ( ${source} )(service,calendar,...values);`)(service,calendar,values);
},[ fn.toString(), args ]);
const messages = async ( t, label ) => ( await t.messages() ).filter(message => !label || message.text.includes(`[${label}]`));
const fresh = async t => { await t.page.reload(); await t.page.waitForFunction(() => window.harnessReady === true); };

export const cases =
{
    'T-01':async t =>
    {
        t.equal(await run(t,service => service.formatDate('2026-08-12')),'12 Aug 26','EU without a setting');
        await fresh(t);
        const result = await run(t,service =>
        {
            const taken = service.setDateDefaults({ format:'us' });
            const settings = service.getDateDefaults();
            return { taken, text:service.formatDate('2026-08-12'), settings:{ ...settings }, frozen:Object.isFrozen(settings) };
        });
        t.equal(result,{ taken:true, text:'Aug 12, 26', settings:{ format:'US' }, frozen:true },'US for the whole page');
        t.equal(await messages(t),[],'no console message');
    },
    'T-02':async t =>
    {
        const result = await run(t,service => [ service.setDateDefaults({ format:'German' }), service.formatDate('2026-08-12',{ type:'YEAR' }) ]);
        t.equal(result,[ true, '12 Aug 26' ],'EU kept, DATE used');
        const texts = ( await messages(t,'INVALID_OPTION') ).map(message => message.text);
        t.assert(texts.length === 2 && texts[0].startsWith('DateFormat [INVALID_OPTION]: invalid format "German"') && texts[1].includes('invalid type "YEAR"'),`two INVALID_OPTION warnings (${texts.join(' | ')})`);
    },
    'T-03':async t =>
    {
        const first = await run(t,service => [ service.setDateDefaults({ format:'ISO' }), service.setDateDefaults({ format:'US' }), service.formatDate('2026-08-12') ]);
        t.equal(first,[ true, false, '2026-08-12' ],'a second setting is ignored');
        t.equal(( await messages(t,'SETTINGS_ALREADY_IN_USE') ).length,1,'one SETTINGS_ALREADY_IN_USE warning');
        await fresh(t);
        const second = await run(t,service => [ service.formatDate('2026-08-12'), service.setDateDefaults({ format:'US' }), service.formatDate('2026-08-12') ]);
        t.equal(second,[ '12 Aug 26', false, '12 Aug 26' ],'a setting after the first use is ignored');
        t.equal(( await messages(t,'SETTINGS_ALREADY_IN_USE') ).map(message => message.level),[ 'warning' ],'warned');
    },
    'T-04':async t =>
    {
        const differences = await run(t,( service, calendar ) =>
        {
            const samples = { DATE:[ '2026-08-12', '2025-01-01', '2026-12-31' ], TIME:[ '00:05', '14:30', '12:00' ], DATETIME:[ '2026-08-12T09:05', '2026-12-31T23:59' ], MONTH:[ '2026-08', '2025-01' ], WEEK:[ '2026-W33', '2026-W01', '2020-W53' ] };
            const periods = { DATE:{ from:'2026-08-01', to:'2026-08-31' }, MONTH:{ from:'2026-01', to:'' } };
            const found = [];
            for ( const [ type, values ] of Object.entries(samples) )
            {
                for ( const dateFormat of service.DATE_FORMATS ) for ( const displayFormat of service.DATE_DISPLAY_FORMATS ) for ( const displayMode of service.DATE_DISPLAY_MODES )
                {
                    const options = { type, dateFormat, displayFormat, displayMode, locale:'en-GB', referenceTime:'2026-08-15T10:00' };
                    for ( const value of [ ...values, ...( periods[type] ? [ periods[type] ] : [] ) ] )
                    {
                        const mine = service.formatDate(value,options), theirs = calendar.formatCalendarValue(value,options);
                        if ( mine !== theirs ) { found.push(`${JSON.stringify(value)} ${type} ${dateFormat} ${displayFormat} ${displayMode}: "${mine}" ≠ "${theirs}"`); }
                    }
                }
            }
            return found;
        });
        t.equal(differences,[],'the same text as Calendar');
        t.equal(await messages(t),[],'no console message');
    },
    'T-05':async t =>
    {
        const result = await run(t,service => [ service.formatDate(''), service.formatDate(null), service.formatDate('2026-02-30'), service.formatDate('14:30'), service.formatDate({ from:'', to:'' }) ]);
        t.equal(result,[ '', '', '', '', '' ],'empty texts');
        t.equal(await messages(t),[],'no console message');
    },
    'T-06':async t =>
    {
        const result = await run(t,service => [ service.setDateDefaults({ format:'EU' }), service.formatDate('2026-08-12',{ dateFormat:'iso' }), service.resolveDateFormat('us'), service.resolveDateFormat(null), service.resolveDateFormat('XX') ]);
        t.equal(result,[ true, '2026-08-12', 'US', 'EU', 'EU' ],'the own format wins');
        t.equal(( await messages(t,'INVALID_OPTION') ).length,1,'INVALID_OPTION for "XX"');
    },
    'T-07':async t =>
    {
        const result = await run(t,service =>
        {
            const reference = '2026-08-12T16:30';
            return {
                long:service.formatDate('2026-08-12',{ displayFormat:'LONG', locale:'en-GB' }),
                relative:service.formatDate('2026-08-12T14:30',{ type:'DATETIME', displayMode:'RELATIVE', referenceTime:reference, locale:'en' }),
                both:service.formatDate('2026-08-12T14:30',{ type:'DATETIME', displayMode:'BOTH', referenceTime:reference, locale:'en' }),
                weeks:[ service.formatDate('2026-W33',{ type:'WEEK' }), service.formatDate('2026-W33',{ type:'WEEK', displayFormat:'LONG' }) ],
                german:service.formatDate('2026-08',{ type:'MONTH', locale:'de' }),
                expectedGerman:`${new Intl.DateTimeFormat('de',{ month:'short' }).format(new Date(2026,7,1))} 26`
            };
        });
        t.equal(result.long,'12 August 2026','long form');
        t.equal([ result.relative, result.both ],[ '2 hours ago', '12 Aug 26, 14:30 (2 hours ago)' ],'relative and both');
        t.equal(result.weeks,[ 'W33 26', 'Week 33, 2026' ],'week texts');
        t.equal(result.german,result.expectedGerman,'German month name');
    }
};
