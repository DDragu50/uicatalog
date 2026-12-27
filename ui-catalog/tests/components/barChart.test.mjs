// barChart.test.mjs
//
// The "auto" cases of barChartTESTS.md (in the component's folder), by ID. Each case receives t (see
// tools/component-tests.mjs).

const ID = 'sales';
const ROOT = `#${ID}`;
const MONTHS = Array.from({ length:12 },( _, index ) => `2026-${String(index + 1).padStart(2,'0')}`);
const ONLINE = MONTHS.map(( _, index ) => 30000 + index * 4000);
const STORES = MONTHS.map(( _, index ) => 50000 - index * 1000);
const BASE = { id:ID, tableView:true, title:'Sales', xType:'DATE', categories:MONTHS, prefix:'$', series:[ { name:'Online', values:ONLINE }, { name:'Stores', values:STORES } ] };
const OPTIONS = { args:[ { $callback:'onSeriesToggle' }, { $callback:'onRangeChange' } ], stylesheets:[ 'axesFrame', 'chartLegend', 'table', 'button', 'tooltip', 'pagination', 'loader', 'message', 'checkboxRadio' ] };
const messages = async ( t, level, label ) => ( await t.messages() ).filter(message => message.level === level && message.text.includes(`[${label}]`));
const space = ( t, width ) => t.page.evaluate(value => { document.querySelector('#host').style.inlineSize = value; },width);
const settle = t => t.page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const bars = t => t.page.$$eval(`${ROOT} .ui-bar-chart-bar`,elements => elements.map(element => { const box = element.getBoundingClientRect(); return { cls:[ ...element.classList ].filter(name => name !== 'ui-bar-chart-bar').join(' '), top:box.top, bottom:box.bottom, left:box.left, width:Math.round(box.width), fill:getComputedStyle(element).fill }; }));
const frameCount = t => t.page.evaluate(() => document.querySelector('#sales-frame') && [ ...document.querySelectorAll('#sales-frame .ui-axes-frame-x-label') ].length);
const colourOf = ( t, token ) => t.page.evaluate(name => { const probe = document.createElement('span'); probe.style.color = `var(${name})`; document.body.appendChild(probe); const colour = getComputedStyle(probe).color; probe.remove(); return colour; },token);
const pixels = ( t, token ) => t.page.evaluate(name => { const probe = document.createElement('div'); probe.style.inlineSize = `var(${name})`; document.querySelector('#host').appendChild(probe); const size = Math.round(probe.getBoundingClientRect().width); probe.remove(); return size; },token);

export const cases =
{
    'T-01':async t =>
    {
        await space(t,'48rem');
        await t.render(BASE,OPTIONS);
        let found = await bars(t);
        t.equal([ found.length, found.filter(bar => bar.cls === 'ui-bar-chart-slot-1').length, found.filter(bar => bar.cls === 'ui-bar-chart-slot-2').length ],[ 24, 12, 12 ],'one bar per month and series, shades of one colour');
        t.equal(found[0].fill,await colourOf(t,'--c-chart-mono-1'),'the first chart colour');
        t.assert(found[0].left < found[1].left && found[1].left - ( found[0].left + found[0].width ) <= 3,'side by side');
        await t.call('destroy');
        const four = [ 'A', 'B', 'C', 'D' ].map(( name, index ) => ( { name, values:MONTHS.map(() => 1000 * ( index + 1 )) } ));
        four[0].values[11] = -500;
        await t.render({ ...BASE, series:four },OPTIONS);
        found = await bars(t);
        t.equal([ ...new Set(found.map(bar => bar.cls)) ],[ 'ui-bar-chart-slot-1', 'ui-bar-chart-slot-2', 'ui-bar-chart-slot-3', 'ui-bar-chart-slot-4' ],'four series: four slots');
        const negative = found.filter(bar => bar.cls === 'ui-bar-chart-slot-1').at(-1), positive = found.filter(bar => bar.cls === 'ui-bar-chart-slot-2').at(-1);
        t.assert(Math.abs(negative.top - positive.bottom) <= 1 && negative.bottom > positive.bottom,'a negative value goes below zero');
    },
    'T-02':async t =>
    {
        await space(t,'30rem');
        const counts = {};
        for ( const thickness of [ 'SLIM', 'LARGE' ] )
        {
            await t.render({ ...BASE, thickness, series:[ ...BASE.series, { name:'Phone', values:STORES } ] },OPTIONS);
            counts[thickness] = await frameCount(t);
            t.equal(( await bars(t) )[0].width,await pixels(t,`--chart-bar-${thickness.toLowerCase()}`),`${thickness} bars`);
            await t.call('destroy');
        }
        t.assert(counts.LARGE < counts.SLIM,`large bars show fewer months (${counts.SLIM} → ${counts.LARGE})`);
        await t.render({ ...BASE, thickness:'LARGE' },OPTIONS);
        t.equal(await t.page.evaluate(() => { const host = document.querySelector('#host'); return host.scrollWidth <= host.clientWidth; }),true,'no scrolling');
    },
    'T-03':async t =>
    {
        await space(t,'48rem');
        await t.render({ ...BASE, target:60000 },OPTIONS);
        const stars = () => t.page.$$eval(`${ROOT} .ui-bar-chart-star`,elements => elements.map(element => { const box = element.getBoundingClientRect(); return { cls:[ ...element.classList ].filter(name => name !== 'ui-bar-chart-star').join(' '), centre:box.left + box.width / 2, top:box.top, bottom:box.bottom, width:box.width, fill:getComputedStyle(element).fill }; }));
        const found = await bars(t), above = await stars();
        t.equal(above.length,ONLINE.filter(value => value > 60000).length,'one star per bar above the target');
        const bar = found.filter(item => item.cls === 'ui-bar-chart-slot-1').at(-1), star = above.at(-1);
        t.equal([ star.cls, star.fill ],[ 'ui-bar-chart-slot-1', bar.fill ],'in the colour of its bar');
        t.assert(Math.abs(star.centre - ( bar.left + bar.width / 2 )) <= 1 && star.width <= bar.width + 0.5,'over its bar, no wider than it');
        const gap = await pixels(t,'--chart-bar-gap');
        t.assert(above.every(item => { const own = found.filter(one => one.cls === item.cls).find(one => Math.abs(item.centre - ( one.left + one.width / 2 )) <= 1); return own && item.bottom <= own.top + 0.5 && own.top - item.bottom <= gap + 3; }),'each just over its own bar, a bar gap apart (the star\'s lower points sit a little above its box)');
        const plotTop = await t.page.$eval(`${ROOT} .ui-axes-frame-plot`,element => element.getBoundingClientRect().top);
        t.assert(above.every(item => item.top >= plotTop),'inside the drawing (room kept above the highest bar)');
        t.equal(found.every(item => item.cls.startsWith('ui-bar-chart-slot-')),true,'the bars keep their colour');
        await t.call('destroy');
        await t.render({ ...BASE, target:60000, series:[ { name:'Online', values:ONLINE } ] },OPTIONS);
        t.equal([ ( await stars() ).length, ( await bars(t) ).every(item => item.cls === 'ui-bar-chart-slot-1') ],[ ONLINE.filter(value => value > 60000).length, true ],'one series: stars, and the bars in their colour');
    },
    'T-04':async t =>
    {
        await space(t,'48rem');
        await t.render(BASE,OPTIONS);
        t.equal(await t.page.$$eval(`${ROOT} .ui-chart-legend-item`,elements => elements.map(element => element.textContent)),[ 'Online', 'Stores' ],'a legend');
        await t.page.click(`${ROOT} .ui-chart-legend-item[data-index="1"]`);
        const found = await bars(t);
        t.equal([ found.length, [ ...new Set(found.map(bar => bar.cls)) ] ],[ 12, [ 'ui-bar-chart-slot-1' ] ],'Stores hidden, Online keeps its colour');
        const calls = await t.calls('onSeriesToggle');
        t.equal(calls.map(call => call.args[0]),[ { index:1, name:'Stores', visible:false, visibleIndexes:[ 0 ], mode:'TOGGLE' } ],'reported');
        t.equal(calls[0].args[1],`instance(${ID})`,'with the instance');
        await t.call('destroy');
        await t.render({ ...BASE, series:[ BASE.series[0] ] },OPTIONS);
        t.equal(await t.page.$(`${ROOT} .ui-chart-legend`),null,'no legend for one series');
    },
    'T-05':async t =>
    {
        await space(t,'48rem');
        await t.render({ ...BASE, target:60000 },OPTIONS);
        await t.page.focus(`${ROOT} .ui-axes-frame-plot`);
        t.equal(await t.page.$eval(`${ROOT} .ui-axes-frame-details`,element => [ element.querySelector('.ui-axes-frame-details-title').textContent, [ ...element.querySelectorAll('.ui-axes-frame-detail') ].map(row => row.textContent) ]),[ "Dec'26", [ 'Online$74,000,23% above target', 'Stores$39,000,35% below target' ] ],'the values of December');
        await t.page.keyboard.press('ArrowLeft');
        t.equal(await t.page.$eval(`${ROOT} .ui-axes-frame-announcer`,element => element.textContent),"Nov'26, Online $70,000, 17% above target, Stores $40,000, 33% below target",'announced with the keyboard');
    },
    'T-06':async t =>
    {
        await space(t,'48rem');
        await t.render(BASE,OPTIONS);
        await t.page.click(`#${ID}-view`);
        await t.page.waitForSelector(`${ROOT} .ui-bar-chart-table table`);
        t.equal(await t.page.$eval(`${ROOT} .ui-bar-chart-table`,element => [ element.hidden, element.querySelectorAll('tbody tr').length, [ ...element.querySelectorAll('thead th') ].map(cell => cell.textContent.trim()).filter(Boolean) ]),[ false, 12, [ 'Period', 'Online', 'Stores' ] ],'every month and series');
        t.equal(await t.page.$eval(`#${ID}-view`,element => [ element.textContent.trim(), element.getAttribute('aria-expanded') ]),[ 'Show chart', 'true' ],'the button shows the chart again');
        await t.page.click(`#${ID}-view`);
        t.equal(await t.page.$eval(`${ROOT} .ui-bar-chart-table`,element => [ element.hidden, element.children.length ]),[ true, 0 ],'hidden again');
    },
    'T-07':async t =>
    {
        await space(t,'48rem');
        await t.render({ ...BASE, target:60000 },OPTIONS);
        await t.call('setSeries',[ { name:'Online', values:ONLINE } ]);
        t.equal([ await t.page.$(`${ROOT} .ui-chart-legend`), ( await bars(t) ).length ],[ null, 12 ],'one series: no legend');
        await t.call('setTarget',null);
        t.equal(( await t.page.$$(`${ROOT} .ui-bar-chart-star`) ).length,0,'no star without a target');
        await t.call('setThickness','SLIM');
        t.equal(( await bars(t) )[0].width,await pixels(t,'--chart-bar-slim'),'slim bars');
    },
    'T-08':async t =>
    {
        await t.render(BASE,OPTIONS);
        t.equal(await t.page.evaluate(id =>
        {
            const figure = document.querySelector(`#${id}-frame`), view = document.querySelector(`#${id}-view`);
            return { figure:figure.localName, name:document.getElementById(figure.getAttribute('aria-labelledby')).textContent, plot:figure.querySelector('.ui-axes-frame-plot').getAttribute('role'), bars:figure.querySelector('svg').getAttribute('aria-hidden'), controls:view.getAttribute('aria-controls'), table:document.getElementById(view.getAttribute('aria-controls'))?.className };
        },ID),{ figure:'figure', name:'Sales', plot:'group', bars:'true', controls:`${ID}-values`, table:'ui-bar-chart-table' },'a named figure, a drawing to explore, a button that controls the table');
    },
    'T-09':async t =>
    {
        await t.render({ ...BASE, title:'' },OPTIONS);
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','TITLE_REQUIRED') ).length ],[ null, 1 ],'[TITLE_REQUIRED]');
        await t.render({ ...BASE, series:Array.from({ length:13 },( _, index ) => ( { name:`S${index}`, values:ONLINE } )) },OPTIONS);
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','INVALID_SERIES') ).length ],[ null, 1 ],'13 series: [INVALID_SERIES]');
        await t.render({ ...BASE, series:[ { name:'Online', values:[ 1, 2 ] } ] },OPTIONS);
        t.equal(( await messages(t,'error','INVALID_SERIES') ).length,2,'a value per month is missing');
        await t.render(BASE,OPTIONS);
        await t.call('setSeries',[ { name:'Online', values:[ 'x' ] } ]);
        t.equal([ ( await messages(t,'error','INVALID_SERIES') ).length, ( await bars(t) ).length > 0 ],[ 3, true ],'setSeries refused, the bars stay');
    },
    'T-10':async t =>
    {
        await t.render({ ...BASE, categories:[], series:[ { name:'Online', values:[] } ] },OPTIONS);
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','PART_FAILED') ).length, ( await messages(t,'error','INVALID_CATEGORIES') ).length ],[ null, 1, 1 ],'[PART_FAILED] after the AxesFrame\'s own message');
    },
    'T-11':async t =>
    {
        await space(t,'20rem');
        await t.render({ ...BASE, categories:[ ...MONTHS, ...MONTHS.map(month => month.replace('2026','2027')) ], series:[ { name:'Online', values:[ ...ONLINE, ...ONLINE ] } ] },OPTIONS);
        await t.page.click(`#${ID}-frame-earlier`);
        const calls = await t.calls('onRangeChange');
        t.equal([ calls.length, calls[0].args[0].atLatest, calls[0].args[1] ],[ 1, false, `instance(${ID})` ],'the frame\'s move, reported with the chart');
        t.assert(( await bars(t) ).length > 0,'the bars follow');
    },
    'T-12':async t =>
    {
        await space(t,'40rem');
        const DEV = { id:ID, title:'Scores', variant:'DEVIATION', categories:[ 'A', 'B', 'C', 'D', 'E' ], series:[ { name:'Score', values:[ 20, -10, 0, 35, null ] } ] };
        await t.render(DEV,OPTIONS);
        await settle(t);
        let found = await bars(t);
        const blue = await colourOf(t,'--c-chart-good-2'), red = await colourOf(t,'--c-chart-bad-2');
        t.equal(found.map(bar => [ bar.cls, bar.fill ]),[ [ 'ui-bar-chart-good', blue ], [ 'ui-bar-chart-bad', red ], [ 'ui-bar-chart-good', blue ] ],'three bars: up blue, down red, none for 0 and null');
        t.assert(Math.abs(found[0].bottom - found[1].top) < 1.5 && Math.abs(found[2].bottom - found[1].top) < 1.5,'from the same baseline, up and down');
        t.assert(await t.page.$$eval(`${ROOT} .ui-axes-frame-grid-line`,elements => elements.length) > 2,'grid lines');
        await t.call('destroy');
        await t.render({ ...DEV, target:15, goodWhen:'BELOW' },OPTIONS);
        await settle(t);
        found = await bars(t);
        t.equal(found.map(bar => bar.cls),[ 'ui-bar-chart-bad', 'ui-bar-chart-good', 'ui-bar-chart-good', 'ui-bar-chart-bad' ],'from 15: 20 and 35 bad, −10 and 0 good when below is good');
        await t.call('destroy');
        await t.render({ ...DEV, series:[ DEV.series[0], { name:'Other', values:[ 1, 2, 3, 4, 5 ] } ] },OPTIONS);
        await settle(t);
        t.equal([ ( await messages(t,'warning','INVALID_OPTION') ).length, ( await bars(t) ).length ],[ 1, 3 ],'[INVALID_OPTION]: the first series drawn');
    },
    'T-13':async t =>
    {
        await space(t,'40rem');
        await t.render({ id:ID, title:'Scores', variant:'DEVIATION', target:15, categories:[ 'A', 'B', 'C' ], series:[ { name:'Score', values:[ 20, -10, 15 ] } ] },OPTIONS);
        await settle(t);
        await t.page.focus(`#${ID}-frame .ui-axes-frame-plot`);
        await t.page.keyboard.press('Home');
        const row = () => t.page.$eval(`#${ID}-frame .ui-axes-frame-detail`,element => [ element.textContent, element.querySelector('.ui-axes-frame-detail-mark').style.color ]);
        t.equal(await row(t),[ 'Score20,33% above target', 'var(--ui-bar-chart-good, var(--c-chart-good-2))' ],'A: 33% above target, blue');
        t.equal(await t.page.$eval(`#${ID}-frame .ui-axes-frame-detail-mark`,element => [ element.className.includes('square'), getComputedStyle(element).borderTopLeftRadius ]),[ true, '0px' ],'the square mark of the details keeps sharp corners');
        await t.page.keyboard.press('ArrowRight');
        t.equal(await row(t),[ 'Score-10,167% below target', 'var(--ui-bar-chart-bad, var(--c-chart-bad-2))' ],'B: 167% below target, red');
        t.equal(await t.page.$eval(`#${ID}-frame .ui-axes-frame-announcer`,element => element.textContent),'B, Score -10, 167% below target','announced');
    },
    'T-14':async t =>
    {
        await space(t,'30rem');
        const names = Array.from({ length:40 },( _, index ) => `Company ${index + 1}`);
        await t.render({ id:ID, title:'Scores', variant:'DEVIATION', xTitle:'Companies', yTitle:'Points', categories:names, series:[ { name:'Score', values:names.map(( _, index ) => index % 2 ? index : -index) } ] },OPTIONS);
        await settle(t);
        t.assert(/^1–\d+ of 40$/.test(await t.page.$eval(`#${ID}-frame .ui-axes-frame-range`,element => element.textContent)),'the first page of 40');
        t.equal(await t.page.$eval(`#${ID}-frame`,element => [ element.querySelector('.ui-axes-frame-y-title').textContent, element.querySelector('.ui-axes-frame-x-title').textContent ]),[ 'Points', 'Companies' ],'the axis titles');
    },
    'T-15':async t =>
    {
        await t.page.evaluate(value => { document.querySelector('#host').style.inlineSize = value; },'60rem');
        await t.render({ ...BASE, legend:{ orientation:'VERTICAL', selectionStyle:'CHIP' } },OPTIONS);
        await t.page.waitForTimeout(100);
        const place = () => t.page.evaluate(id =>
        {
            const root = document.getElementById(id), drawing = root.querySelector('.ui-bar-chart-frame').getBoundingClientRect(), legend = document.getElementById(`${id}-legend`);
            const box = legend.getBoundingClientRect();
            return { beside:box.left >= drawing.right - 1, under:box.top >= drawing.bottom - 1, classes:[ 'ui-chart-legend-vertical', 'ui-chart-legend-style-chip' ].every(name => legend.classList.contains(name)), side:root.classList.contains('ui-bar-chart-legend-side') };
        },ID);
        let found = await place();
        t.equal([ found.side, found.classes, found.beside ],[ true, true, true ],'beside the drawing, vertical, chips');
        await t.page.evaluate(value => { document.querySelector('#host').style.inlineSize = value; },'22rem');
        await t.page.waitForTimeout(150);
        found = await place();
        t.equal([ found.beside, found.under ],[ false, true ],'narrow: under the drawing');
    },
    'T-16':async t =>
    {
        await t.page.evaluate(() => { document.querySelector('#host').style.inlineSize = '40rem'; });
        await t.render({ ...BASE, tableView:false },OPTIONS);
        t.equal([ await t.page.$(`#${ID}-view`), await t.page.$(`${ROOT} .ui-bar-chart-table table`) ],[ null, null ],'by default: no button, no table');
        await t.call('showTable',true);
        t.equal(( await t.messages() ).filter(message => message.level === 'warning' && message.text.includes('[INVALID_OPTION]')).length,1,'showTable() warns [INVALID_OPTION]');
        await t.call('destroy');
        await t.render(BASE,OPTIONS);
        await t.page.waitForTimeout(150);
        const height = await t.page.$eval(ROOT,element => Math.round(element.getBoundingClientRect().height));
        await t.page.click(`#${ID}-view`);
        await t.page.waitForSelector(`${ROOT} .ui-bar-chart-table table`);
        const found = await t.page.$eval(ROOT,( element, selectors ) => ( { height:Math.round(element.getBoundingClientRect().height), drawing:( style => ( style.display === 'none' || style.visibility === 'hidden' ? 'none' : 'shown' ) )(getComputedStyle(element.querySelector(selectors.drawing))), legend:element.querySelector(selectors.legend) ? getComputedStyle(element.querySelector(selectors.legend)).display : 'none', scroll:getComputedStyle(element.querySelector('.ui-bar-chart-table .ui-table-scroll-area')).overflowY, button:document.getElementById(`${element.id}-view`).textContent.trim(), sticky:element.querySelector('.ui-table').classList.contains('ui-table-sticky'), sort:element.querySelectorAll('.ui-bar-chart-table thead button').length } ),{ drawing:`#${ID}-frame .ui-axes-frame-plot`.replace('${ID}',ID), legend:'.ui-bar-chart-legend' });
        t.equal(found,{ height, drawing:'none', legend:'none', scroll:'auto', button:'Show chart', sticky:false, sort:0 },'the table in the same space, the chart hidden, a basic table');
        const shown = await t.page.$$eval(`#${ID}-frame .ui-axes-frame-x-label`,elements => elements.length);
        t.equal(await t.page.$$eval(`${ROOT} .ui-bar-chart-table tbody tr`,rows => rows.length),shown,'one row per period shown');
        if ( await t.page.$eval(`#${ID}-frame-earlier`,element => !element.disabled) )
        {
            const first = await t.page.$eval(`${ROOT} .ui-bar-chart-table tbody tr`,row => row.textContent);
            await t.page.click(`#${ID}-frame-earlier`);
            await t.page.waitForFunction(( [ root, text ] ) => document.querySelector(`${root} .ui-bar-chart-table tbody tr`)?.textContent !== text,{},[ ROOT, first ]);
            t.assert(true,'the range bar moves the rows');
        }
        await t.page.click(`#${ID}-view`);
        t.equal(await t.page.$eval(ROOT,( element, drawing ) => [ ( style => style.display !== 'none' && style.visibility !== 'hidden' )(getComputedStyle(element.querySelector(drawing))), element.style.blockSize, document.getElementById(`${element.id}-view`).textContent.trim() ],`#${ID}-frame .ui-axes-frame-plot`.replace('${ID}',ID)),[ true, '', 'Show table' ],'back to the chart');
    },
    'T-17':async t =>
    {
        // A narrow space: the table keeps its grid (it scrolls sideways) instead of cards; no row numbers.
        await space(t,'24rem');
        await t.render({ ...BASE, tableView:true },OPTIONS);
        await t.page.click(`#${ID}-view`);
        await t.page.waitForSelector(`${ROOT} .ui-table`);
        t.equal(await t.page.$eval(`${ROOT} .ui-table`,root => ( { cards:root.classList.contains('ui-table-cards'), counter:root.querySelectorAll('.ui-table-counter').length, area:root.querySelector('.ui-table-scroll-area')?.getAttribute('role') ?? null, lead:root.querySelector('thead th.ui-table-lead') !== null, columns:root.querySelectorAll('thead th[data-field]').length > 1 } )),{ cards:false, counter:0, area:'region', lead:true, columns:true },'a grid in a sideways scrolling region, the first column fixed, no "#"');
    },
    'T-18':async t =>
    {
        await space(t,'48rem');
        const many = Array.from({ length:7 },( _, index ) => ( { name:`S${index + 1}`, values:ONLINE.map(value => value + index * 1000) } ));
        await t.render({ ...BASE, series:many },{ args:[ { $callback:'onSeriesToggle' } ] });
        const slots = async () => [ ...new Set(( await bars(t) ).map(bar => bar.cls)) ].sort();
        const marks = () => t.page.$$eval(`${ROOT} .ui-chart-legend-item`,items => items.map(item => item.getAttribute('aria-pressed')));
        t.equal([ ( await bars(t) ).length / await frameCount(t), await slots() ],[ 4, [ 'ui-bar-chart-slot-1', 'ui-bar-chart-slot-2', 'ui-bar-chart-slot-3', 'ui-bar-chart-slot-4' ] ],'7 series: 4 shown, each in its slot');
        t.equal(await marks(),[ 'true', 'true', 'true', 'true', 'false', 'false', 'false' ],'all 7 in the legend, the first 4 shown');
        const fillOf = name => t.page.$eval(`${ROOT} .ui-chart-legend-item:nth-child(${name}) .ui-chart-legend-mark`,mark => getComputedStyle(mark).backgroundColor);
        const second = await fillOf(2);
        await t.page.click(`${ROOT} .ui-chart-legend-item:nth-child(6)`);
        t.equal(await marks(),[ 'false', 'true', 'true', 'true', 'false', 'true', 'false' ],'S6 shown, S1 (shown longest) hidden');
        t.equal([ ( await bars(t) ).length / await frameCount(t), await fillOf(2) ],[ 4, second ],'still 4 bars per month; S2 keeps its colour');
        t.equal(( await t.calls('onSeriesToggle') ).map(call => [ call.args[0].index, call.args[0].visible, call.args[0].visibleIndexes, call.args[0].mode ]),[ [ 5, true, [ 1, 2, 3, 5 ], 'HIGHLIGHT' ] ],'reported, with the series now shown');
    },
    'T-19':async t =>
    {
        await space(t,'48rem');
        const many = Array.from({ length:6 },( _, index ) => ( { name:`S${index + 1}`, values:ONLINE } ));
        await t.render({ ...BASE, series:many, colors:[ 'var(--c-chart-support1-1)', '--c-chart-amber-2', '--c-chart-support1-3' ], pinned:4 },OPTIONS);
        const fills = await t.page.$$eval(`${ROOT} .ui-bar-chart-bar`,elements => [ ...new Set(elements.map(element => getComputedStyle(element).fill)) ]);
        t.equal(fills.length,3,'three colours: three series shown');
        t.equal(( await bars(t) ).filter(bar => bar.cls === 'ui-bar-chart-slot-1').length,await frameCount(t),'the pinned series in the first colour');
        t.equal(fills.includes(await colourOf(t,'--c-chart-amber-2')),true,'the colours given');
        t.equal(await t.page.$eval(`${ROOT} .ui-chart-legend-item:nth-child(5)`,item => [ item.getAttribute('aria-pressed'), item.getAttribute('aria-disabled') ]),[ 'true', 'true' ],'pinned: shown, its button disabled');
        await t.page.click(`${ROOT} .ui-chart-legend-item:nth-child(6)`);
        await t.page.click(`${ROOT} .ui-chart-legend-item:nth-child(4)`);
        t.equal(await t.page.$eval(`${ROOT} .ui-chart-legend-item:nth-child(5)`,item => item.getAttribute('aria-pressed')),'true','never replaced');
        await t.call('setHighlighted',[ 0, 1 ]);
        t.equal(( await bars(t) ).length,3 * await frameCount(t),'setHighlighted: the two given and the pinned one');
        await t.render({ id:'bad', title:'Bad', categories:MONTHS, series:many, colors:[ '--c-chart-1' ], highlighted:[ 9 ], pinned:20 },OPTIONS);
        t.equal(( await messages(t,'warning','INVALID_OPTION') ).map(message => message.text.match(/colors|highlighted|pinned/)?.[0]).filter(Boolean).sort(),[ 'colors', 'highlighted', 'pinned' ],'invalid colors, highlighted, pinned: INVALID_OPTION');
    },
    'T-20':async t =>
    {
        await space(t,'48rem');
        await t.render({ ...BASE, target:60000 },OPTIONS);
        await t.page.focus(`${ROOT} .ui-axes-frame-plot`);
        t.equal(await t.page.$$eval(`${ROOT} .ui-axes-frame-detail`,rows => rows.map(row => [ Boolean(row.querySelector('.ui-axes-frame-detail-note-mark')), row.querySelector('.ui-axes-frame-detail-note-mark') ? getComputedStyle(row.querySelector('.ui-axes-frame-detail-note-mark')).color === getComputedStyle(row.querySelector('.ui-axes-frame-detail-mark')).color : null ])),[ [ true, true ], [ false, null ] ],'hover: a star in the series colour before "Above the target", only above it');
        await t.call('destroy');
        const DEV = { id:ID, title:'Scores', variant:'DEVIATION', target:10, categories:[ 'A', 'B' ], series:[ { name:'Score', values:[ 20, -10 ] } ] };
        await t.render({ ...DEV, levelPalette:'support_1' },OPTIONS);
        const [ good, bad ] = [ await colourOf(t,'--c-chart-support1-2'), await colourOf(t,'--c-chart-red-2') ];
        t.equal(( await bars(t) ).map(bar => bar.fill),[ good, bad ],'levelPalette SUPPORT_1: good side Support 1 step 2, bad side red step 2');
        await t.page.focus(`${ROOT} .ui-axes-frame-plot`);
        t.equal(await t.page.$eval(`${ROOT} .ui-axes-frame-details`,box => [ box.querySelector('.ui-axes-frame-details-title').textContent, getComputedStyle(box.querySelector('.ui-axes-frame-detail-mark')).color ]),[ 'A', good ],'the details mark in the same colour');
        await t.call('destroy');
        await t.render({ ...DEV, levelPalette:'amber' },OPTIONS);
        t.equal(( await messages(t,'warning','INVALID_OPTION') ).some(message => /levelPalette/.test(message.text)),true,'a source not safe with red: INVALID_OPTION, the default blue and red');
    },
    'T-21':async t =>
    {
        await space(t,'60rem');
        const target = [ { to:'2026-06', value:50000 }, { from:'2026-07', value:70000 } ];
        await t.render({ ...BASE, target },OPTIONS);
        t.equal([ await t.page.$$eval(`${ROOT} .ui-bar-chart-target`,paths => paths.length), await t.page.$(`${ROOT} .ui-axes-frame-target-line`) ],[ 1, null ],'a dashed step, no single target line');
        t.equal(( await t.page.$$(`${ROOT} .ui-bar-chart-star`) ).length,1,'a star only where a bar passes its own period\'s target (December 74,000 > 70,000; June 50,000 is not above 50,000)');
        await t.page.focus(`${ROOT} .ui-axes-frame-plot`);
        t.equal(await t.page.$$eval(`${ROOT} .ui-axes-frame-detail`,rows => rows.map(row => row.textContent)),[ 'Online$74,000,5.7% above target', 'Stores$39,000,44% below target', 'Target$70,000' ],'December: how far from the period\'s target, and the target');
        await t.call('showTable',true);
        await t.page.waitForSelector(`${ROOT} .ui-table`);
        t.equal(await t.page.$$eval(`${ROOT} .ui-table thead th`,cells => cells.slice(0,2).map(cell => cell.textContent.trim())),[ 'Period', 'Target' ],'the table has the target');
        await t.call('destroy');
        await t.render({ id:ID, title:'Scores', variant:'DEVIATION', categories:[ 'A', 'B', 'C', 'D', 'E' ], target:[ 10, 10, null, 30, 30 ], series:[ { name:'Score', values:[ 20, -10, 0, 35, null ] } ] },OPTIONS);
        const found = await bars(t);
        t.equal(found.map(bar => bar.cls),[ 'ui-bar-chart-good', 'ui-bar-chart-bad', 'ui-bar-chart-good' ],'DEVIATION: each bar from its own target (C has none: from zero, and 0 draws no bar)');
        t.assert(found[2].bottom < found[0].bottom - 1,'D starts higher (30) than A (10)');
        await t.call('destroy');
        await t.render({ ...BASE, target:'high' },OPTIONS);
        t.equal([ ( await messages(t,'warning','INVALID_TARGET') ).length, await t.page.$(`${ROOT} .ui-bar-chart-target`) ],[ 1, null ],'[INVALID_TARGET]: no target');
    }
};
