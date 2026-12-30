'use strict';
// The two tickets share a single grain of power. A round ends only after
// both decisions have been entered. No timer is involved in adjudication.
const wishes = {};
function wish(id, sky, who, shirt) {
  wishes[id] = { id, sky, who, shirt: shirt || '#eb6532' };
}
wish('bloom', 'sun', 'girl');
wish('boots', 'rain', 'coat');
wish('carp', 'wind', 'bun', '#1f9f95');
wish('pond', 'rain', 'girl', '#78bf38');
wish('laundry', 'sun', 'bun', '#d85472');
wish('pin', 'wind', 'girl', '#396d9e');
wish('starfall', 'moon', 'girl', '#b64958');
wish('lantern', 'moon');
wish('vows', 'sun', 'bride');
wish('grain', 'rain', 'farmer', '#379094');
wish('regatta', 'wind', 'bun', '#2d8fbb');
wish('market', 'sun', 'farmer', '#cc6542');
wish('mill', 'wind', 'farmer', '#d95726');
wish('well', 'rain', 'bun', '#ffab1f');
wish('reap', 'sun');
wish('ferry', 'wind');
wish('wheel', 'rain');
wish('parade', 'sun');
wish('fireworks', 'moon');
wish('terraces', 'rain');
wish('tree', 'rain');
function firstDay() {
  return {
    round: 0,
    weather: 'fair',
    water: 2,
    crop: 2,
    harvest: 0,
    history: [],
    rejected: [],
    winner: null,
    decisions: [null, null],
    lastResult: null,
    id: 'AT_WINDOW',
    done: false,
  };
}
function prayers(s) {
  let ids;
  switch (s.round) {
    case 0:
      ids = ['bloom', 'boots'];
      break;
    case 1:
      ids =
        s.weather === 'cloud' ? ['starfall', 'pin'] : s.water >= 3 ? ['laundry', 'pin'] : ['carp', 'pond'];
      break;
    case 2:
      ids = ['vows', 'grain'];
      break;
    case 3:
      ids = s.water >= 3 ? ['regatta', 'market'] : ['mill', 'well'];
      break;
    case 4:
      ids = s.crop >= 3 ? ['reap', 'ferry'] : ['wheel', 'parade'];
      break;
    case 5:
      ids = s.crop >= 3 && s.water >= 2 ? ['fireworks', 'terraces'] : ['lantern', 'tree'];
      break;
    default:
      return [];
  }
  return ids.map((id) => ({ ...wishes[id], stage: Math.floor(s.round / 2) + 1 }));
}
function climate(s, weather, id) {
  s.weather = weather;
  s.water = clamp(s.water + { sun: -2, rain: 3, wind: -1, moon: 0, cloud: -1 }[weather], 0, 5);
  if (id === 'reap') {
    s.harvest = s.crop;
    s.crop = 0;
  } else if (weather === 'cloud' || s.water <= 1) s.crop = Math.max(0, s.crop - 1);
  else if (weather === 'rain' || weather === 'sun') s.crop = Math.min(5, s.crop + 2);
}
function applySeal(s, w, i, seal) {
  if (s.done || s.decisions[i] || !w || ![0, 1].includes(seal)) return false;
  if (seal === 0 && s.winner) {
    s.id = 'LOCKED';
    return false;
  }
  s.decisions[i] = seal === 0 ? 'yes' : 'no';
  if (seal === 0) {
    s.winner = w.id;
    climate(s, w.sky, w.id);
    s.id = 'GRANTED_' + w.id.toUpperCase();
  } else {
    s.rejected.push(w.id);
    s.id = 'DECLINED_' + w.id.toUpperCase();
  }
  if (s.decisions.every(Boolean)) {
    if (!s.winner) climate(s, 'cloud', null);
    s.id = s.winner ? 'KEPT_' + s.winner.toUpperCase() : 'NO_GIFT';
    s.history.push(s.winner);
    s.lastResult = s.id;
    s.round++;
    s.winner = null;
    s.decisions = [null, null];
    if (s.round === 6) {
      s.done = true;
      s.id = s.weather === 'cloud' ? 'SILENT_VILLAGE' : s.weather === 'moon' ? 'FESTIVAL' : 'GREEN_VILLAGE';
    }
  }
  return true;
}
