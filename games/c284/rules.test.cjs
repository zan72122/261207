// Run with node rules.test.cjs in this directory. No browser or packages needed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = ['cast.js', 'rules.js'].map((f) => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n');
const { cast, limits, startDay, selectFloor, arrive, advance } = vm.runInNewContext(
  source + '\n({cast,limits,startDay,selectFloor,arrive,advance})',
);

assert.equal(new Set(cast.map((row) => row[0])).size, 21);
for (const [n, state, reaction, flowers, clouds] of [
  [1, 'FISH', 'SPLASH', 0, 1],
  [2, 'BLOOM', 'FLOWER', 1, 0],
  [3, 'CUPCAKE', 'SWEET', 0, 1],
]) {
  const d = startDay();
  assert.ok(selectFloor(d, n, 0));
  assert.equal(arrive(d).state, state);
  assert.equal(d.reaction, reaction);
  assert.equal(d.flowers.length, flowers);
  assert.equal(d.clouds.length, clouds);
  assert.equal(d.phase, 'LANDED');
  assert.equal(selectFloor(d, 2, 0), false);
  assert.equal(arrive(d), undefined);
  assert.equal(d.result.floor, n);
  assert.equal(advance(d), 'LOBBY');
  assert.equal(d.guests[0].id, 1);
  assert.equal(d.reaction, reaction);
  console.log({ n, state, reaction, flowers, clouds });
}
const invalid = startDay();
for (const n of [-1, 0, 1.1, 4, NaN, '2']) assert.equal(selectFloor(invalid, n, 0), false);
assert.equal(invalid.phase, 'CHOOSING');
assert.equal(selectFloor(invalid, 1, 4), false);
assert.equal(selectFloor(invalid, 2, 0), true);
assert.equal(selectFloor(invalid, 3, 0), true);
assert.equal(arrive(invalid).state, 'CUPCAKE');

for (const [bad, ending] of [
  [0, 'GARDEN'],
  [1, 'RAINBOW'],
  [10, 'RAINBOW'],
  [11, 'STORM_PARTY'],
  [21, 'STORM_PARTY'],
]) {
  const d = startDay();
  const paths = new Set();
  let branches = 0;
  for (let i = 0; i < 21; i++) {
    assert.equal(d.phase, 'CHOOSING');
    assert.equal(d.stage, i < 3 ? 1 : i < 9 ? 2 : 3);
    const max = limits[d.stage];
    const seat = d.guests.length === 2 && !d.guests[1].done ? 1 : 0;
    const guest = d.guests[seat];
    assert.ok(!guest.done && guest.want <= max);
    for (let n = 1; n <= max; n++) {
      const probe = structuredClone(d);
      assert.ok(selectFloor(probe, n, seat));
      const r = arrive(probe);
      assert.ok(r.state);
      assert.equal(r.state === 'BLOOM', n === guest.want);
      assert.equal(r.floor, n);
      assert.equal(r.id, guest.id);
      paths.add(r.state);
      branches++;
    }
    assert.equal(selectFloor(d, max + 1, seat), false);
    const n = i < bad ? (guest.want % max) + 1 : guest.want;
    assert.ok(selectFloor(d, n, seat));
    arrive(d);
    const action = advance(d);
    assert.equal(d.served, i + 1);
    assert.equal(d.flowers.length + d.clouds.length, i + 1);
    if (action === 'OTHER') assert.equal(selectFloor(d, n, seat), false);
  }
  assert.equal(paths.size, 11);
  assert.equal(d.ending, ending);
  assert.equal(d.clouds.length, bad);
  assert.equal(d.flowers.length, 21 - bad);
  assert.equal(new Set(d.log.map((r) => r.id)).size, 21);
  assert.equal(d.phase, 'FINALE');
  console.log({ bad, ending, branches, states: paths.size });
}
