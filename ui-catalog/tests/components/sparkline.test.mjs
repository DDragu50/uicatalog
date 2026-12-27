// sparkline.test.mjs
//
// The "auto" cases of sparklineTESTS.md (in the component's folder), by ID. Each case receives t (see
// tools/component-tests.mjs).

const ID = 'visits-trend';
const ROOT = `#${ID}`;
const VISITS = { id:ID, label:'Visits', data:[ 120, 95, 130, 150, 180 ] };
const messages = async ( t, level, label ) => ( await t.messages() ).filter(message => message.level === level && message.text.includes(`[${label}]`));
const colourOf = ( t, token ) => t.page.evaluate(name => { const probe = document.createElement('span'); probe.style.color = `var(${name})`; document.body.appendChild(probe); const colour = getComputedStyle(probe).color; probe.remove(); return colour; },token);
const label = t => t.page.$eval(ROOT,element => element.getAttribute('aria-label'));
// Points of the line in screen coordinates, relative to the element.
const points = t => t.page.$eval(`${ROOT} .ui-sparkline-path`,path =>
{
    const box = path.ownerSVGElement.getBoundingClientRect(), matrix = path.getScreenCTM();
    return path.getAttribute('d').match(/-?\d+(\.\d+)?,-?\d+(\.\d+)?/g).map(pair => { const [ x, y ] = pair.split(',').map(Number); return { x:Math.round(matrix.a * x + matrix.e - box.left), y:Math.round(matrix.d * y + matrix.f - box.top) }; });
});
const bars = t => t.page.$$eval(`${ROOT} .ui-sparkline-bar`,elements => elements.map(element => { const box = element.getBoundingClientRect(); return { top:Math.round(box.top), bottom:Math.round(box.bottom), fill:getComputedStyle(element).fill, earlier:element.classList.contains('ui-sparkline-bar-earlier') }; }));
const width = t => t.page.$eval(ROOT,element => Math.round(element.getBoundingClientRect().width));
const rem = t => t.page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));

export const cases =
{
    'T-01':async t =>
    {
        await t.render(VISITS);
        const line = await points(t);
        t.equal(line.length,5,'one point per value');
        const ys = line.map(point => point.y);
        t.assert(ys[1] === Math.max(...ys) && ys[4] === Math.min(...ys),`lowest at the bottom, highest at the top (${ys})`);
        t.assert(line.every(( point, index ) => !index || point.x > line[index - 1].x),'oldest first, from left to right');
        t.equal(await t.page.$eval(ROOT,element => element.textContent.trim()),'','no text');
        t.equal(await t.page.$(`${ROOT} .ui-sparkline-fill`),null,'no fill for a line');
        await t.call('destroy');
        await t.render({ ...VISITS, type:'AREA' });
        t.assert(await t.page.$(`${ROOT} .ui-sparkline-fill`) && await t.page.$(`${ROOT} .ui-sparkline-path`),'the area adds a fill under the line');
    },
    'T-02':async t =>
    {
        await t.render({ ...VISITS, data:[ 4, -2, 6 ], type:'BAR' });
        const found = await bars(t);
        t.equal(found.length,3,'three bars');
        t.assert(found[0].bottom === found[2].bottom && Math.abs(found[1].top - found[0].bottom) <= 1 && found[1].bottom > found[0].bottom,`the second goes below the zero line (${JSON.stringify(found)})`);
    },
    'T-03':async t =>
    {
        await t.render(VISITS);
        const dot = await t.page.$eval(`${ROOT} .ui-sparkline-last`,element => { const box = element.getBoundingClientRect(); return { x:Math.round(box.left + box.width / 2), y:Math.round(box.top + box.height / 2) }; });
        const end = await t.page.$eval(ROOT,element => { const box = element.getBoundingClientRect(); return { left:Math.round(box.left), top:Math.round(box.top) }; });
        const last = ( await points(t) ).at(-1);
        t.assert(Math.abs(dot.x - end.left - last.x) <= 1 && Math.abs(dot.y - end.top - last.y) <= 1,'a dot at the end of the line');
        await t.call('destroy');
        await t.render({ ...VISITS, type:'BAR' });
        const marked = await bars(t);
        t.equal(marked.map(bar => bar.earlier),[ true, true, true, true, false ],'the earlier bars are lighter');
        t.assert(marked[4].fill !== marked[0].fill,'the last bar in full colour');
        await t.call('destroy');
        await t.render({ ...VISITS, showLast:false });
        t.equal(await t.page.$(`${ROOT} .ui-sparkline-last`),null,'no dot');
        await t.call('destroy');
        await t.render({ ...VISITS, type:'BAR', showLast:false });
        t.equal(( await bars(t) ).every(bar => !bar.earlier && bar.fill === marked[4].fill),true,'all bars in full colour');
    },
    'T-04':async t =>
    {
        const size = await rem(t);
        await t.page.evaluate(() => { document.querySelector('#host').style.inlineSize = '30rem'; });
        await t.render(VISITS);
        const fixed = await width(t);
        t.equal(fixed,await t.page.evaluate(() => { const probe = document.createElement('div'); probe.style.inlineSize = 'var(--sparkline-width)'; document.body.appendChild(probe); const value = Math.round(probe.getBoundingClientRect().width); probe.remove(); return value; }),'the default width');
        await t.call('destroy');
        await t.render({ ...VISITS, fullWidth:true });
        t.equal(await width(t),30 * size,'the width of the container');
        const stroke = await t.page.$eval(`${ROOT} .ui-sparkline-path`,element => getComputedStyle(element).strokeWidth);
        await t.page.evaluate(() => { document.querySelector('#host').style.inlineSize = '20rem'; });
        t.equal(await width(t),20 * size,'follows the container');
        const dot = await t.page.$eval(`${ROOT} .ui-sparkline-last`,element => { const box = element.getBoundingClientRect(); return [ Math.round(box.width), Math.round(box.height) ]; });
        t.equal(dot[0],dot[1],'the dot stays round');
        t.equal(await t.page.$eval(`${ROOT} .ui-sparkline-path`,element => [ getComputedStyle(element).strokeWidth, getComputedStyle(element).vectorEffect ]),[ stroke, 'non-scaling-stroke' ],'the line keeps its thickness');
    },
    'T-05':async t =>
    {
        const results = [];
        for ( const tone of [ 'ACCENT', 'MUTED' ] ) { await t.render({ ...VISITS, tone }); results.push(await t.page.$eval(`${ROOT} .ui-sparkline-path`,element => getComputedStyle(element).stroke)); await t.call('destroy'); }
        t.equal(results,[ await colourOf(t,'--c-chart-mono-1'), await colourOf(t,'--c-muted') ],'chart colour; grey');
    },
    'T-06':async t =>
    {
        await t.render(VISITS);
        const before = await t.page.$eval(`${ROOT} .ui-sparkline-path`,element => element.getAttribute('d'));
        await t.call('setData',[ 10, 20, 15 ]);
        t.equal(( await points(t) ).length,3,'the new series is drawn');
        t.assert(before !== await t.page.$eval(`${ROOT} .ui-sparkline-path`,element => element.getAttribute('d')),'the drawing changed');
        t.equal(await label(t),'Visits: from 10 to 15, lowest 10, highest 20','the sentence changed');
    },
    'T-07':async t =>
    {
        await t.render(VISITS);
        t.equal(await label(t),'Visits: from 120 to 180, lowest 95, highest 180','the sentence');
        t.equal(await t.page.$eval(ROOT,element => [ element.getAttribute('role'), element.querySelector('svg').getAttribute('aria-hidden') ]),[ 'img', 'true' ],'one image, the drawing hidden');
        await t.call('destroy');
        await t.render({ ...VISITS, format:{ style:'currency', currency:'EUR', maximumFractionDigits:0 }, locale:'de' });
        t.equal(( await label(t) ).replace(/\s/g,' '),'Visits: from 120 € to 180 €, lowest 95 €, highest 180 €','euros, German style');
    },
    'T-08':async t =>
    {
        await t.render({ ...VISITS, data:[ 5 ] });
        t.equal(await t.page.$(ROOT),null,'nothing rendered');
        t.equal(( await messages(t,'error','INVALID_DATA') ).length,1,'[INVALID_DATA]');
        await t.render(VISITS);
        await t.call('setData',[ 1, 'x' ]);
        t.equal(( await messages(t,'error','INVALID_DATA') ).length,2,'reported again');
        t.equal(( await points(t) ).length,5,'the drawing stays');
    },
    'T-09':async t =>
    {
        await t.render({ id:ID, data:VISITS.data });
        t.equal(( await messages(t,'warning','NAME_MISSING') ).length,1,'[NAME_MISSING]');
        t.equal(await label(t),'From 120 to 180, lowest 95, highest 180','the sentence without a name');
    },
    'T-10':async t =>
    {
        await t.render({ ...VISITS, prefix:'$' });
        t.equal(await label(t),'Visits: from $120 to $180, lowest $95, highest $180','a prefix');
        await t.call('destroy');
        await t.render({ ...VISITS, suffix:' pcs' });
        t.equal(await label(t),'Visits: from 120 pcs to 180 pcs, lowest 95 pcs, highest 180 pcs','a suffix');
    }
};
