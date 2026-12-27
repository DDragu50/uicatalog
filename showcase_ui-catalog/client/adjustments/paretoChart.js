// paretoChart.js
//
// CUSTOMIZATION ADJUSTMENTS (ParetoChart).
// What the README Configuration table cannot say by itself; everything else is generated from the README.
// Start values: the reasons for returns this quarter, with last quarter's values (so the previous and trend columns
// show). Variants panel: the texts, the variant, the bar colour, the trend tolerance, the threshold, the limit and the
// columns; items, format, locale and texts keep their start values. No examples: the Variants panel covers the cases.

const REASONS = [ [ 'Wrong size', 412, 380 ], [ 'Damaged in transport', 250, 290 ], [ 'Not as described', 180, 178 ], [ 'Late delivery', 90, 60 ], [ 'Changed mind', 70, 75 ], [ 'Wrong item sent', 38, 38 ], [ 'Missing parts', 24, null ], [ 'Better price elsewhere', 15, 20 ], [ 'Gift not wanted', 9, 11 ] ].map(( [ name, value, previous ] ) => ( { name, value, previous } ));

export default
{
    // panel help shortened to at most 4 lines (the README keeps the full text)
    descriptions:
    {
        'barColor':'The bars\' colour token. The vital few get a strong shade of it, the others a lighter one, in both themes.'
    },
    show:[ 'title', 'description', 'variant', 'barColor', 'trendTolerance', 'threshold', 'maxItems', 'showPrevious', 'showShare', 'showCumulative', 'prefix', 'suffix' ],
    start:{ title:'Return reasons', description:'This quarter', items:REASONS }
};
