"use strict";
/* ============================================================ さかな
   体は断面をつないだロフト。模様は横から見た平面投影で描く。鼻先 x=+0.5、しっぽ側が -x、体長 1。
   aK.x: 0 体 / 1 目 / 3 頂点色のまま / 4 ひれ */
function buildFishGeo(sp) {
  const B = new GeoB(), F = new GeoB();
  const top = curveFn(sp.top), bot = curveFn(sp.bot), wid = curveFn(sp.wid), yc = curveFn(sp.yc || [[0, 0], [1, 0]]);
  const bl = sp.bl, tn = sp.tn || .22, ry = sp.ry || .5;
  const cap = t => { const a = 1 - Math.min(t / tn, 1); return Math.sqrt(Math.max(0, 1 - a * a)); };
  const T = x => clamp((.5 - x) / bl, 0, 1);
  const yTop = x => { const t = T(x); return yc(t) + top(t) * cap(t); }, yBot = x => { const t = T(x); return yc(t) - bot(t) * cap(t); }, zW = x => { const t = T(x); return wid(t) * cap(t); };
  const uvOf = (x, y) => [.5 - x, (y + ry) / (2 * ry)];
  { const N = sp.N || 28, M = 20, rows = [];
    for (let i = 0; i <= N; i++) {
      const t = Math.pow(i / N, 1.6), x = .5 - t * bl, k = Math.max(cap(t), .004), r = [];
      for (let j = 0; j < M; j++) {
        const f = j / M * TAU, cf = Math.cos(f), sf = Math.sin(f), e = sp.sq || .9;
        const y = yc(t) + (sf >= 0 ? top(t) : bot(t)) * k * Math.sign(sf) * Math.pow(Math.abs(sf), e), z = wid(t) * k * Math.sign(cf) * Math.pow(Math.abs(cf), e);
        const [u, v] = uvOf(x, y); r.push(B.v(x, y, z, u, v, WHITE));
      }
      rows.push(r);
    }
    B.grid(rows, true);
    /* 尾のつけ根をとじる */
    const c = B.v(.5 - bl - .004, yc(1), 0, ...uvOf(.5 - bl, yc(1)), WHITE), L = rows[N]; for (let j = 0; j < M; j++) B.i.push(L[j], L[(j + 1) % M], c);
  }
  /* 目：uv に中心からの距離。まぶたと瞳はシェーダで描く */
  { const [ex, ey, er] = sp.eye, iris = col(sp.iris || '#ffb347');
    for (const s of [1, -1]) {
      const o = V3(sp.eyeFwd ?? .28, .10, s).normalize(), ax = V3(1, 0, 0).addScaledVector(o, -o.x).normalize(), ay = V3().crossVectors(o, ax).multiplyScalar(s); if (ay.y < 0) ay.negate();
      const cz = s * (zW(ex) - er * (sp.eyeIn ?? .32)), R = 7, Q = 18, rows = [];
      for (let i = 0; i <= R; i++) { const th = i / R * PI * .62, r = []; for (let j = 0; j < Q; j++) { const f = j / Q * TAU, a = Math.sin(th) * Math.cos(f), b = Math.sin(th) * Math.sin(f), c = Math.cos(th); r.push(B.v(ex + (ax.x * a + ay.x * b + o.x * c) * er, ey + (ax.y * a + ay.y * b + o.y * c) * er, cz + (ax.z * a + ay.z * b + o.z * c) * er, i / R * 1.24 * Math.cos(f), i / R * 1.24 * Math.sin(f), iris, 1)); } rows.push(r); }
      for (let i = 0; i < R; i++) for (let j = 0; j < Q; j++) { const a = rows[i][j], b = rows[i][(j + 1) % Q], c = rows[i + 1][(j + 1) % Q], d = rows[i + 1][j]; if (s > 0) B.q(d, c, b, a); else B.q(a, b, c, d); }
    } }
  const sheet = (fn, nu, nv, c0, c1, flap, k2 = 0, cE = null) => { const a = col(c0), b = col(c1), e = cE && col(cE), rows = [], c = new THREE.Color();
    for (let i = 0; i <= nv; i++) { const v = i / nv, r = []; for (let j = 0; j <= nu; j++) { const u = j / nu, p = fn(u, v); c.copy(a).lerp(b, smooth(.05, .95, v)); if (e) c.lerp(e, smooth(.72, .86, v)); r.push(F.v(p[0], p[1], p[2], u, v, c, 4, flap * Math.pow(v, 1.4), k2)); } rows.push(r); }
    F.grid(rows); };
  const xe = .5 - bl;
  if (sp.tail) { const t = sp.tail; sheet((u, v) => { const a = lerp(t.spread, -t.spread, u), q = Math.abs(u * 2 - 1), L = t.len * (1 - (t.fork || 0) * (1 - Math.pow(q, t.fp || 1.4))) * (1 + (t.wob || 0) * Math.sin(u * 19)), ang = a * lerp(.55, 1, v), ry0 = top(1) * .92 * (1 - 2 * u);
    return [xe + .035 - Math.cos(ang) * L * v, yc(1) + ry0 * (1 - v * .4) + Math.sin(ang) * L * v, Math.sin(u * TAU * 1.5) * .012 * v]; }, 18, 9, t.c0, t.c1, t.flap ?? .06, 1, t.cE); }
  for (const f of sp.dorsal || []) sheet((u, v) => { const x = lerp(f.x0, f.x1, u), y = (f.under ? yBot(x) + .018 : yTop(x) - .018), h = curveFn(f.h)(u) * v, d = f.under ? -1 : 1; return [x - h * (f.sweep || .4) * (.6 + .4 * v), y + d * h, 0]; }, 16, 7, f.c0, f.c1, f.flap ?? .025, 2, f.cE);
  for (const f of sp.pec || []) for (const s of [1, -1]) sheet((u, v) => { const z0 = zW(f.x) * (f.zk ?? .88), a = lerp(f.a0, f.a1, u), L = f.len * (1 - .25 * Math.pow(Math.abs(u * 2 - 1.1), 2)); return [f.x - .012 * u + Math.cos(a) * -L * v, f.y + (.5 - u) * .05 + Math.sin(a) * L * v, s * (z0 + f.out * v * (1.2 - .2 * v))]; }, 8, 6, f.c0, f.c1, f.flap ?? .06, 3 * s, f.cE);
  return { body: B.build(), fin: F.build() };
}
/* ---- 模様描き。座標は体と同じ（鼻が右、上が背） ---- */
function paintFish(sp, fn) {
  const S = sp.tex || 512, ry = sp.ry || .5, [c, g] = mkCanvas(S, Math.round(2 * ry * S)), r = mulberry(sp.seed || 9);
  g.setTransform(-S, 0, 0, -S, .5 * S, ry * S);
  const P = {
    g, r,
    grad(stops, y0 = ry * .6, y1 = -ry * .6) { const gr = g.createLinearGradient(0, y0, 0, y1); for (const [o, cl] of stops) gr.addColorStop(o, cl); g.fillStyle = gr; g.fillRect(-1, -1, 2, 2); },
    blob(x, y, rx, ry2, cl, wob = .12) { g.fillStyle = cl; g.beginPath(); const ph = r() * 9; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, k = 1 + wob * (Math.sin(a * 2 + ph) * .5 + Math.sin(a * 3 + ph * 2) * .3 + Math.sin(a * 5 + ph) * .2); g.lineTo(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry2 * k); } g.fill(); },
    glow(x, y, s, cl, a = 1) { const gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, `rgba(${cl},${a})`); gr.addColorStop(1, `rgba(${cl},0)`); g.fillStyle = gr; g.fillRect(x - s, y - s, 2 * s, 2 * s); },
    line(pts, w, cl) { g.strokeStyle = cl; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } g.lineTo(...pts[pts.length - 1]); g.stroke(); },
    scales(x0, s, light, dark) { for (let i = 0; i < 60; i++) for (let j = -30; j < 30; j++) { const x = x0 - i * s * .8, y = (j + (i % 2) * .5) * s; if (x < -.5 || Math.abs(y) > ry) continue; g.strokeStyle = dark; g.lineWidth = s * .10; g.beginPath(); g.arc(x, y, s * .52, PI * .5, PI * 1.5); g.stroke(); g.strokeStyle = light; g.lineWidth = s * .13; g.beginPath(); g.arc(x + s * .02, y, s * .40, PI * .62, PI * 1.2); g.stroke(); } },
    face({ smile, w = .011, cheek = null, dark = 'rgba(70,24,40,.8)' }) { if (cheek) this.glow(cheek[0], cheek[1], cheek[2], '255,96,130', .7); if (smile) this.line(smile, w, dark); }
  };
  fn(P); return canvasTex(c, { aniso: 8 });
}
const SP = {
  clown: { bl: .75, tn: .32, sq: .92, eye: [.345, .055, .066], iris: '#ffd27a', eyeIn: .15, scale: [6, 6], lid: '#ff8a3c', size: .66,
    top: [[0, .11], [.22, .185], [.48, .205], [.78, .13], [1, .075]], bot: [[0, .11], [.22, .185], [.5, .215], [.8, .13], [1, .07]], wid: [[0, .11], [.25, .15], [.5, .145], [.8, .08], [1, .03]],
    tail: { len: .24, spread: .62, fork: -.12, c0: '#ff7a2a', c1: '#ffa24a', cE: '#2a1220', flap: .05 },
    dorsal: [{ x0: .24, x1: -.18, h: [[0, .05], [.28, .12], [.52, .075], [.78, .13], [1, .04]], sweep: .35, c0: '#ff7a2a', c1: '#ff9a40', cE: '#2a1220' }, { under: 1, x0: -.02, x1: -.18, h: [[0, .05], [.5, .12], [1, .04]], sweep: .5, c0: '#ff7a2a', c1: '#ff9a40', cE: '#2a1220' }],
    pec: [{ x: .17, y: -.05, a0: .25, a1: -.95, len: .19, out: .11, c0: '#ff7a2a', c1: '#ffa850', cE: '#2a1220', flap: .08 }],
    paint: P => { P.grad([[0, '#f0520f'], [.45, '#ff7a22'], [1, '#ffab52']]); const band = (x, w, b) => { P.line([[x + b * .2, .4], [x - b, .1], [x - b, -.1], [x + b * .2, -.4]], w + .030, '#2a1220'); P.line([[x + b * .2, .4], [x - b, .1], [x - b, -.1], [x + b * .2, -.4]], w, '#fffdf8'); }; band(.225, .062, .02); band(-.01, .085, -.04); band(-.205, .036, .0); P.glow(.43, -.05, .11, '255,205,140', .7); P.face({ cheek: [.33, -.05, .062], smile: [[.499, -.03], [.455, -.066], [.405, -.04]], w: .012 }); } },
  fugu: { bl: .80, tn: .42, sq: .97, eye: [.27, .115, .085], iris: '#8df0c8', eyeIn: .35, eyeFwd: .45, scale: [9, 9], sk: .15, puff: .34, lid: '#ffcb3a', size: .78,
    top: [[0, .20], [.3, .27], [.5, .265], [.8, .12], [1, .055]], bot: [[0, .22], [.3, .31], [.55, .30], [.82, .13], [1, .05]], wid: [[0, .22], [.3, .29], [.55, .27], [.82, .11], [1, .035]],
    tail: { len: .23, spread: .62, fork: -.1, c0: '#ffb62e', c1: '#fff0b8', flap: .03 },
    dorsal: [{ x0: -.10, x1: -.20, h: [[0, .07], [.4, .15], [1, .07]], sweep: 1.0, c0: '#ffb62e', c1: '#fff0b8' }, { under: 1, x0: -.10, x1: -.20, h: [[0, .06], [.4, .12], [1, .05]], sweep: 1.0, c0: '#ffcf66', c1: '#fff6d2' }],
    pec: [{ x: .14, y: -.03, a0: .5, a1: -.7, len: .17, out: .13, c0: '#ffb62e', c1: '#fff3c4', flap: .09 }],
    paint: P => { P.grad([[0, '#f6a413'], [.40, '#ffcb3a'], [.60, '#fff1c2'], [1, '#ffffff']], .30, -.30); for (let i = 0; i < 26; i++) { const x = .36 - P.r() * .72, y = .04 + P.r() * .24, s = .014 + P.r() * .026; if (Math.hypot(x - .27, y - .115) < .12) continue; P.blob(x, y, s * 1.2, s, 'rgba(150,74,18,.80)'); } P.glow(.42, -.03, .12, '255,246,214', .9); P.face({ cheek: [.33, -.03, .075], smile: [[.499, -.045], [.45, -.085], [.40, -.055]], w: .012 }); } },
  chromis: { bl: .70, tn: .30, eye: [.35, .035, .066], iris: '#eafcff', eyeIn: .12, scale: [6, 6], lid: '#5fdcc0', size: .47,
    top: [[0, .10], [.25, .175], [.5, .185], [.8, .095], [1, .05]], bot: [[0, .10], [.25, .175], [.5, .19], [.8, .095], [1, .05]], wid: [[0, .09], [.25, .115], [.5, .11], [.8, .05], [1, .022]],
    tail: { len: .32, spread: .62, fork: .58, fp: 1, c0: '#3fcfae', c1: '#c8ffe6', flap: .04 },
    dorsal: [{ x0: .18, x1: -.14, h: [[0, .05], [.4, .11], [.8, .13], [1, .03]], sweep: .5, c0: '#2fbf9f', c1: '#a8f8d8' }, { under: 1, x0: .0, x1: -.15, h: [[0, .05], [.5, .12], [1, .03]], sweep: .6, c0: '#2fbf9f', c1: '#a8f8d8' }],
    pec: [{ x: .19, y: -.04, a0: -.1, a1: -.9, len: .14, out: .07, c0: '#7deccf', c1: '#ecfff8' }],
    paint: P => { P.grad([[0, '#14937f'], [.4, '#3fd3ae'], [.68, '#b9f7dc'], [1, '#ffffff']], .2, -.2); P.scales(.20, .055, 'rgba(230,255,248,.5)', 'rgba(0,80,80,.20)'); P.face({ cheek: [.34, -.045, .055], smile: [[.499, -.022], [.462, -.05], [.42, -.032]], w: .012 }); } },
  tang: { bl: .76, tn: .40, eye: [.335, .075, .054], iris: '#ffe07a', eyeIn: .1, scale: [9, 9], sk: .3, lid: '#3b7bff', size: .92, ry: .5,
    top: [[0, .13], [.25, .235], [.5, .25], [.82, .10], [1, .05]], bot: [[0, .13], [.25, .235], [.5, .25], [.82, .10], [1, .05]], wid: [[0, .08], [.3, .11], [.55, .10], [.85, .045], [1, .022]],
    tail: { len: .24, spread: .66, fork: .22, fp: 1.2, c0: '#ffd22e', c1: '#fff08a', flap: .04 },
    dorsal: [{ x0: .22, x1: -.20, h: [[0, .03], [.3, .085], [.85, .10], [1, .03]], sweep: .5, c0: '#2a55e8', c1: '#7fb0ff', cE: '#101a50' }, { under: 1, x0: .12, x1: -.20, h: [[0, .03], [.3, .085], [.85, .10], [1, .03]], sweep: .5, c0: '#2a55e8', c1: '#7fb0ff', cE: '#101a50' }],
    pec: [{ x: .17, y: -.03, a0: -.1, a1: -.9, len: .17, out: .07, c0: '#5f95ff', c1: '#ffe66a' }],
    paint: P => { P.grad([[0, '#2a60ee'], [.5, '#3b82ff'], [1, '#5fa4ff']], .28, -.28); const g = P.g; g.fillStyle = '#121a56'; g.beginPath(); g.moveTo(.31, .16); g.bezierCurveTo(.12, .30, -.14, .25, -.27, .06); g.lineTo(-.27, -.05); g.bezierCurveTo(-.14, -.13, -.02, -.10, .02, -.02); g.bezierCurveTo(.08, .10, .22, .10, .31, .16); g.fill(); P.blob(.03, .095, .088, .046, '#3b82ff'); g.fillStyle = '#ffd22e'; g.beginPath(); g.moveTo(-.18, 0); g.lineTo(-.30, .12); g.lineTo(-.30, -.12); g.fill(); P.glow(.42, -.02, .12, '160,205,255', .7); P.face({ cheek: [.36, -.015, .05], smile: [[.499, -.025], [.462, -.055], [.42, -.035]], w: .011 }); } },
  butter: { bl: .76, tn: .46, eye: [.335, .055, .052], iris: '#fff', eyeIn: .12, scale: [8, 8], sk: .4, lid: '#33203a', size: .82,
    top: [[0, .10], [.22, .23], [.5, .33], [.85, .17], [1, .06]], bot: [[0, .08], [.22, .20], [.5, .31], [.85, .17], [1, .06]], wid: [[0, .05], [.3, .095], [.55, .09], [.85, .045], [1, .022]],
    tail: { len: .20, spread: .60, fork: .06, c0: '#ffd83c', c1: '#fffbe0', flap: .03 },
    dorsal: [{ x0: .18, x1: -.22, h: [[0, .04], [.4, .10], [.85, .15], [1, .05]], sweep: .55, c0: '#ffd42a', c1: '#fff2a0', cE: '#ff9a3c' }, { under: 1, x0: .02, x1: -.22, h: [[0, .04], [.5, .11], [.85, .14], [1, .05]], sweep: .6, c0: '#ffd42a', c1: '#fff2a0', cE: '#ff9a3c' }],
    pec: [{ x: .16, y: -.05, a0: -.1, a1: -.9, len: .15, out: .07, c0: '#fff0a0', c1: '#ffffff' }],
    paint: P => { P.grad([[0, '#ffcf1e'], [.35, '#ffe05a'], [.62, '#fffbe6'], [1, '#ffffff']], .32, -.32); for (let k = 0; k < 6; k++) P.line([[.17 - k * .052, .28 - k * .012], [.09 - k * .052, .02], [.12 - k * .055, -.24 + k * .01]], .011, 'rgba(255,150,60,.75)'); P.line([[.30, .34], [.345, .06], [.325, -.24]], .062, '#33203a'); P.blob(-.13, .15, .058, .058, '#33203a', 0); P.g.strokeStyle = '#ffffff'; P.g.lineWidth = .014; P.g.beginPath(); P.g.arc(-.13, .15, .066, 0, TAU); P.g.stroke(); P.glow(.45, -.02, .07, '255,250,230', .9); P.face({ cheek: [.40, -.045, .045], smile: [[.499, -.018], [.468, -.042], [.435, -.028]], w: .010 }); } },
  mola: { bl: .74, tn: .44, sq: .9, eye: [.325, .05, .040], iris: '#cfe6ff', eyeIn: .1, scale: [9, 9], sk: .1, lid: '#a9bfe0', size: 1.45, N: 44, ry: .5, slow: 1,
    top: [[0, .15], [.25, .27], [.55, .33], [.78, .315], [.89, .262], [.96, .17], [1, .05]], bot: [[0, .15], [.25, .27], [.55, .33], [.78, .315], [.89, .262], [.96, .17], [1, .05]], wid: [[0, .10], [.3, .135], [.6, .115], [.9, .05], [1, .012]],
    tail: null,
    dorsal: [{ x0: -.02, x1: -.17, h: [[0, .14], [.35, .42], [.7, .40], [1, .10]], sweep: .42, c0: '#7f9cc8', c1: '#c8dcf6', flap: .09 }, { under: 1, x0: -.02, x1: -.17, h: [[0, .14], [.35, .42], [.7, .40], [1, .10]], sweep: .42, c0: '#7f9cc8', c1: '#c8dcf6', flap: .09 }],
    pec: [{ x: .13, y: -.0, a0: .45, a1: -.45, len: .12, out: .07, c0: '#9db6dc', c1: '#dceaff', flap: .06 }],
    paint: P => { P.grad([[0, '#7088ba'], [.45, '#a8bfe4'], [.75, '#e8f1ff'], [1, '#ffffff']], .34, -.34); for (let i = 0; i < 46; i++) { const x = .26 - P.r() * .5, y = -.05 + P.r() * .34, s = .008 + P.r() * .018; P.blob(x, y, s * 1.3, s, 'rgba(240,250,255,.75)'); } P.line([[-.075, .33], [-.125, .16], [-.140, 0], [-.125, -.16], [-.075, -.33]], .010, 'rgba(110,132,180,.45)'); for (let i = -4; i <= 4; i++) P.line([[-.155, i * .052], [-.215, i * .058]], .007, 'rgba(120,142,190,.35)'); P.glow(.43, -.03, .12, '235,244,255', .8); P.face({ cheek: [.37, -.035, .055], smile: [[.499, -.02], [.47, -.045], [.435, -.03]], w: .010 }); } },
};
/* ---- 泳ぎと光 ----
   iSw: 尾びれの位相・振り幅・曲がり・ふくらみ / iGl: 光の色・光の強さ / iSt: 水槽番号・色の染まり・目ざめかけ・まぶた */
const FISH_VS = /* glsl */`
attribute vec3 aK, color; attribute vec4 iSw, iGl, iSt; varying vec3 vP, vN, vC, vK, vTx; varying vec2 vUv; varying vec4 vGl, vSt; varying float vS;
#ifdef SWIM
float fishDz(float s, out float dds){ float e = .16 + s*s*.95, ph = s*5.4 - iSw.x, b = s - .35; dds = iSw.y*(1.9*s*sin(ph) + e*5.4*cos(ph)) + iSw.z*2.*abs(b); return iSw.y*e*sin(ph) + iSw.z*b*abs(b); }
#endif
void main(){ vK = aK; vC = color; vUv = uv; vGl = iGl; vSt = iSt; vec3 p = position, n = normal; vS = .5 - p.x; vec3 tx = vec3(1.,0.,0.);
#ifdef SWIM
  if (iSw.w > 0. && aK.x < 1.5) { float k = 1. + iSw.w*smoothstep(.95,.35,vS)*smoothstep(-.1,.3,vS); p.yz *= k; }
  float dF, dz = fishDz(vS, dF); { float m = -dF, q = sqrt(1.+m*m); n = normalize(vec3(n.x - m*n.z, n.y*q, n.x*m + n.z)); }
  p.z += dz; float w = aK.y, k = aK.z, t = iSw.x;
  if (abs(k) > 2.5) { float f = sin(t*.55 + (k>0.?0.:.5)); p.z += sign(k)*w*(f*1.1); p.y += w*(-f*.9+.2); }
  else { p.z += w*sin(t*.9 - vS*7. + uv.x*2.5); p.y += w*.35*sin(t*.6 + uv.x*4.); }
#endif
  EXTRA
  mat3 im = mat3(instanceMatrix); vTx = im*tx; vN = im*n; vec4 wp = instanceMatrix*vec4(p,1.); vP = wp.xyz; gl_Position = projectionMatrix*viewMatrix*wp; }`;
const FISH_FV = 'varying vec3 vP, vN, vC, vK, vTx; varying vec2 vUv; varying vec4 vGl, vSt; varying float vS; uniform sampler2D map, uScl; uniform vec3 uLid; uniform vec2 uRep; uniform float uSk;\n';
/* ねむっている間は月明かりの青いかげ。光ると、体の内側から灯る */
const GL_GLOW = /* glsl */`
vec3 creature(vec3 alb, vec3 n, vec3 v, int i, float skinGlow){
  float g = vGl.w, pr = vSt.z*(.55+.45*sin(uTime*3.2 + vSt.w*9. + vP.x*3.)), lum = dot(alb, vec3(.30,.55,.15)); vec3 gc = vGl.rgb;
  vec3 dye = mix(gc*gc*.30, mix(gc, vec3(1.), .62), smoothstep(.04,.62,lum)); alb = mix(alb, dye, vSt.y*.84);
  vec3 dull = mix(vec3(lum), alb, .55)*vec3(.62,.78,1.15);
  float fc = sat(dot(n,v)), rim = pow(1.-fc, 2.6), on = sat(g);
  vec3 L = tankLight(i, vP, n); vec3 h = normalize(vec3(.15,1.,.1) + v); float sp = pow(sat(dot(n,h)), 38.)*.55;
  vec3 c = mix(dull, alb, on)*L*(1. - .45*on) + sp*tHi[i]*(.4+.6*on);
  c += dull*vec3(.05,.085,.17)*(1.-on)*(.6+.8*n.y*n.y) + vec3(.10,.17,.36)*rim*(1.-on)*.75;
  float m = max(g, pr*.42);
  c += alb*mix(vec3(1.), gc, .35)*m*skinGlow*(.42 + .62*fc) + gc*rim*m*.85 + gc*max(0., g-1.)*(.5+lum);
  return c; }
vec3 eyeball(vec3 n, vec3 v, int i){ float d = length(vUv), op = vSt.w; vec3 e = mix(vec3(.012,.014,.045), vC, smoothstep(.56,.63,d)); e = mix(e, vec3(.03,.03,.07), smoothstep(.74,.78,d)*(1.-smoothstep(.80,.84,d))); e = mix(e, vec3(.95), smoothstep(.80,.85,d));
  float ly = mix(-.30, 1.45, op) + vUv.x*vUv.x*.45*(1.-op), lid = max(smoothstep(ly-.04, ly+.04, vUv.y), 1.-smoothstep(.04,.30,op)), ln = smoothstep(.15,.08,abs(vUv.y-ly))*smoothstep(1.02,.92,d)*(1.-smoothstep(.75,.95,op));
  vec3 hl = vec3(1.4)*(smoothstep(.20,.13,length(vUv-vec2(.20,.27))) + .5*smoothstep(.10,.05,length(vUv-vec2(-.20,-.18))));
  vec3 c = e*(tankLight(i,vP,n)*.8 + .35*sat(vGl.w)) + hl*(.35+.65*sat(vGl.w)); vec3 sk = creature(uLid, n, v, i, 1.); return mix(c, mix(sk, sk*.12, ln), max(lid, ln)); }
vec3 bump(vec3 n, vec3 t, vec2 uv, float k){ vec3 q = texture2D(uScl, uv).xyz*2.-1.; vec3 b = normalize(cross(n,t)); t = cross(b,n); return normalize(n - t*q.x*k + b*q.y*k); }
`;
const FISH_FS = GL_GLOW + /* glsl */`
void main(){ int i = int(vSt.x + .5); vec3 n = normalize(vN), v = normalize(cameraPosition - vP), alb; float sg = 1.;
  if (vK.x < .5) { alb = texture2D(map, vUv).rgb; n = bump(n, normalize(vTx), vUv*uRep, uSk*smoothstep(.16,.32,vS)); }
  else if (vK.x < 1.5) { gl_FragColor = vec4(tankFog(i, eyeball(n, v, i), vP), 1.); return; }
  else alb = vC;
  gl_FragColor = vec4(tankFog(i, creature(alb, n, v, i, sg), vP), 1.); }`;
const FIN_FS = GL_GLOW + /* glsl */`
void main(){ int i = int(vSt.x + .5); vec4 t = texture2D(map, vUv); vec3 v = normalize(cameraPosition - vP), n = normalize(vN); if (dot(n,v) < 0.) n = -n; vec3 c = creature(vC*t.r, n, v, i, 1.05); c += vGl.rgb*vGl.w*.16*(1.-t.r*.5); float a = t.a*mix(.62, .84, sat(vGl.w)); gl_FragColor = vec4(tankFog(i,c,vP)*a, a); }`;
const MAXI = 24, KINDS = {};
/* 1種類ぶんの描画。parts: [形, シェーダ, 透ける?] */
function mkKind(id, parts, u = {}) {
  const k = KINDS[id] = { id, n: 0, list: [], ms: [] }; for (const a of ['sw', 'gl', 'st']) { k[a] = new THREE.InstancedBufferAttribute(new Float32Array(MAXI * 4), 4); k[a].setUsage(THREE.DynamicDrawUsage); }
  let im = null; for (const p of parts) {
    const g = p.geo; g.setAttribute('iSw', k.sw); g.setAttribute('iGl', k.gl); g.setAttribute('iSt', k.st);
    const m = mkMat(FISH_VS.replace('EXTRA', p.vs || ''), FISH_FV + (p.fs || FISH_FS), Object.assign({ u: Object.assign({ map: { value: p.map || TEX.fin }, uScl: { value: TEX.scaleN }, uLid: { value: col('#ffffff') }, uRep: { value: new THREE.Vector2(6, 6) }, uSk: { value: .5 } }, u), defines: p.swim === false ? {} : { SWIM: 1 }, side: p.fin ? THREE.DoubleSide : THREE.FrontSide }, p.fin ? PREMUL : {}, p.o || {}));
    const q = new THREE.InstancedMesh(g, m, MAXI); q.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (im) q.instanceMatrix = im; else im = q.instanceMatrix; q.frustumCulled = false; q.renderOrder = p.ro ?? (p.fin ? 12 : 2); q.count = 0; scene.add(q); k.ms.push(q);
  } k.im = im; return k;
}
function buildFishKinds() {
  for (const id in SP) { const sp = SP[id], g = buildFishGeo(sp); mkKind(id, [{ geo: g.body, map: paintFish(sp, sp.paint) }, { geo: g.fin, map: TEX.fin, fs: FIN_FS, fin: 1 }], { uLid: { value: col(sp.lid) }, uRep: { value: new THREE.Vector2(...sp.scale) }, uSk: { value: (sp.sk ?? .5) * .55 } }); }
  buildCreatures();
}
