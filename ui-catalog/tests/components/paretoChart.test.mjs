// paretoChart.test.mjs
//
// The "auto" cases of paretoChartTESTS.md (in the component's folder), by ID. Each case receives t (see
// tools/component-tests.mjs).

const ID = 'returns';
const ROOT = `#${ID}`;
const ITEMS = [ { name:'Damaged', value:250 }, { name:'Wrong size', value:400 }, { name:'Late', value:100 }, { name:'Other reasons', value:50 }, { name:'Lost', value:200 } ];
const BASE = { id:ID, title:'Return reasons', items:ITEMS };
const messages = async ( t, level, label ) => ( await t.messages() ).filter(message => message.level === level && message.text.includes(`[${label}]`));
const space = ( t, width ) => t.page.evaluate(value => { document.querySelector('#host').style.inlineSize = value; },width);
const rows = t => t.page.$$eval(`${ROOT} tbody tr`,elements => elements.map(row => row.classList.contains('ui-pareto-chart-threshold') ? `— ${row.textContent}` : ( { rank:row.querySelector('.ui-pareto-chart-rank')?.textContent, name:row.querySelector('.ui-pareto-chart-name').childNodes[0].textContent, length:row.querySelector('.ui-pareto-chart-bar').style.getPropertyValue('--ui-pareto-chart-length'), value:row.querySelector('.ui-pareto-chart-value').textContent, share:row.querySelector('.ui-pareto-chart-share')?.textContent ?? null, cumulative:row.querySelector('.ui-pareto-chart-cumulative')?.textContent ?? null, vital:row.classList.contains('ui-pareto-chart-row-vital') } )));

export const cases =
{
    'T-01':async t =>
    {
        await space(t,'40rem');
        await t.render(BASE);
        const found = ( await rows(t) ).filter(row => typeof row === 'object');
        t.equal(found.map(row => [ row.rank, row.name, row.length, row.value, row.share, row.cumulative ]),[
            [ '1', 'Wrong size', '100%', '400', '40%', '40%' ], [ '2', 'Damaged', '62.5%', '250', '25%', '65%' ], [ '3', 'Lost', '50%', '200', '20%', '85%' ],
            [ '4', 'Late', '25%', '100', '10%', '95%' ], [ '5', 'Other reasons', '12.5%', '50', '5%', '100%' ] ],'ranked, with bars, values, shares and running totals');
    },
    'T-02':async t =>
    {
        await space(t,'40rem');
        await t.render({ ...BASE, maxItems:3 });
        const found = ( await rows(t) ).filter(row => typeof row === 'object');
        t.equal(found.map(row => [ row.rank, row.name, row.value ]),[ [ '1', 'Wrong size', '400' ], [ '2', 'Damaged', '250' ], [ '', 'Other (3)', '350' ] ],'the largest and "Other" at the end');
        await t.call('destroy');
        await t.render({ ...BASE, showShare:false, showCumulative:false });
        t.equal(await t.page.$$eval(`${ROOT} thead th`,cells => cells.map(cell => cell.textContent)),[ '#', 'Name', 'Value' ],'no share and running total');
    },
    'T-03':async t =>
    {
        await space(t,'40rem');
        const summary = async () => ( await rows(t) ).map(row => ( typeof row === 'string' ? row : `${row.name}${row.vital ? ' *' : ''}` ));
        await t.render(BASE);
        t.equal(await summary(),[ 'Wrong size *', 'Damaged *', 'Lost *', '— 80% of the total reached', 'Late', 'Other reasons' ],'80%');
        await t.call('destroy');
        await t.render({ ...BASE, threshold:60 });
        t.equal(await summary(),[ 'Wrong size *', 'Damaged *', '— 60% of the total reached', 'Lost', 'Late', 'Other reasons' ],'60%');
        await t.call('destroy');
        await t.render({ ...BASE, threshold:0 });
        t.equal(await summary(),[ 'Wrong size', 'Damaged', 'Lost', 'Late', 'Other reasons' ],'none');
    },
    'T-04':async t =>
    {
        await space(t,'20rem');
        await t.render({ ...BASE, items:ITEMS.map(( item, index ) => ( { ...item, previous:item.value + index } )) });
        const shown = cell => getComputedStyle(cell).display !== 'none' && getComputedStyle(cell).position !== 'absolute' && cell.textContent.trim();
        t.equal(await t.page.$eval(`${ROOT} thead`,( head ) => [ ...head.querySelectorAll('th') ].filter(cell => getComputedStyle(cell).position !== 'absolute' && getComputedStyle(cell).display !== 'none' && !cell.querySelector('.ui-pareto-chart-visually-hidden')).map(cell => cell.textContent)),[ '#', 'Name', 'Value' ],'previous, share and running total step aside (the trend stays)');
        t.equal(await t.page.$eval(`${ROOT} tbody tr`,row => [ row.querySelector('.ui-pareto-chart-share').textContent, row.querySelector('.ui-pareto-chart-previous').textContent ]),[ '40%', '401' ],'still in the table for screen readers');
        t.equal(await t.page.evaluate(() => { const host = document.querySelector('#host'); return host.scrollWidth <= host.clientWidth; }),true,'no overflow');
    },
    'T-05':async t =>
    {
        await space(t,'40rem');
        await t.render(BASE);
        await t.call('setItems',[ { name:'A', value:1 }, { name:'B', value:3 } ]);
        t.equal(( await rows(t) ).filter(row => typeof row === 'object').map(row => row.name),[ 'B', 'A' ],'the new ranking');
    },
    'T-06':async t =>
    {
        await space(t,'40rem');
        await t.render(BASE);
        t.equal(await t.page.$eval(ROOT,element =>
        {
            const table = element.querySelector('table');
            return { name:document.getElementById(table.getAttribute('aria-labelledby')).textContent, columns:[ ...table.querySelectorAll('thead th[scope="col"]') ].length, rowHeaders:[ ...table.querySelectorAll('tbody th[scope="row"]') ].map(cell => cell.textContent), bars:[ ...table.querySelectorAll('.ui-pareto-chart-bar-cell') ].every(cell => cell.getAttribute('aria-hidden') === 'true') };
        }),{ name:'Return reasons', columns:5, rowHeaders:[ 'Wrong size, within the first 80%', 'Damaged, within the first 80%', 'Lost, within the first 80%', 'Late', 'Other reasons' ], bars:true },'a named table with headers');
    },
    'T-07':async t =>
    {
        await t.render({ ...BASE, title:'' });
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','TITLE_REQUIRED') ).length ],[ null, 1 ],'[TITLE_REQUIRED]');
        await t.render({ ...BASE, items:[] });
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','INVALID_ITEMS') ).length ],[ null, 1 ],'[INVALID_ITEMS]');
        await t.render(BASE);
        await t.call('setItems',[ { name:'A', value:-1 } ]);
        t.equal([ ( await messages(t,'error','INVALID_ITEMS') ).length, ( await rows(t) ).length ],[ 2, 6 ],'refused, the rows stay');
    },
    'T-08':async t =>
    {
        await space(t,'48rem');
        const previous = { 'Wrong size':380, 'Damaged':300, 'Lost':200, 'Late':null, 'Other reasons':49 };
        await t.render({ ...BASE, items:ITEMS.map(item => ( { ...item, previous:previous[item.name] } )) });
        const trends = () => t.page.$$eval(`${ROOT} tbody tr.ui-pareto-chart-row`,elements => elements.map(row => { const icon = row.querySelector('.ui-pareto-chart-trend-icon'); return [ row.querySelector('.ui-pareto-chart-previous').textContent, icon ? ( icon.classList.contains('ui-pareto-chart-trend-up') ? 'up' : icon.classList.contains('ui-pareto-chart-trend-down') ? 'down' : icon.textContent ) : '', row.querySelector('.ui-pareto-chart-trend .ui-pareto-chart-visually-hidden').textContent ]; }));
        t.equal(await trends(),[ [ '380', 'up', 'up from 380' ], [ '300', 'down', 'down from 300' ], [ '200', '–', 'unchanged from 200' ], [ '–', '', 'no previous value' ], [ '49', 'up', 'up from 49' ] ],'previous values and trends');
        t.equal(await t.page.$eval(`${ROOT} .ui-pareto-chart-trend-icon`,element => getComputedStyle(element).color),await t.page.evaluate(() => { const probe = document.createElement('span'); probe.style.color = 'var(--c-muted)'; document.body.appendChild(probe); const colour = getComputedStyle(probe).color; probe.remove(); return colour; }),'neutral grey');
        t.equal(await t.page.$eval(`${ROOT} .ui-pareto-chart-trend-up svg path`,element => [ getComputedStyle(element).strokeWidth, getComputedStyle(element).fill ]),[ '1.25px', 'none' ],'a slim arrow (a thin stroke, no fill)');
        t.equal(await t.page.$eval(`${ROOT} .ui-pareto-chart-trend-up svg`,element => { const box = element.getBoundingClientRect(); return box.width === box.height && box.width >= 12; }),true,'the arrow at its full size, not squeezed by the narrow column');
        t.equal(await t.page.$eval(`${ROOT} .ui-pareto-chart-trend-down svg`,element => getComputedStyle(element).rotate),'180deg','down: the same arrow turned');
        await t.call('destroy');
        await t.render({ ...BASE, trendTolerance:6, items:ITEMS.map(item => ( { ...item, previous:previous[item.name] } )) });
        t.equal(( await trends() ).map(row => row[1]),[ '–', 'down', '–', '', '–' ],'within 6%: unchanged');
        await t.call('destroy');
        await t.render({ ...BASE, maxItems:3, items:ITEMS.map(item => ( { ...item, previous:previous[item.name] } )) });
        t.equal(( await trends() ).at(-1).slice(0,2),[ '249', 'up' ],'"Other" adds up the previous values of its items');
        await t.call('destroy');
        await t.render(BASE);
        t.equal(await t.page.$$eval(`${ROOT} .ui-pareto-chart-previous, ${ROOT} .ui-pareto-chart-trend`,elements => elements.length),0,'without previous values: no previous and no trend column');
    },
    'T-09':async t =>
    {
        await space(t,'48rem');
        const items = ITEMS.map(item => ( { ...item, previous:item.value } ));
        const order = () => t.page.$$eval(`${ROOT} thead tr > *`,cells => cells.map(cell => cell.className.replace('ui-pareto-chart-','')));
        await t.render({ ...BASE, items });
        t.equal(await order(),[ 'rank', 'name', 'trend', 'bar-cell', 'value', 'previous', 'share', 'cumulative' ],'DEFAULT: trend and bar before the values');
        t.equal(await t.page.$eval(`${ROOT} tbody tr`,row => [ ...row.querySelectorAll('.ui-pareto-chart-rank, .ui-pareto-chart-value, .ui-pareto-chart-previous, .ui-pareto-chart-share, .ui-pareto-chart-cumulative') ].map(cell => getComputedStyle(cell).textAlign)),[ 'end', 'end', 'end', 'end', 'end' ],'every number aligned right');
        t.equal(await t.page.$$eval(`${ROOT} tbody .ui-pareto-chart-value`,cells => [ ...new Set(cells.map(cell => getComputedStyle(cell).fontWeight)) ].length),1,'every value in the same weight (the vital few not bold)');
        const gap = await t.page.$eval(ROOT,root => { const last = root.querySelector('.ui-pareto-chart-row-last-vital > td'), other = root.querySelector('tbody tr:first-child > td'); return parseFloat(getComputedStyle(last).paddingBottom) - parseFloat(getComputedStyle(other).paddingBottom); });
        t.assert(gap > 0,'more space above the threshold line');
        await t.call('destroy');
        await t.render({ ...BASE, items, variant:'VALUES_FIRST', showShare:false });
        t.equal(await order(),[ 'rank', 'name', 'value', 'trend', 'bar-cell', 'previous', 'cumulative' ],'VALUES_FIRST: the value before the trend and the bar, the previous value after; share hidden');
    },
    'T-10':async t =>
    {
        await space(t,'48rem');
        const colourOf = token => t.page.evaluate(name => { const probe = document.createElement('span'); probe.style.backgroundColor = `var(${name})`; document.querySelector('#host').appendChild(probe); const colour = getComputedStyle(probe).backgroundColor; probe.remove(); return colour; },token);
        const bars = () => t.page.$$eval(`${ROOT} .ui-pareto-chart-bar`,elements => [ getComputedStyle(elements[0]).backgroundColor, getComputedStyle(elements.at(-1)).backgroundColor ]);
        await t.page.evaluate(() => document.documentElement.setAttribute('data-theme','light'));
        await t.render(BASE);
        t.equal(await bars(),[ await colourOf('--c-support-1'), await colourOf('--c-support-1-light-60') ],'default SUPPORT_1: the vital few the colour, the others its light step');
        for ( const [ color, token ] of [ [ 'primary', '--c-primary' ], [ 'support_2', '--c-support-2' ], [ 'SUPPORT-3', '--c-support-3' ] ] )
        {
            await t.call('destroy');
            await t.render({ ...BASE, barColor:color });
            t.equal(await bars(),[ await colourOf(token), await colourOf(`${token}-light-60`) ],`${color}: two shades of it`);
        }
        await t.page.evaluate(() => document.documentElement.setAttribute('data-theme','dark'));
        t.equal(await bars(),[ await colourOf('--c-support-3-light-60'), await colourOf('--c-support-3-light-20') ],'dark theme: two lighter steps, the vital few still the stronger');
        await t.page.evaluate(() => document.documentElement.removeAttribute('data-theme'));
        await t.call('destroy');
        await t.render({ ...BASE, barColor:'PURPLE' });
        t.equal(( await messages(t,'warning','INVALID_OPTION') ).some(message => message.text.includes('barColor')),true,'an unknown colour: INVALID_OPTION, the default used');
        t.equal(await bars(),[ await colourOf('--c-support-1'), await colourOf('--c-support-1-light-60') ],'the default colour');
    },
    'T-11':async t =>
    {
        await space(t,'48rem');
        await t.render({ ...BASE, showPrevious:false, items:ITEMS.map(item => ( { ...item, previous:item.value + 10 } )) });
        t.equal(await t.page.$$eval(`${ROOT} .ui-pareto-chart-previous`,elements => elements.length),0,'no previous column');
        t.equal(await t.page.$$eval(`${ROOT} tbody .ui-pareto-chart-trend-down`,elements => elements.length),ITEMS.length,'the trend stays');
    }
};
