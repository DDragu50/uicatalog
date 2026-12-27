// barChartHTML.js
//
// GENERATED MARKUP.
// The chart block with hosts for the AxesFrame, the ChartLegend, the table Button and the Table, and the SVG of the
// bars (drawn into the AxesFrame's marks layer).

// Escapes text inserted into generated HTML.
function escapeHTML( value ) { return String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }

const round = value => Math.round(value * 10) / 10;

// Returns the chart block.
export function buildBarChartHTML( config )
{
    return `<div id="${escapeHTML(config.id)}" class="ui-bar-chart${String(config.legend.orientation ?? '').toUpperCase() === 'VERTICAL' ? ' ui-bar-chart-legend-side' : ''}">`
        + '<div class="ui-bar-chart-frame"></div>'
        + '<div class="ui-bar-chart-footer"><div class="ui-bar-chart-legend"></div><div class="ui-bar-chart-view"></div></div>'
        + `<div id="${escapeHTML(config.id)}-values" class="ui-bar-chart-table" hidden></div>`
        + '</div>';
}

// Returns the path of a bar from y1 (its end) to y0 (the zero line), rounded at its end.
export function barPath( x, width, y0, y1, radius )
{
    const height = Math.abs(y0 - y1);
    const r = Math.min(radius,width / 2,height);
    if ( height < 0.5 ) { return ''; }
    const up = y1 < y0, end = y1, base = y0, sign = up ? 1 : -1;
    return `M${round(x)},${round(base)}V${round(end + sign * r)}Q${round(x)},${round(end)} ${round(x + r)},${round(end)}H${round(x + width - r)}Q${round(x + width)},${round(end)} ${round(x + width)},${round(end + sign * r)}V${round(base)}Z`;
}

// Returns the SVG of the bars: shapes = [ { x, width, y0, y1, colorClass } ].
export function buildBarChartBars( shapes, radius )
{
    return shapes.map(shape => ( shape.y0 === shape.y1 ? '' : `<path class="ui-bar-chart-bar ${shape.colorClass}" d="${barPath(shape.x,shape.width,shape.y0,shape.y1,radius)}"/>` )).join('');
}

// Returns the SVG of the stars above the target: stars = [ { x, y (centre), size (width), colorClass } ], five points.
export function buildBarChartStars( stars )
{
    return stars.map(star =>
    {
        const outer = star.size / 2, inner = outer * 0.45;
        const points = Array.from({ length:10 },( _, step ) => { const angle = -Math.PI / 2 + step * Math.PI / 5, radius = step % 2 ? inner : outer; return `${round(star.x + radius * Math.cos(angle))},${round(star.y + radius * Math.sin(angle))}`; });
        return `<path class="ui-bar-chart-star ${star.colorClass}" d="M${points.join('L')}Z"/>`;
    }).join('');
}

// Returns the path of a target that changes: a step through the bands; a category without a target breaks it.
// bands: [ { left, right, y } | null ] (as in LineChart).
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
