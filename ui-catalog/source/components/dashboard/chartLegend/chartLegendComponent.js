// chartLegendComponent.js
//
// COMPONENT COORDINATOR.
// The legend of a chart: one toggle button per series (TOGGLE, HIGHLIGHT), or a list that only names the colours
// (STATIC). A click selects or unselects an item, within the limits: at least one item stays selected, at most
// maxSelected are selected (the other items wait, aria-disabled, until one is unselected). With maxSelected 1, a click
// on another item moves the selection to it. Locked items stay selected (aria-disabled). The chart reacts to onSelectionChange and may change the items' look with
// setItems() (e.g. the colour and shape of an emphasised line).
// A selected item shows its mark in its colour, an unselected one a thin grey line (MARK); CHIP adds a border and a
// check to the selected items. HORIZONTAL: rows that wrap. VERTICAL: one item per line, in two columns when one column
// would be taller than the height given with setMaxHeight() (the chart's drawing). Names longer than maxLabelLength are
// cut with "…"; the full name shows in a Tooltip (loaded only then) and is read by screen readers.

import { withLocked, mergeChartLegendConfig, validateChartLegendConfig, isChartLegendItems, normalizeChartLegendItems, normalizeChartLegendSelection } from './chartLegendConfig.js';
import { buildChartLegendHTML, buildChartLegendItems } from './chartLegendHTML.js';
import { reportChartLegendIssue } from './chartLegendErrors.js';

// Loads the Tooltip for the cut names (elements with data-tooltip), in a host after the legend; returns a promise of it.
function loadTooltip( container, root, id )
{
    const host = document.createElement('div');
    host.className = 'ui-chart-legend-tooltip-host';
    container.appendChild(host);
    return import('../../common/tooltip/tooltipIndex.js').then(( { renderTooltip } ) =>
    {
        if ( !host.isConnected ) { return null; }
        return renderTooltip(host,{ id:`${id}-tooltip`, targets:{ within:root, selector:'[data-tooltip]', text:element => element.getAttribute('data-tooltip') }, showDelayMs:200 });
    });
}

// Renders a ChartLegend and returns its runtime instance, or null after a developer error.
export function renderChartLegend( container, config, onSelectionChange )
{
    if ( !container ) { reportChartLegendIssue('CONTAINER_REQUIRED'); return null; }
    const merged = mergeChartLegendConfig(config);
    if ( validateChartLegendConfig(merged) ) { return null; }

    container.innerHTML = buildChartLegendHTML(merged);
    const root = container.firstElementChild;
    const interactive = merged.mode !== 'STATIC';
    // maxHeight: VERTICAL, the height above which the items go in two columns (null: one column).
    // order: the selected items in the order they were selected (the oldest first), for whenFull REPLACE_OLDEST.
    const state = { items:merged.items, selected:[ ...merged.selected ], order:[ ...merged.selected ], max:merged.maxSelected, maxHeight:null };
    const replacing = merged.whenFull === 'REPLACE_OLDEST' && merged.maxSelected > 1;
    let tooltip = null;

    // VERTICAL: one column, or two (filled top to bottom) when one column is taller than maxHeight.
    function fitColumns()
    {
        if ( merged.orientation !== 'VERTICAL' ) { return; }
        root.classList.remove('ui-chart-legend-two-columns');
        root.style.removeProperty('grid-template-rows');
        const count = state.items.length;
        if ( state.maxHeight && count > 1 && root.scrollHeight > state.maxHeight )
        {
            root.classList.add('ui-chart-legend-two-columns');
            root.style.gridTemplateRows = `repeat(${Math.ceil(count / 2)}, auto)`;
        }
    }

    // Writes the items and their limits.
    function draw()
    {
        const focused = document.activeElement?.closest?.('.ui-chart-legend-item')?.dataset.index;
        root.innerHTML = buildChartLegendItems(state.items,state.selected,merged);
        // With any line mark, every mark takes the width of a line mark, its drawing at the end: the names line up.
        root.classList.toggle('ui-chart-legend-has-lines',state.items.some(item => item.line));
        if ( !tooltip && root.querySelector('[data-tooltip]') ) { tooltip = loadTooltip(container,root,merged.id); }
        fitColumns();
        if ( !interactive ) { return; }
        root.querySelectorAll('.ui-chart-legend-item').forEach(button =>
        {
            const index = Number(button.dataset.index), on = state.selected.includes(index);
            const locked = merged.locked.includes(index);
            if ( locked || ( on && state.selected.length === 1 ) || ( !on && !replacing && ( state.max > 1 ? state.selected.length >= state.max : merged.locked.length > 0 ) ) ) { button.setAttribute('aria-disabled','true'); }
            if ( locked ) { button.classList.add('ui-chart-legend-locked'); }
        });
        if ( focused !== undefined && root.contains(document.activeElement) === false ) { root.querySelector(`[data-index="${focused}"]`)?.focus(); }
    }

    root.addEventListener('click',event =>
    {
        const button = event.target.closest('button.ui-chart-legend-item');
        if ( !interactive || !button || button.getAttribute('aria-disabled') === 'true' ) { return; }
        const index = Number(button.dataset.index);
        const on = !state.selected.includes(index);
        if ( state.max === 1 ) { state.order = [ index ]; }
        else if ( !on ) { state.order = state.order.filter(item => item !== index); }
        else
        {
            // At the maximum (REPLACE_OLDEST): the oldest selected item that is not locked makes room.
            if ( state.order.length >= state.max ) { const oldest = state.order.find(item => !merged.locked.includes(item)); state.order = state.order.filter(item => item !== oldest); }
            state.order = [ ...state.order, index ];
        }
        state.selected = [ ...state.order ].sort(( a, b ) => a - b);
        draw();
        if ( typeof onSelectionChange === 'function' ) { onSelectionChange({ index, selected:on, selectedIndexes:[ ...state.selected ] },instance); }
    });

    const instance =
    {
        id:merged.id,
        // Returns the legend element.
        getElement:() => root,
        // Returns the selected positions.
        getSelected:() => [ ...state.selected ],
        // Changes the selection (onSelectionChange does not fire); an invalid one is reported and the current one stays.
        setSelected:( selected ) => { if ( !interactive ) { return; } state.selected = withLocked(normalizeChartLegendSelection(merged.id,selected,state.items.length,state.max,state.selected),merged.locked,state.max); state.order = [ ...state.selected ]; draw(); },
        // Replaces the items (same number of items: names, colours, shapes); an invalid list is refused.
        setItems:( items ) =>
        {
            if ( !isChartLegendItems(items) || items.length !== state.items.length ) { reportChartLegendIssue('ITEMS_REQUIRED',{ id:merged.id, action:' with as many items as before; the items stay' }); return; }
            state.items = normalizeChartLegendItems(merged.id,items);
            draw();
        },
        // VERTICAL: the height (pixels) above which the items go in two columns, e.g. the chart's drawing; null: one column.
        setMaxHeight:( height ) =>
        {
            const next = Number.isFinite(height) && height > 0 ? Math.round(height) : null;
            if ( next === state.maxHeight ) { return; }
            state.maxHeight = next;
            fitColumns();
        },
        // Destroys the Tooltip, then clears the container.
        destroy:() => { tooltip?.then(part => part?.destroy()); container.innerHTML = ''; }
    };

    draw();
    return instance;
}
