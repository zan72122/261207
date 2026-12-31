// node ride.test.js
'use strict';
const assert = require('node:assert/strict');
const Ride = require('./ride.js');
function ticks(ride, n) {
  for (let i = 0; i < n; i++) ride.tick();
}

for (const [dy, result, reps, stars] of [
  [0, 'SHORT', 0, 0], [90, 'CLEAN', 1, 0], [175, 'POWER', 1, 1]
]) {
  const g = new Ride();
  g.press();
  ticks(g, 48);
  assert(Math.abs(g.lift - .707) < 1e-9);
  g.move(0, dy / 834);
  g.release();
  for (let i = 0; i <= 75; i++) {
    if ([0, 16, 30, 37, 59, 75].includes(i)) {
      const row = [g.arm, g.stretch, g.tilt, ...g.echo].map(x => x.toFixed(4));
      console.log(dy, i, g.last, g.gaze, ...row);
    }
    if (i === 37 && result === 'POWER') {
      assert(g.echo[1] < -.252);
      assert.equal(g.gaze, 'WARN');
    }
    g.tick();
  }
  ticks(g, 7200);
  assert.deepEqual([g.last, g.count, g.power], [result, reps, stars]);
  assert.equal(g.caught, 0);
  assert(Math.abs(g.arm - (1 + reps * .033 + stars * .012)) < 1e-6);
}

// Negative drag reduces lift, lateral displacement can excite the hangers.
const side = new Ride();
side.press();
side.move(.31, -.2);
assert.equal(side.lift, 0);
ticks(side, 70);
assert.equal(side.gaze, 'WARN');
assert.equal(side.count, 0);

// A continuous hold through the warning triggers one reaction and stops.
// Further reps require a fresh grip. There is no score penalty.
const caught = new Ride();
caught.press();
ticks(caught, 700);
assert.equal(caught.last, 'CAUGHT');
const saved = caught.count;
ticks(caught, 1200);
assert.equal(caught.count, saved);
assert.equal(caught.caught, 1);
caught.release();
assert(!caught.lock);

// Discrete repeated taps also work.
const taps = new Ride();
for (let i = 0; i < 5; i++) {
  taps.press();
  ticks(taps, 7);
  taps.release();
  ticks(taps, 11);
}
assert.equal(taps.count, 1);

// Full ride, releasing as soon as each warning is observed at 10 Hz.
const checks = new Set(), stations = [];
const game = new Ride(event => {
  if (event === 'station') stations.push(game.count);
  if (event === 'rattle' || event === 'turn') checks.add(game.who);
  if (['station', 'rattle', 'turn', 'finish'].includes(event)) {
    console.log(game.time.toFixed(3), event, game.count, game.stage, game.who);
  }
});
for (let i = 0; i < 750 && !game.done; i++) {
  if (game.gaze === 'AWAY' && !game.held) game.press();
  if (game.gaze !== 'AWAY' && game.held) game.release();
  ticks(game, 12);
}
assert.deepEqual(stations, [4, 8, 12, 16, 20, 24]);
assert.deepEqual(checks, new Set([0, 1, 2]));
assert.deepEqual([game.done, game.flags, game.caught], [true, 6, 0]);
ticks(game, 7200);
assert.equal(game.count, 24);
console.log('OK');
