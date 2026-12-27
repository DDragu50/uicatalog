// lineChartComponent.js
//
// COMPONENT COORDINATOR.
// A line chart on an AxesFrame. Every series is a line through the periods shown (a missing value breaks it); from its
// forecastFrom period on, a series is dashed and its points hollow.
// At most four series are emphasised (as many as colours in `colors`): each gets a slot, that is a colour and a point
// shape (1: circle, 2: triangle, 3: square, 4: diamond), kept while it stays emphasised; the user picks them in a
// ChartLegend (HIGHLIGHT mode, 1 to 4).
// The other series are thin grey context lines without points. A target is one number, one per period or given by
// ranges; the side that is good is tinted green and the other red, behind the lines (a target that changes is drawn
// as a dashed step). The AxesFrame shows the emphasised values of a period on hover and with the arrow keys; a Button
// shows all values as a Table.

import { mergeLineChartConfig, validateLineChartConfig, isLineChartSeries, normalizeLineChartSeries, normalizeLineChartHighlighted, normalizeLineChartTarget, LINE_CHART_MAX_HIGHLIGHTED } from './lineChartConfig.js';
import { buildLineChartHTML, linePath, pointShape, targetStepPath } from './lineChartHTML.js';
import { reportLineChartIssue } from './lineChartErrors.js';
import { CHART_COLORS } from '../../services/chartColors/chartColorsIndex.js';
import { renderAxesFrame } from '../axesFrame/axesFrameIndex.js';
import { renderChartLegend } from '../chartLegend/chartLegendIndex.js';
import { renderTable } from '../../common/table/tableIndex.js';
import { renderButton } from '../../common/button/buttonIndex.js';
import { resolveNumberLocale } from '../../services/numberFormat/numberFormatIndex.js';
import { watchSize } from '../../services/sizeWatcher/sizeWatcherIndex.js';

const SLOT_COLOURS = CHART_COLORS.slice(0,4);   // ChartColors: the first four of blue and gold alternating (without `colors`)
const SLOT_SHAPES = [ 'CIRCLE', 'TRIANGLE', 'SQUARE', 'DIAMOND' ];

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

// Renders a LineChart and returns its runtime instance, or null after a developer error.
export function renderLineChart( container, config, onHighlightChange, onRangeChange )
{
    if ( !container ) { reportLineChartIssue('CONTAINER_REQUIRED'); return null; }
    const merged = mergeLineChartConfig(config);
    if ( validateLineChartConfig(merged) ) { return null; }

    const id = merged.id;
    container.innerHTML = buildLineChartHTML(merged);
    const root = container.firstElementChild;
    const hosts = { frame:root.querySelector('.ui-line-chart-frame'), legend:root.querySelector('.ui-line-chart-legend'), view:root.querySelector('.ui-line-chart-view'), table:root.querySelector('.ui-line-chart-table') };
    const number = new Intl.NumberFormat(resolveNumberLocale(merged.locale),merged.format);
    const valueText = value => ( value === null || value === undefined ? '–' : `${merged.prefix}${number.format(value)}${merged.suffix}` );
    // How far a value is from its target, as a share of the target ("12%"; one decimal under 10%); '' with a target 0.
    const percentFormat = new Intl.NumberFormat(resolveNumberLocale(merged.locale),{ style:'percent', maximumFractionDigits:0 });
    const smallPercentFormat = new Intl.NumberFormat(resolveNumberLocale(merged.locale),{ style:'percent', maximumFractionDigits:1 });
    const distanceText = ( value, target ) =>
    {
        if ( target === 0 ) { return ''; }
        const share = Math.abs(value - target) / Math.abs(target);
        return ( share < 0.1 ? smallPercentFormat : percentFormat ).format(share);
    };
    // targets: the target of each category (a number or null), or null. slots: series position → slot (0–3) of the
    // emphasised series.
    const state = { series:merged.series, targets:merged.targets, slots:new Map(merged.highlighted.map(( index, slot ) => [ index, slot ])), tableShown:false };
    const parts = { frame:null, legend:null, view:null, table:null };
    let layout = null, instance = null;
    // The emphasised series at most: as many as colours in `colors` (four by default). Their colours are
    // written on the root as --ui-line-chart-slot-1 … -4 (`colors`, or the first four of ChartColors).
    const MAX = merged.colors?.length ?? LINE_CHART_MAX_HIGHLIGHTED;
    ( merged.colors ?? SLOT_COLOURS ).forEach(( token, slot ) => root.style.setProperty(`--ui-line-chart-slot-${slot + 1}`,`var(${token})`));
    const colourOf = slot => `var(--ui-line-chart-slot-${slot + 1})`;
    // The periods the chart shows (the table shows the same).
    const periodsShown = () => ( layout ? Array.from({ length:layout.last - layout.first + 1 },( _, step ) => layout.first + step) : merged.categories.map(( _, index ) => index) );

    const labelOf = index => layout?.labels[index] ?? String(merged.categories[index]);
    // A target that is the same number for every category is the AxesFrame's target line; otherwise the chart draws it.
    const constantTarget = () => ( state.targets && state.targets.every(value => value !== null && value === state.targets[0]) ? state.targets[0] : null );
    const range = () =>
    {
        const values = [ ...state.series.flatMap(item => item.values), ...( constantTarget() === null ? state.targets ?? [] : [] ) ].filter(value => value !== null);
        return values.length ? { min:Math.min(...values), max:Math.max(...values) } : { min:null, max:null };
    };
    const emphasised = () => [ ...state.slots.entries() ].sort(( a, b ) => a[1] - b[1]);
    const isForecast = ( item, index ) => item.forecastFrom !== null && index >= item.forecastFrom;

    // Gives each newly emphasised series the first free slot and frees the slots of the others.
    function assignSlots( indexes )
    {
        [ ...state.slots.keys() ].forEach(index => { if ( !indexes.includes(index) ) { state.slots.delete(index); } });
        indexes.forEach(index =>
        {
            if ( state.slots.has(index) ) { return; }
            const used = new Set(state.slots.values());
            state.slots.set(index,[ 0, 1, 2, 3 ].find(slot => !used.has(slot)));
        });
    }

    // Returns a line: solid up to the forecast, dashed from the last actual point on.
    function lineOf( item, points, classes )
    {
        if ( item.forecastFrom === null ) { return `<path class="ui-line-chart-line ${classes}" d="${linePath(points)}"/>`; }
        const actual = points.map(( point, position ) => ( layout.categories[position].index < item.forecastFrom ? point : null ));
        const forecast = points.map(( point, position ) => ( layout.categories[position].index >= item.forecastFrom - 1 ? point : null ));
        return `<path class="ui-line-chart-line ${classes}" d="${linePath(actual)}"/><path class="ui-line-chart-line ui-line-chart-forecast ${classes}" d="${linePath(forecast)}"/>`;
    }

    // Draws the step line of a target that changes (a constant target is the AxesFrame's target line).
    function drawTarget()
    {
        if ( !state.targets || constantTarget() !== null ) { return ''; }
        const bands = layout.categories.map(category => { const value = state.targets[category.index]; return value === null ? null : { left:category.x - layout.band / 2, right:category.x + layout.band / 2, y:layout.y(value) }; });
        return `<path class="ui-line-chart-target" d="${targetStepPath(bands)}"/>`;
    }

    // Draws the target, the context lines, then the emphasised lines and their points.
    function draw( next )
    {
        layout = next ?? layout;
        if ( !layout ) { return; }
        const marker = measure(root,'--chart-marker-size');
        const pointsOf = index => layout.categories.map(category => { const value = state.series[index].values[category.index]; return value === null ? null : { x:category.x, y:layout.y(value), index:category.index }; });
        let svg = drawTarget();
        state.series.forEach(( item, index ) => { if ( !state.slots.has(index) ) { svg += lineOf(item,pointsOf(index),'ui-line-chart-context'); } });
        emphasised().forEach(( [ index, slot ] ) =>
        {
            const item = state.series[index], points = pointsOf(index);
            svg += lineOf(item,points,`ui-line-chart-emphasis ui-line-chart-slot-${slot + 1}`);
            svg += points.filter(Boolean).map(point => pointShape(SLOT_SHAPES[slot],point.x,point.y,marker,`ui-line-chart-slot-${slot + 1}${isForecast(item,point.index) ? ' ui-line-chart-point-forecast' : ''}`)).join('');
        });
        layout.marks.innerHTML = svg;
    }

    // The details of a period: the emphasised series (colour and shape; with a target, "132, 10% above target"), the
    // forecast, the target (when it changes), and how many other series there are.
    function details( index )
    {
        const others = state.series.length - state.slots.size, target = state.targets?.[index] ?? null;
        const rows = emphasised().map(( [ position, slot ] ) =>
        {
            const item = state.series[position], value = item.values[index];
            const notes = [], measured = target !== null && value !== null && value !== target;
            if ( measured ) { notes.push(( value > target ? merged.texts.aboveTarget : merged.texts.belowTarget ).replace('{percent}',distanceText(value,target)).trim()); }
            if ( isForecast(item,index) ) { notes.push(merged.texts.forecast); }
            // a comma after the value when the distance to the target follows: "132, 10% above target"
            return { name:item.name, value:`${valueText(value)}${measured ? ',' : ''}`, note:notes.join(', '), color:colourOf(slot), shape:SLOT_SHAPES[slot] };
        });
        // The target row: a target that changes (a constant one is labelled on its line).
        if ( target !== null && constantTarget() === null ) { rows.push({ name:merged.texts.target, value:valueText(target), note:'', color:'', shape:'' }); }
        // anchor: the highest emphasised value of the period, so the box sits beside it.
        const values = emphasised().map(( [ position ] ) => state.series[position].values[index]).filter(value => value !== null);
        return { title:labelOf(index), anchor:values.length ? Math.max(...values) : null, more:others ? merged.texts.more.replace('{count}',others) : '', rows };
    }

    // The legend items: an emphasised series shows its colour and shape, the others a grey line.
    const legendItems = () => state.series.map(( item, index ) =>
    {
        if ( !state.slots.has(index) ) { return { name:item.name, color:'', shape:'LINE' }; }
        return { name:item.name, color:colourOf(state.slots.get(index)), shape:SLOT_SHAPES[state.slots.get(index)] };
    });
    function drawLegend()
    {
        parts.legend?.destroy();
        parts.legend = renderChartLegend(hosts.legend,{ ...merged.legend, id:`${id}-legend`, label:merged.texts.legend, mode:'HIGHLIGHT', maxSelected:MAX, selected:[ ...state.slots.keys() ], items:legendItems() },( change ) =>
        {
            assignSlots(change.selectedIndexes);
            parts.legend.setItems(legendItems());
            draw();
            if ( state.tableShown ) { drawTable(); }
            if ( typeof onHighlightChange === 'function' ) { onHighlightChange({ index:change.index, name:state.series[change.index].name, highlighted:change.selected, highlightedIndexes:emphasised().map(( [ index ] ) => index) },instance); }
        });
    }

    // The table of values: the period, the target, then one column per series (the emphasised ones first to stay
    // visible).
    function drawTable()
    {
        parts.table?.destroy();
        parts.table = null;
        if ( !state.tableShown ) { hosts.table.hidden = true; return; }
        hosts.table.hidden = false;
        const order = [ ...emphasised().map(( [ index ] ) => index), ...state.series.map(( _, index ) => index).filter(index => !state.slots.has(index)) ];
        const columns = [ { field:'period', label:merged.texts.period, width:'AUTO', priority:'ALWAYS', sortable:false } ];
        order.forEach(index => columns.push({ field:`s${index}`, label:state.series[index].name, type:'NUMBER', width:'AUTO', priority:'ALWAYS', sortable:false, format:value => valueText(value) }));
        if ( state.targets ) { columns.splice(1,0,{ field:'target', label:merged.texts.target, type:'NUMBER', width:'AUTO', priority:'ALWAYS', sortable:false, format:value => valueText(value) }); }
        parts.table = renderTable(hosts.table,{ id:`${id}-table`, label:merged.texts.table.replace('{title}',merged.title), displayMode:'SCROLL', narrowLayout:'SCROLL', fillHeight:true, rowNumbers:false, locale:merged.locale, columns,
            rows:periodsShown().map(index => ( { id:`p${index}`, period:labelOf(index) + ( order.some(position => state.slots.has(position) && isForecast(state.series[position],index)) ? ` (${merged.texts.forecast})` : '' ), target:state.targets?.[index] ?? null,
                ...Object.fromEntries(state.series.map(( item, position ) => [ `s${position}`, item.values[index] ])) } )) });
        if ( !parts.table ) { reportLineChartIssue('PART_FAILED',{ id, part:'Table' }); }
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
        root.classList.toggle('ui-line-chart-table-view',table);
        if ( side ) { root.classList.toggle('ui-line-chart-legend-side',!table); }
        parts.frame.setPlotHidden(table);
        root.style.blockSize = table ? `${state.height}px` : '';
        drawTable();
        drawView();
        if ( !table ) { fitLegend(); }
    }

    parts.frame = renderAxesFrame(hosts.frame,{ includeZero:false, ...merged.frame, id:`${id}-frame`, minValue:range().min, maxValue:range().max, target:constantTarget() },( change ) => { if ( typeof onRangeChange === 'function' ) { onRangeChange(change,instance); } });
    if ( !parts.frame ) { reportLineChartIssue('PART_FAILED',{ id, part:'AxesFrame' }); container.innerHTML = ''; return null; }

    // A VERTICAL legend sits beside the drawing: its items go in two columns when it is taller than the drawing.
    const side = String(merged.legend.orientation ?? '').toUpperCase() === 'VERTICAL';
    const fitLegend = () => { if ( side ) { parts.legend?.setMaxHeight(hosts.frame.offsetHeight); } };
    const stopSide = side ? watchSize(hosts.frame,fitLegend) : null;

    instance =
    {
        id,
        // Returns the chart block.
        getElement:() => root,
        // Replaces the series (the same rules as in the configuration); the first series is emphasised; invalid series are refused.
        setSeries:( series ) =>
        {
            if ( !isLineChartSeries(series,merged.categories.length) ) { reportLineChartIssue('INVALID_SERIES',{ id, action:'; the previous series stay' }); return; }
            state.series = normalizeLineChartSeries(id,series,merged.categories);
            state.slots = new Map([ [ 0, 0 ] ]);
            drawLegend();
            fitLegend();
            parts.frame.setValueRange(range().min,range().max);
            draw();
            drawTable();
        },
        // Changes or removes (null) the target: one number, one number (or null) per category, or ranges.
        setTarget:( target ) =>
        {
            state.targets = normalizeLineChartTarget(id,target,merged.categories);
            parts.frame.setTarget(constantTarget());
            parts.frame.setValueRange(range().min,range().max);
            draw();
            if ( state.tableShown ) { drawTable(); }
        },
        // Changes the emphasised series (1 to 4 positions, at most as many as colours); onHighlightChange does not fire.
        setHighlighted:( highlighted ) =>
        {
            const list = normalizeLineChartHighlighted(id,highlighted,state.series.length,emphasised().map(( [ index ] ) => index),MAX);
            assignSlots(list);
            parts.legend.setSelected(list);
            parts.legend.setItems(legendItems());
            draw();
            if ( state.tableShown ) { drawTable(); }
        },
        // Shows the table (true) or the chart (false), when tableView is true.
        showTable:( shown ) =>
        {
            if ( !merged.tableView ) { reportLineChartIssue('INVALID_OPTION',{ id, key:'showTable', value:String(shown), fallback:'the chart (tableView is false)' }); return; }
            setView(Boolean(shown));
        },
        // Destroys the parts, then clears the container.
        destroy:() => { stopSide?.(); Object.values(parts).forEach(part => part?.destroy()); container.innerHTML = ''; }
    };

    drawView();
    drawLegend();
    fitLegend();
    parts.frame.setDetails(details);
    parts.frame.observeLayout(draw);
    // The table follows the periods shown (the range bar stays in the table view).
    parts.frame.observeLayout(() => { if ( state.tableShown ) { drawTable(); } });
    return instance;
}
