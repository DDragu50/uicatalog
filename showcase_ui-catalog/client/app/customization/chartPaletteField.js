// chartPaletteField.js
//
// THE "PALETTE" FIELD of the PieChart and RadarChart demos (showcase only): the colours come from ChartColors.
// Default sends no colors (the component's default palette, which also comes from ChartColors); one source sends its
// gradient (up to four colours); several send their mix in the order ChartColors checked for colour-blind vision (up
// to six). The parts beyond the colours given stay grey ("Other" in PieChart, uncoloured sets in RadarChart).
// Every mix of two sources is offered: those every reader tells apart in all six colours first, then the others, marked
// "first 3 apart" (ChartColors chartSafeCount: with more colours, two look alike to some colour-blind readers).

import { chartPalette, chartSafeCount, CHART_GRADIENTS, CHART_SOURCES, CHART_PAIR_SAFE_COUNTS } from '../../components/services/chartColors/chartColorsIndex.js';

const SOURCE_NAMES = { PRIMARY:'Primary', SUPPORT_1:'Support 1', SUPPORT_2:'Support 2', SUPPORT_3:'Support 3', RED:'Red', AMBER:'Amber', GREEN:'Green', BLUE:'Blue' };
const PAIRS = Object.keys(CHART_PAIR_SAFE_COUNTS);
const PALETTES = [ 'DEFAULT', ...CHART_SOURCES, ...PAIRS.filter(pair => CHART_PAIR_SAFE_COUNTS[pair] >= 6), ...PAIRS.filter(pair => CHART_PAIR_SAFE_COUNTS[pair] < 6) ];

// The panel field (kind 'enum': a Select) and the names of its values.
export function paletteField( what )
{
    return { path:'palette', kind:'enum', allowed:PALETTES, defaultValue:'DEFAULT',
        description:`Showcase only: the colours of the ${what} from ChartColors: the default palette, one colour's four steps, or a mix of two (up to six). Mixes marked "first 3 apart": with more colours, two look alike to some colour-blind readers.` };
}
export const PALETTE_LABELS = Object.freeze(Object.fromEntries(PALETTES.map(value =>
    [ value, value === 'DEFAULT' ? 'Default' : value.split('+').map(source => SOURCE_NAMES[source]).join(' + ') + ( value.includes('+') && chartSafeCount(value.split('+')) < 6 ? ' (first 3 apart)' : '' ) ])));

// Replaces config.palette with config.colors for `wanted` coloured parts (none for Default, or when fewer than two).
export function applyPalette( config, wanted )
{
    const palette = config.palette;
    delete config.palette;
    if ( !palette || palette === 'DEFAULT' ) { return; }
    const from = palette.split('+'), most = from.length === 1 ? CHART_GRADIENTS[from[0]].length : 6, count = Math.min(wanted,most);
    if ( count >= 2 ) { config.colors = [ ...chartPalette(count,{ from:from.length === 1 ? from[0] : from }) ]; }
}
