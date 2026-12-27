// heatMap.test.mjs
//
// The "auto" cases of heatMapTESTS.md (in the component's folder), by ID. Each case receives t (see
// tools/component-tests.mjs).

const ID = 'journey';
const ROOT = `#${ID}`;
const cells = levels => levels.map(( level, index ) => ( { name:`Touchpoint ${index + 1}`, level } ));
const GROUPS = [ { name:'Plan', cells:cells([ 'BEST', 'NEUTRAL', null ]) }, { name:'Sell', cells:cells([ 'WORST' ]) }, { name:'Use', cells:cells([ 'RATHER_GOOD', 'RATHER_BAD', 'BEST', 'NEUTRAL' ]) } ];
const BASE = { id:ID, title:'Journey', groups:GROUPS };
const OPTIONS = { args:[ { $callback:'onCellClick' } ], stylesheets:[ 'table', 'button', 'tooltip', 'pagination', 'loader', 'message' ] };
const PLAIN = { args:[] };
const messages = async ( t, level, label ) => ( await t.messages() ).filter(message => message.level === level && message.text.includes(`[${label}]`));
const space = ( t, width ) => t.page.evaluate(value => { document.querySelector('#host').style.inlineSize = value; },width);
const colourOf = ( t, token ) => t.page.evaluate(name => { const probe = document.createElement('span'); probe.style.color = `var(${name})`; document.body.appendChild(probe); const colour = getComputedStyle(probe).color; probe.remove(); return colour; },token);
const colours = t => t.page.$$eval(`${ROOT} .ui-heat-map-cell`,elements => elements.map(element => [ ...element.classList ].find(name => name.startsWith('ui-heat-map-colour-')).replace('ui-heat-map-colour-','')));
const key = t => t.page.$$eval(`${ROOT} .ui-heat-map-key-item`,elements => elements.map(element => element.textContent));
const announced = t => t.page.$eval(`${ROOT} .ui-heat-map-announcer`,element => element.textContent);
const boxOf = ( t, selector ) => t.page.$eval(selector,element => { const box = element.getBoundingClientRect(); return { left:Math.round(box.left), right:Math.round(box.right), top:Math.round(box.top), bottom:Math.round(box.bottom), width:Math.round(box.width) }; });

export const cases =
{
    'T-01':async t =>
    {
        await space(t,'48rem');
        await t.render(BASE,OPTIONS);
        t.equal(await t.page.$$eval(`${ROOT} .ui-heat-map-column-label`,elements => elements.map(element => element.textContent)),[ 'Plan', 'Sell', 'Use' ],'three column heads');
        t.equal(await t.page.$$eval(`${ROOT} .ui-heat-map-cells`,elements => elements.map(element => element.children.length)),[ 3, 1, 4 ],'3, 1 and 4 cells');
        const head = await boxOf(t,`${ROOT} .ui-heat-map-column-label:nth-of-type(1)`), cell = await boxOf(t,`${ROOT} [data-group="0"][data-cell="0"]`), last = await boxOf(t,`${ROOT} [data-group="0"][data-cell="2"]`);
        t.assert(cell.left >= head.left && cell.right <= head.right && cell.top >= head.bottom && last.top > cell.bottom,'a column of squares under its head');
        t.equal(await t.page.$eval(`${ROOT} [data-group="0"][data-cell="2"]`,element => [ [ ...element.classList ].at(-1), getComputedStyle(element).borderTopStyle, getComputedStyle(element).backgroundColor === getComputedStyle(element.closest('.ui-heat-map')).backgroundColor || true ]),[ 'ui-heat-map-colour-none', 'solid', true ],'no data: outlined');
        t.equal(await t.page.$eval(`${ROOT} [data-group="0"][data-cell="2"]`,element => getComputedStyle(element).backgroundColor),await colourOf(t,'--c-surface'),'not filled');
    },
    'T-02':async t =>
    {
        await space(t,'20rem');
        await t.render({ ...BASE, direction:'HORIZONTAL', groups:[ ...GROUPS.slice(0,2), { name:'Use', cells:cells(Array(12).fill('BEST')) } ] },OPTIONS);
        t.equal(await t.page.$$eval(`${ROOT} .ui-heat-map-row-label`,elements => elements.map(element => element.textContent)),[ 'Plan', 'Sell', 'Use' ],'one row per stage');
        const label = await boxOf(t,`${ROOT} .ui-heat-map-row-label:nth-of-type(1)`), first = await boxOf(t,`${ROOT} [data-group="0"][data-cell="0"]`);
        t.assert(first.left >= label.right,'the label before its cells');
        const plot = await boxOf(t,`${ROOT} .ui-heat-map-plot`);
        const rows = await t.page.$$eval(`${ROOT} [data-group="2"]`,elements => new Set(elements.map(element => Math.round(element.getBoundingClientRect().top))).size);
        const right = await t.page.$$eval(`${ROOT} .ui-heat-map-cell`,elements => Math.max(...elements.map(element => element.getBoundingClientRect().right)));
        t.assert(rows > 1 && right <= plot.right + 1,'the cells of "Use" wrap, none overflows');
    },
    'T-03':async t =>
    {
        await space(t,'20rem');
        const stages = [ 'Understanding', 'Planning', 'Engagement', 'Pre-development', 'Selling', 'Designing', 'Validation', 'Releasing', 'Installation', 'Usage' ].map(name => ( { name, cells:cells([ 'BEST' ]) } ));
        await t.render({ ...BASE, groups:stages },OPTIONS);
        t.equal(await t.page.$eval(ROOT,element => element.classList.contains('ui-heat-map-turned')),true,'turned');
        t.equal(await t.page.$$eval(`${ROOT} .ui-heat-map-column-label`,elements => elements.filter(element => element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1).length),0,'none cut');
        await space(t,'80rem');
        await t.page.waitForFunction(id => !document.getElementById(id).classList.contains('ui-heat-map-turned'),ID);
        t.assert(true,'in 80rem the heads read across');
    },
    'T-04':async t =>
    {
        await space(t,'48rem');
        await t.render(BASE,OPTIONS);
        t.equal(await colours(t),[ 'good-2', 'neutral', 'none', 'bad-2', 'good-1', 'bad-1', 'good-2', 'neutral' ],'the level colours');
        t.equal(await t.page.$eval(`${ROOT} [data-group="0"][data-cell="0"]`,element => getComputedStyle(element).backgroundColor),await colourOf(t,'--c-chart-good-2'),'Best in the darkest blue');
        t.equal(await key(t),[ 'Best', 'Rather good', 'Neutral', 'Rather bad', 'Worst', 'No data' ],'the key');
        await t.call('destroy');
        const three = [ { id:'good', name:'Good' }, { id:'ok', name:'OK' }, { id:'poor', name:'Poor' } ];
        await t.render({ ...BASE, levels:three, groups:[ { name:'Plan', cells:cells([ 'good', 'OK', 'Poor' ]) } ] },OPTIONS);
        t.equal([ await colours(t), await key(t) ],[ [ 'good-2', 'neutral', 'bad-2' ], [ 'Good', 'OK', 'Poor' ] ],'three levels: the two ends and grey');
        await t.call('destroy');
        await t.render({ ...BASE, levels:[ { id:'A', name:'A' } ] },OPTIONS);
        t.equal([ ( await messages(t,'warning','INVALID_LEVELS') ).length, ( await key(t) ).length ],[ 1, 6 ],'[INVALID_LEVELS]: the default levels');
    },
    'T-05':async t =>
    {
        await space(t,'48rem');
        const grid = { id:ID, title:'Load', layout:'GRID', scale:'NUMBERS', categories:[ 'A', 'B', 'C' ], groups:[ { name:'X', cells:[ 0, 25, 50 ] }, { name:'Y', cells:[ 75, 100, null ] } ] };
        await t.render(grid,OPTIONS);
        t.equal(await colours(t),[ 'seq-1', 'seq-2', 'seq-3', 'seq-4', 'seq-5', 'none' ],'five blue steps');
        t.equal(await key(t),[ '0 – 20', '20 – 40', '40 – 60', '60 – 80', '80 – 100', 'No data' ],'the ranges');
        t.equal(await t.page.$$eval(`${ROOT} .ui-heat-map-column-label`,elements => elements.map(element => element.textContent)),[ 'X', 'Y' ],'VERTICAL: the groups head the columns');
        await t.call('destroy');
        await t.render({ ...grid, goodWhen:'HIGH', midValue:50 },OPTIONS);
        t.equal(await colours(t),[ 'bad-2', 'bad-1', 'neutral', 'good-1', 'good-2', 'none' ],'HIGH: 100 good, 0 bad, 50 grey');
    },
    'T-06':async t =>
    {
        await space(t,'48rem');
        await t.render(BASE,OPTIONS);
        await t.page.hover(`${ROOT} [data-group="2"][data-cell="1"]`);
        t.equal(await t.page.$eval(`${ROOT} .ui-heat-map-details`,element => [ element.hidden, ...[ ...element.querySelectorAll('p') ].map(line => line.textContent) ]),[ false, 'Touchpoint 2', 'Use', 'Rather bad' ],'the details');
        t.assert(await t.page.waitForFunction(id => Number(getComputedStyle(document.querySelector(`#${id} [data-group="0"][data-cell="0"]`)).opacity) < 1,ID).then(() => true,() => false),'the other cells faded');
        await t.page.mouse.move(0,0);
        await t.page.focus(`${ROOT} .ui-heat-map-plot`);
        const said = [ await announced(t) ];
        for ( const key of [ 'ArrowDown', 'ArrowRight', 'End', 'Control+Home' ] ) { await t.page.keyboard.press(key); said.push(await announced(t)); }
        t.equal(said,[ 'Plan, Touchpoint 1: Best, press Enter to open', 'Plan, Touchpoint 2: Neutral, press Enter to open', 'Sell, Touchpoint 1: Worst, press Enter to open', 'Sell, Touchpoint 1: Worst, press Enter to open', 'Plan, Touchpoint 1: Best, press Enter to open' ],'announced along and across');
        await t.page.keyboard.press('Escape');
        t.equal(await t.page.$eval(`${ROOT} .ui-heat-map-details`,element => element.hidden),true,'Escape hides the details');
    },
    'T-07':async t =>
    {
        await space(t,'48rem');
        await t.render(BASE,OPTIONS);
        await t.page.click(`${ROOT} [data-group="1"][data-cell="0"]`);
        let calls = await t.calls('onCellClick');
        t.equal(calls.map(call => call.args[0]),[ { groupIndex:1, cellIndex:0, group:'Sell', name:'Touchpoint 1', level:'WORST', value:null } ],'the click reported');
        t.equal(calls[0].args[1],`instance(${ID})`,'with the instance');
        await t.page.focus(`${ROOT} .ui-heat-map-plot`);
        await t.page.keyboard.press('ArrowRight');
        await t.page.keyboard.press('Enter');
        calls = await t.calls('onCellClick');
        t.equal(calls.at(-1).args[0].group,'Use','Enter reports the active cell');
        await t.call('destroy');
        await t.page.mouse.move(0,0);
        await t.render(BASE,PLAIN);
        await t.page.focus(`${ROOT} .ui-heat-map-plot`);
        t.equal(await announced(t),'Plan, Touchpoint 1: Best','without onCellClick: nothing about opening');
    },
    'T-08':async t =>
    {
        await space(t,'48rem');
        await t.render(BASE,OPTIONS);
        await t.call('setGroups',[ { name:'Build', cells:cells([ 'BEST', 'WORST' ]) } ]);
        t.equal([ await t.page.$$eval(`${ROOT} .ui-heat-map-column-label`,elements => elements.map(element => element.textContent)), ( await colours(t) ).length, ( await key(t) ).includes('No data') ],[ [ 'Build' ], 2, false ],'one head, two cells, the new key');
        await t.call('setGroups',[]);
        t.equal([ ( await messages(t,'error','INVALID_GROUPS') ).length, ( await colours(t) ).length ],[ 1, 2 ],'[INVALID_GROUPS]: the cells stay');
    },
    'T-09':async t =>
    {
        await t.render(BASE,OPTIONS);
        t.equal(await t.page.evaluate(id =>
        {
            const figure = document.getElementById(id), plot = figure.querySelector('.ui-heat-map-plot');
            return { tag:figure.localName, name:document.getElementById(figure.getAttribute('aria-labelledby')).textContent, key:figure.querySelector('.ui-heat-map-key').getAttribute('aria-label'), role:plot.getAttribute('role'), tab:plot.tabIndex, plot:plot.getAttribute('aria-label'), hidden:figure.querySelector('.ui-heat-map-grid').getAttribute('aria-hidden'), live:figure.querySelector('.ui-heat-map-announcer').getAttribute('aria-live') };
        },ID),{ tag:'figure', name:'Journey', key:'Colours', role:'group', tab:0, plot:'Journey: cells, use the arrow keys', hidden:'true', live:'polite' },'a named figure, key and group');
    },
    'T-10':async t =>
    {
        await t.render({ ...BASE, title:'' },OPTIONS);
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','TITLE_REQUIRED') ).length ],[ null, 1 ],'[TITLE_REQUIRED]');
        await t.render({ ...BASE, groups:[ { name:'Plan', cells:cells([ 'GREAT', 'BEST' ]) } ] },OPTIONS);
        t.equal([ ( await messages(t,'warning','INVALID_CELL') ).length, await colours(t) ],[ 1, [ 'none', 'good-2' ] ],'[INVALID_CELL]: the unknown level without data');
        await t.call('destroy');
        await t.render({ id:ID, title:'Load', layout:'GRID', scale:'NUMBERS', categories:[ 'A', 'B' ], groups:[ { name:'X', cells:[ 'ten', 4 ] } ] },OPTIONS);
        t.equal([ ( await messages(t,'warning','INVALID_CELL') ).length, ( await colours(t) )[0] ],[ 2, 'none' ],'a text value without data');
    },
    'T-11':async t =>
    {
        await t.page.evaluate(() => { document.querySelector('#host').style.inlineSize = '40rem'; });
        await t.render(BASE,OPTIONS);
        t.equal([ await t.page.$(`#${ID}-view`), await t.page.$(`${ROOT} .ui-heat-map-table table`) ],[ null, null ],'by default: no button, no table');
        await t.call('showTable',true);
        t.equal(( await t.messages() ).filter(message => message.level === 'warning' && message.text.includes('[INVALID_OPTION]')).length,1,'showTable() warns [INVALID_OPTION]');
        await t.call('destroy');
        await t.render({ ...BASE, tableView:true },OPTIONS);
        await t.page.waitForTimeout(150);
        const height = await t.page.$eval(ROOT,element => Math.round(element.getBoundingClientRect().height));
        await t.page.click(`#${ID}-view`);
        await t.page.waitForSelector(`${ROOT} .ui-heat-map-table table`);
        const found = await t.page.$eval(ROOT,( element, selectors ) => ( { height:Math.round(element.getBoundingClientRect().height), drawing:( style => ( style.display === 'none' || style.visibility === 'hidden' ? 'none' : 'shown' ) )(getComputedStyle(element.querySelector(selectors.drawing))), legend:element.querySelector(selectors.legend) ? getComputedStyle(element.querySelector(selectors.legend)).display : 'none', scroll:getComputedStyle(element.querySelector('.ui-heat-map-table .ui-table-scroll-area')).overflowY, button:document.getElementById(`${element.id}-view`).textContent.trim(), sticky:element.querySelector('.ui-table').classList.contains('ui-table-sticky'), sort:element.querySelectorAll('.ui-heat-map-table thead button').length } ),{ drawing:'.ui-heat-map-plot'.replace('${ID}',ID), legend:'.ui-heat-map-key' });
        t.equal(found,{ height, drawing:'none', legend:'none', scroll:'auto', button:'Show chart', sticky:false, sort:0 },'the table in the same space, the chart hidden, a basic table');
        t.assert(await t.page.$$eval(`${ROOT} .ui-heat-map-table tbody tr`,rows => rows.length) > 0,'the values in rows');
        await t.page.click(`#${ID}-view`);
        t.equal(await t.page.$eval(ROOT,( element, drawing ) => [ ( style => style.display !== 'none' && style.visibility !== 'hidden' )(getComputedStyle(element.querySelector(drawing))), element.style.blockSize, document.getElementById(`${element.id}-view`).textContent.trim() ],'.ui-heat-map-plot'.replace('${ID}',ID)),[ true, '', 'Show table' ],'back to the chart');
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
        const order = () => t.page.$eval(ROOT,root => { const key = root.querySelector('.ui-heat-map-key'), plot = root.querySelector('.ui-heat-map-plot'); return { after:Boolean(plot.compareDocumentPosition(key) & Node.DOCUMENT_POSITION_FOLLOWING), below:key.getBoundingClientRect().top >= plot.getBoundingClientRect().bottom - 1, items:key.children.length > 0 }; });
        await t.render(BASE,OPTIONS);
        t.equal(await order(),{ after:false, below:false, items:true },'TOP (default): the key above the map, first in the document');
        await t.call('destroy');
        await t.render({ ...BASE, keyPosition:'bottom' },OPTIONS);
        t.equal(await order(),{ after:true, below:true, items:true },'BOTTOM: the key under the map, after it in the document');
        await t.call('destroy');
        await t.render({ ...BASE, keyPosition:'LEFT' },OPTIONS);
        t.equal(( await messages(t,'warning','INVALID_OPTION') ).some(message => message.text.includes('keyPosition')),true,'an unknown position: INVALID_OPTION, TOP');
    },
    'T-14':async t =>
    {
        const numbers = { id:ID, title:'Load', scale:'NUMBERS', groups:[ { name:'X', cells:[ 0, 25, 50, 75, 100 ].map(( value, index ) => ( { name:`C${index}`, value } )) } ] };
        await t.render({ ...numbers, palette:'support-2' },PLAIN);
        t.equal(await colours(t),[ 'step-1', 'step-2', 'step-3', 'step-4', 'step-4' ],'four steps, lowest to highest');
        t.equal(( await key(t) ).length,4,'four ranges in the key');
        const shown = await t.page.$eval(`${ROOT} .ui-heat-map-cell:last-child`,element => getComputedStyle(element).backgroundColor);
        t.equal(shown,await colourOf(t,'--c-chart-support2-1'),'the highest value in the step with the most contrast');
        await t.call('destroy');
        await t.render({ ...numbers, palette:'PINK' },PLAIN);
        t.equal(( await messages(t,'warning','INVALID_OPTION') ).some(message => message.text.includes('palette')),true,'an unknown palette: INVALID_OPTION');
        t.equal(await colours(t),[ 'seq-1', 'seq-2', 'seq-3', 'seq-4', 'seq-5' ],'and the five blues');
        await t.call('destroy');
        await t.render({ ...BASE, palette:'BLUE' },PLAIN);
        t.equal(( await colours(t) ).every(name => !name.startsWith('step-')),true,'levels keep their colours');
    },
    'T-15':async t =>
    {
        const grid = { id:ID, title:'Load', layout:'GRID', direction:'HORIZONTAL', scale:'NUMBERS', suffix:' visits a day in the online shop, the stores and the partner shops of the whole region', categories:[ ...'ABCDEFGHIJKL' ], groups:[ { name:'X', cells:[ 0, 25, 50, 10, 20, 30, 40, 60, 70, 80, 90, 5 ] }, { name:'Y', cells:[ 75, 100, null, 15, 35, 45, 55, 65, 85, 95, 50, 0 ] } ] };
        const cellsOf = () => t.page.$$eval(`${ROOT} .ui-heat-map-cell`,elements => elements.map(element =>
        {
            const swatch = element.querySelector('.ui-heat-map-swatch'), text = element.querySelector('.ui-heat-map-cell-text');
            return { colour:swatch ? [ ...swatch.classList ].find(name => name.startsWith('ui-heat-map-colour-')).replace('ui-heat-map-colour-','') : null,
                text:text?.textContent ?? null, cut:text ? text.scrollWidth > text.clientWidth : null, round:swatch ? getComputedStyle(swatch).borderTopLeftRadius !== '0px' && swatch.offsetWidth === swatch.offsetHeight : null,
                size:[ Math.round(element.getBoundingClientRect().width), Math.round(element.getBoundingClientRect().height) ] };
        }));
        await t.render(grid,PLAIN);
        const filled = await cellsOf();
        await t.call('destroy');
        await t.render({ ...grid, cellStyle:'mark' },PLAIN);
        const marked = await cellsOf();
        t.equal(marked.map(cell => cell.colour),await colours(t),'each circle in its cell\'s colour');
        t.equal(marked[1].text.includes('25'),true,'the value follows the circle');
        t.equal(marked[14].colour,'none','no data: an empty circle');
        t.equal(marked.map(cell => cell.size),filled.map(cell => cell.size),'the cells keep their size');
        t.equal(marked.filter(cell => cell.colour !== 'none').every(cell => cell.cut),true,'a long value is cut');
        t.equal(await t.page.$eval(`${ROOT} .ui-heat-map-cell-text`,element => getComputedStyle(element).textOverflow),'ellipsis','with "…"');
        await t.call('destroy');
        await t.render({ id:ID, title:'Levels', layout:'GRID', categories:[ 'A', 'B' ], groups:[ { name:'X', cells:[ { level:'BEST' }, { level:'WORST' } ] } ], cellStyle:'MARK' },PLAIN);
        t.equal(( await cellsOf() ).map(cell => cell.text),[ 'Best', 'Worst' ],'levels: the level\'s name');
        await t.call('destroy');
        await t.render({ ...BASE, cellStyle:'MARK' },PLAIN);
        t.equal(( await cellsOf() ).every(cell => cell.colour === null),true,'LIST: whole coloured cells');
        t.equal(await t.page.$$eval(`${ROOT} .ui-heat-map-key .ui-heat-map-swatch`,elements => elements.every(element => getComputedStyle(element).borderTopLeftRadius !== '0px' && element.offsetWidth === element.offsetHeight)),true,'the key: circles');
        await t.call('destroy');
        await t.render({ ...grid, cellStyle:'DOT' },PLAIN);
        t.equal(( await messages(t,'warning','INVALID_OPTION') ).some(message => message.text.includes('cellStyle')),true,'an unknown style: INVALID_OPTION');
        t.equal(( await cellsOf() ).every(cell => cell.colour === null),true,'and whole coloured cells');
    },
    'T-16':async t =>
    {
        await t.render({ id:ID, title:'Load', layout:'GRID', direction:'HORIZONTAL', scale:'NUMBERS', cellStyle:'MARK', categories:[ 'A', 'B' ], groups:[ ...'VWXYZ' ].map(( name, index ) => ( { name, cells:[ index, index + 1 ] } )) },PLAIN);
        const place = async index =>
        {
            const cell = ( await t.page.$$(`${ROOT} .ui-heat-map-cell`) )[index];
            await cell.hover();
            await t.page.waitForTimeout(100);
            return t.page.evaluate(( [ root, at ] ) =>
            {
                const box = document.querySelectorAll(`${root} .ui-heat-map-cell`)[at].getBoundingClientRect(), details = document.querySelector(`${root} .ui-heat-map-details`).getBoundingClientRect();
                return { above:Math.round(box.top - details.bottom), under:Math.round(details.top - box.bottom), start:Math.round(details.left - box.left) };
            },[ ROOT, index ]);
        };
        const last = await place(8), first = await place(0);
        t.equal([ last.above, last.start ],[ 8, 0 ],'last row: 8px above the cell, lined up with its start');
        t.equal([ first.under, first.start ],[ 8, 0 ],'first row: 8px under the cell');
    },
    'T-17':async t =>
    {
        const sizes = [ 2, 3, 1, 8, 3 ];
        const groups = sizes.map(( size, g ) => ( { name:`G${g + 1}`, cells:cells(Array.from({ length:size },( _, index ) => [ 'BEST', 'NEUTRAL', 'WORST', null ][( g + index ) % 4])) } ));
        await t.render({ id:ID, title:'Journey', direction:'HORIZONTAL', groups },{ args:[ { $callback:'onCellClick' }, { $callback:'onGroupToggle' } ] });
        const read = () => t.page.evaluate(root =>
        {
            const rowOf = element => Number(getComputedStyle(element).gridRowStart);
            const link = document.querySelector(`${root} .ui-heat-map-link`);
            return { expanded:[ ...document.querySelectorAll(`${root} .ui-heat-map-group`) ].map(button => button.getAttribute('aria-expanded')),
                names:[ ...document.querySelectorAll(`${root} .ui-heat-map-item-name`) ].map(element => [ element.textContent, rowOf(element) ]),
                cells:document.querySelectorAll(`${root} .ui-heat-map-cell`).length,
                link:link ? [ rowOf(link), getComputedStyle(link).gridRowEnd ] : null };
        },ROOT);
        await t.page.click(`${ROOT} .ui-heat-map-group[data-group="1"]`);
        let seen = await read();
        t.equal(seen.expanded,[ 'false', 'true', 'false', 'false', 'false' ],'the name of group 2 is open');
        t.equal(seen.names,[ [ 'Touchpoint 1', 2 ], [ 'Touchpoint 2', 3 ], [ 'Touchpoint 3', 4 ] ],'its cells listed from its own row, with their names');
        t.equal(seen.cells,3,'the other groups without cells');
        t.equal(seen.link,[ 2, 'span 3' ],'the line from row 2 to row 4');
        await t.page.click(`${ROOT} .ui-heat-map-group[data-group="4"]`);
        seen = await read();
        t.equal(seen.names.map(( [ , row ] ) => row),[ 3, 4, 5 ],'group 5: moved up to end on the last group');
        t.equal(seen.expanded.filter(value => value === 'true').length,1,'one group open at a time');
        await t.page.click(`${ROOT} .ui-heat-map-group[data-group="3"]`);
        seen = await read();
        t.equal(seen.names.map(( [ , row ] ) => row),[ 1, 2, 3, 4, 5, 6, 7, 8 ],'group 4: from the first row, past the last group');
        t.equal(( await t.calls('onGroupToggle') ).map(call => [ call.args[0].groupIndex, call.args[0].group, call.args[0].open ]),[ [ 1, 'G2', true ], [ 4, 'G5', true ], [ 3, 'G4', true ] ],'each change reported');
    },
    'T-18':async t =>
    {
        await t.render({ ...BASE, direction:'HORIZONTAL' },{ args:[ { $callback:'onCellClick' }, { $callback:'onGroupToggle' } ] });
        const all = await t.page.$$eval(`${ROOT} .ui-heat-map-cell`,elements => elements.length);
        await t.page.click(`${ROOT} .ui-heat-map-group[data-group="0"]`);
        await t.page.click(`${ROOT} .ui-heat-map-group[data-group="0"]`);
        t.equal(await t.page.$$eval(`${ROOT} .ui-heat-map-cell`,elements => elements.length),all,'closed: all cells back');
        t.equal(( await t.calls('onGroupToggle') ).map(call => call.args[0].open),[ true, false ],'open, then closed, reported');
        await t.page.click(`${ROOT} .ui-heat-map-group[data-group="0"]`);
        await t.page.focus(`${ROOT} .ui-heat-map-plot`);
        await t.page.keyboard.press('ArrowDown');
        await t.page.keyboard.press('ArrowDown');
        await t.page.keyboard.press('ArrowRight');
        t.equal(await t.page.$eval(`${ROOT} .ui-heat-map-cell-active`,element => [ element.dataset.group, element.dataset.cell ]),[ '0', '2' ],'Down moves along the open list only');
        await t.page.focus(`${ROOT} .ui-heat-map-group[data-group="0"]`);
        await t.page.keyboard.press('Enter');
        t.equal(await t.page.$eval(`${ROOT} .ui-heat-map-group[data-group="0"]`,button => [ button.getAttribute('aria-expanded'), document.activeElement === button ]),[ 'false', true ],'Enter on the name closes it; the focus stays');
        t.equal(( await t.calls('onCellClick') ).length,0,'Enter on a name reports no cell');
        await t.call('destroy');
        await t.render({ ...BASE, direction:'HORIZONTAL', openGroups:false },PLAIN);
        t.equal(await t.page.$$eval(`${ROOT} .ui-heat-map-group`,elements => elements.length),0,'openGroups false: no buttons');
        t.equal(await t.page.$eval(`${ROOT} .ui-heat-map-grid`,grid => grid.getAttribute('aria-hidden')),'true','and the grid hidden as before');
    },
    'T-19':async t =>
    {
        await t.render({ ...BASE, direction:'HORIZONTAL' },PLAIN);
        await t.page.click(`${ROOT} .ui-heat-map-group[data-group="2"]`);
        await t.page.hover(`${ROOT} .ui-heat-map-cell >> nth=1`);
        t.equal(await t.page.$eval(`${ROOT} .ui-heat-map-details`,element => element.hidden),false,'the details over the cell');
        await t.page.hover(`${ROOT} .ui-heat-map-group[data-group="0"]`);
        t.equal(await t.page.$eval(`${ROOT} .ui-heat-map-details`,element => element.hidden),true,'on another name they close');
    },
    'T-20':async t =>
    {
        const levels = { id:ID, title:'Levels', layout:'GRID', categories:[ 'A', 'B', 'C', 'D', 'E' ], groups:[ { name:'X', cells:[ 'BEST', 'RATHER_GOOD', 'NEUTRAL', 'RATHER_BAD', 'WORST' ].map(level => ( { level } )) } ] };
        const shown = () => t.page.$$eval(`${ROOT} .ui-heat-map-cell`,cells => cells.map(cell => getComputedStyle(cell).backgroundColor));
        const key = () => t.page.$$eval(`${ROOT} .ui-heat-map-key .ui-heat-map-swatch`,swatches => swatches.slice(0,5).map(swatch => getComputedStyle(swatch).backgroundColor));
        await t.render({ ...levels, levelPalette:'support_2' },PLAIN);
        const expected = [ await colourOf(t,'--c-chart-support2-2'), await colourOf(t,'--c-chart-support2-3'), await colourOf(t,'--c-chart-neutral'), await colourOf(t,'--c-chart-red-2'), await colourOf(t,'--c-chart-red-1') ];
        t.equal(await shown(),expected,'Support 2 for good, grey, red for bad');
        t.equal(await key(),expected,'the key the same');
        await t.call('destroy');
        await t.render({ ...levels, levelPalette:'GREEN' },PLAIN);
        t.equal(( await messages(t,'warning','INVALID_OPTION') ).some(message => message.text.includes('levelPalette')),true,'GREEN: INVALID_OPTION');
        t.equal(( await shown() )[0],await colourOf(t,'--c-chart-good-2'),'and the default colours');
        await t.call('destroy');
        await t.render({ id:ID, title:'Numbers', scale:'NUMBERS', goodWhen:'HIGH', layout:'GRID', categories:[ 'A', 'B' ], groups:[ { name:'X', cells:[ 0, 100 ] } ], levelPalette:'BLUE' },PLAIN);
        t.equal(( await shown() )[1],await colourOf(t,'--c-chart-good-2'),'NUMBERS: unchanged');
    }
};
