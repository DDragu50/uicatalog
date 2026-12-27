// chartLegend.test.mjs
//
// The "auto" cases of chartLegendTESTS.md (in the component's folder), by ID. Each case receives t (see
// tools/component-tests.mjs).

const ID = 'sales-legend';
const ROOT = `#${ID}`;
const ITEMS = [ { name:'Online', color:'var(--c-chart-1)' }, { name:'Stores', color:'var(--c-chart-2)' } ];
const BASE = { id:ID, items:ITEMS };
const OPTIONS = { args:[ { $callback:'onSelectionChange' } ], stylesheets:[ 'tooltip' ] };
const TEN = Array.from({ length:10 },( _, index ) => ( { name:`Series ${index + 1}`, color:'var(--c-chart-1)' } ));
const boxes = t => t.page.$$eval(`${ROOT} .ui-chart-legend-item`,elements => elements.map(element => { const box = element.getBoundingClientRect(); return { left:Math.round(box.left), top:Math.round(box.top), width:Math.round(box.width) }; }));
const messages = async ( t, level, label ) => ( await t.messages() ).filter(message => message.level === level && message.text.includes(`[${label}]`));
const colourOf = ( t, token ) => t.page.evaluate(name => { const probe = document.createElement('span'); probe.style.backgroundColor = `var(${name})`; document.body.appendChild(probe); const colour = getComputedStyle(probe).backgroundColor; probe.remove(); return colour; },token);
const items = t => t.page.$$eval(`${ROOT} .ui-chart-legend-item`,elements => elements.map(element => ( { name:element.textContent, pressed:element.getAttribute('aria-pressed'), disabled:element.getAttribute('aria-disabled'), mark:[ ...element.querySelector('.ui-chart-legend-mark').classList ].find(name => name.startsWith('ui-chart-legend-mark-')).replace('ui-chart-legend-mark-',''), colour:getComputedStyle(element.querySelector('.ui-chart-legend-mark')).color, opacity:getComputedStyle(element.querySelector('.ui-chart-legend-mark')).opacity } )));

export const cases =
{
    'T-01':async t =>
    {
        await t.render(BASE,OPTIONS);
        t.equal(( await items(t) ).map(item => [ item.name, item.pressed, item.mark, item.colour ]),[ [ 'Online', 'true', 'square', await colourOf(t,'--c-chart-1') ], [ 'Stores', 'true', 'square', await colourOf(t,'--c-chart-2') ] ],'two buttons, both selected');
        await t.call('destroy');
        await t.render({ id:ID, mode:'HIGHLIGHT', items:[ { name:'A', color:'var(--c-chart-1)', shape:'CIRCLE' }, { name:'B', shape:'LINE' }, { name:'C', shape:'TRIANGLE' }, { name:'D' }, { name:'E' } ] },OPTIONS);
        t.equal(( await items(t) ).map(item => [ item.pressed, item.mark ]),[ [ 'true', 'circle' ], [ 'false', 'off' ], [ 'false', 'off' ], [ 'false', 'off' ], [ 'false', 'off' ] ],'HIGHLIGHT: the first selected with its mark, the others a grey line');
        await t.call('destroy');
        await t.render(BASE,OPTIONS);
        t.equal(await t.page.$eval(`${ROOT} .ui-chart-legend-mark-square`,element => getComputedStyle(element).borderTopLeftRadius),'0px','the square keeps sharp corners');
    },
    'T-02':async t =>
    {
        await t.render(BASE,OPTIONS);
        await t.page.click(`${ROOT} [data-index="1"]`);
        const found = await items(t);
        t.equal([ found[1].pressed, found[1].mark, found[1].colour, found[1].opacity ],[ 'false', 'off', await colourOf(t,'--c-muted'), '1' ],'unselected: a thin grey line, not faded');
        t.equal(await t.page.$eval(`${ROOT} [data-index="1"]`,element => getComputedStyle(element).color === getComputedStyle(element.parentElement.querySelector('[data-index="0"]')).color),true,'the name keeps its colour');
        const calls = await t.calls('onSelectionChange');
        t.equal(calls.map(call => call.args[0]),[ { index:1, selected:false, selectedIndexes:[ 0 ] } ],'reported');
        t.equal(calls[0].args[1],`instance(${ID})`,'with the instance');
    },
    'T-03':async t =>
    {
        await t.render(BASE,OPTIONS);
        await t.page.click(`${ROOT} [data-index="1"]`);
        t.equal(( await items(t) )[0].disabled,'true','the last selected is disabled');
        await t.page.click(`${ROOT} [data-index="0"]`,{ force:true });
        t.equal([ ( await items(t) )[0].pressed, ( await t.calls('onSelectionChange') ).length ],[ 'true', 1 ],'it cannot be unselected');
        await t.call('destroy');
        await t.render({ id:ID, mode:'HIGHLIGHT', maxSelected:2, items:[ { name:'A' }, { name:'B' }, { name:'C' } ] },OPTIONS);
        await t.page.click(`${ROOT} [data-index="2"]`);
        t.equal(( await items(t) ).map(item => [ item.pressed, item.disabled ]),[ [ 'true', null ], [ 'false', 'true' ], [ 'true', null ] ],'two selected: the others wait');
        await t.call('destroy');
        await t.render({ id:ID, mode:'HIGHLIGHT', maxSelected:1, items:[ { name:'A' }, { name:'B' }, { name:'C' } ] },OPTIONS);
        await t.page.click(`${ROOT} [data-index="2"]`);
        t.equal(( await items(t) ).map(item => [ item.pressed, item.disabled ]),[ [ 'false', null ], [ 'false', null ], [ 'true', 'true' ] ],'maxSelected 1: the selection moves');
        t.equal(( await t.calls('onSelectionChange') ).at(-1).args[0],{ index:2, selected:true, selectedIndexes:[ 2 ] },'the move is reported');
    },
    'T-04':async t =>
    {
        await t.render(BASE,OPTIONS);
        await t.page.focus(`${ROOT} [data-index="1"]`);
        await t.page.keyboard.press('Space');
        t.equal(await t.page.evaluate(() => document.activeElement.dataset.index),'1','the focus stays');
        await t.call('setItems',[ { name:'Online', color:'var(--c-chart-3)' }, { name:'Stores', color:'var(--c-chart-4)' } ]);
        await t.call('setSelected',[ 0, 1 ]);
        t.equal(( await items(t) ).map(item => item.colour),[ await colourOf(t,'--c-chart-3'), await colourOf(t,'--c-chart-4') ],'the new colours');
        await t.call('setSelected',[ 1 ]);
        t.equal([ ( await items(t) ).map(item => item.pressed), ( await t.calls('onSelectionChange') ).length ],[ [ 'false', 'true' ], 1 ],'the new selection, not reported');
    },
    'T-05':async t =>
    {
        await t.render(BASE,OPTIONS);
        t.equal(await t.page.$eval(ROOT,element => ( { role:element.getAttribute('role'), name:element.getAttribute('aria-label'), buttons:[ ...element.querySelectorAll('button') ].map(button => [ button.textContent, button.hasAttribute('aria-pressed'), button.querySelector('.ui-chart-legend-mark').getAttribute('aria-hidden') ]) } )),
            { role:'group', name:'Series', buttons:[ [ 'Online', true, 'true' ], [ 'Stores', true, 'true' ] ] },'a named group of toggle buttons');
    },
    'T-06':async t =>
    {
        await t.render({ id:ID, items:[] },OPTIONS);
        t.equal([ await t.page.$(ROOT), ( await messages(t,'error','ITEMS_REQUIRED') ).length ],[ null, 1 ],'[ITEMS_REQUIRED]');
        await t.render({ ...BASE, selected:[ 5 ] },OPTIONS);
        t.equal([ ( await messages(t,'warning','INVALID_SELECTION') ).length, ( await items(t) ).map(item => item.pressed) ],[ 1, [ 'true', 'true' ] ],'[INVALID_SELECTION]: the default');
        await t.call('setItems',[ { name:'Only' } ]);
        t.equal([ ( await messages(t,'error','ITEMS_REQUIRED') ).length, ( await items(t) ).length ],[ 2, 2 ],'refused, the items stay');
    },
    'T-07':async t =>
    {
        await t.page.evaluate(() => { document.querySelector('#host').style.inlineSize = '40rem'; });
        await t.render({ id:ID, orientation:'VERTICAL', items:TEN },OPTIONS);
        let found = await boxes(t);
        t.assert(found.every(( box, index ) => box.left === found[0].left && ( index === 0 || box.top > found[index - 1].top )),'one item per line, even with room for more');
        const mark = await t.page.$eval(`${ROOT} [data-index="0"]`,element => element.querySelector('.ui-chart-legend-mark').getBoundingClientRect().right <= element.querySelector('.ui-chart-legend-name').getBoundingClientRect().left);
        t.assert(mark,'the mark, then the name');
        await t.call('setMaxHeight',100);
        found = await boxes(t);
        t.equal([ new Set(found.map(box => box.left)).size, found[1].top > found[0].top, found[5].left > found[4].left, found[5].top === found[0].top ],[ 2, true, true, true ],'taller than 100px: two columns, filled top to bottom');
        await t.call('setMaxHeight',null);
        t.equal(new Set(( await boxes(t) ).map(box => box.left)).size,1,'no limit: one column');
        await t.call('destroy');
        await t.render({ id:ID, items:TEN },OPTIONS);
        found = await boxes(t);
        t.assert(new Set(found.map(box => box.top)).size > 1 && found[0].left === Math.min(...found.map(box => box.left)),'HORIZONTAL: rows that wrap, from the start');
    },
    'T-08':async t =>
    {
        await t.render({ ...BASE, selectionStyle:'CHIP' },OPTIONS);
        const chip = index => t.page.$eval(`${ROOT} [data-index="${index}"]`,element => { const style = getComputedStyle(element); return { border:style.borderTopColor !== 'rgba(0, 0, 0, 0)', check:getComputedStyle(element.querySelector('.ui-chart-legend-check')).visibility, width:Math.round(element.getBoundingClientRect().width) }; });
        const before = await chip(1);
        t.equal([ before.border, before.check ],[ true, 'visible' ],'selected: a border and a check');
        await t.page.click(`${ROOT} [data-index="1"]`);
        const after = await chip(1);
        t.equal([ after.border, after.check, after.width ],[ false, 'hidden', before.width ],'unselected: no border, no check, the same width');
        t.equal(( await items(t) )[1].mark,'off','and a thin grey line');
    },
    'T-09':async t =>
    {
        await t.render({ ...BASE, mode:'STATIC' },OPTIONS);
        t.equal(await t.page.$eval(ROOT,element => [ element.localName, element.getAttribute('aria-label'), element.querySelectorAll('li').length, element.querySelectorAll('button').length ]),[ 'ul', 'Series', 2, 0 ],'a named list, no buttons');
        t.equal(( await items(t) ).map(item => [ item.name, item.mark, item.colour ]),[ [ 'Online', 'square', await colourOf(t,'--c-chart-1') ], [ 'Stores', 'square', await colourOf(t,'--c-chart-2') ] ],'the colour, then the name');
        await t.page.click(`${ROOT} [data-index="1"]`);
        t.equal(( await t.calls('onSelectionChange') ).length,0,'a click does nothing');
    },
    'T-10':async t =>
    {
        const long = 'Beijing Super Petrochemical Corporation';
        await t.render({ id:ID, items:[ { name:long, color:'var(--c-chart-1)' }, { name:'Short' } ] },OPTIONS);
        t.equal(await t.page.$eval(`${ROOT} [data-index="0"] .ui-chart-legend-name`,element => element.textContent),`${long.slice(0,23).trimEnd()}…`,'cut at 24 characters with "…"');
        t.equal(await t.page.$eval(`${ROOT} [data-index="0"]`,element => element.querySelector('.ui-chart-legend-visually-hidden').textContent),long,'the full name for screen readers');
        await t.page.waitForFunction(() => document.querySelector('.ui-chart-legend-tooltip-host')?.children.length > 0);
        await t.page.hover(`${ROOT} [data-index="0"] .ui-chart-legend-name`);
        await t.page.waitForFunction(text => document.querySelector('.ui-tooltip-open .ui-tooltip-text')?.textContent === text,long,{ timeout:3000 }).catch(() => null);
        t.equal(await t.page.evaluate(() => document.querySelector('.ui-tooltip-open .ui-tooltip-text')?.textContent),long,'the full name in a tooltip on hover');
        await t.call('destroy');
        await t.render({ id:ID, maxLabelLength:10, items:[ { name:'Advance Agro Privat' }, { name:'Short' } ] },OPTIONS);
        t.equal(await t.page.$eval(`${ROOT} [data-index="0"] .ui-chart-legend-name`,element => element.textContent),'Advance A…','maxLabelLength 10');
    },
    'T-11':async t =>
    {
        const ALL = [ 'SQUARE', 'CIRCLE', 'TRIANGLE', 'DIAMOND', 'EMPTY_SQUARE', 'EMPTY_CIRCLE', 'EMPTY_TRIANGLE', 'EMPTY_DIAMOND', 'CROSS' ].map(( shape, index ) => ( { name:shape, color:'var(--c-chart-1)', shape } ));
        const LINES = [ { name:'Actual', color:'var(--c-chart-2)', shape:'CIRCLE', line:'SOLID' }, { name:'Forecast', color:'var(--c-chart-2)', shape:'EMPTY_CIRCLE', line:'DOTTED' }, { name:'Target', color:'var(--c-chart-2)', shape:'LINE', line:'DASHED' }, { name:'Context', shape:'LINE' } ];
        await t.render({ id:ID, mode:'STATIC', items:[ ...ALL, ...LINES ] },OPTIONS);
        const marks = await t.page.$$eval(`${ROOT} .ui-chart-legend-mark`,elements => elements.map(element =>
        {
            const svg = element.querySelector('svg'), point = [ ...svg.children ].find(child => !child.classList.contains('ui-chart-legend-line')), line = svg.querySelector('.ui-chart-legend-line');
            return { tag:point?.localName ?? '', fill:point ? getComputedStyle(point).fill : '', stroke:point ? getComputedStyle(point).stroke : '', dash:line ? getComputedStyle(line).strokeDasharray : '', width:Math.round(element.getBoundingClientRect().width) };
        }));
        const blue = await colourOf(t,'--c-chart-1'), surface = await colourOf(t,'--c-surface');
        t.equal(marks.slice(0,9).map(mark => mark.tag),[ 'rect', 'circle', 'polygon', 'polygon', 'rect', 'circle', 'polygon', 'polygon', 'path' ],'the nine point shapes');
        t.equal(marks.slice(0,4).map(mark => mark.fill),[ blue, blue, blue, blue ],'filled shapes in the colour');
        t.equal(marks.slice(4,8).map(mark => [ mark.fill, mark.stroke ]),[ [ surface, blue ], [ surface, blue ], [ surface, blue ], [ surface, blue ] ],'empty shapes: an outline in the colour, the surface inside');
        t.equal([ marks[8].fill, marks[8].stroke ],[ 'none', blue ],'the cross is stroked');
        t.equal(marks.slice(9).map(mark => [ mark.tag, mark.dash === 'none' ? 'solid' : mark.dash.includes('6') ? 'dashed' : 'dotted' ]),[ [ 'circle', 'solid' ], [ 'circle', 'dotted' ], [ '', 'dashed' ], [ '', 'solid' ] ],'line types: solid, dotted, dashed; LINE without a point');
        t.equal([ marks[9].width === marks[0].width, marks[12].width === marks[0].width ],[ true, true ],'with a line type in the legend every mark is as wide as a line mark (the names line up)');
    },
    'T-12':async t =>
    {
        const FOUR = [ 'Me', 'Anna', 'Bob', 'Carla' ].map(name => ( { name, color:'var(--c-chart-1)' } ));
        await t.render({ id:ID, items:FOUR, mode:'HIGHLIGHT', maxSelected:3, locked:[ 0 ], selected:[ 2 ] },OPTIONS);
        t.equal(( await items(t) ).map(item => [ item.pressed, item.disabled ]),[ [ 'true', 'true' ], [ 'false', null ], [ 'true', null ], [ 'false', null ] ],'the locked item is selected and disabled; the others can change');
        await t.page.click(`${ROOT} [data-index="0"]`,{ force:true });
        t.equal(( await t.calls('onSelectionChange') ).length,0,'a click on the locked item changes nothing');
        await t.page.click(`${ROOT} [data-index="1"]`);
        t.equal(( await items(t) ).map(item => [ item.pressed, item.disabled ]),[ [ 'true', 'true' ], [ 'true', null ], [ 'true', null ], [ 'false', 'true' ] ],'the locked item counts towards the maximum');
        await t.page.click(`${ROOT} [data-index="2"]`);
        await t.page.click(`${ROOT} [data-index="1"]`);
        t.equal(( await items(t) ).map(item => item.pressed),[ 'true', 'false', 'false', 'false' ],'the locked item stays when the others are unselected');
        await t.call('setSelected',[ 3 ]);
        t.equal(( await items(t) ).map(item => item.pressed),[ 'true', 'false', 'false', 'true' ],'setSelected keeps the locked item');
        await t.call('destroy');
        await t.render({ id:ID, items:FOUR, locked:[ 7 ] },OPTIONS);
        t.equal([ ( await messages(t,'warning','INVALID_OPTION') ).some(message => message.text.includes('locked')), ( await items(t) ).every(item => item.disabled === null) ],[ true, true ],'an invalid position: INVALID_OPTION, no locked item');
    },
    'T-13':async t =>
    {
        const SIX = [ 'A', 'B', 'C', 'D', 'E', 'F' ].map(name => ( { name, color:'var(--c-chart-1)' } ));
        await t.render({ id:ID, items:SIX, mode:'HIGHLIGHT', maxSelected:3, whenFull:'REPLACE_OLDEST', locked:[ 0 ], selected:[ 0, 2, 1 ] },OPTIONS);
        const pressed = async () => ( await items(t) ).filter(item => item.pressed === 'true').map(item => item.name);
        t.equal(( await items(t) ).filter(item => item.pressed === 'false').map(item => item.disabled),[ null, null, null ],'at the maximum the other buttons stay enabled');
        await t.page.click(`${ROOT} [data-index="4"]`);
        t.equal(await pressed(),[ 'A', 'C', 'E' ],'E replaces the oldest that is not locked (B, selected before C)');
        await t.page.click(`${ROOT} [data-index="5"]`);
        t.equal(await pressed(),[ 'A', 'E', 'F' ],'F replaces C, now the oldest');
        t.equal(( await t.calls('onSelectionChange') ).at(-1).args[0].selectedIndexes,[ 0, 4, 5 ],'reported');
        await t.call('destroy');
        await t.render({ id:ID, items:SIX, mode:'HIGHLIGHT', maxSelected:2, selected:[ 0, 1 ] },OPTIONS);
        t.equal(( await items(t) ).filter(item => item.pressed === 'false').every(item => item.disabled === 'true'),true,'BLOCK (default): the other buttons wait, disabled');
    },
    'T-14':async t =>
    {
        const MIXED = [ { name:'Team A', color:'var(--c-chart-1)', shape:'CIRCLE', line:'SOLID' }, { name:'Team B', color:'', shape:'LINE' }, { name:'Team C', color:'var(--c-chart-2)', shape:'SQUARE' } ];
        await t.render({ id:ID, items:MIXED, orientation:'VERTICAL', mode:'STATIC' },OPTIONS);
        t.equal(await t.page.$$eval(`${ROOT} .ui-chart-legend-item`,elements => { const names = elements.map(item => Math.round(item.querySelector('.ui-chart-legend-name').getBoundingClientRect().left)), ends = elements.map(item => Math.round(item.querySelector('.ui-chart-legend-mark svg').getBoundingClientRect().right)); return [ new Set(names).size, new Set(ends).size ]; }),[ 1, 1 ],'the names start at one line, the marks end at one line');
        t.equal(await t.page.$eval(ROOT,root => root.classList.contains('ui-chart-legend-has-lines')),true,'has-lines on the root');
    }
};
