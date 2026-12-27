// chartColors.test.mjs
//
// TESTS OF THE CHART COLOUR STEPS (tools/chartColors.mjs, DECISIONS 272): the steps written in design-system.css are the
// ones the tool makes from the source colours, and every gradient and mix ChartColors can return passes the
// perception checks (visible on the chart surface, grey-scale and colour-blind separation of neighbours), and the mix orders
// are the ones chosen by perception.
// Usage: npm run test:tools.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHART_MIX_ORDERS, CHART_PAIR_SAFE_COUNTS, CHART_LEVEL_SOURCES } from '../../source/components/services/chartColors/chartColorsConfig.js';
import { DESIGN_SYSTEM, findMixOrder, makePalettes, readSteps, readSurfaces, checkPalettes, everyList, contrast, lightnessGap, smallestDistance, pairSafeCounts, levelSources, readNeutral } from '../../tools/chartColors.mjs';

const css = readFileSync(DESIGN_SYSTEM,'utf8');

test('design-system.css holds the steps the tool makes from the source colours',() =>
{
    assert.deepEqual(readSteps(css),makePalettes(css));
});

test('every gradient and every mix passes the visibility, grey-scale and colour-blind checks',() =>
{
    assert.deepEqual(checkPalettes(readSteps(css),readSurfaces(css)),[]);
    assert.equal(everyList(readSteps(css).light).length,2080);   // 8 gradients and every order of 2, 3 and 4 sources
});

test('the checks catch what they should',() =>
{
    assert.ok(contrast('#f7f8f9','#e3e7eb') < 1.5,'a very light grey on the light surface is below 1.5:1');
    assert.ok(lightnessGap('#254fa7','#2a50a0') < 0.08,'two blues of the same lightness are too close in grey-scale');
    assert.ok(smallestDistance('#911213','#003914') < 0.08,'dark red and dark green look alike for colour-blind vision');
    const palettes = readSteps(css), broken = { ...palettes, light:{ ...palettes.light, RED:[ '#e3e7eb', ...palettes.light.RED.slice(1) ] } };
    assert.ok(checkPalettes(broken,readSurfaces(css)).some(problem => problem.includes('too faint')),'a step below 1.5:1 is reported');
});

test('the mix orders are the ones chosen by perception for the current colours',() =>
{
    const palettes = readSteps(css);
    for ( const k of [ 2, 3, 4 ] ) { assert.deepEqual(findMixOrder(palettes,k,6).order,CHART_MIX_ORDERS[k].map(entry => [ ...entry ]),`${k} sources`); }
});

test('the pair counts and the level sources are the ones the checks give for the current colours',() =>
{
    const palettes = readSteps(css);
    assert.deepEqual(pairSafeCounts(palettes),{ ...CHART_PAIR_SAFE_COUNTS },'CHART_PAIR_SAFE_COUNTS');
    assert.deepEqual(levelSources(palettes,readSurfaces(css),readNeutral(css)),[ ...CHART_LEVEL_SOURCES ],'CHART_LEVEL_SOURCES');
    assert.ok(!CHART_LEVEL_SOURCES.includes('GREEN'),'green is never the good side with red');
});
