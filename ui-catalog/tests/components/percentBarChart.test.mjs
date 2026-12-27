// percentBarChart.test.mjs
//
// The "auto" cases of percentBarChartTESTS.md (in the component's folder), by ID. Each case receives t (see
// tools/component-tests.mjs).

const ID = 'channels';
const ROOT = `#${ID}`;
const MONTHS = Array.from({ length:12 },( _, index ) => `2026-${String(index + 1).padStart(2,'0')}`);
const every = value => MONTHS.map(() => value);
const BASE = { id:ID, tableView:true, title:'Channels', xType:'DATE', categories:MONTHS, prefix:'$', series:[ { name:'Online', values:every(600) }, { name:'Stores', values:every(300) }, { name:'Phone', values:every(100) } ] };
const OPTIONS = { args:[ { $callback:'onSeriesToggle' }, { $callback:'onRangeChange' } ], stylesheets:[ 'axesFrame', 'chartLegend', 'table', 'button', 'tooltip', 'pagination', 'loader', 'message', 'checkboxRadio' ] };
const messages = async ( t, level, label ) => ( await t.messages() ).filter(message => message.level === level && message.text.includes(`[${label}]`));
const space = ( t, width ) => t.page.evaluate(value => { document.querySelector('#host').style.inlineSize = value; },width);
const colourOf = ( t, token ) => t.page.evaluate(name => { const probe = document.createElement('span'); probe.style.color = `var(${name})`; document.body.appendChild(probe); const colour = getComputedStyle(probe).color; probe.remove(); return colour; },token);
const parts = t => t.page.$$eval(`${ROOT} .ui-percent-bar-chart-part`,elements => elements.map(element => { const box = element.getBoundingClientRect(); return { cls:[ ...element.classList ].find(name => name.includes('slot')), fill:getComputedStyle(element).fill, top:box.top, bottom:box.bottom, height:box.height, width:Math.round(box.width) }; }));
const frameCount = t => t.page.evaluate(id => document.querySelectorAll(`#${id}-frame .ui-axes-frame-x-label`).length,ID);
const pixels = ( t, token ) => t.page.evaluate(name => { const probe = document.createElement('div'); probe.style.inlineSize = `var(${name})`; document.querySelector('#host').appendChild(probe); const size = Math.round(probe.getBoundingClientRect().width); probe.remove(); return size; },token);
const yOf = ( t, value ) => t.page.evaluate(( [ id, number ] ) => { const svg = document.querySelector(`#${id}-frame svg`).getBoundingClientRect(); const label = [ ...document.querySelectorAll(`#${id}-frame .ui-axes-frame-y-label`) ].find(element => element.textContent === `${number}%`); return label ? svg.top + Number(label.getAttribute('y')) : null; },[ ID, value ]);

export const cases =
{
    'T-01':async t =>
    {
        await space(t,'48rem');
        await t.render(BASE,OPTIONS);
        const found = await parts(t);
        t.equal(found.length,36,'three parts per month');
        const [ online, stores, phone ] = found.slice(0,3);
        const zero = await yOf(t,0), hundred = await yOf(t,100);
        t.assert(Math.abs(online.bottom - zero) <= 1 && Math.abs(phone.top - hundred) <= 1,'from 0% to 100%');
        const full = zero - hundred;
        t.assert(Math.abs(online.height / full - 0.6) < 0.02 && online.top > stores.top && stores.top > phone.top,'Online 60% at the bottom, then Stores, Phone at the top');
        t.assert(online.top - stores.bottom >= 1,'a gap between parts');
        t.equal([ ...new Set(found.map(part => part.cls)) ],[ 'ui-percent-bar-chart-slot-1', 'ui-percent-bar-chart-slot-2', 'ui-percent-bar-chart-slot-3' ],'one slot per series');
        t.equal(found.slice(0,3).map(part => part.fill),[ await colourOf(t,'--c-chart-mono-1'), await colourOf(t,'--c-chart-mono-2'), await colourOf(t,'--c-chart-mono-3') ],'shades of one colour (ChartColors default for three)');
        await t.call('destroy');
        await t.render({ ...BASE, series:[ ...BASE.series, { name:'Partners', values:every(50) } ] },OPTIONS);
        t.equal(( await parts(t) ).slice(0,4).map(part => part.fill),[ await colourOf(t,'--c-chart-1'), await colourOf(t,'--c-chart-2'), await colourOf(t,'--c-chart-3'), await colourOf(t,'--c-chart-4') ],'four series: the ChartColors default for four (two colours)');
    },
    'T-02':async t =>
    {
        await space(t,'20rem');
        const counts = {};
        for ( const thickness of [ 'SLIM', 'LARGE' ] )
        {
            await t.render({ ...BASE, thickness },OPTIONS);
            counts[thickness] = await frameCount(t);
            t.equal(( await parts(t) )[0].width,await pixels(t,`--chart-bar-${thickness.toLowerCase()}`),`${thickness} bars`);
            await t.call('destroy');
        }
        t.assert(counts.LARGE < counts.SLIM,`large bars show fewer months (${counts.SLIM} → ${counts.LARGE})`);
    },
    'T-03':async t =>
    {
        await space(t,'48rem');
        await t.render(BASE,OPTIONS);
        await t.page.click(`${ROOT} .ui-chart-legend-item[data-index="2"]`);
        const found = await parts(t);
        const full = await yOf(t,0) - await yOf(t,100);
        t.assert(found.length === 24 && Math.abs(found[0].height / full - 2 / 3) < 0.02,'Online is two thirds of the bar');
        const calls = await t.calls('onSeriesToggle');
        t.equal([ calls[0].args[0], calls[0].args[1] ],[ { index:2, name:'Phone', visible:false, visibleIndexes:[ 0, 1 ] }, `instance(${ID})` ],'reported');
    },
    'T-04':async t =>
    {
        await space(t,'48rem');
        await t.render(BASE,OPTIONS);
        await t.page.focus(`${ROOT} .ui-axes-frame-plot`);
        t.equal(await t.page.$$eval(`${ROOT} .ui-axes-frame-detail`,rows => rows.map(row => row.textContent)),[ 'Phone$10010%', 'Stores$30030%', 'Online$60060%' ],'values and shares, top to bottom');
    },
    'T-05':async t =>
    {
        await space(t,'80rem');
        await t.render(BASE,OPTIONS);
        await t.page.click(`#${ID}-view`);
        await t.page.waitForSelector(`${ROOT} .ui-percent-bar-chart-table table`);
        const table = await t.page.$eval(`${ROOT} .ui-percent-bar-chart-table`,element => ( { rows:element.querySelectorAll('tbody tr').length, cells:[ ...element.querySelector('tbody tr').querySelectorAll('td') ].map(cell => cell.textContent.trim()) } ));
        t.equal(table.rows,12,'12 months');
        t.assert(table.cells.includes('$600 (60%)') && table.cells.includes('$1,000'),`value with share, and the total (${table.cells})`);
    },
    'T-06':async t =>
    {
        await space(t,'48rem');
        await t.render(BASE,OPTIONS);
        await t.call('setSeries',BASE.series.slice(0,2));
        t.equal(( await parts(t) ).length,24,'two parts per month');
        await t.call('setThickness','LARGE');
        t.equal(( await parts(t) )[0].width,await pixels(t,'--chart-bar-large'),'large bars');
    },
    'T-07':async t =>
    {
        await t.render(BASE,OPTIONS);
        t.equal(await t.page.evaluate(id =>
        {
            const figure = document.querySelector(`#${id}-frame`), view = document.querySelector(`#${id}-view`);
            return { name:document.getElementById(figure.getAttribute('aria-labelledby')).textContent, plot:figure.querySelector('.ui-axes-frame-plot').getAttribute('role'), parts:figure.querySelector('svg').getAttribute('aria-hidden'), controls:view.getAttribute('aria-controls') };
        },ID),{ name:'Channels', plot:'group', parts:'true', controls:`${ID}-values` },'a named figure to explore, a button that controls the table');
    },
    'T-08':async t =>
    {
        await t.render({ ...BASE, title:'' },OPTIONS);
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','TITLE_REQUIRED') ).length ],[ null, 1 ],'[TITLE_REQUIRED]');
        await t.render({ ...BASE, series:BASE.series.slice(0,1) },OPTIONS);
        await t.render({ ...BASE, series:[ { name:'A', values:every(-1) }, BASE.series[1] ] },OPTIONS);
        const six = [ 'A', 'B', 'C', 'D', 'E', 'F' ].map(name => ( { name, values:every(10) } ));
        await t.render({ ...BASE, series:six },OPTIONS);
        t.equal([ ( await messages(t,'error','INVALID_SERIES') ).length, await t.page.$(ROOT) ],[ 3, null ],'one series, a negative value, six series: [INVALID_SERIES], nothing drawn');
        await t.render(BASE,OPTIONS);
        await t.call('setSeries',six);
        await t.call('setSeries',BASE.series.slice(0,1));
        t.equal([ ( await messages(t,'error','INVALID_SERIES') ).length, ( await parts(t) ).length ],[ 5, 36 ],'setSeries with six or one series: refused, the three series kept');
        await t.render({ ...BASE, target:50 },OPTIONS);
        t.equal([ ( await messages(t,'warning','OPTION_IGNORED') ).length, await t.page.$(`${ROOT} .ui-axes-frame-target-line`) ],[ 1, null ],'[OPTION_IGNORED]: no target');
    },
    'T-09':async t =>
    {
        await t.render({ ...BASE, categories:[], series:BASE.series.map(item => ( { ...item, values:[] } )) },OPTIONS);
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','PART_FAILED') ).length ],[ null, 1 ],'[PART_FAILED]');
        await space(t,'20rem');
        const years = [ ...MONTHS, ...MONTHS.map(month => month.replace('2026','2027')) ];
        await t.render({ ...BASE, categories:years, series:BASE.series.map(item => ( { ...item, values:[ ...item.values, ...item.values ] } )) },OPTIONS);
        await t.page.click(`#${ID}-frame-earlier`);
        const calls = await t.calls('onRangeChange');
        t.equal([ calls.length, calls[0].args[1] ],[ 1, `instance(${ID})` ],'the frame\'s move, reported with the chart');
    },
    'T-10':async t =>
    {
        await t.page.evaluate(value => { document.querySelector('#host').style.inlineSize = value; },'60rem');
        await t.render({ ...BASE, legend:{ orientation:'VERTICAL', selectionStyle:'CHIP' } },OPTIONS);
        await t.page.waitForTimeout(100);
        const place = () => t.page.evaluate(id =>
        {
            const root = document.getElementById(id), drawing = root.querySelector('.ui-percent-bar-chart-frame').getBoundingClientRect(), legend = document.getElementById(`${id}-legend`);
            const box = legend.getBoundingClientRect();
            return { beside:box.left >= drawing.right - 1, under:box.top >= drawing.bottom - 1, classes:[ 'ui-chart-legend-vertical', 'ui-chart-legend-style-chip' ].every(name => legend.classList.contains(name)), side:root.classList.contains('ui-percent-bar-chart-legend-side') };
        },ID);
        let found = await place();
        t.equal([ found.side, found.classes, found.beside ],[ true, true, true ],'beside the drawing, vertical, chips');
        await t.page.evaluate(value => { document.querySelector('#host').style.inlineSize = value; },'22rem');
        await t.page.waitForTimeout(150);
        found = await place();
        t.equal([ found.beside, found.under ],[ false, true ],'narrow: under the drawing');
    },
    'T-11':async t =>
    {
        await t.page.evaluate(() => { document.querySelector('#host').style.inlineSize = '40rem'; });
        await t.render({ ...BASE, tableView:false },OPTIONS);
        t.equal([ await t.page.$(`#${ID}-view`), await t.page.$(`${ROOT} .ui-percent-bar-chart-table table`) ],[ null, null ],'by default: no button, no table');
        await t.call('showTable',true);
        t.equal(( await t.messages() ).filter(message => message.level === 'warning' && message.text.includes('[INVALID_OPTION]')).length,1,'showTable() warns [INVALID_OPTION]');
        await t.call('destroy');
        await t.render(BASE,OPTIONS);
        await t.page.waitForTimeout(150);
        const height = await t.page.$eval(ROOT,element => Math.round(element.getBoundingClientRect().height));
        await t.page.click(`#${ID}-view`);
        await t.page.waitForSelector(`${ROOT} .ui-percent-bar-chart-table table`);
        const found = await t.page.$eval(ROOT,( element, selectors ) => ( { height:Math.round(element.getBoundingClientRect().height), drawing:( style => ( style.display === 'none' || style.visibility === 'hidden' ? 'none' : 'shown' ) )(getComputedStyle(element.querySelector(selectors.drawing))), legend:element.querySelector(selectors.legend) ? getComputedStyle(element.querySelector(selectors.legend)).display : 'none', scroll:getComputedStyle(element.querySelector('.ui-percent-bar-chart-table .ui-table-scroll-area')).overflowY, button:document.getElementById(`${element.id}-view`).textContent.trim(), sticky:element.querySelector('.ui-table').classList.contains('ui-table-sticky'), sort:element.querySelectorAll('.ui-percent-bar-chart-table thead button').length } ),{ drawing:`#${ID}-frame .ui-axes-frame-plot`.replace('${ID}',ID), legend:'.ui-percent-bar-chart-legend' });
        t.equal(found,{ height, drawing:'none', legend:'none', scroll:'auto', button:'Show chart', sticky:false, sort:0 },'the table in the same space, the chart hidden, a basic table');
        const shown = await t.page.$$eval(`#${ID}-frame .ui-axes-frame-x-label`,elements => elements.length);
        t.equal(await t.page.$$eval(`${ROOT} .ui-percent-bar-chart-table tbody tr`,rows => rows.length),shown,'one row per period shown');
        if ( await t.page.$eval(`#${ID}-frame-earlier`,element => !element.disabled) )
        {
            const first = await t.page.$eval(`${ROOT} .ui-percent-bar-chart-table tbody tr`,row => row.textContent);
            await t.page.click(`#${ID}-frame-earlier`);
            await t.page.waitForFunction(( [ root, text ] ) => document.querySelector(`${root} .ui-percent-bar-chart-table tbody tr`)?.textContent !== text,{},[ ROOT, first ]);
            t.assert(true,'the range bar moves the rows');
        }
        await t.page.click(`#${ID}-view`);
        t.equal(await t.page.$eval(ROOT,( element, drawing ) => [ ( style => style.display !== 'none' && style.visibility !== 'hidden' )(getComputedStyle(element.querySelector(drawing))), element.style.blockSize, document.getElementById(`${element.id}-view`).textContent.trim() ],`#${ID}-frame .ui-axes-frame-plot`.replace('${ID}',ID)),[ true, '', 'Show table' ],'back to the chart');
    },
    'T-12':async t =>
    {
        // A narrow space: the table keeps its grid (it scrolls sideways) instead of cards; no row numbers.
        await space(t,'24rem');
        await t.render({ ...BASE, tableView:true },OPTIONS);
        await t.page.click(`#${ID}-view`);
        await t.page.waitForSelector(`${ROOT} .ui-table`);
        t.equal(await t.page.$eval(`${ROOT} .ui-table`,root => ( { cards:root.classList.contains('ui-table-cards'), counter:root.querySelectorAll('.ui-table-counter').length, area:root.querySelector('.ui-table-scroll-area')?.getAttribute('role') ?? null, lead:root.querySelector('thead th.ui-table-lead') !== null, columns:root.querySelectorAll('thead th[data-field]').length > 1 } )),{ cards:false, counter:0, area:'region', lead:true, columns:true },'a grid in a sideways scrolling region, the first column fixed, no "#"');
    },
    'T-13':async t =>
    {
        await space(t,'48rem');
        const colors = [ '--c-chart-support1-2', 'var(--c-chart-amber-3)', '--c-chart-support2-3' ];
        await t.render({ ...BASE, colors },OPTIONS);
        const wanted = [ await colourOf(t,'--c-chart-support1-2'), await colourOf(t,'--c-chart-amber-3'), await colourOf(t,'--c-chart-support2-3') ];
        t.equal(( await parts(t) ).slice(0,3).map(part => part.fill),wanted,'each series in its colour');
        t.equal(await t.page.$$eval(`${ROOT} .ui-chart-legend-mark`,marks => marks.map(mark => getComputedStyle(mark).color)),wanted,'the legend marks the same');
        await t.call('setSeries',[ ...BASE.series, { name:'Partners', values:every(50) } ]);
        t.equal([ ( await messages(t,'warning','INVALID_OPTION') ).some(message => /colors/.test(message.text)), ( await parts(t) )[3].fill === wanted[0] ],[ true, false ],'four series, three colours: [INVALID_OPTION], the default palette');
        await t.call('destroy');
        await t.render({ ...BASE, colors:[ '--c-chart-1' ] },OPTIONS);
        t.equal(( await messages(t,'warning','INVALID_OPTION') ).filter(message => /colors/.test(message.text)).length,2,'one colour: [INVALID_OPTION]');
    }
};
