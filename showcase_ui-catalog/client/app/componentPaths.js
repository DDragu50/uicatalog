// componentPaths.js
//
// WHERE A COMPONENT'S FILES ARE ON THE SITE. The site's addresses mirror the library's folders (components/common/button,
// or components/button before release 2.0), so they are read from the catalog ("path") rather than built from the name.
// Used where a component is chosen by name: the live example (preview.html), the Customize model and the README pages.

let loading = null;

// Returns a Map of component id → folder address, from data/catalog.json (loaded once).
function loadPaths()
{
    loading ??= fetch(new URL('data/catalog.json',document.baseURI)).then(response => response.json()).then(catalog => new Map(catalog.components.map(component => [ component.id, component.path ])));
    return loading;
}

// Returns the full address of a component file, e.g. componentFileUrl('button','buttonIndex.js').
export async function componentFileUrl( id, file )
{
    const folder = ( await loadPaths() ).get(id) ?? `components/${id}`;
    return new URL(`${folder}/${file}`,document.baseURI).href;
}
