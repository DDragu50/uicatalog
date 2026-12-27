// percentBarChartComponent.js
//
// COMPONENT COORDINATOR.
// A 100% stacked bar chart on an AxesFrame: every period has one bar of the full height, split into the shares of
// the shown series (bottom to top in their order), with a surface gap between parts. The app gives the values; the
// chart works out the shares (of the shown series). The value axis is 0–100 %. The column width (the bar and the
// space between periods) is passed to the AxesFrame as its slot width, so a thicker bar shows fewer periods. Colours:
// `colors` (one token per series), or the default palette of ChartColors (shades of one colour up to three series,
// two colours for four and five), written on the root as --ui-percent-bar-chart-slot-1 … -5. A ChartLegend shows or hides series
// (at least one stays); the values and shares show on hover and with the arrow keys, and in the table.

import { chartPalette } from '../../services/chartColors/chartColorsIndex.js';
import { mergePercentBarChartConfig, validatePercentBarChartConfig, isPercentBarChartSeries, normalizePercentBarChartSeries, normalizePercentBarChartEnum, PERCENT_BAR_CHART_THICKNESSES } from './percentBarChartConfig.js';
import { buildPercentBarChartHTML, buildPercentBarChartParts } from './percentBarChartHTML.js';
import { reportPercentBarChartIssue } from './percentBarChartErrors.js';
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

// Renders a PercentBarChart and returns its runtime instance, or null after a developer error.
export function renderPercentBarChart( container, config, onSeriesToggle, onRangeChange )
{
    if ( !container ) { reportPercentBarChartIssue('CONTAINER_REQUIRED'); return null; }
    const merged = mergePercentBarChartConfig(config);
    if ( validatePercentBarChartConfig(merged) ) { return null; }

    const id = merged.id;
    container.innerHTML = buildPercentBarChartHTML(merged);
    const root = container.firstElementChild;
    const hosts = { frame:root.querySelector('.ui-percent-bar-chart-frame'), legend:root.querySelector('.ui-percent-bar-chart-legend'), view:root.querySelector('.ui-percent-bar-chart-view'), table:root.querySelector('.ui-percent-bar-chart-table') };
    const locale = resolveNumberLocale(merged.locale);
    const number = new Intl.NumberFormat(locale,merged.format);
    const percent = new Intl.NumberFormat(locale,{ style:'percent', maximumFractionDigits:0 });
    const valueText = value => ( value === null ? '–' : `${merged.prefix}${number.format(value)}${merged.suffix}` );
    const state = { series:merged.series, thickness:merged.thickness, shown:merged.series.map(( _, index ) => index), tableShown:false };
    const parts = { frame:null, legend:null, view:null, table:null };
    let layout = null, instance = null;
    // The periods the chart shows (the table shows the same).
    const periodsShown = () => ( layout ? Array.from({ length:layout.last - layout.first + 1 },( _, step ) => layout.first + step) : merged.categories.map(( _, index ) => index) );

    // The series colours: `colors` when it has one for every series, otherwise the default palette of ChartColors for
    // the number of series (2–5: the blue family for 2–3, two colours for 4–5). Written on the root as slots.
    function paintSlots()
    {
        const count = state.series.length;
        if ( merged.colors && merged.colors.length < count ) { reportPercentBarChartIssue('INVALID_OPTION',{ id, key:'colors', value:`${merged.colors.length} colours for ${count} series`, fallback:'the default palette' }); }
        const tokens = merged.colors && merged.colors.length >= count ? merged.colors : chartPalette(count);
        tokens.slice(0,count).forEach(( token, slot ) => root.style.setProperty(`--ui-percent-bar-chart-slot-${slot + 1}`,`var(${token})`));
    }
    const colorOf = index => `var(--ui-percent-bar-chart-slot-${index + 1})`;
    const colorClass = index => `ui-percent-bar-chart-slot-${index + 1}`;
    const labelOf = index => layout?.labels[index] ?? String(merged.categories[index]);
    // The total of a period over the given series, and a value's share of it (null without a total).
    const totalOf = ( index, series ) => series.reduce(( sum, position ) => sum + ( state.series[position].values[index] ?? 0 ),0);
    const shareOf = ( index, position, series ) => { const total = totalOf(index,series); const value = state.series[position].values[index]; return total > 0 && value !== null ? value / total : null; };

    const sizes = () => ( { bar:measure(root,`--chart-bar-${state.thickness.toLowerCase()}`), gap:measure(root,'--chart-bar-gap'), group:measure(root,'--chart-group-gap') } );
    const slotWidth = size => size.bar + size.group;

    // Draws the stacked bars of the periods shown.
    function draw( next )
    {
        layout = next ?? layout;
        if ( !layout ) { return; }
        const size = sizes(), shapes = [];
        layout.categories.forEach(category =>
        {
            let bottom = layout.y(0);
            const full = layout.y(0) - layout.y(100);
            state.shown.forEach(position =>
            {
                const share = shareOf(category.index,position,state.shown);
                if ( !share ) { return; }
                const height = share * full;
                // The surface gap is taken from the top of every part but the highest.
                const top = bottom - height;
                shapes.push({ x:category.x - size.bar / 2, width:size.bar, top:top + ( top - layout.y(100) > 0.5 ? size.gap : 0 ), height:Math.max(0,height - ( top - layout.y(100) > 0.5 ? size.gap : 0 )), colorClass:colorClass(position) });
                bottom = top;
            });
        });
        layout.marks.innerHTML = buildPercentBarChartParts(shapes);
    }

    // The details of a period: the parts from top to bottom, each with its value and its share.
    const details = index => ( { title:labelOf(index), rows:[ ...state.shown ].reverse().map(position =>
    {
        const share = shareOf(index,position,state.shown);
        return { name:state.series[position].name, value:valueText(state.series[position].values[index]), note:share === null ? '' : percent.format(share), color:colorOf(position), shape:'SQUARE' };
    }) } );

    // The table of values: the period, one column per series ("1,240 (62%)", over all series) and the total.
    function drawTable()
    {
        parts.table?.destroy();
        parts.table = null;
        if ( !state.tableShown ) { hosts.table.hidden = true; return; }
        hosts.table.hidden = false;
        const all = state.shown;
        parts.table = renderTable(hosts.table,{ id:`${id}-table`, label:merged.texts.table.replace('{title}',merged.title), displayMode:'SCROLL', narrowLayout:'SCROLL', fillHeight:true, rowNumbers:false, locale:merged.locale,
            columns:[ { field:'period', label:merged.texts.period, width:'AUTO', priority:'ALWAYS', sortable:false },
                ...all.map(position => ( { field:`s${position}`, label:state.series[position].name, type:'NUMBER', width:'AUTO', priority:'ALWAYS', sortable:false, format:( value, row ) => { const share = shareOf(row.index,position,all); return share === null ? valueText(value) : `${valueText(value)} (${percent.format(share)})`; } } )),
                { field:'total', label:merged.texts.total, type:'NUMBER', width:'AUTO', priority:'ALWAYS', sortable:false, format:value => valueText(value) } ],
            rows:periodsShown().map(index => ( { id:`p${index}`, index, period:labelOf(index), total:totalOf(index,all), ...Object.fromEntries(all.map(position => [ `s${position}`, state.series[position].values[index] ])) } )) });
        if ( !parts.table ) { reportPercentBarChartIssue('PART_FAILED',{ id, part:'Table' }); }
    }

    // The legend: shows or hides series; the shares are of the shown series.
    function drawLegend()
    {
        parts.legend?.destroy();
        parts.legend = renderChartLegend(hosts.legend,{ ...merged.legend, id:`${id}-legend`, label:merged.texts.legend, mode:'TOGGLE', selected:state.shown, items:state.series.map(( item, index ) => ( { name:item.name, color:colorOf(index), shape:'SQUARE' } )) },( change ) =>
        {
            state.shown = change.selectedIndexes;
            draw();
            if ( typeof onSeriesToggle === 'function' ) { onSeriesToggle({ index:change.index, name:state.series[change.index].name, visible:change.selected, visibleIndexes:[ ...state.shown ] },instance); }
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
        root.classList.toggle('ui-percent-bar-chart-table-view',table);
        if ( side ) { root.classList.toggle('ui-percent-bar-chart-legend-side',!table); }
        parts.frame.setPlotHidden(table);
        root.style.blockSize = table ? `${state.height}px` : '';
        drawTable();
        drawView();
        if ( !table ) { fitLegend(); }
    }

    parts.frame = renderAxesFrame(hosts.frame,{ ...merged.frame, id:`${id}-frame`, minValue:0, maxValue:100, includeZero:true, suffix:'%', format:{ maximumFractionDigits:0 } },( change ) => { if ( typeof onRangeChange === 'function' ) { onRangeChange(change,instance); } });
    if ( !parts.frame ) { reportPercentBarChartIssue('PART_FAILED',{ id, part:'AxesFrame' }); container.innerHTML = ''; return null; }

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
            if ( !isPercentBarChartSeries(series,merged.categories.length) ) { reportPercentBarChartIssue('INVALID_SERIES',{ id, action:'; the previous series stay' }); return; }
            state.series = normalizePercentBarChartSeries(series);
            state.shown = state.series.map(( _, index ) => index);
            paintSlots();
            drawLegend();
            fitLegend();
            draw();
            drawTable();
        },
        // Changes the bar thickness (SLIM, MEDIUM, LARGE).
        setThickness:( thickness ) => { state.thickness = normalizePercentBarChartEnum(id,'thickness',thickness,PERCENT_BAR_CHART_THICKNESSES,state.thickness); parts.frame.setSlotWidth(slotWidth(sizes())); draw(); },
        // Shows (true) or hides (false) the table of values and shares.
        showTable:( shown ) =>
        {
            if ( !merged.tableView ) { reportPercentBarChartIssue('INVALID_OPTION',{ id, key:'showTable', value:String(shown), fallback:'the chart (tableView is false)' }); return; }
            setView(Boolean(shown));
        },
        // Destroys the parts, then clears the container.
        destroy:() => { stopSide?.(); Object.values(parts).forEach(part => part?.destroy()); container.innerHTML = ''; }
    };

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
