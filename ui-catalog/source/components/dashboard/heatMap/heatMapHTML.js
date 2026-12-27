// heatMapHTML.js
//
// GENERATED MARKUP.
// The figure (heading, key, the cells in a CSS grid, details box, announcer; with tableView, the table host and the
// footer with the Button). Every element of the grid is placed by
// its row and column, so one stylesheet serves the four arrangements (LIST or GRID, VERTICAL or HORIZONTAL).

// Escapes text inserted into generated HTML.
export function escapeHTML( value ) { return String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }

// Returns the figure without its cells.
export function buildHeatMapHTML( config )
{
    const id = escapeHTML(config.id), level = config.headingLevel;
    const description = config.description ? `<p class="ui-heat-map-description">${escapeHTML(config.description)}</p>` : '';
    // The key above the map (TOP) or under it (BOTTOM), in that order in the document too (read in the order seen).
    const key = `<ul class="ui-heat-map-key" aria-label="${escapeHTML(config.texts.key)}"></ul>`;
    const bottom = config.keyPosition === 'BOTTOM';
    return `<figure id="${id}" class="ui-heat-map ui-heat-map-layout-${config.layout.toLowerCase()} ui-heat-map-${config.direction.toLowerCase()} ui-heat-map-key-${config.keyPosition.toLowerCase()}${config.layout === 'GRID' && config.cellStyle === 'MARK' ? ' ui-heat-map-cell-style-mark' : ''}" aria-labelledby="${id}-title">`
        + `<div class="ui-heat-map-header"><h${level} id="${id}-title" class="ui-heat-map-title">${escapeHTML(config.title)}</h${level}>${description}</div>`
        + ( bottom ? '' : key )
        + `<div class="ui-heat-map-plot" tabindex="0" role="group" aria-label="${escapeHTML(config.texts.explore.replace('{title}',config.title))}">`
        // HORIZONTAL LIST with openGroups: the group names are buttons, so the grid is not hidden as a whole (its cells are).
        + `<div class="ui-heat-map-grid"${config.layout === 'LIST' && config.direction === 'HORIZONTAL' && config.openGroups ? '' : ' aria-hidden="true"'}></div>`
        + '<div class="ui-heat-map-details" aria-hidden="true" hidden></div>'
        + '</div>'
        + ( bottom ? key : '' )
        + '<p class="ui-heat-map-visually-hidden ui-heat-map-announcer" aria-live="polite"></p>'
        + ( config.tableView ? `<div id="${id}-values" class="ui-heat-map-table" hidden></div><div class="ui-heat-map-footer"><div class="ui-heat-map-view"></div></div>` : '' )
        + '</figure>';
}

// Returns the key: one item per colour (a swatch and its name).
export function buildHeatMapKey( entries )
{
    return entries.map(entry => `<li class="ui-heat-map-key-item"><span class="ui-heat-map-swatch ui-heat-map-colour-${entry.colour}" aria-hidden="true"></span>${escapeHTML(entry.text)}</li>`).join('');
}

const at = ( row, column ) => `grid-area:${row} / ${column}`;

// The first row of an open group's list (rule 2): level with the group (row) when the list fits under it; else moved up
// just enough to end on the last group, never above the first. The group's row always lies within the list's rows.
export function openListStart( group, items, groups )
{
    return group + items > groups ? Math.max(0,groups - items) : group;
}

// Returns the content of the grid and its columns: model = { layout, direction, groups:[ { name, cells:[ { name,
// colour, text } ] } ], categories, openable, open }; with text (GRID, cellStyle MARK) the cell holds a circle in its colour and the text.
// openable (HORIZONTAL LIST with openGroups): the group names are buttons; open (a group's index or null): that group's
// cells are listed top to bottom, each name followed by its square, from the row openListStart() gives, joined to the
// button by a line; the other groups show their names only. Labels of the column heads get ui-heat-map-column-label (they may be turned). The
// columns are { lead, count } (a label column, then count columns whose width the component sets), or fixed.
export function buildHeatMapGrid( model )
{
    const { layout, direction, groups } = model;
    const mark = item => ( item.text === undefined ? '' : `<span class="ui-heat-map-swatch ui-heat-map-colour-${item.colour}" aria-hidden="true"></span><span class="ui-heat-map-cell-text">${escapeHTML(item.text)}</span>` );
    const cell = ( group, index, item, row, column ) => `<span class="ui-heat-map-cell ui-heat-map-colour-${item.colour}" data-group="${group}" data-cell="${index}"${row === null ? '' : ` style="${at(row,column)}"`}${model.openable ? ' aria-hidden="true"' : ''}>${mark(item)}</span>`;
    const head = ( text, row, column, kind ) => `<span class="ui-heat-map-label ui-heat-map-${kind}-label" style="${at(row,column)}"><span class="ui-heat-map-label-text">${escapeHTML(text)}</span></span>`;
    let html = '', columns = null;
    if ( layout === 'LIST' && direction === 'VERTICAL' )
    {
        columns = { lead:'', count:groups.length };
        groups.forEach(( group, g ) =>
        {
            html += head(group.name,1,g + 1,'column');
            html += `<span class="ui-heat-map-cells" style="${at(2,g + 1)}">${group.cells.map(( item, index ) => cell(g,index,item,null,null)).join('')}</span>`;
        });
    }
    else if ( layout === 'LIST' && model.openable )
    {
        // Columns: the names, the joining line, the names of the open group's cells, their squares.
        columns = { fixed:'minmax(0, max-content) var(--space-lg-1) minmax(0, max-content) minmax(0, 1fr)' };
        groups.forEach(( group, g ) =>
        {
            html += `<span class="ui-heat-map-label ui-heat-map-row-label" style="${at(g + 1,1)}"><button type="button" class="ui-heat-map-group" data-group="${g}" aria-expanded="${g === model.open}">${escapeHTML(group.name)}</button></span>`;
            if ( model.open === null ) { html += `<span class="ui-heat-map-cells" style="grid-area:${g + 1} / 2 / auto / -1">${group.cells.map(( item, index ) => cell(g,index,item,null,null)).join('')}</span>`; }
        });
        const items = model.open === null ? [] : groups[model.open].cells;
        if ( items.length )
        {
            const start = openListStart(model.open,items.length,groups.length);
            html += `<span class="ui-heat-map-link" style="grid-area:${start + 1} / 2 / span ${items.length} / 3; --ui-heat-map-link-at:${model.open - start}" aria-hidden="true"><span class="ui-heat-map-link-bar"></span><span class="ui-heat-map-link-tick"></span></span>`;
            items.forEach(( item, index ) =>
            {
                html += `<span class="ui-heat-map-item-name" style="${at(start + index + 1,3)}" aria-hidden="true">${escapeHTML(item.name)}</span>`;
                html += cell(model.open,index,item,start + index + 1,4);
            });
        }
    }
    else if ( layout === 'LIST' )
    {
        columns = { fixed:'minmax(0, max-content) minmax(0, 1fr)' };
        groups.forEach(( group, g ) =>
        {
            html += head(group.name,g + 1,1,'row');
            html += `<span class="ui-heat-map-cells" style="${at(g + 1,2)}">${group.cells.map(( item, index ) => cell(g,index,item,null,null)).join('')}</span>`;
        });
    }
    else if ( direction === 'VERTICAL' )
    {
        columns = { lead:'minmax(0, max-content) ', count:groups.length };
        groups.forEach(( group, g ) => { html += head(group.name,1,g + 2,'column'); });
        model.categories.forEach(( category, c ) => { html += head(category,c + 2,1,'row'); });
        groups.forEach(( group, g ) => { html += group.cells.map(( item, c ) => cell(g,c,item,c + 2,g + 2)).join(''); });
    }
    else
    {
        columns = { lead:'minmax(0, max-content) ', count:model.categories.length };
        model.categories.forEach(( category, c ) => { html += head(category,1,c + 2,'column'); });
        groups.forEach(( group, g ) => { html += head(group.name,g + 2,1,'row'); html += group.cells.map(( item, c ) => cell(g,c,item,g + 2,c + 2)).join(''); });
    }
    return { html, columns };
}

// Returns the details box of a cell: { title, group, colour, value }.
export function buildHeatMapDetails( content )
{
    return `<p class="ui-heat-map-details-title">${escapeHTML(content.title)}</p>`
        + `<p class="ui-heat-map-details-group">${escapeHTML(content.group)}</p>`
        + `<p class="ui-heat-map-details-value"><span class="ui-heat-map-swatch ui-heat-map-colour-${content.colour}"></span>${escapeHTML(content.value)}</p>`;
}
