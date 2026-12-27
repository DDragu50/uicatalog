// lineChart.test.mjs
//
// The "auto" cases of lineChartTESTS.md (in the component's folder), by ID. Each case receives t (see
// tools/component-tests.mjs).

const ID = 'visits';
const ROOT = `#${ID}`;
const MONTHS = Array.from({ length:12 },( _, index ) => `2026-${String(index + 1).padStart(2,'0')}`);
const CITIES = [ 'A', 'B', 'C', 'D', 'E', 'F' ].map(( name, city ) => ( { name, values:MONTHS.map(( _, month ) => 50 + 10 * city + month) } ));
const BASE = { id:ID, tableView:true, title:'Visits', xType:'DATE', categories:MONTHS, series:CITIES };
const OPTIONS = { args:[ { $callback:'onHighlightChange' }, { $callback:'onRangeChange' } ], stylesheets:[ 'axesFrame', 'chartLegend', 'table', 'button', 'tooltip', 'pagination', 'loader', 'message', 'checkboxRadio' ] };
const messages = async ( t, level, label ) => ( await t.messages() ).filter(message => message.level === level && message.text.includes(`[${label}]`));
const space = ( t, width ) => t.page.evaluate(value => { document.querySelector('#host').style.inlineSize = value; },width);
const colourOf = ( t, token ) => t.page.evaluate(name => { const probe = document.createElement('span'); probe.style.color = `var(${name})`; document.body.appendChild(probe); const colour = getComputedStyle(probe).color; probe.remove(); return colour; },token);
const lines = t => t.page.$$eval(`${ROOT} .ui-line-chart-line`,elements => elements.map(element => ( { cls:[ ...element.classList ].filter(name => name !== 'ui-line-chart-line').join(' '), moves:( element.getAttribute('d').match(/M/g) ?? [] ).length, points:( element.getAttribute('d').match(/[ML]/g) ?? [] ).length, stroke:getComputedStyle(element).stroke, width:parseFloat(getComputedStyle(element).strokeWidth) } )));
const points = t => t.page.$$eval(`${ROOT} .ui-line-chart-point`,elements => elements.map(element => element.localName + ':' + [ ...element.classList ].find(name => name.startsWith('ui-line-chart-slot-')).slice(-1) + ':' + ( element.localName === 'polygon' ? element.getAttribute('points').split(' ').length : 0 )));
const legend = t => t.page.$$eval(`${ROOT} .ui-chart-legend-item`,elements => elements.map(element => [ element.textContent, element.getAttribute('aria-pressed'), element.getAttribute('aria-disabled'), [ ...element.querySelector('.ui-chart-legend-mark').classList ].at(-1).replace('ui-chart-legend-mark-','') ]));

export const cases =
{
    'T-01':async t =>
    {
        await space(t,'48rem');
        await t.render(BASE,OPTIONS);
        const found = await lines(t);
        t.equal([ found.length, found.every(line => line.points === 12) ],[ 6, true ],'six lines of 12 points');
        t.assert(await t.page.evaluate(id => Number(document.querySelector(`#${id}-frame .ui-axes-frame-y-label`).textContent) > 0,ID),'the axis starts above zero');
        await t.call('destroy');
        const gap = [ { name:'A', values:CITIES[0].values.map(( value, month ) => ( month === 5 ? null : value )) } ];
        await t.render({ ...BASE, series:gap },OPTIONS);
        t.equal(( await lines(t) )[0].moves,2,'a missing value breaks the line');
    },
    'T-02':async t =>
    {
        await space(t,'48rem');
        await t.render({ ...BASE, highlighted:[ 0, 3 ] },OPTIONS);
        const found = await lines(t);
        t.equal(found.filter(line => line.cls.includes('context')).length,4,'four grey lines');
        const emphasis = found.filter(line => line.cls.includes('emphasis'));
        t.equal(emphasis.map(line => line.stroke),[ await colourOf(t,'--c-chart-1'), await colourOf(t,'--c-chart-2') ],'A first colour, D second');
        t.assert(emphasis[0].width > found[0].width,'thicker than the grey lines');
        const shapes = await points(t);
        t.equal([ shapes.filter(shape => shape === 'circle:1:0').length, shapes.filter(shape => shape === 'polygon:2:3').length, shapes.length ],[ 12, 12, 24 ],'circles for A, triangles for D, no other points');
    },
    'T-03':async t =>
    {
        await space(t,'48rem');
        await t.render({ ...BASE, highlighted:[ 0, 3 ] },OPTIONS);
        await t.page.click(`${ROOT} .ui-chart-legend-item[data-index="2"]`);
        t.equal(( await points(t) ).filter(shape => shape === 'rect:3:0').length,12,'C: the third slot, squares');
        const calls = await t.calls('onHighlightChange');
        t.equal([ calls[0].args[0], calls[0].args[1] ],[ { index:2, name:'C', highlighted:true, highlightedIndexes:[ 0, 3, 2 ] }, `instance(${ID})` ],'reported');
        await t.page.click(`${ROOT} .ui-chart-legend-item[data-index="0"]`);
        const shapes = await points(t);
        t.equal([ shapes.filter(shape => shape.endsWith(':1:0')).length, shapes.filter(shape => shape === 'polygon:2:3').length ],[ 0, 12 ],'A returns to grey; D keeps its triangles');
        t.equal(( await legend(t) ).map(item => item[3]),[ 'off', 'off', 'square', 'triangle', 'off', 'off' ],'the legend shows the shapes of the emphasised series, a thin grey line for the others');
    },
    'T-04':async t =>
    {
        await space(t,'48rem');
        await t.render({ ...BASE, highlighted:[ 0, 1, 2, 3 ] },OPTIONS);
        t.equal(( await legend(t) ).map(item => item[2]),[ null, null, null, null, 'true', 'true' ],'four emphasised: the others wait');
        await t.page.click(`${ROOT} .ui-chart-legend-item[data-index="4"]`,{ force:true });
        t.equal(( await t.calls('onHighlightChange') ).length,0,'a fifth is refused');
        for ( const index of [ 1, 2, 3 ] ) { await t.page.click(`${ROOT} .ui-chart-legend-item[data-index="${index}"]`); }
        await t.page.click(`${ROOT} .ui-chart-legend-item[data-index="0"]`,{ force:true });
        t.equal(( await legend(t) )[0].slice(1,3),[ 'true', 'true' ],'the last one cannot be released');
    },
    'T-05':async t =>
    {
        await space(t,'48rem');
        await t.render({ ...BASE, target:100 },OPTIONS);
        t.equal([ await t.page.$$eval(`#${ID}-frame .ui-axes-frame-target-line`,lines => lines.length), await t.page.$(`${ROOT} .ui-line-chart-zone`), await t.page.$(`${ROOT} .ui-line-chart-target`) ],[ 1, null, null ],'a dashed target line, no tinted sides, no step');
    },
    'T-06':async t =>
    {
        await space(t,'48rem');
        await t.render({ ...BASE, highlighted:[ 0, 3 ], target:100 },OPTIONS);
        await t.page.focus(`${ROOT} .ui-axes-frame-plot`);
        t.equal(await t.page.$eval(`${ROOT} .ui-axes-frame-details`,element => ( { title:element.querySelector('.ui-axes-frame-details-title').textContent, rows:[ ...element.querySelectorAll('.ui-axes-frame-detail') ].map(row => [ row.textContent, [ ...row.querySelector('.ui-axes-frame-detail-mark').classList ].at(-1) ]), more:element.querySelector('.ui-axes-frame-details-more').textContent } )),
            { title:"Dec'26", rows:[ [ 'A61,39% below target', 'ui-axes-frame-detail-mark-circle' ], [ 'D91,9% below target', 'ui-axes-frame-detail-mark-triangle' ] ], more:'4 more series in the table' },'the emphasised series of December');
        await t.call('setTarget',60);
        await t.page.keyboard.press('ArrowLeft');
        t.equal(await t.page.$eval(`${ROOT} .ui-axes-frame-announcer`,element => element.textContent),"Nov'26, A 60, D 90, 50% above target",'announced, the note follows the target');
    },
    'T-07':async t =>
    {
        await space(t,'80rem');
        await t.render({ ...BASE, highlighted:[ 0, 3 ] },OPTIONS);
        await t.page.click(`#${ID}-view`);
        await t.page.waitForSelector(`${ROOT} .ui-line-chart-table table`);
        t.equal(await t.page.$eval(`${ROOT} .ui-line-chart-table`,element => [ element.querySelectorAll('tbody tr').length, [ ...element.querySelectorAll('thead th') ].map(cell => cell.textContent.trim()).filter(Boolean).slice(0,3) ]),[ 12, [ 'Period', 'A', 'D' ] ],'the emphasised series first');
    },
    'T-08':async t =>
    {
        await space(t,'48rem');
        await t.render({ ...BASE, target:100 },OPTIONS);
        await t.call('setHighlighted',[ 5 ]);
        t.equal([ ( await legend(t) ).map(item => item[1]), ( await t.calls('onHighlightChange') ).length ],[ [ 'false', 'false', 'false', 'false', 'false', 'true' ], 0 ],'F emphasised, not reported');
        await t.call('setTarget',null);
        t.equal(await t.page.$(`#${ID}-frame .ui-axes-frame-target-line`),null,'no target line');
        await t.call('setSeries',CITIES.slice(0,2));
        t.equal(( await lines(t) ).map(line => line.cls.includes('emphasis')),[ false, true ],'two lines: the grey one first, then the emphasised one');
        t.equal(( await legend(t) ).map(item => item[1]),[ 'true', 'false' ],'the first emphasised');
    },
    'T-09':async t =>
    {
        await t.render(BASE,OPTIONS);
        t.equal(await t.page.evaluate(id =>
        {
            const figure = document.querySelector(`#${id}-frame`), view = document.querySelector(`#${id}-view`);
            return { name:document.getElementById(figure.getAttribute('aria-labelledby')).textContent, plot:figure.querySelector('.ui-axes-frame-plot').getAttribute('role'), lines:figure.querySelector('svg').getAttribute('aria-hidden'), controls:view.getAttribute('aria-controls') };
        },ID),{ name:'Visits', plot:'group', lines:'true', controls:`${ID}-values` },'a named figure to explore, a button that controls the table');
    },
    'T-10':async t =>
    {
        await t.render({ ...BASE, title:'' },OPTIONS);
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','TITLE_REQUIRED') ).length ],[ null, 1 ],'[TITLE_REQUIRED]');
        await t.render({ ...BASE, series:Array.from({ length:21 },( _, index ) => ( { name:`S${index}`, values:CITIES[0].values } )) },OPTIONS);
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','INVALID_SERIES') ).length ],[ null, 1 ],'21 series: [INVALID_SERIES]');
        await t.render({ ...BASE, highlighted:[ 0, 1, 2, 3, 4 ] },OPTIONS);
        t.equal([ ( await messages(t,'warning','INVALID_HIGHLIGHT') ).length, ( await legend(t) ).filter(item => item[1] === 'true').map(item => item[0]) ],[ 1, [ 'A' ] ],'[INVALID_HIGHLIGHT]: the first city');
        await t.call('destroy');
        await t.render({ ...BASE, categories:[], series:[ { name:'A', values:[] } ] },OPTIONS);
        t.equal(( await messages(t,'error','PART_FAILED') ).length,1,'[PART_FAILED]');
        await space(t,'20rem');
        const years = [ ...MONTHS, ...MONTHS.map(month => month.replace('2026','2027')) ];
        await t.render({ ...BASE, categories:years, series:CITIES.map(city => ( { ...city, values:[ ...city.values, ...city.values ] } )) },OPTIONS);
        await t.page.click(`#${ID}-frame-earlier`);
        const calls = await t.calls('onRangeChange');
        t.equal([ calls.length, calls[0].args[1] ],[ 1, `instance(${ID})` ],'the frame\'s move, reported with the chart');
    },
    'T-11':async t =>
    {
        await space(t,'48rem');
                const ranges = [ { to:'2026-06', value:60 }, { from:'2026-07', value:100 } ];
        await t.render({ ...BASE, series:CITIES.slice(0,1), target:ranges },OPTIONS);
        t.equal([ await t.page.$(`${ROOT} .ui-line-chart-zone`), await t.page.$eval(`${ROOT} .ui-line-chart-target`,element => ( element.getAttribute('d').match(/M/g) ?? [] ).length), await t.page.$(`#${ID}-frame .ui-axes-frame-target-line`) ],[ null, 1, null ],'ranges: one dashed step, no tints, no frame line');
        t.assert(await t.page.evaluate(id => Math.max(...[ ...document.querySelectorAll(`#${id}-frame .ui-axes-frame-y-label`) ].map(label => Number(label.textContent))) >= 100,ID),'the axis keeps the target of 100 in view');
        await t.page.focus(`${ROOT} .ui-axes-frame-plot`);
        t.equal(await t.page.$$eval(`${ROOT} .ui-axes-frame-detail`,rows => rows.map(row => row.textContent)),[ 'A61,39% below target', 'Target100' ],'December: the value and its own target');
        await t.call('destroy');
        await t.render({ ...BASE, series:CITIES.slice(0,1), target:MONTHS.map(( _, month ) => ( month === 5 ? null : 50 + month )) },OPTIONS);
        t.equal(await t.page.$eval(`${ROOT} .ui-line-chart-target`,element => ( element.getAttribute('d').match(/M/g) ?? [] ).length),2,'one per period: June without a target breaks the step');
    },
    'T-12':async t =>
    {
        await space(t,'48rem');
        await t.render({ ...BASE, series:[ { ...CITIES[0], forecastFrom:'2026-10' }, CITIES[1] ] },OPTIONS);
        const found = await lines(t);
        const forecast = found.find(line => line.cls.includes('forecast') && line.cls.includes('emphasis'));
        t.equal([ found.length, forecast?.points ],[ 3, 4 ],'the emphasised line continues dashed from September');
        t.equal(await t.page.$$eval(`${ROOT} .ui-line-chart-point-forecast`,elements => elements.length),3,'three hollow points');
        t.assert(await t.page.$eval(`${ROOT} .ui-line-chart-forecast`,element => getComputedStyle(element).strokeDasharray !== 'none'),'dashed');
        await t.page.focus(`${ROOT} .ui-axes-frame-plot`);
        t.equal(await t.page.$$eval(`${ROOT} .ui-axes-frame-detail`,rows => rows.map(row => row.textContent)),[ 'A61forecast' ],'December is a forecast');
    },
    'T-14':async t =>
    {
        await space(t,'48rem');
        await t.render({ ...BASE, highlighted:[ 1 ], target:[ { to:5, value:70 }, { from:6, value:60 } ] },OPTIONS);
        await t.page.focus(`${ROOT} .ui-axes-frame-plot`);
        t.equal(await t.page.$$eval(`${ROOT} .ui-axes-frame-detail`,rows => rows.map(row => row.textContent)),[ 'B71,18% above target', 'Target60' ],'December: the value against its own target, and the target');
    },
    'T-15':async t =>
    {
        await t.render({ ...BASE, target:'high' },OPTIONS);
        t.equal([ ( await messages(t,'warning','INVALID_TARGET') ).length, await t.page.$(`#${ID}-frame .ui-axes-frame-target-line`) ],[ 1, null ],'[INVALID_TARGET]: no target');
    },
    'T-16':async t =>
    {
        await t.page.evaluate(value => { document.querySelector('#host').style.inlineSize = value; },'60rem');
        await t.render({ ...BASE, legend:{ orientation:'VERTICAL', selectionStyle:'CHIP' } },OPTIONS);
        await t.page.waitForTimeout(100);
        const place = () => t.page.evaluate(id =>
        {
            const root = document.getElementById(id), drawing = root.querySelector('.ui-line-chart-frame').getBoundingClientRect(), legend = document.getElementById(`${id}-legend`);
            const box = legend.getBoundingClientRect();
            return { beside:box.left >= drawing.right - 1, under:box.top >= drawing.bottom - 1, classes:[ 'ui-chart-legend-vertical', 'ui-chart-legend-style-chip' ].every(name => legend.classList.contains(name)), side:root.classList.contains('ui-line-chart-legend-side') };
        },ID);
        let found = await place();
        t.equal([ found.side, found.classes, found.beside ],[ true, true, true ],'beside the drawing, vertical, chips');
        await t.page.evaluate(value => { document.querySelector('#host').style.inlineSize = value; },'22rem');
        await t.page.waitForTimeout(150);
        found = await place();
        t.equal([ found.beside, found.under ],[ false, true ],'narrow: under the drawing');
    },
    'T-17':async t =>
    {
        await t.page.evaluate(() => { document.querySelector('#host').style.inlineSize = '40rem'; });
        await t.render({ ...BASE, tableView:false },OPTIONS);
        t.equal([ await t.page.$(`#${ID}-view`), await t.page.$(`${ROOT} .ui-line-chart-table table`) ],[ null, null ],'by default: no button, no table');
        await t.call('showTable',true);
        t.equal(( await t.messages() ).filter(message => message.level === 'warning' && message.text.includes('[INVALID_OPTION]')).length,1,'showTable() warns [INVALID_OPTION]');
        await t.call('destroy');
        await t.render(BASE,OPTIONS);
        await t.page.waitForTimeout(150);
        const height = await t.page.$eval(ROOT,element => Math.round(element.getBoundingClientRect().height));
        await t.page.click(`#${ID}-view`);
        await t.page.waitForSelector(`${ROOT} .ui-line-chart-table table`);
        const found = await t.page.$eval(ROOT,( element, selectors ) => ( { height:Math.round(element.getBoundingClientRect().height), drawing:( style => ( style.display === 'none' || style.visibility === 'hidden' ? 'none' : 'shown' ) )(getComputedStyle(element.querySelector(selectors.drawing))), legend:element.querySelector(selectors.legend) ? getComputedStyle(element.querySelector(selectors.legend)).display : 'none', scroll:getComputedStyle(element.querySelector('.ui-line-chart-table .ui-table-scroll-area')).overflowY, button:document.getElementById(`${element.id}-view`).textContent.trim(), sticky:element.querySelector('.ui-table').classList.contains('ui-table-sticky'), sort:element.querySelectorAll('.ui-line-chart-table thead button').length } ),{ drawing:`#${ID}-frame .ui-axes-frame-plot`.replace('${ID}',ID), legend:'.ui-line-chart-legend' });
        t.equal(found,{ height, drawing:'none', legend:'none', scroll:'auto', button:'Show chart', sticky:false, sort:0 },'the table in the same space, the chart hidden, a basic table');
        const shown = await t.page.$$eval(`#${ID}-frame .ui-axes-frame-x-label`,elements => elements.length);
        t.equal(await t.page.$$eval(`${ROOT} .ui-line-chart-table tbody tr`,rows => rows.length),shown,'one row per period shown');
        if ( await t.page.$eval(`#${ID}-frame-earlier`,element => !element.disabled) )
        {
            const first = await t.page.$eval(`${ROOT} .ui-line-chart-table tbody tr`,row => row.textContent);
            await t.page.click(`#${ID}-frame-earlier`);
            await t.page.waitForFunction(( [ root, text ] ) => document.querySelector(`${root} .ui-line-chart-table tbody tr`)?.textContent !== text,{},[ ROOT, first ]);
            t.assert(true,'the range bar moves the rows');
        }
        await t.page.click(`#${ID}-view`);
        t.equal(await t.page.$eval(ROOT,( element, drawing ) => [ ( style => style.display !== 'none' && style.visibility !== 'hidden' )(getComputedStyle(element.querySelector(drawing))), element.style.blockSize, document.getElementById(`${element.id}-view`).textContent.trim() ],`#${ID}-frame .ui-axes-frame-plot`.replace('${ID}',ID)),[ true, '', 'Show table' ],'back to the chart');
    },
    'T-18':async t =>
    {
        // A narrow space: the table keeps its grid (it scrolls sideways) instead of cards; no row numbers.
        await space(t,'24rem');
        await t.render({ ...BASE, tableView:true },OPTIONS);
        await t.page.click(`#${ID}-view`);
        await t.page.waitForSelector(`${ROOT} .ui-table`);
        t.equal(await t.page.$eval(`${ROOT} .ui-table`,root => ( { cards:root.classList.contains('ui-table-cards'), counter:root.querySelectorAll('.ui-table-counter').length, area:root.querySelector('.ui-table-scroll-area')?.getAttribute('role') ?? null, lead:root.querySelector('thead th.ui-table-lead') !== null, columns:root.querySelectorAll('thead th[data-field]').length > 1 } )),{ cards:false, counter:0, area:'region', lead:true, columns:true },'a grid in a sideways scrolling region, the first column fixed, no "#"');
    },
    'T-19':async t =>
    {
        await space(t,'48rem');
        const colors = [ '--c-chart-support2-2', 'var(--c-chart-amber-3)', '--c-chart-support1-3' ];
        await t.render({ ...BASE, highlighted:[ 0, 1, 2 ], colors },OPTIONS);
        const wanted = [ await colourOf(t,'--c-chart-support2-2'), await colourOf(t,'--c-chart-amber-3'), await colourOf(t,'--c-chart-support1-3') ];
        t.equal(await t.page.$$eval(`${ROOT} .ui-line-chart-emphasis`,lines => lines.map(line => getComputedStyle(line).stroke)),wanted,'each emphasised line in its colour');
        t.equal(( await t.page.$$eval(`${ROOT} .ui-chart-legend-item[aria-pressed="true"] .ui-chart-legend-mark`,marks => marks.map(mark => getComputedStyle(mark).color)) ),wanted,'the legend marks the same');
        t.equal(await t.page.$$eval(`${ROOT} .ui-chart-legend-item[aria-pressed="false"]`,items => items.every(item => item.getAttribute('aria-disabled') === 'true')),true,'three colours: at most three emphasised');
        await t.call('destroy');
        await t.render({ ...BASE, colors:[ '--c-chart-1' ] },OPTIONS);
        t.equal(( await messages(t,'warning','INVALID_OPTION') ).some(message => /colors/.test(message.text)),true,'one colour: [INVALID_OPTION]');
    }
};
