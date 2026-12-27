// searchPage.js
//
// SEARCH PAGE.
// A SearchBox (search while typing; its label says so) holding the text of the header search, three criteria — the
// group, the keyword (one choice each) and the number of dependencies (any number) — all as CheckboxRadio chips, and
// the matching components in a Table (name, group, keywords, dependencies, summary: every word must match, and every
// criterion). Without a text and a criterion the Table is empty ("0 components found").
// The page search and the header search show the same text.
// Addresses: #/search, #/search?text=menu, ?group=dashboard, ?keyword=inputs, ?deps=0,1 (any combination).

import { renderCheckboxRadio } from '../../components/common/checkboxRadio/checkboxRadioIndex.js';
import { renderSearchBox } from '../../components/common/searchBox/searchBoxIndex.js';
import { renderTable } from '../../components/common/table/tableIndex.js';
import { APP_TEXTS } from '../appConfig.js';
import { componentHref } from '../appShell.js';

const ALL = '__all__';

// Escapes text inserted into generated HTML.
function escapeHTML( value ) { return String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }

// Returns the catalog rows matching a text (every word must appear somewhere) and the criteria; none without either.
function findComponents( catalog, text, filters )
{
    const { group, keyword, counts } = filters;
    if ( !String(text ?? '').trim() && !group && !keyword && !counts.length ) { return []; }
    const labels = Object.fromEntries(catalog.groups.map(entry => [ entry.id, entry.label ]));
    const words = String(text ?? '').toLowerCase().split(/\s+/).filter(Boolean);
    return catalog.components
        .filter(component => !group || component.groups.includes(group))
        .filter(component => !keyword || component.keywords.includes(keyword))
        .filter(component => !counts.length || counts.includes(component.dependencyCount))
        .filter(component =>
        {
            const haystack = [ component.name, component.summary, ...component.tags, ...component.groups.map(id => labels[id] ?? id) ].join(' ').toLowerCase();
            return words.every(word => haystack.includes(word));
        })
        .map(component => ( { id:component.id, name:component.name, groups:component.groups.join(', '), keywords:component.keywords.join(', '),
            dependencies:component.dependencyLabel, summary:component.summary } ));
}

// Builds the result summary sentence.
function describeResults( catalog, count, text, filters )
{
    const texts = APP_TEXTS.search;
    const found = count === 0 ? texts.foundNone : count === 1 ? texts.foundSingular : texts.found.replace('{count}',count);
    const groupLabel = catalog.groups.find(entry => entry.id === filters.group)?.label ?? filters.group;
    const countLabels = catalog.dependencyCounts.filter(entry => filters.counts.includes(entry.count)).map(entry => entry.label).join(texts.or);
    const parts = [ text ? texts.forText.replace('{text}',text) : '', filters.group ? texts.inGroup.replace('{group}',groupLabel) : '',
        filters.keyword ? texts.withKeyword.replace('{keyword}',filters.keyword) : '',
        countLabels ? ( filters.keyword ? texts.andDependencies : texts.withDependencies ).replace('{dependencies}',countLabels) : '' ];
    const described = parts.filter(Boolean).join(' ');
    return described ? `${found} ${described}.` : `${found}.`;
}

// Returns a group's name without the word "components" ("Common components" → "Common"), for the Group chips.
function shortGroupLabel( label ) { return String(label).replace(/\s+components$/i,''); }

// Renders the search page into root; returns the page instance.
export async function renderSearchPage( root, { catalog, query, replaceAddress, shell } )
{
    const texts = APP_TEXTS.search;
    let text = ( query.get('text') ?? '' ).trim();
    const counted = catalog.dependencyCounts.map(entry => entry.count);
    const filters =
    {
        group:catalog.groups.some(entry => entry.id === query.get('group')) ? query.get('group') : '',
        keyword:catalog.keywords.includes(query.get('keyword')) ? query.get('keyword') : '',
        counts:String(query.get('deps') ?? '').split(',').filter(Boolean).map(Number).filter(count => counted.includes(count))
    };
    root.innerHTML = `<div class="app-search"><h1>${escapeHTML(texts.title)}</h1>`
        + `<section class="app-search-section" aria-labelledby="search-results-title"><h2 id="search-results-title">${escapeHTML(texts.resultsTitle)}</h2>`
        + '<div class="app-search-box"></div><div class="app-search-criteria"><div class="app-search-groups"></div><div class="app-search-keywords"></div><div class="app-search-dependencies"></div></div><p class="app-search-summary" aria-live="polite"></p><div class="app-search-results"></div></section>'
        + '</div>';
    const summary = root.querySelector('.app-search-summary');
    const children = [];

    const table = renderTable(root.querySelector('.app-search-results'),
    {
        id:'search-results', label:texts.tableLabel, displayMode:'SCROLL', stickyHeader:false, rowNumbers:false, rows:findComponents(catalog,text,filters),
        texts:{ noData:texts.noResults },
        columns:
        [
            { field:'name', label:texts.columns.name, priority:'ALWAYS', width:'M', render:( host, row ) => { host.innerHTML = `<a href="${componentHref(row.id)}">${escapeHTML(row.name)}</a>`; return null; } },
            // the group as its short name (as in the Chips); on narrow screens the dependencies, then the keywords, then the group are hidden first
            { field:'groups', label:texts.columns.groups, width:'AUTO', priority:2 },
            { field:'keywords', label:texts.columns.keywords, width:'AUTO', priority:3, sortable:false },
            { field:'dependencies', label:texts.columns.dependencies, width:'AUTO', priority:4, sortable:false },
            { field:'summary', label:texts.columns.summary, width:'L', priority:1, sortable:false }
        ]
    });
    children.push(table);

    // Shows the results for the current text and criteria and updates the summary and the address (without reloading the page).
    function showResults()
    {
        const rows = findComponents(catalog,text,filters);
        table?.setRows(rows);
        summary.textContent = describeResults(catalog,rows.length,text,filters);
        const parameters = new URLSearchParams();
        if ( text ) { parameters.set('text',text); }
        if ( filters.group ) { parameters.set('group',filters.group); }
        if ( filters.keyword ) { parameters.set('keyword',filters.keyword); }
        if ( filters.counts.length ) { parameters.set('deps',filters.counts.join(',')); }
        replaceAddress(`#/search${parameters.size ? `?${parameters}` : ''}`);
    }

    // Section 1: the page search (the header search shows the same text).
    const headerSearch = shell?.header?.getSearchBox?.() ?? null;
    headerSearch?.setValue({ query:text });
    const searchBox = renderSearchBox(root.querySelector('.app-search-box'),
    {
        id:'search-page-box', label:texts.pageLabel, placeholder:texts.headerPlaceholder, searchMode:'LIVE', width:'LARGE',
        onSearch:( { query:value } ) => { text = value; headerSearch?.setValue({ query:text }); showResults(); }
    });
    searchBox?.setValue({ query:text });
    children.push(searchBox);
    children.push(renderCheckboxRadio(root.querySelector('.app-search-groups'),
    {
        id:'search-groups', name:'group', groupLabel:texts.groupLabel, selectionMode:'SINGLE', presentation:'CHIP', direction:'HORIZONTAL', mandatory:false, labelPosition:'TOP',
        options:[ { value:ALL, label:texts.allGroups, selected:!filters.group }, ...catalog.groups.map(entry => ( { value:entry.id, label:shortGroupLabel(entry.label), selected:entry.id === filters.group } )) ]
    },values => { filters.group = values[0] && values[0] !== ALL ? values[0] : ''; showResults(); }));
    children.push(renderCheckboxRadio(root.querySelector('.app-search-keywords'),
    {
        id:'search-keywords', name:'keyword', groupLabel:texts.keywordLabel, selectionMode:'SINGLE', presentation:'CHIP', direction:'HORIZONTAL', mandatory:false, labelPosition:'TOP',
        options:[ { value:ALL, label:texts.allKeywords, selected:!filters.keyword }, ...catalog.keywords.map(entry => ( { value:entry, label:entry, selected:entry === filters.keyword } )) ]
    },values => { filters.keyword = values[0] && values[0] !== ALL ? values[0] : ''; showResults(); }));
    children.push(renderCheckboxRadio(root.querySelector('.app-search-dependencies'),
    {
        id:'search-dependencies', name:'dependencies', groupLabel:texts.dependenciesLabel, selectionMode:'MULTIPLE', presentation:'CHIP', direction:'HORIZONTAL', mandatory:false, labelPosition:'TOP',
        options:catalog.dependencyCounts.map(entry => ( { value:String(entry.count), label:entry.label, selected:filters.counts.includes(entry.count) } ))
    },values => { filters.counts = values.map(Number); showResults(); }));
    summary.textContent = describeResults(catalog,findComponents(catalog,text,filters).length,text,filters);

    return {
        // Removes the search box, the criteria and the table and clears the page.
        destroy:() => { children.forEach(child => child?.destroy?.()); root.replaceChildren(); }
    };
}
