// 自動の遊び手。案内つばめの先を見て、画面に映っている物だけを「指」でタップする（内部の命令は使わない）
export const installBot = () => { const g = window.__game, V = g.THREE.Vector3; window.__bot = {
  taps: 0, drags: 0, miss: 0, log: [],
  proj(p) { const v = new V(p.x, p.y, p.z).project(g.cam); return { x: (v.x * .5 + .5) * innerWidth, y: (-v.y * .5 + .5) * innerHeight, ok: v.z < 1 }; },
  seen(s, m = 50) { return s.ok && s.x > m && s.x < innerWidth - m && s.y > m && s.y < innerHeight - m; },
  one() { const G = g.G, o = G.goal(); if (!o) return 'none'; const p = o.p, s = this.proj(p); const near = Math.hypot(o.s[0] - G.pr.p.x, o.s[1] - G.pr.p.z);
    if (this.seen(s) && near < 16) { const r = g.tap(s.x, s.y); this.taps++; const want = { buy: 'bin', give: 'wish', jar: 'jar' }[o.k]; if (r && r.t !== want) { this.miss++; this.log.push(o.k + '->' + r.t); } return o.k; }
    // 映っていなければ、つばめの方へ見回してから地面をタップ
    const q = G.guide.home, a = Math.atan2(G.pr.p.x - q.x, G.pr.p.z - q.z), d = Math.atan2(Math.sin(a - g.C.sy), Math.cos(a - g.C.sy)); if (Math.abs(d) > .25) { g.C.drag(-d / .0052, 0); this.drags++; g.step(.5, 1 / 30); } const w = this.proj({ x: q.x, y: G.pr.p.y + .05, z: q.z }); if (this.seen(w, 20)) { g.tap(w.x, w.y); this.taps++; return 'walk'; } g.C.drag(120, 20); this.drags++; return 'turn'; },
  play(sec, stop) { const G = g.G; let t = 0; while (t < sec) { if (stop && stop(G)) return true; if (!G.busy && !G.pr.path && !G.fin) this.one(); g.step(.5, 1 / 30); t += .5; } return stop ? !!stop(G) : true; } }; };
