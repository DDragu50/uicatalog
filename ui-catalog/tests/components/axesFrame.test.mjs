// axesFrame.test.mjs
//
// The "auto" cases of axesFrameTESTS.md (in the component's folder), by ID. Each case receives t (see
// tools/component-tests.mjs).

const ID = 'sales-chart';
const ROOT = `#${ID}`;
const MONTHS = [ 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec' ];
const LONG = MONTHS.map(month => `${month} 2026 (sales)`);
const BASE = { id:ID, title:'Sales', categories:MONTHS, minValue:0, maxValue:86000, startAt:'LAST', step:'QUARTER' };   // month names as texts, read like periods
const OPTIONS = { args:[ { $callback:'onRangeChange' } ], stylesheets:[ 'button', 'tooltip' ] };
const YEARS = Array.from({ length:24 },( _, index ) => `${2025 + Math.floor(index / 12)}-${String(index % 12 + 1).padStart(2,'0')}`);
const messages = async ( t, level, label ) => ( await t.messages() ).filter(message => message.level === level && message.text.includes(`[${label}]`));
const space = ( t, width ) => t.page.evaluate(value => { document.querySelector('#host').style.inlineSize = value; },width);
// Waits two frames, so a resize has been redrawn.
const settle = t => t.page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const layout = t => t.page.evaluate(() => { const found = window.harness.instance.getLayout(); return found && { width:found.width, count:found.count, total:found.total, first:found.first, labelAngle:found.labelAngle, domain:found.domain, ticks:found.ticks.map(tick => tick.value), tickTexts:found.ticks.map(tick => tick.text), offset:found.offset, last:found.last, target:found.target && { y:Math.round(found.target.y), expected:Math.round(found.y(found.target.value)), text:found.target.text } }; });
const range = t => t.page.$eval(`${ROOT} .ui-axes-frame-range`,element => element.textContent);
const disabled = t => t.page.$$eval(`${ROOT} .ui-axes-frame-button button`,elements => elements.map(element => element.disabled));
const count = ( t, selector ) => t.page.$$eval(`${ROOT} ${selector}`,elements => elements.length);

export const cases =
{
    'T-01':async t =>
    {
        await space(t,'40rem');
        await t.render({ ...BASE, description:'Last 12 months' },OPTIONS);
        t.equal(await t.page.$eval(ROOT,element => [ element.querySelector('h3').textContent, element.querySelector('.ui-axes-frame-description').textContent, element.querySelectorAll('.ui-axes-frame-legend, .ui-axes-frame-legend-item').length ]),[ 'Sales', 'Last 12 months', 0 ],'title and description, no legend');
    },
    'T-02':async t =>
    {
        await space(t,'20rem');
        await t.render({ ...BASE, xType:'DATE', categories:YEARS },OPTIONS);
        const start = await layout(t);
        t.assert(start.count < 24 && start.offset === 0,`the latest months that fit (${start.count})`);
        const order = await t.page.$eval(`${ROOT} .ui-axes-frame-navigation`,element => [ ...element.children ].map(child => child.className.replace('ui-axes-frame-','') + ( child.dataset.button ? `:${child.dataset.button}` : '' )));
        t.equal(order,[ 'range', 'button:earlier', 'button:later', 'button:reset' ],'the range bar above the drawing: the periods, the arrows, the reset button');
        const icons = await t.page.$$eval(`${ROOT} .ui-axes-frame-button button`,elements => elements.map(element => [ element.getAttribute('aria-label'), element.querySelector('i, svg, span[class*="fa-"]')?.className ?? '' ]));
        t.assert(icons[0][1].includes('fa-chevron-left') && icons[1][1].includes('fa-chevron-right') && icons[2][1].includes('fa-rotate-left'),'the Pagination arrows and "rotate-left"');
        t.equal(icons.map(icon => icon[0]),[ 'Earlier periods', 'Later periods', 'Reset view' ],'named');
        const step = Math.max(1,Math.round(start.count / 4));
        await t.page.click(`${ROOT} [data-button="earlier"] button`);
        let moved = await layout(t);
        t.equal([ moved.offset, moved.count ],[ step, start.count ],'earlier by a quarter of the range');
        t.equal(await range(t),`${( await t.page.evaluate(() => window.harness.instance.getLayout().categories[0].label) )} – ${( await t.page.evaluate(() => window.harness.instance.getLayout().categories.at(-1).label) )}`,'the range text follows');
        const calls = await t.calls('onRangeChange');
        t.equal(calls.map(call => [ call.args[0].first, call.args[0].last, call.args[0].atLatest, call.args[0].lastCategory ]),[ [ moved.first, moved.last, false, YEARS[moved.last] ] ],'reported to the app');
        t.equal(calls[0].args[1],`instance(${ID})`,'with the instance');
        await t.page.click(`${ROOT} [data-button="earlier"] button`);
        await t.page.click(`${ROOT} [data-button="later"] button`);
        t.equal(( await layout(t) ).offset,step,'later by a quarter');
        await t.page.click(`${ROOT} [data-button="reset"] button`);
        t.equal([ ( await layout(t) ).offset, ( await t.calls('onRangeChange') ).length ],[ 0, 4 ],'the reset button goes back to the latest');
        for ( let index = 0; index < 20; index += 1 ) { if ( ( await disabled(t) )[0] ) { break; } await t.page.click(`${ROOT} [data-button="earlier"] button`); }
        moved = await layout(t);
        t.equal([ moved.first, ( await disabled(t) )[0] ],[ 0, true ],'stops at the oldest month');
    },
    'T-03':async t =>
    {
        await space(t,'40rem');
        await t.render(BASE,OPTIONS);
        let found = await layout(t);
        t.equal([ found.count, found.total, await range(t) ],[ 12, 12, 'Jan – Dec' ],'all months fit');
        await space(t,'12rem');
        await settle(t);
        found = await layout(t);
        t.assert(found.count < 12 && found.first === 12 - found.count,`the latest months that fit (${found.count})`);
        t.equal(await range(t),`${MONTHS[found.first]} – Dec`,'the range shown');
        t.equal(await t.page.evaluate(() => { const host = document.querySelector('#host'); return host.scrollWidth <= host.clientWidth; }),true,'no scrolling');
        t.equal(await count(t,'.ui-axes-frame-x-label'),found.count,'one label per month shown');
    },
    'T-04':async t =>
    {
        await space(t,'40rem');
        await t.render(BASE);
        t.equal([ ( await layout(t) ).labelAngle, await t.page.$eval(`${ROOT} .ui-axes-frame-x-label`,element => element.getAttribute('transform')) ],[ 'HORIZONTAL', null ],'short labels: horizontal');
        await t.call('destroy');
        await space(t,'24rem');
        await t.render({ ...BASE, categories:LONG });
        t.equal([ ( await layout(t) ).labelAngle, ( await t.page.$eval(`${ROOT} .ui-axes-frame-x-label`,element => element.getAttribute('transform')) ).startsWith('rotate(-45') ],[ 'DIAGONAL', true ],'long labels: 45 degrees');
        await t.call('destroy');
        const longest = 'A very long category name that cannot be shown in full under the axis';
        await t.render({ ...BASE, categories:[ 'Jan', longest ] });
        const label = await t.page.$$eval(`${ROOT} .ui-axes-frame-x-label`,elements => elements.map(element => ( { text:[ ...element.childNodes ].filter(node => node.nodeType === 3).map(node => node.textContent).join(''), title:element.querySelector('title')?.textContent ?? null } )));
        t.assert(label[1].text.endsWith('…') && label[1].title === longest,`a very long label is shortened, the full text in its title (${label[1].text})`);
    },
    'T-05':async t =>
    {
        await space(t,'40rem');
        await t.render({ ...BASE, xLabelAngle:'DIAGONAL' });
        t.equal(( await layout(t) ).labelAngle,'DIAGONAL','forced 45 degrees');
        await t.call('destroy');
        await space(t,'24rem');
        await t.render({ ...BASE, categories:LONG, xLabelAngle:'HORIZONTAL' });
        const found = await layout(t);
        t.assert(found.labelAngle === 'HORIZONTAL' && found.count < 12,`forced horizontal: fewer months (${found.count})`);
    },
    'T-06':async t =>
    {
        await space(t,'40rem');
        await t.render({ ...BASE, minValue:12000, maxValue:86000 });
        let found = await layout(t);
        const steps = found.ticks.slice(1).map(( value, index ) => value - found.ticks[index]);
        const step = steps[0], power = 10 ** Math.floor(Math.log10(step));
        t.assert(found.ticks[0] === 0 && found.ticks.at(-1) >= 86000 && steps.every(value => value === step) && [ 1, 2, 5, 10 ].includes(step / power),`round steps from zero (${found.ticks})`);
        await t.call('destroy');
        await t.render({ ...BASE, minValue:52, maxValue:80, includeZero:false });
        found = await layout(t);
        t.assert(found.ticks[0] > 0 && found.ticks[0] <= 52 && found.ticks.at(-1) >= 80,`without zero (${found.ticks})`);
    },
    'T-07':async t =>
    {
        await space(t,'40rem');
        await t.render({ ...BASE, prefix:'$', locale:'de' });
        t.assert(( await layout(t) ).tickTexts.includes('$20.000'),'German numbers with "$"');
        t.equal(await t.page.$$eval(`${ROOT} .ui-axes-frame-y-label`,elements => elements.map(element => element.textContent).includes('$20.000')),true,'on the axis');
    },
    'T-08':async t =>
    {
        await space(t,'40rem');
        await t.render({ ...BASE, target:70000 });
        const found = await layout(t);
        t.equal([ found.target.y, found.target.text ],[ found.target.expected, 'Target 70,000' ],'the target at its value');
        t.equal(await t.page.$eval(`${ROOT} .ui-axes-frame-target-label`,element => element.textContent),'Target 70,000','its label');
        t.assert(( await t.page.$eval(`${ROOT} .ui-axes-frame-target-line`,element => getComputedStyle(element).strokeDasharray) ) !== 'none','dashed');
        await t.call('destroy');
        await t.render({ ...BASE, maxValue:50, target:80 });
        t.assert(( await layout(t) ).domain.max >= 80,'the axis covers the target');
        await t.call('setTarget',null);
        t.equal(await t.page.$(`${ROOT} .ui-axes-frame-target-line`),null,'removed');
    },
    'T-09':async t =>
    {
        await space(t,'40rem');
        await t.render({ ...BASE, showXAxis:false });
        t.equal([ await count(t,'.ui-axes-frame-x-label'), await count(t,'.ui-axes-frame-y-label') > 0, await count(t,'.ui-axes-frame-grid-line') > 0 ],[ 0, true, true ],'no category axis');
        await t.call('destroy');
        await t.render({ ...BASE, showYAxis:false });
        t.equal([ await count(t,'.ui-axes-frame-y-label'), await count(t,'.ui-axes-frame-x-label') ],[ 0, 12 ],'no value axis');
        await t.call('destroy');
        await t.render({ ...BASE, showGrid:false });
        t.equal([ await count(t,'.ui-axes-frame-grid-line'), await count(t,'.ui-axes-frame-y-label') > 0 ],[ 0, true ],'no grid, the axes stay');
    },
    'T-10':async t =>
    {
        await space(t,'40rem');
        await t.render(BASE);
        const before = ( await layout(t) ).width;
        await space(t,'20rem');
        await settle(t);
        const after = await t.page.evaluate(() => [ window.harness.instance.getLayout().width, document.querySelector('#sales-chart svg').getAttribute('viewBox') ]);
        t.assert(after[0] < before && after[1].startsWith(`0 0 ${after[0]} `),`redrawn at the new width (${before} → ${after[0]})`);
    },
    'T-11':async t =>
    {
        await space(t,'20rem');
        await t.render({ ...BASE, xType:'DATE', categories:YEARS },OPTIONS);
        await t.page.evaluate(() =>
        {
            window.seen = [];
            window.harness.instance.observeLayout(found => { window.seen.push(found.count); found.marks.innerHTML = found.categories.map(category => `<rect class="bar" data-index="${category.index}" x="${category.x - 2}" width="4" y="${found.y(50000)}" height="${found.baseline - found.y(50000)}"/>`).join(''); });
        });
        t.equal(await t.page.evaluate(() => window.seen.length),1,'called at once');
        const shown = ( await layout(t) ).count;
        t.equal(await count(t,'.ui-axes-frame-marks .bar'),shown,'the chart drew into the marks layer');
        await t.call('setTarget',60000);
        await t.call('setValueRange',0,120000);
        await t.call('showEarlier');
        await t.call('showLater');
        await t.call('setCategories',YEARS.slice(0,6));
        await space(t,'40rem');
        await settle(t);
        t.equal(await t.page.evaluate(() => window.seen.length),7,'and after every change');
        t.equal([ await count(t,'.ui-axes-frame-marks .bar'), ( await t.calls('onRangeChange') ).length ],[ 6, 0 ],'the marks follow; the methods do not report');
    },
    'T-12':async t =>
    {
        await space(t,'40rem');
        await t.render({ ...BASE, maxValue:100000, prefix:'$', target:70000 },OPTIONS);
        const named = await t.page.$eval(ROOT,element => ( { tag:element.localName, name:document.getElementById(element.getAttribute('aria-labelledby'))?.textContent, drawing:element.querySelector('svg').getAttribute('aria-hidden'), bar:[ element.querySelector('.ui-axes-frame-navigation').getAttribute('role'), element.querySelector('.ui-axes-frame-navigation').getAttribute('aria-label'), element.querySelector('.ui-axes-frame-range').getAttribute('aria-live') ], summary:element.querySelector('.ui-axes-frame-summary').textContent } ));
        t.equal(named,{ tag:'figure', name:'Sales', drawing:'true', bar:[ 'group', 'Periods shown', 'polite' ], summary:'Values from $0 to $100,000. Periods Jan to Dec. Target $70,000.' },'figure, named range bar announced, hidden drawing and summary');
    },
    'T-13':async t =>
    {
        await t.render({ id:ID, categories:MONTHS });
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','TITLE_REQUIRED') ).length ],[ null, 1 ],'[TITLE_REQUIRED]');
        await t.render({ id:ID, title:'Sales', categories:[] });
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','INVALID_CATEGORIES') ).length ],[ null, 1 ],'[INVALID_CATEGORIES]');
        await space(t,'40rem');
        await t.render(BASE);
        await t.call('setCategories',[ { month:'Jan' } ]);
        t.equal([ ( await messages(t,'error','INVALID_CATEGORIES') ).length, ( await layout(t) ).total ],[ 2, 12 ],'refused, the months stay');
    },
    'T-14':async t =>
    {
        await space(t,'40rem');
        await t.render({ ...BASE, minValue:100, maxValue:10 },OPTIONS);
        t.equal([ ( await messages(t,'warning','INVALID_RANGE') ).length, ( await layout(t) ).domain ],[ 1, { min:0, max:1 } ],'[INVALID_RANGE]: 0–1');
    },
    'T-15':async t =>
    {
        await space(t,'60rem');
        await t.render({ ...BASE, xType:'DATE', categories:[ '2025-10', '2025-11', '2025-12', '2026-01-15' ] },OPTIONS);
        t.equal([ await t.page.$$eval(`${ROOT} .ui-axes-frame-x-label`,elements => elements.map(element => element.textContent)), await range(t) ],[ [ "Oct'25", "Nov'25", "Dec'25", "Jan'26" ], "Oct'25 – Jan'26" ],'months with the year');
        t.equal(await t.page.$eval(`${ROOT} .ui-axes-frame-summary`,element => element.textContent.includes('Periods October 2025 to January 2026')),true,'spoken in full');
        await t.call('destroy');
        await t.render({ ...BASE, xType:'DATE', categories:[ '2026-03' ], locale:'de' },OPTIONS);
        t.equal(await range(t),"Mär'26 – Mär'26",'in the language of the page');
        await t.render({ id:'other', title:'Other', xType:'DATE', categories:[ 'March' ] },OPTIONS);
        t.equal(( await messages(t,'error','INVALID_CATEGORIES') ).length,1,'not a month: [INVALID_CATEGORIES]');
    },
    'T-16':async t =>
    {
        await space(t,'40rem');
        await t.render(BASE,OPTIONS);
        t.equal(await disabled(t),[ true, true, true ],'every month fits: nothing to move');
        await t.call('destroy');
        await space(t,'20rem');
        await t.render({ ...BASE, xType:'DATE', categories:YEARS },OPTIONS);
        t.equal(await disabled(t),[ false, true, true ],'at the latest: only earlier');
        await t.call('showEarlier');
        await t.call('showEarlier');
        const before = await layout(t);
        t.equal(await disabled(t),[ false, false, false ],'in the middle: all three');
        await space(t,'24rem');
        await settle(t);
        const after = await layout(t);
        t.assert(after.last === before.last && after.count !== before.count,`the end stays when the width changes (${before.last}: ${before.count} → ${after.count})`);
    },
    'T-17':async t =>
    {
        await space(t,'40rem');
        await t.render({ ...BASE, slotWidth:80 },OPTIONS);
        const wide = await layout(t);
        t.assert(wide.count < 12 && wide.count === Math.floor(( await t.page.evaluate(() => window.harness.instance.getLayout().plot.width) ) / 80),`80px periods: fewer shown (${wide.count})`);
        await t.call('setSlotWidth',0);
        t.equal(( await layout(t) ).count,12,'without it: all twelve');
        t.equal(await t.page.evaluate(() => { const host = document.querySelector('#host'); return host.scrollWidth <= host.clientWidth; }),true,'no scrolling');
    },
    'T-18':async t =>
    {
        await space(t,'40rem');
        await t.render(BASE,OPTIONS);
        t.equal(await t.page.$eval(`${ROOT} .ui-axes-frame-plot`,element => element.getAttribute('tabindex')),null,'without details the drawing is not focusable');
        await t.page.evaluate(() => window.harness.instance.setDetails(index => ( { title:`Month ${index + 1}`, rows:[ { name:'Online', value:`$${index}`, note:'above target', noteMark:'STAR', color:'var(--c-chart-1)', shape:'CIRCLE' } ] } )));
        const box = await t.page.$eval(`${ROOT} .ui-axes-frame-plot`,element => { const rect = element.getBoundingClientRect(); return { x:rect.left, y:rect.top, width:rect.width }; });
        const found = await t.page.evaluate(() => { const current = window.harness.instance.getLayout(); return { left:current.plot.left, band:current.band }; });
        await t.page.mouse.move(box.x + found.left + found.band * 2.5,box.y + 40);
        const shown = () => t.page.$eval(`${ROOT} .ui-axes-frame-details`,element => [ element.hidden, element.querySelector('.ui-axes-frame-details-title')?.textContent, element.querySelector('.ui-axes-frame-detail')?.textContent ]);
        t.equal(await shown(),[ false, 'Month 3', 'Online$2above target' ],'hover: the box of the third month');
        t.equal(await count(t,'.ui-axes-frame-focus-band'),1,'its column highlighted');
        t.equal(await t.page.$eval(`${ROOT} .ui-axes-frame-detail-note`,note => [ note.firstElementChild?.getAttribute('class'), getComputedStyle(note.firstElementChild).color === getComputedStyle(note.closest('li').querySelector('.ui-axes-frame-detail-mark')).color ]),[ 'ui-axes-frame-detail-note-mark', true ],'noteMark STAR: a star in the row colour before the note');
        await t.page.mouse.move(0,0);
        t.equal(( await shown() )[0],true,'hidden when the pointer leaves');
        await t.page.focus(`${ROOT} .ui-axes-frame-plot`);
        t.equal(( await shown() )[1],'Month 12','focus: the latest month');
        await t.page.keyboard.press('ArrowLeft');
        await t.page.keyboard.press('ArrowLeft');
        t.equal(( await shown() )[1],'Month 10','two months back');
        t.equal(await t.page.$eval(`${ROOT} .ui-axes-frame-announcer`,element => element.textContent),'Month 10, Online $9 above target','announced');
        await t.page.keyboard.press('Home');
        t.equal(( await shown() )[1],'Month 1','Home: the first month shown');
        await t.page.keyboard.press('Escape');
        t.equal(( await shown() )[0],true,'Escape hides it');
        t.equal(await t.page.$eval(`${ROOT} .ui-axes-frame-plot`,element => [ element.getAttribute('role'), element.getAttribute('aria-label') ]),[ 'group', 'Sales: values by period. Use the left and right arrow keys.' ],'a named group');
    },
    'T-19':async t =>
    {
        await space(t,'30rem');
        const names = Array.from({ length:65 },( _, index ) => `Company ${index + 1}`);
        await t.render({ ...BASE, categories:names, startAt:'', step:'' },OPTIONS);   // texts: the defaults (FIRST, PAGE)
        await settle(t);
        let found = await layout(t);
        t.equal([ found.first, await range(t), await disabled(t) ],[ 0, `1–${found.count} of 65`, [ true, false, true ] ],'the first names, previous and first disabled');
        const size = found.count;
        await t.page.click(`#${ID}-later`);
        found = await layout(t);
        t.equal([ found.first, await range(t) ],[ size, `${size + 1}–${size * 2} of 65` ],'next: a whole page');
        const calls = await t.calls('onRangeChange');
        t.equal([ calls.length, calls[0].args[0].atFirst, calls[0].args[0].first ],[ 1, false, size ],'reported');
        for ( let page = 0; page < 65 && !( await disabled(t) )[1]; page += 1 ) { await t.page.click(`#${ID}-later`); }
        found = await layout(t);
        t.equal([ found.last, found.count ],[ 64, size ],'the last page ends at the last name, still a full page');
        t.equal(await t.page.$eval(`#${ID}-reset`,button => [ button.getAttribute('aria-label'), button.querySelector('i')?.className ?? '' ]),[ 'Reset view', 'fa-solid fa-rotate-left' ],'the same reset button as for periods');
        await t.page.click(`#${ID}-reset`);
        t.equal([ ( await layout(t) ).first, ( await range(t) ).startsWith('1–') ],[ 0, true ],'reset: back to the first page');
        await t.page.click(`#${ID}-later`);
        await space(t,'40rem');
        await settle(t);
        t.equal(( await layout(t) ).first,size,'the first name shown stays when the width changes');
        t.equal(await t.page.$eval(`${ROOT} .ui-axes-frame-navigation`,element => element.getAttribute('aria-label')),'Items shown','the group name');
    },
    'T-20':async t =>
    {
        await space(t,'40rem');
        await t.render({ ...BASE, xTitle:'Companies', yTitle:'Score' },OPTIONS);
        t.equal(await t.page.$eval(ROOT,element =>
        {
            const plot = element.querySelector('.ui-axes-frame-plot').getBoundingClientRect(), y = element.querySelector('.ui-axes-frame-y-title'), x = element.querySelector('.ui-axes-frame-x-title');
            return [ y.textContent, y.getBoundingClientRect().bottom <= plot.top, x.textContent, x.getBoundingClientRect().top >= plot.bottom ];
        }),[ 'Score', true, 'Companies', true ],'the value axis title above, the category axis title under');
    },
    'T-21':async t =>
    {
        await space(t,'30rem');
        await t.render({ ...BASE, categories:YEARS },OPTIONS);
        await settle(t);
        const before = await layout(t);
        await t.call('setPlotHidden',true);
        t.equal(await t.page.$eval(ROOT,element => [ getComputedStyle(element.querySelector('.ui-axes-frame-plot')).visibility, getComputedStyle(element.querySelector('.ui-axes-frame-title')).display !== 'none', getComputedStyle(element.querySelector('.ui-axes-frame-navigation')).display !== 'none' ]),[ 'hidden', true, true ],'the drawing hidden, the title and the range bar shown');
        await t.page.click(`#${ID}-earlier`);
        const moved = await layout(t);
        t.equal([ moved.count, moved.last < before.last ],[ before.count, true ],'earlier moves by the same count');
        await t.call('setPlotHidden',false);
        await settle(t);
        t.equal([ await t.page.$eval(`${ROOT} .ui-axes-frame-plot`,element => getComputedStyle(element).visibility === 'visible'), ( await layout(t) ).last ],[ true, moved.last ],'the drawing back with the new range');
    },
    'T-22':async t =>
    {
        await space(t,'40rem');
        await t.render({ ...BASE, minValue:0, maxValue:100 },OPTIONS);
        await settle(t);
        await t.page.evaluate(() => window.harness.instance.setDetails(index => ( { title:`Month ${index + 1}`, rows:[ { name:'Online', value:String(index) } ], anchor:index === 0 ? 90 : 10 } )));
        await t.page.focus(`${ROOT} .ui-axes-frame-plot`);
        await t.page.keyboard.press('Home');
        const high = await t.page.$eval(`${ROOT} .ui-axes-frame-details`,element => element.getBoundingClientRect().top);
        await t.page.keyboard.press('ArrowRight');
        const low = await t.page.$eval(`${ROOT} .ui-axes-frame-details`,element => element.getBoundingClientRect().top);
        t.assert(low > high + 20,'the box at the height of the anchor value: lower for 10 than for 90');
        await t.page.evaluate(() => window.harness.instance.setDetails(index => ( { title:`Month ${index + 1}`, rows:[ { name:'Online', value:String(index) } ] } )));
        await t.page.keyboard.press('ArrowRight');
        const plotTop = await t.page.$eval(ROOT,element => element.querySelector('.ui-axes-frame-details').getBoundingClientRect().top - element.querySelector('.ui-axes-frame-plot').getBoundingClientRect().top);
        t.assert(plotTop < 40,'without an anchor: at the top of the drawing');
    },
    'T-23':async t =>
    {
        await space(t,'40rem');
        await t.render(BASE,OPTIONS);
        await settle(t);
        await t.page.evaluate(() => window.harness.instance.setDetails(() => ( { title:'Month', rows:[ { name:'Actual', value:'1', color:'var(--c-chart-1)', shape:'CIRCLE', line:'SOLID' }, { name:'Forecast', value:'2', color:'var(--c-chart-1)', shape:'EMPTY_TRIANGLE', line:'DOTTED' }, { name:'Excluded', value:'3', color:'var(--c-chart-2)', shape:'CROSS' } ] } )));
        await t.page.focus(`${ROOT} .ui-axes-frame-plot`);
        const marks = await t.page.$$eval(`${ROOT} .ui-axes-frame-detail-mark`,elements => elements.map(element => { const svg = element.querySelector('svg'), line = svg.querySelector('.ui-axes-frame-detail-line'), point = [ ...svg.children ].find(child => child !== line); return [ [ ...element.classList ].at(-1), point.localName, point.classList.contains('ui-axes-frame-detail-shape-empty'), line ? ( getComputedStyle(line).strokeDasharray === 'none' ? 'solid' : 'dotted' ) : '' ]; }));
        t.equal(marks,[ [ 'ui-axes-frame-detail-mark-circle', 'circle', false, 'solid' ], [ 'ui-axes-frame-detail-mark-empty-triangle', 'polygon', true, 'dotted' ], [ 'ui-axes-frame-detail-mark-cross', 'path', false, '' ] ],'the marks of the rows, as in ChartLegend');
    },
    'T-24':async t =>
    {
        await space(t,'40rem');
        await t.render({ ...BASE, xLabelAngle:'vertical' },OPTIONS);
        await settle(t);
        t.equal(( await layout(t) ).labelAngle,'VERTICAL','the layout says VERTICAL');
        const turned = await t.page.$$eval(`${ROOT} .ui-axes-frame-x-label`,labels => labels.map(label => ( label.getAttribute('transform') ?? '' ).startsWith('rotate(-90') && label.getAttribute('text-anchor') === 'end'));
        t.equal(turned.length > 0 && turned.every(Boolean),true,'every label turned by -90 degrees, ending at its tick');
        await t.call('destroy');
        await space(t,'30rem');
        const names = MONTHS.map(month => `${month} — a very long product name for sales`);
        await t.render({ ...BASE, categories:names, xLabelAngle:'VERTICAL' },OPTIONS);
        await settle(t);
        const found = await t.page.evaluate(root =>
        {
            const labels = [ ...document.querySelectorAll(`${root} .ui-axes-frame-x-label`) ];
            const frame = window.harness.instance.getLayout();
            return { cut:labels.every(label => label.textContent.includes('…')), band:frame.height - frame.plot.top - frame.plot.height, height:frame.height };
        },ROOT);
        t.equal(found.cut,true,'long names shortened with "…"');
        t.assert(found.band <= found.height * 0.4 + 1,`the band under the drawing at most 40% of the height (${Math.round(found.band)} of ${found.height})`);
    },
    'T-25':async t =>
    {
        const labels = () => t.page.evaluate(() => window.harness.instance.getLayout().labels);
        const cases = [
            [ { xUnit:'DAY', categories:[ '2026-03-15', '2026-03-16' ] }, [ "15 Mar'26", "16 Mar'26" ] ],
            [ { xUnit:'WEEK', categories:[ '2026-W11', '2026-03-16' ] }, [ "W11'26", "W12'26" ] ],
            [ { xUnit:'MONTH', categories:[ '2026-03', '2026-04-09' ] }, [ "Mar'26", "Apr'26" ] ],
            [ { xUnit:'quarter', categories:[ '2026-Q1', '2026-05' ] }, [ "Q1'26", "Q2'26" ] ],
            [ { xUnit:'YEAR', categories:[ 2025, '2026' ] }, [ '2025', '2026' ] ]
        ];
        for ( const [ config, expected ] of cases )
        {
            await t.render({ id:ID, title:'Dates', minValue:0, maxValue:10, xType:'date', locale:'en-GB', ...config },OPTIONS);
            t.equal(await labels(),expected,`DATE by ${config.xUnit}`);
            await t.call('destroy');
        }
        await t.render({ id:ID, title:'Sizes', minValue:0, maxValue:10, xType:'NUMBER', xFormat:{ style:'unit', unit:'kilogram' }, locale:'en', categories:[ 1000, 2500 ] },OPTIONS);
        t.equal(await labels(),[ '1,000 kg', '2,500 kg' ],'NUMBER with xFormat');
        await t.call('destroy');
        await t.render({ id:'bad', title:'Bad', xType:'DATE', xUnit:'QUARTER', categories:[ 'Spring' ] },OPTIONS);
        t.equal(( await messages(t,'error','INVALID_CATEGORIES') ).length,1,'a value that is not of the unit: INVALID_CATEGORIES');
        await t.render({ id:'bad-2', title:'Bad', xType:'NUMBER', categories:[ 'One' ] },OPTIONS);
        t.equal(( await messages(t,'error','INVALID_CATEGORIES') ).length,2,'a text for NUMBER: INVALID_CATEGORIES');
    },
    'T-26':async t =>
    {
        await space(t,'20rem');
        const names = Array.from({ length:30 },( _, index ) => `Name ${index + 1}`);
        const view = async () => { const found = await layout(t); return [ found.first, found.last === found.total - 1, await range(t) ]; };
        await t.render({ id:ID, title:'Texts', minValue:0, maxValue:10, categories:names },OPTIONS);
        let seen = await view();
        t.equal([ seen[0], seen[2].endsWith('of 30') ],[ 0, true ],'STRING: from the first, by pages');
        await t.call('destroy');
        await t.render({ id:ID, title:'Texts', minValue:0, maxValue:10, categories:names, startAt:'last', step:'quarter' },OPTIONS);
        seen = await view();
        t.equal([ seen[1], seen[2].includes(' – ') ],[ true, true ],'startAt LAST, step QUARTER: the last ones, "first – last"');
        await t.call('destroy');
        await t.render({ id:ID, title:'Months', minValue:0, maxValue:10, xType:'DATE', categories:YEARS },OPTIONS);
        seen = await view();
        t.equal([ seen[1], seen[2].includes(' – ') ],[ true, true ],'DATE: from the latest, by a quarter');
        await t.call('destroy');
        await t.render({ id:ID, title:'Months', minValue:0, maxValue:10, xType:'DATE', categories:YEARS, startAt:'FIRST', step:'PAGE' },OPTIONS);
        seen = await view();
        t.equal([ seen[0], seen[2].endsWith('of 24') ],[ 0, true ],'DATE with startAt FIRST and step PAGE: from the first, by pages');
        await t.page.click(`#${ID}-later`);
        await t.page.click(`#${ID}-reset`);
        t.equal(( await layout(t) ).first,0,'reset: back to the first');
        await t.render({ id:'bad', title:'Bad', categories:names, startAt:'MIDDLE', step:'HALF' },OPTIONS);
        t.equal(( await messages(t,'warning','INVALID_OPTION') ).map(message => /startAt|step/.test(message.text)),[ true, true ],'unknown startAt and step: INVALID_OPTION');
    },
    'T-27':async t =>
    {
        await space(t,'20rem');
        const names = Array.from({ length:40 },( _, index ) => `Company ${index + 1}`);
        await t.render({ id:ID, title:'All', minValue:0, maxValue:10, categories:names, movable:false },OPTIONS);
        await settle(t);
        const found = await layout(t);
        const written = await count(t,'.ui-axes-frame-x-label');
        t.equal([ found.first, found.count, await count(t,'.ui-axes-frame-button button'), await range(t) ],[ 0, 40, 0, '1–40 of 40' ],'movable false: all 40 drawn, no buttons, the range text stays');
        t.assert(written > 0 && written < 40,`only every n-th label written where they do not fit (${written} of 40)`);
        await t.call('destroy');
        await t.render({ id:ID, title:'Last year', minValue:0, maxValue:10, xType:'DATE', categories:YEARS, movable:false, maxVisible:12 },OPTIONS);
        await settle(t);
        const year = await layout(t);
        t.equal([ year.first, year.last, year.count ],[ 12, 23, 12 ],'with maxVisible 12: the latest 12 months, always');
    },
    'T-28':async t =>
    {
        await space(t,'60rem');
        await t.render({ id:ID, title:'Months', minValue:0, maxValue:10, xType:'DATE', categories:YEARS, maxVisible:6 },OPTIONS);
        await settle(t);
        const found = await layout(t);
        t.equal([ found.count, found.last ],[ 6, 23 ],'maxVisible 6: at most 6, from the start side');
        await t.page.click(`#${ID}-earlier`);
        t.equal(( await layout(t) ).count,6,'still 6 after moving');
        await t.render({ id:'bad', title:'Bad', categories:[ 'A' ], maxVisible:-2 },OPTIONS);
        t.equal(( await messages(t,'warning','INVALID_OPTION') ).some(message => message.text.includes('maxVisible')),true,'an invalid maxVisible: INVALID_OPTION');
    }
};
