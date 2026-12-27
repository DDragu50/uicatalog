// KPIcard.test.mjs
//
// The "auto" cases of KPIcardTESTS.md (in the component's folder), by ID. Each case receives t (see
// tools/component-tests.mjs).

const ID = 'revenue';
const ROOT = `#${ID}`;
const DEPENDS = { stylesheets:[ 'trendIndicator', 'sparkline', 'meter', 'tooltip' ] };
const EUR = { style:'currency', currency:'EUR', maximumFractionDigits:0 };
const BASE = { id:ID, label:'Revenue', value:128400, format:EUR };
const RECENT = [ 96000, 101000, 99000, 108000, 112000, 118000, 121000, 128400 ];
const FULL = { ...BASE, description:'Last 30 days', status:'ON_TARGET', trend:{ value:4.2 }, comparison:'vs last month', sparkline:{ data:RECENT }, meter:{ max:150000, target:140000 } };
const messages = async ( t, level, label ) => ( await t.messages() ).filter(message => message.level === level && message.text.includes(`[${label}]`));
const space = ( t, width ) => t.page.evaluate(value => { document.querySelector('#host').style.inlineSize = value; },width);
const text = ( t, selector ) => t.page.$eval(selector,element => element.textContent.replace(/\s/g,' ')).catch(() => null);
const box = ( t, selector ) => t.page.$eval(selector,element => { const rect = element.getBoundingClientRect(); return { left:Math.round(rect.left), right:Math.round(rect.right), top:Math.round(rect.top), bottom:Math.round(rect.bottom) }; });
const fontSize = ( t, selector ) => t.page.$eval(selector,element => parseFloat(getComputedStyle(element).fontSize));

export const cases =
{
    'T-01':async t =>
    {
        await space(t,'24rem');
        await t.render({ ...BASE, description:'Last 30 days' },DEPENDS);
        t.equal([ await text(t,`${ROOT} .ui-kpicard-label`), await text(t,`${ROOT} .ui-kpicard-description`), await text(t,`${ROOT} .ui-kpicard-number`) ],[ 'Revenue', 'Last 30 days', '€128,400' ],'name, description, value');
        t.assert(await fontSize(t,`${ROOT} .ui-kpicard-value`) >= 2 * await fontSize(t,`${ROOT} .ui-kpicard-label`) * 0.9,'the value in large type');
        await t.call('destroy');
        await t.render({ id:ID, label:'Active users', value:1520 },DEPENDS);
        t.equal(await text(t,`${ROOT} .ui-kpicard-value`),'1,520','a plain number');
    },
    'T-02':async t =>
    {
        await t.render({ ...BASE, locale:'de' },DEPENDS);
        t.equal(await text(t,`${ROOT} .ui-kpicard-number`),'128.400 €','German euros');
        await t.call('destroy');
        await t.render({ ...BASE, format:{ notation:'compact' } },DEPENDS);
        t.equal(await text(t,`${ROOT} .ui-kpicard-number`),'128K','compact notation');
    },
    'T-03':async t =>
    {
        await space(t,'24rem');
        await t.render({ ...BASE, trend:{ value:4.2 }, comparison:'vs last month' },DEPENDS);
        const trend = await t.page.$eval(`#${ID}-trend`,element => ( { pill:element.classList.contains('ui-trend-indicator-pill'), small:element.classList.contains('ui-trend-indicator-size-small'), sentence:element.querySelector('.ui-trend-indicator-visually-hidden').textContent } ));
        t.equal(trend,{ pill:true, small:true, sentence:'Revenue increased by 4.2%' },'the TrendIndicator');
        t.equal(await text(t,`${ROOT} .ui-kpicard-comparison`),'vs last month','the comparison');
        const [ value, footer, comparison ] = [ await box(t,`${ROOT} .ui-kpicard-value`), await box(t,`${ROOT} .ui-kpicard-footer`), await box(t,`${ROOT} .ui-kpicard-comparison`) ];
        t.assert(footer.top >= value.bottom - 1,'below the value');
        t.assert(comparison.left >= ( await box(t,`#${ID}-trend`) ).right - 1,'the comparison after the change');
    },
    'T-04':async t =>
    {
        await space(t,'24rem');
        await t.render({ ...BASE, sparkline:{ data:RECENT } },DEPENDS);
        t.assert(( await t.page.$eval(`#${ID}-sparkline`,element => element.getAttribute('aria-label')) ).startsWith('Revenue: from €96,000 to €128,400'),'a Sparkline named after the card, in the card format');
        let [ value, spark ] = [ await box(t,`${ROOT} .ui-kpicard-value`), await box(t,`#${ID}-sparkline`) ];
        t.assert(spark.left >= value.right && spark.top < value.bottom,'at the end of the value line');
        await space(t,'12rem');
        [ value, spark ] = [ await box(t,`${ROOT} .ui-kpicard-value`), await box(t,`#${ID}-sparkline`) ];
        t.assert(spark.top >= value.bottom - 1,'below the value in a narrow card');
    },
    'T-05':async t =>
    {
        await space(t,'24rem');
        await t.render({ ...BASE, trend:{ value:4.2 }, meter:{ max:150000, target:140000 } },DEPENDS);
        const meter = await t.page.$eval(`#${ID}-meter`,element => { const track = element.querySelector('[role="meter"]'); return { name:document.getElementById(track.getAttribute('aria-labelledby')).textContent, now:track.getAttribute('aria-valuenow'), max:track.getAttribute('aria-valuemax') }; });
        t.equal(meter,{ name:'Goal', now:'128400', max:'150000' },'a Meter of the value against the goal');
        t.assert(( await box(t,`#${ID}-meter`) ).top >= ( await box(t,`${ROOT} .ui-kpicard-footer`) ).bottom - 1,'at the bottom');
    },
    'T-06':async t =>
    {
        await t.render({ ...BASE, description:'Last 30 days', href:'#details' },DEPENDS);
        t.equal(await t.page.$$eval(`${ROOT} a, ${ROOT} button`,elements => elements.map(element => element.textContent)),[ 'Revenue' ],'one link, the name');
        // A real click at the description (the link covers the card, so the pointer lands on it).
        const target = await box(t,`${ROOT} .ui-kpicard-description`);
        const x = target.left + 4, y = ( target.top + target.bottom ) / 2;
        t.equal(await t.page.evaluate(( [ px, py ] ) => document.elementFromPoint(px,py)?.className,[ x, y ]),'ui-kpicard-link','the link is under the pointer');
        await t.page.mouse.click(x,y);
        await t.page.waitForFunction(() => location.hash === '#details',null,{ timeout:3000 }).catch(() => {});
        t.assert(t.page.url().endsWith('#details'),'the linked page opens');
    },
    'T-07':async t =>
    {
        await t.render({ ...FULL, value:null, loading:true },DEPENDS);
        const loading = await t.page.$eval(ROOT,element => ( { busy:element.getAttribute('aria-busy'), placeholder:Boolean(element.querySelector('.ui-kpicard-placeholder')), hidden:element.querySelector('.ui-kpicard-visually-hidden')?.textContent, parts:element.querySelectorAll('.ui-trend-indicator, .ui-sparkline, .ui-meter').length } ));
        t.equal(loading,{ busy:'true', placeholder:true, hidden:'Loading', parts:0 },'loading');
        t.equal(await messages(t,'error','INVALID_VALUE'),[],'no value needed while loading');
        await t.call('setValue',128400);
        await t.call('setLoading',false);
        const ready = await t.page.$eval(ROOT,element => ( { busy:element.getAttribute('aria-busy'), number:element.querySelector('.ui-kpicard-number')?.textContent, parts:element.querySelectorAll('.ui-trend-indicator, .ui-sparkline, .ui-meter').length } ));
        t.equal(ready,{ busy:null, number:'€128,400', parts:3 },'the value and the parts');
    },
    'T-08':async t =>
    {
        await t.render(FULL,DEPENDS);
        await t.call('setValue',131200);
        t.equal([ await text(t,`${ROOT} .ui-kpicard-number`), await t.page.$eval(`#${ID}-meter [role="meter"]`,element => element.getAttribute('aria-valuenow')) ],[ '€131,200', '131200' ],'the value, and the Meter follows');
        await t.call('setTrend',{ value:-1 });
        t.equal(await text(t,`#${ID}-trend .ui-trend-indicator-visually-hidden`),'Revenue decreased by 1%','the new change');
        await t.call('setStatus','AT_RISK');
        t.equal(await t.page.$eval(`#${ID}-trend .ui-trend-indicator-mark`,element => element.getAttribute('aria-label')),'At risk','the new status');
        await t.call('setSparkline',{ data:[ 1000, 2000, 3000 ] });
        t.assert(( await t.page.$eval(`#${ID}-sparkline`,element => element.getAttribute('aria-label')) ).startsWith('Revenue: from €1,000 to €3,000'),'the new recent values');
        await t.call('setComparison','vs last week');
        t.equal(await text(t,`${ROOT} .ui-kpicard-comparison`),'vs last week','the new comparison');
        await t.call('setTrend',null);
        t.equal(await t.page.$(`#${ID}-trend`),null,'the TrendIndicator removed');
    },
    'T-09':async t =>
    {
        const looks = [];
        for ( const variant of [ 'DEFAULT', 'COMPACT' ] )
        {
            await t.render({ ...BASE, variant },DEPENDS);
            looks.push({ size:await fontSize(t,`${ROOT} .ui-kpicard-value`), padding:await t.page.$eval(ROOT,element => parseFloat(getComputedStyle(element).paddingTop)) });
            await t.call('destroy');
        }
        t.assert(looks[1].size < looks[0].size && looks[1].padding < looks[0].padding,`smaller value, less space (${JSON.stringify(looks)})`);
    },
    'T-10':async t =>
    {
        await t.render({ ...FULL, headingLevel:2 },DEPENDS);
        const named = await t.page.$eval(ROOT,element => ( { tag:element.localName, heading:document.getElementById(element.getAttribute('aria-labelledby'))?.localName, name:document.getElementById(element.getAttribute('aria-labelledby'))?.textContent } ));
        t.equal(named,{ tag:'article', heading:'h2', name:'Revenue' },'an article named by its h2');
        const order = await t.page.$eval(ROOT,element => [ '.ui-kpicard-label', '.ui-kpicard-number', '.ui-sparkline', '.ui-trend-indicator', '.ui-kpicard-comparison', '.ui-meter' ].map(selector => element.querySelector(selector)).every(( node, index, list ) => !index || ( list[index - 1].compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING )));
        t.assert(order,'name, value, recent values, change, comparison, goal');
    },
    'T-11':async t =>
    {
        await t.render({ id:ID, value:1 },DEPENDS);
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','LABEL_REQUIRED') ).length ],[ null, 1 ],'[LABEL_REQUIRED]');
        await t.render({ ...BASE, value:'x' },DEPENDS);
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','INVALID_VALUE') ).length ],[ null, 1 ],'[INVALID_VALUE]');
        await t.render({ ...BASE, value:null, loading:true },DEPENDS);
        await t.call('setLoading',false);
        t.equal([ ( await messages(t,'error','INVALID_VALUE') ).length, await t.page.$eval(ROOT,element => element.getAttribute('aria-busy')) ],[ 2, 'true' ],'loading cannot end without a value');
    },
    'T-12':async t =>
    {
        await t.render({ ...BASE, trend:{ id:'other', value:1 } },DEPENDS);
        t.equal(( await messages(t,'warning','OPTION_IGNORED') ).length,1,'[OPTION_IGNORED]');
        t.assert(await t.page.$(`#${ID}-trend`) && !( await t.page.$('#other') ),'the trend gets the card id');
        await t.call('destroy');
        await t.render({ ...BASE, sparkline:{ data:[ 1 ] } },DEPENDS);
        t.equal(( await messages(t,'warning','PART_FAILED') ).length,1,'[PART_FAILED]');
        t.equal([ await t.page.$(`${ROOT} .ui-sparkline`), await text(t,`${ROOT} .ui-kpicard-number`) ],[ null, '€128,400' ],'the card without the Sparkline');
    },
    'T-13':async t =>
    {
        await t.render({ id:ID, label:'Revenue', value:128400, prefix:'$', sparkline:{ data:RECENT }, meter:{ max:150000 } },DEPENDS);
        t.equal([ await text(t,`${ROOT} .ui-kpicard-prefix`), await text(t,`${ROOT} .ui-kpicard-number`) ],[ '$', '128,400' ],'the prefix before the value');
        t.assert(( await t.page.$eval(`#${ID}-sparkline`,element => element.getAttribute('aria-label')) ).startsWith('Revenue: from $96,000'),'the Sparkline uses it');
        t.equal(await text(t,`#${ID}-meter .ui-meter-value`),'$128,400 / $150,000','the Meter uses it');
        await t.call('destroy');
        await t.render({ id:ID, label:'Stock', value:1520, suffix:' pcs' },DEPENDS);
        t.equal(await text(t,`${ROOT} .ui-kpicard-value`),'1,520 pcs','the suffix after the value');
    },
    'T-14':async t =>
    {
        await t.render({ ...BASE, status:'AT_RISK', trend:{ value:-1 }, meter:{ max:150000 } },DEPENDS);
        t.equal(await t.page.$eval(`#${ID}-trend .ui-trend-indicator-mark`,element => element.getAttribute('aria-label')),'At risk','the TrendIndicator shows the status');
        const meter = await t.page.$eval(`#${ID}-meter`,element => ( { footer:Boolean(element.querySelector('.ui-meter-footer')), coloured:element.classList.contains('ui-meter-status-at-risk'), text:element.querySelector('[role="meter"]').getAttribute('aria-valuetext') } ));
        t.equal(meter,{ footer:false, coloured:true, text:'€128,400 of €150,000' },'the Meter keeps only the colour');
        await t.call('destroy');
        await t.render({ ...BASE, status:'AT_RISK', meter:{ max:150000 } },DEPENDS);
        t.equal(await text(t,`#${ID}-meter .ui-meter-status`),'At risk','without a TrendIndicator, the Meter shows it');
    },
    'T-15':async t =>
    {
        await t.render({ ...FULL, showSparkline:false },DEPENDS);
        t.equal(await t.page.$(`#${ID}-sparkline`),null,'the Sparkline is hidden');
        await t.call('setPartVisible','TREND',false);
        t.equal([ await t.page.$(`#${ID}-trend`), await text(t,`#${ID}-meter .ui-meter-status`) ],[ null, 'On target' ],'the TrendIndicator hidden, the Meter shows the status');
        await t.call('setPartVisible','SPARKLINE',true);
        t.assert(await t.page.$(`#${ID}-sparkline`),'the Sparkline is shown');
        await t.call('setPartVisible','TREND',true);
        t.equal([ Boolean(await t.page.$(`#${ID}-trend .ui-trend-indicator-mark`)), await t.page.$(`#${ID}-meter .ui-meter-status`) ],[ true, null ],'the status back in the TrendIndicator');
    },
    'T-16':async t =>
    {
        await t.render({ ...BASE, href:'#details', status:'ON_TARGET', trend:{ value:4.2, showStatusText:false } },DEPENDS);
        t.equal(( await messages(t,'warning','OPTION_IGNORED') ).length,1,'[OPTION_IGNORED] for showStatusText false');
        t.equal(await text(t,`#${ID}-trend .ui-trend-indicator-status-text`),'On target','the status text is shown on a linked card');
    }
};
