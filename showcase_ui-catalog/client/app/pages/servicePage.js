// servicePage.js
//
// THE PAGE OF A SERVICE (guidelines §19.4: a service displays nothing, so its page shows input and output instead of
// a live example). Title, Chips, the facts (services, uses, used by), the definition, then:
//   A. the flow strip: Input (who calls it: your code and the components that use it, with the first example call) →
//      the service → Output (that call's result);
//   B. the README's "When to use", "Key features", "Dependencies", then "Public API" as one card per function (its
//      Input on the left, an arrow, its Output on the right, and its example calls with their results) and a table of
//      the constants, then "Examples";
// for ChartColors, each source colour with its four steps (Primary, Support, Hues) and every mix of two, read from the
// page's tokens, so they follow design-system.css and the theme;
// and the Button that opens the full README. Input is always marked blue and Output green. Everything is read from the
// README (Public API table and its example block), so the page follows it. No Variants column. Also used for the
// Variants address of a service.

import { renderButton } from '../../components/common/button/buttonIndex.js';
import { buildChips } from '../../components/common/chip/chipIndex.js';
import { renderMessage } from '../../components/common/message/messageIndex.js';
import { APP_TEXTS } from '../appConfig.js';
import { getAppError } from '../appErrors.js';
import { componentHref } from '../appShell.js';
import { loadContent } from '../appContent.js';
import { markdownToHTML, markdownToText, findMarkdownSection } from '../markdown/markdownReader.js';
import { buildRelationsHTML } from './componentPage.js';
import { chartPalette, chartSafeCount, chartLevelColors, CHART_SOURCES, CHART_SOURCE_TOKENS, CHART_GRADIENTS, CHART_LEVEL_SOURCES } from '../../components/services/chartColors/chartColorsIndex.js';

const escapeHTML = value => String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');

// README parts shown on a service page ("###" headings), in this order.
const SERVICE_PARTS = [ 'When to use', 'Key features', 'Dependencies', 'Public API', 'Examples' ];

// Returns the inline HTML of a table cell (Markdown, without the paragraph around it).
function cellHTML( cell ) { return markdownToHTML(cell).replace(/^<p>([\s\S]*)<\/p>$/,'$1'); }

// Reads the "Public API" part: the import line, the rows of its table ({ name, input, output }: functions have an input,
// constants "—") and the example calls of the code block under the table ({ call, result }: a line "call; // result").
function readPublicApi( body )
{
    const blocks = [ ...String(body ?? '').matchAll(/```[a-z]*\n([\s\S]*?)```/g) ].map(match => match[1].trim());
    const rows = String(body ?? '').split('\n').filter(line => /^\|/.test(line.trim())).slice(2)
        .map(line => line.trim().replace(/^\||\|$/g,'').split(/(?<!\\)\|/).map(cell => cell.trim()))
        .filter(cells => cells.length >= 3).map(( [ name, input, output ] ) => ( { name, input, output } ));
    const examples = blocks.slice(1).join('\n').split('\n').map(line => line.match(/^(.*?);?\s*\/\/\s*(.+)$/)).filter(Boolean)
        .map(match => ( { call:match[1].trim().replace(/;$/,''), result:match[2].trim() } ));
    return { importLine:blocks[0] ?? '', rows, examples };
}

// The name a row's call starts with: "formatDate(value, options)" → "formatDate".
const functionName = name => markdownToText(name).replace(/\(.*$/,'').trim();

// Builds part A, the flow strip: who calls the service and an example call → the service → the example's result.
function buildFlowHTML( component, catalog, api )
{
    const texts = APP_TEXTS.service, example = api.examples[0];
    const users = ( component.usedBy ?? [] ).map(id => catalog.components.find(entry => entry.id === id)).filter(Boolean)
        .map(user => `<a href="${componentHref(user.id)}">${escapeHTML(user.name)}</a>`);
    return `<section class="app-service-flow" aria-label="${escapeHTML(texts.flowLabel)}">`
        + `<div class="app-io app-io-input"><p class="app-io-label">${escapeHTML(texts.input)}</p><p class="app-io-text">${escapeHTML(texts.callers)} ${[ escapeHTML(texts.yourCode), ...users ].join(', ')}</p>`
        + ( example ? `<pre class="app-io-code"><code>${escapeHTML(example.call)}</code></pre>` : '' ) + '</div>'
        + '<span class="app-io-arrow" aria-hidden="true"><i class="fa-solid fa-arrow-right"></i></span>'
        + `<div class="app-io app-io-service"><p class="app-io-name">${escapeHTML(component.name)}</p></div>`
        + '<span class="app-io-arrow" aria-hidden="true"><i class="fa-solid fa-arrow-right"></i></span>'
        + `<div class="app-io app-io-output"><p class="app-io-label">${escapeHTML(texts.output)}</p>`
        + ( example ? `<pre class="app-io-code"><code>${escapeHTML(example.result)}</code></pre>` : `<p class="app-io-text">${escapeHTML(texts.noExample)}</p>` ) + '</div></section>';
}

// Builds part B, the Public API: the import line, one card per function (input → output, its examples), the constants.
function buildApiHTML( heading, api )
{
    const texts = APP_TEXTS.service;
    const functions = api.rows.filter(row => /\(/.test(row.name)), constants = api.rows.filter(row => !/\(/.test(row.name));
    const card = row =>
    {
        const examples = api.examples.filter(example => example.call.startsWith(`${functionName(row.name)}(`));
        return `<li class="app-api-card"><h3 class="app-api-name">${cellHTML(row.name)}</h3><div class="app-api-io">`
            + `<div class="app-io app-io-input"><p class="app-io-label">${escapeHTML(texts.input)}</p><div class="app-io-text">${cellHTML(row.input)}</div></div>`
            + '<span class="app-io-arrow" aria-hidden="true"><i class="fa-solid fa-arrow-right"></i></span>'
            + `<div class="app-io app-io-output"><p class="app-io-label">${escapeHTML(texts.output)}</p><div class="app-io-text">${cellHTML(row.output)}</div></div></div>`
            + ( examples.length ? `<p class="app-io-label">${escapeHTML(texts.examples)}</p><ul class="app-api-examples">${examples.map(example => `<li><code>${escapeHTML(example.call)}</code><span class="app-api-gives" aria-label="${escapeHTML(texts.gives)}"><i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span><code class="app-api-result">${escapeHTML(example.result)}</code></li>`).join('')}</ul>` : '' )
            + '</li>';
    };
    return `<div class="app-readme-part app-service-api"><h2>${escapeHTML(markdownToText(heading))}</h2>`
        + ( api.importLine ? `<div class="app-markdown">${markdownToHTML(`\`\`\`js\n${api.importLine}\n\`\`\``)}</div>` : '' )
        + `<ul class="app-api-cards">${functions.map(card).join('')}</ul>`
        + ( constants.length ? `<h3 class="app-api-constants-title">${escapeHTML(texts.constants)}</h3><div class="app-markdown">`
            + markdownToHTML([ `| ${texts.constant} | ${texts.value} |`, '| --- | --- |', ...constants.map(row => `| ${row.name} | ${row.output} |`) ].join('\n')) + '</div>' : '' )
        + '</div>';
}

// ChartColors: each source colour (its own token first, marked "Source") followed by its four steps, in three groups;
// then every mix of two sources (six colours, the order chartPalette returns). Swatches show the token name and its value.
const SOURCE_GROUPS = [ [ 'primary', [ 'PRIMARY' ] ], [ 'support', [ 'SUPPORT_1', 'SUPPORT_2', 'SUPPORT_3' ] ], [ 'hues', [ 'RED', 'AMBER', 'GREEN', 'BLUE' ] ] ];
const swatchHTML = ( token, note = '', short = false, beyond = false ) => `<li${note ? ' class="app-chart-source"' : beyond ? ' class="app-chart-beyond"' : ''}><span class="app-chart-swatch" style="background:var(${token})" aria-hidden="true"></span>`
    + `<code${short ? ` title="${escapeHTML(token)}"` : ''}>${escapeHTML(short ? token.replace('--c-chart-','') : token)}</code><span class="app-chart-value" data-token="${escapeHTML(token)}"></span>${note ? `<span class="app-chart-note">${escapeHTML(note)}</span>` : ''}</li>`;
function buildChartStepsHTML()
{
    const texts = APP_TEXTS.service.chartSteps, name = source => texts.sources[source] ?? source;
    const known = CHART_SOURCES.filter(source => CHART_GRADIENTS[source]);
    const pairs = known.flatMap(( first, i ) => known.slice(i + 1).map(second => [ first, second ]));
    return `<section class="app-component-section app-chart-steps" aria-labelledby="chart-steps-title"><h2 id="chart-steps-title">${escapeHTML(texts.title)}</h2><p class="app-io-text">${escapeHTML(texts.intro)}</p>`
        + SOURCE_GROUPS.map(( [ group, sources ] ) => `<h3 class="app-chart-steps-group">${escapeHTML(texts.groups[group])}</h3><ul class="app-chart-steps-list">`
            + sources.filter(source => known.includes(source)).map(source => `<li class="app-chart-steps-row"><span class="app-chart-steps-source">${escapeHTML(name(source))} <code>'${escapeHTML(source)}'</code></span>`
                + `<ol class="app-chart-steps-swatches">${swatchHTML(CHART_SOURCE_TOKENS[source],texts.source)}${CHART_GRADIENTS[source].map(token => swatchHTML(token)).join('')}</ol></li>`).join('')
            + '</ul>').join('')
        + `<h3 class="app-chart-steps-group">${escapeHTML(texts.mixesTitle)}</h3><p class="app-io-text">${escapeHTML(texts.mixesIntro)}</p><ul class="app-chart-steps-list">`
        // Each pair with how many of its colours every reader tells apart (chartSafeCount): beyond that, dashed swatches.
        + pairs.map(( [ first, second ], _, __, safe = chartSafeCount([ first, second ]) ) => `<li class="app-chart-steps-row"><span class="app-chart-steps-source">${escapeHTML(name(first))} + ${escapeHTML(name(second))} <code>[ '${escapeHTML(first)}', '${escapeHTML(second)}' ]</code></span>`
            + `<p class="app-chart-safety${safe < 6 ? ' app-chart-safety-limited' : ''}">${escapeHTML(safe < 6 ? texts.pairLimited.replace('{count}',safe) : texts.pairAll)}</p>`
            + `<ol class="app-chart-steps-swatches app-chart-mix">${chartPalette(6,{ from:[ first, second ] }).map(( token, index ) => swatchHTML(token,'',true,index >= safe)).join('')}</ol></li>`).join('')
        + '</ul>'
        // Status scales (HeatMap levels): each source that passes with red, best to worst; the others named with the reason.
        + `<h3 class="app-chart-steps-group">${escapeHTML(texts.levelsTitle)}</h3><p class="app-io-text">${escapeHTML(texts.levelsIntro)}</p><ul class="app-chart-steps-list">`
        + CHART_LEVEL_SOURCES.map(source => { const colours = chartLevelColors(source); return `<li class="app-chart-steps-row"><span class="app-chart-steps-source">${escapeHTML(name(source))} + ${escapeHTML(name('RED'))} <code>levelPalette:'${escapeHTML(source)}'</code></span>`
            + `<ol class="app-chart-steps-swatches app-chart-levels">${[ colours.good[0], colours.good[1], '--c-chart-neutral', colours.bad[1], colours.bad[0] ].map(token => swatchHTML(token,'',true)).join('')}</ol></li>`; }).join('')
        + `</ul><p class="app-chart-safety app-chart-safety-limited">${escapeHTML(texts.levelsRefused.replace('{sources}',CHART_SOURCES.filter(source => source !== 'RED' && !CHART_LEVEL_SOURCES.includes(source)).map(name).join(', ')))}</p>`
        + '</section>';
}
// Writes the current value of every swatch's token (again when the theme changes); returns the observer to disconnect.
function showChartStepValues( root )
{
    const write = () => root.querySelectorAll('.app-chart-value').forEach(host => { host.textContent = getComputedStyle(document.documentElement).getPropertyValue(host.dataset.token).trim(); });
    write();
    const observer = new MutationObserver(write);
    observer.observe(document.documentElement,{ attributes:true, attributeFilter:[ 'data-theme' ] });
    return observer;
}

// Renders the page of a service into root; returns the page instance.
export async function renderServicePage( root, { catalog, params } )
{
    const component = params.component, texts = APP_TEXTS.component;
    const readme = await loadContent(`${component.path}/${component.id}README.md`);
    const parts = readme === null ? [] : SERVICE_PARTS.map(name => findMarkdownSection(readme,name,3)).filter(Boolean);
    const apiPart = parts.find(part => markdownToText(part.heading) === 'Public API');
    const api = readPublicApi(apiPart?.body);
    root.innerHTML = '<div class="app-component app-service"><div class="app-component-main">'
        + `<div class="app-page-title"><h1>${escapeHTML(component.name)}</h1></div><div class="app-component-keywords" role="group" aria-label="${escapeHTML(texts.keywords)}"></div>`
        + buildRelationsHTML(component,catalog)
        + ( api.rows.length ? buildFlowHTML(component,catalog,api) : '' )
        + ( component.id === 'chartColors' ? buildChartStepsHTML() : '' )
        + `<section class="app-component-section app-readme-summary" aria-label="${escapeHTML(texts.readme)}"><div class="app-page-message"></div>`
        + parts.map(part => part === apiPart && api.rows.length ? buildApiHTML(part.heading,api)
            : `<div class="app-readme-part"><h2>${escapeHTML(markdownToText(part.heading))}</h2><div class="app-markdown">${markdownToHTML(part.body)}</div></div>`).join('')
        + `<p class="app-readme-more"><span>${escapeHTML(texts.readmeMore)}</span><span class="app-readme-button-host"></span></p></section></div></div>`;
    root.querySelector('.app-component-keywords').innerHTML = buildChips(component.tags.map(keyword => ( { label:keyword, bordered:true, colorToken:'--c-muted' } )));
    const children = [];
    if ( readme === null ) { children.push(renderMessage(root.querySelector('.app-page-message'),{ id:`readme-${component.id}-error`, type:'DANGER', text:getAppError('CONTENT_UNAVAILABLE').message })); }
    children.push(renderButton(root.querySelector('.app-readme-button-host'),{ id:`readme-${component.id}-open`, label:`${component.id}README.md`, hierarchy:'SECONDARY', size:'SMALL',
        href:`${componentHref(component.id)}/readme`, target:'SAME' }));
    const observer = component.id === 'chartColors' ? showChartStepValues(root) : null;
    return { destroy:() => { observer?.disconnect(); children.forEach(child => child?.destroy?.()); root.replaceChildren(); } };
}
