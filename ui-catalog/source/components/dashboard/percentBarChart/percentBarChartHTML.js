// percentBarChartHTML.js
//
// GENERATED MARKUP.
// The chart block with hosts for the AxesFrame, the ChartLegend, the table Button and the Table, and the SVG of the
// stacked parts (drawn into the AxesFrame's marks layer).

// Escapes text inserted into generated HTML.
function escapeHTML( value ) { return String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }

const round = value => Math.round(value * 10) / 10;

// Returns the chart block.
export function buildPercentBarChartHTML( config )
{
    return `<div id="${escapeHTML(config.id)}" class="ui-percent-bar-chart${String(config.legend.orientation ?? '').toUpperCase() === 'VERTICAL' ? ' ui-percent-bar-chart-legend-side' : ''}">`
        + '<div class="ui-percent-bar-chart-frame"></div>'
        + '<div class="ui-percent-bar-chart-footer"><div class="ui-percent-bar-chart-legend"></div><div class="ui-percent-bar-chart-view"></div></div>'
        + `<div id="${escapeHTML(config.id)}-values" class="ui-percent-bar-chart-table" hidden></div>`
        + '</div>';
}

// Returns the SVG of the stacked parts: parts = [ { x, width, top, height, colorClass } ].
export function buildPercentBarChartParts( parts )
{
    return parts.filter(part => part.height >= 0.5).map(part => `<rect class="ui-percent-bar-chart-part ${part.colorClass}" x="${round(part.x)}" y="${round(part.top)}" width="${round(part.width)}" height="${round(part.height)}"/>`).join('');
}
