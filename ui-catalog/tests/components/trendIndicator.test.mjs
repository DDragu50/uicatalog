// trendIndicator.test.mjs
//
// The "auto" cases of trendIndicatorTESTS.md (in the component's folder), by ID. Each case receives t (see
// tools/component-tests.mjs).

const ID = 'revenue-trend';
const ROOT = `#${ID}`;
const BASE = { id:ID, label:'Revenue', value:4.2 };
const DEPENDS = { stylesheets:[ 'tooltip' ] };
const STATUSES = [ 'ON_TARGET', 'AT_RISK', 'OFF_TARGET', 'EXCEPTIONAL' ];
const messages = async ( t, level, label ) => ( await t.messages() ).filter(message => message.level === level && message.text.includes(`[${label}]`));
const colourOf = ( t, token ) => t.page.evaluate(name => { const probe = document.createElement('span'); probe.style.color = `var(${name})`; document.body.appendChild(probe); const colour = getComputedStyle(probe).color; probe.remove(); return colour; },token);
const shown = t => t.page.$eval(ROOT,element => ( { text:element.querySelector('.ui-trend-indicator-value').textContent, direction:[ 'up', 'down', 'flat' ].find(name => element.classList.contains(`ui-trend-indicator-direction-${name}`)), colour:getComputedStyle(element.querySelector('.ui-trend-indicator-value')).color, arrow:getComputedStyle(element.querySelector('.ui-trend-indicator-arrow')).fill } ));
const mark = t => t.page.$eval(`${ROOT} .ui-trend-indicator-mark`,element => { const style = getComputedStyle(element); return { colour:style.backgroundColor, radius:style.borderTopLeftRadius, clip:style.clipPath, rotate:style.rotate, title:element.getAttribute('title') }; });
const hidden = t => t.page.$eval(`${ROOT} .ui-trend-indicator-visually-hidden`,element => element.textContent);

export const cases =
{
    'T-01':async t =>
    {
        const results = [];
        for ( const value of [ 4.2, -3.1, 0 ] ) { await t.render({ ...BASE, value }); const { text, direction } = await shown(t); results.push([ text, direction ]); await t.call('destroy'); }
        t.equal(results,[ [ '+4.2%', 'up' ], [ '-3.1%', 'down' ], [ '0%', 'flat' ] ],'signed change and arrow');
        t.equal(await t.page.$('#host svg path'),null,'destroy clears');
    },
    'T-02':async t =>
    {
        await t.render({ ...BASE, value:1234.5, format:{ maximumFractionDigits:0 }, suffix:'', locale:'de' });
        t.equal(( await shown(t) ).text,'+1.235','German number format');
    },
    'T-03':async t =>
    {
        const [ green, red, grey ] = [ await colourOf(t,'--c-success-text'), await colourOf(t,'--c-danger-text'), await colourOf(t,'--c-muted') ];
        const results = [];
        for ( const config of [ { value:4 }, { value:-4 }, { value:-4, goodWhen:'DOWN' }, { value:4, goodWhen:'NEUTRAL' }, { value:0 } ] )
        {
            await t.render({ ...BASE, ...config });
            const { colour, arrow } = await shown(t);
            t.equal(arrow,colour,'arrow and number share the colour');
            results.push(colour);
            await t.call('destroy');
        }
        t.equal(results,[ green, red, green, grey, grey ],'tones');
    },
    'T-04':async t =>
    {
        const expected = [ [ '--c-success', 'circle' ], [ '--c-warning', 'square' ], [ '--c-danger', 'triangle' ], [ '--c-info', 'diamond' ] ];
        for ( const [ index, status ] of STATUSES.entries() )
        {
            await t.render({ ...BASE, status });
            const found = await mark(t);
            const shape = found.radius === '50%' ? 'circle' : found.clip.startsWith('polygon') ? 'triangle' : found.rotate === '45deg' ? 'diamond' : 'square';
            t.equal([ found.colour, shape ],[ await colourOf(t,expected[index][0]), expected[index][1] ],status);
            t.equal(await t.page.$eval(ROOT,element => element.firstElementChild.className),'ui-trend-indicator-status','the status comes first');
            await t.call('destroy');
        }
    },
    'T-05':async t =>
    {
        const grey = await colourOf(t,'--c-muted');
        for ( const config of [ { value:4, status:'ON_TARGET' }, { value:-4, status:'OFF_TARGET' } ] )
        {
            await t.render({ ...BASE, ...config });
            const { colour, arrow } = await shown(t);
            t.equal([ colour, arrow ],[ grey, grey ],`grey with ${config.status}`);
            await t.call('destroy');
        }
    },
    'T-06':async t =>
    {
        await t.render({ ...BASE, status:'AT_RISK', showStatusText:true },DEPENDS);
        t.equal(await t.page.$eval(`${ROOT} .ui-trend-indicator-status-text`,element => [ element.textContent, element.getBoundingClientRect().width > 0 ]),[ 'At risk', true ],'the text next to the shape');
        t.equal(await t.page.$eval(`${ROOT} .ui-trend-indicator-mark`,element => element.getAttribute('tabindex')),null,'the shape is not focusable when the text is shown');
        t.equal(await t.page.$('.ui-tooltip-host'),null,'no tooltip');
        await t.call('destroy');
        await t.render({ ...BASE, status:'AT_RISK' },DEPENDS);
        t.equal(await t.page.$(`${ROOT} .ui-trend-indicator-status-text`),null,'no text');
        t.equal(await t.page.$eval(`${ROOT} .ui-trend-indicator-mark`,element => [ element.getAttribute('role'), element.getAttribute('aria-label'), element.getAttribute('tabindex') ]),[ 'img', 'At risk', '0' ],'a named, focusable shape');
        await t.page.waitForSelector('.ui-tooltip-host [role="tooltip"], .ui-tooltip-host .ui-tooltip',{ state:'attached', timeout:5000 });
        await t.page.keyboard.press('Tab');
        t.equal(await t.page.evaluate(() => document.activeElement.classList.contains('ui-trend-indicator-mark')),true,'reached with the keyboard');
        await t.page.waitForFunction(() => [ ...document.querySelectorAll('.ui-tooltip-host *') ].some(element => element.textContent.trim() === 'At risk' && element.getBoundingClientRect().width > 0),null,{ timeout:3000 });
        t.assert(true,'the tooltip shows "At risk"');
        await t.call('destroy');
        t.equal(await t.page.$('.ui-tooltip-host'),null,'destroy removes the tooltip');
    },
    'T-07':async t =>
    {
        const sizes = [];
        for ( const size of [ 'SMALL', 'MEDIUM' ] ) { await t.render({ ...BASE, size }); sizes.push(await t.page.$eval(ROOT,element => parseFloat(getComputedStyle(element).fontSize))); await t.call('destroy'); }
        t.assert(sizes[0] < sizes[1],`the small text is smaller (${sizes})`);
        await t.render({ ...BASE, variant:'PILL' });
        const pill = await t.page.$eval(ROOT,element => ( { background:getComputedStyle(element).backgroundColor, rounded:parseFloat(getComputedStyle(element).borderTopLeftRadius) > 0 } ));
        t.equal(pill,{ background:await t.page.evaluate(() => { const probe = document.createElement('span'); probe.style.backgroundColor = 'var(--c-success-soft)'; document.body.appendChild(probe); const colour = getComputedStyle(probe).backgroundColor; probe.remove(); return colour; }), rounded:true },'a rounded, light green background');
    },
    'T-08':async t =>
    {
        await t.render(BASE);
        await t.call('setValue',-2);
        const changed = await shown(t);
        t.equal([ changed.text, changed.direction, changed.colour ],[ '-2%', 'down', await colourOf(t,'--c-danger-text') ],'the new value, in red');
        await t.call('setStatus','OFF_TARGET');
        const marked = await mark(t);
        t.assert(marked.clip.startsWith('polygon'),'a triangle');
        t.equal(( await shown(t) ).colour,await colourOf(t,'--c-muted'),'the arrow turns grey');
        await t.call('setStatus','NONE');
        t.equal(await t.page.$(`${ROOT} .ui-trend-indicator-mark`),null,'the shape is removed');
        t.equal(( await shown(t) ).colour,await colourOf(t,'--c-danger-text'),'the arrow is red again');
    },
    'T-09':async t =>
    {
        await t.render({ ...BASE, status:'ON_TARGET', showStatusText:true });
        t.equal(await hidden(t),'Revenue, On target, increased by 4.2%','with label and status');
        t.equal(await t.page.$$eval(`${ROOT} > :not(.ui-trend-indicator-visually-hidden)`,elements => elements.every(element => element.getAttribute('aria-hidden') === 'true')),true,'everything else is hidden from screen readers');
        await t.call('destroy');
        await t.render({ ...BASE, status:'ON_TARGET' },DEPENDS);
        t.equal(await hidden(t),'Revenue increased by 4.2%','the shape carries the status, the sentence leaves it out');
        await t.call('destroy');
        await t.render({ id:ID, value:4.2 });
        t.equal(await hidden(t),'Increased by 4.2%','without label and status');
    },
    'T-10':async t =>
    {
        await t.render({ id:ID, label:'Revenue' });
        t.equal(await t.page.$(ROOT),null,'nothing rendered');
        t.equal(( await messages(t,'error','INVALID_VALUE') ).length,1,'[INVALID_VALUE]');
        await t.render(BASE);
        await t.call('setValue','x');
        t.equal(( await messages(t,'error','INVALID_VALUE') ).length,2,'reported again');
        t.equal(( await shown(t) ).text,'+4.2%','the previous value stays');
    },
    'T-12':async t =>
    {
        await t.render({ ...BASE, value:1250, prefix:'$', suffix:'', format:{ maximumFractionDigits:0 } });
        t.equal([ ( await shown(t) ).text, await hidden(t) ],[ '+$1,250', 'Revenue increased by $1,250' ],'a prefix after the sign');
        await t.call('destroy');
        await t.render({ ...BASE, value:-12, suffix:' pcs' });
        t.equal([ ( await shown(t) ).text, await hidden(t) ],[ '-12 pcs', 'Revenue decreased by 12 pcs' ],'a suffix');
    },
    'T-11':async t =>
    {
        await t.render({ ...BASE, showStatusText:true });
        t.equal(( await messages(t,'warning','OPTION_IGNORED') ).length,1,'[OPTION_IGNORED]');
        t.equal(await t.page.$(`${ROOT} .ui-trend-indicator-status`),null,'no status shown');
    }
};
