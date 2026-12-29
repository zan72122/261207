"use strict";
/* ============================================================ 建物：うろこタイルの壁・真鍮の窓わく・みがいた床・ガラスの天井 */
const W = {};
const NODES = [[-7.105, 2.98], [-4.944, -1.078], [-2.2, -3], [2.2, -3], [4.944, -1.078], [7.105, 2.98]];   // 壁の折れ目（左の手前 → 右の手前）
/* 折れ線にそって断面をのばす。prof: [外への出, 高さ, (色), (金属)] */
function sweepWall(B, nodes, prof, cf) {
  const nm = nodes.map((p, i) => { const d = (a, b) => { const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z); return [-z / l, x / l]; }; const a = i ? d(nodes[i - 1], p) : null, b = i < nodes.length - 1 ? d(p, nodes[i + 1]) : null; if (!a) return b; if (!b) return a; const mx = a[0] + b[0], mz = a[1] + b[1], l = Math.hypot(mx, mz), k = 1 / (mx / l * a[0] + mz / l * a[1]); return [mx / l * k, mz / l * k]; });
  for (let i = 0; i < nodes.length - 1; i++) for (let j = 0; j < prof.length - 1; j++) { const r = []; for (const q of [i, i + 1]) for (const s of [j, j + 1]) { const [o, y] = prof[s], c = cf(j); r.push(B.v(nodes[q][0] + nm[q][0] * o, y, nodes[q][1] + nm[q][1] * o, 0, 0, c[0], c[1], c[2])); } B.i.push(r[0], r[2], r[1], r[1], r[2], r[3]); }
}
/* 窓の形（上が丸いアーチ）。角度つきの点列を返す: [x, y, 外向き nx, ny] */
function archPath(t, grow = 0, n = 34) {
  const hw = t.hw + grow, y0 = t.y0 - grow, ys = t.ys, ry = t.rise + grow, r = [], rc = .16 + Math.max(0, grow);
  for (let i = 0; i <= n; i++) { const a = i / n * PI; r.push([Math.cos(a) * hw, ys + Math.sin(a) * ry]); }
  for (let i = 0; i <= 6; i++) { const a = PI + i / 6 * PI / 2; r.push([-hw + rc + Math.cos(a) * rc, y0 + rc + Math.sin(a) * rc]); }
  for (let i = 0; i <= 6; i++) { const a = PI * 1.5 + i / 6 * PI / 2; r.push([hw - rc + Math.cos(a) * rc, y0 + rc + Math.sin(a) * rc]); }
  return r;
}
const inArch = (t, x, y, m = 0) => { const hw = t.hw - m; if (Math.abs(x) > hw || y < t.y0 + m) return false; if (y <= t.ys) return true; const q = x / hw, e = (y - t.ys) / Math.max(.01, t.rise - m); return q * q + e * e < 1; };
const BRASS = col('#e3a56a'), BRONZE = col('#96644a'), STONE = col('#8fa3c8'), DARK = col('#2b3a63'), PEARL = col('#e8ecff');
function buildHall() {
  /* 1. 海：天井のガラスの向こう */
  W.sea = addMesh(new THREE.SphereGeometry(70, 48, 32), mkMat('varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }', /* glsl */`varying vec3 vP;
    void main(){ vec3 d = normalize(vP - vec3(0.,2.,8.)); float y = d.y; vec3 deep = vec3(.006,.016,.052), mid = vec3(.012,.044,.130), top = vec3(.030,.110,.250); vec3 c = mix(deep, mid, smoothstep(-.05,.45,y)); c = mix(c, top, smoothstep(.35,1.,y)); c *= 1. - .34*uSea;
      vec3 md = normalize(vec3(-.36,.735,-.66)); vec2 q = d.xz/max(.15,d.y)*1.6; float w1 = texture2D(uNoise, q*.16 + uTime*.012).r, w2 = texture2D(uNoise, q*.33 - uTime*.017).g; vec3 dw = normalize(d + vec3(w1-.5, 0., w2-.5)*.075); float m = dot(dw, md);
      float ca = min(texture2D(uCaus, q*.20 + uTime*.008).r, texture2D(uCaus, q*.27 - uTime*.007 + .3).r); c += vec3(.16,.42,.70)*ca*smoothstep(.28,.95,y)*(.30 + .35*uSea);
      c += vec3(.80,.92,1.)*smoothstep(.9972,.9981,m)*(.65 + .45*uSea) + vec3(.20,.46,.80)*pow(sat(m),70.)*(.30 + .28*uSea) + vec3(.05,.14,.34)*pow(sat(m),7.)*(.35 + .15*uSea);
      /* 月からの光のすじ */
      vec3 sx = normalize(cross(md, vec3(0.,0.,1.))), sy = cross(sx, md); float an = atan(dot(d,sx), dot(d,sy)); float ry = texture2D(uNoise, vec2(an*.47746, uTime*.010)).r*texture2D(uNoise, vec2(an*1.27324 + .4, -uTime*.013)).g; c += vec3(.16,.40,.66)*smoothstep(.16,.48,ry)*smoothstep(-.1,.75,dot(d,md))*(.10 + .20*uSea);
      gl_FragColor = vec4(c,1.); }`, { side: THREE.BackSide, depthWrite: false }), -10);
  /* 2. 壁：窓の形に切りぬく */
  { const B = new GeoB();
    PANELS.forEach((p, pi) => { const t = TANKS.find(q => q.panel === p), hw = p.w / 2, xs = []; const a = t.off - t.hw, b = t.off + t.hw; const span = (u, v, n) => { for (let i = 0; i <= n; i++) xs.push(lerp(u, v, i / n)); };
      span(-hw, a, 6); const m0 = xs.length - 1; for (let i = 1; i <= 46; i++) xs.push(t.off - Math.cos(i / 46 * PI) * t.hw); const m1 = xs.length - 1; for (let i = 1; i <= 6; i++) xs.push(lerp(b, hw, i / 6));
      const quad = (x0, x1, y00, y01, y10, y11) => { const f = (x, y) => B.v(p.cx + p.xx * x, y, p.cz + p.xz * x, x + pi * 7.3, y, WHITE, p.nx, 0, p.nz); const r = [f(x0, y00), f(x1, y10), f(x1, y11), f(x0, y01)]; B.i.push(r[0], r[1], r[2], r[0], r[2], r[3]); };
      const arc = x => t.ys + t.rise * Math.sqrt(Math.max(0, 1 - ((x - t.off) / t.hw) ** 2));
      for (let i = 0; i < xs.length - 1; i++) { if (i >= m0 && i < m1) { quad(xs[i], xs[i + 1], 0, t.y0, 0, t.y0); quad(xs[i], xs[i + 1], arc(xs[i]), WALLH, arc(xs[i + 1]), WALLH); } else { quad(xs[i], xs[i + 1], 0, t.y0, 0, t.y0); quad(xs[i], xs[i + 1], t.y0, t.ys, t.y0, t.ys); quad(xs[i], xs[i + 1], t.ys, WALLH, t.ys, WALLH); } } });
    W.wall = addMesh(B.build(false), mkMat(VS_WORLD.replace('mat3(modelMatrix)*normal', 'aK'), FS_VARY + /* glsl */`
      /* 青海波のうろこタイル */
      void scale(vec2 p, out vec2 id, out vec2 q){ id = vec2(0.); q = vec2(0.,-.5); float j0 = floor(p.y/.25); for (int k = 0; k < 6; k++) { float j = j0 + 2. - float(k); float ox = mod(j,2.)*.5, cx = floor(p.x - ox + .5) + ox; vec2 d = p - vec2(cx, j*.25); if (dot(d,d) < .25) { id = vec2(cx*2., j); q = d; return; } } }
      void main(){ vec3 n = vN, v = normalize(cameraPosition - vP); vec2 id, q; scale(vUv/.46, id, q); float r = length(q), h = hash1(id), h2 = hash1(id + 7.1); vec3 tx = vec3(n.z,0.,-n.x); vec2 b = q/max(r,.001)*smoothstep(.30,.50,r)*.42 + (hash2(id)-.5)*.13; vec3 nn = normalize(n + tx*b.x + vec3(0.,1.,0.)*b.y);
        vec3 alb = mix(vec3(.145,.225,.42), vec3(.23,.34,.55), h); alb = mix(alb, vec3(.12,.30,.40), step(.72,h2)); alb = mix(alb, vec3(.62,.66,.80), step(.93,h)); float gro = smoothstep(.455,.492,r); alb *= mix(1., .28, gro)*(.82 + .30*texture2D(uNoise, vUv*.9).r); alb *= 1. - .30*smoothstep(.0,-.5,-q.y-.1);
        float ao = smoothstep(-.3,1.3,vP.y)*.6 + .4; ao *= 1. - .45*smoothstep(${(WALLH - .9).toFixed(2)}, ${WALLH.toFixed(2)}, vP.y);
        vec3 c = alb*(roomDiffuse(vP + n*.06, nn)*1.25 + ambientLight(nn, vP) + lanternLight(vP, nn))*ao; float fr = .05 + .55*pow(1.-sat(dot(nn,v)), 4.); c += (roomSpec(vP, nn, v, .16)*.55 + ambientLight(reflect(-v,nn), vP)*1.4)*fr*(1.-gro)*1.6;
        /* 山場のあと、タイルに星のように光の粒がのこる */
        float tw = step(.86,h2)*smoothstep(.12,.0,length(q - vec2(h-.5,-.32+h2*.1)*.3))*(.5 + .5*sin(uTime*(1.+h*2.) + h*40.)); c += mix(vec3(1.,.86,.55), vec3(.6,.85,1.), h)*tw*uStars*1.6;
        gl_FragColor = vec4(c,1.); }`), 0); }
  /* 3. 真鍮・石の造作。aK: 金属らしさ, ざらつき */
  { const B = new GeoB(), br = () => [BRASS, 1, .30], bz = () => [BRONZE, 1, .45], st = () => [STONE, 0, .5];
    sweepWall(B, NODES, [[0, 0], [.10, 0], [.10, .22], [.06, .27], [.035, .27]], () => [DARK, 0, .4]);
    sweepWall(B, NODES, [[0, .57], [.09, .585], [.115, .62], [.09, .655], [0, .67]], br);
    sweepWall(B, NODES, [[0, 6.02], [.05, 6.03], [.07, 6.08], [.05, 6.13], [.03, 6.14], [.06, 6.20], [.20, 6.34], [.24, 6.42], [.24, 6.55], [.30, 6.58], [.30, 6.66], [.0, 6.70]], j => j < 4 ? br() : j > 7 ? br() : st());
    /* 窓わく：丸みのある3段の縁 */
    for (const t of TANKS) if (!t.kind) { const prof = [[-.02, -.30], [-.015, .02], [.0, .055], [.035, .075], [.075, .06], [.09, .03], [.115, .075], [.15, .095], [.185, .075], [.20, .02], [.22, .0]], rows = [], o = V3(), e = V3(), f = V3();
      for (const [g, d] of prof) { const pa = archPath(t, g), r = []; pa.forEach((q, i) => { toWorld(t, q[0], q[1], d, o); r.push(B.v(o.x, o.y, o.z, 0, 0, BRASS, 1, .28)); }); rows.push(r); }
      for (let i = 0; i < rows.length - 1; i++) { const a = rows[i], b = rows[i + 1], n = a.length; for (let j = 0; j < n; j++) { const k = (j + 1) % n; B.i.push(a[j], b[j], a[k], a[k], b[j], b[k]); } }
      /* びょう */
      const pa = archPath(t, .055); for (let i = 0; i < pa.length; i += 4) { toWorld(t, pa[i][0], pa[i][1], .065, o); const rr = []; for (let k = 0; k <= 4; k++) { const th = k / 4 * PI / 2, w = []; for (let j = 0; j < 8; j++) { const a = j / 8 * TAU, x = Math.cos(a) * Math.cos(th) * .026, y = Math.sin(a) * Math.cos(th) * .026, z = Math.sin(th) * .020; w.push(B.v(o.x + t.xx * x + t.nx * z, o.y + y, o.z + t.xz * x + t.nz * z, 0, 0, BRASS, 1, .22)); } rr.push(w); } B.grid(rr, true); } }
    /* 折れ目の柱 */
    const pillar = (x, z, r, y0, y1) => { const prof = [[1.55, y0], [1.55, y0 + .16], [1.25, y0 + .22], [1.3, y0 + .30], [1, y0 + .36], [.94, (y0 + y1) / 2], [1, y1 - .42], [1.22, y1 - .36], [1.22, y1 - .30], [1.05, y1 - .26], [1.6, y1]], rows = prof.map(([k, y], i) => { const w = []; for (let j = 0; j < 40; j++) { const a = j / 40 * TAU, fl = i > 3 && i < 7 ? 1 - .06 * Math.pow(Math.abs(Math.cos(a * 8)), 6) : 1; w.push(B.v(x + Math.cos(a) * r * k * fl, y, z + Math.sin(a) * r * k * fl, 0, 0, i > 3 && i < 7 ? DARK : BRASS, i > 3 && i < 7 ? 0 : 1, .3)); } return w; }); for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < 40; j++) { const k = (j + 1) % 40; B.i.push(rows[i][j], rows[i + 1][j], rows[i][k], rows[i][k], rows[i + 1][j], rows[i + 1][k]); } };
    for (const s of [-1, 1]) pillar(s * 4.944, -1.02, .15, 0, 6.1);
    /* 円柱水槽の台とふた */
    for (const t of TANKS) if (t.kind) { const ring = (prof, cf) => { const rows = prof.map(([r, y], i) => { const w = []; for (let j = 0; j < 56; j++) { const a = j / 56 * TAU; const [c, m, ro] = cf(i); w.push(B.v(t.x + Math.cos(a) * r, y, t.z + Math.sin(a) * r, 0, 0, c, m, ro)); } return w; }); for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < 56; j++) { const k = (j + 1) % 56; B.i.push(rows[i][j], rows[i + 1][j], rows[i][k], rows[i][k], rows[i + 1][j], rows[i + 1][k]); } };
      ring([[.80, 0], [.80, .10], [.74, .14], [.70, .20], [.66, .26], [.655, .70], [.69, .76], [.74, .80], [.74, .90], [.69, .95], [.60, .96], [.56, .90]], i => i > 3 && i < 6 ? [DARK, 0, .35] : [BRASS, 1, .28]);
      ring([[.56, 5.60], [.60, 5.52], [.70, 5.54], [.74, 5.60], [.74, 5.70], [.68, 5.78], [.52, 5.92], [.30, 6.02], [.12, 6.06], [.0, 6.06]], i => i > 4 ? [DARK, .2, .35] : [BRASS, 1, .28]); }
    /* 天井の骨：壁の上から頂点の輪へ */
    const base = []; { const P = [[-7.105, 2.98], [-4.944, -1.078], [-2.2, -3], [0, -3], [2.2, -3], [4.944, -1.078], [7.105, 2.98], [7.6, 6.2], [6.9, 10], [4.6, 13], [1.6, 14.6], [-1.6, 14.6], [-4.6, 13], [-6.9, 10], [-7.6, 6.2]]; P.forEach((a, i) => { base.push(a); const b = P[(i + 1) % P.length]; if (i < 7 && i !== 2 && i !== 3) base.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); }); }
    const AP = V3(0, 11.2, 5), rp = (b, u) => { const dx = b[0] - AP.x, dz = b[1] - AP.z, l = Math.hypot(dx, dz), R = l - 1.7, a = u * PI / 2; const k = 1.7 + R * Math.cos(a); return V3(AP.x + dx / l * k, 6.6 + (AP.y - 6.6) * Math.sin(a), AP.z + dz / l * k); };
    base.forEach(b => { const pts = []; for (let i = 0; i <= 10; i++) pts.push(rp(b, i / 10)); tubeTo(B, pts, () => .060, () => BRONZE, { n: 30, q: 8, k: 1, k1: () => .4, cap: false }); });
    for (const u of [.02, .34, .66, 1]) { const pts = base.map(b => rp(b, u)); pts.push(pts[0].clone()); tubeTo(B, pts, () => u === 1 ? .10 : .042, () => BRONZE, { n: 120, q: 8, k: 1, k1: () => .4, cap: false }); }
    W.solid = addMesh(B.build(), W.solidMat = mkMat(VS_WORLD, FS_VARY + /* glsl */`
      void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vP); if (dot(n,v) < 0.) n = -n; float me = vK.x, ro = vK.y; vec3 alb = vC*(.86 + .28*texture2D(uNoise, vP.xy*.8 + vP.z).g); vec3 dif = roomDiffuse(vP + n*.05, n) + lanternLight(vP, n) + ambientLight(n, vP); vec3 sp = roomSpec(vP, n, v, ro + .12); sp = mix(sp, vec3(dot(sp, vec3(.4,.4,.2)))*vec3(1.08,1.,.88), .42); sp *= .85/(1. + .42*max(sp.r,max(sp.g,sp.b))); vec3 r = reflect(-v, n); vec3 env = ambientLight(r, vP)*2.2 + vec3(.05,.09,.18)*smoothstep(.3,1.,r.y)*uMoon;
        vec3 ld = uLan.xyz - vP; float ls = pow(sat(dot(r, normalize(ld))), 24.)*uLan.w/(dot(ld,ld)+.6); env += vec3(1.,.6,.28)*ls; float fr = pow(1.-sat(dot(n,v)), 5.);
        vec3 c = alb*dif*mix(1., .44, me) + (sp + env)*mix(vec3(.06 + .4*fr), alb*1.25, me); gl_FragColor = vec4(c,1.); }`, { side: THREE.DoubleSide }), 0); }
  /* 4. 貝のランプ：水槽ぜんぶが光ると灯る */
  { const B = new GeoB(), o = V3(); W.lampP = [];
    TANKS.forEach((t, i) => { const y = t.kind ? 6.03 : t.y1 + .14, d = t.kind ? .0 : .16, S = t.kind ? .30 : .34; W.lampP.push(toWorld(t, 0, y + S * .55, d + .1, V3())); const rows = [], R = 14, Q = 64;
      for (let a = 0; a <= R; a++) { const u = a / R, w = []; for (let b = 0; b <= Q; b++) { const f = b / Q, an = lerp(-.32, PI + .32, f), rib = Math.pow(Math.abs(Math.sin(f * PI * 8)), .7), len = S * (1 + .05 * rib) * (.86 + .14 * Math.sin(f * PI)), r = u * len; const x = Math.cos(an) * r * 1.06, yy = Math.sin(an) * r + .02, z = (Math.sin(u * PI * .62) * .13 + rib * .022 * smooth(.05, .5, u)) * (S / .34); toWorld(t, x, y + yy, d + z, o); w.push(B.v(o.x, o.y, o.z, f, u, WHITE, i, rib, u)); } rows.push(w); }
      B.grid(rows); });
    W.uLamp = { value: new Float32Array(NT) }; W.shell = addMesh(B.build(), mkMat(VS_WORLD, 'uniform float uLamp[NT];' + FS_VARY + /* glsl */`
      void main(){ int i = int(vK.x + .5); vec3 n = normalize(vN), v = normalize(cameraPosition - vP); if (dot(n,v) < 0.) n = -n; float on = uLamp[i], g = .55 + .45*vK.y; vec3 alb = mix(vec3(.50,.56,.74), vec3(.78,.80,.95), vK.z)*g; vec3 c = alb*(roomDiffuse(vP + n*.2, n) + ambientLight(n,vP)*1.7 + lanternLight(vP,n)) + roomSpec(vP,n,v,.25)*.12 + pow(1.-sat(dot(n,v)),3.)*vec3(.05,.08,.18);
        vec3 w = mix(tHi[i], vec3(1.,.93,.78), .45); c += w*on*(.35 + .95*vK.y*vK.y + .9*exp(-vK.z*3.2))*1.25; gl_FragColor = vec4(c,1.); }`, { u: { uLamp: W.uLamp }, side: THREE.DoubleSide }), 1); }
  /* 5. となりの水槽へ光をはこぶガラス管 */
  { const B = new GeoB(), P = (i, x, y, d) => toWorld(TANKS[i], x, y, d, V3()), H = i => TANKS[i].hw; W.pipes = [];
    const X = TANKS[2].x, Z = TANKS[2].z;
    const mk = [[P(0, .74, 5.30, .02), P(0, .90, 5.52, .22), P(0, 1.10, 5.62, .36), P(1, -1.06, 5.72, .30), P(1, -.90, 5.72, .16), P(1, -.74, 5.56, .0)], [P(1, .70, 5.52, .02), P(1, .80, 5.74, .22), V3(X - .72, 6.02, Z + .16), V3(X - .50, 6.06, Z + .12), V3(X - .24, 5.90, Z + .08)], [V3(X + .24, 5.90, Z + .08), V3(X + .50, 6.06, Z + .10), V3(X + .74, 6.02, Z - .10), P(3, -1.26, 5.80, .26), P(3, -1.18, 5.56, .02)]];
    const all = [...mk, ...mk.slice().reverse().map(c => c.map(p => V3(-p.x, p.y, p.z)).reverse())];
    all.forEach((pts, i) => { W.pipes.push(new THREE.CatmullRomCurve3(pts)); tubeTo(B, pts, () => .062, () => WHITE, { n: 40, q: 12, k: i, k1: t => t, cap: false }); });
    W.uPipe = { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }; W.pipe = addMesh(B.build(), mkMat(VS_WORLD, 'uniform vec4 uPipe[6];' + FS_VARY + /* glsl */`
      void main(){ int k = int(vK.x + .5); vec3 n = normalize(vN), v = normalize(cameraPosition - vP); float fc = sat(dot(n,v)), rim = pow(1.-fc, 1.5); vec4 q = uPipe[k]; float u = vK.y; vec3 ca = tE[k], cb = tE[k+1]; vec3 c = (ambientLight(n,vP)*2. + roomDiffuse(vP,n)*.5)*rim*.9 + pow(sat(dot(n, normalize(vec3(-.2,.9,.5)+v*.4))),30.)*vec3(.25,.3,.42)*uMoon;
        float a1 = pow(.5+.5*cos((u*1.6 - q.z)*6.283), 10.), a2 = pow(.5+.5*cos((u*1.6 + q.w)*6.283), 10.); c += (ca*(a1*1.5 + .12)*q.x + cb*(a2*1.5 + .12)*q.y)*(.35 + .9*fc); gl_FragColor = vec4(c + vec3(.010,.018,.040), .30 + rim*.35 + .4*max(a1*q.x, a2*q.y)); }`, { u: { uPipe: W.uPipe }, ...PREMUL }), 14); }
  /* 6. 窓からこぼれる光の帯と、光に照らされて見えるほこり */
  { const B = new GeoB(), o = V3(); TANKS.forEach((t, i) => { if (t.kind) return; const pa = archPath(t, -.04), rows = []; for (let k = 0; k <= 8; k++) { const u = k / 8, w = []; for (const q of pa) { const x = q[0] * (1 + u * .28), y = lerp(q[1], q[1] * .60 - .25, u); toWorld(t, x, y, .05 + u * 3.4, o); w.push(B.v(o.x, o.y, o.z, u, (q[1] - t.y0) / (t.y1 - t.y0), WHITE, i, 0, 0)); } rows.push(w); } B.grid(rows, true); });
    W.shaft = addMesh(B.build(), mkMat(VS_WORLD, FS_VARY + /* glsl */`void main(){ int i = int(vK.x + .5); float u = vUv.x; vec3 v = normalize(cameraPosition - vP), n = normalize(vN); float e = abs(dot(n,v)); float a = pow(1.-u, 1.7)*smoothstep(0.,.10,u)*smoothstep(.0,.5,e)*smoothstep(-.02,.5,vP.y); float nz = texture2D(uNoise, vP.xy*.16 + vec2(uTime*.012, vP.z*.1)).r; a *= .5 + nz; a *= smoothstep(tS[i].w, tS[i].w*.4, u*3.4); gl_FragColor = vec4(tE[i]*a*.060, 0.); }`, { ...PREMUL, side: THREE.DoubleSide }), 20, true);
    const n = 260, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), s = new Float32Array(n * 2); for (let i = 0; i < n; i++) { p[i * 3] = srange(-6, 6); p[i * 3 + 1] = srange(.1, 6.4); p[i * 3 + 2] = srange(-2.2, 5); s[i * 2] = srnd(); s[i * 2 + 1] = srange(.5, 1.4); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 2));
    W.px = { value: 900 }; const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: fullU({ px: W.px }), ...PREMUL, vertexShader: GL_COMMON + GL_ROOM + /* glsl */`attribute vec2 aS; uniform float px; varying vec3 vC; void main(){ vec3 p = position; float t = uTime*.12*aS.y + aS.x*40.; p += vec3(sin(t*1.3)*.5, sin(t*.9 + 1.)*.35, cos(t*1.1)*.5); vec3 L = (roomDiffuse(p, vec3(0.,1.,0.)) + roomDiffuse(p, vec3(0.,0.,-1.)))*.8 + lanternLight(p, vec3(0.,1.,0.))*2. + vec3(.02,.035,.07)*uMoon; vC = L*(.6 + .4*sin(uTime*1.7*aS.y + aS.x*60.)); vec4 q = viewMatrix*vec4(p,1.); gl_PointSize = .038*aS.y*px/max(.5,-q.z); gl_Position = projectionMatrix*q; }`, fragmentShader: 'varying vec3 vC; void main(){ float r = length(gl_PointCoord*2.-1.); float a = pow(max(0.,1.-r),2.); gl_FragColor = vec4(vC*a*1.3, 0.); }' })); m.frustumCulled = false; m.renderOrder = 21; m.layers.set(LAY_NOREF); scene.add(m); }
  buildFloor();
}
/* ---- 床：映り込みと、石がひとつずつ灯るマンタのモザイク ---- */
const MZ = { z0: 1.50, S: 3.30 };                      // 床の上でのマンタの中心と半身の長さ
const stonePos = (k, o) => { const s = MOS.seeds[k]; return o.set(s[0] * MZ.S, .03, MZ.z0 - s[1] * MZ.S); };
const STONE_U = { value: null };
function buildFloor() {
  const N = MOS.seeds.length; STONE_U.value = Array.from({ length: N }, () => new THREE.Vector4(0, 0, 0, 0));
  W.mosRT = new THREE.WebGLRenderTarget(1536, 880, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 8 });
  /* rgb: 石の光, a: 石の表面（目地と外は 0） */
  W.mosMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: fullU({ tid: { value: TEX.mosId }, st: STONE_U }), vertexShader: 'varying vec2 v; void main(){ v = position.xy*.5+.5; gl_Position = vec4(position.xy,0.,1.); }', fragmentShader: `#define NS ${N}
    varying vec2 v; uniform sampler2D tid, uNoise; uniform vec4 st[NS]; const vec2 R = vec2(${MOS.W}., ${MOS.H}.); float ch(vec2 u, int c){ vec2 p = u*R - .5, f = fract(p); vec2 b = (floor(p) + .5)/R; vec2 e = 1./R; float a = c == 0 ? 1. : 1.; vec4 q = vec4(texture2D(tid,b)[c], texture2D(tid,b+vec2(e.x,0.))[c], texture2D(tid,b+vec2(0.,e.y))[c], texture2D(tid,b+e)[c]); return mix(mix(q.x,q.y,f.x), mix(q.z,q.w,f.x), f.y); }
    void main(){ int id = int(texture2D(tid, v).r*255. + .5); float e = ch(v,1)*255./6., m = ch(v,2); vec4 s = st[min(id, NS-1)]; float in_ = smoothstep(.495,.515,m), gem = smoothstep(1.2,3.4,e)*in_; float dome = smoothstep(1.,16.,e); float n = texture2D(uNoise, v*vec2(9.,5.) + float(id)*.37).r; vec3 c = s.rgb*s.a*(.50 + .62*dome + .35*(n-.5)) + vec3(1.)*max(0., s.a-1.)*dome*.5; gl_FragColor = vec4(c*gem, gem); }` });
  W.refRT = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); W.refM = { value: new THREE.Matrix4() };
  const B = new GeoB(), rows = []; for (let i = 0; i <= 1; i++) rows.push([B.v(-12, 0, i ? 14 : -4, 0, 0, WHITE), B.v(12, 0, i ? 14 : -4, 0, 0, WHITE)].reverse()); B.grid(rows);
  W.floor = addMesh(B.build(), mkMat(`uniform mat4 refM; varying vec4 vR; varying vec3 vP; void main(){ vP = position; vR = refM*vec4(position,1.); gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }`, /* glsl */`varying vec4 vR; varying vec3 vP; uniform sampler2D uRef, uMos, uTid; uniform vec2 uRefPx;
    float line(float d, float w){ float a = fwidth(d); return 1. - smoothstep(w - a, w + a, abs(d)); }
    void main(){ vec3 v = normalize(cameraPosition - vP); vec2 p = vP.xz; vec3 n = vec3(0.,1.,0.); vec2 m = vec2(p.x, ${MZ.z0.toFixed(2)} - p.y)/${MZ.S.toFixed(2)}, uv = (m - vec2(${MOS.x0},${MOS.f0}))/vec2(${(MOS.W * MOS.sx).toFixed(4)}, ${(MOS.H * MOS.sx).toFixed(4)}); bool inb = all(greaterThan(uv, vec2(.002))) && all(lessThan(uv, vec2(.998)));
      /* 石の床：大理石の流れと、真鍮の線 */
      float n1 = texture2D(uNoise, p*.11).r, n2 = texture2D(uNoise, p*.43 + n1*.6).g; vec3 alb = mix(vec3(.050,.066,.130), vec3(.115,.145,.250), smoothstep(.25,.75,n2)); alb = mix(alb, vec3(.24,.28,.42), smoothstep(.030,.0,abs(n1 + n2*.35 - .66))*.55); float met = 0.;
      vec2 q = vec2(p.x, (p.y - ${MZ.z0.toFixed(2)})*1.45); float r = length(q); float ga = 0.; ga = max(ga, line(r - 4.05, .030)); ga = max(ga, line(r - 4.22, .012)); ga = max(ga, line(r - 6.4, .022)); { float an = atan(q.y, q.x), k = 24., a = (fract(an/6.2832*k) - .5)/k*6.2832*r; if (r > 4.22 && r < 6.4) { vec2 c = vec2(a, r - 4.22); float w = 6.2832*5.3/k; ga = max(ga, line(length(vec2(c.x, c.y - .02)) - .60, .012)*step(.0,c.y)); ga = max(ga, line(length(vec2(c.x, c.y - .02)) - .38, .010)); } }
      vec3 em = vec3(0.); float gem = 0.;
      if (inb) { vec4 g = texture2D(uMos, uv); float ed = texture2D(uTid, uv).b; vec2 px = 1./vec2(${MOS.W}., ${MOS.H}.); float e4 = (texture2D(uTid, uv+px*vec2(1.,0.)).b + texture2D(uTid, uv-px*vec2(1.,0.)).b + texture2D(uTid, uv+px*vec2(0.,1.)).b + texture2D(uTid, uv-px*vec2(0.,1.)).b + ed)*.2; float body = smoothstep(.47,.50,e4); gem = g.a; float rimg = smoothstep(.30,.36,e4)*(1.-gem); ga = max(ga*(1.-body), rimg); em = g.rgb; alb = mix(alb, vec3(.070,.105,.215)*(.7 + .9*texture2D(uNoise, uv*vec2(23.,13.)).b), gem);
        vec2 dg = vec2(texture2D(uMos, uv+px*vec2(2.,0.)).a - texture2D(uMos, uv-px*vec2(2.,0.)).a, texture2D(uMos, uv+px*vec2(0.,2.)).a - texture2D(uMos, uv-px*vec2(0.,2.)).a); n = normalize(vec3(-dg.x*.30, 1., dg.y*.30)); }
      { float tl = line(abs(m.x) - .010*(1.-smoothstep(-.42,-1.25,m.y)), .006)*step(m.y,-.42)*step(-1.2,m.y); ga = max(ga, tl); }
      alb = mix(alb, vec3(.80,.56,.27), ga);
      float cv = sat(dot(n,v)), fr = .055 + .945*pow(1.-cv, 3.6); fr = mix(fr, .55, ga*.8);
      vec3 dif = roomDiffuse(vP, n) + lanternLight(vP, n) + ambientLight(n, vP); vec3 c = alb*dif*mix(1., .55, ga)*1.15;
      /* ぼけた映り込み：遠いものほど縦にのびる */
      vec2 ru = vR.xy/vR.w + n.xz*vec2(.05,.10); float wall = sat((p.y + 3.2)/7.); vec3 rf = vec3(0.); float ws = 0.; float jit = hash1(gl_FragCoord.xy)*.6; for (int i = 0; i < 7; i++) { float t = (float(i) - 3. + jit - .3)/3.; float w = exp(-t*t*1.6); rf += textureLod(uRef, ru + vec2(t*.0016, t*(.006 + .026*wall)), 1.2 + 1.7*wall).rgb*w; ws += w; } rf /= ws; rf *= mix(vec3(1.), vec3(1.15,.85,.5), ga);
      c += rf*fr*1.15; c += em*(.62 + .5*cv) ;
      /* 光の波が広がるふち */
      for (int i = 0; i < NT; i++) { float L = tL[i]; if (L < .01 || tS[i].w > 11.) continue; float d = length(vP.xz - tP[i].xz); c += tE[i]*exp(-pow((d - tS[i].w*.72)*2.2, 2.))*.035; }
      /* マンタのかげ */
      { vec2 k = (p - uMant.xz)/max(.1,uMant.w*.62); c *= 1. - uSea*.38*exp(-dot(k*vec2(1.,1.8),k*vec2(1.,1.8))*1.4)*step(.01,uMant.w); c += vec3(.10,.24,.42)*texture2D(uCaus, p*.13 + uTime*.012).r*uSea*.55; }
      gl_FragColor = vec4(c,1.); }`, { u: { refM: W.refM, uRef: { value: null }, uMos: { value: null }, uTid: { value: TEX.mosId }, uRefPx: { value: new THREE.Vector2() } } }), 3, true);
}
/* 床の下から見上げた鏡のカメラ */
const refCam = new THREE.PerspectiveCamera(); const _bias = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
function renderReflection() {
  camera.updateMatrixWorld(); const p = V3().setFromMatrixPosition(camera.matrixWorld), f = V3(0, 0, -1).transformDirection(camera.matrixWorld); refCam.position.set(p.x, -p.y, p.z); refCam.up.set(0, 1, 0); refCam.lookAt(p.x + f.x, -(p.y + f.y), p.z + f.z); refCam.projectionMatrix.copy(camera.projectionMatrix); refCam.projectionMatrixInverse.copy(camera.projectionMatrixInverse); refCam.updateMatrixWorld(); refCam.layers.set(0);
  W.refM.value.multiplyMatrices(_bias, refCam.projectionMatrix).multiply(refCam.matrixWorldInverse); const u = W.floor.material.uniforms; u.uRef.value = null; /* 床が画面に出ている範囲だけ描く（天井を見上げているあいだは描かない） */
  const T = Math.tan(camera.fov * PI / 360), H = W.refRT.height, top = .5 - .5 * (p.y / (p.z + 3)) / T; const y0 = Math.floor(H * clamp(1 - top - .13 + Math.max(0, f.y) * .5, 0, .8)); W.refRT.scissorTest = true; W.refRT.scissor.set(0, y0, W.refRT.width, H - y0);
  if (Math.asin(clamp(f.y, -1, 1)) - Math.atan(T) < -.16) { renderer.setRenderTarget(W.refRT); renderer.render(scene, refCam); } u.uRef.value = W.refRT.texture;
}
