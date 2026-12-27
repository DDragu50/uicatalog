// radarChart.test.mjs
//
// The "auto" cases of radarChartTESTS.md (in the component's folder), by ID. Each case receives t (see
// tools/component-tests.mjs).

const ID = 'skills';
const ROOT = `#${ID}`;
const BRANCHES = [ 'A', 'B', 'C', 'D', 'E' ];
const TEAMS = [ { name:'Team 1', values:[ 8, 6, 4, 6, 8 ] }, { name:'Team 2', values:[ 4, 8, 6, 8, 4 ] } ];
const SIX = [ 1, 2, 3, 4, 5, 6 ].map(set => ( { name:`Set ${set}`, values:BRANCHES.map(( _, index ) => ( set * 2 + index ) % 10) } ));
const FOUR = [ 1, 2, 3, 4 ].map(set => ( { name:`Team ${set}`, values:BRANCHES.map(( _, index ) => 2 + ( set + index * 3 ) % 8) } ));
const EIGHT = [ 1, 2, 3, 4, 5, 6, 7, 8 ].map(set => ( { name:`Set ${set}`, values:BRANCHES.map(( _, index ) => ( set * 3 + index ) % 10) } ));
const FIVE = [ 1, 2, 3, 4, 5 ].map(set => ( { name:`Set ${set}`, values:BRANCHES.map(( _, index ) => ( set + index ) % 10) } ));
const BASE = { id:ID, tableView:true, title:'Skills', branches:BRANCHES, minValue:0, maxValue:10, series:TEAMS };
const OPTIONS = { args:[ { $callback:'onSeriesChange' } ], stylesheets:[ 'chartLegend', 'table', 'button', 'tooltip', 'pagination', 'loader', 'message', 'checkboxRadio' ] };
const messages = async ( t, level, label ) => ( await t.messages() ).filter(message => message.level === level && message.text.includes(`[${label}]`));
const space = ( t, width ) => t.page.evaluate(value => { document.querySelector('#host').style.inlineSize = value; },width);
const settle = t => t.page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const colourOf = ( t, token ) => t.page.evaluate(name => { const probe = document.createElement('span'); probe.style.color = `var(${name})`; ( document.querySelector('.ui-radar-chart') ?? document.body ).appendChild(probe); const colour = getComputedStyle(probe).color; probe.remove(); return colour; },token);
const shapes = t => t.page.$$eval(`${ROOT} .ui-radar-chart-shape`,elements => elements.map(element => ( { cls:[ ...element.classList ].filter(name => name.startsWith('ui-radar-chart-slot') || name === 'ui-radar-chart-context').join(' '), stroke:getComputedStyle(element).stroke, points:element.getAttribute('points').split(' ').map(pair => pair.split(',').map(Number)) } )));
const points = t => t.page.$$eval(`${ROOT} .ui-radar-chart-point`,elements => elements.map(element => element.localName + ':' + element.getAttribute('class').match(/slot-(\d)/)[1]));
const legend = t => t.page.$$eval(`${ROOT} .ui-chart-legend-item`,elements => elements.map(element => [ element.textContent, element.getAttribute('aria-pressed'), element.getAttribute('aria-disabled') ]));

export const cases =
{
    'T-01':async t =>
    {
        await space(t,'24rem');
        await t.render(BASE,OPTIONS);
        const web = await t.page.$eval(ROOT,element => ( { spokes:[ ...element.querySelectorAll('.ui-radar-chart-spoke') ].map(line => [ Number(line.getAttribute('x1')), Number(line.getAttribute('y1')), Number(line.getAttribute('x2')), Number(line.getAttribute('y2')) ]), rings:element.querySelectorAll('.ui-radar-chart-ring').length, scale:[ ...element.querySelectorAll('.ui-radar-chart-scale') ].map(text => text.textContent) } ));
        t.equal([ web.spokes.length, web.rings ],[ 5, 4 ],'five spokes, four rings');
        const [ cx, cy, x2, y2 ] = web.spokes[0];
        t.assert(Math.abs(cx - x2) < 0.2 && y2 < cy,'the first straight up');
        t.assert(web.spokes[1][2] > cx,'the second to the right (clockwise)');
        t.equal(web.scale.at(-1),'10','"10" on the outer ring');
        const radius = cy - y2, first = ( await shapes(t) )[0].points[0];
        t.assert(Math.abs(( cy - first[1] ) / radius - 0.8) < 0.02,'Team 1 at 8 of 10');
    },
    'T-02':async t =>
    {
        const long = [ 'A very long branch name indeed', 'B', 'C', 'D', 'E' ];
        const radii = [];
        for ( const width of [ '24rem', '14rem' ] )
        {
            await space(t,width);
            await t.render({ ...BASE, branches:long },OPTIONS);
            await settle(t);
            radii.push(await t.page.$eval(`${ROOT} .ui-radar-chart-spoke`,line => Number(line.getAttribute('y1')) - Number(line.getAttribute('y2'))));
            const inside = await t.page.$eval(ROOT,element => { const svg = element.querySelector('svg').getBoundingClientRect(); return [ ...element.querySelectorAll('.ui-radar-chart-branch') ].every(text => { const box = text.getBoundingClientRect(); return box.left >= svg.left - 1 && box.right <= svg.right + 1 && box.top >= svg.top - 1 && box.bottom <= svg.bottom + 1; }); });
            t.assert(inside,`every name inside the drawing (${width})`);
            await t.call('destroy');
        }
        t.assert(radii[1] < radii[0],`smaller in a narrow space (${radii.map(Math.round)})`);
        await t.render({ ...BASE, branches:long },OPTIONS);
        t.equal(await t.page.$eval(`${ROOT} .ui-radar-chart-branch`,text => [ text.textContent.endsWith('…'), text.querySelector('title')?.textContent ]),[ true, 'A very long branch name indeed' ],'shortened, the full name in its title');
    },
    'T-03':async t =>
    {
        await space(t,'24rem');
        await t.render(BASE,OPTIONS);
        t.equal(( await shapes(t) ).map(shape => shape.stroke),[ await colourOf(t,'--c-chart-1'), await colourOf(t,'--c-chart-2') ],'two colours: the first two chart colours');
        t.equal([ ...new Set(await points(t)) ],[ 'circle:1', 'polygon:2' ],'circles and triangles');
        t.equal(await t.page.$$eval(`#${ID}-legend .ui-chart-legend-item`,items => items.map(item => [ item.localName === 'button', item.getAttribute('aria-pressed') ])),[ [ false, null ], [ false, null ] ],'four sets or fewer: the legend only lists them (no buttons)');
    },
    'T-04':async t =>
    {
        await space(t,'24rem');
        await t.render({ ...BASE, series:EIGHT, highlighted:[ 1, 4, 0, 2, 5, 6 ] },OPTIONS);
        t.equal(( await shapes(t) ).map(shape => shape.cls),[ 'ui-radar-chart-context', 'ui-radar-chart-context', 'ui-radar-chart-slot-1', 'ui-radar-chart-slot-2', 'ui-radar-chart-slot-3', 'ui-radar-chart-slot-4', 'ui-radar-chart-slot-5', 'ui-radar-chart-slot-6' ],'six coloured, two grey');
        t.equal(( await legend(t) ).map(item => item[2]),[ null, null, null, null, null, null, null, null ],'at six, the other sets stay clickable');
        await t.page.click(`${ROOT} .ui-chart-legend-item[data-index="3"]`);
        t.equal(( await legend(t) ).map(item => item[1]),[ 'false', 'true', 'true', 'true', 'true', 'true', 'true', 'false' ],'Set 4 replaces the oldest (Set 1)');
        t.equal(await t.page.$eval(`#${ID}-legend [data-index="3"] .ui-chart-legend-mark`,mark => [ ...mark.classList ].find(name => name.startsWith('ui-chart-legend-mark-') && name !== 'ui-chart-legend-mark-off')),'ui-chart-legend-mark-square','it takes the colour and shape Set 1 left (teal, square)');
        const call = ( await t.calls('onSeriesChange') )[0].args[0];
        t.equal([ call.mode, call.selectedIndexes ],[ 'HIGHLIGHT', [ 1, 2, 3, 4, 5, 6 ] ],'reported');
    },
    'T-05':async t =>
    {
        await space(t,'24rem');
        await t.render(BASE,OPTIONS);
        await t.page.focus(`${ROOT} .ui-radar-chart-plot`);
        t.equal(await t.page.$eval(`${ROOT} .ui-radar-chart-details`,element => [ element.hidden, element.querySelector('.ui-radar-chart-details-title').textContent, [ ...element.querySelectorAll('.ui-radar-chart-detail') ].map(row => row.textContent) ]),[ false, 'A', [ 'Team 18', 'Team 24' ] ],'branch A');
        await t.page.keyboard.press('ArrowRight');
        t.equal(await t.page.$eval(`${ROOT} .ui-radar-chart-announcer`,element => element.textContent),'B, Team 1 6, Team 2 8','announced');
        await t.page.evaluate(() => document.activeElement.blur());
        const spoke = await t.page.$$eval(`${ROOT} .ui-radar-chart-spoke`,lines => { const svg = lines[0].ownerSVGElement.getBoundingClientRect(); const line = lines[2]; return { x:svg.left + ( Number(line.getAttribute('x1')) + Number(line.getAttribute('x2')) ) / 2, y:svg.top + ( Number(line.getAttribute('y1')) + Number(line.getAttribute('y2')) ) / 2, left:svg.left, top:svg.top }; });
        await t.page.mouse.move(spoke.left + 2,spoke.top + 2);
        await t.page.mouse.move(spoke.x,spoke.y,{ steps:4 });
        t.equal(await t.page.$eval(`${ROOT} .ui-radar-chart-branch-active`,text => text.textContent),'C','hover: the third branch highlighted');
    },
    'T-06':async t =>
    {
        await space(t,'48rem');
        await t.render(BASE,OPTIONS);
        await t.page.click(`#${ID}-view`);
        await t.page.waitForSelector(`${ROOT} .ui-radar-chart-table table`);
        t.equal(await t.page.$eval(`${ROOT} .ui-radar-chart-table`,element => [ element.querySelectorAll('tbody tr').length, [ ...element.querySelectorAll('thead th') ].map(cell => cell.textContent.trim()).filter(Boolean) ]),[ 5, [ 'Branch', 'Team 1', 'Team 2' ] ],'branches and teams');
    },
    'T-07':async t =>
    {
        await space(t,'24rem');
        await t.render(BASE,OPTIONS);
        await t.call('setSeries',TEAMS.slice(0,1));
        t.equal(( await shapes(t) ).map(shape => shape.cls),[ 'ui-radar-chart-slot-1' ],'one coloured shape');
        await t.call('destroy');
        await t.render({ ...BASE, series:EIGHT },OPTIONS);
        await t.call('setHighlighted',[ 2 ]);
        t.equal([ ( await shapes(t) ).filter(shape => shape.cls !== 'ui-radar-chart-context').length, ( await t.calls('onSeriesChange') ).length ],[ 1, 0 ],'one coloured set, not reported');
    },
    'T-08':async t =>
    {
        await t.render(BASE,OPTIONS);
        t.equal(await t.page.$eval(ROOT,element => ( { tag:element.localName, name:document.getElementById(element.getAttribute('aria-labelledby')).textContent, plot:element.querySelector('.ui-radar-chart-plot').getAttribute('role'), shapes:element.querySelector('svg').getAttribute('aria-hidden'), controls:element.querySelector('.ui-radar-chart-view button').getAttribute('aria-controls') } )),
            { tag:'figure', name:'Skills', plot:'group', shapes:'true', controls:`${ID}-values` },'a named figure to explore');
    },
    'T-09':async t =>
    {
        await t.render({ ...BASE, title:'' },OPTIONS);
        t.equal(( await messages(t,'error','TITLE_REQUIRED') ).length,1,'[TITLE_REQUIRED]');
        await t.render({ ...BASE, branches:[ 'A', 'B' ] },OPTIONS);
        t.equal(( await messages(t,'error','INVALID_BRANCHES') ).length,1,'[INVALID_BRANCHES]');
        await t.render({ ...BASE, series:[ { name:'X', values:[ 1, 2 ] } ] },OPTIONS);
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','INVALID_SERIES') ).length ],[ null, 1 ],'[INVALID_SERIES]');
        await t.render({ ...BASE, series:EIGHT, highlighted:[ 9 ] },OPTIONS);
        t.equal([ ( await messages(t,'warning','INVALID_HIGHLIGHT') ).length, ( await shapes(t) ).filter(shape => shape.cls !== 'ui-radar-chart-context').length ],[ 1, 6 ],'[INVALID_HIGHLIGHT]: the first six');
        await t.call('destroy');
        await t.page.evaluate(id => { const taken = document.createElement('div'); taken.id = `${id}-legend`; document.body.appendChild(taken); },ID);
        await t.render(BASE,OPTIONS);
        t.equal([ ( await messages(t,'error','PART_FAILED') ).length, ( await shapes(t) ).length ],[ 1, 2 ],'[PART_FAILED]: the chart without a legend');
    },
    'T-10':async t =>
    {
        await t.page.evaluate(value => { document.querySelector('#host').style.inlineSize = value; },'60rem');
        await t.render({ ...BASE, series:EIGHT, legend:{ position:'RIGHT_MIDDLE', selectionStyle:'CHIP' } },OPTIONS);
        await t.page.waitForTimeout(100);
        const place = () => t.page.evaluate(id =>
        {
            const root = document.getElementById(id), drawing = root.querySelector('.ui-radar-chart-plot').getBoundingClientRect(), legend = document.getElementById(`${id}-legend`);
            const box = legend.getBoundingClientRect();
            return { beside:box.left >= drawing.right - 1, under:box.top >= drawing.bottom - 1, classes:[ 'ui-chart-legend-vertical', 'ui-chart-legend-style-chip' ].every(name => legend.classList.contains(name)), side:root.classList.contains('ui-radar-chart-legend-side') };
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
        t.equal([ await t.page.$(`#${ID}-view`), await t.page.$(`${ROOT} .ui-radar-chart-table table`) ],[ null, null ],'by default: no button, no table');
        await t.call('showTable',true);
        t.equal(( await t.messages() ).filter(message => message.level === 'warning' && message.text.includes('[INVALID_OPTION]')).length,1,'showTable() warns [INVALID_OPTION]');
        await t.call('destroy');
        await t.render(BASE,OPTIONS);
        await t.page.waitForTimeout(150);
        const height = await t.page.$eval(ROOT,element => Math.round(element.getBoundingClientRect().height));
        await t.page.click(`#${ID}-view`);
        await t.page.waitForSelector(`${ROOT} .ui-radar-chart-table table`);
        const found = await t.page.$eval(ROOT,( element, selectors ) => ( { height:Math.round(element.getBoundingClientRect().height), drawing:( style => ( style.display === 'none' || style.visibility === 'hidden' ? 'none' : 'shown' ) )(getComputedStyle(element.querySelector(selectors.drawing))), legend:element.querySelector(selectors.legend) ? getComputedStyle(element.querySelector(selectors.legend)).display : 'none', scroll:getComputedStyle(element.querySelector('.ui-radar-chart-table .ui-table-scroll-area')).overflowY, button:document.getElementById(`${element.id}-view`).textContent.trim(), sticky:element.querySelector('.ui-table').classList.contains('ui-table-sticky'), sort:element.querySelectorAll('.ui-radar-chart-table thead button').length } ),{ drawing:'.ui-radar-chart-plot'.replace('${ID}',ID), legend:'.ui-radar-chart-legend' });
        t.equal(found,{ height, drawing:'none', legend:'none', scroll:'auto', button:'Show chart', sticky:false, sort:0 },'the table in the same space, the chart hidden, a basic table');
        t.assert(await t.page.$$eval(`${ROOT} .ui-radar-chart-table tbody tr`,rows => rows.length) > 0,'the values in rows');
        await t.page.click(`#${ID}-view`);
        t.equal(await t.page.$eval(ROOT,( element, drawing ) => [ ( style => style.display !== 'none' && style.visibility !== 'hidden' )(getComputedStyle(element.querySelector(drawing))), element.style.blockSize, document.getElementById(`${element.id}-view`).textContent.trim() ],'.ui-radar-chart-plot'.replace('${ID}',ID)),[ true, '', 'Show table' ],'back to the chart');
    },
    'T-12':async t =>
    {
        await space(t,'60rem');
        await t.render({ id:ID, title:'Skills', branches:BRANCHES, minValue:0, maxValue:10, series:TEAMS },OPTIONS);
        await t.page.waitForTimeout(150);
        t.equal(await t.page.evaluate(id => { const root = document.getElementById(id); return [ root.classList.contains('ui-radar-chart-legend-side'), document.getElementById(`${id}-legend`).getBoundingClientRect().left >= root.querySelector('.ui-radar-chart-plot').getBoundingClientRect().right ]; },ID),[ true, true ],'by default: the legend beside the drawing');
        await t.page.focus(`${ROOT} .ui-radar-chart-plot`);
        const found = [];
        for ( let step = 0; step < BRANCHES.length; step += 1 )
        {
            found.push(await t.page.evaluate(( [ id, index ] ) =>
            {
                const root = document.getElementById(id), line = root.querySelectorAll('.ui-radar-chart-spoke')[index], svg = line.ownerSVGElement;
                const point = svg.createSVGPoint(); point.x = Number(line.getAttribute('x2')); point.y = Number(line.getAttribute('y2'));
                const end = point.matrixTransform(line.getScreenCTM()), plot = root.querySelector('.ui-radar-chart-plot').getBoundingClientRect(), box = root.querySelector('.ui-radar-chart-details').getBoundingClientRect();
                const centre = plot.left + plot.width / 2;
                const room = end.x - root.getBoundingClientRect().left >= box.width + 12;
                const across = end.x >= centre - 1 || !room ? box.left >= end.x - 1 : box.right <= end.x + 1;
                const level = Math.abs(box.top + box.height / 2 - end.y) <= box.height / 2 + 4 || box.bottom >= plot.bottom - 1 || box.top <= plot.top + 1;
                return { across, level };
            },[ ID, step ]));
            await t.page.keyboard.press('ArrowRight');
        }
        t.equal(found,BRANCHES.map(() => ( { across:true, level:true } )),'the box at the outer end of each branch, facing outwards (to the right when there is no room on the left)');
    },
    'T-13':async t =>
    {
        await space(t,'40rem');
        await t.render(BASE,OPTIONS);
        await settle(t);
        // The pointer on the far end of the name of branch C (outside the web), then on the name of branch E.
        const hover = async index => { const box = await t.page.$$eval(`${ROOT} .ui-radar-chart-branch`,( elements, position ) => { const rect = elements[position].getBoundingClientRect(); return { x:rect.right - 2, y:rect.top + rect.height / 2 }; },index); await t.page.mouse.move(box.x,box.y); await settle(t); };
        const details = () => t.page.$eval(ROOT,element => [ element.querySelector('.ui-radar-chart-details').hidden, element.querySelector('.ui-radar-chart-details-title')?.textContent, element.querySelector('.ui-radar-chart-branch-active')?.textContent, element.querySelectorAll('.ui-radar-chart-spoke-active').length ]);
        await hover(2);
        t.equal(await details(),[ false, 'C', 'C', 1 ],'over the name of C: its details, its name bold, its spoke highlighted');
        await hover(4);
        t.equal(await details(),[ false, 'E', 'E', 1 ],'over the name of E: its details');
        await t.page.mouse.move(1,1);
        t.equal(( await details() )[0],true,'away: hidden');
    },
    'T-14':async t =>
    {
        await space(t,'48rem');
        await t.render({ ...BASE, series:EIGHT, highlighted:[ 0, 1, 2, 4, 5 ], pinned:3 },OPTIONS);
        const pressed = async () => ( await legend(t) ).filter(item => item[1] === 'true').map(item => item[0]);
        t.equal(await pressed(),[ 'Set 1', 'Set 2', 'Set 3', 'Set 4', 'Set 5', 'Set 6' ],'the pinned set with five others');
        t.equal(( await legend(t) )[3].slice(1),[ 'true', 'true' ],'its button disabled');
        await t.page.focus(`${ROOT} .ui-radar-chart-plot`);
        t.equal(await t.page.$$eval(`${ROOT} .ui-radar-chart-detail`,rows => [ rows[0].querySelector('.ui-radar-chart-detail-name').textContent, [ ...rows[0].querySelector('.ui-radar-chart-detail-mark').classList ].at(-1) ]),[ 'Set 4', 'ui-radar-chart-detail-mark-circle' ],'first in the details, with the first shape');
        await t.page.click(`${ROOT} .ui-chart-legend-item[data-index="6"]`);
        t.equal(await pressed(),[ 'Set 2', 'Set 3', 'Set 4', 'Set 5', 'Set 6', 'Set 7' ],'Set 7 replaces the oldest that is not pinned (Set 1)');
        await t.page.click(`${ROOT} .ui-chart-legend-item[data-index="7"]`);
        t.equal(await pressed(),[ 'Set 3', 'Set 4', 'Set 5', 'Set 6', 'Set 7', 'Set 8' ],'Set 8 replaces Set 2; the pinned set stays');
        await t.call('setHighlighted',[ 0 ]);
        t.equal(await pressed(),[ 'Set 1', 'Set 4' ],'setHighlighted keeps the pinned set');
        await t.call('destroy');
        await t.render({ ...BASE, pinned:9 },OPTIONS);
        t.equal(( await messages(t,'warning','INVALID_OPTION') ).some(message => message.text.includes('pinned')),true,'an invalid position: INVALID_OPTION, no pinned set');
    },
    'T-15':async t =>
    {
        await space(t,'48rem');
        await t.render({ ...BASE, markers:false },OPTIONS);
        t.equal([ ( await points(t) ).length, ( await shapes(t) ).length ],[ 0, 2 ],'the shapes without point shapes');
        t.equal(await t.page.$$eval(`#${ID}-legend .ui-chart-legend-mark`,marks => marks.map(mark => [ [ ...mark.classList ].find(name => name.startsWith('ui-chart-legend-mark-') && name !== 'ui-chart-legend-mark-line') ?? '', mark.querySelector('.ui-chart-legend-line') !== null ])),[ [ '', true ], [ '', true ] ],'the legend marks each set with a line');
        await t.page.focus(`${ROOT} .ui-radar-chart-plot`);
        t.equal(await t.page.$$eval(`${ROOT} .ui-radar-chart-detail-mark`,marks => marks.map(mark => [ ...mark.classList ].at(-1))),[ 'ui-radar-chart-detail-mark-line', 'ui-radar-chart-detail-mark-line' ],'the details mark each set with a line');
    },
    'T-16':async t =>
    {
        await space(t,'48rem');
        const THREE = [ ...TEAMS, { name:'Team 3', values:[ 2, 2, 2, 2, null ] } ];
        await t.render({ ...BASE, series:THREE, showMedian:true },OPTIONS);
        const median = () => t.page.$eval(ROOT,element => element.querySelector('.ui-radar-chart-median')?.getAttribute('points') ?? null);
        const before = await median();
        t.assert(before !== null,'a median outline');
        t.equal(await t.page.$eval(ROOT,element => [ getComputedStyle(element.querySelector('.ui-radar-chart-median')).fill, getComputedStyle(element.querySelector('.ui-radar-chart-median')).strokeDasharray !== 'none' ]),[ 'none', true ],'dotted, without fill');
        t.equal(await t.page.$eval(`#${ID}-reference`,element => element.textContent),'Median','a "Median" key under the legend');
        await t.page.focus(`${ROOT} .ui-radar-chart-plot`);
        t.equal(await t.page.$eval(`${ROOT} .ui-radar-chart-details-list li:last-child`,row => row.textContent),'Median4','branch A: the median of 8, 4 and 2');
        await t.page.keyboard.press('ArrowLeft');
        t.equal(await t.page.$eval(`${ROOT} .ui-radar-chart-details-list li:last-child`,row => row.textContent),'Median6','branch E: the mean of 8 and 4 (the empty value left out)');
        t.assert(( await t.page.$eval(`${ROOT} .ui-radar-chart-announcer`,element => element.textContent) ).includes('Median 6'),'announced');
        await t.page.click(`#${ID}-legend [data-index="0"]`);
        t.equal(await median(),before,'over every set: hiding one does not move it');
        await t.page.click(`#${ID}-view`);
        await t.page.waitForSelector(`${ROOT} .ui-radar-chart-table table`);
        t.equal(await t.page.$$eval(`${ROOT} .ui-radar-chart-table tbody tr`,rows => rows.map(row => row.lastElementChild.textContent.trim())),[ '4', '6', '4', '6', '6' ],'a "Median" column in the table');
        await t.call('destroy');
        await t.render({ ...BASE, series:[ TEAMS[0] ], showMedian:true },OPTIONS);
        t.equal([ await median(), await t.page.$eval(`${ROOT} .ui-radar-chart-reference`,element => element.hidden && !element.children.length), ( await t.messages() ).filter(message => message.level !== 'log').length ],[ null, true, 0 ],'one set: no median, no key, no message');
        await t.call('destroy');
        await t.render({ ...BASE, series:TEAMS, showMedian:true, texts:{ median:'Middle' } },OPTIONS);
        t.equal(await t.page.$eval(`#${ID}-reference`,element => element.textContent),'Middle','the name from texts.median');
    },
    'T-17':async t =>
    {
        await space(t,'60rem');
        const where = () => t.page.evaluate(id =>
        {
            const root = document.getElementById(id), plot = root.querySelector('.ui-radar-chart-plot').getBoundingClientRect(), box = document.getElementById(`${id}-legend`).getBoundingClientRect(), view = document.getElementById(`${id}-view`).getBoundingClientRect(), frame = root.getBoundingClientRect();
            const side = box.bottom <= plot.top + 1 ? 'top' : box.top >= plot.bottom - 1 ? 'bottom' : box.left >= plot.right - 1 ? 'right' : box.right <= plot.left + 1 ? 'left' : 'over';
            const near = ( a, b ) => Math.abs(a - b) <= 2;
            // Beside: the column of the legend and the Button, against the drawing's height; above or under: the legend across the figure.
            const column = { top:box.top, bottom:Math.max(box.bottom,view.bottom) };
            const align = side === 'left' || side === 'right' ? ( near(column.top,plot.top) ? 'top' : near(column.bottom,plot.bottom) ? 'bottom' : near(( column.top + column.bottom ) / 2,( plot.top + plot.bottom ) / 2) ? 'middle' : '?' )
                : ( near(box.left,frame.left) ? 'left' : near(box.right,frame.right) ? 'right' : near(box.left + box.width / 2,frame.left + frame.width / 2) ? 'middle' : '?' );
            return { side, align, orientation:document.getElementById(`${id}-legend`).classList.contains('ui-chart-legend-vertical') ? 'VERTICAL' : 'HORIZONTAL', viewUnderPlot:view.top >= plot.bottom - 1 };
        },ID);
        const POSITIONS = [ 'LEFT_TOP', 'LEFT_MIDDLE', 'LEFT_BOTTOM', 'RIGHT_TOP', 'RIGHT_MIDDLE', 'RIGHT_BOTTOM', 'TOP_LEFT', 'TOP_MIDDLE', 'TOP_RIGHT', 'BOTTOM_LEFT', 'BOTTOM_MIDDLE', 'BOTTOM_RIGHT' ];
        const found = [];
        for ( const position of POSITIONS )
        {
            await t.render({ ...BASE, legend:{ position } },OPTIONS);
            await t.page.waitForTimeout(120);
            const at = await where();
            found.push(`${position}: ${at.side} ${at.align} ${at.orientation}${at.side === 'top' || at.side === 'bottom' ? ( at.viewUnderPlot ? ' view under' : ' view not under' ) : ''}`);
            await t.call('destroy');
        }
        t.equal(found,POSITIONS.map(position => { const [ side, align ] = position.toLowerCase().split('_'); return `${position}: ${side} ${align} ${side === 'left' || side === 'right' ? 'VERTICAL' : 'HORIZONTAL'}${side === 'top' || side === 'bottom' ? ' view under' : ''}`; }),'each position: the side, the alignment and the orientation; "Show table" under the chart when the legend is above or under it');
        await space(t,'22rem');
        await t.render({ ...BASE, legend:{ position:'LEFT_BOTTOM' } },OPTIONS);
        await t.page.waitForTimeout(150);
        const narrow = await where();
        t.equal([ narrow.side, narrow.align ],[ 'bottom', 'right' ],'narrow: a side legend goes under the chart, keeping its alignment (bottom: right)');
        await t.call('destroy');
        await t.render({ ...BASE, legend:{ position:'MIDDLE' } },OPTIONS);
        t.equal(( await messages(t,'warning','INVALID_OPTION') ).some(message => message.text.includes('legend.position')),true,'an unknown position: INVALID_OPTION, RIGHT_TOP');
    },
    'T-18':async t =>
    {
        await space(t,'60rem');
        // The drawing as high as what it draws: the names and the web touch its top and its bottom.
        const bands = () => t.page.$eval(ROOT,element =>
        {
            const plot = element.querySelector('.ui-radar-chart-plot').getBoundingClientRect();
            const boxes = [ ...element.querySelectorAll('.ui-radar-chart-branch, .ui-radar-chart-ring') ].map(item => item.getBoundingClientRect());
            return { top:Math.round(Math.min(...boxes.map(box => box.top)) - plot.top), bottom:Math.round(plot.bottom - Math.max(...boxes.map(box => box.bottom))) };
        });
        await t.render({ ...BASE, legend:{ position:'LEFT_TOP' } },OPTIONS);
        await settle(t);
        const found = await bands();
        t.assert(found.top <= 8 && found.bottom <= 8,`no empty band above or under the drawing (top ${found.top}px, bottom ${found.bottom}px)`);
        t.equal(await t.page.evaluate(id => { const legend = document.getElementById(`${id}-legend`).getBoundingClientRect(), plot = document.querySelector(`#${id} .ui-radar-chart-plot`).getBoundingClientRect(); return Math.abs(legend.top - plot.top) <= 2; },ID),true,'LEFT_TOP: the legend level with the top of the drawing');
        await t.page.focus(`${ROOT} .ui-radar-chart-plot`);
        t.equal(await t.page.evaluate(id => { const root = document.getElementById(id), box = root.querySelector('.ui-radar-chart-details').getBoundingClientRect(), line = root.querySelectorAll('.ui-radar-chart-spoke')[0].getBoundingClientRect(); return box.top <= line.top + 4 && box.bottom >= line.top - 4; },ID),true,'the details box still at the outer end of the branch');
        await t.call('destroy');
        // A legend above or under the chart: the median's key in the same row as the sets.
        await t.render({ ...BASE, showMedian:true, legend:{ position:'BOTTOM_MIDDLE' } },OPTIONS);
        await settle(t);
        t.equal(await t.page.evaluate(id => { const item = document.querySelector(`#${id}-legend .ui-chart-legend-item`).getBoundingClientRect(), key = document.querySelector(`#${id}-reference .ui-chart-legend-item`).getBoundingClientRect(); return [ Math.abs(item.top - key.top) <= 2, key.left > item.right ]; },ID),[ true, true ],'the "Median" key after the sets, in the same row');
        await t.call('destroy');
        await t.render({ ...BASE, showMedian:true, legend:{ position:'RIGHT_TOP' } },OPTIONS);
        await settle(t);
        t.equal(await t.page.evaluate(id => { const items = [ ...document.querySelectorAll(`#${id}-legend .ui-chart-legend-item`) ].map(item => item.getBoundingClientRect()), key = document.querySelector(`#${id}-reference .ui-chart-legend-item`).getBoundingClientRect(); return key.top >= items.at(-1).bottom - 1 && Math.abs(key.left - items[0].left) <= 2; },ID),true,'beside the chart: the key under the sets, one item per line');
    },
    'T-19':async t =>
    {
        // A narrow space: the table keeps its grid (it scrolls sideways) instead of cards; no row numbers.
        await space(t,'24rem');
        await t.render({ ...BASE, tableView:true },OPTIONS);
        await t.page.click(`#${ID}-view`);
        await t.page.waitForSelector(`${ROOT} .ui-table`);
        t.equal(await t.page.$eval(`${ROOT} .ui-table`,root => ( { cards:root.classList.contains('ui-table-cards'), counter:root.querySelectorAll('.ui-table-counter').length, area:root.querySelector('.ui-table-scroll-area')?.getAttribute('role') ?? null, lead:root.querySelector('thead th.ui-table-lead') !== null, columns:root.querySelectorAll('thead th[data-field]').length > 1 } )),{ cards:false, counter:0, area:'region', lead:true, columns:true },'a grid in a sideways scrolling region, the first column fixed, no "#"');
    },
    'T-20':async t =>
    {
        await space(t,'48rem');
        await t.page.evaluate(() => document.documentElement.setAttribute('data-theme','light'));
        await t.render({ ...BASE, series:SIX },OPTIONS);
        const strokes = async () => ( await shapes(t) ).map(shape => shape.stroke);
        const chart = () => Promise.all([ 1, 2, 3, 4, 5, 6 ].map(slot => colourOf(t,`--c-chart-${slot}`)));
        t.equal(await strokes(),await chart(),'six sets in the six chart colours');
        t.equal([ ...new Set(await points(t)) ].sort(),[ 'circle:1', 'circle:5', 'path:6', 'polygon:2', 'polygon:4', 'rect:3' ],'circle, triangle, square, diamond, empty circle, cross');
        t.equal(await t.page.$$eval(`${ROOT} .ui-radar-chart-point-empty, ${ROOT} .ui-radar-chart-point-cross`,items => items.slice(0,1).map(item => getComputedStyle(item).fill)),[ await t.page.evaluate(() => { const probe = document.createElement('span'); probe.style.color = 'var(--c-surface)'; document.body.appendChild(probe); const colour = getComputedStyle(probe).color; probe.remove(); return colour; }) ],'the empty circle is hollow');
        await t.page.evaluate(() => document.documentElement.setAttribute('data-theme','dark'));
        t.equal(await strokes(),await chart(),'dark theme: the chart colours of the dark theme');
        await t.page.evaluate(() => document.documentElement.removeAttribute('data-theme'));
        await t.call('destroy');
        await t.render({ ...BASE, series:SIX, colors:[ '--c-support-1-dark-20', 'var(--c-support-3-dark-20)', '--c-support-2', '--c-support-3-light-20' ] },OPTIONS);
        t.equal(( await shapes(t) ).filter(shape => shape.cls !== 'ui-radar-chart-context').map(shape => shape.stroke),[ await colourOf(t,'--c-support-1-dark-20'), await colourOf(t,'--c-support-3-dark-20'), await colourOf(t,'--c-support-2'), await colourOf(t,'--c-support-3-light-20') ],'four colours of the consumer: four coloured sets');
        t.equal(( await legend(t) ).filter(item => item[1] === 'true').length,4,'the reader picks up to four');
        await t.call('destroy');
        await t.render({ ...BASE, colors:[ 'red' ] },OPTIONS);
        t.equal(( await messages(t,'warning','INVALID_OPTION') ).some(message => message.text.includes('colors')),true,'invalid colours: INVALID_OPTION, the six chart colours');
        await t.call('destroy');
        await t.render({ ...BASE, series:EIGHT, showMedian:true },OPTIONS);
        t.equal(await t.page.$eval(ROOT,element => [ getComputedStyle(element.querySelector('.ui-radar-chart-context')).stroke, getComputedStyle(element.querySelector('.ui-radar-chart-ring')).stroke, getComputedStyle(element.querySelector('.ui-radar-chart-median')).stroke, getComputedStyle(element.querySelector('.ui-radar-chart-branch')).fill ]).then(( [ context, ring, median, text ] ) => [ context === ring, median === text ]),[ true, true ],'the grey sets in the grey of the rings; the median in the text colour');
        t.equal(await t.page.$$eval(`#${ID}-legend .ui-chart-legend-item`,items => new Set(items.map(item => Math.round(item.querySelector('.ui-chart-legend-name').getBoundingClientRect().left))).size),1,'the names in the legend line up');
    },
    'T-21':async t =>
    {
        await space(t,'60rem');
        const plot = () => t.page.$eval(`${ROOT} .ui-radar-chart-plot`,element => { const box = element.getBoundingClientRect(); return { width:Math.round(box.width), height:Math.round(box.height) }; });
        await t.render({ ...BASE, height:'size-md-2' },OPTIONS);
        await settle(t);
        await settle(t);
        t.assert(Math.abs(( await plot() ).height - 280) <= 4,`size-md-2: the drawing 280px high (${( await plot() ).height}px)`);
        await t.call('destroy');
        await t.render({ ...BASE, height:'--size-md-4' },OPTIONS);
        await settle(t);
        await settle(t);
        t.assert(Math.abs(( await plot() ).height - 400) <= 4,`--size-md-4 accepted: 400px high (${( await plot() ).height}px)`);
        await t.call('destroy');
        await space(t,'16rem');
        await t.render({ ...BASE, height:'size-lg-1' },OPTIONS);
        await settle(t);
        await settle(t);
        t.assert(( await plot() ).width <= 256,'a narrower space makes it smaller');
        await t.call('destroy');
        // Long names that get shortened differently at each width: the drawing still settles (no endless resizing).
        await space(t,'60rem');
        const SKILLS = [ 'Design', 'Frontend', 'Backend', 'Testing', 'Data', 'Security', 'Communication' ];
        const SEVEN = 'ABCDEFG'.split('').map(( letter, set ) => ( { name:`Team ${letter}`, values:SKILLS.map(( _, skill ) => 2 + ( set * 3 + skill * 5 ) % 8) } ));
        const found = [];
        for ( const width of [ '30rem', '36rem', '40rem', '44rem', '48rem', '52rem', '56rem', '60rem' ] )
        {
            await space(t,width);
            await t.render({ ...BASE, branches:SKILLS, series:SEVEN, pinned:3, height:'size-md-2' },OPTIONS);
            await settle(t);
            const sizes = [];
            for ( let step = 0; step < 6; step += 1 ) { sizes.push(await t.page.$eval(`${ROOT} .ui-radar-chart-plot`,element => element.style.inlineSize)); await t.page.waitForTimeout(80); }
            if ( new Set(sizes).size > 1 ) { found.push(`${width}: ${[ ...new Set(sizes) ].join(' ')}`); }
            await t.call('destroy');
        }
        t.equal(found,[],'the drawing settles at one width (long names shortened differently at each width)');
        await t.call('destroy');
        await t.render({ ...BASE, height:'huge' },OPTIONS);
        t.equal(( await messages(t,'warning','INVALID_OPTION') ).some(message => message.text.includes('height')),true,'an unknown height: INVALID_OPTION, default');
    },
    'T-22':async t =>
    {
        await space(t,'60rem');
        const edges = () => t.page.evaluate(id => { const host = document.querySelector('#host').getBoundingClientRect(), plot = document.querySelector(`#${id} .ui-radar-chart-plot`).getBoundingClientRect(); return { start:Math.round(plot.left - host.left), end:Math.round(host.right - plot.right) }; },ID);
        await t.render({ ...BASE, legend:{ position:'BOTTOM_MIDDLE' } },OPTIONS);
        await settle(t);
        t.equal(( await edges() ).start,0,'the chart at the start (left)');
        await t.call('destroy');
        await t.page.evaluate(() => { document.querySelector('#host').dir = 'rtl'; });
        await t.render({ ...BASE, legend:{ position:'BOTTOM_MIDDLE' } },OPTIONS);
        await settle(t);
        t.equal(( await edges() ).end,0,'right-to-left: at the start (right)');
        await t.page.evaluate(() => { document.querySelector('#host').dir = ''; });
    },
    'T-23':async t =>
    {
        // Many sets and branches in a narrow table view: the table scrolls both ways inside its own area, so the
        // sideways scrollbar stays in view at the bottom whatever the vertical position.
        await space(t,'28rem');
        const NINE = [ 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9' ];
        await t.render({ ...BASE, branches:NINE, series:EIGHT.map(item => ( { ...item, values:NINE.map(( _, index ) => ( index * 3 ) % 10) } )), height:'size-md-1', tableView:true },OPTIONS);
        await t.page.click(`#${ID}-view`);
        await t.page.waitForSelector(`${ROOT} .ui-table-scroll-area`);
        await settle(t);
        const box = () => t.page.$eval(ROOT,root => { const host = root.querySelector('.ui-radar-chart-table').getBoundingClientRect(), area = root.querySelector('.ui-table-scroll-area'), rect = area.getBoundingClientRect(); return { inside:rect.bottom <= host.bottom + 1, both:area.scrollHeight > area.clientHeight && area.scrollWidth > area.clientWidth, outer:root.querySelector('.ui-radar-chart-table').scrollHeight > root.querySelector('.ui-radar-chart-table').clientHeight + 1 }; });
        t.equal(await box(),{ inside:true, both:true, outer:false },'the scrolling area ends inside the table box and scrolls both ways; the box itself does not scroll');
        await t.page.$eval(`${ROOT} .ui-table-scroll-area`,area => { area.scrollTop = 0; area.scrollLeft = 200; });
        t.equal(await t.page.$eval(ROOT,root => { const area = root.querySelector('.ui-table-scroll-area').getBoundingClientRect(), head = root.querySelector('thead th:not(.ui-table-lead)').getBoundingClientRect(); return Math.round(head.top) >= Math.round(area.top) - 1; }),true,'the column header at the top of the area');
        await t.page.$eval(`${ROOT} .ui-table-scroll-area`,area => { area.scrollTop = 1000; });
        t.equal(await t.page.$eval(ROOT,root => { const area = root.querySelector('.ui-table-scroll-area').getBoundingClientRect(), head = root.querySelector('thead th.ui-table-lead').getBoundingClientRect(); return Math.abs(head.top - area.top) <= 1; }),true,'scrolled down: the header stays at the top of the area');
    }
};
