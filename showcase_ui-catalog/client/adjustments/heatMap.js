// heatMap.js
//
// CUSTOMIZATION ADJUSTMENTS (HeatMap).
// What the README Configuration table cannot say by itself; everything else is generated from the README.
// Start values: a touchpoints map, ten stages of a customer journey with their named touchpoints and the five default
// feedback levels ("No feedback" for those without). Variants panel: title, description, layout, scale, direction, key
// position and table view. The data follows the layout and the scale chosen (prepare): LIST, each stage with its own
// touchpoints; GRID, every stage on the same five channels; LEVELS, a feedback level; NUMBERS, a satisfaction score
// from 0 to 100 (good when high, around 50). Level palette (LEVELS): the good side from a ChartColors colour, red
// staying bad. Palette: a ChartColors source for the scores; with one, the scores
// have no good side (goodWhen NONE). The Output shows the groups the component received.

const LEVELS = [ 'BEST', 'RATHER_GOOD', 'NEUTRAL', 'RATHER_BAD', 'WORST', null ];
const SCORES = [ 92, 76, 61, 42, 18, null ];
// Each stage: its touchpoints and their feedback (an index in LEVELS; 5: no feedback yet).
const STAGES =
[
    [ 'Understand', [ [ 'Website', 5 ], [ 'Product blog', 0 ], [ 'Webinar', 1 ], [ 'Analyst report', 5 ] ] ],
    [ 'Plan', [ [ 'Pricing page', 2 ], [ 'ROI calculator', 1 ], [ 'Case studies', 3 ], [ 'Comparison guide', 5 ], [ 'Trial sign-up', 5 ] ] ],
    [ 'Engage', [ [ 'Discovery call', 3 ], [ 'Newsletter', 4 ], [ 'Community forum', 5 ], [ 'Event booth', 2 ], [ 'Sales email', 3 ], [ 'Social media', 5 ] ] ],
    [ 'Pre-Develop', [ [ 'Requirements workshop', 5 ], [ 'Solution sketch', 4 ], [ 'Technical Q&A', 2 ], [ 'Proof of concept', 2 ], [ 'Security review', 3 ], [ 'Architecture review', 4 ] ] ],
    [ 'Sell', [ [ 'Proposal', 2 ], [ 'Product demo', 1 ], [ 'Quote', 3 ], [ 'Contract', 5 ] ] ],
    [ 'Design', [ [ 'Kick-off meeting', 2 ], [ 'Design workshop', 0 ], [ 'Wireframes', 1 ], [ 'Prototype', 2 ], [ 'Design review', 1 ], [ 'Style guide', 5 ], [ 'Accessibility check', 1 ], [ 'Usability test', 0 ], [ 'Sign-off', 5 ], [ 'Handover', 5 ] ] ],
    [ 'Validate', [ [ 'Test plan', 1 ], [ 'Acceptance test', 3 ], [ 'Bug report', 5 ] ] ],
    [ 'Release', [ [ 'Release notes', 2 ], [ 'Go-live call', 0 ], [ 'Launch email', 1 ], [ 'Status page', 2 ] ] ],
    [ 'Install', [ [ 'Download page', 2 ], [ 'Installer', 2 ], [ 'Licence key', 1 ], [ 'Setup guide', 2 ], [ 'Data import', 1 ], [ 'Integrations', 3 ], [ 'Admin console', 1 ], [ 'Training session', 0 ], [ 'Support chat', 1 ], [ 'First login', 5 ] ] ],
    [ 'Use', [ [ 'Onboarding tour', 1 ], [ 'Dashboard', 0 ], [ 'Reports', 2 ], [ 'Mobile app', 2 ], [ 'Help centre', 1 ], [ 'Support ticket', 4 ], [ 'Product update', 1 ], [ 'Billing', 0 ], [ 'Account manager', 3 ], [ 'Feature request', 2 ], [ 'Renewal', 1 ], [ 'Survey', 0 ] ] ]
];
const CHANNELS = [ 'Website', 'Email', 'Phone', 'Store', 'App' ];
// A cell of the scale chosen: a level, or a score (with a small difference per touchpoint).
const cellOf = ( scale, level, index ) => ( scale === 'NUMBERS' ? ( SCORES[level] === null ? null : SCORES[level] + ( index % 3 ) * 2 - 2 ) : LEVELS[level] );
// LIST: each stage with its own touchpoints, named.
const journey = scale => STAGES.map(( [ name, points ] ) => ( { name, cells:points.map(( [ point, level ], index ) => ( scale === 'NUMBERS' ? { name:point, value:cellOf(scale,level,index) } : { name:point, level:cellOf(scale,level,index) } )) } ));
// GRID: every stage on the same channels (one cell per channel, in that order). The feedback, set by hand to look like
// real answers (no pattern down a column): an index in LEVELS, 5: no feedback yet.
const CHANNEL_FEEDBACK =
[
    [ 1, 3, 0, 5, 2 ],
    [ 2, 1, 4, 0, 1 ],
    [ 0, 5, 2, 3, 1 ],
    [ 3, 0, 1, 2, 5 ],
    [ 1, 4, 3, 1, 0 ],
    [ 2, 2, 5, 4, 1 ],
    [ 0, 1, 1, 0, 3 ],
    [ 4, 3, 0, 2, 2 ],
    [ 1, 5, 2, 1, 0 ],
    [ 2, 0, 4, 3, 1 ]
];
const channels = scale => STAGES.map(( [ name ], stage ) => ( { name, cells:CHANNELS.map(( _, channel ) => cellOf(scale,CHANNEL_FEEDBACK[stage][channel],stage + channel)) } ));

const DAYS = [ 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun' ];
const HOURS = Array.from({ length:12 },( _, index ) => `${8 + index}:00`);
const VISITS = DAYS.map(( name, day ) => ( { name, cells:HOURS.map(( _, hour ) => Math.round(40 + 30 * Math.sin(hour / 2 + day) + ( day > 4 ? -20 : 10 ))) } ));
const REGIONS = [ 'North', 'South', 'East', 'West', 'Centre' ];
const NPS = REGIONS.map(( name, region ) => ( { name, cells:[ -20 + region * 10, 5 - region * 6, 30 - region * 12, region * 7 - 10 ] } ));

export default
{
    uses:[ 'button', 'table' ],
    show:[ 'title', 'description', 'layout', 'cellStyle', 'scale', 'levelPalette', 'palette', 'direction', 'openGroups', 'keyPosition', 'tableView' ],
    descriptions:{ levelPalette:'With LEVELS: the good side from a ChartColors colour, red staying bad. Only the colours every reader tells apart from red; Support 3, amber and green are too close to red for some colour-blind readers.', palette:'With NUMBERS: a ChartColors source whose four steps replace the blues (the scores then have no good side). Default: the five blues or, with levels, the status colours.' },
    valueLabels:{ levelPalette:{ '':'Default (blue + red)', PRIMARY:'Primary + Red', SUPPORT_1:'Support 1 + Red', SUPPORT_2:'Support 2 + Red', BLUE:'Blue + Red' }, palette:{ '':'Default', PRIMARY:'Primary', SUPPORT_1:'Support 1', SUPPORT_2:'Support 2', SUPPORT_3:'Support 3', RED:'Red', AMBER:'Amber', GREEN:'Green', BLUE:'Blue' } },
    start:{ title:'Touchpoints map', description:'Feedback per touchpoint, by stage', texts:{ noData:'No feedback' }, groups:journey('LEVELS') },
    // The groups follow the layout and the scale (in place, so the Output shows what the component received).
    prepare:( { config } ) =>
    {
        const scale = config.scale === 'NUMBERS' ? 'NUMBERS' : 'LEVELS';
        if ( config.layout === 'GRID' ) { config.categories = CHANNELS; config.groups = channels(scale); }
        else { delete config.categories; config.groups = journey(scale); }
        if ( scale === 'NUMBERS' ) { Object.assign(config,config.palette ? { goodWhen:'NONE', minValue:0, maxValue:100, suffix:'%' } : { goodWhen:'HIGH', minValue:0, maxValue:100, midValue:50, suffix:'%' }); }
        else { delete config.palette; }
        return [ config ];
    },
    examples:
    [
        { title:'Lists and grids', wide:true, items:
        [
            { label:'GRID of numbers, HORIZONTAL: one blue, light to dark', config:{ title:'Visits by hour', layout:'GRID', direction:'HORIZONTAL', scale:'NUMBERS', categories:HOURS, groups:VISITS } },
            { label:'GRID of numbers, goodWhen HIGH around 0', config:{ title:'NPS by region', layout:'GRID', scale:'NUMBERS', goodWhen:'HIGH', midValue:0, categories:[ 'Q1', 'Q2', 'Q3', 'Q4' ], groups:NPS } },
        ] }
    ]
};
