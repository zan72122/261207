// 各段階の最短連鎖（楽観的な下限）を幅優先で求める。
// 置いた部品どうしの干渉を無視し、分岐は一本だけ辿るので、実際の最短段数はこれ以上になる。
// node games/c233/tools/solve.js
const R = require('../js/rules.js');
const { DIRS, PARTS, ACTORS, STAGES } = R;

function solve(stage, opts) {
  opts = opts || {};
  const fixedAt = {};
  stage.fixed.forEach((f, i) => { fixedAt[f.x + ',' + f.z] = Object.assign({ i }, f); });
  const actorBits = {};
  let nb = 0;
  stage.fixed.forEach((f, i) => { if (ACTORS[f.k]) actorBits[i] = nb++; });
  const kinds = Object.keys(stage.tray);
  const inv0 = kinds.map(k => stage.tray[k]);
  const U = stage.fixed.find(f => f.k === 'uncle');
  const start = stage.fixed.find(f => f.k === 'start');
  const okCell = (x, z) => R.inGrid(x, z) && R.inRegion(stage, x, z);
  const placeable = (x, z) => okCell(x, z) && !fixedAt[x + ',' + z];

  function receivers(org) {
    const res = [];
    const d0 = DIRS[org.o];
    function scan(t, r, o) {
      const d = DIRS[o];
      const effT = (t === 'bump' || t === 'roll') ? 'hit' : t;
      const via = t === 'roll' ? 'roll' : t === 'bump' ? 'bump' : t;
      for (let k = 1; k <= r; k++) {
        const x = org.x + d[0] * k, z = org.z + d[1] * k;
        if (!okCell(x, z)) break;
        const f = fixedAt[x + ',' + z];
        const eff = { t: effT, via, dir: o };
        if (f) { res.push({ f, eff }); break; }
        res.push({ place: [x, z], eff });
      }
    }
    org.outs.forEach(s => {
      if (s.t === 'bump' || s.t === 'roll' || s.t === 'splash' || s.t === 'gust') scan(s.t, s.r, org.o);
      else if (s.t === 'sides') { scan('bump', 1, (org.o + 1) % 4); scan('bump', 1, (org.o + 3) % 4); }
      else if (s.t === 'splashCross') for (let o = 0; o < 4; o++) scan('splash', 1, o);
      else if (s.t === 'jump') {
        const x = org.x + d0[0] * s.r, z = org.z + d0[1] * s.r;
        if (!okCell(x, z)) return;
        const f = fixedAt[x + ',' + z];
        const eff = { t: 'hit', via: 'land', dir: org.o };
        if (f) res.push({ f, eff }); else res.push({ place: [x, z], eff });
      } else if (s.t === 'noise') {
        for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
          if (!dx && !dz) continue;
          const x = org.x + dx, z = org.z + dz;
          if (!okCell(x, z)) continue;
          const f = fixedAt[x + ',' + z];
          const eff = { t: 'noise', via: 'sound', dir: 0 };
          if (f) res.push({ f, eff }); else res.push({ place: [x, z], eff });
        }
      } else if (s.t === 'noiseLine') {
        for (let k = 1; k <= s.r; k++) {
          const x = org.x + d0[0] * k, z = org.z + d0[1] * k;
          if (!okCell(x, z)) break;
          const f = fixedAt[x + ',' + z];
          const eff = { t: 'noise', via: 'sound', dir: org.o };
          if (f) res.push({ f, eff }); else res.push({ place: [x, z], eff });
        }
      }
    });
    return res;
  }

  const startOrg = { x: start.x, z: start.z, o: start.o, outs: [{ t: 'roll', r: start.r }], tag: 'start' };
  let frontier = [{ org: startOrg, inv: inv0.slice(), mask: 0, path: [] }];
  const seen = new Set();
  const maxDepth = opts.maxDepth || stage.target + 2;
  const found = [];
  for (let depth = 0; depth < maxDepth && frontier.length; depth++) {
    const next = [];
    for (const st of frontier) {
      for (const rc of receivers(st.org)) {
        if (rc.f) {
          const f = rc.f;
          if (f.k === 'uncle' || f.k === 'block' || f.k === 'start') continue;
          if (f.k === 'trash') {
            if (rc.eff.t !== 'hit') continue;
            const d = DIRS[rc.eff.dir];
            if (f.x + d[0] * 2 === U.x && f.z + d[1] * 2 === U.z) {
              found.push({ steps: depth + 1, path: st.path.concat(['trash']) });
            }
            continue;
          }
          const A = ACTORS[f.k];
          const bit = 1 << actorBits[f.i];
          if (st.mask & bit) continue;
          if (!R.accepts(A, rc.eff)) continue;
          const org = { x: f.x, z: f.z, o: f.o, outs: A.out, tag: f.k };
          const key = [org.x, org.z, org.o, org.tag, st.inv.join(''), st.mask | bit].join('|');
          if (seen.has(key)) continue;
          seen.add(key);
          next.push({ org, inv: st.inv, mask: st.mask | bit, path: st.path.concat([f.k + '@' + f.x + ',' + f.z]) });
        } else {
          const [x, z] = rc.place;
          if (!placeable(x, z)) continue;
          kinds.forEach((k, ki) => {
            if (!st.inv[ki]) return;
            if (!R.accepts(PARTS[k], rc.eff)) return;
            for (let o = 0; o < 4; o++) {
              const inv = st.inv.slice(); if (!opts.relax) inv[ki]--;
              const org = { x, z, o, outs: PARTS[k].out, tag: k };
              const key = [x, z, o, k, inv.join(''), st.mask].join('|');
              if (seen.has(key)) continue;
              seen.add(key);
              next.push({ org, inv, mask: st.mask, path: st.path.concat([k + '@' + x + ',' + z + ':' + 'ESWN'[o]]) });
            }
          });
        }
      }
    }
    if (found.length) break;
    frontier = next;
  }
  return found;
}

if (require.main === module) {
  STAGES.forEach(st => {
    const t0 = Date.now();
    const f = solve(st, { relax: process.argv.includes('--relax') || st.id === 3 });
    const min = f.length ? f[0].steps : null;
    console.log(`stage ${st.id} target ${st.target}: optimistic min ${min} (${f.length} paths, ${Date.now() - t0}ms)`);
    f.slice(0, 6).forEach(p => console.log('   ', p.path.join(' -> ')));
  });
}
module.exports = solve;
