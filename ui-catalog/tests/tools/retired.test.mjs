// retired.test.mjs
//
// TESTS OF THE RETIRED MARKER (tools/lib.mjs): a removed behaviour keeps its code with <!-- BA-n retired -->, so the
// permanence check still finds it and the coverage check no longer asks for a test.
// Usage: npm run test:tools (Node's own test runner, no browser).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readBusinessAnalysis } from '../../tools/lib.mjs';

const README = `# Example

### Business analysis

- Consumer chooses the colours. <!-- BA-01 -->
  - Component displays the series in those colours. <!-- BA-02 -->

**Retired** (removed: codes kept, never reused)

- Consumer chooses the STATUS variant. <!-- BA-03 retired -->
  - Component displays one series in dark grey. <!-- BA-04 retired -->

### Next section
`;

test('a retired line keeps its code and is marked retired',() =>
{
    const lines = readBusinessAnalysis(README);
    assert.deepEqual(lines.map(line => [ line.code, line.retired ]),[ [ 'BA-01', false ], [ 'BA-02', false ], [ 'BA-03', true ], [ 'BA-04', true ] ]);
    assert.equal(lines[2].text,'Consumer chooses the STATUS variant.');
    assert.deepEqual([ lines[2].actor, lines[2].verb ],[ 'Consumer', 'chooses' ]);
});
