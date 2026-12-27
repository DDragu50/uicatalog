// chartLegendHTML.js
//
// GENERATED MARKUP.
// A named group with one toggle button per item (TOGGLE, HIGHLIGHT), or a named list (STATIC): the item's mark (an SVG:
// its line type and point shape in its colour; a thin grey line when unselected), its name (cut with "…" when too long, the full name hidden for
// screen readers and in a tooltip), and (CHIP) a check after the name.

// Escapes text inserted into generated HTML.
function escapeHTML( value ) { return String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }

// Returns the SVG of a mark (aria-hidden): an optional line across (SOLID, DOTTED, DASHED) and an optional point shape in
// its middle. Coordinates are in a 12-unit-high box (24 wide with a line); fills and strokes come from the stylesheet
// (currentColor: the item's colour; empty shapes: the surface inside).
function markSVG( shape, line )
{
    const width = line ? 24 : 12, x = width / 2, empty = shape.startsWith('EMPTY_'), base = empty ? shape.slice(6) : shape;
    const cls = empty ? ` class="ui-chart-legend-shape-empty"` : '';
    let point = '';
    if ( base === 'CIRCLE' ) { point = `<circle${cls} cx="${x}" cy="6" r="${empty ? 4.25 : 5}"/>`; }
    if ( base === 'SQUARE' ) { point = empty ? `<rect${cls} x="${x - 4}" y="2" width="8" height="8"/>` : `<rect x="${x - 4.5}" y="1.5" width="9" height="9"/>`; }
    if ( base === 'TRIANGLE' ) { point = empty ? `<polygon${cls} points="${x},1.8 ${x + 4.8},10.3 ${x - 4.8},10.3"/>` : `<polygon points="${x},0.5 ${x + 5.6},11 ${x - 5.6},11"/>`; }
    if ( base === 'DIAMOND' ) { point = empty ? `<polygon${cls} points="${x},1 ${x + 5},6 ${x},11 ${x - 5},6"/>` : `<polygon points="${x},0 ${x + 6},6 ${x},12 ${x - 6},6"/>`; }
    if ( base === 'CROSS' ) { point = `<path class="ui-chart-legend-shape-cross" d="M${x - 4},2L${x + 4},10M${x + 4},2L${x - 4},10"/>`; }
    const kind = line ?? ( base === 'LINE' ? 'SOLID' : null );
    const across = kind ? `<line class="ui-chart-legend-line ui-chart-legend-line-${kind.toLowerCase()}" x1="${line ? 0 : 0}" y1="6" x2="${width}" y2="6"/>` : '';
    return `<svg viewBox="0 0 ${width} 12" focusable="false" aria-hidden="true">${across}${point}</svg>`;
}

// Returns the legend; its items are written by buildChartLegendItems.
export function buildChartLegendHTML( config )
{
    const classes = `ui-chart-legend ui-chart-legend-${config.mode.toLowerCase()} ui-chart-legend-${config.orientation.toLowerCase()}`
        + ( config.mode === 'STATIC' ? '' : ` ui-chart-legend-style-${config.selectionStyle.toLowerCase()}` );
    return config.mode === 'STATIC'
        ? `<ul id="${escapeHTML(config.id)}" class="${classes}" aria-label="${escapeHTML(config.label)}"></ul>`
        : `<div id="${escapeHTML(config.id)}" class="${classes}" role="group" aria-label="${escapeHTML(config.label)}"></div>`;
}

// Returns the name of an item: as it is, or cut to max characters with "…" (the full name hidden for screen readers,
// and kept in data-tooltip).
function nameHTML( name, max )
{
    if ( name.length <= max ) { return `<span class="ui-chart-legend-name">${escapeHTML(name)}</span>`; }
    return `<span class="ui-chart-legend-name" aria-hidden="true" data-tooltip="${escapeHTML(name)}">${escapeHTML(name.slice(0,max - 1).trimEnd())}…</span>`
        + `<span class="ui-chart-legend-visually-hidden">${escapeHTML(name)}</span>`;
}

// Returns the items: buttons for the selection (TOGGLE, HIGHLIGHT), or list items (STATIC). An unselected item shows a
// thin grey line instead of its mark.
export function buildChartLegendItems( items, selected, config )
{
    return items.map(( item, index ) =>
    {
        const on = config.mode === 'STATIC' || selected.includes(index);
        const style = on && item.color ? ` style="color:${escapeHTML(item.color)}"` : '';
        // The shape class stays last (charts and tests read it); the line type and the width come before it.
        const classes = on ? `${item.line ? `ui-chart-legend-with-line ui-chart-legend-line-type-${item.line.toLowerCase()} ` : ''}ui-chart-legend-mark-${item.shape.toLowerCase().replace(/_/g,'-')}` : 'ui-chart-legend-mark-off';
        const svg = on ? markSVG(item.shape,item.line) : markSVG('LINE',null);
        const content = `<span class="ui-chart-legend-mark ${classes}" aria-hidden="true"${style}>${svg}</span>${nameHTML(item.name,config.maxLabelLength)}`;
        if ( config.mode === 'STATIC' ) { return `<li class="ui-chart-legend-item" data-index="${index}">${content}</li>`; }
        const check = config.selectionStyle === 'CHIP' ? '<span class="ui-chart-legend-check fa-solid fa-check" aria-hidden="true"></span>' : '';
        return `<button type="button" class="ui-chart-legend-item" aria-pressed="${on}" data-index="${index}">${content}${check}</button>`;
    }).join('');
}
