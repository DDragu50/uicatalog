// heatMapComponent.js
//
// COMPONENT COORDINATOR.
// Coloured cells by group. LIST: each group has its own cells, e.g. the touchpoints of each stage of a customer
// journey. GRID: every group has one cell per category, e.g. visits per weekday and hour. VERTICAL: the groups are
// columns; HORIZONTAL: the groups are rows.
// Colours: LEVELS, the app gives each cell a level (2 to 5, best first) shown on a diverging scale (good blue, bad red,
// a grey middle); NUMBERS, the app gives each cell a number placed on five steps: one blue from light to dark
// (goodWhen NONE), or the diverging scale around a middle value (HIGH or LOW is good). A cell without data is an empty
// outlined square. A key names the colours shown.
// The details of a cell show on hover and with the arrow keys (announced); a click, Enter or Space reports the cell
// (onCellClick). The columns widen to fit the words of their heads; when the map would overflow, the heads are
// turned to read upwards.
// tableView: a Button switches to a Table of the values in the same space (the height the map had), and back.

import { mergeHeatMapConfig, validateHeatMapConfig, isHeatMapGroups, normalizeHeatMapGroups, HEAT_MAP_STEPS } from './heatMapConfig.js';
import { buildHeatMapHTML, buildHeatMapKey, buildHeatMapGrid, buildHeatMapDetails } from './heatMapHTML.js';
import { reportHeatMapIssue } from './heatMapErrors.js';
import { CHART_GRADIENTS, chartLevelColors } from '../../services/chartColors/chartColorsIndex.js';
import { renderButton } from '../../common/button/buttonIndex.js';
import { renderTable } from '../../common/table/tableIndex.js';
import { resolveNumberLocale } from '../../services/numberFormat/numberFormatIndex.js';
import { watchSize } from '../../services/sizeWatcher/sizeWatcherIndex.js';

// The diverging colours of 2 to 5 levels, best first.
const LEVEL_COLOURS = { 2:[ 'good-2', 'bad-2' ], 3:[ 'good-2', 'neutral', 'bad-2' ], 4:[ 'good-2', 'good-1', 'bad-1', 'bad-2' ], 5:[ 'good-2', 'good-1', 'neutral', 'bad-1', 'bad-2' ] };
// The colours of the five steps of a scale of numbers, from the lowest to the highest.
const STEP_COLOURS = { NONE:[ 'seq-1', 'seq-2', 'seq-3', 'seq-4', 'seq-5' ], HIGH:[ 'bad-2', 'bad-1', 'neutral', 'good-1', 'good-2' ], LOW:[ 'good-2', 'good-1', 'neutral', 'bad-1', 'bad-2' ] };
// The edges of the diverging steps, as a share of the largest distance from the middle value.
const DIVERGING_EDGES = [ -1, -0.6, -0.2, 0.2, 0.6, 1 ];

// Renders a HeatMap and returns its runtime instance, or null after a developer error.
export function renderHeatMap( container, config, onCellClick, onGroupToggle )
{
    if ( !container ) { reportHeatMapIssue('CONTAINER_REQUIRED'); return null; }
    const merged = mergeHeatMapConfig(config);
    if ( validateHeatMapConfig(merged) ) { return null; }

    const id = merged.id, texts = merged.texts, clickable = typeof onCellClick === 'function';
    container.innerHTML = buildHeatMapHTML(merged);
    const root = container.firstElementChild;
    const find = name => root.querySelector(`.ui-heat-map-${name}`);
    const hosts = { key:find('key'), plot:find('plot'), grid:find('grid'), details:find('details'), announcer:find('announcer'), table:find('table'), view:find('view') };
    const number = new Intl.NumberFormat(resolveNumberLocale(merged.locale),merged.format);
    const numberText = value => `${merged.prefix}${number.format(value)}${merged.suffix}`;
    // active: the cell with its details, { group, cell }, or null. open: the open group's index (HORIZONTAL LIST), or null.
    const state = { groups:merged.groups, active:null, tableShown:false, height:0, open:null };
    const openable = merged.layout === 'LIST' && merged.direction === 'HORIZONTAL' && merged.openGroups;
    const parts = { view:null, table:null };
    let instance = null, stopWatching = () => {}, columns = null;
    root.classList.toggle('ui-heat-map-clickable',clickable);

    // A palette (NUMBERS, goodWhen NONE): the ChartColors gradient replaces the five blues; its four steps run from the
    // lowest value (the step with the least contrast) to the highest (the most contrast, step 1), in both themes.
    const gradient = merged.scale === 'NUMBERS' && merged.goodWhen === 'NONE' && merged.palette ? CHART_GRADIENTS[merged.palette] : null;
    const steps = gradient ? gradient.length : HEAT_MAP_STEPS;
    const stepColours = goodWhen => ( gradient ? gradient.map(( _, step ) => `step-${step + 1}`) : STEP_COLOURS[goodWhen] );
    gradient?.forEach(( token, index ) => root.style.setProperty(`--ui-heat-map-step-${steps - index}`,`var(${token})`));
    // A level palette (LEVELS): the source's steps 2 and 3 for the good side, red's steps 1 and 2 for the bad side, as
    // ChartColors checked them; the neutral middle stays.
    const levelColours = merged.scale === 'LEVELS' && merged.levelPalette ? chartLevelColors(merged.levelPalette) : null;
    if ( levelColours )
    {
        [ [ 'good-2', levelColours.good[0] ], [ 'good-1', levelColours.good[1] ], [ 'bad-2', levelColours.bad[0] ], [ 'bad-1', levelColours.bad[1] ] ]
            .forEach(( [ name, token ] ) => root.style.setProperty(`--ui-heat-map-${name}`,`var(${token})`));
    }

    // The scale of numbers: the lowest and highest value shown, the middle value (diverging), and the step edges.
    function scaleOf()
    {
        const values = state.groups.flatMap(group => group.cells.map(cell => cell.value)).filter(value => value !== null);
        let low = merged.minValue ?? ( values.length ? Math.min(...values) : 0 ), high = merged.maxValue ?? ( values.length ? Math.max(...values) : 0 );
        if ( high < low ) { [ low, high ] = [ high, low ]; }
        if ( merged.goodWhen === 'NONE' ) { return { edges:Array.from({ length:steps + 1 },( _, step ) => low + ( high - low ) * step / steps), low, high }; }
        const middle = merged.midValue ?? ( low + high ) / 2, half = Math.max(high - middle,middle - low) || 1;
        return { edges:DIVERGING_EDGES.map(share => middle + half * share), low, high };
    }
    // Returns the step (0–4) of a value: the last step whose lower edge it reaches; values outside fall in the ends.
    function stepOf( value, edges )
    {
        const count = edges.length - 1;
        if ( edges[count] === edges[0] ) { return Math.floor(count / 2); }
        let step = 0;
        for ( let index = 1; index < count; index += 1 ) { if ( value >= edges[index] ) { step = index; } }
        return step;
    }
    function colourOf( cell, edges )
    {
        if ( merged.scale === 'LEVELS' ) { return cell.level === null ? 'none' : LEVEL_COLOURS[merged.levels.length][cell.level]; }
        return cell.value === null ? 'none' : stepColours(merged.goodWhen)[stepOf(cell.value,edges)];
    }
    const valueOf = cell => ( merged.scale === 'LEVELS' ? ( cell.level === null ? texts.noData : merged.levels[cell.level].name ) : cell.value === null ? texts.noData : numberText(cell.value) );

    // Draws the key, the grid, and turns the column heads when one does not fit.
    function draw()
    {
        const { edges } = scaleOf();
        const cells = state.groups.flatMap(group => group.cells);
        const entries = merged.scale === 'LEVELS'
            ? merged.levels.map(( level, index ) => ( { colour:LEVEL_COLOURS[merged.levels.length][index], text:level.name } ))
            : stepColours(merged.goodWhen).map(( colour, step ) => ( { colour, text:texts.range.replace('{from}',numberText(edges[step])).replace('{to}',numberText(edges[step + 1])) } ));
        if ( cells.some(cell => ( merged.scale === 'LEVELS' ? cell.level : cell.value ) === null) ) { entries.push({ colour:'none', text:texts.noData }); }
        hosts.key.innerHTML = buildHeatMapKey(entries);
        // GRID with cellStyle MARK: each cell also shows its value or level's name (the cell keeps its size; a long text is cut).
        const marks = merged.layout === 'GRID' && merged.cellStyle === 'MARK';
        const grid = buildHeatMapGrid({ layout:merged.layout, direction:merged.direction, categories:merged.categories, openable, open:state.open, groups:state.groups.map(group => ( { name:group.name, cells:group.cells.map(cell => ( marks ? { colour:colourOf(cell,edges), text:valueOf(cell) } : { name:cell.name, colour:colourOf(cell,edges) } )) } )) });
        hosts.grid.innerHTML = grid.html;
        columns = grid.columns;
        markActive();
        fitHeads();
    }

    // Sizes the columns: equal, and at least as wide as the longest word of a column head; when the map would then be
    // wider than its space, the columns share the space and every head is turned to read upwards.
    function fitHeads()
    {
        root.classList.remove('ui-heat-map-turned');
        if ( columns.fixed ) { hosts.grid.style.gridTemplateColumns = columns.fixed; return; }
        const track = size => `${columns.lead}repeat(${columns.count}, ${size})`;
        hosts.grid.style.gridTemplateColumns = track('min-content');
        const widest = Math.max(0,...[ ...hosts.grid.querySelectorAll('.ui-heat-map-column-label') ].map(head => head.getBoundingClientRect().width));
        hosts.grid.style.gridTemplateColumns = track(`minmax(${Math.ceil(widest)}px, 1fr)`);
        if ( hosts.grid.scrollWidth > hosts.plot.clientWidth + 1 )
        {
            root.classList.add('ui-heat-map-turned');
            hosts.grid.style.gridTemplateColumns = track('minmax(0, 1fr)');
        }
    }

    const cellElement = active => hosts.grid.querySelector(`.ui-heat-map-cell[data-group="${active.group}"][data-cell="${active.cell}"]`);
    function markActive()
    {
        hosts.grid.querySelectorAll('.ui-heat-map-cell-active').forEach(element => element.classList.remove('ui-heat-map-cell-active'));
        if ( state.active ) { cellElement(state.active)?.classList.add('ui-heat-map-cell-active'); }
    }

    // The details of a cell, above it (under it when there is no room above among the cells), --space-md-1 away like
    // Tooltip, its start lined up with the cell's start and kept inside the figure.
    function show( active, announce )
    {
        state.active = active;
        markActive();
        const group = state.groups[active.group], cell = group.cells[active.cell];
        const content = { title:cell.name, group:group.name, colour:colourOf(cell,scaleOf().edges), value:valueOf(cell) };
        hosts.details.innerHTML = buildHeatMapDetails(content);
        hosts.details.hidden = false;
        const element = cellElement(active);
        if ( element )
        {
            const box = element.getBoundingClientRect(), plot = hosts.plot.getBoundingClientRect(), figure = root.getBoundingClientRect();
            const width = hosts.details.offsetWidth, height = hosts.details.offsetHeight, gap = measureGap();
            const rtl = getComputedStyle(root).direction === 'rtl';
            const left = Math.max(figure.left,Math.min(rtl ? box.right - width : box.left,figure.right - width));
            // Above when there is room among the cells (the column heads stay visible); else under when there is room
            // in the figure; else above, over the heads.
            const cellsTop = hosts.grid.querySelector('.ui-heat-map-cell')?.getBoundingClientRect().top ?? plot.top;
            const above = box.top - gap - height, under = box.bottom + gap;
            const top = ( above >= cellsTop || ( under + height > figure.bottom && above >= plot.top ) ? above : under ) - plot.top;
            hosts.details.style.left = `${Math.round(left - plot.left)}px`;
            hosts.details.style.top = `${Math.round(top)}px`;
        }
        if ( announce ) { hosts.announcer.textContent = `${group.name}, ${cell.name}: ${content.value}${clickable ? `, ${texts.open}` : ''}`; }
    }
    // The space between a cell and its details: --space-md-1, in pixels.
    function measureGap()
    {
        const probe = document.createElement('div');
        probe.style.cssText = 'position:absolute;visibility:hidden;inline-size:var(--space-md-1);';
        hosts.plot.append(probe);
        const size = probe.offsetWidth;
        probe.remove();
        return size;
    }

    function hide() { state.active = null; hosts.details.hidden = true; markActive(); }

    // Reports a cell to the app.
    function report( active )
    {
        if ( !clickable ) { return; }
        const group = state.groups[active.group], cell = group.cells[active.cell];
        onCellClick({ groupIndex:active.group, cellIndex:active.cell, group:group.name, name:cell.name, level:merged.scale === 'LEVELS' && cell.level !== null ? merged.levels[cell.level].id : null, value:cell.value },instance);
    }

    const cellOf = target => { const element = target.closest?.('.ui-heat-map-cell'); return element ? { group:Number(element.dataset.group), cell:Number(element.dataset.cell) } : null; };
    // Over a cell: its details. Over anything else in the map that is not a gap between cells (a name, a heading, an
    // open list's name, the line): the details close, unless the keyboard is in the map.
    hosts.grid.addEventListener('pointerover',event =>
    {
        const active = cellOf(event.target);
        const gap = event.target === hosts.grid || event.target.classList?.contains('ui-heat-map-cells');
        if ( !active && !gap && document.activeElement !== hosts.plot ) { hide(); return; }
        if ( active && ( active.group !== state.active?.group || active.cell !== state.active?.cell ) ) { show(active,false); }
    });
    hosts.plot.addEventListener('pointerleave',() => { if ( document.activeElement !== hosts.plot ) { hide(); } });
    // HORIZONTAL LIST: a group's name opens its cells as a list (the other groups show their names only); the open name
    // closes it again. One group is open at a time; the app hears of each change (onGroupToggle).
    function toggleGroup( group )
    {
        hide();
        state.open = state.open === group ? null : group;
        draw();
        hosts.grid.querySelector(`.ui-heat-map-group[data-group="${group}"]`)?.focus();
        if ( typeof onGroupToggle === 'function' ) { onGroupToggle({ groupIndex:group, group:state.groups[group].name, open:state.open === group },instance); }
    }

    hosts.grid.addEventListener('click',event =>
    {
        const button = event.target.closest?.('.ui-heat-map-group');
        if ( button ) { toggleGroup(Number(button.dataset.group)); return; }
        const active = cellOf(event.target);
        if ( !active ) { return; }
        show(active,false);
        report(active);
    });

    // Keyboard: along a group (Up and Down in columns, Left and Right in rows), across groups (the other arrows; the
    // same position, or the group's last cell), Home and End (the group's first and last cell; with Control, of the
    // first and last group), Escape (hides the details), Enter and Space (report the cell).
    // With a group open, only its cells are shown: Up and Down move along its list.
    const filled = () => state.groups.map(( group, index ) => ( group.cells.length && ( state.open === null || state.open === index ) ? index : null )).filter(index => index !== null);
    const first = () => { const groups = filled(); return groups.length ? { group:groups[0], cell:0 } : null; };
    hosts.plot.addEventListener('focus',() => { const active = state.active ?? first(); if ( active ) { show(active,true); } });
    hosts.plot.addEventListener('blur',hide);
    hosts.plot.addEventListener('keydown',event =>
    {
        if ( event.target !== hosts.plot ) { return; }   // keys on a group's button are the button's own
        if ( event.key === 'Escape' ) { hide(); return; }
        const active = state.active ?? first();
        if ( !active ) { return; }
        if ( event.key === 'Enter' || event.key === ' ' ) { event.preventDefault(); show(active,true); report(active); return; }
        const rtl = getComputedStyle(root).direction === 'rtl';
        const vertical = merged.direction === 'VERTICAL';
        const left = rtl ? 1 : -1;
        const listed = state.open !== null;
        const along = vertical || listed ? { ArrowUp:-1, ArrowDown:1 } : { ArrowLeft:left, ArrowRight:-left };
        const across = listed ? {} : vertical ? { ArrowLeft:left, ArrowRight:-left } : { ArrowUp:-1, ArrowDown:1 };
        const groups = filled(), count = state.groups[active.group].cells.length;
        let next = null;
        if ( event.key === 'Home' ) { next = event.ctrlKey ? { group:groups[0], cell:0 } : { group:active.group, cell:0 }; }
        else if ( event.key === 'End' ) { next = event.ctrlKey ? { group:groups.at(-1), cell:state.groups[groups.at(-1)].cells.length - 1 } : { group:active.group, cell:count - 1 }; }
        else if ( along[event.key] ) { next = { group:active.group, cell:Math.max(0,Math.min(count - 1,active.cell + along[event.key])) }; }
        else if ( across[event.key] )
        {
            const position = groups.indexOf(active.group) + across[event.key];
            if ( position >= 0 && position < groups.length ) { const group = groups[position]; next = { group, cell:Math.min(active.cell,state.groups[group].cells.length - 1) }; }
            else { next = active; }
        }
        if ( !next ) { return; }
        event.preventDefault();
        show(next,true);
    });

    // The table of values: GRID, one row per group and one column per category; LIST, one row per cell (group, item,
    // level or value). Basic: no sorting, all columns kept, scrolling inside the map's space.
    function drawTable()
    {
        parts.table?.destroy();
        parts.table = null;
        if ( !hosts.table ) { return; }
        if ( !state.tableShown ) { hosts.table.hidden = true; return; }
        hosts.table.hidden = false;
        const column = ( field, label, number ) => ( { field, label, type:number ? 'NUMBER' : 'TEXT', width:'AUTO', priority:'ALWAYS', sortable:false, ...( number ? { format:value => numberText(value) } : {} ) } );
        const numbers = merged.scale === 'NUMBERS';
        const text = cell => ( numbers ? cell.value : valueOf(cell) );
        const config = merged.layout === 'GRID'
            ? { columns:[ column('group',texts.group,false), ...merged.categories.map(( category, index ) => column(`c${index}`,String(category),numbers)) ],
                rows:state.groups.map(( group, g ) => ( { id:`g${g}`, group:group.name, ...Object.fromEntries(group.cells.map(( cell, index ) => [ `c${index}`, cell.value === null && numbers ? null : text(cell) ])) } )) }
            : { columns:[ column('group',texts.group,false), column('item',texts.item,false), column('value',texts.value,numbers) ],
                rows:state.groups.flatMap(( group, g ) => group.cells.map(( cell, index ) => ( { id:`g${g}c${index}`, group:group.name, item:cell.name, value:numbers ? cell.value : valueOf(cell) } ))) };
        parts.table = renderTable(hosts.table,{ id:`${id}-table`, label:texts.table.replace('{title}',merged.title), displayMode:'SCROLL', narrowLayout:'SCROLL', fillHeight:true, rowNumbers:false, locale:merged.locale, ...config });
    }

    // The Button that switches between the map and the table (tableView).
    function drawView()
    {
        parts.view?.destroy();
        parts.view = null;
        if ( !merged.tableView ) { return; }
        parts.view = renderButton(hosts.view,{ id:`${id}-view`, label:state.tableShown ? texts.showChart : texts.showTable, hierarchy:'TERTIARY' },() => setView(!state.tableShown));
        parts.view?.getElement().setAttribute('aria-expanded',String(state.tableShown));
        parts.view?.getElement().setAttribute('aria-controls',hosts.table.id);
    }

    // Shows the table (true) or the map (false) in the same space: the table takes the map's height and scrolls inside
    // it; the key and the cells are hidden.
    function setView( table )
    {
        if ( table === state.tableShown ) { return; }
        if ( table ) { state.height = root.offsetHeight; hide(); }
        state.tableShown = table;
        root.classList.toggle('ui-heat-map-table-view',table);
        root.style.blockSize = table ? `${state.height}px` : '';
        drawTable();
        drawView();
        if ( !table ) { fitHeads(); }
    }

    instance =
    {
        id,
        // Returns the figure.
        getElement:() => root,
        // Replaces the groups (the same rules as in the configuration); invalid groups are refused.
        setGroups:( groups ) =>
        {
            if ( !isHeatMapGroups(groups,merged.layout,merged.categories.length) ) { reportHeatMapIssue('INVALID_GROUPS',{ id, action:'; the previous groups stay' }); return; }
            state.groups = normalizeHeatMapGroups(id,groups,merged.layout,merged.categories,merged.scale,merged.levels,texts);
            if ( state.open !== null && state.open >= state.groups.length ) { state.open = null; }
            hide();
            draw();
            if ( state.tableShown ) { drawTable(); }
        },
        // Shows the table (true) or the map (false), when tableView is true.
        showTable:( shown ) =>
        {
            if ( !merged.tableView ) { reportHeatMapIssue('INVALID_OPTION',{ id, key:'showTable', value:String(shown), fallback:'the map (tableView is false)' }); return; }
            setView(Boolean(shown));
        },
        // Stops watching the size, destroys the Button and the Table, then clears the container.
        destroy:() => { stopWatching(); Object.values(parts).forEach(part => part?.destroy()); container.innerHTML = ''; }
    };

    draw();
    drawView();
    // A change of width may turn the column heads (or turn them back).
    stopWatching = watchSize(hosts.plot,fitHeads,{ dimension:'WIDTH' });
    return instance;
}
