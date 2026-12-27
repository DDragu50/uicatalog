// numberFormat.test.mjs
//
// The "auto" cases of numberFormatTESTS.md (in the service's folder), by ID. NumberFormat is a service: each case
// imports it in the test page and checks what its functions return and which console messages they write.

// Runs a function in the test page with the service module as its first argument; returns its result.
const run = ( t, fn, ...args ) => t.page.evaluate(async ( [ source, values ] ) =>
{
    const service = await import(componentUrl('numberFormat','numberFormatIndex.js'));
    return new Function('service','values',`return ( ${source} )(service,...values);`)(service,values);
},[ fn.toString(), args ]);
const messages = async ( t, label ) => ( await t.messages() ).filter(message => !label || message.text.includes(`[${label}]`));

export const cases =
{
    'T-01':async t =>
    {
        const result = await run(t,service =>
        {
            const given = service.resolveNumberLocale('de');
            document.documentElement.lang = 'fr';
            const page = service.resolveNumberLocale('');
            document.documentElement.removeAttribute('lang');
            return [ given, page, service.resolveNumberLocale() === undefined ];
        });
        t.equal(result,[ 'de', 'fr', true ],'given, page language, browser');
    },
    'T-02':async t =>
    {
        const result = await run(t,service =>
        {
            const options = { maximumFractionDigits:1 };
            const copy = service.checkNumberFormat(options,'en');
            return { copy, same:copy === options, none:service.checkNumberFormat(undefined,'en'), refused:service.checkNumberFormat({ style:'money' },'en'), text:service.checkNumberFormat('1 decimal','en') };
        });
        t.equal(result,{ copy:{ maximumFractionDigits:1 }, same:false, none:{}, refused:null, text:null },'copy, {}, null, null');
        t.equal(await messages(t),[],'no console message');
    },
    'T-03':async t =>
    {
        const result = await run(t,service =>
        {
            const pairs = [ [ 1234.5, { locale:'en' } ], [ 1234.5, { locale:'de' } ], [ 1234.5, { locale:'de', format:{ style:'currency', currency:'EUR' } } ], [ 0.256, { locale:'en', format:{ style:'percent', maximumFractionDigits:1 } } ] ];
            return {
                mine:pairs.map(( [ value, options ] ) => service.formatNumber(value,options)),
                browser:pairs.map(( [ value, options ] ) => new Intl.NumberFormat(options.locale,options.format ?? {}).format(value)),
                text:service.formatNumber('42',{ locale:'en' })
            };
        });
        t.equal(result.mine,result.browser,'the browser\'s texts');
        t.equal(result.text,'42','a numeric text');
        t.equal(await messages(t),[],'no console message');
    },
    'T-04':async t =>
    {
        t.equal(await run(t,service => [ NaN, Infinity, 'abc', null ].map(value => service.formatNumber(value,{ locale:'en' }))),[ '', '', '', '' ],'empty texts');
        const warnings = await messages(t,'INVALID_VALUE');
        t.assert(warnings.length === 4 && warnings.every(message => message.level === 'warning' && message.text.startsWith('NumberFormat [INVALID_VALUE]: ')),`four INVALID_VALUE warnings (${warnings.length})`);
    },
    'T-05':async t =>
    {
        t.equal(await run(t,service => service.formatNumber(1234.5,{ locale:'en', format:{ style:'money' } })),'1,234.5','the plain format');
        t.equal(( await messages(t,'INVALID_OPTION') ).map(message => message.level),[ 'warning' ],'one INVALID_OPTION warning');
    }
};
