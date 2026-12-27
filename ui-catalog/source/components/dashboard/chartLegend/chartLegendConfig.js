// chartLegendConfig.js
//
// CONFIGURATION CONTRACT.
// Defaults, allowed values, normalization and developer validation.
// Messages and labels are defined in chartLegendErrors.js.

import { reportChartLegendIssue } from './chartLegendErrors.js';

// TOGGLE: a selected item's series is shown, an unselected one is hidden. HIGHLIGHT: a selected item's series is
// emphasised, an unselected one stays as context. STATIC: a list that only names the colours (no buttons).
export const CHART_LEGEND_MODES = [ 'TOGGLE', 'HIGHLIGHT', 'STATIC' ];
// HORIZONTAL: the items in rows, wrapping, from the start. VERTICAL: one item per line (mark, then name); two columns
// when one column would be taller than the height given with setMaxHeight().
export const CHART_LEGEND_ORIENTATIONS = [ 'HORIZONTAL', 'VERTICAL' ];
// How a selected item is told apart (TOGGLE, HIGHLIGHT). MARK: a selected item shows its mark in its colour, an
// unselected one a thin grey line. CHIP: the same marks, and a selected item has a border and a check after its name.
export const CHART_LEGEND_SELECTION_STYLES = [ 'MARK', 'CHIP' ];
// At the maximum: BLOCK (the other items wait, disabled) or REPLACE_OLDEST (a new item replaces the oldest selected one).
export const CHART_LEGEND_WHEN_FULL = [ 'BLOCK', 'REPLACE_OLDEST' ];
// Names longer than this (characters) are cut with "…"; the full name is in a tooltip and read by screen readers.
export const CHART_LEGEND_MAX_LABEL_LENGTH = 24;
// The point shape of an item: filled (SQUARE also for bars and slices), empty (an outline in the colour), a cross, or
// LINE (no point: only the line, SOLID unless the item says otherwise).
export const CHART_LEGEND_SHAPES = [ 'SQUARE', 'CIRCLE', 'TRIANGLE', 'DIAMOND', 'EMPTY_SQUARE', 'EMPTY_CIRCLE', 'EMPTY_TRIANGLE', 'EMPTY_DIAMOND', 'CROSS', 'LINE' ];
// The line type of an item (optional): drawn across the mark, the point shape in its middle.
export const CHART_LEGEND_LINES = [ 'SOLID', 'DOTTED', 'DASHED' ];

export const DEFAULT_CHART_LEGEND_CONFIG = { id:'', label:'Series', items:[], mode:'TOGGLE', orientation:'HORIZONTAL', selectionStyle:'MARK', maxLabelLength:CHART_LEGEND_MAX_LABEL_LENGTH, selected:null, maxSelected:null, locked:[], whenFull:'BLOCK' };

// Returns the canonical UPPER_CASE value; warns and falls back when a supplied value is not allowed.
function normalizeEnum( id, key, value, allowed, fallback )
{
    if ( value === undefined || value === null || value === '' ) { return fallback; }
    const normalized = String(value).trim().toUpperCase().replace(/-/g,'_');
    if ( allowed.includes(normalized) ) { return normalized; }
    reportChartLegendIssue('INVALID_OPTION',{ id, key, value, fallback });
    return fallback;
}

// Returns whether items is a list of at least one { name }.
export const isChartLegendItems = items => Array.isArray(items) && items.length > 0 && items.every(item => item && typeof item === 'object' && String(item.name ?? '').trim());

// Returns the items as { name, color, shape, line (or null) }.
export function normalizeChartLegendItems( id, items )
{
    return items.map(item => ( { name:String(item.name).trim(), color:String(item.color ?? '').trim(), shape:normalizeEnum(id,'shape',item.shape,CHART_LEGEND_SHAPES,'SQUARE'), line:normalizeEnum(id,'line',item.line,CHART_LEGEND_LINES,null) } ));
}

// Returns the selected positions (sorted, unique, within the items, between 1 and max); warns and falls back otherwise.
export function normalizeChartLegendSelection( id, selected, count, max, fallback )
{
    const list = Array.isArray(selected) ? [ ...new Set(selected) ].filter(index => Number.isInteger(index) && index >= 0 && index < count).sort(( a, b ) => a - b) : null;
    if ( list && list.length >= 1 && list.length <= max && list.length === new Set(selected).size ) { return list; }
    reportChartLegendIssue('INVALID_SELECTION',{ id, max, fallback:JSON.stringify(fallback) });
    return fallback;
}

// Returns the selection with the locked positions in it, keeping at most max (the locked ones first, then the others in order).
export function withLocked( selected, locked, max )
{
    if ( !locked.length ) { return selected; }
    return [ ...new Set([ ...locked, ...selected.filter(index => !locked.includes(index)).slice(0,Math.max(0,max - locked.length)) ]) ].sort(( a, b ) => a - b);
}

// Returns the locked positions (unique, sorted, within the items, at most max); warns and returns none otherwise.
export function normalizeChartLegendLocked( id, locked, count, max )
{
    if ( locked === undefined || locked === null ) { return []; }
    const list = Array.isArray(locked) ? [ ...new Set(locked) ].sort(( a, b ) => a - b) : null;
    if ( list && list.length <= max && list.every(index => Number.isInteger(index) && index >= 0 && index < count) ) { return list; }
    reportChartLegendIssue('INVALID_OPTION',{ id, key:'locked', value:JSON.stringify(locked), fallback:'[]' });
    return [];
}

// Produces the normalized, immutable configuration consumed by ChartLegend.
export function mergeChartLegendConfig( userConfig = {} )
{
    const id = String(userConfig.id ?? '').trim();
    const mode = normalizeEnum(id,'mode',userConfig.mode,CHART_LEGEND_MODES,DEFAULT_CHART_LEGEND_CONFIG.mode);
    const items = isChartLegendItems(userConfig.items) ? normalizeChartLegendItems(id,userConfig.items) : userConfig.items;
    const count = Array.isArray(items) ? items.length : 0;
    let maxSelected = mode === 'HIGHLIGHT' ? Math.min(4,count) : count;
    if ( userConfig.maxSelected !== undefined && userConfig.maxSelected !== null )
    {
        const value = Number(userConfig.maxSelected);
        if ( Number.isInteger(value) && value >= 1 ) { maxSelected = Math.min(value,Math.max(1,count)); }
        else { reportChartLegendIssue('INVALID_OPTION',{ id, key:'maxSelected', value:userConfig.maxSelected, fallback:maxSelected }); }
    }
    const fallback = mode === 'HIGHLIGHT' ? [ 0 ] : Array.from({ length:count },( _, index ) => index).slice(0,maxSelected);
    // Locked items (TOGGLE, HIGHLIGHT) are always selected and count towards the maximum.
    const locked = mode === 'STATIC' || !count ? [] : normalizeChartLegendLocked(id,userConfig.locked,count,maxSelected);
    const chosen = userConfig.selected === undefined || userConfig.selected === null || !count ? fallback : normalizeChartLegendSelection(id,userConfig.selected,count,maxSelected,fallback);
    const selected = withLocked(chosen,locked,maxSelected);
    let maxLabelLength = CHART_LEGEND_MAX_LABEL_LENGTH;
    if ( userConfig.maxLabelLength !== undefined && userConfig.maxLabelLength !== null )
    {
        const value = Number(userConfig.maxLabelLength);
        if ( Number.isInteger(value) && value >= 4 ) { maxLabelLength = value; }
        else { reportChartLegendIssue('INVALID_OPTION',{ id, key:'maxLabelLength', value:userConfig.maxLabelLength, fallback:maxLabelLength }); }
    }
    return Object.freeze({ id, label:String(userConfig.label ?? DEFAULT_CHART_LEGEND_CONFIG.label).trim() || DEFAULT_CHART_LEGEND_CONFIG.label, items, mode,
        orientation:normalizeEnum(id,'orientation',userConfig.orientation,CHART_LEGEND_ORIENTATIONS,DEFAULT_CHART_LEGEND_CONFIG.orientation),
        selectionStyle:normalizeEnum(id,'selectionStyle',userConfig.selectionStyle,CHART_LEGEND_SELECTION_STYLES,DEFAULT_CHART_LEGEND_CONFIG.selectionStyle),
        whenFull:normalizeEnum(id,'whenFull',userConfig.whenFull,CHART_LEGEND_WHEN_FULL,DEFAULT_CHART_LEGEND_CONFIG.whenFull),
        maxLabelLength, maxSelected, locked, selected });
}

// Returns the developer error label that prevents rendering, otherwise null; the error is reported to the console.
export function validateChartLegendConfig( config )
{
    const id = config.id;
    if ( !id ) { return reportChartLegendIssue('ID_REQUIRED'); }
    if ( !/^[A-Za-z][A-Za-z0-9_:.-]*$/.test(id) ) { return reportChartLegendIssue('UNSAFE_ID',{ id }); }
    if ( document.getElementById(id) ) { return reportChartLegendIssue('DUPLICATE_ID',{ id }); }
    if ( !Array.isArray(config.items) || !config.items.length || !config.items.every(item => item && item.name) ) { return reportChartLegendIssue('ITEMS_REQUIRED',{ id }); }
    return null;
}
