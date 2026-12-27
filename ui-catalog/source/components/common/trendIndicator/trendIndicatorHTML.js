// trendIndicatorHTML.js
//
// GENERATED MARKUP.
// The optional status shape (and its text), the arrow, the signed number and the hidden sentence for screen readers.
// Everything visible is aria-hidden, except the status shape when its text is hidden (then it is a named, focusable
// image with a Tooltip).

// Escapes text inserted into generated HTML.
function escapeHTML( value ) { return String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }

// Arrow paths in a 16 × 16 box: up, down and sideways (no change).
const ARROWS = { UP:'M8 2.5l5.5 6.5H10v4.5H6V9H2.5z', DOWN:'M8 13.5L2.5 7H6V2.5h4V7h3.5z', FLAT:'M13.5 8L7 13.5V10H2.5V6H7V2.5z' };

// The texts key of each status.
export const STATUS_TEXT_KEYS = { ON_TARGET:'onTarget', AT_RISK:'atRisk', OFF_TARGET:'offTarget', EXCEPTIONAL:'exceptional' };

// Returns the CSS name of an UPPER_CASE value (ON_TARGET → on-target).
export const cssName = value => value.toLowerCase().replace(/_/g,'-');

// Returns the outer element; its content is written by buildTrendIndicatorContent.
export function buildTrendIndicatorHTML( config )
{
    const classes = [ 'ui-trend-indicator', `ui-trend-indicator-size-${cssName(config.size)}`, `ui-trend-indicator-${cssName(config.variant)}` ].join(' ');
    return `<span id="${escapeHTML(config.id)}" class="${classes}"></span>`;
}

// Returns the content for one state: { direction, display, sentence, status, statusText, showStatusText }.
// The status comes first. With its text, the status is read in the sentence; without it, the shape is a focusable
// image named by the status, and the Tooltip shows the name (data-tooltip).
export function buildTrendIndicatorContent( state )
{
    let status = '';
    if ( state.status !== 'NONE' )
    {
        const mark = `ui-trend-indicator-mark ui-trend-indicator-mark-${cssName(state.status)}`;
        status = state.showStatusText
            ? `<span class="ui-trend-indicator-status" aria-hidden="true"><span class="${mark}"></span><span class="ui-trend-indicator-status-text">${escapeHTML(state.statusText)}</span></span>`
            : `<span class="ui-trend-indicator-status"><span class="${mark}" role="img" tabindex="0" aria-label="${escapeHTML(state.statusText)}" data-tooltip="${escapeHTML(state.statusText)}"></span></span>`;
    }
    const arrow = `<svg class="ui-trend-indicator-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="${ARROWS[state.direction]}"/></svg>`;
    const value = `<span class="ui-trend-indicator-value" aria-hidden="true">${escapeHTML(state.display)}</span>`;
    return `${status}${arrow}${value}<span class="ui-trend-indicator-visually-hidden">${escapeHTML(state.sentence)}</span>`;
}
