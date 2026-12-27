// paretoChartHTML.js
//
// GENERATED MARKUP.
// A figure with a real table: rank, name, then the columns in the variant's order — DEFAULT: trend, bar (hidden from
// screen readers), value; VALUES_FIRST: value, trend, bar — then previous, share and running total. The previous and
// trend columns exist only when an item has a previous value (previous also only with showPrevious). The row where the threshold is reached
// is followed by a row that says so.

// Escapes text inserted into generated HTML.
function escapeHTML( value ) { return String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }

// Returns the figure; its table head and body are written by buildParetoChartHead and buildParetoChartRows.
export function buildParetoChartHTML( config )
{
    const id = escapeHTML(config.id), level = config.headingLevel;
    const description = config.description ? `<p class="ui-pareto-chart-description">${escapeHTML(config.description)}</p>` : '';
    return `<figure id="${id}" class="ui-pareto-chart ui-pareto-chart-${config.variant.toLowerCase().replace(/_/g,'-')} ui-pareto-chart-color-${config.barColor.toLowerCase().replace(/_/g,'-')}" aria-labelledby="${id}-title">`
        + `<div class="ui-pareto-chart-header"><h${level} id="${id}-title" class="ui-pareto-chart-title">${escapeHTML(config.title)}</h${level}>${description}</div>`
        + `<table class="ui-pareto-chart-table" aria-labelledby="${id}-title"><thead><tr></tr></thead><tbody></tbody></table>`
        + '</figure>';
}

// Returns the column keys in order: rank, name, the variant's order, then previous, share and running total (when shown).
export function paretoChartColumns( options )
{
    const trend = options.hasPrevious ? [ 'trend' ] : [];
    const middle = options.variant === 'VALUES_FIRST' ? [ 'value', ...trend, 'bar' ] : [ ...trend, 'bar', 'value' ];
    return [ 'rank', 'name', ...middle, ...( options.hasPrevious && options.showPrevious ? [ 'previous' ] : [] ), ...( options.showShare ? [ 'share' ] : [] ), ...( options.showCumulative ? [ 'cumulative' ] : [] ) ];
}

// Returns the head row: a header per column (the bar has none; the trend's header is for screen readers only).
export function buildParetoChartHead( columns, texts )
{
    return columns.map(column =>
    {
        if ( column === 'bar' ) { return '<td class="ui-pareto-chart-bar-cell" aria-hidden="true"></td>'; }
        if ( column === 'trend' ) { return `<th scope="col" class="ui-pareto-chart-trend"><span class="ui-pareto-chart-visually-hidden">${escapeHTML(texts.trend)}</span></th>`; }
        return `<th scope="col" class="ui-pareto-chart-${column}">${escapeHTML(texts[column])}</th>`;
    }).join('');
}

// A slim arrow (a 1.25 stroke in the text colour); down is the same arrow turned.
const ARROW = '<svg viewBox="0 0 12 12" focusable="false"><path d="M6 10.5V1.75M2.5 5.25 6 1.75l3.5 3.5"/></svg>';

// Returns the rows: rows = [ { rank, name, valueText, previousText, trend (UP, DOWN, SAME or null), trendText,
// shareText, cumulativeText, length, vital, other } ]; the threshold row after the position thresholdAfter (-1: none);
// the last row of the vital few gets ui-pareto-chart-row-last-vital (more space above the threshold line).
export function buildParetoChartRows( rows, columns, options )
{
    const cell = ( row, column ) =>
    {
        if ( column === 'rank' ) { return `<td class="ui-pareto-chart-rank">${row.rank}</td>`; }
        if ( column === 'name' ) { return `<th scope="row" class="ui-pareto-chart-name">${escapeHTML(row.name)}${row.vital ? `<span class="ui-pareto-chart-visually-hidden">, ${escapeHTML(options.vitalText)}</span>` : ''}</th>`; }
        if ( column === 'bar' ) { return `<td class="ui-pareto-chart-bar-cell" aria-hidden="true"><span class="ui-pareto-chart-bar" style="--ui-pareto-chart-length:${Math.round(row.length * 1000) / 10}%"></span></td>`; }
        if ( column === 'trend' )
        {
            const mark = row.trend === 'UP' || row.trend === 'DOWN' ? `<span class="ui-pareto-chart-trend-icon ui-pareto-chart-trend-${row.trend.toLowerCase()}" aria-hidden="true">${ARROW}</span>` : row.trend === 'SAME' ? '<span class="ui-pareto-chart-trend-icon" aria-hidden="true">–</span>' : '';
            return `<td class="ui-pareto-chart-trend">${mark}<span class="ui-pareto-chart-visually-hidden">${escapeHTML(row.trendText)}</span></td>`;
        }
        return `<td class="ui-pareto-chart-${column}">${escapeHTML(row[`${column}Text`])}</td>`;
    };
    return rows.map(( row, position ) =>
    {
        const classes = [ 'ui-pareto-chart-row', row.vital ? 'ui-pareto-chart-row-vital' : '', position === options.thresholdAfter ? 'ui-pareto-chart-row-last-vital' : '', row.other ? 'ui-pareto-chart-row-other' : '' ].filter(Boolean).join(' ');
        const line = position === options.thresholdAfter ? `<tr class="ui-pareto-chart-threshold"><td colspan="${columns.length}">${escapeHTML(options.thresholdText)}</td></tr>` : '';
        return `<tr class="${classes}">${columns.map(column => cell(row,column)).join('')}</tr>${line}`;
    }).join('');
}
