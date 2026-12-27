// radarChartHTML.js
//
// GENERATED MARKUP.
// The figure (heading, drawing, details box, legend, table) and the SVG of one layout: rings, spokes, branch labels,
// the scale on the first spoke, the polygons and the point shapes. Coordinates are pixels (viewBox = the size).

import { radarChartLegendPlace } from './radarChartConfig.js';

// Escapes text inserted into generated HTML and SVG.
export function escapeHTML( value ) { return String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }

const round = value => Math.round(value * 10) / 10;

// Returns the figure.
export function buildRadarChartHTML( config )
{
    const id = escapeHTML(config.id), level = config.headingLevel;
    const description = config.description ? `<p class="ui-radar-chart-description">${escapeHTML(config.description)}</p>` : '';
    const place = radarChartLegendPlace(config.legend.position);
    const classes = `ui-radar-chart ui-radar-chart-legend-${place.side} ui-radar-chart-legend-align-${place.align}${place.beside ? ' ui-radar-chart-legend-side' : ''}${config.height !== 'default' ? ` ui-radar-chart-height-${config.height}` : ''}`;
    return `<figure id="${id}" class="${classes}" aria-labelledby="${id}-title">`
        + `<div class="ui-radar-chart-header"><h${level} id="${id}-title" class="ui-radar-chart-title">${escapeHTML(config.title)}</h${level}>${description}</div>`
        + `<div class="ui-radar-chart-plot" tabindex="0" role="group" aria-label="${escapeHTML(config.texts.explore.replace('{title}',config.title))}">`
        + '<svg class="ui-radar-chart-svg" aria-hidden="true" focusable="false"><g class="ui-radar-chart-measure"><text class="ui-radar-chart-label"></text></g><g class="ui-radar-chart-drawing"></g></svg>'
        + '<div class="ui-radar-chart-details" aria-hidden="true" hidden></div>'
        + '</div>'
        + '<p class="ui-radar-chart-visually-hidden ui-radar-chart-announcer" aria-live="polite"></p>'
        + '<div class="ui-radar-chart-footer"><div class="ui-radar-chart-keys"><div class="ui-radar-chart-legend"></div><div class="ui-radar-chart-reference" hidden></div></div><div class="ui-radar-chart-view"></div></div>'
        + `<div id="${id}-values" class="ui-radar-chart-table" hidden></div>`
        + '</figure>';
}

// Returns a point shape of size s centred on x, y (CIRCLE, TRIANGLE, SQUARE).
function pointShape( shape, x, y, s, slot )
{
    const h = s / 2, c = `ui-radar-chart-point ui-radar-chart-slot-${slot}`;
    if ( shape === 'CIRCLE' ) { return `<circle class="${c}" cx="${round(x)}" cy="${round(y)}" r="${round(h)}"/>`; }
    if ( shape === 'SQUARE' ) { return `<rect class="${c}" x="${round(x - h * 0.9)}" y="${round(y - h * 0.9)}" width="${round(s * 0.9)}" height="${round(s * 0.9)}"/>`; }
    if ( shape === 'EMPTY_CIRCLE' ) { return `<circle class="${c} ui-radar-chart-point-empty" cx="${round(x)}" cy="${round(y)}" r="${round(h * 0.85)}"/>`; }
    if ( shape === 'CROSS' ) { const d = h * 0.85; return `<path class="${c} ui-radar-chart-point-cross" d="M${round(x - d)} ${round(y - d)}L${round(x + d)} ${round(y + d)}M${round(x + d)} ${round(y - d)}L${round(x - d)} ${round(y + d)}"/>`; }
    if ( shape === 'DIAMOND' ) { return `<polygon class="${c}" points="${round(x)},${round(y - h * 1.2)} ${round(x + h * 1.2)},${round(y)} ${round(x)},${round(y + h * 1.2)} ${round(x - h * 1.2)},${round(y)}"/>`; }
    return `<polygon class="${c}" points="${round(x)},${round(y - h * 1.1)} ${round(x + h * 1.1)},${round(y + h * 0.8)} ${round(x - h * 1.1)},${round(y + h * 0.8)}"/>`;
}

// Returns the SVG of a layout: { centre, radius, rings:[ { r, text } ], spokes:[ { x, y, lx, ly, anchor, label, title } ],
// context:[ points ], emphasis:[ { slot, shape, points } ], median:points or null, markers, active, marker }.
export function buildRadarChartDrawing( layout )
{
    const { centre:c } = layout;
    const polygon = points => points.map(point => `${round(point.x)},${round(point.y)}`).join(' ');
    let svg = layout.rings.map(ring => `<polygon class="ui-radar-chart-ring" points="${polygon(layout.spokes.map(spoke => ( { x:c + ( spoke.x - c ) * ring.r / layout.radius, y:c + ( spoke.y - c ) * ring.r / layout.radius } )))}"/>`).join('');
    svg += layout.spokes.map(( spoke, index ) => `<line class="ui-radar-chart-spoke${index === layout.active ? ' ui-radar-chart-spoke-active' : ''}" x1="${c}" y1="${c}" x2="${round(spoke.x)}" y2="${round(spoke.y)}"/>`).join('');
    svg += layout.rings.map(ring => `<text class="ui-radar-chart-label ui-radar-chart-scale" x="${round(c + 4)}" y="${round(c - ring.r)}" dy="1.1em">${escapeHTML(ring.text)}</text>`).join('');
    svg += layout.spokes.map(( spoke, index ) => `<text class="ui-radar-chart-label ui-radar-chart-branch${index === layout.active ? ' ui-radar-chart-branch-active' : ''}" x="${round(spoke.lx)}" y="${round(spoke.ly)}" dy="0.35em" text-anchor="${spoke.anchor}">${spoke.title ? `<title>${escapeHTML(spoke.title)}</title>` : ''}${escapeHTML(spoke.label)}</text>`).join('');
    svg += layout.context.map(points => `<polygon class="ui-radar-chart-shape ui-radar-chart-context" points="${polygon(points)}"/>`).join('');
    svg += layout.emphasis.map(set => `<polygon class="ui-radar-chart-shape ui-radar-chart-area ui-radar-chart-slot-${set.slot}" points="${polygon(set.points)}"/>`
        + ( layout.markers ? set.points.map(point => pointShape(set.shape,point.x,point.y,layout.marker,set.slot)).join('') : '' )).join('');
    // The median of each branch, over every set: a dotted grey outline on top.
    if ( layout.median ) { svg += `<polygon class="ui-radar-chart-shape ui-radar-chart-median" points="${polygon(layout.median)}"/>`; }
    return svg;
}

// Returns the details box: { title, rows:[ { name, value, color, shape } ], more }; shape: circle, triangle, square,
// line (markers off) or median (a dotted line).
export function buildRadarChartDetails( content )
{
    const rows = content.rows.map(row => `<li class="ui-radar-chart-detail">${row.shape ? `<span class="ui-radar-chart-detail-mark ui-radar-chart-detail-mark-${row.shape.toLowerCase()}"${row.color ? ` style="background-color:${escapeHTML(row.color)}"` : ''}></span>` : ''}<span class="ui-radar-chart-detail-name">${escapeHTML(row.name)}</span><span class="ui-radar-chart-detail-value">${escapeHTML(row.value)}</span></li>`).join('');
    return `<p class="ui-radar-chart-details-title">${escapeHTML(content.title)}</p><ul class="ui-radar-chart-details-list">${rows}</ul>${content.more ? `<p class="ui-radar-chart-details-more">${escapeHTML(content.more)}</p>` : ''}`;
}
