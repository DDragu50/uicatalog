// KPIcard.js
//
// CUSTOMIZATION ADJUSTMENTS (KPIcard).
// What the README Configuration table cannot say by itself; everything else is generated from the README.
// Start values: revenue of the last 30 days in euros, +4.2% vs last month, on target, eight recent values and a goal.
// Variants panel: label, description, value, status, the three part toggles (showTrend, showSparkline, showMeter),
// comparison, prefix, suffix, variant, loading, headingLevel and href; the parts (trend, sparkline, meter), format,
// locale and texts are objects and keep their start values (the examples below show the parts one by one).

const EUR = { style:'currency', currency:'EUR', maximumFractionDigits:0 };
const RECENT = [ 96000, 101000, 99000, 108000, 112000, 118000, 121000, 128400 ];
const REVENUE = { label:'Revenue', description:'Last 30 days', value:128400, format:EUR };

export default
{
    uses:[ 'tooltip' ],
    show:[ 'label', 'description', 'value', 'status', 'showTrend', 'showSparkline', 'showMeter', 'comparison', 'prefix', 'suffix', 'variant', 'loading', 'headingLevel', 'href' ],
    start:{ ...REVENUE, status:'ON_TARGET', trend:{ value:4.2 }, comparison:'vs last month', sparkline:{ data:RECENT, type:'AREA' }, meter:{ max:150000, target:140000 } },
    examples:
    [
        { title:'A row of key figures', wide:true, items:
        [
            { label:'status shown by the TrendIndicator', config:{ ...REVENUE, status:'ON_TARGET', trend:{ value:4.2 }, comparison:'vs last month', sparkline:{ data:RECENT } } },
            { label:'less is better', config:{ label:'Returns', value:3.1, suffix:'%', format:{ maximumFractionDigits:1 }, trend:{ value:-0.4, goodWhen:'DOWN' }, comparison:'vs last month' } },
            { label:'suffix " pcs" and BAR sparkline', config:{ label:'Orders', value:1520, suffix:' pcs', status:'EXCEPTIONAL', sparkline:{ data:[ 41, 52, 48, 60, 55, 63, 71 ], type:'BAR' }, trend:{ value:8.1 } } },
            { label:'status shown by the Meter (no trend)', config:{ label:'Sales goal', value:118000, format:EUR, status:'AT_RISK', meter:{ max:150000, target:140000 } } }
        ] },
        { title:'Look and state', wide:true, items:
        [
            { label:'COMPACT', config:{ ...REVENUE, variant:'COMPACT', trend:{ value:4.2 } } },
            { label:'loading', config:{ label:'Revenue', value:null, loading:true } },
            { label:'link (href): status text shown', config:{ ...REVENUE, href:'#/component/KPIcard', status:'OFF_TARGET', trend:{ value:-6.1 } } }
        ] }
    ]
};
