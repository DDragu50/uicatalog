// meterComponent.js
//
// COMPONENT COORDINATOR.
// Works out the share of the range (kept between 0 and 100 %), formats the numbers with Intl.NumberFormat, writes the
// spoken value (value, target, status) and redraws on every change. The target status is decided by the app.
// Imports no other framework component.

import { mergeMeterConfig, validateMeterConfig, normalizeMeterEnum, normalizeMeterTarget, isMeterNumber, METER_STATUSES } from './meterConfig.js';
import { buildMeterHTML, buildMeterContent, cssName } from './meterHTML.js';
import { reportMeterIssue } from './meterErrors.js';
import { resolveNumberLocale } from '../../services/numberFormat/numberFormatIndex.js';

const STATUS_TEXT_KEYS = { ON_TARGET:'onTarget', AT_RISK:'atRisk', OFF_TARGET:'offTarget', EXCEPTIONAL:'exceptional' };

// Replaces {name} placeholders.
const fill = ( text, values ) => text.replace(/\{(\w+)\}/g,( match, key ) => values[key] ?? match);

// Renders a Meter and returns its runtime instance, or null after a developer error.
export function renderMeter( container, config )
{
    if ( !container ) { reportMeterIssue('CONTAINER_REQUIRED'); return null; }
    const merged = mergeMeterConfig(config);
    if ( validateMeterConfig(merged) ) { return null; }

    container.innerHTML = buildMeterHTML(merged);
    const root = container.firstElementChild;
    const number = new Intl.NumberFormat(resolveNumberLocale(merged.locale),merged.format);
    const { min, max, texts } = merged;
    const state = { value:merged.value, target:merged.target, status:merged.status };
    const share = value => Math.round(Math.min(100,Math.max(0,( value - min ) / ( max - min ) * 100)) * 100) / 100;

    // Draws the meter for the current value, target and status.
    function draw()
    {
        const text = value => `${merged.prefix}${number.format(value)}${merged.suffix}`;
        const values = { value:text(state.value), max:text(max), min:text(min), target:state.target === null ? '' : text(state.target) };
        // With showStatus false the status keeps only its colour on the bar (another part shows and says it).
        const statusText = state.status === 'NONE' || !merged.showStatus ? '' : texts[STATUS_TEXT_KEYS[state.status]];
        const valueText = [ fill(texts.valueText,values), state.target === null ? '' : fill(texts.targetText,values), statusText ].filter(Boolean).join(', ');
        root.className = `ui-meter${state.status === 'NONE' ? '' : ` ui-meter-status-${cssName(state.status)}`}`;
        root.innerHTML = buildMeterContent({ id:merged.id, label:merged.label, showValue:merged.showValue, valueDisplay:fill(texts.value,values), valueText,
            now:Math.min(max,Math.max(min,state.value)), min, max, share:share(state.value), targetShare:state.target === null ? null : share(state.target),
            targetDisplay:fill(texts.target,values), status:merged.showStatus ? state.status : 'NONE', statusText });
    }

    const instance =
    {
        id:merged.id,
        // Returns the meter element (the outer block).
        getElement:() => root,
        // Changes the value; a value that is not a finite number is refused and the previous one stays.
        setValue:( value ) => { if ( !isMeterNumber(value) ) { reportMeterIssue('INVALID_VALUE',{ id:merged.id, key:'value', value, action:'; the previous value stays' }); return; } state.value = value; draw(); },
        // Changes the target, or removes it (null).
        setTarget:( target ) => { state.target = normalizeMeterTarget(merged.id,target); draw(); },
        // Changes the status (ON_TARGET, AT_RISK, OFF_TARGET, EXCEPTIONAL) or removes it ('NONE').
        setStatus:( status ) => { state.status = normalizeMeterEnum(merged.id,'status',status || 'NONE',METER_STATUSES,state.status); draw(); },
        // Clears the container.
        destroy:() => { container.innerHTML = ''; }
    };

    draw();
    return instance;
}
