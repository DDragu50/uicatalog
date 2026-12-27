// barChartComponent.js
//
// COMPONENT COORDINATOR.
// A vertical bar chart on an AxesFrame. Each period has one bar per shown series, side by side, of the chosen
// thickness; the column width (bars, gaps between them, space between periods) is passed to the AxesFrame as its
// slot width, so a thicker bar or more series show fewer periods (without scrolling). Up to 12 series, at most 4
// shown at once (as many as `colors`): each shown series has a slot, and the slot its colour (`colors`, or by default
// shades of one colour up to three series and two colours for four). With a target, each bar above it gets a star in
// its colour at the top of its period. With two series or more, a ChartLegend chooses the series shown
// (onSeriesToggle): TOGGLE (shown or hidden) when they all fit, HIGHLIGHT with more (a new one replaces the one shown
// longest; a pinned series always stays and takes the first colour). The AxesFrame shows the values of a period on
// hover and with the arrow keys; a Button shows the values as a Table.
// DEVIATION: one series; each bar starts at the target (zero without one) and goes up or down to its value, in the
// good colour on the good side (goodWhen) and the bad colour on the other; the details say how far above or below
// the target it is. The value axis then follows the values and the target (zero only when it is the baseline).

import { chartPalette, chartLevelColors } from '../../services/chartColors/chartColorsIndex.js';
import { mergeBarChartConfig, validateBarChartConfig, isBarChartSeries, normalizeBarChartSeries, normalizeBarChartTarget, normalizeBarChartEnum, normalizeBarChartHighlighted, BAR_CHART_THICKNESSES, BAR_CHART_MAX_SHOWN } from './barChartConfig.js';
import { buildBarChartHTML, buildBarChartBars, buildBarChartStars, targetStepPath } from './barChartHTML.js';
import { reportBarChartIssue } from './barChartErrors.js';
import { renderAxesFrame } from '../axesFrame/axesFrameIndex.js';
import { renderChartLegend } from '../chartLegend/chartLegendIndex.js';
import { renderTable } from '../../common/table/tableIndex.js';
import { renderButton } from '../../common/button/buttonIndex.js';
import { resolveNumberLocale } from '../../services/numberFormat/numberFormatIndex.js';
import { watchSize } from '../../services/sizeWatcher/sizeWatcherIndex.js';


// Returns the size of a design token in pixels, measured inside an element (so themes and overrides apply).
function measure( element, token )
{
    const probe = document.createElement('span');
    probe.style.cssText = `position:absolute;visibility:hidden;inline-size:var(${token});block-size:0`;
    element.appendChild(probe);
    const size = probe.getBoundingClientRect().width;
    probe.remove();
    return size;
}

// Renders a BarChart and returns its runtime instance, or null after a developer error.
export function renderBarChart( container, config, onSeriesToggle, onRangeChange )
{
    if ( !container ) { reportBarChartIssue('CONTAINER_REQUIRED'); return null; }
    const merged = mergeBarChartConfig(config);
    if ( validateBarChartConfig(merged) ) { return null; }

    const id = merged.id;
    container.innerHTML = buildBarChartHTML(merged);
    const root = container.firstElementChild;
    const hosts = { frame:root.querySelector('.ui-bar-chart-frame'), legend:root.querySelector('.ui-bar-chart-legend'), view:root.querySelector('.ui-bar-chart-view'), table:root.querySelector('.ui-bar-chart-table') };
    const number = new Intl.NumberFormat(resolveNumberLocale(merged.locale),merged.format);
    const valueText = value => ( value === null ? '–' : `${merged.prefix}${number.format(value)}${merged.suffix}` );
    const deviation = merged.variant === 'DEVIATION';
    // slots: series position → slot (0–3) of the series shown; shown: their positions, in series order (the bars).
    // targets: the target of each category (a number or null), or null.
    const state = { series:merged.series, targets:merged.targets, thickness:merged.thickness, slots:new Map(), shown:[], tableShown:false };
    const parts = { frame:null, legend:null, view:null, table:null };
    let layout = null, instance = null;
    // The periods the chart shows (the table shows the same).
    const periodsShown = () => ( layout ? Array.from({ length:layout.last - layout.first + 1 },( _, step ) => layout.first + step) : merged.categories.map(( _, index ) => index) );

    // The series shown: as many as colours (4 by default). With more series, the legend chooses them (HIGHLIGHT).
    const MAX = merged.colors ? merged.colors.length : BAR_CHART_MAX_SHOWN;
    const highlightMode = () => state.series.length > MAX;
    const pinned = () => ( merged.pinned !== null && merged.pinned < state.series.length ? merged.pinned : null );
    const withPinned = list => ( pinned() === null ? list : [ pinned(), ...list.filter(index => index !== pinned()) ].slice(0,MAX) );
    // Gives each newly shown series the first free slot and frees the slots of the others (a shown series keeps its colour).
    function assignSlots( indexes )
    {
        [ ...state.slots.keys() ].forEach(index => { if ( !indexes.includes(index) ) { state.slots.delete(index); } });
        indexes.forEach(index => { if ( !state.slots.has(index) ) { const used = new Set(state.slots.values()); state.slots.set(index,[ 0, 1, 2, 3 ].slice(0,MAX).find(slot => !used.has(slot))); } });
        state.shown = [ ...state.slots.keys() ].sort(( a, b ) => a - b);
    }
    // The slot colours: `colors`, or the default palette of ChartColors for the series shown at most (1–4): the blue
    // family for 1–3, two colours for 4. Written on the root as --ui-bar-chart-slot-1 … -4.
    function paintSlots()
    {
        const tokens = merged.colors ?? chartPalette(Math.min(MAX,Math.max(1,state.series.length)));
        tokens.forEach(( token, slot ) => root.style.setProperty(`--ui-bar-chart-slot-${slot + 1}`,`var(${token})`));
    }
    // All series fit: each keeps its own slot (its position); more: the highlighted ones, the pinned one first.
    function resetSlots( highlighted )
    {
        state.slots = new Map();
        if ( highlightMode() ) { assignSlots(withPinned(highlighted)); }
        else { state.series.forEach(( _, index ) => state.slots.set(index,index)); state.shown = state.series.map(( _, index ) => index); }
    }
    // DEVIATION with a level palette: the good side from a ChartColors source (its step 2), red's step 2 the bad side (near the default red),
    // as ChartColors checked them; written on the root as --ui-bar-chart-good and -bad.
    if ( deviation && merged.levelPalette )
    {
        const level = chartLevelColors(merged.levelPalette);
        root.style.setProperty('--ui-bar-chart-good',`var(${level.good[0]})`);
        root.style.setProperty('--ui-bar-chart-bad',`var(${level.bad[1]})`);
    }
    const colorOf = index => `var(--ui-bar-chart-slot-${state.slots.get(index) + 1})`;
    const colorClass = index => `ui-bar-chart-slot-${state.slots.get(index) + 1}`;
    const isNumber = value => typeof value === 'number' && Number.isFinite(value);
    const targetOf = index => state.targets?.[index] ?? null;
    // A target that is the same number for every category is the AxesFrame's target line; otherwise the chart draws it
    // as a dashed step (as in LineChart).
    const constantTarget = () => ( state.targets && state.targets.every(value => value !== null && value === state.targets[0]) ? state.targets[0] : null );
    // The value range; with a bar above the target, a twentieth more above the highest value, so its star fits over it
    // (a star that would still leave the drawing stops at its top).
    const range = () =>
    {
        const values = state.series.flatMap(item => item.values).filter(value => value !== null);
        if ( !values.length ) { return { min:null, max:null }; }
        const min = Math.min(...values), max = Math.max(...values);
        const changing = constantTarget() === null ? ( state.targets ?? [] ).filter(isNumber) : [];
        const above = !deviation && state.series.some(item => item.values.some(( value, index ) => value !== null && targetOf(index) !== null && value > targetOf(index)));
        const low = Math.min(min,...changing), high = Math.max(max,...changing);
        return { min:low, max:high + ( above ? ( high - Math.min(0,low) ) * 0.05 : 0 ) };
    };
    const labelOf = index => layout?.labels[index] ?? String(merged.categories[index]);

    // The width of one period: the bars of the shown series, the gaps between them and the space between periods.
    const sizes = () => ( { bar:measure(root,`--chart-bar-${state.thickness.toLowerCase()}`), gap:measure(root,'--chart-bar-gap'), group:measure(root,'--chart-group-gap'), star:measure(root,'--chart-star-size'), radius:measure(root,'--chart-bar-gap') } );
    const slotWidth = size => state.shown.length * size.bar + ( state.shown.length - 1 ) * size.gap + size.group;

    // DEVIATION: the baseline of the bars, and whether a value is on the good side.
    const base = index => targetOf(index) ?? 0;
    const isGood = ( value, index ) => ( merged.goodWhen === 'ABOVE' ? value >= base(index) : value <= base(index) );

    // The dashed step of a target that changes, over the bars (a constant target is the AxesFrame's line).
    const targetStep = () =>
    {
        if ( !state.targets || constantTarget() !== null ) { return ''; }
        const bands = layout.categories.map(category => { const value = state.targets[category.index]; return value === null ? null : { left:category.x - layout.band / 2, right:category.x + layout.band / 2, y:layout.y(value) }; });
        return `<path class="ui-bar-chart-target" d="${targetStepPath(bands)}"/>`;
    };

    // Draws the bars of the periods shown.
    function draw( next )
    {
        layout = next ?? layout;
        if ( !layout ) { return; }
        const size = sizes();
        if ( deviation )
        {
            const shapes = [];
            layout.categories.forEach(category =>
            {
                const value = state.series[0].values[category.index];
                if ( value !== null && value !== base(category.index) ) { shapes.push({ x:category.x - size.bar / 2, width:size.bar, y0:layout.y(base(category.index)), y1:layout.y(value), colorClass:isGood(value,category.index) ? 'ui-bar-chart-good' : 'ui-bar-chart-bad' }); }
            });
            layout.marks.innerHTML = buildBarChartBars(shapes,size.radius) + targetStep();
            return;
        }
        const groupWidth = slotWidth(size) - size.group;
        const shapes = [], stars = [];
        // A bar above the target: a star in its colour just over the bar (no wider than the bar, a bar gap between them).
        const starSize = Math.min(size.star,size.bar);
        const starY = value => Math.max(layout.plot.top + starSize / 2,layout.y(value) - size.gap - starSize / 2);
        layout.categories.forEach(category =>
        {
            let x = category.x - groupWidth / 2;
            state.shown.forEach(index =>
            {
                const value = state.series[index].values[category.index];
                if ( value !== null )
                {
                    shapes.push({ x, width:size.bar, y0:layout.baseline, y1:layout.y(value), colorClass:colorClass(index) });
                    if ( targetOf(category.index) !== null && value > targetOf(category.index) ) { stars.push({ x:x + size.bar / 2, y:starY(value), size:starSize, colorClass:colorClass(index) }); }
                }
                x += size.bar + size.gap;
            });
        });
        layout.marks.innerHTML = buildBarChartBars(shapes,size.radius) + targetStep() + buildBarChartStars(stars);
    }

    // How far a value is from its target, as a share of the target ("12%"; one decimal under 10%); '' with a target 0.
    const percentFormat = new Intl.NumberFormat(resolveNumberLocale(merged.locale),{ style:'percent', maximumFractionDigits:0 });
    const smallPercentFormat = new Intl.NumberFormat(resolveNumberLocale(merged.locale),{ style:'percent', maximumFractionDigits:1 });
    const distanceText = ( value, target ) =>
    {
        if ( target === 0 ) { return ''; }
        const share = Math.abs(value - target) / Math.abs(target);
        return ( share < 0.1 ? smallPercentFormat : percentFormat ).format(share);
    };
    // A row of the details, as in LineChart: "Italy $68,303, 14% above target" (a comma after the value when the
    // distance to the target follows); above the target, the star in the series' colour before the note (DEFAULT).
    const detailRow = ( name, value, index, color, star ) =>
    {
        const target = targetOf(index), measured = target !== null && value !== null && value !== target;
        const note = measured ? ( value > target ? merged.texts.aboveTarget : merged.texts.belowTarget ).replace('{percent}',distanceText(value,target)).trim() : '';
        return { name, value:`${valueText(value)}${measured ? ',' : ''}`, note, noteMark:star && measured && value > target ? 'STAR' : '', color, shape:'SQUARE' };
    };
    // The details of a period: one row per shown series (DEVIATION: the one series, in the good or bad colour), then
    // the target when it changes.
    const deviationDetails = index =>
    {
        const value = state.series[0].values[index];
        if ( value === null ) { return { title:labelOf(index), rows:[ { name:state.series[0].name, value:valueText(null), note:'', color:'', shape:'' } ] }; }
        const color = isGood(value,index) ? 'var(--ui-bar-chart-good, var(--c-chart-good-2))' : 'var(--ui-bar-chart-bad, var(--c-chart-bad-2))';
        return { title:labelOf(index), anchor:Math.max(value,base(index)), rows:[ detailRow(state.series[0].name,value,index,color,false), ...targetRow(index) ] };
    };
    // The target row of a period: a target that changes (a constant one is labelled on its line).
    const targetRow = index => ( targetOf(index) !== null && constantTarget() === null ? [ { name:merged.texts.target, value:valueText(targetOf(index)), note:'', color:'', shape:'' } ] : [] );
    // anchor: the highest value shown in the period, so the box sits beside the tallest bar.
    const highest = index => { const values = state.shown.map(series => state.series[series].values[index]).filter(value => value !== null); return values.length ? Math.max(...values) : null; };
    const details = index => ( deviation ? deviationDetails(index) : { title:labelOf(index), anchor:highest(index), rows:state.shown.map(series => detailRow(state.series[series].name,state.series[series].values[index],index,colorOf(series),true)).concat(targetRow(index)) } );

    // The table of values: the period, the target (with one), then one column per series.
    function drawTable()
    {
        parts.table?.destroy();
        parts.table = null;
        if ( !state.tableShown ) { hosts.table.hidden = true; return; }
        hosts.table.hidden = false;
        parts.table = renderTable(hosts.table,{ id:`${id}-table`, label:merged.texts.table.replace('{title}',merged.title), displayMode:'SCROLL', narrowLayout:'SCROLL', fillHeight:true, rowNumbers:false, locale:merged.locale,
            columns:[ { field:'period', label:merged.texts.period, width:'AUTO', priority:'ALWAYS', sortable:false }, ...( state.targets ? [ { field:'target', label:merged.texts.target, type:'NUMBER', width:'AUTO', priority:'ALWAYS', sortable:false, format:value => valueText(value) } ] : [] ), ...state.shown.map(index => ( { field:`s${index}`, label:state.series[index].name, type:'NUMBER', width:'AUTO', priority:'ALWAYS', sortable:false, format:value => valueText(value) } )) ],
            rows:periodsShown().map(index => ( { id:`p${index}`, period:labelOf(index), target:targetOf(index), ...Object.fromEntries(state.shown.map(position => [ `s${position}`, state.series[position].values[index] ])) } )) });
        if ( !parts.table ) { reportBarChartIssue('PART_FAILED',{ id, part:'Table' }); }
    }

    // The legend (two series or more). TOGGLE when all series fit: a click shows or hides one (each keeps its colour).
    // HIGHLIGHT with more: a click shows a series (the one shown longest goes when all colours are used, never the
    // pinned one, whose button is disabled) or hides it; the series not shown have an empty mark.
    const legendItems = () => state.series.map(( item, index ) => ( { name:item.name, color:state.slots.has(index) ? colorOf(index) : '', shape:'SQUARE' } ));
    function drawLegend()
    {
        parts.legend?.destroy();
        parts.legend = null;
        if ( state.series.length < 2 ) { return; }
        const highlight = highlightMode();
        parts.legend = renderChartLegend(hosts.legend,{ ...merged.legend, id:`${id}-legend`, label:highlight ? merged.texts.legendHighlight.replace('{count}',MAX) : merged.texts.legend,
            mode:highlight ? 'HIGHLIGHT' : 'TOGGLE', selected:state.shown, items:legendItems(),
            ...( highlight ? { maxSelected:MAX, whenFull:'REPLACE_OLDEST', locked:pinned() === null ? [] : [ pinned() ] } : {} ) },( change ) =>
        {
            if ( highlight ) { assignSlots(withPinned(change.selectedIndexes)); parts.legend.setItems(legendItems()); }
            else { state.shown = [ ...change.selectedIndexes ].sort(( a, b ) => a - b); }
            parts.frame.setSlotWidth(slotWidth(sizes()));
            draw();
            drawTable();
            if ( typeof onSeriesToggle === 'function' ) { onSeriesToggle({ index:change.index, name:state.series[change.index].name, visible:change.selected, visibleIndexes:[ ...state.shown ], mode:highlight ? 'HIGHLIGHT' : 'TOGGLE' },instance); }
        });
    }

    // The table Button (aria-expanded, aria-controls the table).
    function drawView()
    {
        parts.view?.destroy();
        parts.view = null;
        if ( !merged.tableView ) { return; }
        parts.view = renderButton(hosts.view,{ id:`${id}-view`, label:state.tableShown ? merged.texts.showChart : merged.texts.showTable, hierarchy:'TERTIARY' },() => setView(!state.tableShown));
        parts.view?.getElement().setAttribute('aria-expanded',String(state.tableShown));
        parts.view?.getElement().setAttribute('aria-controls',hosts.table.id);
    }

    // Shows the table (true) or the chart (false) in the same space: the table takes the height the chart had, and
    // scrolls inside it; the legend and the drawing (the title and the range bar stay) are hidden.
    function setView( table )
    {
        if ( table === state.tableShown ) { return; }
        if ( table ) { state.height = root.offsetHeight; }
        state.tableShown = table;
        root.classList.toggle('ui-bar-chart-table-view',table);
        if ( side ) { root.classList.toggle('ui-bar-chart-legend-side',!table); }
        parts.frame.setPlotHidden(table);
        root.style.blockSize = table ? `${state.height}px` : '';
        drawTable();
        drawView();
        if ( !table ) { fitLegend(); }
    }

    parts.frame = renderAxesFrame(hosts.frame,{ ...merged.frame, id:`${id}-frame`, minValue:range().min, maxValue:range().max, includeZero:!deviation || state.targets === null, target:constantTarget() },( change ) => { if ( typeof onRangeChange === 'function' ) { onRangeChange(change,instance); } });
    if ( !parts.frame ) { reportBarChartIssue('PART_FAILED',{ id, part:'AxesFrame' }); container.innerHTML = ''; return null; }

    // A VERTICAL legend sits beside the drawing: its items go in two columns when it is taller than the drawing.
    const side = String(merged.legend.orientation ?? '').toUpperCase() === 'VERTICAL';
    const fitLegend = () => { if ( side ) { parts.legend?.setMaxHeight(hosts.frame.offsetHeight); } };
    const stopSide = side ? watchSize(hosts.frame,fitLegend) : null;

    instance =
    {
        id,
        // Returns the chart block.
        getElement:() => root,
        // Replaces the series (the same rules as in the configuration); invalid series are refused.
        setSeries:( series ) =>
        {
            if ( !isBarChartSeries(series,merged.categories.length) ) { reportBarChartIssue('INVALID_SERIES',{ id, action:'; the previous series stay' }); return; }
            state.series = normalizeBarChartSeries(deviation ? series.slice(0,1) : series);
            resetSlots(state.series.map(( _, index ) => index).slice(0,MAX));
            paintSlots();
            drawLegend();
            fitLegend();
            parts.frame.setSlotWidth(slotWidth(sizes()));
            parts.frame.setValueRange(range().min,range().max);
            draw();
            drawTable();
        },
        // Changes the series shown (with more series than colours; 1 to as many positions as colours; a pinned series
        // stays, first); onSeriesToggle does not fire.
        setHighlighted:( highlighted ) =>
        {
            if ( !highlightMode() ) { reportBarChartIssue('INVALID_OPTION',{ id, key:'highlighted', value:JSON.stringify(highlighted), fallback:'all series (they all fit)' }); return; }
            assignSlots(withPinned(normalizeBarChartHighlighted(id,highlighted,state.series.length,state.shown,MAX)));
            drawLegend();
            fitLegend();
            parts.frame.setSlotWidth(slotWidth(sizes()));
            draw();
            drawTable();
        },
        // Changes or removes (null) the target: one number, one number (or null) per category, or ranges.
        setTarget:( target ) => { state.targets = normalizeBarChartTarget(id,target,merged.categories); parts.frame.setValueRange(range().min,range().max); parts.frame.setTarget(constantTarget()); draw(); if ( state.tableShown ) { drawTable(); } },
        // Changes the bar thickness (SLIM, MEDIUM, LARGE).
        setThickness:( thickness ) => { state.thickness = normalizeBarChartEnum(id,'thickness',thickness,BAR_CHART_THICKNESSES,state.thickness); parts.frame.setSlotWidth(slotWidth(sizes())); draw(); },
        // Shows the table (true) or the chart (false), when tableView is true.
        showTable:( shown ) =>
        {
            if ( !merged.tableView ) { reportBarChartIssue('INVALID_OPTION',{ id, key:'showTable', value:String(shown), fallback:'the chart (tableView is false)' }); return; }
            setView(Boolean(shown));
        },
        // Destroys the parts, then clears the container.
        destroy:() => { stopSide?.(); Object.values(parts).forEach(part => part?.destroy()); container.innerHTML = ''; }
    };

    resetSlots(merged.highlighted);
    paintSlots();
    drawView();
    drawLegend();
    fitLegend();
    parts.frame.setSlotWidth(slotWidth(sizes()));
    parts.frame.setDetails(details);
    parts.frame.observeLayout(draw);
    // The table follows the periods shown (the range bar stays in the table view).
    parts.frame.observeLayout(() => { if ( state.tableShown ) { drawTable(); } });
    return instance;
}
