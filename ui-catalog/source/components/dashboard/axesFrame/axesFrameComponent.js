// axesFrameComponent.js
//
// COMPONENT COORDINATOR.
// The frame of a chart. It measures its drawing area and its labels, then works out:
// - the categories shown: all of them when they fit, else as many as fit (no scrolling; at most maxVisible), from the
//   start side (startAt: the latest dates, the first texts or numbers); the x labels are horizontal when they fit their
//   column, else at 45 degrees (xLabelAngle AUTO); the labels say what the values are (xType: texts as given, numbers
//   with xFormat, dates of xUnit in the page language);
// - the value scale: "nice" steps that cover the value range, the target and (includeZero) zero;
// - the layout given to charts (observeLayout / getLayout): the plot area, x(index), y(value), the baseline and the
//   marks layer they draw into;
// - with setDetails, the details of a category on hover and with the arrow keys (a highlighted column and a box).
// The range bar has three Buttons (as in Pagination): the arrows move the view by a quarter of it (step QUARTER, the
// bar reads "Oct'25 – Jan'26") or by a whole page (step PAGE, "1–18 of 65"), within the categories given; the reset
// button (↺) goes back to the start view. The view keeps its start side when the width changes. With movable false
// there are no Buttons (the range text stays): the start view is drawn in the space there is (at most maxVisible values), and when the
// labels do not fit, only every second (third, …) one is written. It redraws when its width or height changes.
// Optional axis titles: yTitle above the drawing, xTitle under it.

import { mergeAxesFrameConfig, validateAxesFrameConfig, isAxesFrameCategories, normalizeAxesFrameRange, normalizeAxesFrameTarget, toAxesFrameDate } from './axesFrameConfig.js';
import { buildAxesFrameHTML, buildAxesFrameLayers, buildAxesFrameFocus, buildAxesFrameDetails } from './axesFrameHTML.js';
import { reportAxesFrameIssue } from './axesFrameErrors.js';
import { renderButton } from '../../common/button/buttonIndex.js';
import { resolveNumberLocale } from '../../services/numberFormat/numberFormatIndex.js';
import { watchSize } from '../../services/sizeWatcher/sizeWatcherIndex.js';

const SVG = 'http://www.w3.org/2000/svg';
const COS45 = Math.SQRT1_2;

// Returns "nice" steps covering low–high with about count steps: { low, high, values }.
function niceScale( low, high, count )
{
    const nice = ( value, round ) =>
    {
        const exponent = Math.floor(Math.log10(value)), fraction = value / 10 ** exponent;
        const steps = round ? [ [ 1.5, 1 ], [ 3, 2 ], [ 7, 5 ], [ Infinity, 10 ] ] : [ [ 1, 1 ], [ 2, 2 ], [ 5, 5 ], [ Infinity, 10 ] ];
        return steps.find(( [ limit ] ) => fraction <= limit)[1] * 10 ** exponent;
    };
    const step = nice(nice(high - low,false) / Math.max(1,count - 1),true);
    const first = Math.floor(low / step) * step, last = Math.ceil(high / step) * step;
    const values = [];
    for ( let value = first; value <= last + step / 2; value += step ) { values.push(Math.round(value / step) * step); }
    return { low:first, high:last, values };
}

// Returns the labels of the categories: { short (axis and range bar), long (spoken) }. STRING: as given; NUMBER: with
// xFormat; DATE: by unit, in the page language ("15 Mar'26", "W11'26", "Mar'26", "Q1'26", "2026"; spoken in full).
function labelsOf( categories, config, locale )
{
    if ( config.xType === 'STRING' ) { return categories.map(item => ( { short:String(item), long:String(item) } )); }
    if ( config.xType === 'NUMBER' ) { const number = new Intl.NumberFormat(locale,config.xFormat); return categories.map(item => ( { short:number.format(item), long:number.format(item) } )); }
    const format = options => new Intl.DateTimeFormat(locale,{ ...options, timeZone:'UTC' });
    const monthShort = format({ month:'short' }), monthLong = format({ month:'long', year:'numeric' }), dayShort = format({ day:'numeric', month:'short' }), dayLong = format({ day:'numeric', month:'long', year:'numeric' });
    const words = ( text, values ) => text.replace(/\{(\w+)\}/g,( match, key ) => values[key] ?? match);
    return categories.map(item =>
    {
        const value = toAxesFrameDate(item,config.xUnit), yy = String(value.year).slice(-2);
        if ( config.xUnit === 'DAY' ) { const date = Date.UTC(value.year,value.month,value.day); return { short:`${dayShort.format(date).replace(/\.$/,'')}'${yy}`, long:dayLong.format(date) }; }
        if ( config.xUnit === 'WEEK' ) { const values = { week:String(value.week), yy, year:String(value.year) }; return { short:words(config.texts.week,values), long:words(config.texts.weekLong,values) }; }
        if ( config.xUnit === 'MONTH' ) { const date = Date.UTC(value.year,value.month,1); return { short:`${monthShort.format(date).replace(/\.$/,'')}'${yy}`, long:monthLong.format(date) }; }
        if ( config.xUnit === 'QUARTER' ) { const values = { quarter:String(value.quarter), yy, year:String(value.year) }; return { short:words(config.texts.quarter,values), long:words(config.texts.quarterLong,values) }; }
        return { short:String(value.year), long:String(value.year) };
    });
}

// Renders an AxesFrame and returns its runtime instance, or null after a developer error.
export function renderAxesFrame( container, config, onRangeChange )
{
    if ( !container ) { reportAxesFrameIssue('CONTAINER_REQUIRED'); return null; }
    const merged = mergeAxesFrameConfig(config);
    if ( validateAxesFrameConfig(merged) ) { return null; }

    const id = merged.id;
    const locale = resolveNumberLocale(merged.locale);
    container.innerHTML = buildAxesFrameHTML(merged);
    const root = container.firstElementChild;
    const plotElement = root.querySelector('.ui-axes-frame-plot');
    const svg = root.querySelector('.ui-axes-frame-svg');
    const layers = { focus:svg.querySelector('.ui-axes-frame-focus'), grid:svg.querySelector('.ui-axes-frame-grid'), marks:svg.querySelector('.ui-axes-frame-marks'), axes:svg.querySelector('.ui-axes-frame-axes'), target:svg.querySelector('.ui-axes-frame-target'), measure:svg.querySelector('.ui-axes-frame-measure') };
    const number = new Intl.NumberFormat(locale,merged.format);
    const valueText = value => `${merged.prefix}${number.format(value)}${merged.suffix}`;
    // offset: the number of categories after the range shown (0: the last are shown); start: the first one shown.
    // anchorFirst (startAt FIRST): the view starts at the first categories and keeps its start when the width changes;
    // otherwise at the last, keeping its end. byPage (step PAGE): the arrows move by a whole page.
    const anchorFirst = merged.startAt === 'FIRST', byPage = merged.step === 'PAGE';
    const state = { categories:merged.categories, labels:labelsOf(merged.categories,merged,locale), min:merged.minValue, max:merged.maxValue, target:merged.target, offset:0, start:0, plotHidden:false, slotWidth:merged.slotWidth, details:null, active:null };
    const observers = new Set();
    let layout = null, frame = 0, destroyed = false;

    // Measures texts with the label style.
    const probe = document.createElementNS(SVG,'text');
    probe.setAttribute('class','ui-axes-frame-label');
    layers.measure.appendChild(probe);
    const width = text => { probe.textContent = text; return probe.getComputedTextLength(); };
    const lineHeight = () => { probe.textContent = 'Mg'; return probe.getBBox().height; };

    // Shortens a text with "…" until it is at most max wide.
    function shorten( text, max )
    {
        if ( width(text) <= max ) { return text; }
        let size = text.length;
        while ( size > 1 && width(`${text.slice(0,size)}…`) > max ) { size -= 1; }
        return `${text.slice(0,size)}…`;
    }

    // The range bar's Buttons, as in Pagination (tertiary icon buttons); the drawing runs left to right, so do they. The
    // third goes back to the start view (startAt), with one icon and name for every x type. movable false: none.
    const buttonOf = name => root.querySelector(`[data-button="${name}"]`);
    const button = ( name, icon, label, action ) => renderButton(buttonOf(name),{ id:`${id}-${name}`, buttonVariant:'ICON_BUTTON', hierarchy:'TERTIARY', icon, ariaLabel:label, tooltipMode:merged.tooltipMode },action);
    const buttons = !merged.movable ? {} :
    {
        earlier:button('earlier','fa-solid fa-chevron-left',byPage ? merged.texts.previousPage : merged.texts.earlier,() => move('EARLIER',true)),
        later:button('later','fa-solid fa-chevron-right',byPage ? merged.texts.nextPage : merged.texts.later,() => move('LATER',true)),
        reset:button('reset','fa-solid fa-rotate-left',merged.texts.resetView,() => move(anchorFirst ? 'FIRST' : 'LATEST',true))
    };

    // Works out the layout for the current size, data and range, redraws the layers and tells the observers.
    function update()
    {
        frame = 0;
        if ( destroyed ) { return; }
        const box = { width:plotElement.clientWidth, height:plotElement.clientHeight };
        if ( !box.width || !box.height ) { return; }
        const line = lineHeight(), tickLength = line / 4, gap = line * 0.75;
        const total = state.categories.length;
        const shorts = state.labels.map(label => label.short);

        // Value domain: the range, the target and zero.
        const values = [ state.min, state.max, state.target ].filter(value => value !== null);
        if ( merged.includeZero || !values.length ) { values.push(0); }
        let low = Math.min(...values), high = Math.max(...values);
        if ( low === high ) { high = low + ( Math.abs(low) || 1 ); }
        const tickCount = plotHeight => Math.max(2,Math.min(6,Math.floor(plotHeight / ( line * 2.5 )) + 1));
        let scale = niceScale(low,high,tickCount(box.height - line * 3));
        let left = merged.showYAxis ? Math.max(...scale.values.map(value => width(valueText(value)))) + tickLength * 3 : 0;
        let plotWidth = Math.max(1,box.width - left - 1);

        // Categories shown and label angle: all of them when they fit (at most maxVisible), else as many as fit, from
        // the start side. movable false: the start view (at most maxVisible) always, in the space there is.
        const minimumSlot = Math.max(line * 1.5,merged.movable ? state.slotWidth : 0);
        const most = Math.min(total,merged.maxVisible || total);
        // anchorFirst keeps the first category shown (state.start); otherwise the last (state.offset from the end).
        const end = () => total - Math.min(state.offset,total - 1);
        const windowOf = count => ( anchorFirst ? [ Math.min(state.start,Math.max(0,total - count)), Math.min(state.start,Math.max(0,total - count)) + count ] : [ Math.max(0,end() - count), end() ] );
        const widths = shorts.map(width);
        const column = labels => Math.max(Math.max(...labels) + gap,merged.movable ? state.slotWidth : 0);
        const fitsFlat = count => count * column(widths.slice(...windowOf(count))) <= plotWidth;
        const fitting = () => Math.min(most,Math.max(1,Math.floor(plotWidth / minimumSlot)));
        let angle = 'NONE', count;
        if ( !merged.movable )
        {
            count = most;
            if ( merged.showXAxis ) { angle = merged.xLabelAngle === 'VERTICAL' ? 'VERTICAL' : merged.xLabelAngle === 'HORIZONTAL' || ( merged.xLabelAngle === 'AUTO' && fitsFlat(count) ) ? 'HORIZONTAL' : 'DIAGONAL'; }
        }
        else if ( !merged.showXAxis ) { count = fitting(); }
        else if ( merged.xLabelAngle === 'VERTICAL' ) { angle = 'VERTICAL'; count = fitting(); }
        else if ( merged.xLabelAngle !== 'DIAGONAL' && fitsFlat(most) ) { angle = 'HORIZONTAL'; count = most; }
        else if ( merged.xLabelAngle === 'HORIZONTAL' ) { angle = 'HORIZONTAL'; count = most; while ( count > 1 && !fitsFlat(count) ) { count -= 1; } }
        else { angle = 'DIAGONAL'; count = fitting(); }
        if ( anchorFirst ) { state.start = Math.max(0,Math.min(state.start,total - count)); state.offset = total - count - state.start; }
        state.offset = Math.max(0,Math.min(state.offset,total - count));
        const last = total - 1 - state.offset, first = last - count + 1;
        let band = plotWidth / count;
        const shown = shorts.slice(first,last + 1);
        // movable false: when the labels do not fit their columns, only every n-th one is written (from the first shown).
        const every = merged.movable || angle === 'NONE' ? 1 : Math.max(1,Math.ceil(( angle === 'HORIZONTAL' ? column(widths.slice(first,last + 1)) : line * 1.5 ) / band));

        // Bottom band: horizontal labels take one line; diagonal and vertical labels at most 40% of the height (shortened).
        let bottomBand = 0, texts = shown;
        if ( angle === 'HORIZONTAL' ) { bottomBand = tickLength * 2 + line * 1.3; texts = shown.map(text => shorten(text,band * every - gap / 2)); }
        if ( angle === 'DIAGONAL' )
        {
            const maxBand = box.height * 0.4;
            const longest = Math.min(Math.max(...shown.map(width)),( maxBand - tickLength * 2 ) / COS45 - line);
            texts = shown.map(text => shorten(text,longest));
            bottomBand = tickLength * 2 + ( longest + line ) * COS45;
            // The first label hangs to the left of its tick: keep it inside the frame.
            const overhang = ( Math.min(longest,width(texts[0])) + line ) * COS45 - band / 2;
            if ( overhang > left ) { plotWidth = Math.max(1,plotWidth - ( overhang - left )); left = overhang; band = plotWidth / count; }
        }
        if ( angle === 'VERTICAL' )
        {
            const longest = Math.min(Math.max(...shown.map(width)),box.height * 0.4 - tickLength * 2);
            texts = shown.map(text => shorten(text,longest));
            bottomBand = tickLength * 2 + longest;
        }
        const top = line / 2;
        const plotHeight = Math.max(1,box.height - top - bottomBand);
        scale = niceScale(low,high,tickCount(plotHeight));
        [ low, high ] = [ scale.low, scale.high ];
        const y = value => top + plotHeight - ( value - low ) / ( high - low ) * plotHeight;
        const x = index => left + band * ( index - first + 0.5 );
        const baseline = y(Math.min(high,Math.max(low,0)));

        layout =
        {
            width:box.width, height:box.height, plot:{ left, top, width:plotWidth, height:plotHeight },
            labels:[ ...shorts ], first, last, count, total, offset:state.offset, atLatest:state.offset === 0, atFirst:first === 0, band, labelAngle:angle, tickLength,
            categories:shown.map(( label, position ) => ( { index:first + position, value:state.categories[first + position], label, text:position % every ? '' : texts[position], x:x(first + position) } )),
            x, y, baseline, domain:{ min:low, max:high },
            ticks:scale.values.map(value => ( { value, y:y(value), text:valueText(value) } )),
            target:state.target === null ? null : { value:state.target, y:y(state.target), text:merged.texts.target.replace('{target}',valueText(state.target)) },
            marks:layers.marks
        };
        svg.setAttribute('viewBox',`0 0 ${box.width} ${box.height}`);
        const drawn = buildAxesFrameLayers(layout,merged);
        layers.grid.innerHTML = drawn.grid;
        layers.axes.innerHTML = drawn.axes;
        layers.target.innerHTML = drawn.target;

        // The range bar (text and buttons) and the spoken summary.
        const fill = ( text, words ) => text.replace(/\{(\w+)\}/g,( match, key ) => words[key] ?? match);
        const range = byPage ? fill(merged.texts.pageRange,{ from:String(first + 1), to:String(last + 1), total:String(total) }) : fill(merged.texts.range,{ first:shorts[first], last:shorts[last] });
        const rangeElement = root.querySelector('.ui-axes-frame-range');
        if ( rangeElement.textContent !== range ) { rangeElement.textContent = range; }
        buttons.earlier?.setDisabled(first === 0);
        buttons.later?.setDisabled(state.offset === 0);
        buttons.reset?.setDisabled(anchorFirst ? first === 0 : state.offset === 0);
        const words = { first:state.labels[first].long, last:state.labels[last].long, from:String(first + 1), to:String(last + 1), total:String(total), min:valueText(low), max:valueText(high), target:state.target === null ? '' : valueText(state.target) };
        root.querySelector('.ui-axes-frame-summary').textContent = [ fill(byPage ? merged.texts.pageSummary : merged.texts.summary,words), state.target === null ? '' : fill(merged.texts.targetSummary,words) ].filter(Boolean).join(' ');
        observers.forEach(observer => observer(layout));
        if ( state.active !== null ) { showDetails(Math.min(last,Math.max(first,state.active)),false); }
    }
    const schedule = () => { if ( !frame && !destroyed ) { frame = requestAnimationFrame(update); } };
    // Redraws only when the size really changed (SizeWatcher reports changes only; the drawn size is checked too).
    // SizeWatcher calls in an animation frame already: draw at once (a drawing already waiting is replaced by this one).
    const resized = () =>
    {
        if ( destroyed || ( layout && layout.width === plotElement.clientWidth && layout.height === plotElement.clientHeight ) ) { return; }
        if ( frame ) { cancelAnimationFrame(frame); }
        update();
    };
    const stopResize = watchSize(plotElement,resized);

    // Moves the range: EARLIER / LATER by a quarter of it (step PAGE: by a whole page; at least one category), LATEST
    // to the last, FIRST to the first. byUser: the change comes from a button, so onRangeChange fires. movable false:
    // the view does not move.
    function move( direction, byUser )
    {
        if ( !layout || !merged.movable ) { return; }
        const step = byPage ? layout.count : Math.max(1,Math.round(layout.count / 4));
        const before = state.offset;
        if ( direction === 'EARLIER' ) { state.offset = Math.min(layout.total - layout.count,state.offset + step); }
        if ( direction === 'LATER' ) { state.offset = Math.max(0,state.offset - step); }
        if ( direction === 'LATEST' ) { state.offset = 0; }
        if ( direction === 'FIRST' ) { state.offset = layout.total - layout.count; }
        state.start = layout.total - layout.count - state.offset;
        if ( state.offset === before ) { return; }
        update();
        if ( byUser && typeof onRangeChange === 'function' )
        {
            onRangeChange({ first:layout.first, last:layout.last, count:layout.count, total:layout.total, atLatest:layout.atLatest, atFirst:layout.atFirst, firstCategory:state.categories[layout.first], lastCategory:state.categories[layout.last] },instance);
        }
    }

    // Details of a category (setDetails): a highlighted column and a box with the values, by pointer and by keyboard.
    const detailsBox = root.querySelector('.ui-axes-frame-details');
    const announcer = root.querySelector('.ui-axes-frame-announcer');
    function showDetails( index, announce )
    {
        if ( !state.details || !layout || index < layout.first || index > layout.last ) { hideDetails(); return; }
        state.active = index;
        const content = state.details(index) ?? { title:'', rows:[] };
        const x = layout.x(index);
        layers.focus.innerHTML = buildAxesFrameFocus(layout,x);
        detailsBox.innerHTML = buildAxesFrameDetails(content);
        detailsBox.hidden = false;
        const gapX = layout.tickLength * 2, boxWidth = detailsBox.offsetWidth;
        let left = x + layout.band / 2 + gapX;
        if ( left + boxWidth > layout.width ) { left = Math.max(0,x - layout.band / 2 - gapX - boxWidth); }
        detailsBox.style.insetInlineStart = `${Math.round(left)}px`;
        // Up and down: centred on the anchor value the chart gives (e.g. its highest emphasised value), inside the
        // drawing; without one, at the top of the drawing.
        const boxHeight = detailsBox.offsetHeight, plotTop = layout.plot.top, plotBottom = layout.plot.top + layout.plot.height;
        const top = Number.isFinite(content.anchor) ? Math.max(plotTop,Math.min(layout.y(content.anchor) - boxHeight / 2,plotBottom - boxHeight)) : plotTop;
        detailsBox.style.insetBlockStart = `${Math.round(top)}px`;
        if ( announce ) { announcer.textContent = [ content.title, ...( content.rows ?? [] ).map(row => [ row.name, row.value, row.note ].filter(Boolean).join(' ')) ].filter(Boolean).join(', '); }
    }
    function hideDetails()
    {
        state.active = null;
        layers.focus.innerHTML = '';
        detailsBox.hidden = true;
    }
    const indexAt = clientX =>
    {
        if ( !layout ) { return null; }
        const offset = clientX - svg.getBoundingClientRect().left - layout.plot.left;
        if ( offset < 0 || offset > layout.plot.width ) { return null; }
        return Math.min(layout.last,layout.first + Math.floor(offset / layout.band));
    };
    plotElement.addEventListener('pointermove',event => { if ( !state.details ) { return; } const index = indexAt(event.clientX); if ( index === null ) { hideDetails(); } else if ( index !== state.active ) { showDetails(index,false); } });
    plotElement.addEventListener('pointerleave',() => { if ( state.details && document.activeElement !== plotElement ) { hideDetails(); } });
    plotElement.addEventListener('focus',() => { if ( state.details && layout ) { showDetails(state.active ?? ( anchorFirst ? layout.first : layout.last ),true); } });
    plotElement.addEventListener('blur',hideDetails);
    plotElement.addEventListener('keydown',event =>
    {
        if ( !state.details || !layout ) { return; }
        const current = state.active ?? ( anchorFirst ? layout.first : layout.last );
        const next = { ArrowLeft:current - 1, ArrowRight:current + 1, Home:layout.first, End:layout.last }[event.key];
        if ( event.key === 'Escape' ) { hideDetails(); return; }
        if ( next === undefined ) { return; }
        event.preventDefault();
        showDetails(Math.min(layout.last,Math.max(layout.first,next)),true);
    });

    const instance =
    {
        id,
        // Returns the figure element.
        getElement:() => root,
        // Returns the current layout (null until the frame has a size).
        getLayout:() => layout,
        // Calls observer(layout) now (when there is a layout) and after every change; returns the function that stops it.
        observeLayout:( observer ) =>
        {
            if ( typeof observer !== 'function' ) { reportAxesFrameIssue('INVALID_OPTION',{ id, key:'observer', value:typeof observer, fallback:'nothing observed' }); return () => {}; }
            observers.add(observer);
            if ( layout ) { observer(layout); }
            return () => observers.delete(observer);
        },
        // Replaces the categories (the view goes back to the start view); an invalid list is refused.
        setCategories:( categories ) =>
        {
            if ( !isAxesFrameCategories(categories,merged.xType,merged.xUnit) ) { reportAxesFrameIssue('INVALID_CATEGORIES',{ id, action:'; the previous categories stay' }); return; }
            state.categories = [ ...categories ];
            state.labels = labelsOf(state.categories,merged,locale);
            state.offset = 0;
            state.start = 0;
            update();
        },
        // Replaces the value range (null, null: from zero and the target only).
        setValueRange:( min, max ) => { const range = normalizeAxesFrameRange(id,min,max); state.min = range.min; state.max = range.max; update(); },
        // Changes or removes (null) the target.
        setTarget:( target ) => { state.target = normalizeAxesFrameTarget(id,target); update(); },
        // Changes the minimum width of one category column in pixels (charts: bars and gaps); 0 for none.
        setSlotWidth:( slotWidth ) => { const value = Number(slotWidth); state.slotWidth = Number.isFinite(value) && value > 0 ? value : 0; update(); },
        // Sets (or removes, null) the function that gives the details of a category: index => { title, rows:[ { name,
        // value, note, color, shape } ] }; the drawing then shows them on hover and with the arrow keys.
        setDetails:( details ) =>
        {
            state.details = typeof details === 'function' ? details : null;
            if ( state.details ) { plotElement.setAttribute('tabindex','0'); plotElement.setAttribute('role','group'); plotElement.setAttribute('aria-label',merged.texts.explore.replace('{title}',merged.title)); }
            else { hideDetails(); [ 'tabindex', 'role', 'aria-label' ].forEach(name => plotElement.removeAttribute(name)); }
        },
        // Move the range like the buttons; onRangeChange does not fire.
        showEarlier:() => move('EARLIER',false),
        showLater:() => move('LATER',false),
        showLatest:() => move('LATEST',false),
        showFirst:() => move('FIRST',false),
        // Hides (true) or shows (false) the drawing and the axis titles; the title and the range bar stay. The hidden
        // drawing keeps its size out of view, so the range still moves by the same count (a chart shows its table in
        // its place).
        setPlotHidden:( hidden ) =>
        {
            state.plotHidden = Boolean(hidden);
            root.classList.toggle('ui-axes-frame-plot-hidden',state.plotHidden);
            hideDetails();
        },
        // Stops observing the size, destroys the Buttons, then clears the container.
        destroy:() => { destroyed = true; if ( frame ) { cancelAnimationFrame(frame); } stopResize(); observers.clear(); Object.values(buttons).forEach(item => item?.destroy()); container.innerHTML = ''; }
    };

    update();
    return instance;
}
