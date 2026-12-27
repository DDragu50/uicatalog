// KPIcardComponent.js
//
// COMPONENT COORDINATOR.
// A key figure card: the label (a link to the details with href), the value in large type, and the optional parts
// composed from other components: a TrendIndicator (the change) with a comparison text, a Sparkline (the recent
// values) and a Meter (the value against a goal). The card sets the parts' ids, names and language; the Meter follows
// the card's value. The target status is the card's (decided by the app) and is shown once: by the TrendIndicator
// when it is shown, else by the Meter (the Meter's bar keeps the status colour in both cases). Each part can be shown
// or hidden. While loading, the value is a placeholder and the parts are not shown.

import { mergeKPIcardConfig, validateKPIcardConfig, normalizeKPIcardPart, normalizeKPIcardEnum, isKPIcardValue, KPICARD_STATUSES, KPICARD_PARTS } from './KPIcardConfig.js';
import { buildKPIcardHTML, buildKPIcardValue } from './KPIcardHTML.js';
import { reportKPIcardIssue } from './KPIcardErrors.js';
import { renderTrendIndicator } from '../../common/trendIndicator/trendIndicatorIndex.js';
import { renderSparkline } from '../../common/sparkline/sparklineIndex.js';
import { renderMeter } from '../../common/meter/meterIndex.js';
import { resolveNumberLocale } from '../../services/numberFormat/numberFormatIndex.js';

const PART_NAMES = { trend:'TrendIndicator', sparkline:'Sparkline', meter:'Meter' };

// Renders a KPIcard and returns its runtime instance, or null after a developer error.
export function renderKPIcard( container, config )
{
    if ( !container ) { reportKPIcardIssue('CONTAINER_REQUIRED'); return null; }
    const merged = mergeKPIcardConfig(config);
    if ( validateKPIcardConfig(merged) ) { return null; }

    const id = merged.id;
    const number = new Intl.NumberFormat(resolveNumberLocale(merged.locale),merged.format);
    const state =
    {
        value:merged.value, loading:merged.loading, comparison:merged.comparison, status:merged.status,
        trend:merged.trend, sparkline:merged.sparkline, meter:merged.meter,
        visible:{ trend:merged.showTrend, sparkline:merged.showSparkline, meter:merged.showMeter }
    };
    const parts = { trend:null, sparkline:null, meter:null };
    const valueText = () => ( isKPIcardValue(state.value) ? number.format(state.value) : '' );

    container.innerHTML = buildKPIcardHTML(merged,{ ...state, valueText:valueText() });
    const root = container.firstElementChild;
    const hosts = { trend:root.querySelector('.ui-kpicard-trend'), sparkline:root.querySelector('.ui-kpicard-sparkline'), meter:root.querySelector('.ui-kpicard-meter') };

    // Whether a part is configured and shown.
    const shows = part => Boolean(state[part]) && state.visible[part];
    // Renders one part from its configuration; a part that cannot be rendered is reported and left out.
    const RENDER =
    {
        trend:() => renderTrendIndicator(hosts.trend,{ variant:'PILL', ...state.trend, status:state.status, ...( merged.href ? { showStatusText:true } : {} ), id:`${id}-trend`, label:merged.label, locale:merged.locale, size:'SMALL' }),
        sparkline:() => renderSparkline(hosts.sparkline,{ format:merged.format, prefix:merged.prefix, suffix:merged.suffix, ...state.sparkline, id:`${id}-sparkline`, label:merged.label, locale:merged.locale }),
        // The Meter shows the status itself only when the TrendIndicator does not.
        meter:() => renderMeter(hosts.meter,{ label:merged.texts.goal, format:merged.format, prefix:merged.prefix, suffix:merged.suffix, ...state.meter, status:state.status, showStatus:!shows('trend'), id:`${id}-meter`, value:state.value, locale:merged.locale })
    };
    function drawPart( part )
    {
        parts[part]?.destroy();
        parts[part] = null;
        hosts[part].innerHTML = '';
        if ( state.loading || !shows(part) ) { return; }
        parts[part] = RENDER[part]();
        if ( !parts[part] ) { reportKPIcardIssue('PART_FAILED',{ id, part:PART_NAMES[part] }); }
    }
    const drawParts = () => [ 'trend', 'sparkline', 'meter' ].forEach(drawPart);

    // Writes the value line and the busy state.
    function drawValue()
    {
        root.querySelector('.ui-kpicard-value').innerHTML = buildKPIcardValue(merged,{ loading:state.loading, valueText:valueText() });
        if ( state.loading ) { root.setAttribute('aria-busy','true'); } else { root.removeAttribute('aria-busy'); }
    }

    const instance =
    {
        id,
        // Returns the card element.
        getElement:() => root,
        // Changes the value (the Meter follows); a value that is not a finite number is refused.
        setValue:( value ) =>
        {
            if ( !isKPIcardValue(value) ) { reportKPIcardIssue('INVALID_VALUE',{ id, value, action:'; the previous value stays' }); return; }
            state.value = value;
            if ( !state.loading ) { drawValue(); parts.meter?.setValue(value); }
        },
        // Changes the target status (ON_TARGET, AT_RISK, OFF_TARGET, EXCEPTIONAL) or removes it ('NONE').
        setStatus:( status ) =>
        {
            state.status = normalizeKPIcardEnum(id,'status',status || 'NONE',KPICARD_STATUSES,state.status);
            parts.trend?.setStatus(state.status);
            parts.meter?.setStatus(state.status);
        },
        // Replaces the TrendIndicator configuration ({ value, goodWhen, … }), or removes it (null).
        setTrend:( trend ) => { state.trend = normalizeKPIcardPart(id,'trend',trend); drawPart('trend'); drawPart('meter'); },
        // Replaces the Sparkline configuration ({ data, type, … }), or removes it (null).
        setSparkline:( sparkline ) => { state.sparkline = normalizeKPIcardPart(id,'sparkline',sparkline); drawPart('sparkline'); },
        // Changes or removes ('') the comparison text, e.g. "vs last month".
        setComparison:( text ) => { state.comparison = String(text ?? '').trim(); root.querySelector('.ui-kpicard-comparison').textContent = state.comparison; },
        // Shows (true) or hides (false) a configured part: 'TREND', 'SPARKLINE' or 'METER'.
        setPartVisible:( part, visible ) =>
        {
            const name = normalizeKPIcardEnum(id,'part',part,KPICARD_PARTS,'');
            if ( !name ) { return; }
            const key = name.toLowerCase();
            state.visible[key] = Boolean(visible);
            drawPart(key);
            if ( key === 'trend' ) { drawPart('meter'); }
        },
        // Shows the placeholder (true) or the value and the parts (false).
        setLoading:( loading ) =>
        {
            const next = Boolean(loading);
            if ( next === state.loading ) { return; }
            if ( !next && !isKPIcardValue(state.value) ) { reportKPIcardIssue('INVALID_VALUE',{ id, value:state.value, action:'; set a value before loading ends' }); return; }
            state.loading = next;
            drawValue();
            drawParts();
        },
        // Destroys the parts, then clears the container.
        destroy:() => { Object.values(parts).forEach(part => part?.destroy()); container.innerHTML = ''; }
    };

    drawParts();
    return instance;
}
