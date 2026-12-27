// pieChartComponent.js
//
// COMPONENT COORDINATOR.
// The shares of a whole as a pie or a donut. The items are sorted from the largest; with more than six, the five
// largest keep their slices and the rest are added into "Other", a slice like the others. Slices start at the top and
// run clockwise, set apart by a surface gap. Colours: shades of one colour up to three slices, two colours for four to
// six, or the consumer's. Every slice, "Other" too, takes its colour by size: with the shades of one colour (one
// ChartColors gradient, or the default shades) the lightest goes to the largest slice and the darkest to the smallest
// (measured in the current theme, again when the theme changes); with a mix the colours go in their order from the
// largest, the order ChartColors checked for colour-blind vision. The ChartLegend names each slice with its share and hides or shows it (the shares are then of the slices
// shown). The donut shows the total in its centre. A slice's details show on hover and with the arrow keys
// (announced); a Button shows all items as a Table.

import { pieChartLegendPlace, mergePieChartConfig, validatePieChartConfig, isPieChartItems, normalizePieChartItems, normalizePieChartEnum, PIE_CHART_VIEWS, PIE_CHART_MAX_SLICES } from './pieChartConfig.js';
import { buildPieChartHTML, buildPieChartSlices, buildPieChartDetails, CENTRE, OUTER, INNER } from './pieChartHTML.js';
import { reportPieChartIssue } from './pieChartErrors.js';
import { CHART_MONO_COLORS, CHART_COLORS, CHART_GRADIENTS } from '../../services/chartColors/chartColorsIndex.js';
import { renderChartLegend } from '../chartLegend/chartLegendIndex.js';
import { renderTable } from '../../common/table/tableIndex.js';
import { renderButton } from '../../common/button/buttonIndex.js';
import { resolveNumberLocale } from '../../services/numberFormat/numberFormatIndex.js';
import { watchSize } from '../../services/sizeWatcher/sizeWatcherIndex.js';

// Returns the size of a design token in pixels, measured inside an element.
function measure( element, token )
{
    const probe = document.createElement('span');
    probe.style.cssText = `position:absolute;visibility:hidden;inline-size:var(${token});block-size:0`;
    element.appendChild(probe);
    const size = probe.getBoundingClientRect().width;
    probe.remove();
    return size;
}

// Returns the relative luminance of a colour token as the page shows it inside an element, or null when it cannot be read.
function luminanceOf( element, token )
{
    const probe = document.createElement('span');
    probe.style.cssText = `position:absolute;visibility:hidden;color:var(${token})`;
    element.appendChild(probe);
    const shown = getComputedStyle(probe).color;
    probe.remove();
    const rgb = shown.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/), srgb = shown.match(/^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
    const channels = rgb ? rgb.slice(1,4).map(value => Number(value) / 255) : srgb ? srgb.slice(1,4).map(Number) : null;
    if ( !channels || channels.some(value => !Number.isFinite(value)) ) { return null; }
    const [ r, g, b ] = channels.map(c => ( c <= 0.04045 ? c / 12.92 : ( ( c + 0.055 ) / 1.055 ) ** 2.4 ));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Returns the slices: the items from the largest, at most as many as colours (six by default: the five largest and
// "Other").
function slicesOf( items, otherName, max = PIE_CHART_MAX_SLICES )
{
    const sorted = items.map(( item, index ) => ( { ...item, index } )).sort(( a, b ) => b.value - a.value);
    if ( sorted.length <= max ) { return sorted.map(item => ( { name:item.name, value:item.value, members:null } )); }
    const rest = sorted.slice(max - 1);
    return [ ...sorted.slice(0,max - 1).map(item => ( { name:item.name, value:item.value, members:null } )), { name:otherName, value:rest.reduce(( sum, item ) => sum + item.value,0), members:rest } ];
}

// Renders a PieChart and returns its runtime instance, or null after a developer error.
export function renderPieChart( container, config, onSliceToggle )
{
    if ( !container ) { reportPieChartIssue('CONTAINER_REQUIRED'); return null; }
    const merged = mergePieChartConfig(config);
    if ( validatePieChartConfig(merged) ) { return null; }

    const id = merged.id, texts = merged.texts;
    container.innerHTML = buildPieChartHTML(merged);
    const root = container.firstElementChild;
    const find = name => root.querySelector(`.ui-pie-chart-${name}`);
    const hosts = { svg:find('svg'), plot:find('plot'), centre:find('centre'), details:find('details'), announcer:find('announcer'), legend:find('legend'), view:find('view'), table:find('table') };
    const locale = resolveNumberLocale(merged.locale);
    const number = new Intl.NumberFormat(locale,merged.format), percent = new Intl.NumberFormat(locale,{ style:'percent', maximumFractionDigits:1 });
    const valueText = value => `${merged.prefix}${number.format(value)}${merged.suffix}`;
    const state = { items:merged.items, view:merged.view, slices:slicesOf(merged.items,texts.other,merged.colors?.length ?? PIE_CHART_MAX_SLICES), shown:null, active:null, tableShown:false };
    state.shown = state.slices.map(( _, index ) => index);
    const parts = { legend:null, view:null, table:null };
    const place = pieChartLegendPlace(merged.legend.position);
    let instance = null;

    // The slice colours: --ui-pie-chart-slot-1…6 on the root (slices and legend), from `colors`, or by default the
    // three blues (up to three slices) or the six chart colours. "Other" is a slice like the others: every slice takes
    // its colour by size (equal values keep their order). Shades of one colour (the default shades, or every token from
    // one ChartColors gradient) are ranked by lightness in the current theme, the lightest on the largest slice; a mix
    // keeps its order, the first colour on the largest slice, because ranking a mix by lightness would put colours of
    // the same lightness side by side. Colours that cannot be read keep the given order.
    function setColors()
    {
        const tokens = ( merged.colors ?? ( state.slices.length <= 3 ? CHART_MONO_COLORS : CHART_COLORS ) ).slice(0,state.slices.length);
        const shades = merged.colors ? Object.values(CHART_GRADIENTS).some(steps => tokens.every(token => steps.includes(token))) : state.slices.length <= 3;
        const light = shades ? tokens.map(token => luminanceOf(root,token)) : [];
        const lightest = tokens.map(( _, index ) => index);
        if ( shades && light.every(value => value !== null) ) { lightest.sort(( a, b ) => light[b] - light[a] || a - b); }
        const largest = state.slices.map(( _, index ) => index).sort(( a, b ) => state.slices[b].value - state.slices[a].value || a - b);
        largest.forEach(( slice, rank ) => root.style.setProperty(`--ui-pie-chart-slot-${slice + 1}`,`var(${tokens[lightest[rank]]})`));
    }
    const colorToken = index => `--ui-pie-chart-slot-${index + 1}`;
    const colorClass = index => `ui-pie-chart-slot-${index + 1}`;
    // The theme can change the colours' lightness (the dark theme turns the steps around): rank them again.
    const themeObserver = typeof MutationObserver === 'function' ? new MutationObserver(() => setColors()) : null;
    themeObserver?.observe(document.documentElement,{ attributes:true, attributeFilter:[ 'data-theme', 'class' ] });
    const darkScheme = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
    darkScheme?.addEventListener?.('change',setColors);
    const shownTotal = () => state.shown.reduce(( sum, index ) => sum + state.slices[index].value,0);
    const shareOf = index => ( shownTotal() > 0 && state.shown.includes(index) ? state.slices[index].value / shownTotal() : 0 );

    // The angles of the shown slices: [ { index, a0, a1 } ], clockwise from the top.
    function angles()
    {
        let start = 0;
        return state.shown.map(index => { const a0 = start; start += shareOf(index) * Math.PI * 2; return { index, a0, a1:start }; });
    }

    // Draws the slices and the donut's centre.
    function draw()
    {
        setColors();
        const inner = state.view === 'DONUT' ? INNER : 0;
        hosts.svg.innerHTML = buildPieChartSlices(angles().map(slice => ( { ...slice, colorClass:colorClass(slice.index), active:slice.index === state.active } )),inner);
        root.classList.remove('ui-pie-chart-pie','ui-pie-chart-donut');
        root.classList.add(`ui-pie-chart-${state.view.toLowerCase()}`);
        hosts.centre.innerHTML = state.view === 'DONUT' && merged.showTotal ? `<span class="ui-pie-chart-total">${valueText(shownTotal()).replace(/&/g,'&amp;').replace(/</g,'&lt;')}</span><span class="ui-pie-chart-total-label">${texts.total.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</span>` : '';
    }

    // The details of a slice (and the members of "Other").
    function details( index )
    {
        const slice = state.slices[index];
        const rows = [ { name:texts.value, value:valueText(slice.value), note:percent.format(shareOf(index)) } ];
        const members = slice.members ?? [];
        members.slice(0,5).forEach(member => rows.push({ name:member.name, value:valueText(member.value), note:'' }));
        return { title:slice.name, rows, more:members.length > 5 ? texts.more.replace('{count}',members.length - 5) : '' };
    }
    // Places the details box beside a point of the drawing (x, y in pixels from the drawing's top left): on the side the
    // point faces (right of the centre: to its right; left: to its left), centred on the point's height, kept inside the
    // figure across and inside the drawing up and down.
    function placeDetails( x, y, centre )
    {
        const plot = hosts.plot.getBoundingClientRect(), figure = root.getBoundingClientRect();
        const width = hosts.details.offsetWidth, height = hosts.details.offsetHeight, gap = measure(root,'--space-sm-2');
        const minLeft = figure.left - plot.left, maxLeft = figure.right - plot.left - width;
        let left = x >= centre ? x + gap : x - gap - width;
        if ( left > maxLeft ) { left = x - gap - width; }
        if ( left < minLeft ) { left = Math.min(maxLeft,x + gap); }
        left = Math.max(minLeft,Math.min(maxLeft,left));
        const top = Math.max(0,Math.min(y - height / 2,plot.height - height));
        hosts.details.style.insetInlineStart = `${Math.round(left)}px`;
        hosts.details.style.insetBlockStart = `${Math.round(top)}px`;
    }
    function show( index, announce )
    {
        state.active = index;
        draw();
        const content = details(index);
        hosts.details.innerHTML = buildPieChartDetails(content);
        hosts.details.hidden = false;
        // Just outside the middle of the slice's outer edge.
        const slice = angles().find(item => item.index === index);
        if ( slice )
        {
            const scale = hosts.svg.getBoundingClientRect().width / 200, middle = ( slice.a0 + slice.a1 ) / 2;
            placeDetails(( CENTRE + OUTER * Math.sin(middle) ) * scale,( CENTRE - OUTER * Math.cos(middle) ) * scale,CENTRE * scale);
        }
        if ( announce ) { hosts.announcer.textContent = `${content.title}: ${valueText(state.slices[index].value)}, ${percent.format(shareOf(index))}`; }
    }
    function hide() { state.active = null; hosts.details.hidden = true; draw(); }

    // Hover: the slice under the pointer (the angle from the centre; nothing outside the ring).
    hosts.svg.addEventListener('pointermove',event =>
    {
        const box = hosts.svg.getBoundingClientRect(), scale = 200 / box.width;
        const x = ( event.clientX - box.left ) * scale - CENTRE, y = ( event.clientY - box.top ) * scale - CENTRE, r = Math.hypot(x,y);
        if ( r > OUTER || ( state.view === 'DONUT' && r < INNER ) ) { if ( state.active !== null ) { hide(); } return; }
        const a = ( Math.atan2(x,-y) + Math.PI * 2 ) % ( Math.PI * 2 );
        const slice = angles().find(item => a >= item.a0 && a < item.a1);
        if ( slice && slice.index !== state.active ) { show(slice.index,false); }
    });
    hosts.svg.addEventListener('pointerleave',() => { if ( document.activeElement !== hosts.plot ) { hide(); } });
    // Keyboard: the arrow keys move from slice to slice (clockwise with Right and Down).
    hosts.plot.addEventListener('focus',() => show(state.active ?? state.shown[0],true));
    hosts.plot.addEventListener('blur',hide);
    hosts.plot.addEventListener('keydown',event =>
    {
        const step = { ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1 }[event.key];
        if ( event.key === 'Escape' ) { hide(); return; }
        if ( !step ) { return; }
        event.preventDefault();
        const position = state.shown.indexOf(state.active ?? state.shown[0]);
        show(state.shown[( position + step + state.shown.length ) % state.shown.length],true);
    });

    // A name in the legend under the pointer or with the keyboard focus: its slice is highlighted with its details, as
    // when the slice itself is hovered (a hidden slice shows nothing).
    const legendIndex = event => { const item = event.target.closest?.('[data-index]'); return item && hosts.legend.contains(item) ? Number(item.dataset.index) : null; };
    const legendShow = event => { const index = legendIndex(event); if ( index !== null && state.shown.includes(index) ) { if ( index !== state.active ) { show(index,false); } } else if ( state.active !== null ) { hide(); } };
    hosts.legend.addEventListener('pointerover',legendShow);
    hosts.legend.addEventListener('focusin',legendShow);
    hosts.legend.addEventListener('pointerleave',() => { if ( document.activeElement !== hosts.plot && !hosts.legend.contains(document.activeElement) ) { hide(); } });
    hosts.legend.addEventListener('focusout',event => { if ( !hosts.legend.contains(event.relatedTarget) ) { hide(); } });

    // The legend: every slice with its share; hides or shows slices.
    const legendItems = () => state.slices.map(( slice, index ) => ( { name:state.shown.includes(index) ? `${slice.name} ${percent.format(shareOf(index))}` : slice.name, color:`var(${colorToken(index)})`, shape:'SQUARE' } ));
    function drawLegend()
    {
        parts.legend?.destroy();
        const look = { selectionStyle:merged.legend.selectionStyle, maxLabelLength:merged.legend.maxLabelLength, orientation:place.beside ? 'VERTICAL' : 'HORIZONTAL' };
        parts.legend = renderChartLegend(hosts.legend,{ ...Object.fromEntries(Object.entries(look).filter(( [ , value ] ) => value !== undefined)), id:`${id}-legend`, label:texts.legend, mode:'TOGGLE', selected:state.shown, items:legendItems() },( change ) =>
        {
            state.shown = change.selectedIndexes;
            parts.legend.setItems(legendItems());
            if ( state.active !== null && !state.shown.includes(state.active) ) { hide(); } else { draw(); }
            if ( typeof onSliceToggle === 'function' ) { onSliceToggle({ index:change.index, name:state.slices[change.index].name, visible:change.selected, visibleIndexes:[ ...state.shown ] },instance); }
        });
        if ( !parts.legend ) { reportPieChartIssue('PART_FAILED',{ id, part:'ChartLegend' }); }
    }

    // The table: every item (also those in "Other"), from the largest, with its share of the whole.
    function drawTable()
    {
        parts.table?.destroy();
        parts.table = null;
        if ( !state.tableShown ) { hosts.table.hidden = true; return; }
        hosts.table.hidden = false;
        // The items of the slices shown ("Other" listed by its items), largest first; shares of the shown total.
        const items = state.shown.flatMap(index => state.slices[index].members ?? [ state.slices[index] ]).sort(( a, b ) => b.value - a.value);
        const total = items.reduce(( sum, item ) => sum + item.value,0);
        parts.table = renderTable(hosts.table,{ id:`${id}-table`, label:texts.table.replace('{title}',merged.title), displayMode:'SCROLL', narrowLayout:'SCROLL', fillHeight:true, rowNumbers:false, locale:merged.locale,
            columns:[ { field:'name', label:texts.name, width:'AUTO', priority:'ALWAYS', sortable:false }, { field:'value', label:texts.value, type:'NUMBER', width:'AUTO', priority:'ALWAYS', sortable:false, format:value => valueText(value) }, { field:'share', label:texts.share, type:'NUMBER', width:'AUTO', priority:'ALWAYS', sortable:false, format:value => percent.format(value) } ],
            rows:items.map(( item, index ) => ( { id:`i${index}`, name:item.name, value:item.value, share:total > 0 ? item.value / total : 0 } )) });
        if ( !parts.table ) { reportPieChartIssue('PART_FAILED',{ id, part:'Table' }); }
    }
    function drawView()
    {
        parts.view?.destroy();
        parts.view = null;
        if ( !merged.tableView ) { return; }
        parts.view = renderButton(hosts.view,{ id:`${id}-view`, label:state.tableShown ? texts.showChart : texts.showTable, hierarchy:'TERTIARY' },() => setView(!state.tableShown));
        parts.view?.getElement().setAttribute('aria-expanded',String(state.tableShown));
        parts.view?.getElement().setAttribute('aria-controls',hosts.table.id);
    }

    // Shows the table (true) or the chart (false) in the same space: the table takes the height the chart had, and
    // scrolls inside it; the legend, and the drawing are hidden.
    function setView( table )
    {
        if ( table === state.tableShown ) { return; }
        if ( table ) { state.height = root.offsetHeight; }
        state.tableShown = table;
        root.classList.toggle('ui-pie-chart-table-view',table);
        if ( side ) { root.classList.toggle('ui-pie-chart-legend-side',!table); }
        
        root.style.blockSize = table ? `${state.height}px` : '';
        drawTable();
        drawView();
        if ( !table ) { fitLegend(); }
    }

    // A legend beside the drawing (LEFT_, RIGHT_): its items go in two columns when it is taller than the drawing.
    const side = place.beside;
    const fitLegend = () => { if ( side ) { parts.legend?.setMaxHeight(hosts.plot.offsetHeight); } };
    const stopSide = side ? watchSize(hosts.plot,fitLegend) : null;

    instance =
    {
        id,
        // Returns the figure.
        getElement:() => root,
        // Replaces the items (all slices shown again); invalid items are refused.
        setItems:( items ) =>
        {
            if ( !isPieChartItems(items) ) { reportPieChartIssue('INVALID_ITEMS',{ id, action:'; the previous items stay' }); return; }
            state.items = normalizePieChartItems(items);
            state.slices = slicesOf(state.items,texts.other,merged.colors?.length ?? PIE_CHART_MAX_SLICES);
            state.shown = state.slices.map(( _, index ) => index);
            state.active = null;
            hosts.details.hidden = true;
            drawLegend();
            fitLegend();
            draw();
            drawTable();
        },
        // Changes the view: PIE or DONUT.
        setView:( view ) => { state.view = normalizePieChartEnum(id,'view',view,PIE_CHART_VIEWS,state.view); draw(); },
        // Shows (true) or hides (false) the table.
        showTable:( shown ) =>
        {
            if ( !merged.tableView ) { reportPieChartIssue('INVALID_OPTION',{ id, key:'showTable', value:String(shown), fallback:'the chart (tableView is false)' }); return; }
            setView(Boolean(shown));
        },
        // Destroys the parts, then clears the container.
        destroy:() => { stopSide?.(); themeObserver?.disconnect(); darkScheme?.removeEventListener?.('change',setColors); Object.values(parts).forEach(part => part?.destroy()); container.innerHTML = ''; }
    };

    drawView();
    drawLegend();
    fitLegend();
    draw();
    return instance;
}
