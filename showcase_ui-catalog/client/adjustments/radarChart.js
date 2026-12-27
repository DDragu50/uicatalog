// radarChart.js
//
// CUSTOMIZATION ADJUSTMENTS (RadarChart).
// What the README Configuration table cannot say by itself; everything else is generated from the README.
// Start values: two teams scored from 0 to 10 on seven skills. Variants panel, in this order: title, description,
// legend position and chip style, the number of data sets and of branches (showcase only), the pinned set (by name),
// the point shapes, the median, the table view, the height and the number texts; series, highlighted, colors, the
// scale (0 to 10), format, locale and texts keep their start values. Short descriptions (two lines at most); the README
// keeps the full ones. No examples under the demo: the Variants panel covers the cases.

const SKILLS = [ 'Design', 'Frontend', 'Backend', 'Testing', 'Data', 'Security', 'Communication', 'Planning', 'Support' ];
const TEAMS = 'ABCDEFGHIJ'.split('').map(( letter, set ) => ( { name:`Team ${letter}`, values:set === 0 ? [ 8, 7, 5, 6, 4, 3, 9, 6, 7 ] : set === 1 ? [ 4, 6, 9, 7, 8, 6, 5, 7, 5 ] : SKILLS.map(( _, skill ) => 2 + ( set * 3 + skill * 5 ) % 8) } ));
const POSITIONS = TEAMS.map(( _, set ) => String(set));

import { paletteField, PALETTE_LABELS, applyPalette } from '../app/customization/chartPaletteField.js';

const ADJUSTMENTS =
{
    uses:[ 'chartLegend', 'table', 'pagination', 'loader', 'message', 'checkboxRadio' ],
    show:[ 'title', 'description', 'palette', 'legend.position', 'legend.selectionStyle', 'setsNumber', 'branchesNumber', 'pinned', 'markers', 'showMedian', 'tableView', 'height', 'prefix', 'suffix' ],
    labels:{ palette:'Palette (showcase only)', setsNumber:'Data sets (showcase only)', branchesNumber:'Branches (showcase only)' },
    descriptions:
    {
        'title':'The chart\'s title (required).',
        'description':'A short line under the title.',
        'legend.position':'Where the legend goes: beside the chart (one item per line) or above or under it (rows).',
        'legend.selectionStyle':'How the legend marks the sets in colour: MARK (the mark) or CHIP (a framed chip).',
        'pinned':'A set always in colour, in the first colour and shape; the reader cannot remove it.',
        'markers':'The point shapes on the sets (keep them with more than four colours).',
        'showMedian':'The median of each branch over all sets: a dotted black outline, in the details and the table.',
        'tableView':'A "Show table" button that switches the chart to a table of every value.',
        'height':'The height of the drawing with its branch names, from a size token; default: the current size.',
        'prefix':'Text before every value (e.g. a currency sign).',
        'suffix':'Text after every value (e.g. a unit).'
    },
    fields:
    [
        { path:'setsNumber', kind:'enum', allowed:[ '1', '2', '3', '4', '5', '6', '7', '8', '9', '10' ], defaultValue:'2', description:'Showcase only: how many data sets (1 to 10). Up to six are in colour; with more, the reader picks six.' },
        paletteField('coloured data sets'),
        { path:'branchesNumber', kind:'enum', allowed:[ '3', '4', '5', '6', '7', '8', '9' ], defaultValue:'7', description:'Showcase only: how many branches (3 to 9, as RadarChart allows).' }
    ],
    // pinned: the team names, only as many as "Data sets", "None" first (sent as a position by prepare).
    // height: the size tokens (lower case token names, so listed here as a Select).
    choices:{ pinned:POSITIONS, height:[ 'default', 'size-md-1', 'size-md-2', 'size-md-3', 'size-md-4', 'size-lg-1' ] },
    choicesWhen:{ pinned:values => POSITIONS.slice(0,Number(values.setsNumber ?? 2)) },
    valueLabels:{ pinned:Object.fromEntries(TEAMS.map(( team, set ) => [ set, team.name ])), palette:PALETTE_LABELS },
    notSetLabels:{ pinned:'None' },
    start:{ setsNumber:'2', branchesNumber:'7', title:'Team skills', description:'Scores from 0 to 10', branches:SKILLS.slice(0,7), minValue:0, maxValue:10, series:TEAMS.slice(0,2).map(team => ( { ...team, values:team.values.slice(0,7) } )) },
    // Builds the sets and the branches from the numbers chosen (in place, so the Output shows what the component received).
    prepare:( { config } ) =>
    {
        const count = Math.max(1,Math.min(10,Number(config.setsNumber ?? 2)));
        const branches = Math.max(3,Math.min(9,Number(config.branchesNumber ?? 7)));
        delete config.setsNumber;
        delete config.branchesNumber;
        config.branches = SKILLS.slice(0,branches);
        config.series = TEAMS.slice(0,count).map(team => ( { ...team, values:team.values.slice(0,branches) } ));
        applyPalette(config,Math.min(count,6));
        if ( typeof config.pinned === 'string' ) { config.pinned = Number(config.pinned); }
        if ( typeof config.pinned === 'number' && config.pinned >= count ) { delete config.pinned; }
        return [ config ];
    }
};

export default ADJUSTMENTS;
