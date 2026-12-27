// pieChartHTML.js
//
// GENERATED MARKUP.
// The figure (heading, drawing with the slices and the donut's centre, details box, legend, table), and the SVG paths
// of the slices. The drawing is a 200 × 200 box scaled to its size.

import { pieChartLegendPlace } from './pieChartConfig.js';

// Escapes text inserted into generated HTML.
export function escapeHTML( value ) { return String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }

const round = value => Math.round(value * 100) / 100;
export const CENTRE = 100, OUTER = 96, INNER = 60;

// Returns the figure.
export function buildPieChartHTML( config )
{
    const id = escapeHTML(config.id), level = config.headingLevel;
    const description = config.description ? `<p class="ui-pie-chart-description">${escapeHTML(config.description)}</p>` : '';
    const place = pieChartLegendPlace(config.legend.position);
    return `<figure id="${id}" class="ui-pie-chart ui-pie-chart-${config.view.toLowerCase()} ui-pie-chart-legend-${place.side} ui-pie-chart-legend-align-${place.align}${place.beside ? ' ui-pie-chart-legend-side' : ''}${config.height !== 'default' ? ` ui-pie-chart-height-${config.height}` : ''}" aria-labelledby="${id}-title">`
        + `<div class="ui-pie-chart-header"><h${level} id="${id}-title" class="ui-pie-chart-title">${escapeHTML(config.title)}</h${level}>${description}</div>`
        + `<div class="ui-pie-chart-plot" tabindex="0" role="group" aria-label="${escapeHTML(config.texts.explore.replace('{title}',config.title))}">`
        + '<svg class="ui-pie-chart-svg" viewBox="0 0 200 200" aria-hidden="true" focusable="false"></svg>'
        + '<p class="ui-pie-chart-centre" aria-hidden="true"></p>'
        + '<div class="ui-pie-chart-details" aria-hidden="true" hidden></div>'
        + '</div>'
        + '<p class="ui-pie-chart-visually-hidden ui-pie-chart-announcer" aria-live="polite"></p>'
        + '<div class="ui-pie-chart-footer"><div class="ui-pie-chart-legend"></div><div class="ui-pie-chart-view"></div></div>'
        + `<div id="${id}-values" class="ui-pie-chart-table" hidden></div>`
        + '</figure>';
}

// Returns a point on a circle of radius r at angle a (radians, 0 at the top, clockwise).
const at = ( r, a ) => `${round(CENTRE + r * Math.sin(a))},${round(CENTRE - r * Math.cos(a))}`;

// Returns the path of a slice from angle a0 to a1; inner 0 for a pie.
export function slicePath( a0, a1, inner )
{
    const large = a1 - a0 > Math.PI ? 1 : 0;
    if ( a1 - a0 >= Math.PI * 2 - 1e-6 )
    {
        const ring = `M${at(OUTER,0)}A${OUTER},${OUTER} 0 1 1 ${at(OUTER,Math.PI)}A${OUTER},${OUTER} 0 1 1 ${at(OUTER,0)}Z`;
        return inner ? `${ring}M${at(inner,0)}A${inner},${inner} 0 1 0 ${at(inner,Math.PI)}A${inner},${inner} 0 1 0 ${at(inner,0)}Z` : ring;
    }
    if ( !inner ) { return `M${CENTRE},${CENTRE}L${at(OUTER,a0)}A${OUTER},${OUTER} 0 ${large} 1 ${at(OUTER,a1)}Z`; }
    return `M${at(OUTER,a0)}A${OUTER},${OUTER} 0 ${large} 1 ${at(OUTER,a1)}L${at(inner,a1)}A${inner},${inner} 0 ${large} 0 ${at(inner,a0)}Z`;
}

// Returns the SVG of the slices: slices = [ { a0, a1, colorClass, active } ].
export function buildPieChartSlices( slices, inner )
{
    return slices.map(( slice, index ) => `<path class="ui-pie-chart-slice ${slice.colorClass}${slice.active ? ' ui-pie-chart-slice-active' : ''}" data-index="${index}" d="${slicePath(slice.a0,slice.a1,inner)}" fill-rule="evenodd"/>`).join('');
}

// Returns the details box of a slice: { title, rows:[ { name, value, note } ], more }.
export function buildPieChartDetails( content )
{
    const rows = content.rows.map(row => `<li class="ui-pie-chart-detail"><span class="ui-pie-chart-detail-name">${escapeHTML(row.name)}</span><span class="ui-pie-chart-detail-value">${escapeHTML(row.value)}</span>${row.note ? `<span class="ui-pie-chart-detail-note">${escapeHTML(row.note)}</span>` : ''}</li>`).join('');
    return `<p class="ui-pie-chart-details-title">${escapeHTML(content.title)}</p><ul class="ui-pie-chart-details-list">${rows}</ul>${content.more ? `<p class="ui-pie-chart-details-more">${escapeHTML(content.more)}</p>` : ''}`;
}
