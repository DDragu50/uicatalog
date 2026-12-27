// paretoChartComponent.js
//
// COMPONENT COORDINATOR.
// Sorts the items from the largest (with maxItems, the rest are added into "Other", always last), works out each
// share and the running total, and marks the rows up to the one where the running total reaches the threshold ("the
// vital few"); a row after it says that the threshold is reached. The bar length is the value against the largest
// value. With previous values, a previous column and a trend column (↑, ↓, "–" in neutral grey; unchanged within
// trendTolerance percent of the previous value) are added; "Other" adds up the previous values of its items. The
// variant orders the columns (DEFAULT: trend, bar, value; VALUES_FIRST: value, trend, bar; previous after them). Imports
// no other framework component (the arrows are inline SVG).

import { mergeParetoChartConfig, validateParetoChartConfig, isParetoChartItems, normalizeParetoChartItems } from './paretoChartConfig.js';
import { buildParetoChartHTML, buildParetoChartHead, buildParetoChartRows, paretoChartColumns } from './paretoChartHTML.js';
import { reportParetoChartIssue } from './paretoChartErrors.js';
import { resolveNumberLocale } from '../../services/numberFormat/numberFormatIndex.js';

// Renders a ParetoChart and returns its runtime instance, or null after a developer error.
export function renderParetoChart( container, config )
{
    if ( !container ) { reportParetoChartIssue('CONTAINER_REQUIRED'); return null; }
    const merged = mergeParetoChartConfig(config);
    if ( validateParetoChartConfig(merged) ) { return null; }

    container.innerHTML = buildParetoChartHTML(merged);
    const root = container.firstElementChild;
    const body = root.querySelector('tbody'), head = root.querySelector('thead tr');
    const locale = resolveNumberLocale(merged.locale);
    const number = new Intl.NumberFormat(locale,merged.format), percent = new Intl.NumberFormat(locale,{ style:'percent', maximumFractionDigits:1 });
    const t = merged.texts;
    const amount = value => `${merged.prefix}${number.format(value)}${merged.suffix}`;
    // UP, DOWN or SAME against the previous value (SAME within trendTolerance percent of it); null without one.
    const trendOf = ( value, previous ) =>
    {
        if ( previous === null ) { return null; }
        const change = value - previous, allowed = Math.abs(previous) * merged.trendTolerance / 100;
        return Math.abs(change) <= allowed ? 'SAME' : change > 0 ? 'UP' : 'DOWN';
    };

    // Writes the rows for a list of items.
    function draw( items )
    {
        let ranked = [ ...items ].sort(( a, b ) => b.value - a.value);
        if ( merged.maxItems && ranked.length > merged.maxItems )
        {
            const rest = ranked.slice(merged.maxItems - 1), known = rest.filter(item => item.previous !== null);
            ranked = [ ...ranked.slice(0,merged.maxItems - 1), { name:t.other.replace('{count}',rest.length), value:rest.reduce(( sum, item ) => sum + item.value,0), previous:known.length ? known.reduce(( sum, item ) => sum + item.previous,0) : null, other:true } ];
        }
        const total = ranked.reduce(( sum, item ) => sum + item.value,0);
        const largest = Math.max(...ranked.map(item => item.value));
        let running = 0, thresholdAfter = -1;
        const rows = ranked.map(( item, position ) =>
        {
            const before = running;
            running += item.value;
            const vital = merged.threshold > 0 && before / total < merged.threshold / 100 && !item.other;
            if ( vital && running / total >= merged.threshold / 100 - 1e-9 && thresholdAfter < 0 ) { thresholdAfter = position; }
            const trend = trendOf(item.value,item.previous), previousText = item.previous === null ? '–' : amount(item.previous);
            return { rank:item.other ? '' : position + 1, name:item.name, other:Boolean(item.other), vital, length:Math.min(1,item.value / largest), valueText:amount(item.value), previousText, trend,
                trendText:trend ? t[trend.toLowerCase()].replace('{previous}',previousText) : t.noPrevious, shareText:percent.format(item.value / total), cumulativeText:percent.format(running / total) };
        });
        const columns = paretoChartColumns({ variant:merged.variant, showPrevious:merged.showPrevious, hasPrevious:ranked.some(item => item.previous !== null), showShare:merged.showShare, showCumulative:merged.showCumulative });
        head.innerHTML = buildParetoChartHead(columns,t);
        body.innerHTML = buildParetoChartRows(rows,columns,{ thresholdAfter, thresholdText:t.threshold.replace('{threshold}',merged.threshold), vitalText:t.vital.replace('{threshold}',merged.threshold) });
    }

    const instance =
    {
        id:merged.id,
        // Returns the figure.
        getElement:() => root,
        // Replaces the items; invalid items are refused.
        setItems:( items ) => { if ( !isParetoChartItems(items) ) { reportParetoChartIssue('INVALID_ITEMS',{ id:merged.id, action:'; the previous items stay' }); return; } draw(normalizeParetoChartItems(items)); },
        // Clears the container.
        destroy:() => { container.innerHTML = ''; }
    };

    draw(merged.items);
    return instance;
}
