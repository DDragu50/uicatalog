// sparkline.js
//
// CUSTOMIZATION ADJUSTMENTS (Sparkline).
// What the README Configuration table cannot say by itself; everything else is generated from the README.
// Start values: the visits of the last 12 weeks. Variants panel: type, tone, showLast, fullWidth, label, prefix and suffix; data,
// format, locale and texts are hidden (a list, objects and the page language).

const VISITS = [ 120, 95, 130, 150, 142, 160, 155, 171, 168, 190, 176, 202 ];

export default
{
    show:[ 'type', 'tone', 'showLast', 'fullWidth', 'label', 'prefix', 'suffix' ],
    start:{ label:'Visits', data:VISITS, fullWidth:true },
    examples:
    [
        { title:'Types', items:
        [
            { label:'LINE', config:{ label:'Visits', data:VISITS } },
            { label:'AREA', config:{ label:'Visits', data:VISITS, type:'AREA' } },
            { label:'BAR', config:{ label:'Orders per day', data:[ 4, 7, 3, 9, 6, 8, 12 ], type:'BAR' } },
            { label:'BAR with negative values', config:{ label:'Balance', data:[ 3, -2, 4, 1, -1, 5 ], type:'BAR' } },
            { label:'MUTED', config:{ label:'Visits', data:VISITS, tone:'MUTED' } }
        ] }
    ]
};
