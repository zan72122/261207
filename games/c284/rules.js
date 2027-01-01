// Trip state is independent of animation duration and frame rate.
function startDay() {
  return {
    served: 0,
    flowers: [],
    clouds: [],
    log: [],
    stage: 1,
    active: 0,
    target: 0,
    phase: 'CHOOSING',
    guests: [{ id: 0, want: cast[0][4] }],
    result: null,
    reaction: 'CURIOUS',
    ending: null,
  };
}
const limits = [0, 3, 6, 10];
function selectFloor(day, n, seat) {
  if (
    (day.phase !== 'CHOOSING' && day.phase !== 'RIDING') ||
    !Number.isInteger(n) ||
    n < 1 ||
    n > limits[day.stage] ||
    !day.guests[seat] ||
    day.guests[seat].done
  )
    return false;
  day.target = n;
  day.active = seat;
  day.phase = 'RIDING';
  return true;
}
function arrive(day) {
  if (day.phase !== 'RIDING') return;
  const g = day.guests[day.active],
    n = day.target;
  const state =
    n === g.want
      ? 'BLOOM'
      : n === 1
        ? 'FISH'
        : n === 3
          ? 'CUPCAKE'
          : [null, null, 'CARROT', null, 'MUSHROOM', 'STAR', 'DAISY', 'WIZARD', 'FLOAT', 'ICE', 'CROWN'][n];
  const result = { id: g.id, want: g.want, floor: n, state };
  g.done = true;
  if (state === 'BLOOM') day.flowers.push(result);
  else day.clouds.push(result);
  day.log.push(result);
  day.served++;
  day.result = result;
  day.phase = 'LANDED';
  day.reaction = readGarden(day);
  return result;
}
function readGarden(day) {
  const cloud = day.clouds.at(-1),
    bloom = day.flowers.at(-1);
  if (day.stage === 3 && day.clouds.length > 0) return 'THUNDER';
  if (bloom && bloom === day.result) return 'FLOWER';
  if (cloud && cloud === day.result) {
    if (cloud.state === 'FISH') return 'SPLASH';
    if (cloud.state === 'CUPCAKE') return 'SWEET';
    return 'WOW';
  }
  return 'CURIOUS';
}
function advance(day) {
  if (day.phase !== 'LANDED') return;
  let other = day.guests.findIndex((g) => !g.done);
  day.target = 0;
  if (other !== -1) {
    day.active = other;
    day.phase = 'CHOOSING';
    return 'OTHER';
  }
  if (day.served === cast.length) {
    const c = day.clouds.length;
    day.ending = c === 0 ? 'GARDEN' : c > day.flowers.length ? 'STORM_PARTY' : 'RAINBOW';
    day.phase = 'FINALE';
    return 'FINALE';
  }
  day.stage = day.served >= 9 ? 3 : day.served >= 3 ? 2 : 1;
  day.guests = Array.from({ length: day.stage === 1 ? 1 : 2 }, (_, i) => ({
    id: day.served + i,
    want: cast[day.served + i][4],
  }));
  day.reaction = readGarden(day);
  day.active = 0;
  day.phase = 'CHOOSING';
  return 'LOBBY';
}
