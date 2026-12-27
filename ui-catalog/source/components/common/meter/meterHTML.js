// meterHTML.js
//
// GENERATED MARKUP.
// The label and the value above the bar, the bar (role="meter") with the fill and the target mark, and the status and
// the target below it. The visible value, status and target are aria-hidden: the meter's aria-valuetext says them.

// Escapes text inserted into generated HTML.
function escapeHTML( value ) { return String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }

// Returns the CSS name of an UPPER_CASE value (ON_TARGET → on-target).
export const cssName = value => value.toLowerCase().replace(/_/g,'-');

// Returns the outer element; its content is written by buildMeterContent.
export function buildMeterHTML( config ) { return `<div id="${escapeHTML(config.id)}" class="ui-meter"></div>`; }

// Returns the content for one state: { id, label, showValue, valueDisplay, valueText, now, min, max, share, targetShare,
// targetDisplay, status, statusText }.
export function buildMeterContent( state )
{
    const id = escapeHTML(state.id);
    const value = state.showValue ? `<span class="ui-meter-value" aria-hidden="true">${escapeHTML(state.valueDisplay)}</span>` : '';
    const target = state.targetShare === null ? '' : `<span class="ui-meter-target" style="--ui-meter-target:${state.targetShare}%"></span>`;
    const status = state.status === 'NONE' ? '' : `<span class="ui-meter-status"><span class="ui-meter-mark ui-meter-mark-${cssName(state.status)}"></span>${escapeHTML(state.statusText)}</span>`;
    const targetText = state.targetShare === null ? '' : `<span class="ui-meter-target-text">${escapeHTML(state.targetDisplay)}</span>`;
    const footer = status || targetText ? `<div class="ui-meter-footer" aria-hidden="true">${status}${targetText}</div>` : '';
    return `<div class="ui-meter-header"><span id="${id}-label" class="ui-meter-label">${escapeHTML(state.label)}</span>${value}</div>`
        + `<div class="ui-meter-track" role="meter" aria-labelledby="${id}-label" aria-valuemin="${state.min}" aria-valuemax="${state.max}" aria-valuenow="${state.now}" aria-valuetext="${escapeHTML(state.valueText)}">`
        + `<span class="ui-meter-fill" style="--ui-meter-share:${state.share}%"></span>${target}</div>`
        + footer;
}
