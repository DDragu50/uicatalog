// sparklineHTML.js
//
// GENERATED MARKUP.
// The drawing is an SVG in a 100 × 30 box stretched to the element (preserveAspectRatio="none"), so it follows any
// width; the line keeps its thickness (vector-effect in the stylesheet). The end dot is drawn in a second SVG,
// positioned in percentages, so it stays round when the drawing is stretched.

// Escapes text inserted into generated HTML.
function escapeHTML( value ) { return String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }

const WIDTH = 100, HEIGHT = 30, PAD = 3;

// Rounds a coordinate to two decimals (shorter markup).
const round = value => Math.round(value * 100) / 100;

// Returns the outer element; its content is written by buildSparklineContent.
export function buildSparklineHTML( config )
{
    const classes = [ 'ui-sparkline', `ui-sparkline-type-${config.type.toLowerCase()}`, `ui-sparkline-tone-${config.tone.toLowerCase()}`, config.fullWidth ? 'ui-sparkline-full-width' : '' ].filter(Boolean).join(' ');
    return `<span id="${escapeHTML(config.id)}" class="${classes}" role="img"></span>`;
}

// Returns the drawing of a series: { plot, marker } SVG markup.
export function buildSparklineContent( data, type, showLast )
{
    const bars = type === 'BAR';
    const min = Math.min(...data), max = Math.max(...data);
    const low = bars ? Math.min(0,min) : min, high = bars ? Math.max(0,max) : max;
    const span = high === low ? 1 : high - low;
    // Without variation the line is drawn in the middle.
    const y = value => round(high === low ? HEIGHT / 2 : HEIGHT - PAD - ( value - low ) / span * ( HEIGHT - 2 * PAD ));
    let shapes = '', marker = '';
    if ( bars )
    {
        const step = ( WIDTH - 2 * PAD ) / data.length, zero = y(0);
        shapes = data.map(( value, index ) =>
        {
            const top = Math.min(y(value),zero), height = Math.max(0.5,Math.abs(y(value) - zero));
            const earlier = showLast && index < data.length - 1 ? ' ui-sparkline-bar-earlier' : '';
            return `<rect class="ui-sparkline-bar${earlier}" x="${round(PAD + index * step + step * 0.15)}" y="${round(top)}" width="${round(step * 0.7)}" height="${round(height)}"/>`;
        }).join('');
    }
    else
    {
        const x = index => round(PAD + index * ( WIDTH - 2 * PAD ) / ( data.length - 1 ));
        const path = data.map(( value, index ) => `${index ? 'L' : 'M'}${x(index)},${y(value)}`).join('');
        if ( type === 'AREA' ) { shapes += `<path class="ui-sparkline-fill" d="${path}L${x(data.length - 1)},${HEIGHT}L${x(0)},${HEIGHT}Z"/>`; }
        shapes += `<path class="ui-sparkline-path" d="${path}"/>`;
        if ( showLast )
        {
            const cx = round(x(data.length - 1) / WIDTH * 100), cy = round(y(data.at(-1)) / HEIGHT * 100);
            marker = `<svg class="ui-sparkline-marker" aria-hidden="true" focusable="false"><circle class="ui-sparkline-last" cx="${cx}%" cy="${cy}%" r="3"/></svg>`;
        }
    }
    return `<svg class="ui-sparkline-plot" viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${shapes}</svg>${marker}`;
}
