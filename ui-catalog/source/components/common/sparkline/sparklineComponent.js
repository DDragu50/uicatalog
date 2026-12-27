// sparklineComponent.js
//
// COMPONENT COORDINATOR.
// Draws the series and writes the spoken summary (first, last, lowest and highest value) as the accessible name of
// the image. Imports no other framework component.

import { mergeSparklineConfig, validateSparklineConfig, isSparklineData } from './sparklineConfig.js';
import { buildSparklineHTML, buildSparklineContent } from './sparklineHTML.js';
import { reportSparklineIssue } from './sparklineErrors.js';
import { resolveNumberLocale } from '../../services/numberFormat/numberFormatIndex.js';

// Renders a Sparkline and returns its runtime instance, or null after a developer error.
export function renderSparkline( container, config )
{
    if ( !container ) { reportSparklineIssue('CONTAINER_REQUIRED'); return null; }
    const merged = mergeSparklineConfig(config);
    if ( validateSparklineConfig(merged) ) { return null; }

    container.innerHTML = buildSparklineHTML(merged);
    const root = container.firstElementChild;
    const number = new Intl.NumberFormat(resolveNumberLocale(merged.locale),merged.format);
    let data = merged.data;

    // Draws the series and writes the summary.
    function draw()
    {
        root.innerHTML = buildSparklineContent(data,merged.type,merged.showLast);
        const values = { label:merged.label, first:data[0], last:data.at(-1), min:Math.min(...data), max:Math.max(...data) };
        let summary = merged.texts.summary.replace(/\{(\w+)\}/g,( match, key ) => ( key in values ? ( key === 'label' ? values.label : `${merged.prefix}${number.format(values[key])}${merged.suffix}` ) : match ));
        if ( !merged.label ) { summary = summary.replace(/^[\s:,.-]+/,''); summary = summary.charAt(0).toUpperCase() + summary.slice(1); }
        root.setAttribute('aria-label',summary);
    }

    const instance =
    {
        id:merged.id,
        // Returns the image element.
        getElement:() => root,
        // Changes the series; data that is not a list of at least two finite numbers is refused and the drawing stays.
        setData:( next ) => { if ( !isSparklineData(next) ) { reportSparklineIssue('INVALID_DATA',{ id:merged.id, action:'; the previous series stays' }); return; } data = [ ...next ]; draw(); },
        // Clears the container.
        destroy:() => { container.innerHTML = ''; }
    };

    draw();
    return instance;
}
