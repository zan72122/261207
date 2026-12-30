/* とばっちり ピタゴラ — 連鎖の規則（描画から独立した純粋な状態機械）
 * 盤面 16 × 10 マス。向き o: 0=東(+x) 1=南(+z) 2=西(-x) 3=北(-z)。
 * 置いた部品のマスと向きだけが連鎖を決める。乱数は使わない。 */
(function (root) {
  'use strict';
  var GW = 16, GH = 10;
  var DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

  /* 刺激：hit（当たる。via = bump / roll / land）、splash（水）、gust（風）、noise（音）。
   * accept の 'roll' は「転がってきた物が当たった時だけ」。 */
  var PARTS = {
    domino:   { accept: ['hit', 'gust'],    out: [{ t: 'bump', r: 1 }],   dur: 0.85 },
    boxes:    { accept: ['hit', 'gust'],    out: [{ t: 'bump', r: 2 }],   dur: 1.0 },
    ball:     { accept: ['hit'],            out: [{ t: 'roll', r: 6 }],   dur: 0.2 },
    tire:     { accept: ['hit'],            out: [{ t: 'roll', r: 3 }],   dur: 0.3 },
    skate:    { accept: ['hit'],            out: [{ t: 'roll', r: 8 }],   dur: 0.2 },
    spring:   { accept: ['hit'],            out: [{ t: 'jump', r: 2 }],   dur: 0.3 },
    seesaw:   { accept: ['hit', 'splash'],  out: [{ t: 'jump', r: 3 }],   dur: 0.35 },
    balloon:  { accept: ['hit', 'gust'],    out: [{ t: 'jump', r: 4, tt: 2.0 }], dur: 0.7 },
    bucket:   { accept: ['hit'],            out: [{ t: 'splash', r: 1 }], dur: 0.6 },
    can:      { accept: ['hit', 'gust'],    out: [{ t: 'splash', r: 2 }], dur: 0.7 },
    fan:      { accept: ['hit'],            out: [{ t: 'gust', r: 3 }],   dur: 0.7 },
    alarm:    { accept: ['hit'],            out: [{ t: 'noise', area: 1 }], dur: 0.9 },
    mega:     { accept: ['hit', 'gust'],    out: [{ t: 'noiseLine', r: 3 }], dur: 0.6 },
    umbrella: { accept: ['splash', 'gust'], out: [{ t: 'bump', r: 1 }],   dur: 0.8 },
    wballoon: { accept: ['hit'],            out: [{ t: 'splashCross' }],  dur: 0.3 },
    pinwheel: { accept: ['gust'],           out: [{ t: 'noise', area: 1 }], dur: 0.9 }
  };
  var PART_ORDER = ['domino', 'boxes', 'ball', 'tire', 'skate', 'spring', 'seesaw', 'balloon',
    'bucket', 'can', 'fan', 'alarm', 'mega', 'umbrella', 'wballoon', 'pinwheel'];

  /* 巻き込まれ役（公園の住人）と固定物 */
  var ACTORS = {
    pigeons:  { accept: ['hit', 'splash', 'gust', 'noise'], out: [{ t: 'jump', r: 2, tt: 1.2 }], dur: 0.5, person: false },
    napper:   { accept: ['noise', 'splash'], out: [{ t: 'sides', r: 1 }], dur: 0.9, person: true },
    seller:   { accept: ['hit', 'gust', 'noise'], out: [{ t: 'jump', r: 2, tt: 1.8 }], dur: 0.8, person: true },
    painter:  { accept: ['hit', 'gust', 'splash'], out: [{ t: 'bump', r: 1 }], dur: 0.8, person: true },
    dog:      { accept: ['roll'], out: [{ t: 'roll', r: 6 }], dur: 0.5, person: true },
    vendor:   { accept: ['hit', 'splash'], out: [{ t: 'roll', r: 4 }], dur: 0.5, person: true },
    jogger:   { accept: ['noise', 'splash'], out: [{ t: 'roll', r: 5 }], dur: 0.6, person: true },
    fountain: { accept: ['hit'], out: [{ t: 'splashCross' }], dur: 0.6, person: false }
  };

  var ROLL_SPEED = 3.4;      // マス/秒
  var TRASH_FLY = 2;         // ゴミ箱が飛ぶマス数

  /* ---- 公園の地図 ----
   * 生け垣・木・池・花壇・街灯は全段階で共通。巻き込まれ役と出発台は段階ごとに増える。
   * 文字: # 生け垣 / t 木 / ~ 池 / f 花壇 / L 街灯 */
  var SCENERY = [
    '....t....t......',
    '...............t',
    '................',
    '..~~........##..',
    '..~~............',
    '..~~........f...',
    't.......#.....##',
    '........#.......',
    '................',
    '.t......#......L'
  ];
  var LOOK = { '#': 'hedge', 't': 'tree', '~': 'pond', 'f': 'flower', 'L': 'lamp' };
  var BASE_ACTORS = [
    { k: 'uncle', x: 12, z: 2, o: 1 },
    { k: 'trash', x: 12, z: 4 },
    { k: 'seller', x: 10, z: 4, o: 0 },
    { k: 'pigeons', x: 12, z: 6, o: 3 },
    { k: 'painter', x: 14, z: 5, o: 2 },
    { k: 'fountain', x: 7, z: 5 }
  ];
  var EAST_ACTORS = [
    { k: 'napper', x: 8, z: 8, o: 3 },
    { k: 'dog', x: 12, z: 8, o: 3 }
  ];
  var WEST_ACTORS = [
    { k: 'jogger', x: 2, z: 1, o: 0 },
    { k: 'vendor', x: 7, z: 1, o: 1 },
    { k: 'pigeons', x: 7, z: 6, o: 1, flock: 2 }
  ];
  function sceneryList() {
    var out = [];
    for (var z = 0; z < SCENERY.length; z++) for (var x = 0; x < SCENERY[z].length; x++) {
      var c = SCENERY[z][x];
      if (LOOK[c]) out.push({ k: 'block', x: x, z: z, look: LOOK[c] });
    }
    return out;
  }
  var STAGES = [
    {
      id: 1, target: 3,
      region: { x0: 9, x1: 15, z0: 0, z1: 9 },
      actors: BASE_ACTORS.concat([{ k: 'start', x: 9, z: 8, o: 0, r: 6 }]),
      tray: { ball: 1, domino: 1, alarm: 1, bucket: 1 }
    },
    {
      id: 2, target: 6,
      region: { x0: 4, x1: 15, z0: 0, z1: 9 },
      actors: BASE_ACTORS.concat(EAST_ACTORS, [{ k: 'start', x: 4, z: 8, o: 0, r: 6 }]),
      tray: { ball: 1, domino: 2, bucket: 1, can: 1, alarm: 1, umbrella: 1, fan: 1 }
    },
    {
      id: 3, target: 10,
      region: { x0: 0, x1: 15, z0: 0, z1: 9 },
      actors: BASE_ACTORS.concat(EAST_ACTORS, WEST_ACTORS, [{ k: 'start', x: 0, z: 0, o: 0, r: 3 }]),
      tray: {
        domino: 1, boxes: 1, ball: 1, tire: 1, skate: 1, spring: 1, seesaw: 1, balloon: 1,
        bucket: 1, can: 1, fan: 1, alarm: 1, mega: 1, umbrella: 1, wballoon: 1, pinwheel: 1
      }
    }
  ];
  STAGES.forEach(function (s) { s.fixed = s.actors.concat(sceneryList()); });

  function inGrid(x, z) { return x >= 0 && x < GW && z >= 0 && z < GH; }
  function inRegion(st, x, z) {
    var r = st.region; return x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
  }
  function defOf(n) { return n.cls === 'part' ? PARTS[n.kind] : ACTORS[n.kind]; }
  function accepts(def, eff) {
    for (var i = 0; i < def.accept.length; i++) {
      var a = def.accept[i];
      if (a === eff.t) return true;
      if (a === 'roll' && eff.t === 'hit' && eff.via === 'roll') return true;
    }
    return false;
  }
  function isPerson(n) { return n && n.cls === 'actor' && ACTORS[n.kind].person; }

  function buildBoard(stage, placements) {
    var nodes = [], map = {};
    function add(n) { n.idx = nodes.length; nodes.push(n); map[n.x + ',' + n.z] = n; return n; }
    stage.fixed.forEach(function (f, i) {
      var cls = f.k === 'uncle' ? 'uncle' : f.k === 'trash' ? 'trash' : f.k === 'start' ? 'start' :
        f.k === 'block' ? 'block' : 'actor';
      add({ id: 'f' + i, cls: cls, kind: f.k, look: f.look, x: f.x, z: f.z, o: f.o || 0, r: f.r,
        state: 'idle', tFire: -1, tEmit: -1 });
    });
    (placements || []).forEach(function (p) {
      add({ id: p.id, cls: 'part', kind: p.kind, x: p.x, z: p.z, o: p.o, state: 'idle', tFire: -1, tEmit: -1 });
    });
    return { nodes: nodes, map: map };
  }

  /* 置けるか：盤内・区画内・空きマス */
  function canPlace(stage, placements, x, z, ignoreId) {
    if (!inGrid(x, z) || !inRegion(stage, x, z)) return false;
    for (var i = 0; i < stage.fixed.length; i++) if (stage.fixed[i].x === x && stage.fixed[i].z === z) return false;
    for (var j = 0; j < placements.length; j++) {
      var p = placements[j];
      if (p.id !== ignoreId && p.x === x && p.z === z) return false;
    }
    return true;
  }

  function Sim(stage, placements) {
    var b = buildBoard(stage, placements);
    this.stage = stage;
    this.nodes = b.nodes;
    this.map = b.map;
    this.time = 0;
    this.queue = [];
    this.seq = 0;
    this.flights = [];      // 描画用の移動物（球・鳩・水・風・音）
    this.rejects = [];      // 受け付けずに止まった所
    this.fired = [];        // 発火順（段数）
    this.foul = null;
    this.trash = null;      // { x, z, t0, t1, dir, from }
    this.hat = false;
    this.wrongHead = null;
    this.finished = false;
    this.outcome = null;
    this.lastActivity = 0;
    this.started = false;
  }
  Sim.prototype.at = function (x, z) { return this.map[x + ',' + z] || null; };
  Sim.prototype.push = function (t, fn) {
    this.queue.push({ t: t, s: this.seq++, fn: fn });
    this.queue.sort(function (a, b) { return a.t - b.t || a.s - b.s; });
    if (t > this.lastActivity) this.lastActivity = t;
  };
  Sim.prototype.begin = function () {
    var self = this;
    this.started = true;
    var st = null;
    this.nodes.forEach(function (n) { if (n.cls === 'start') st = n; });
    st.state = 'active'; st.tFire = 0;
    this.push(0.45, function () { st.state = 'done'; st.tEmit = self.time; self.emit(st, [{ t: 'roll', r: st.r }], st.o); });
  };
  Sim.prototype.step = function (dt) {
    if (!this.started || this.finished) return;
    var end = this.time + dt;
    while (this.queue.length && this.queue[0].t <= end) {
      var ev = this.queue.shift();
      this.time = ev.t;
      ev.fn();
    }
    this.time = end;
    if (!this.queue.length && this.time > this.lastActivity + 1.6) this.finish();
  };
  Sim.prototype.runToEnd = function (limit) {
    var lim = limit || 120;
    while (!this.finished && this.time < lim) this.step(1 / 30);
    if (!this.finished) this.finish();
    return this.outcome;
  };

  /* 発火した節から刺激を出す */
  Sim.prototype.emit = function (n, outs, o) {
    var self = this;
    outs.forEach(function (spec) {
      var d = DIRS[o];
      if (spec.t === 'bump' || spec.t === 'roll' || spec.t === 'splash' || spec.t === 'gust') {
        self.scan(n, spec, o);
      } else if (spec.t === 'jump') {
        var lx = n.x + d[0] * spec.r, lz = n.z + d[1] * spec.r;
        var tt = spec.tt || (0.55 + 0.14 * spec.r);
        self.flight(n, spec.t, n.x, n.z, lx, lz, o, tt, n.cls === 'actor' ? n.kind : null);
        self.push(self.time + tt, function () {
          if (!inGrid(lx, lz) || !inRegion(self.stage, lx, lz)) return;
          var tg = self.at(lx, lz);
          if (tg) self.deliver(tg, { t: 'hit', via: 'land', dir: o, src: n.idx });
        });
      } else if (spec.t === 'sides') {
        [(o + 1) % 4, (o + 3) % 4].forEach(function (so) {
          self.scan(n, { t: 'bump', r: 1 }, so);
        });
      } else if (spec.t === 'splashCross') {
        for (var so = 0; so < 4; so++) self.scan(n, { t: 'splash', r: 1 }, so);
      } else if (spec.t === 'noise') {
        self.flight(n, 'noise', n.x, n.z, n.x, n.z, o, 0.5, null);
        for (var dx = -1; dx <= 1; dx++) for (var dz = -1; dz <= 1; dz++) {
          if (!dx && !dz) continue;
          (function (x, z, ddx, ddz) {
            if (!inGrid(x, z) || !inRegion(self.stage, x, z)) return;
            var tg = self.at(x, z);
            if (tg) self.push(self.time + 0.18, function () {
              var dir = Math.abs(ddx) >= Math.abs(ddz) ? (ddx > 0 ? 0 : 2) : (ddz > 0 ? 1 : 3);
              self.deliver(tg, { t: 'noise', via: 'sound', dir: dir, src: n.idx });
            });
          })(n.x + dx, n.z + dz, dx, dz);
        }
      } else if (spec.t === 'noiseLine') {
        self.flight(n, 'noiseLine', n.x, n.z, n.x + d[0] * spec.r, n.z + d[1] * spec.r, o, 0.45, null);
        for (var k = 1; k <= spec.r; k++) {
          (function (x, z, kk) {
            if (!inGrid(x, z) || !inRegion(self.stage, x, z)) return;
            var tg = self.at(x, z);
            if (tg) self.push(self.time + 0.12 * kk, function () {
              self.deliver(tg, { t: 'noise', via: 'sound', dir: o, src: n.idx });
            });
          })(n.x + d[0] * k, n.z + d[1] * k, k);
        }
      }
    });
  };

  /* 一直線に進み、最初に何かがあるマスで止まる刺激 */
  Sim.prototype.scan = function (n, spec, o) {
    var self = this, d = DIRS[o];
    var hit = null, k, lastX = n.x, lastZ = n.z, dist = 0;
    for (k = 1; k <= spec.r; k++) {
      var x = n.x + d[0] * k, z = n.z + d[1] * k;
      if (!inGrid(x, z) || !inRegion(this.stage, x, z)) break;
      var tg = this.at(x, z);
      dist = k;
      if (tg) { hit = tg; break; }
      lastX = x; lastZ = z;
    }
    var effT = spec.t === 'bump' || spec.t === 'roll' ? 'hit' : spec.t;
    var via = spec.t === 'roll' ? 'roll' : spec.t === 'bump' ? 'bump' : spec.t;
    var tt;
    if (spec.t === 'roll') tt = Math.max(0.25, (hit ? dist - 0.45 : dist) / ROLL_SPEED);
    else if (spec.t === 'bump') tt = 0.06 + 0.12 * (dist - 1);
    else if (spec.t === 'splash') tt = 0.2 + 0.16 * dist;
    else tt = 0.12 + 0.16 * dist;
    var toX = hit ? hit.x : lastX, toZ = hit ? hit.z : lastZ;
    if (spec.t !== 'bump') this.flight(n, spec.t, n.x, n.z, toX, toZ, o, tt, n.cls === 'actor' ? n.kind : null, !!hit);
    if (hit) this.push(this.time + tt, function () {
      self.deliver(hit, { t: effT, via: via, dir: o, src: n.idx });
    });
  };

  Sim.prototype.flight = function (n, kind, fx, fz, tx, tz, o, tt, actor, blocked) {
    this.flights.push({ kind: kind, src: n.idx, srcKind: n.kind, actor: actor, fx: fx, fz: fz, tx: tx, tz: tz,
      dir: o, t0: this.time, t1: this.time + tt, blocked: !!blocked });
    if (this.time + tt > this.lastActivity) this.lastActivity = this.time + tt;
  };

  /* 刺激を受けた節の状態遷移 */
  Sim.prototype.deliver = function (tg, eff) {
    var self = this;
    if (tg.cls === 'uncle') {
      if (eff.via === 'trash') {
        if (this.foul) { tg.state = 'caught'; return; }
        this.hat = true; tg.state = 'hatted'; tg.tFire = this.time;
        return;
      }
      if (eff.t === 'noise') { tg.bob = this.time; return; }
      if (!this.foul) {
        this.foul = { t: this.time, src: eff.src, eff: eff.t, via: eff.via };
        tg.state = 'foul'; tg.tFire = this.time;
        var s = this.nodes[eff.src];
        if (s) s.confiscated = true;
      }
      return;
    }
    if (tg.cls === 'block' || tg.cls === 'start') {
      this.rejects.push({ t: this.time, idx: tg.idx, eff: eff.t, via: eff.via, dir: eff.dir });
      return;
    }
    if (tg.state !== 'idle') {
      if (eff.via === 'trash' && isPerson(tg)) { this.wrongHead = { idx: tg.idx, t: this.time }; tg.wearing = true; }
      return;
    }
    if (eff.via === 'trash') {
      if (isPerson(tg)) { this.wrongHead = { idx: tg.idx, t: this.time }; tg.wearing = true; return; }
    }
    if (tg.cls === 'trash') {
      if (eff.t !== 'hit') { this.rejects.push({ t: this.time, idx: tg.idx, eff: eff.t, via: eff.via, dir: eff.dir }); return; }
      tg.state = 'active'; tg.tFire = this.time; tg.inDir = eff.dir;
      this.fired.push({ idx: tg.idx, t: this.time });
      var d = DIRS[eff.dir];
      var lx = tg.x + d[0] * TRASH_FLY, lz = tg.z + d[1] * TRASH_FLY;
      var tt = 1.15;
      this.trash = { x: lx, z: lz, t0: this.time + 0.25, t1: this.time + 0.25 + tt, dir: eff.dir, fx: tg.x, fz: tg.z };
      if (this.time + 0.25 + tt > this.lastActivity) this.lastActivity = this.time + 0.25 + tt;
      this.push(this.time + 0.25 + tt, function () {
        tg.state = 'done';
        var L = inGrid(lx, lz) ? self.at(lx, lz) : null;
        self.trash.landed = true;
        self.trash.onto = L ? L.idx : -1;
        if (L) self.deliver(L, { t: 'hit', via: 'trash', dir: eff.dir, src: tg.idx });
      });
      return;
    }
    var def = defOf(tg);
    if (!accepts(def, eff)) {
      if (eff.via !== 'trash') this.rejects.push({ t: this.time, idx: tg.idx, eff: eff.t, via: eff.via, dir: eff.dir });
      return;
    }
    tg.state = 'active'; tg.tFire = this.time; tg.inDir = eff.dir; tg.inT = eff.t; tg.inVia = eff.via;
    this.fired.push({ idx: tg.idx, t: this.time });
    var o = tg.o;
    this.push(this.time + def.dur, function () {
      tg.state = 'done'; tg.tEmit = self.time;
      self.emit(tg, def.out, o);
    });
  };

  Sim.prototype.finish = function () {
    this.finished = true;
    var id;
    if (this.foul) id = 'FOUL';
    else if (this.hat) id = this.fired.length >= this.stage.target ? 'HAT_ON' : 'HAT_SHORT';
    else if (this.wrongHead) id = 'WRONG_HEAD';
    else if (this.trash) id = 'MISS';
    else id = 'FIZZLE';
    this.outcome = id;
    return id;
  };
  Sim.prototype.steps = function () { return this.fired.length; };

  /* 到達状態の判定式（TRACE.md の対照表と同じ式） */
  function classify(s) {
    return s.foul ? 'FOUL' : s.hat ? (s.fired.length >= s.stage.target ? 'HAT_ON' : 'HAT_SHORT') : s.wrongHead ? 'WRONG_HEAD' : s.trash ? 'MISS' : 'FIZZLE';
  }

  var API = {
    GW: GW, GH: GH, SCENERY: SCENERY, DIRS: DIRS, PARTS: PARTS, PART_ORDER: PART_ORDER, ACTORS: ACTORS, STAGES: STAGES,
    Sim: Sim, canPlace: canPlace, inRegion: inRegion, inGrid: inGrid, accepts: accepts, classify: classify,
    isPersonKind: function (k) { return !!(ACTORS[k] && ACTORS[k].person); }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.TOBA = API;
})(this);
