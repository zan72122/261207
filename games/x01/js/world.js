'use strict';
// コース（障害物・壁ぎわの家具・窓）の生成と、地面の高さ
(function (G) {
  const W = G.world = {};
  W.GRAV = 800;

  W.init = function () {
    W.rng = G.rng(20261209);
    W.obs = [];
    W.decor = [];
    W.windows = [];
    W.rugs = [];
    W.sinceMountain = 0;
    const r = W.rng;
    // 最初の部屋：ざぶとん → ソファの山（うしろに閉じたカーテンの窓）
    W.add(G.obstacles.zabuton(r), 98);
    const sofa = W.add(G.obstacles.sofa(r, true), 210);
    W.firstMountain = sofa;
    W.firstWindow = new G.room.Window(sofa.x0 + 100, false, r);
    W.windows.push(W.firstWindow);
    W.addRug(sofa.x0 - 55, sofa.x1 + 60, [236, 228, 214], [196, 150, 130], 11, true);
    W.addDecor(G.room.decor.shelf(r), -150);
    W.addDecor(G.room.decor.plant(r), 4);
    W.addDecor(G.room.decor.frame(r), 96);
    W.addDecor(G.room.decor.plant(r), sofa.x1 + 112);
    W.genX = sofa.x1 + 250;
    W.wallX = sofa.x1 + 170;
    W.sinceWindow = 0;
    W.lastDecor = 'plant';
  };

  W.add = function (ob, x0) {
    ob.x0 = x0; ob.x1 = x0 + ob.w;
    ob.dent = 0; ob.dentV = 0; ob.dentX = x0 + ob.w / 2; ob.load = 0;
    W.obs.push(ob);
    W.obs.sort((a, b) => a.x0 - b.x0);
    return ob;
  };
  W.addDecor = function (d, x) {
    d.x = x;
    W.decor.push(d);
    return d;
  };
  W.addRug = function (x0, x1, col, border, seed, sync) {
    const zf = G.Z0 + 55, zn = G.Z0 - 70;
    const rug = { x0, x1, zf, zn, img: null, pat: null };
    // テクスチャはつくり置きを使い回す。新しいものは少しずつ作る（できるまでは描かない）
    G.tex.makeRug(x1 - x0, zf - zn, seed, col, border, (img) => { rug.img = img; }, sync);
    W.rugs.push(rug);
  };

  // ランダムに先のコースを作る
  W.generate = function (upto) {
    const r = W.rng;
    const O = G.obstacles;
    while (W.genX < upto) {
      let ob;
      if (W.sinceMountain >= 4 + ((r() * 2) | 0)) {
        ob = r() < 0.6 ? O.sofa(r, false) : O.futon(r);
        W.sinceMountain = 0;
        W.add(ob, W.genX + 40);
        if (ob.type === 'sofa' && r() < 0.7) W.addRug(ob.x0 - 50, ob.x1 + 50, [[232, 226, 214], [214, 222, 228], [236, 222, 216]][(r() * 3) | 0], [[170, 130, 110], [110, 130, 150], [180, 140, 140]][(r() * 3) | 0], (r() * 1000) | 0);
        W.genX = ob.x1 + 250 + r() * 60;
      } else {
        const p = r();
        if (p < 0.27) ob = O.zabuton(r);
        else if (p < 0.58) ob = O.stack(r);
        else if (p < 0.82) ob = O.beanbag(r);
        else ob = O.books(r);
        W.sinceMountain++;
        W.add(ob, W.genX);
        W.genX = ob.x1 + 105 + r() * 85;
      }
    }
    while (W.wallX < upto + 300) {
      const D = G.room.decor;
      W.sinceWindow += 1;
      const p = r();
      if (W.sinceWindow >= 3 && p < 0.6) {
        const w = new G.room.Window(W.wallX + 120, true, r);
        W.windows.push(w);
        W.wallX += 260;
        W.sinceWindow = 0;
        continue;
      }
      let kind = p < 0.3 ? 'shelf' : p < 0.55 ? 'plant' : p < 0.78 ? 'frame' : 'tv';
      if (kind === W.lastDecor) kind = { shelf: 'frame', plant: 'shelf', frame: 'plant', tv: 'frame' }[kind];
      W.lastDecor = kind;
      if (kind === 'shelf') { W.addDecor(D.shelf(r), W.wallX + 10); W.wallX += 120 + r() * 60; }
      else if (kind === 'plant') { W.addDecor(D.plant(r), W.wallX + 30); W.wallX += 90 + r() * 70; }
      else if (kind === 'frame') { W.addDecor(D.frame(r), W.wallX + 10); W.wallX += 80 + r() * 60; }
      else { W.addDecor(D.tv(r), W.wallX + 10); W.wallX += 190 + r() * 40; }
    }
  };

  W.cull = function (behind) {
    W.obs = W.obs.filter((o) => o.x1 > behind || o === W.firstMountain && o.x1 > behind - 600);
    W.decor = W.decor.filter((d) => d.x + (d.w || 100) > behind - 300);
    W.windows = W.windows.filter((w) => w.x1 > behind - 300);
    W.rugs = W.rugs.filter((g) => g.x1 > behind - 300);
  };

  W.topEff = function (ob, x) {
    const h = ob.top(x - ob.x0);
    if (h <= 0) return 0;
    if (!ob.dent) return h;
    const d = (x - ob.dentX) / (ob.bigSoft ? 20 : 16);
    return Math.max(0.5, h - ob.dent * Math.exp(-d * d));
  };
  W.surfaceAt = function (x) {
    let h = 0;
    const O = W.obs;
    for (let i = 0; i < O.length; i++) {
      const o = O[i];
      if (o.x0 > x) break;
      if (o.x1 < x) continue;
      const v = W.topEff(o, x);
      if (v > h) h = v;
    }
    return h;
  };
  W.obstacleAt = function (x) {
    let best = null, h = 0.5;
    for (const o of W.obs) {
      if (o.x0 > x) break;
      if (o.x1 < x) continue;
      const v = W.topEff(o, x);
      if (v > h) { h = v; best = o; }
    }
    return best;
  };
  W.poke = function (ob, x, amt) {
    if (!ob) return;
    ob.dentX = G.lerp(ob.dentX, x, ob.dent < 0.5 ? 1 : 0.4);
    ob.dentV += amt * 18 * ob.soft;
  };
  W.maxTop = function (xa, xb) {
    let h = 0;
    const s = Math.min(xa, xb), e = Math.max(xa, xb);
    for (let x = s; x <= e; x += 4) h = Math.max(h, W.surfaceAt(x));
    return h;
  };
  W.nextMountain = function (x, range) {
    for (const o of W.obs) {
      if (o.mountain && o.x1 > x + 5 && o.x0 < x + range) return o;
    }
    return null;
  };
  W.nextObstacle = function (x) {
    for (const o of W.obs) if (o.x0 > x) return o;
    return null;
  };
  // 着地できる平らな場所をさがす
  W.safeLanding = function (x, back) {
    for (let k = 0; k < 40; k++) {
      let ok = true;
      for (const o of W.obs) {
        if (o.x1 + 12 > x - back && o.x0 - 15 < x + 18) { ok = false; x = o.x1 + back + 22; break; }
      }
      if (ok) return x;
    }
    return x;
  };

  W.update = function (dt, animals) {
    for (const o of W.obs) {
      // 乗っている重さ
      let load = 0, lx = 0;
      for (const a of animals) {
        if (a.grounded && !a.linked && a.x > o.x0 && a.x < o.x1 && a.y > 1 && Math.abs(a.y - W.topEff(o, a.x)) < 3) { load += a.sp.size / 30; lx = a.x; }
      }
      const target = load * 1.6 * o.soft;
      if (load > 0) o.dentX = G.damp(o.dentX, lx, 6, dt);
      o.dentV += ((target - o.dent) * 140 - o.dentV * 9) * dt;
      o.dent += o.dentV * dt;
      if (o.dent < -3) o.dent = -3;
      if (o.dent > 18) o.dent = 18;
    }
    for (const d of W.decor) {
      if (d.type === 'plant') {
        d.swayV += (-d.sway * 30 - d.swayV * 2.2) * dt;
        d.sway += d.swayV * dt;
      }
    }
  };
})(window.G);
