// trendIndicator.js
//
// CUSTOMIZATION ADJUSTMENTS (TrendIndicator).
// What the README Configuration table cannot say by itself; everything else is generated from the README.
// Start values: the revenue rose by 4.2% (value 4.2 with the default suffix "%") and is on target; the status text is
// hidden, so the shape shows it in a tooltip. Variants panel: value, status, showStatusText, goodWhen, prefix, suffix,
// size, variant and label; format, locale and texts are hidden (objects and the page language).

export default
{
    uses:[ 'tooltip' ],
    show:[ 'value', 'status', 'showStatusText', 'goodWhen', 'prefix', 'suffix', 'size', 'variant', 'label' ],
    start:{ label:'Revenue', value:4.2, status:'ON_TARGET' },
    examples:
    [
        { title:'Target status (decided by the app), with its text', fit:true, items:
        [
            { label:'ON_TARGET', config:{ label:'Revenue', value:4.2, status:'ON_TARGET', showStatusText:true } },
            { label:'AT_RISK', config:{ label:'Revenue', value:-0.8, status:'AT_RISK', showStatusText:true } },
            { label:'OFF_TARGET', config:{ label:'Revenue', value:-6.1, status:'OFF_TARGET', showStatusText:true } },
            { label:'EXCEPTIONAL', config:{ label:'Revenue', value:12.4, status:'EXCEPTIONAL', showStatusText:true } }
        ] },
        { title:'Target status without its text (tooltip on the shape; Tab reaches it)', fit:true, items:
        [
            { label:'ON_TARGET', config:{ label:'Revenue', value:4.2, status:'ON_TARGET' } },
            { label:'OFF_TARGET', config:{ label:'Revenue', value:-6.1, status:'OFF_TARGET' } }
        ] },
        { title:'Without a status: good and bad changes', fit:true, items:
        [
            { label:'increase, goodWhen UP', config:{ label:'Sales', value:4.2 } },
            { label:'decrease, goodWhen UP', config:{ label:'Sales', value:-3.1 } },
            { label:'decrease, goodWhen DOWN', config:{ label:'Costs', value:-3.1, goodWhen:'DOWN' } },
            { label:'no change', config:{ label:'Sales', value:0 } },
            { label:'PILL', config:{ label:'Sales', value:4.2, variant:'PILL' } },
            { label:'prefix $, SMALL', config:{ label:'Costs', value:-1250, goodWhen:'DOWN', size:'SMALL', prefix:'$', suffix:'' } },
            { label:'suffix " pcs"', config:{ label:'Stock', value:12, suffix:' pcs' } }
        ] }
    ]
};
