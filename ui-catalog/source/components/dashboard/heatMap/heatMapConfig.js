// heatMapConfig.js
//
// CONFIGURATION CONTRACT.
// Defaults, allowed values, normalization and developer validation.
// Messages and labels are defined in heatMapErrors.js.

import { reportHeatMapIssue } from './heatMapErrors.js';
import { CHART_SOURCES, CHART_LEVEL_SOURCES } from '../../services/chartColors/chartColorsIndex.js';

// LIST: each group has its own cells (any number). GRID: every group has one cell per category.
export const HEAT_MAP_LAYOUTS = [ 'LIST', 'GRID' ];
// VERTICAL: the groups are columns. HORIZONTAL: the groups are rows.
export const HEAT_MAP_DIRECTIONS = [ 'VERTICAL', 'HORIZONTAL' ];
// Where the key of the colours goes: above the map (TOP) or under it (BOTTOM).
export const HEAT_MAP_KEY_POSITIONS = [ 'TOP', 'BOTTOM' ];
// GRID: each cell in its colour (FILL), or a circle in that colour followed by the value or the level's name (MARK).
export const HEAT_MAP_CELL_STYLES = [ 'FILL', 'MARK' ];
// LEVELS: the app gives each cell a level. NUMBERS: the app gives each cell a number, placed on a scale of five steps.
export const HEAT_MAP_SCALES = [ 'LEVELS', 'NUMBERS' ];
// NUMBERS: HIGH or LOW is good (a diverging scale, good blue, bad red, a grey middle); NONE (one blue, light to dark).
export const HEAT_MAP_GOOD_WHEN = [ 'NONE', 'HIGH', 'LOW' ];
export const HEAT_MAP_STEPS = 5;
// NUMBERS with goodWhen NONE: a ChartColors source whose gradient replaces the five blues (four steps); '' keeps the blues.
export const HEAT_MAP_PALETTES = CHART_SOURCES;
// LEVELS: a ChartColors source for the good side, red staying the bad side ('' keeps the default blue and red). Only
// the sources that pass every check with red (ChartColors CHART_LEVEL_SOURCES: Primary, Support 1, Support 2, Blue).
export const HEAT_MAP_LEVEL_PALETTES = CHART_LEVEL_SOURCES;
export const HEAT_MAP_MAX_GROUPS = 50;
export const HEAT_MAP_MAX_CELLS = 100;

export const DEFAULT_HEAT_MAP_LEVELS = Object.freeze([
    Object.freeze({ id:'BEST', name:'Best' }),
    Object.freeze({ id:'RATHER_GOOD', name:'Rather good' }),
    Object.freeze({ id:'NEUTRAL', name:'Neutral' }),
    Object.freeze({ id:'RATHER_BAD', name:'Rather bad' }),
    Object.freeze({ id:'WORST', name:'Worst' })
]);

export const DEFAULT_HEAT_MAP_TEXTS = Object.freeze({ noData:'No data', cell:'Item {index}', key:'Colours', explore:'{title}: cells, use the arrow keys', range:'{from} – {to}', open:'press Enter to open', showTable:'Show table', showChart:'Show chart', group:'Group', item:'Item', value:'Value', table:'{title}: values' });

export const DEFAULT_HEAT_MAP_CONFIG =
{
    id:'',
    title:'',
    description:'',
    headingLevel:3,
    layout:'LIST',
    direction:'VERTICAL',
    keyPosition:'TOP',
    cellStyle:'FILL',
    groups:[],
    categories:[],
    scale:'LEVELS',
    levels:DEFAULT_HEAT_MAP_LEVELS,
    goodWhen:'NONE',
    palette:'',
    levelPalette:'',
    minValue:null,
    maxValue:null,
    midValue:null,
    format:{},
    prefix:'',
    suffix:'',
    locale:'',
    tableView:false,
    openGroups:true,
    texts:DEFAULT_HEAT_MAP_TEXTS
};

// Returns the canonical UPPER_CASE value; warns and falls back when a supplied value is not allowed.
export function normalizeHeatMapEnum( id, key, value, allowed, fallback )
{
    if ( value === undefined || value === null || value === '' ) { return fallback; }
    const normalized = String(value).trim().toUpperCase().replace(/-/g,'_');
    if ( allowed.includes(normalized) ) { return normalized; }
    reportHeatMapIssue('INVALID_OPTION',{ id, key, value, fallback });
    return fallback;
}

const isNumber = value => typeof value === 'number' && Number.isFinite(value);
const canonical = value => String(value).trim().toUpperCase().replace(/[-\s]/g,'_');

// Returns the levels (2 to 5 { id, name }, unique ids, best first); warns and returns the default ones otherwise.
export function normalizeHeatMapLevels( id, levels )
{
    if ( levels === undefined || levels === null ) { return DEFAULT_HEAT_MAP_LEVELS; }
    const valid = Array.isArray(levels) && levels.length >= 2 && levels.length <= 5 && levels.every(level => level && String(level.id ?? '').trim() && String(level.name ?? '').trim())
        && new Set(levels.map(level => canonical(level.id))).size === levels.length;
    if ( !valid ) { reportHeatMapIssue('INVALID_LEVELS',{ id }); return DEFAULT_HEAT_MAP_LEVELS; }
    return levels.map(level => ( { id:canonical(level.id), name:String(level.name).trim() } ));
}

// Returns whether groups fit the layout: 1 to 50 { name, cells }; LIST: 0 to 100 cells; GRID: one cell per category.
export function isHeatMapGroups( groups, layout, categoryCount )
{
    if ( layout === 'GRID' && ( categoryCount < 1 || categoryCount > HEAT_MAP_MAX_CELLS ) ) { return false; }
    return Array.isArray(groups) && groups.length >= 1 && groups.length <= HEAT_MAP_MAX_GROUPS && groups.every(group =>
        group && String(group.name ?? '').trim() && Array.isArray(group.cells)
        && ( layout === 'GRID' ? group.cells.length === categoryCount : group.cells.length <= HEAT_MAP_MAX_CELLS ));
}

// Returns the groups as { name, cells:[ { name, level (an index, or null), value (a number, or null) } ] }. A cell is an
// object { name, level } or { name, value }, or (GRID) the level or the number itself, or null (no data). Cells with an
// unknown level or a value that is not a number are counted in one INVALID_CELL warning and shown without data.
export function normalizeHeatMapGroups( id, groups, layout, categories, scale, levels, texts )
{
    let invalid = 0;
    const result = groups.map(group => ( { name:String(group.name).trim(), cells:group.cells.map(( cell, index ) =>
    {
        const entry = cell !== null && typeof cell === 'object' ? cell : { level:cell, value:cell };
        const name = layout === 'GRID' ? String(categories[index]) : String(entry.name ?? '').trim() || texts.cell.replace('{index}',index + 1);
        let level = null, value = null;
        if ( scale === 'LEVELS' && entry.level !== undefined && entry.level !== null )
        {
            level = levels.findIndex(item => item.id === canonical(entry.level));
            if ( level < 0 ) { level = null; invalid += 1; }
        }
        if ( scale === 'NUMBERS' && entry.value !== undefined && entry.value !== null )
        {
            if ( isNumber(entry.value) ) { value = entry.value; } else { invalid += 1; }
        }
        return { name, level, value };
    }) } ));
    if ( invalid ) { reportHeatMapIssue('INVALID_CELL',{ id, count:invalid }); }
    return result;
}

// Returns a finite number or null; warns for anything else.
function normalizeNumber( id, key, value )
{
    if ( value === undefined || value === null ) { return null; }
    if ( isNumber(value) ) { return value; }
    reportHeatMapIssue('INVALID_OPTION',{ id, key, value, fallback:'from the data' });
    return null;
}

// Produces the normalized, immutable configuration consumed by HeatMap.
export function mergeHeatMapConfig( userConfig = {} )
{
    const id = String(userConfig.id ?? '').trim();
    const layout = normalizeHeatMapEnum(id,'layout',userConfig.layout,HEAT_MAP_LAYOUTS,DEFAULT_HEAT_MAP_CONFIG.layout);
    const scale = normalizeHeatMapEnum(id,'scale',userConfig.scale,HEAT_MAP_SCALES,DEFAULT_HEAT_MAP_CONFIG.scale);
    const texts = Object.freeze({ ...DEFAULT_HEAT_MAP_TEXTS, ...( userConfig.texts ?? {} ) });
    const categories = Array.isArray(userConfig.categories) ? userConfig.categories : [];
    const levels = scale === 'LEVELS' ? normalizeHeatMapLevels(id,userConfig.levels) : DEFAULT_HEAT_MAP_LEVELS;
    const valid = isHeatMapGroups(userConfig.groups,layout,categories.length);
    const level = Number(userConfig.headingLevel ?? 3);
    return Object.freeze(
    {
        id,
        title:String(userConfig.title ?? '').trim(),
        description:String(userConfig.description ?? '').trim(),
        headingLevel:Number.isInteger(level) && level >= 2 && level <= 6 ? level : 3,
        layout,
        direction:normalizeHeatMapEnum(id,'direction',userConfig.direction,HEAT_MAP_DIRECTIONS,DEFAULT_HEAT_MAP_CONFIG.direction),
        keyPosition:normalizeHeatMapEnum(id,'keyPosition',userConfig.keyPosition,HEAT_MAP_KEY_POSITIONS,DEFAULT_HEAT_MAP_CONFIG.keyPosition),
        cellStyle:normalizeHeatMapEnum(id,'cellStyle',userConfig.cellStyle,HEAT_MAP_CELL_STYLES,DEFAULT_HEAT_MAP_CONFIG.cellStyle),
        categories,
        scale,
        levels,
        groups:valid ? normalizeHeatMapGroups(id,userConfig.groups,layout,categories,scale,levels,texts) : userConfig.groups,
        goodWhen:normalizeHeatMapEnum(id,'goodWhen',userConfig.goodWhen,HEAT_MAP_GOOD_WHEN,DEFAULT_HEAT_MAP_CONFIG.goodWhen),
        palette:normalizeHeatMapEnum(id,'palette',userConfig.palette,HEAT_MAP_PALETTES,DEFAULT_HEAT_MAP_CONFIG.palette),
        levelPalette:normalizeHeatMapEnum(id,'levelPalette',userConfig.levelPalette,HEAT_MAP_LEVEL_PALETTES,DEFAULT_HEAT_MAP_CONFIG.levelPalette),
        minValue:normalizeNumber(id,'minValue',userConfig.minValue),
        maxValue:normalizeNumber(id,'maxValue',userConfig.maxValue),
        midValue:normalizeNumber(id,'midValue',userConfig.midValue),
        format:userConfig.format ?? {},
        prefix:String(userConfig.prefix ?? ''),
        suffix:String(userConfig.suffix ?? ''),
        locale:String(userConfig.locale ?? '').trim(),
        tableView:userConfig.tableView === true,
        openGroups:userConfig.openGroups !== false,
        texts
    });
}

// Returns the developer error label that prevents rendering, otherwise null; the error is reported to the console.
export function validateHeatMapConfig( config )
{
    const id = config.id;
    if ( !id ) { return reportHeatMapIssue('ID_REQUIRED'); }
    if ( !/^[A-Za-z][A-Za-z0-9_:.-]*$/.test(id) ) { return reportHeatMapIssue('UNSAFE_ID',{ id }); }
    if ( document.getElementById(id) ) { return reportHeatMapIssue('DUPLICATE_ID',{ id }); }
    if ( !config.title ) { return reportHeatMapIssue('TITLE_REQUIRED',{ id }); }
    if ( !isHeatMapGroups(config.groups,config.layout,config.categories.length) ) { return reportHeatMapIssue('INVALID_GROUPS',{ id }); }
    return null;
}
