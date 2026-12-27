// pieChart.test.mjs
//
// The "auto" cases of pieChartTESTS.md (in the component's folder), by ID. Each case receives t (see
// tools/component-tests.mjs).

const ID = 'channels';
const ROOT = `#${ID}`;
const ITEMS = [ { name:'Stores', value:300 }, { name:'Online', value:600 }, { name:'Phone', value:100 } ];
const SEVEN = [ 50, 400, 30, 200, 100, 20, 10 ].map(( value, index ) => ( { name:`I${index}`, value } ));
const BASE = { id:ID, tableView:true, title:'Channels', prefix:'$', items:ITEMS };
const OPTIONS = { args:[ { $callback:'onSliceToggle' } ], stylesheets:[ 'chartLegend', 'table', 'button', 'tooltip', 'pagination', 'loader', 'message', 'checkboxRadio' ] };
const messages = async ( t, level, label ) => ( await t.messages() ).filter(message => message.level === level && message.text.includes(`[${label}]`));
const slices = t => t.page.$$eval(`${ROOT} .ui-pie-chart-slice`,elements => elements.map(element => ( { cls:[ ...element.classList ].find(name => name.startsWith('ui-pie-chart-series') || name === 'ui-pie-chart-other'), d:element.getAttribute('d'), opacity:Number(getComputedStyle(element).opacity), gap:getComputedStyle(element).strokeWidth } )));
const fills = t => t.page.$$eval(`${ROOT} .ui-pie-chart-slice`,elements => elements.map(element => getComputedStyle(element).fill));
const colourOf = ( t, token ) => t.page.evaluate(name => { const probe = document.createElement('span'); probe.style.color = `var(${name})`; ( document.querySelector('.ui-pie-chart') ?? document.body ).appendChild(probe); const colour = getComputedStyle(probe).color; probe.remove(); return colour; },token);
const colours = ( t, tokens ) => Promise.all(tokens.map(token => colourOf(t,token)));
// The relative luminance of computed colours (rgb() or color(srgb …)), in the page.
const luminances = ( t, list ) => t.page.evaluate(values => values.map(value =>
{
    const rgb = value.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/), srgb = value.match(/^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
    const [ r, g, b ] = ( rgb ? rgb.slice(1,4).map(v => Number(v) / 255) : srgb.slice(1,4).map(Number) ).map(c => ( c <= 0.04045 ? c / 12.92 : ( ( c + 0.055 ) / 1.055 ) ** 2.4 ));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}),list);
// True when the colours get darker in the order given (from the largest slice to the smallest).
const darkening = async ( t, list ) => ( await luminances(t,list) ).every(( value, index, all ) => index === 0 || all[index - 1] > value);
const sameSet = ( a, b ) => JSON.stringify([ ...a ].sort()) === JSON.stringify([ ...b ].sort());
const legend = t => t.page.$$eval(`${ROOT} .ui-chart-legend-item`,elements => elements.map(element => element.textContent));
const details = t => t.page.$eval(`${ROOT} .ui-pie-chart-details`,element => ( { hidden:element.hidden, title:element.querySelector('.ui-pie-chart-details-title')?.textContent, rows:[ ...element.querySelectorAll('.ui-pie-chart-detail') ].map(row => row.textContent) } ));

export const cases =
{
    'T-01':async t =>
    {
        await t.render(BASE,OPTIONS);
        let found = await slices(t);
        let shown = await fills(t);
        t.assert(sameSet(shown,await colours(t,[ '--c-chart-mono-1', '--c-chart-mono-2', '--c-chart-mono-3' ])),'three slices, shades of one colour');
        t.assert(await darkening(t,shown),'the lightest on the largest, the darkest on the smallest');
        t.assert(found[0].d.startsWith('M100,4A'),'the largest starts at the top');
        t.equal(await legend(t),[ 'Online 60%', 'Stores 30%', 'Phone 10%' ],'from the largest');
        t.assert(parseFloat(found[0].gap) > 0,'set apart by a gap');
        await t.call('destroy');
        await t.render({ ...BASE, items:SEVEN },OPTIONS);
        found = await slices(t);
        t.equal(await fills(t),await colours(t,[ '--c-chart-1', '--c-chart-2', '--c-chart-3', '--c-chart-4', '--c-chart-5', '--c-chart-6' ]),'six slices in the six colours in order by size, "Other" the sixth (no grey)');
        t.equal(( await legend(t) ).at(-1),'Other 3.7%','Other holds the two smallest');
    },
    'T-02':async t =>
    {
        await t.render(BASE,OPTIONS);
        t.equal(await t.page.$eval(`${ROOT} .ui-pie-chart-centre`,element => element.textContent),'$1,000Total','the total in the centre');
        await t.call('destroy');
        await t.render({ ...BASE, showTotal:false },OPTIONS);
        t.equal(await t.page.$eval(`${ROOT} .ui-pie-chart-centre`,element => element.textContent),'','no centre');
        await t.call('destroy');
        await t.render({ ...BASE, view:'PIE' },OPTIONS);
        t.equal([ ( await slices(t) )[0].d.startsWith('M100,100'), await t.page.$eval(`${ROOT} .ui-pie-chart-centre`,element => element.textContent) ],[ true, '' ],'full slices from the centre');
    },
    'T-03':async t =>
    {
        await t.render(BASE,OPTIONS);
        await t.page.click(`${ROOT} .ui-chart-legend-item[data-index="2"]`);
        t.equal([ ( await slices(t) ).length, await legend(t) ],[ 2, [ 'Online 66.7%', 'Stores 33.3%', 'Phone' ] ],'Phone removed, new shares');
        const calls = await t.calls('onSliceToggle');
        t.equal([ calls[0].args[0], calls[0].args[1] ],[ { index:2, name:'Phone', visible:false, visibleIndexes:[ 0, 1 ] }, `instance(${ID})` ],'reported');
    },
    'T-04':async t =>
    {
        await t.render(BASE,OPTIONS);
        await t.page.focus(`${ROOT} .ui-pie-chart-plot`);
        t.equal(await details(t),{ hidden:false, title:'Online', rows:[ 'Value$60060%' ] },'Online');
        t.equal(( await slices(t) ).map(slice => slice.opacity < 1),[ false, true, true ],'the others faded');
        await t.page.keyboard.press('ArrowRight');
        t.equal(await t.page.$eval(`${ROOT} .ui-pie-chart-announcer`,element => element.textContent),'Stores: $300, 30%','announced');
        await t.call('destroy');
        await t.render({ ...BASE, items:SEVEN },OPTIONS);
        await t.page.focus(`${ROOT} .ui-pie-chart-plot`);
        await t.page.keyboard.press('ArrowLeft');
        t.equal(await details(t),{ hidden:false, title:'Other', rows:[ 'Value$303.7%', 'I5$20', 'I6$10' ] },'Other lists its items');
        await t.page.evaluate(() => document.activeElement.blur());
        const box = await t.page.$eval(`${ROOT} .ui-pie-chart-svg`,element => { const rect = element.getBoundingClientRect(); return { x:rect.left, y:rect.top, size:rect.width }; });
        await t.page.mouse.move(box.x + 2,box.y + 2);
        await t.page.mouse.move(box.x + box.size * 0.75,box.y + box.size * 0.3,{ steps:4 });
        t.equal(( await details(t) ).title,'I1','hover: the slice under the pointer');
    },
    'T-05':async t =>
    {
        await t.page.evaluate(() => { document.querySelector('#host').style.inlineSize = '48rem'; });
        await t.render({ ...BASE, items:SEVEN },OPTIONS);
        await t.page.click(`#${ID}-view`);
        await t.page.waitForSelector(`${ROOT} .ui-pie-chart-table table`);
        t.equal(await t.page.$$eval(`${ROOT} .ui-pie-chart-table tbody tr`,rows => rows.map(row => [ ...row.querySelectorAll('td') ].map(cell => cell.textContent.trim()).filter(Boolean).join(' '))),
            [ 'I1 $400 49.4%', 'I3 $200 24.7%', 'I4 $100 12.3%', 'I0 $50 6.2%', 'I2 $30 3.7%', 'I5 $20 2.5%', 'I6 $10 1.2%' ],'every item from the largest');
    },
    'T-06':async t =>
    {
        await t.render(BASE,OPTIONS);
        await t.call('setItems',ITEMS.slice(0,2));
        t.equal(( await slices(t) ).length,2,'two slices');
        await t.call('setView','PIE');
        t.equal(await t.page.$eval(ROOT,element => element.classList.contains('ui-pie-chart-pie')),true,'a pie');
    },
    'T-07':async t =>
    {
        await t.render(BASE,OPTIONS);
        t.equal(await t.page.$eval(ROOT,element => ( { tag:element.localName, name:document.getElementById(element.getAttribute('aria-labelledby')).textContent, plot:[ element.querySelector('.ui-pie-chart-plot').getAttribute('role'), element.querySelector('.ui-pie-chart-plot').getAttribute('tabindex') ], slices:element.querySelector('svg').getAttribute('aria-hidden'), controls:element.querySelector('.ui-pie-chart-view button').getAttribute('aria-controls') } )),
            { tag:'figure', name:'Channels', plot:[ 'group', '0' ], slices:'true', controls:`${ID}-values` },'a named figure to explore');
    },
    'T-08':async t =>
    {
        await t.render({ ...BASE, title:'' },OPTIONS);
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','TITLE_REQUIRED') ).length ],[ null, 1 ],'[TITLE_REQUIRED]');
        await t.render({ ...BASE, items:ITEMS.slice(0,1) },OPTIONS);
        await t.render({ ...BASE, items:[ { name:'A', value:-1 }, { name:'B', value:5 } ] },OPTIONS);
        t.equal(( await messages(t,'error','INVALID_ITEMS') ).length,2,'[INVALID_ITEMS]');
        await t.page.evaluate(id => { const taken = document.createElement('div'); taken.id = `${id}-legend`; document.body.appendChild(taken); },ID);
        await t.render(BASE,OPTIONS);
        t.equal([ ( await messages(t,'error','PART_FAILED') ).length, ( await slices(t) ).length ],[ 1, 3 ],'[PART_FAILED]: the chart without a legend');
    },
    'T-09':async t =>
    {
        await t.page.evaluate(value => { document.querySelector('#host').style.inlineSize = value; },'60rem');
        await t.render({ ...BASE, legend:{ position:'RIGHT_MIDDLE', selectionStyle:'CHIP' } },OPTIONS);
        await t.page.waitForTimeout(100);
        const place = () => t.page.evaluate(id =>
        {
            const root = document.getElementById(id), drawing = root.querySelector('.ui-pie-chart-plot').getBoundingClientRect(), legend = document.getElementById(`${id}-legend`);
            const box = legend.getBoundingClientRect();
            return { beside:box.left >= drawing.right - 1, under:box.top >= drawing.bottom - 1, classes:[ 'ui-chart-legend-vertical', 'ui-chart-legend-style-chip' ].every(name => legend.classList.contains(name)), side:root.classList.contains('ui-pie-chart-legend-side') };
        },ID);
        let found = await place();
        t.equal([ found.side, found.classes, found.beside ],[ true, true, true ],'beside the drawing, vertical, chips');
        await t.page.evaluate(value => { document.querySelector('#host').style.inlineSize = value; },'22rem');
        await t.page.waitForTimeout(150);
        found = await place();
        t.equal([ found.beside, found.under ],[ false, true ],'narrow: under the drawing');
    },
    'T-10':async t =>
    {
        await t.page.evaluate(() => { document.querySelector('#host').style.inlineSize = '40rem'; });
        await t.render({ ...BASE, tableView:false },OPTIONS);
        t.equal([ await t.page.$(`#${ID}-view`), await t.page.$(`${ROOT} .ui-pie-chart-table table`) ],[ null, null ],'by default: no button, no table');
        await t.call('showTable',true);
        t.equal(( await t.messages() ).filter(message => message.level === 'warning' && message.text.includes('[INVALID_OPTION]')).length,1,'showTable() warns [INVALID_OPTION]');
        await t.call('destroy');
        await t.render(BASE,OPTIONS);
        await t.page.waitForTimeout(150);
        const height = await t.page.$eval(ROOT,element => Math.round(element.getBoundingClientRect().height));
        await t.page.click(`#${ID}-view`);
        await t.page.waitForSelector(`${ROOT} .ui-pie-chart-table table`);
        const found = await t.page.$eval(ROOT,( element, selectors ) => ( { height:Math.round(element.getBoundingClientRect().height), drawing:( style => ( style.display === 'none' || style.visibility === 'hidden' ? 'none' : 'shown' ) )(getComputedStyle(element.querySelector(selectors.drawing))), legend:element.querySelector(selectors.legend) ? getComputedStyle(element.querySelector(selectors.legend)).display : 'none', scroll:getComputedStyle(element.querySelector('.ui-pie-chart-table .ui-table-scroll-area')).overflowY, button:document.getElementById(`${element.id}-view`).textContent.trim(), sticky:element.querySelector('.ui-table').classList.contains('ui-table-sticky'), sort:element.querySelectorAll('.ui-pie-chart-table thead button').length } ),{ drawing:'.ui-pie-chart-plot'.replace('${ID}',ID), legend:'.ui-pie-chart-legend' });
        t.equal(found,{ height, drawing:'none', legend:'none', scroll:'auto', button:'Show chart', sticky:false, sort:0 },'the table in the same space, the chart hidden, a basic table');
        t.assert(await t.page.$$eval(`${ROOT} .ui-pie-chart-table tbody tr`,rows => rows.length) > 0,'the values in rows');
        await t.page.click(`#${ID}-view`);
        t.equal(await t.page.$eval(ROOT,( element, drawing ) => [ ( style => style.display !== 'none' && style.visibility !== 'hidden' )(getComputedStyle(element.querySelector(drawing))), element.style.blockSize, document.getElementById(`${element.id}-view`).textContent.trim() ],'.ui-pie-chart-plot'.replace('${ID}',ID)),[ true, '', 'Show table' ],'back to the chart');
    },
    'T-11':async t =>
    {
        await t.page.evaluate(() => { document.querySelector('#host').style.inlineSize = '60rem'; });
        await t.render({ id:ID, title:'Channels', prefix:'$', items:ITEMS },OPTIONS);
        await t.page.waitForTimeout(150);
        const block = await t.page.evaluate(id =>
        {
            const root = document.getElementById(id), plot = root.querySelector('.ui-pie-chart-plot').getBoundingClientRect(), legend = document.getElementById(`${id}-legend`).getBoundingClientRect(), box = root.getBoundingClientRect();
            return { side:root.classList.contains('ui-pie-chart-legend-side'), start:Math.round(plot.left - box.left), beside:legend.left >= plot.right, room:box.right - legend.right };
        },ID);
        t.equal([ block.side, block.start <= 1, block.beside, block.room > 100 ],[ true, true, true, true ],'by default: the drawing at the start, the legend beside it, the free space at the end');
        await t.page.focus(`${ROOT} .ui-pie-chart-plot`);
        const sides = [];
        for ( let step = 0; step < 3; step += 1 )
        {
            sides.push(await t.page.evaluate(id =>
            {
                const root = document.getElementById(id), plot = root.querySelector('.ui-pie-chart-plot').getBoundingClientRect(), slice = root.querySelector('.ui-pie-chart-slice-active').getBoundingClientRect(), details = root.querySelector('.ui-pie-chart-details').getBoundingClientRect();
                const centre = plot.left + plot.width / 2, sliceSide = Math.sign(slice.left + slice.width / 2 - centre), boxSide = Math.sign(details.left + details.width / 2 - centre);
                const room = plot.left - root.getBoundingClientRect().left >= details.width + 12;
                return { same:sliceSide === 0 || sliceSide === boxSide || ( sliceSide < 0 && !room ), top:Math.round(details.top) };
            },ID));
            await t.page.keyboard.press('ArrowRight');
        }
        t.equal(sides.map(side => side.same),[ true, true, true ],'the box on the side each slice faces (to the right when there is no room on the left)');
        t.assert(new Set(sides.map(side => side.top)).size > 1,'the box moves with the slice');
    },
    'T-12':async t =>
    {
        await t.page.evaluate(() => { document.querySelector('#host').style.inlineSize = '60rem'; });
        const where = () => t.page.evaluate(id =>
        {
            const root = document.getElementById(id), plot = root.querySelector('.ui-pie-chart-plot').getBoundingClientRect(), box = document.getElementById(`${id}-legend`).getBoundingClientRect(), view = document.getElementById(`${id}-view`).getBoundingClientRect(), frame = root.getBoundingClientRect();
            const side = box.bottom <= plot.top + 1 ? 'top' : box.top >= plot.bottom - 1 ? 'bottom' : box.left >= plot.right - 1 ? 'right' : box.right <= plot.left + 1 ? 'left' : 'over';
            const near = ( a, b ) => Math.abs(a - b) <= 2;
            const column = { top:box.top, bottom:Math.max(box.bottom,view.bottom) };
            const align = side === 'left' || side === 'right' ? ( near(column.top,plot.top) ? 'top' : near(column.bottom,plot.bottom) ? 'bottom' : near(( column.top + column.bottom ) / 2,( plot.top + plot.bottom ) / 2) ? 'middle' : '?' )
                : ( near(box.left,frame.left) ? 'left' : near(box.right,frame.right) ? 'right' : near(box.left + box.width / 2,frame.left + frame.width / 2) ? 'middle' : '?' );
            return { side, align, orientation:document.getElementById(`${id}-legend`).classList.contains('ui-chart-legend-vertical') ? 'VERTICAL' : 'HORIZONTAL', viewUnderPlot:view.top >= plot.bottom - 1 };
        },ID);
        const POSITIONS = [ 'LEFT_TOP', 'LEFT_MIDDLE', 'LEFT_BOTTOM', 'RIGHT_TOP', 'RIGHT_MIDDLE', 'RIGHT_BOTTOM', 'TOP_LEFT', 'TOP_MIDDLE', 'TOP_RIGHT', 'BOTTOM_LEFT', 'BOTTOM_MIDDLE', 'BOTTOM_RIGHT' ];
        const found = [];
        for ( const position of POSITIONS )
        {
            // two items: the legend is narrower than the pie, so its alignment within the block shows
            await t.render({ ...BASE, items:BASE.items.slice(0,2), legend:{ position } },OPTIONS);
            await t.page.waitForTimeout(120);
            const at = await where();
            found.push(`${position}: ${at.side} ${at.align} ${at.orientation}${at.side === 'top' || at.side === 'bottom' ? ( at.viewUnderPlot ? ' view under' : ' view not under' ) : ''}`);
            await t.call('destroy');
        }
        t.equal(found,POSITIONS.map(position => { const [ side, align ] = position.toLowerCase().split('_'); return `${position}: ${side} ${align} ${side === 'left' || side === 'right' ? 'VERTICAL' : 'HORIZONTAL'}${side === 'top' || side === 'bottom' ? ' view under' : ''}`; }),'each position: the side, the alignment and the orientation; "Show table" under the chart when the legend is above or under it');
        await t.page.evaluate(() => { document.querySelector('#host').style.inlineSize = '22rem'; });
        await t.render({ ...BASE, legend:{ position:'RIGHT_MIDDLE' } },OPTIONS);
        await t.page.waitForTimeout(150);
        const narrow = await where();
        t.equal([ narrow.side, narrow.align ],[ 'bottom', 'middle' ],'narrow: a side legend goes under the chart, keeping its alignment (middle)');
        await t.call('destroy');
        await t.render({ ...BASE, legend:{ position:'UP' } },OPTIONS);
        t.equal(( await messages(t,'warning','INVALID_OPTION') ).some(message => message.text.includes('legend.position')),true,'an unknown position: INVALID_OPTION, RIGHT_TOP');
    },
    'T-13':async t =>
    {
        // A narrow space: the table keeps its grid (it scrolls sideways) instead of cards; no row numbers.
        await t.page.evaluate(() => { document.querySelector('#host').style.inlineSize = '24rem'; });
        await t.render({ ...BASE, tableView:true },OPTIONS);
        await t.page.click(`#${ID}-view`);
        await t.page.waitForSelector(`${ROOT} .ui-table`);
        t.equal(await t.page.$eval(`${ROOT} .ui-table`,root => ( { cards:root.classList.contains('ui-table-cards'), counter:root.querySelectorAll('.ui-table-counter').length, area:root.querySelector('.ui-table-scroll-area')?.getAttribute('role') ?? null, lead:root.querySelector('thead th.ui-table-lead') !== null, columns:root.querySelectorAll('thead th[data-field]').length > 1 } )),{ cards:false, counter:0, area:'region', lead:true, columns:true },'a grid in a sideways scrolling region, the first column fixed, no "#"');
    },
    'T-14':async t =>
    {
        await t.page.evaluate(() => { document.querySelector('#host').style.inlineSize = '60rem'; });
        const plot = () => t.page.evaluate(id => { const host = document.querySelector('#host').getBoundingClientRect(), box = document.querySelector(`#${id} .ui-pie-chart-plot`).getBoundingClientRect(); return { size:Math.round(box.height), start:Math.round(box.left - host.left) }; },ID);
        await t.render({ ...BASE, height:'size-md-3', legend:{ position:'BOTTOM_MIDDLE' } },OPTIONS);
        t.equal(await plot(),{ size:320, start:0 },'size-md-3: a 320px pie, at the start');
        await t.call('destroy');
        await t.render(BASE,OPTIONS);
        t.equal(( await plot() ).size,240,'default: --chart-pie-size (240px)');
        await t.call('destroy');
        await t.page.evaluate(() => { document.querySelector('#host').style.inlineSize = '12rem'; });
        await t.render({ ...BASE, height:'size-lg-1', legend:{ position:'BOTTOM_LEFT' } },OPTIONS);
        t.equal(( await plot() ).size,192,'a narrower space makes it smaller');
        await t.call('destroy');
        await t.render({ ...BASE, height:'tall' },OPTIONS);
        t.equal(( await messages(t,'warning','INVALID_OPTION') ).some(message => message.text.includes('height')),true,'an unknown height: INVALID_OPTION, default');
    },
    'T-15':async t =>
    {
        const TOKENS = [ '--c-support-1-dark-20', '--c-support-3-dark-20', '--c-support-2', '--c-support-3-light-20' ];
        await t.render({ ...BASE, items:SEVEN, colors:[ TOKENS[0], `var(${TOKENS[1]})`, TOKENS[2], TOKENS[3] ] },OPTIONS);
        const shown = await fills(t);
        t.assert(sameSet(shown,await colours(t,TOKENS)),'four colours: three slices and "Other", no grey');
        t.equal(shown,await colours(t,[ TOKENS[0], TOKENS[1], TOKENS[3], TOKENS[2] ]),'a mix in its order by size: 400, 200, Other 110 (third colour), 100 (fourth)');
        t.equal(await t.page.$$eval(`${ROOT} .ui-chart-legend-mark`,marks => marks.map(mark => getComputedStyle(mark).color)),shown,'the legend in the same colours');
        await t.call('destroy');
        await t.render({ ...BASE, colors:[ TOKENS[0], TOKENS[1] ] },OPTIONS);
        t.equal(( await legend(t) ).map(name => name.replace(/ \d.*$/,'')),[ 'Online', 'Other' ],'two colours: the largest and "Other"');
        await t.call('destroy');
        await t.render({ ...BASE, colors:'blue' },OPTIONS);
        t.equal([ ( await messages(t,'warning','INVALID_OPTION') ).some(message => message.text.includes('colors')), sameSet(await fills(t),await colours(t,[ '--c-chart-mono-1', '--c-chart-mono-2', '--c-chart-mono-3' ])) ],[ true, true ],'invalid colours: INVALID_OPTION, the default colours');
    },
    'T-16':async t =>
    {
        await t.render(BASE,OPTIONS);
        const active = () => t.page.$$eval(`${ROOT} .ui-pie-chart-slice-active`,elements => elements.map(element => element.dataset.index));
        await t.page.hover(`#${ID}-legend [data-index="1"]`);
        t.equal([ await active(), ( await details(t) ).title ],[ [ '1' ], 'Stores' ],'hovering a name: its slice highlighted with its details');
        await t.page.mouse.move(1,1);
        t.equal(( await details(t) ).hidden,true,'away: hidden');
        await t.page.focus(`#${ID}-legend [data-index="2"]`);
        t.equal(( await details(t) ).title,'Phone','a name with the keyboard focus: the same');
        await t.page.click(`#${ID}-legend [data-index="2"]`);
        await t.page.hover(`#${ID}-legend [data-index="2"]`);
        t.equal(( await details(t) ).hidden,true,'a hidden slice shows nothing');
    },
    'T-17':async t =>
    {
        const TOKENS = [ '--c-chart-support2-1', '--c-chart-support2-2', '--c-chart-support2-3', '--c-chart-support2-4' ];   // darkest first in the light theme
        const FOUR = [ { name:'A', value:100 }, { name:'B', value:400 }, { name:'C', value:200 }, { name:'D', value:50 } ];
        await t.render({ ...BASE, items:FOUR, colors:TOKENS },OPTIONS);
        let shown = await fills(t);
        t.assert(await darkening(t,shown),'light theme: B (largest) lightest … D (smallest) darkest');
        t.equal(shown[0],await colourOf(t,TOKENS[3]),'the largest has the lightest step');
        await t.page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
        await t.page.waitForTimeout(100);
        shown = await fills(t);
        t.assert(await darkening(t,shown),'dark theme: ranked again by the dark colours');
        t.equal(shown[0],await colourOf(t,TOKENS[0]),'the largest now has step 1, the lightest in the dark theme');
        t.equal(await t.page.$$eval(`${ROOT} .ui-chart-legend-mark`,marks => marks.map(mark => getComputedStyle(mark).color)),shown,'the legend follows');
        await t.page.evaluate(() => { delete document.documentElement.dataset.theme; });
        await t.call('destroy');
        const MIX = [ '--c-chart-primary-1', '--c-chart-support2-4', '--c-chart-primary-3', '--c-chart-support2-1', '--c-chart-primary-4', '--c-chart-support2-2' ];   // chartPalette(6,{ from:[ 'PRIMARY', 'SUPPORT_2' ] })
        await t.render({ ...BASE, items:SEVEN, colors:MIX },OPTIONS);
        t.equal(await fills(t),await colours(t,MIX),'a mix: its order from the largest slice (400, 200, 100, 50, 30, Other 30)');
    }
};
