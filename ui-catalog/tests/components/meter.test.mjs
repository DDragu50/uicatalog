// meter.test.mjs
//
// The "auto" cases of meterTESTS.md (in the component's folder), by ID. Each case receives t (see
// tools/component-tests.mjs).

const ID = 'storage';
const ROOT = `#${ID}`;
const BASE = { id:ID, label:'Storage', value:72 };
const STATUSES = [ [ 'ON_TARGET', '--c-success', 'circle', 'On target' ], [ 'AT_RISK', '--c-warning', 'square', 'At risk' ], [ 'OFF_TARGET', '--c-danger', 'triangle', 'Off target' ], [ 'EXCEPTIONAL', '--c-info', 'diamond', 'Exceptional' ] ];
const messages = async ( t, level, label ) => ( await t.messages() ).filter(message => message.level === level && message.text.includes(`[${label}]`));
const colourOf = ( t, token ) => t.page.evaluate(name => { const probe = document.createElement('span'); probe.style.backgroundColor = `var(${name})`; document.body.appendChild(probe); const colour = getComputedStyle(probe).backgroundColor; probe.remove(); return colour; },token);
const space = t => t.page.evaluate(() => { document.querySelector('#host').style.inlineSize = '20rem'; });
const text = ( t, selector ) => t.page.$eval(`${ROOT} ${selector}`,element => element.textContent.replace(/\s/g,' ')).catch(() => null);
// The share of the bar covered by the fill, and the position of the target mark, in %.
const bar = t => t.page.$eval(ROOT,element =>
{
    const track = element.querySelector('.ui-meter-track').getBoundingClientRect(), fill = element.querySelector('.ui-meter-fill').getBoundingClientRect(), target = element.querySelector('.ui-meter-target')?.getBoundingClientRect();
    return { fill:Math.round(fill.width / track.width * 100), target:target ? Math.round(( target.left + target.width / 2 - track.left ) / track.width * 100) : null, colour:getComputedStyle(element.querySelector('.ui-meter-fill')).backgroundColor };
});
const meter = t => t.page.$eval(`${ROOT} .ui-meter-track`,element => ( { role:element.getAttribute('role'), name:document.getElementById(element.getAttribute('aria-labelledby'))?.textContent, min:element.getAttribute('aria-valuemin'), max:element.getAttribute('aria-valuemax'), now:element.getAttribute('aria-valuenow'), text:element.getAttribute('aria-valuetext') } ));
const shapeOf = t => t.page.$eval(`${ROOT} .ui-meter-mark`,element => { const style = getComputedStyle(element); return { colour:style.backgroundColor, shape:style.borderTopLeftRadius === '50%' ? 'circle' : style.clipPath.startsWith('polygon') ? 'triangle' : style.rotate === '45deg' ? 'diamond' : 'square' }; });

export const cases =
{
    'T-01':async t =>
    {
        await space(t);
        await t.render(BASE);
        t.equal([ await text(t,'.ui-meter-label'), await text(t,'.ui-meter-value') ],[ 'Storage', '72 / 100' ],'label and value');
        t.equal(( await bar(t) ).fill,72,'the fill covers 72%');
        await t.call('destroy');
        await t.render({ ...BASE, value:30, min:20, max:120 });
        t.equal([ ( await bar(t) ).fill, await text(t,'.ui-meter-value') ],[ 10, '30 / 120' ],'within another range');
    },
    'T-02':async t =>
    {
        await space(t);
        await t.render({ ...BASE, value:130 });
        t.equal([ ( await bar(t) ).fill, await text(t,'.ui-meter-value') ],[ 100, '130 / 100' ],'a full bar, the value in full');
    },
    'T-03':async t =>
    {
        await t.render({ ...BASE, value:72.5, format:{ style:'unit', unit:'gigabyte' }, locale:'de' });
        t.equal(await text(t,'.ui-meter-value'),'72,5 GB / 100 GB','gigabytes, German style');
    },
    'T-04':async t =>
    {
        await t.render({ ...BASE, showValue:false });
        t.equal(await t.page.$(`${ROOT} .ui-meter-value`),null,'no value next to the label');
        t.equal(( await meter(t) ).text,'72 of 100','the spoken value');
    },
    'T-05':async t =>
    {
        await space(t);
        await t.render({ ...BASE, target:80 });
        t.equal(( await bar(t) ).target,80,'a mark at 80%');
        t.equal(await text(t,'.ui-meter-target-text'),'Target 80','the target below the bar');
        const below = await t.page.$eval(ROOT,element => element.querySelector('.ui-meter-footer').getBoundingClientRect().top >= element.querySelector('.ui-meter-track').getBoundingClientRect().bottom);
        t.assert(below,'below the bar');
    },
    'T-06':async t =>
    {
        await space(t);
        for ( const [ status, token, shape, words ] of STATUSES )
        {
            await t.render({ ...BASE, status });
            const colour = await colourOf(t,token);
            t.equal([ ( await bar(t) ).colour, await shapeOf(t), await text(t,'.ui-meter-status') ],[ colour, { colour, shape }, words ],status);
            await t.call('destroy');
        }
        await t.render(BASE);
        t.equal(( await bar(t) ).colour,await colourOf(t,'--c-chart-mono-1'),'the first chart colour without a status');
        t.equal(await t.page.$(`${ROOT} .ui-meter-footer`),null,'nothing below the bar');
    },
    'T-07':async t =>
    {
        await space(t);
        await t.render(BASE);
        await t.call('setValue',91);
        t.equal([ ( await bar(t) ).fill, await text(t,'.ui-meter-value'), ( await meter(t) ).text ],[ 91, '91 / 100', '91 of 100' ],'the new value');
        await t.call('setTarget',95);
        t.equal([ ( await bar(t) ).target, await text(t,'.ui-meter-target-text'), ( await meter(t) ).text ],[ 95, 'Target 95', '91 of 100, target 95' ],'the new target');
        await t.call('setStatus','OFF_TARGET');
        t.equal([ ( await shapeOf(t) ).shape, ( await meter(t) ).text ],[ 'triangle', '91 of 100, target 95, Off target' ],'the new status');
        await t.call('setTarget',null);
        await t.call('setStatus','NONE');
        t.equal([ await t.page.$(`${ROOT} .ui-meter-target`), await t.page.$(`${ROOT} .ui-meter-footer`), ( await meter(t) ).text ],[ null, null, '91 of 100' ],'target and status removed');
        t.equal(await t.call('getElement'),`<div#${ID}>`,'the same element');
    },
    'T-08':async t =>
    {
        await t.render({ ...BASE, target:80, status:'ON_TARGET' });
        t.equal(await meter(t),{ role:'meter', name:'Storage', min:'0', max:'100', now:'72', text:'72 of 100, target 80, On target' },'the meter');
        t.equal(await t.page.$$eval(`${ROOT} [aria-hidden="true"]`,elements => elements.map(element => element.className)),[ 'ui-meter-value', 'ui-meter-footer' ],'the visible value and footer are not read twice');
    },
    'T-09':async t =>
    {
        await t.render({ id:ID, value:72 });
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','LABEL_REQUIRED') ).length ],[ null, 1 ],'[LABEL_REQUIRED]');
        await t.render({ ...BASE, min:10, max:10 });
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','INVALID_RANGE') ).length ],[ null, 1 ],'[INVALID_RANGE]');
    },
    'T-10':async t =>
    {
        await t.render({ id:ID, label:'Storage' });
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','INVALID_VALUE') ).length ],[ null, 1 ],'[INVALID_VALUE]');
        await t.render(BASE);
        await t.call('setValue','x');
        t.equal([ ( await messages(t,'error','INVALID_VALUE') ).length, await text(t,'.ui-meter-value') ],[ 2, '72 / 100' ],'refused, the value stays');
    },
    'T-11':async t =>
    {
        await t.render({ ...BASE, prefix:'$', target:80 });
        t.equal([ await text(t,'.ui-meter-value'), await text(t,'.ui-meter-target-text'), ( await meter(t) ).text ],[ '$72 / $100', 'Target $80', '$72 of $100, target $80' ],'a prefix on every number');
    },
    'T-12':async t =>
    {
        await space(t);
        await t.render({ ...BASE, status:'AT_RISK', showStatus:false });
        t.equal([ ( await bar(t) ).colour, await t.page.$(`${ROOT} .ui-meter-footer`), ( await meter(t) ).text ],[ await colourOf(t,'--c-warning'), null, '72 of 100' ],'only the colour');
    }
};
