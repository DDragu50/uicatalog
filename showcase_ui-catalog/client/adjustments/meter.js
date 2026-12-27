// meter.js
//
// CUSTOMIZATION ADJUSTMENTS (Meter).
// What the README Configuration table cannot say by itself; everything else is generated from the README.
// Start values: 72 GB of 100 GB storage used, target 80 GB, on target. Variants panel: value, min, max, target, status,
// showStatus, showValue, prefix, suffix and label; format, locale and texts are hidden (objects and the page language).

const STORAGE = { label:'Storage', format:{ style:'unit', unit:'gigabyte' } };

export default
{
    // panel help shortened to at most 4 lines (the README keeps the full text)
    descriptions:
    {
        'showStatus':'Shows the status shape and text below the bar. Off: only the bar\'s colour shows the status. Not with status NONE.'
    },
    show:[ 'value', 'min', 'max', 'target', 'status', 'showStatus', 'showValue', 'prefix', 'suffix', 'label' ],
    start:{ ...STORAGE, value:72, target:80, status:'ON_TARGET' },
    examples:
    [
        { title:'Target status (decided by the app)', items:
        [
            { label:'ON_TARGET', config:{ ...STORAGE, value:72, target:80, status:'ON_TARGET' } },
            { label:'AT_RISK', config:{ label:'Budget spent', value:42000, max:50000, target:45000, status:'AT_RISK', format:{ style:'currency', currency:'EUR', maximumFractionDigits:0 } } },
            { label:'OFF_TARGET', config:{ label:'Licences used', value:118, max:120, target:100, status:'OFF_TARGET' } },
            { label:'EXCEPTIONAL', config:{ label:'Sales goal', value:128, max:100, target:100, status:'EXCEPTIONAL', format:{ style:'unit', unit:'percent' } } }
        ] },
        { title:'Without a status', items:
        [
            { label:'value only', config:{ ...STORAGE, value:72 } },
            { label:'with a target', config:{ ...STORAGE, value:72, target:80 } },
            { label:'suffix " pcs"', config:{ label:'Stock', value:1520, max:2000, target:1800, suffix:' pcs' } },
            { label:'showStatus false (colour only)', config:{ ...STORAGE, value:72, target:80, status:'AT_RISK', showStatus:false } }
        ] }
    ]
};
