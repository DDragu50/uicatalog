// trendIndicatorComponent.js
//
// COMPONENT COORDINATOR.
// Works out the direction (UP, DOWN, FLAT) and the tone (good, bad, neutral) of the change, formats the number with
// Intl.NumberFormat (sign, then prefix, number, suffix) and writes the content. The target status is decided by the
// app; it comes first, and with it the arrow and the number are neutral, so only the status shape carries a colour.
// When the status text is hidden, a Tooltip (loaded only then) shows it on the shape.

import { mergeTrendIndicatorConfig, validateTrendIndicatorConfig, normalizeTrendIndicatorEnum, isTrendValue, TREND_INDICATOR_STATUSES } from './trendIndicatorConfig.js';
import { buildTrendIndicatorHTML, buildTrendIndicatorContent, STATUS_TEXT_KEYS, cssName } from './trendIndicatorHTML.js';
import { reportTrendIndicatorIssue } from './trendIndicatorErrors.js';
import { resolveNumberLocale } from '../../services/numberFormat/numberFormatIndex.js';

// Returns the direction of a change.
const directionOf = value => ( value > 0 ? 'UP' : value < 0 ? 'DOWN' : 'FLAT' );

// Returns the tone: neutral without a direction, for goodWhen NEUTRAL and when a status is shown.
function toneOf( direction, goodWhen, status )
{
    if ( direction === 'FLAT' || goodWhen === 'NEUTRAL' || status !== 'NONE' ) { return 'neutral'; }
    return direction === goodWhen ? 'good' : 'bad';
}

// Loads the Tooltip for the status shape (elements with data-tooltip inside the indicator), in a host after the
// indicator; if the module cannot be loaded, the browser reports it and the shape keeps its name for screen readers.
// Returns the function that removes it.
function attachStatusTooltip( container, root, id )
{
    const host = document.createElement('span');
    host.className = 'ui-tooltip-host';
    container.appendChild(host);
    let tooltip = null, removed = false;
    import('../tooltip/tooltipIndex.js').then(( { renderTooltip } ) =>
    {
        if ( removed ) { return; }
        tooltip = renderTooltip(host,{ id:`${id}-tooltip`, targets:{ within:root, selector:'[data-tooltip]', text:element => element.getAttribute('data-tooltip') }, showDelayMs:200 });
    }).catch(() => {});
    return () => { removed = true; tooltip?.destroy(); host.remove(); };
}

// Renders a TrendIndicator and returns its runtime instance, or null after a developer error.
export function renderTrendIndicator( container, config )
{
    if ( !container ) { reportTrendIndicatorIssue('CONTAINER_REQUIRED'); return null; }
    const merged = mergeTrendIndicatorConfig(config);
    if ( validateTrendIndicatorConfig(merged) ) { return null; }

    container.innerHTML = buildTrendIndicatorHTML(merged);
    const root = container.firstElementChild;
    const locale = resolveNumberLocale(merged.locale);
    const shown = new Intl.NumberFormat(locale,{ signDisplay:'exceptZero', ...merged.format });
    const spoken = new Intl.NumberFormat(locale,{ ...merged.format, signDisplay:'never' });
    const state = { value:merged.value, status:merged.status };
    let removeTooltip = null;

    // Returns the shown change: the sign, then the prefix, the number and the suffix ("+$1,250", "-3.1%").
    function display( value )
    {
        const parts = shown.formatToParts(value);
        const sign = parts.filter(part => part.type === 'plusSign' || part.type === 'minusSign').map(part => part.value).join('');
        const number = parts.filter(part => part.type !== 'plusSign' && part.type !== 'minusSign').map(part => part.value).join('');
        return `${sign}${merged.prefix}${number}${merged.suffix}`;
    }

    // Writes the content and the tone for the current value and status.
    function draw()
    {
        const direction = directionOf(state.value);
        const amount = `${merged.prefix}${spoken.format(Math.abs(state.value))}${merged.suffix}`;
        const change = direction === 'UP' ? merged.texts.increased : direction === 'DOWN' ? merged.texts.decreased : merged.texts.unchanged;
        const statusText = state.status === 'NONE' ? '' : merged.texts[STATUS_TEXT_KEYS[state.status]];
        // With a hidden status text the shape carries the status (a named image), so the sentence leaves it out.
        const spokenStatus = merged.showStatusText ? statusText : '';
        // "Revenue, On target, increased by 4.2%"; without a spoken status "Revenue increased by 4.2%".
        const changeText = change.replace('{value}',amount);
        const sentence = spokenStatus ? [ merged.label, spokenStatus, changeText ].filter(Boolean).join(', ') : [ merged.label, changeText ].filter(Boolean).join(' ');
        const tone = toneOf(direction,merged.goodWhen,state.status);
        root.className = root.className.replace(/\s*ui-trend-indicator-(tone|direction|status)-[a-z-]+/g,'')
            + ` ui-trend-indicator-tone-${tone} ui-trend-indicator-direction-${direction.toLowerCase()}` + ( state.status === 'NONE' ? '' : ` ui-trend-indicator-status-${cssName(state.status)}` );
        root.innerHTML = buildTrendIndicatorContent({ direction, display:display(state.value), sentence:sentence.charAt(0).toUpperCase() + sentence.slice(1), status:state.status, statusText, showStatusText:merged.showStatusText });
        if ( state.status !== 'NONE' && !merged.showStatusText && !removeTooltip ) { removeTooltip = attachStatusTooltip(container,root,merged.id); }
    }

    const instance =
    {
        id:merged.id,
        // Returns the indicator element.
        getElement:() => root,
        // Changes the value; a value that is not a finite number is refused and the previous one stays.
        setValue:( value ) => { if ( !isTrendValue(value) ) { reportTrendIndicatorIssue('INVALID_VALUE',{ id:merged.id, value, action:'; the previous value stays' }); return; } state.value = value; draw(); },
        // Changes the status (ON_TARGET, AT_RISK, OFF_TARGET, EXCEPTIONAL) or removes it ('NONE').
        setStatus:( status ) => { state.status = normalizeTrendIndicatorEnum(merged.id,'status',status || 'NONE',TREND_INDICATOR_STATUSES,state.status); draw(); },
        // Removes the Tooltip, then clears the container.
        destroy:() => { removeTooltip?.(); container.innerHTML = ''; }
    };

    draw();
    return instance;
}
