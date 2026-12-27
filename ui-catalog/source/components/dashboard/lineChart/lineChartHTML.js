// lineChartHTML.js
//
// GENERATED MARKUP.
// The chart block with hosts for the AxesFrame, the ChartLegend, the table Button and the Table, and the SVG drawn into
// the AxesFrame's marks layer: the target step (a target that changes), the context lines, the emphasised lines and their point
// shapes.

// Escapes text inserted into generated HTML.
function escapeHTML( value ) { return String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }

const round = value => Math.round(value * 10) / 10;

// Returns the chart block.
export function buildLineChartHTML( config )
{
    return `<div id="${escapeHTML(config.id)}" class="ui-line-chart${String(config.legend.orientation ?? '').toUpperCase() === 'VERTICAL' ? ' ui-line-chart-legend-side' : ''}">`
        + '<div class="ui-line-chart-frame"></div>'
        + '<div class="ui-line-chart-footer"><div class="ui-line-chart-legend"></div>'
        + '<div class="ui-line-chart-view"></div></div>'
        + `<div id="${escapeHTML(config.id)}-values" class="ui-line-chart-table" hidden></div>`
        + '</div>';
}

// Returns the path of a line through points [ { x, y } | null ] (a null value breaks the line).
export function linePath( points )
{
    let path = '', open = false;
    points.forEach(point =>
    {
        if ( !point ) { open = false; return; }
        path += `${open ? 'L' : 'M'}${round(point.x)},${round(point.y)}`;
        open = true;
    });
    return path;
}

// Returns a point shape of size s (pixels) centred on x, y, with the given classes after ui-line-chart-point.
export function pointShape( shape, x, y, s, classes )
{
    const h = s / 2, c = `ui-line-chart-point ${classes}`;
    if ( shape === 'CIRCLE' ) { return `<circle class="${c}" cx="${round(x)}" cy="${round(y)}" r="${round(h)}"/>`; }
    if ( shape === 'SQUARE' ) { return `<rect class="${c}" x="${round(x - h * 0.9)}" y="${round(y - h * 0.9)}" width="${round(s * 0.9)}" height="${round(s * 0.9)}"/>`; }
    if ( shape === 'TRIANGLE' ) { return `<polygon class="${c}" points="${round(x)},${round(y - h * 1.1)} ${round(x + h * 1.1)},${round(y + h * 0.8)} ${round(x - h * 1.1)},${round(y + h * 0.8)}"/>`; }
    return `<polygon class="${c}" points="${round(x)},${round(y - h * 1.2)} ${round(x + h * 1.2)},${round(y)} ${round(x)},${round(y + h * 1.2)} ${round(x - h * 1.2)},${round(y)}"/>`;
}

// Returns the path of a target that changes: a step through the bands; a category without a target breaks it.
// bands: [ { left, right, y } | null ].
export function targetStepPath( bands )
{
    let path = '', open = false;
    bands.forEach(band =>
    {
        if ( !band ) { open = false; return; }
        path += `${open ? 'L' : 'M'}${round(band.left)},${round(band.y)}H${round(band.right)}`;
        open = true;
    });
    return path;
}
