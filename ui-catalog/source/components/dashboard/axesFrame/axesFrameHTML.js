// axesFrameHTML.js
//
// GENERATED MARKUP.
// The figure with its heading, the range bar (the periods shown, and the Buttons that move them), the drawing (one SVG
// with layers for the grid, the marks drawn by charts, the axes and the target) and a hidden summary. The SVG content of the grid,
// axes and target layers is written by buildAxesFrameLayers on every layout; the marks layer is never rewritten.

// Escapes text inserted into generated HTML and SVG.
export function escapeHTML( value ) { return String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }

// Rounds a coordinate to one decimal (shorter markup).
const round = value => Math.round(value * 10) / 10;

// Returns the figure. The range bar holds the values shown and three hosts for the Buttons (earlier, later, reset;
// step PAGE: previous, next, reset); movable false: the range text only (no Buttons are rendered). The value axis title (yTitle) is above the drawing, the category axis title (xTitle)
// under it.
export function buildAxesFrameHTML( config )
{
    const id = escapeHTML(config.id);
    const level = config.headingLevel;
    const description = config.description ? `<p class="ui-axes-frame-description">${escapeHTML(config.description)}</p>` : '';
    return `<figure id="${id}" class="ui-axes-frame" aria-labelledby="${id}-title">`
        + `<div class="ui-axes-frame-header"><h${level} id="${id}-title" class="ui-axes-frame-title">${escapeHTML(config.title)}</h${level}>${description}</div>`
        + `<div class="ui-axes-frame-navigation" role="group" aria-label="${escapeHTML(config.step === 'PAGE' ? config.texts.pageNavigation : config.texts.navigation)}">`
        + '<p class="ui-axes-frame-range" aria-live="polite"></p>'
        + '<span class="ui-axes-frame-button" data-button="earlier"></span><span class="ui-axes-frame-button" data-button="later"></span><span class="ui-axes-frame-button" data-button="reset"></span>'
        + '</div>'
        + ( config.yTitle ? `<p class="ui-axes-frame-y-title">${escapeHTML(config.yTitle)}</p>` : '' )
        + '<div class="ui-axes-frame-plot"><svg class="ui-axes-frame-svg" aria-hidden="true" focusable="false">'
        + '<g class="ui-axes-frame-focus"></g><g class="ui-axes-frame-grid"></g><g class="ui-axes-frame-marks"></g><g class="ui-axes-frame-axes"></g><g class="ui-axes-frame-target"></g><g class="ui-axes-frame-measure"></g>'
        + '</svg><div class="ui-axes-frame-details" aria-hidden="true" hidden></div></div>'
        + ( config.xTitle ? `<p class="ui-axes-frame-x-title">${escapeHTML(config.xTitle)}</p>` : '' )
        + '<p class="ui-axes-frame-visually-hidden ui-axes-frame-announcer" aria-live="polite"></p>'
        + '<p class="ui-axes-frame-visually-hidden ui-axes-frame-summary"></p>'
        + '</figure>';
}

// Returns the SVG content of the grid, axes and target layers for one layout.
export function buildAxesFrameLayers( layout, options )
{
    const { plot, ticks, tickLength } = layout;
    const right = plot.left + plot.width, bottom = plot.top + plot.height;
    let grid = '', axes = '', target = '';
    if ( options.showGrid ) { grid = ticks.map(tick => `<line class="ui-axes-frame-grid-line" x1="${round(plot.left)}" x2="${round(right)}" y1="${round(tick.y)}" y2="${round(tick.y)}"/>`).join(''); }
    if ( options.showYAxis )
    {
        axes += `<line class="ui-axes-frame-axis-line" x1="${round(plot.left)}" x2="${round(plot.left)}" y1="${round(plot.top)}" y2="${round(bottom)}"/>`;
        axes += ticks.map(tick => `<line class="ui-axes-frame-tick" x1="${round(plot.left - tickLength)}" x2="${round(plot.left)}" y1="${round(tick.y)}" y2="${round(tick.y)}"/>`
            + `<text class="ui-axes-frame-label ui-axes-frame-y-label" x="${round(plot.left - tickLength * 2)}" y="${round(tick.y)}" dy="0.35em" text-anchor="end">${escapeHTML(tick.text)}</text>`).join('');
    }
    if ( options.showXAxis )
    {
        axes += `<line class="ui-axes-frame-axis-line" x1="${round(plot.left)}" x2="${round(right)}" y1="${round(layout.baseline)}" y2="${round(layout.baseline)}"/>`;
        axes += layout.categories.map(category =>
        {
            const tick = `<line class="ui-axes-frame-tick" x1="${round(category.x)}" x2="${round(category.x)}" y1="${round(bottom)}" y2="${round(bottom + tickLength)}"/>`;
            if ( !category.text ) { return tick; }   // movable false: a label left out where they do not fit
            const title = category.text === category.label ? '' : `<title>${escapeHTML(category.label)}</title>`;
            if ( layout.labelAngle === 'VERTICAL' )
            {
                const y = bottom + tickLength * 2;
                return `${tick}<text class="ui-axes-frame-label ui-axes-frame-x-label" x="${round(category.x)}" y="${round(y)}" dy="0.35em" text-anchor="end" transform="rotate(-90 ${round(category.x)} ${round(y)})">${title}${escapeHTML(category.text)}</text>`;
            }
            if ( layout.labelAngle === 'DIAGONAL' )
            {
                const y = bottom + tickLength * 2;
                return `${tick}<text class="ui-axes-frame-label ui-axes-frame-x-label" x="${round(category.x)}" y="${round(y)}" dy="0.35em" text-anchor="end" transform="rotate(-45 ${round(category.x)} ${round(y)})">${title}${escapeHTML(category.text)}</text>`;
            }
            return `${tick}<text class="ui-axes-frame-label ui-axes-frame-x-label" x="${round(category.x)}" y="${round(bottom + tickLength * 2)}" dy="0.8em" text-anchor="middle">${title}${escapeHTML(category.text)}</text>`;
        }).join('');
    }
    if ( layout.target )
    {
        const y = round(layout.target.y);
        target = `<line class="ui-axes-frame-target-line" x1="${round(plot.left)}" x2="${round(right)}" y1="${y}" y2="${y}"/>`
            + `<text class="ui-axes-frame-label ui-axes-frame-target-label" x="${round(right)}" y="${y}" dy="-0.4em" text-anchor="end">${escapeHTML(layout.target.text)}</text>`;
    }
    return { grid, axes, target };
}

// Returns the highlighted column of a category (the details' place).
export function buildAxesFrameFocus( layout, x )
{
    return `<rect class="ui-axes-frame-focus-band" x="${round(x - layout.band / 2)}" y="${round(layout.plot.top)}" width="${round(layout.band)}" height="${round(layout.plot.height)}"/>`;
}

// Returns the SVG of a mark (aria-hidden): an optional line across (SOLID, DOTTED, DASHED) and an optional point shape in
// its middle. Coordinates are in a 12-unit-high box (24 wide with a line); fills and strokes come from the stylesheet
// (currentColor: the item's colour; empty shapes: the surface inside).
function markSVG( shape, line )
{
    const width = line ? 24 : 12, x = width / 2, empty = shape.startsWith('EMPTY_'), base = empty ? shape.slice(6) : shape;
    const cls = empty ? ` class="ui-axes-frame-detail-shape-empty"` : '';
    let point = '';
    if ( base === 'CIRCLE' ) { point = `<circle${cls} cx="${x}" cy="6" r="${empty ? 4.25 : 5}"/>`; }
    if ( base === 'SQUARE' ) { point = empty ? `<rect${cls} x="${x - 4}" y="2" width="8" height="8"/>` : `<rect x="${x - 4.5}" y="1.5" width="9" height="9"/>`; }
    if ( base === 'TRIANGLE' ) { point = empty ? `<polygon${cls} points="${x},1.8 ${x + 4.8},10.3 ${x - 4.8},10.3"/>` : `<polygon points="${x},0.5 ${x + 5.6},11 ${x - 5.6},11"/>`; }
    if ( base === 'DIAMOND' ) { point = empty ? `<polygon${cls} points="${x},1 ${x + 5},6 ${x},11 ${x - 5},6"/>` : `<polygon points="${x},0 ${x + 6},6 ${x},12 ${x - 6},6"/>`; }
    if ( base === 'CROSS' ) { point = `<path class="ui-axes-frame-detail-shape-cross" d="M${x - 4},2L${x + 4},10M${x + 4},2L${x - 4},10"/>`; }
    const kind = line ?? ( base === 'LINE' ? 'SOLID' : null );
    const across = kind ? `<line class="ui-axes-frame-detail-line ui-axes-frame-detail-line-${kind.toLowerCase()}" x1="${line ? 0 : 0}" y1="6" x2="${width}" y2="6"/>` : '';
    return `<svg viewBox="0 0 ${width} 12" focusable="false" aria-hidden="true">${across}${point}</svg>`;
}

// A five-point star in a 12 × 12 box (inner radius 0.45 of the outer), as BarChart draws above the target.
const STAR_PATH = Array.from({ length:10 },( _, step ) => { const angle = -Math.PI / 2 + step * Math.PI / 5, radius = step % 2 ? 2.7 : 6; return `${( 6 + radius * Math.cos(angle) ).toFixed(2)},${( 6 + radius * Math.sin(angle) ).toFixed(2)}`; }).reduce(( path, point, index ) => `${path}${index ? 'L' : 'M'}${point}`,'') + 'Z';

// Returns the details box of a category: a title and one row per series (a mark: its line type and point shape in its
// colour, as in ChartLegend; the name, the value and a note).
export function buildAxesFrameDetails( content )
{
    const rows = ( content.rows ?? [] ).map(row =>
    {
        const shape = String(row.shape || 'SQUARE').toUpperCase(), line = [ 'SOLID', 'DOTTED', 'DASHED' ].includes(String(row.line ?? '').toUpperCase()) ? String(row.line).toUpperCase() : null;
        const mark = row.color ? `<span class="ui-axes-frame-detail-mark${line ? ` ui-axes-frame-detail-with-line ui-axes-frame-detail-line-type-${line.toLowerCase()}` : ''} ui-axes-frame-detail-mark-${shape.toLowerCase().replace(/_/g,'-')}" style="color:${escapeHTML(row.color)}">${markSVG(shape,line)}</span>` : '';
        // noteMark STAR: a small star in the row's colour before the note (e.g. BarChart's mark above the target).
        const star = String(row.noteMark ?? '').toUpperCase() === 'STAR' ? `<svg class="ui-axes-frame-detail-note-mark" viewBox="0 0 12 12" focusable="false" aria-hidden="true"${row.color ? ` style="color:${escapeHTML(row.color)}"` : ''}><path d="${STAR_PATH}"/></svg>` : '';
        const note = row.note ? `<span class="ui-axes-frame-detail-note">${star}${escapeHTML(row.note)}</span>` : '';
        return `<li class="ui-axes-frame-detail">${mark}<span class="ui-axes-frame-detail-name">${escapeHTML(row.name)}</span><span class="ui-axes-frame-detail-value">${escapeHTML(row.value)}</span>${note}</li>`;
    }).join('');
    return `<p class="ui-axes-frame-details-title">${escapeHTML(content.title)}</p>${rows ? `<ul class="ui-axes-frame-details-list">${rows}</ul>` : ''}${content.more ? `<p class="ui-axes-frame-details-more">${escapeHTML(content.more)}</p>` : ''}`;
}
