// radarChartComponent.js
//
// COMPONENT COORDINATOR.
// Values on 3 to 9 branches that share one scale (minValue to maxValue; without maxValue, a round value above the
// data). The first branch points up, the others follow clockwise. Each data set is a polygon. With up to six sets (as
// many as `colors`), each has its own colour and point shape (circle, triangle, square, diamond, empty circle, cross)
// and a light fill, and the ChartLegend lists them; with more, the reader emphasises that many in the ChartLegend
// (HIGHLIGHT; a new one replaces the oldest) and the others are light grey outlines. A pinned set is always emphasised, in the first
// colour and shape (its legend button is locked). height sets the drawing's height from a size token. markers:false
// draws the sets without point shapes. showMedian adds the median of each branch over every set (two or more) as a
// dotted grey outline, in the details and in the table. The drawing is measured in pixels and redrawn when it resizes;
// long branch names are shortened. A branch's values show on hover (of the branch or of its name) and with the arrow
// keys (announced); a Button shows all values as a Table. legend.position puts the legend beside the chart (one item
// per line) or above or under it (rows).

import { radarChartLegendPlace, mergeRadarChartConfig, validateRadarChartConfig, isRadarChartSeries, normalizeRadarChartSeries, normalizeRadarChartHighlighted } from './radarChartConfig.js';
import { buildRadarChartHTML, buildRadarChartDrawing, buildRadarChartDetails } from './radarChartHTML.js';
import { reportRadarChartIssue } from './radarChartErrors.js';
import { renderChartLegend } from '../chartLegend/chartLegendIndex.js';
import { renderTable } from '../../common/table/tableIndex.js';
import { renderButton } from '../../common/button/buttonIndex.js';
import { resolveNumberLocale } from '../../services/numberFormat/numberFormatIndex.js';
import { watchSize } from '../../services/sizeWatcher/sizeWatcherIndex.js';

// The colours of the coloured sets: --ui-radar-chart-slot-1…6, set on the root from `colors` (drawing, legend, details);
// the shapes from ChartLegend's list.
const SLOT_COLOURS = [ 1, 2, 3, 4, 5, 6 ].map(slot => `--ui-radar-chart-slot-${slot}`);
const SLOT_SHAPES = [ 'CIRCLE', 'TRIANGLE', 'SQUARE', 'DIAMOND', 'EMPTY_CIRCLE', 'CROSS' ];
const MEDIAN_COLOUR = 'var(--c-text)';

// Returns the median of each branch over every set (empty values left out; null when a branch has none), or null
// with fewer than two sets. The median is the middle value once sorted, or the mean of the two middle values.
export function radarChartMedians( series, count )
{
    if ( series.length < 2 ) { return null; }
    return Array.from({ length:count },( _, branch ) =>
    {
        const values = series.map(item => item.values[branch]).filter(value => value !== null).sort(( a, b ) => a - b);
        if ( !values.length ) { return null; }
        const middle = Math.floor(values.length / 2);
        return values.length % 2 ? values[middle] : ( values[middle - 1] + values[middle] ) / 2;
    });
}

// Returns a round step for a range split into count parts.
function niceStep( range, count )
{
    const raw = range / count, power = 10 ** Math.floor(Math.log10(raw)), fraction = raw / power;
    return ( fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10 ) * power;
}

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

// Renders a RadarChart and returns its runtime instance, or null after a developer error.
export function renderRadarChart( container, config, onSeriesChange )
{
    if ( !container ) { reportRadarChartIssue('CONTAINER_REQUIRED'); return null; }
    const merged = mergeRadarChartConfig(config);
    if ( validateRadarChartConfig(merged) ) { return null; }

    const id = merged.id, texts = merged.texts, branches = merged.branches;
    container.innerHTML = buildRadarChartHTML(merged);
    const root = container.firstElementChild;
    const find = name => root.querySelector(`.ui-radar-chart-${name}`);
    const hosts = { plot:find('plot'), svg:find('svg'), drawing:find('drawing'), probe:root.querySelector('.ui-radar-chart-measure text'), details:find('details'), announcer:find('announcer'), legend:find('legend'), reference:find('reference'), view:find('view'), table:find('table') };
    const place = radarChartLegendPlace(merged.legend.position);
    const number = new Intl.NumberFormat(resolveNumberLocale(merged.locale),merged.format);
    const valueText = value => ( value === null ? '–' : `${merged.prefix}${number.format(value)}${merged.suffix}` );
    // slots: series position → slot (0–5) for the coloured sets; requested: the width asked for a chosen height.
    const state = { series:merged.series, slots:new Map(), active:null, layout:null, tableShown:false, requested:null, adjustments:0 };
    const parts = { legend:null, reference:null, view:null, table:null };
    let instance = null, frame = 0, destroyed = false;
    const MAX = merged.colors.length;
    merged.colors.forEach(( color, slot ) => root.style.setProperty(SLOT_COLOURS[slot],`var(${color})`));
    const highlightMode = () => state.series.length > MAX;
    // The pinned set (when it is within the sets), and a list of positions with it first (at most as many as colours).
    const pinned = () => ( merged.pinned !== null && merged.pinned < state.series.length ? merged.pinned : null );
    const withPinned = list => ( pinned() === null ? list : [ pinned(), ...list.filter(index => index !== pinned()) ].slice(0,MAX) );
    const medians = () => ( merged.showMedian ? radarChartMedians(state.series,branches.length) : null );
    const emphasised = () => [ ...state.slots.entries() ].sort(( a, b ) => a[1] - b[1]);

    // Gives each newly coloured set the first free slot and frees the slots of the others.
    function assignSlots( indexes )
    {
        [ ...state.slots.keys() ].forEach(index => { if ( !indexes.includes(index) ) { state.slots.delete(index); } });
        indexes.forEach(index => { if ( !state.slots.has(index) ) { const used = new Set(state.slots.values()); state.slots.set(index,[ 0, 1, 2, 3, 4, 5 ].slice(0,MAX).find(slot => !used.has(slot))); } });
    }
    function reset()
    {
        state.slots = new Map();
        // No more sets than colours: all coloured (and all kept); more: the highlighted ones, the pinned one first.
        if ( highlightMode() ) { assignSlots(withPinned(merged.series === state.series ? merged.highlighted : [ 0 ])); }
        else { assignSlots(withPinned(state.series.map(( _, index ) => index))); }
    }

    // The scale: from minValue to maxValue, or to a round value above the data, in four rings.
    function scale()
    {
        const values = state.series.flatMap(item => item.values).filter(value => value !== null);
        const low = merged.minValue, top = merged.maxValue ?? Math.max(low + 1,...values);
        let step = niceStep(top - low,4);
        if ( merged.maxValue === null ) { return { low, high:low + Math.ceil(( top - low ) / step) * step, step }; }
        // A given maximum is the outer ring: round steps when they fit it exactly, else four equal steps.
        const parts = ( top - low ) / step;
        if ( Math.abs(parts - Math.round(parts)) > 1e-9 || parts > 5 ) { step = ( top - low ) / 4; }
        return { low, high:top, step };
    }

    // Measures, then draws the rings, spokes, labels and polygons.
    function draw()
    {
        frame = 0;
        if ( destroyed ) { return; }
        const size = hosts.plot.clientWidth;
        if ( !size ) { return; }
        const targetHeight = merged.height === 'default' ? 0 : measure(root,`--${merged.height}`);
        const width = text => { hosts.probe.textContent = text; return hosts.probe.getComputedTextLength(); };
        hosts.probe.textContent = 'Mg';
        const line = hosts.probe.getBBox().height || 16;
        const maxLabel = size * 0.24;
        const shorten = text => { if ( width(text) <= maxLabel ) { return text; } let n = text.length; while ( n > 1 && width(`${text.slice(0,n)}…`) > maxLabel ) { n -= 1; } return `${text.slice(0,n)}…`; };
        const labels = branches.map(shorten);
        const centre = size / 2;
        const angleOf = index => Math.PI * 2 * index / branches.length;
        // The largest radius that keeps every label inside the drawing (sideways for the side labels, up and down for all).
        const gap = line * 0.6;
        const limits = labels.flatMap(( label, index ) =>
        {
            const sin = Math.abs(Math.sin(angleOf(index))), cos = Math.abs(Math.cos(angleOf(index))), w = width(label);
            const side = sin < 0.3 ? w / 2 : w;
            return [ sin > 0.01 ? ( centre - side ) / sin - gap : Infinity, cos > 0.01 ? ( centre - line ) / cos - gap : Infinity ];
        });
        const radius = Math.max(size * 0.2,Math.min(centre - gap,...limits));
        const { low, high, step } = scale();
        const at = ( index, r ) => ( { x:centre + r * Math.sin(angleOf(index)), y:centre - r * Math.cos(angleOf(index)) } );
        const rOf = value => Math.max(0,Math.min(1,( ( value ?? low ) - low ) / ( high - low ))) * radius;
        const spokes = branches.map(( name, index ) =>
        {
            const end = at(index,radius), label = at(index,radius + gap), sin = Math.sin(angleOf(index));
            return { x:end.x, y:end.y, lx:label.x, ly:label.y + ( Math.abs(sin) < 0.3 ? -Math.cos(angleOf(index)) * line * 0.4 : 0 ), anchor:Math.abs(sin) < 0.3 ? 'middle' : sin > 0 ? 'start' : 'end', label:labels[index], title:labels[index] === name ? '' : name };
        });
        const rings = [];
        for ( let value = low + step; value <= high + step / 1e6; value += step ) { rings.push({ r:rOf(value), text:valueText(Math.round(value * 1e6) / 1e6) }); }
        const pointsOf = index => state.series[index].values.map(( value, branch ) => at(branch,rOf(value)));
        const coloured = emphasised();
        const median = medians();
        // The box of each branch name (for hover): its text width, one line high, with a small margin.
        const pad = gap / 2;
        const labelBoxes = spokes.map(spoke => { const w = width(spoke.label), left = spoke.anchor === 'start' ? spoke.lx : spoke.anchor === 'end' ? spoke.lx - w : spoke.lx - w / 2; return { left:left - pad, right:left + w + pad, top:spoke.ly - line / 2 - pad, bottom:spoke.ly + line / 2 + pad }; });
        // The drawing is as high as what it draws (the names, the web and the point shapes on it): the bands above and
        // under, left empty when the side names limit the radius, are cut off.
        const marker = measure(root,'--chart-marker-size');
        const ends = branches.map(( _, index ) => at(index,radius).y);
        const ys = [ ...labelBoxes.flatMap(box => [ box.top, box.bottom ]), ...ends.map(y => y - marker), ...ends.map(y => y + marker) ];
        const top = Math.max(0,Math.floor(Math.min(...ys))), height = Math.min(size,Math.ceil(Math.max(...ys))) - top;
        // A chosen height: the drawing is widened or narrowed until what it draws is that high (within the space). Names
        // are shortened differently at each width, so the height can jump: at most three steps, then it keeps that width.
        if ( targetHeight && Math.abs(height - targetHeight) > 2 && state.adjustments < 3 )
        {
            const wanted = Math.round(size * targetHeight / height);
            if ( wanted !== state.requested )
            {
                state.requested = wanted;
                state.adjustments += 1;
                hosts.plot.style.inlineSize = `${wanted}px`;
                if ( hosts.plot.clientWidth !== size ) { schedule(); return; }
            }
        }
        state.adjustments = 0;
        hosts.svg.setAttribute('viewBox',`0 ${top} ${size} ${height}`);
        hosts.plot.style.blockSize = `${height}px`;
        state.layout = { centre, radius, size, angleOf, labelBoxes, top };
        hosts.drawing.innerHTML = buildRadarChartDrawing({ centre, radius, rings, spokes, active:state.active, marker, markers:merged.markers,
            median:median ? median.map(( value, branch ) => at(branch,rOf(value))) : null,
            context:highlightMode() ? state.series.map(( _, index ) => index).filter(index => !state.slots.has(index)).map(pointsOf) : [],
            emphasis:coloured.map(( [ index, slot ] ) => ( { slot:slot + 1, shape:SLOT_SHAPES[slot], points:pointsOf(index) } )) });
    }
    const schedule = () => { if ( !frame && !destroyed ) { frame = requestAnimationFrame(draw); } };
    // SizeWatcher calls in an animation frame already: draw at once (replacing a drawing already waiting).
    const stopResize = watchSize(hosts.plot,() => { if ( !destroyed && ( !state.layout || state.layout.size !== hosts.plot.clientWidth ) ) { if ( frame ) { cancelAnimationFrame(frame); } draw(); } },{ dimension:'WIDTH' });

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

    // The details of a branch: the coloured sets (with colour and shape), and how many others there are.
    function show( index, announce )
    {
        state.active = index;
        draw();
        const coloured = emphasised();
        const others = state.series.length - coloured.length;
        const median = medians();
        const rows = coloured.map(( [ position, slot ] ) => ( { name:state.series[position].name, value:valueText(state.series[position].values[index]), color:`var(${SLOT_COLOURS[slot]})`, shape:merged.markers ? SLOT_SHAPES[slot] : 'LINE' } ));
        if ( median ) { rows.push({ name:texts.median, value:valueText(median[index]), color:'', shape:'MEDIAN' }); }
        const content = { title:branches[index], rows, more:highlightMode() && others ? texts.more.replace('{count}',others) : '' };
        hosts.details.innerHTML = buildRadarChartDetails(content);
        hosts.details.hidden = false;
        // At the outer end of the branch, beside its name, facing outwards.
        const { centre, radius, angleOf, top } = state.layout;
        placeDetails(centre + radius * Math.sin(angleOf(index)),centre - radius * Math.cos(angleOf(index)) - top,centre);
        if ( announce ) { hosts.announcer.textContent = [ content.title, ...content.rows.map(row => `${row.name} ${row.value}`) ].join(', '); }
    }
    function hide() { state.active = null; hosts.details.hidden = true; draw(); }
    // Hover (or a touch): the branch whose name is under the pointer, else the branch nearest in angle inside the web.
    function track( event )
    {
        if ( !state.layout ) { return; }
        const box = hosts.svg.getBoundingClientRect();
        const px = event.clientX - box.left, py = event.clientY - box.top + state.layout.top;
        const named = state.layout.labelBoxes.findIndex(label => px >= label.left && px <= label.right && py >= label.top && py <= label.bottom);
        if ( named >= 0 ) { if ( named !== state.active ) { show(named,false); } return; }
        const x = px - state.layout.centre, y = py - state.layout.centre;
        if ( Math.hypot(x,y) > state.layout.radius * 1.15 ) { if ( state.active !== null ) { hide(); } return; }
        const a = ( Math.atan2(x,-y) + Math.PI * 2 ) % ( Math.PI * 2 );
        const index = Math.round(a / ( Math.PI * 2 / branches.length )) % branches.length;
        if ( index !== state.active ) { show(index,false); }
    }
    hosts.svg.addEventListener('pointermove',track);
    hosts.svg.addEventListener('pointerdown',track);
    // A touch keeps the details until the next touch (lifting the finger ends the pointer).
    hosts.svg.addEventListener('pointerleave',event => { if ( event.pointerType !== 'touch' && document.activeElement !== hosts.plot ) { hide(); } });
    hosts.plot.addEventListener('focus',() => show(state.active ?? 0,true));
    hosts.plot.addEventListener('blur',hide);
    hosts.plot.addEventListener('keydown',event =>
    {
        const step = { ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1 }[event.key];
        if ( event.key === 'Escape' ) { hide(); return; }
        if ( !step ) { return; }
        event.preventDefault();
        show(( ( state.active ?? 0 ) + step + branches.length ) % branches.length,true);
    });

    // The legend: STATIC with up to six sets (all coloured), HIGHLIGHT with more (emphasise up to six: a new one
    // replaces the oldest; the pinned set stays). A coloured set's mark is its line with its point shape.
    const legendItems = () => state.series.map(( item, index ) => ( state.slots.has(index) ? { name:item.name, color:`var(${SLOT_COLOURS[state.slots.get(index)]})`, shape:merged.markers ? SLOT_SHAPES[state.slots.get(index)] : 'LINE', line:'SOLID' } : { name:item.name, color:'', shape:'LINE' } ));
    const legendLook = { selectionStyle:merged.legend.selectionStyle, maxLabelLength:merged.legend.maxLabelLength, orientation:place.beside ? 'VERTICAL' : 'HORIZONTAL' };
    function drawLegend()
    {
        parts.legend?.destroy();
        const highlight = highlightMode();
        parts.legend = renderChartLegend(hosts.legend,{ ...Object.fromEntries(Object.entries(legendLook).filter(( [ , value ] ) => value !== undefined)), id:`${id}-legend`, label:highlight ? texts.legendHighlight.replace('{count}',MAX) : texts.legend, mode:highlight ? 'HIGHLIGHT' : 'STATIC', maxSelected:MAX, whenFull:'REPLACE_OLDEST',
            locked:highlight && pinned() !== null ? [ pinned() ] : [], selected:[ ...state.slots.keys() ], items:legendItems() },( change ) =>
        {
            assignSlots(withPinned(change.selectedIndexes));
            parts.legend.setItems(legendItems());
            state.active === null ? draw() : show(state.active,false);
            if ( typeof onSeriesChange === 'function' ) { onSeriesChange({ index:change.index, name:state.series[change.index].name, selected:change.selected, selectedIndexes:[ ...change.selectedIndexes ], mode:'HIGHLIGHT' },instance); }
        });
        if ( !parts.legend ) { reportRadarChartIssue('PART_FAILED',{ id, part:'ChartLegend' }); }
        // The median's key: a list (no choice) after the legend, while there is a median.
        parts.reference?.destroy();
        parts.reference = null;
        hosts.reference.hidden = !medians();
        if ( medians() )
        {
            parts.reference = renderChartLegend(hosts.reference,{ id:`${id}-reference`, label:texts.median, mode:'STATIC', orientation:legendLook.orientation, items:[ { name:texts.median, color:MEDIAN_COLOUR, shape:'LINE', line:'DOTTED' } ] });
            if ( !parts.reference ) { reportRadarChartIssue('PART_FAILED',{ id, part:'ChartLegend' }); }
        }
    }

    // The table: one row per branch, one column per set (the coloured ones first).
    function drawTable()
    {
        parts.table?.destroy();
        parts.table = null;
        if ( !state.tableShown ) { hosts.table.hidden = true; return; }
        hosts.table.hidden = false;
        const order = [ ...emphasised().map(( [ index ] ) => index), ...state.series.map(( _, index ) => index).filter(index => !emphasised().some(( [ position ] ) => position === index)) ];
        const median = medians();
        parts.table = renderTable(hosts.table,{ id:`${id}-table`, label:texts.table.replace('{title}',merged.title), displayMode:'SCROLL', narrowLayout:'SCROLL', fillHeight:true, rowNumbers:false, locale:merged.locale,
            columns:[ { field:'branch', label:texts.branch, width:'AUTO', priority:'ALWAYS', sortable:false }, ...order.map(index => ( { field:`s${index}`, label:state.series[index].name, type:'NUMBER', width:'AUTO', priority:'ALWAYS', sortable:false, format:value => valueText(value) } )),
                ...( median ? [ { field:'median', label:texts.median, type:'NUMBER', width:'AUTO', priority:'ALWAYS', sortable:false, format:value => valueText(value) } ] : [] ) ],
            rows:branches.map(( name, branch ) => ( { id:`b${branch}`, branch:name, ...Object.fromEntries(state.series.map(( item, position ) => [ `s${position}`, item.values[branch] ])), ...( median ? { median:median[branch] } : {} ) } )) });
        if ( !parts.table ) { reportRadarChartIssue('PART_FAILED',{ id, part:'Table' }); }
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
        root.classList.toggle('ui-radar-chart-table-view',table);
        if ( side ) { root.classList.toggle('ui-radar-chart-legend-side',!table); }
        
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
        // Replaces the data sets (one value or null per branch); invalid sets are refused.
        setSeries:( series ) =>
        {
            if ( !isRadarChartSeries(series,branches.length) ) { reportRadarChartIssue('INVALID_SERIES',{ id, action:'; the previous series stay' }); return; }
            state.series = normalizeRadarChartSeries(series);
            reset();
            drawLegend();
            fitLegend();
            draw();
            if ( state.tableShown ) { drawTable(); }
        },
        // Changes the emphasised sets (with more sets than colours; 1 to as many positions as colours; a pinned set stays, first); onSeriesChange does not fire.
        setHighlighted:( highlighted ) =>
        {
            if ( !highlightMode() ) { reportRadarChartIssue('INVALID_HIGHLIGHT',{ id, fallback:'all sets (no more sets than colours: all are coloured)' }); return; }
            assignSlots(withPinned(normalizeRadarChartHighlighted(id,highlighted,state.series.length,[ ...state.slots.keys() ],MAX)));
            parts.legend.setSelected([ ...state.slots.keys() ]);
            parts.legend.setItems(legendItems());
            draw();
        },
        // Shows (true) or hides (false) the table.
        showTable:( shown ) =>
        {
            if ( !merged.tableView ) { reportRadarChartIssue('INVALID_OPTION',{ id, key:'showTable', value:String(shown), fallback:'the chart (tableView is false)' }); return; }
            setView(Boolean(shown));
        },
        // Stops observing the size, destroys the parts, then clears the container.
        destroy:() => { stopSide?.(); destroyed = true; if ( frame ) { cancelAnimationFrame(frame); } stopResize(); Object.values(parts).forEach(part => part?.destroy()); container.innerHTML = ''; }
    };

    reset();
    drawView();
    drawLegend();
    fitLegend();
    draw();
    return instance;
}
