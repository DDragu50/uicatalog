// KPIcardHTML.js
//
// GENERATED MARKUP.
// The card frame: heading (a link with href), optional description, the value, and empty hosts for the composed
// TrendIndicator, Sparkline and Meter (filled by KPIcardComponent.js).

// Escapes text inserted into generated HTML.
function escapeHTML( value ) { return String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }

// Returns the card for one state: { loading, valueText, comparison }.
export function buildKPIcardHTML( config, state )
{
    const id = escapeHTML(config.id);
    const classes = [ 'ui-kpicard', `ui-kpicard-${config.variant.toLowerCase()}`, config.href ? 'ui-kpicard-linked' : '' ].filter(Boolean).join(' ');
    const name = config.href ? `<a class="ui-kpicard-link" href="${escapeHTML(config.href)}">${escapeHTML(config.label)}</a>` : escapeHTML(config.label);
    const description = config.description ? `<p class="ui-kpicard-description">${escapeHTML(config.description)}</p>` : '';
    return `<article id="${id}" class="${classes}" aria-labelledby="${id}-label"${state.loading ? ' aria-busy="true"' : ''}>`
        + `<div class="ui-kpicard-header"><h${config.headingLevel} id="${id}-label" class="ui-kpicard-label">${name}</h${config.headingLevel}>${description}</div>`
        + `<div class="ui-kpicard-main"><p class="ui-kpicard-value">${buildKPIcardValue(config,state)}</p><div class="ui-kpicard-sparkline"></div></div>`
        + `<div class="ui-kpicard-footer"><div class="ui-kpicard-trend"></div><span class="ui-kpicard-comparison">${escapeHTML(state.comparison)}</span></div>`
        + '<div class="ui-kpicard-meter"></div>'
        + '</article>';
}

// Returns the content of the value line: the prefix, the number and the suffix, or the loading placeholder.
export function buildKPIcardValue( config, state )
{
    if ( state.loading ) { return `<span class="ui-kpicard-placeholder" aria-hidden="true"></span><span class="ui-kpicard-visually-hidden">${escapeHTML(config.texts.loading)}</span>`; }
    const prefix = config.prefix ? `<span class="ui-kpicard-prefix">${escapeHTML(config.prefix)}</span>` : '';
    const suffix = config.suffix ? `<span class="ui-kpicard-suffix">${escapeHTML(config.suffix)}</span>` : '';
    return `${prefix}<span class="ui-kpicard-number">${escapeHTML(state.valueText)}</span>${suffix}`;
}
