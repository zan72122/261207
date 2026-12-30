// Run with node branches.cjs. Three outcomes x two stamping orders for each pair.
const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict');
const env = { clamp: (x, lo, hi) => Math.max(lo, Math.min(hi, x)) };
vm.runInNewContext(fs.readFileSync(__dirname + '/rules.js', 'utf8'), env);
const { firstDay, prayers, applySeal } = env;
const ends = {},
  seen = new Set(),
  pairs = new Set(),
  orders = new Set();
function visit(state, received = [], path = '') {
  const options = prayers(state);
  if (state.done) {
    assert.equal(options.length, 0);
    assert.equal(received.length, 12);
    assert.equal(new Set(received).size, 12);
    assert.equal(state.history.filter(Boolean).length + state.rejected.length, 12);
    assert.ok(state.rejected.length >= 6 && state.rejected.length <= 12);
    ends[state.id] = (ends[state.id] || 0) + 1;
    orders.add(path);
    return;
  }
  assert.equal(options.length, 2);
  const ids = options.map((w) => w.id);
  ids.forEach((id) => seen.add(id));
  pairs.add(ids.join('/'));
  for (const result of [0, 1, 2])
    for (const first of [0, 1]) {
      const s = structuredClone(state);
      for (let i of [first, 1 - first]) {
        const target = i === result ? 0 : 1;
        assert.ok(applySeal(s, options[i], i, target));
        if (i === first) {
          assert.equal(s.round, state.round);
          assert.equal(applySeal(s, options[i], i, target), false);
          if (target === 0) {
            assert.equal(applySeal(s, options[1 - i], 1 - i, 0), false);
            assert.equal(s.id, 'LOCKED');
            assert.equal(s.winner, options[i].id);
          }
        }
      }
      assert.equal(s.round, state.round + 1);
      assert.equal(s.lastResult, result === 2 ? 'NO_GIFT' : 'KEPT_' + ids[result].toUpperCase());
      visit(s, received.concat(ids), path + result);
    }
}
visit(firstDay());
assert.equal(seen.size, 21);
assert.equal(pairs.size, 11);
assert.equal(orders.size, 729);
assert.deepEqual(ends, { FESTIVAL: 15552, GREEN_VILLAGE: 15552, SILENT_VILLAGE: 15552 });
console.log('PASS', seen.size, 'wishes,', pairs.size, 'pairs,', orders.size, 'outcome paths', ends);
