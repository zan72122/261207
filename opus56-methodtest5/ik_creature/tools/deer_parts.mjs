// 角・蹄・耳・眼。いずれも立体（耳は表裏のある厚み付き）。
import { norm, cross, spline } from './sdf.mjs'; import { vnoise } from '../src/core/terrain.js'; import { BI, J, EYE, EAR } from '../src/core/rig.js';
export default function ({ Model, put, Q, ss }) {
  const rigid = (m, bone, tagf, flowf) => { const n = m.pos.length / 3, si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), F = new Float32Array(n * 3), T = new Float32Array(n * 8); for (let v = 0; v < n; v++) { const p = [m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2]], N = [m.nrm[v * 3], m.nrm[v * 3 + 1], m.nrm[v * 3 + 2]]; si[v * 4] = BI[typeof bone === 'function' ? bone(p, v) : bone]; sw[v * 4] = 255; F.set(flowf ? flowf(p, N, v) : [0, 1, 0], v * 3); T.set(tagf ? tagf(p, N, v) : [], v * 8); } return { n, si, sw, F, T }; };
  // ---------- 角：主幹・眉枝・氷枝・中枝・冠
  const A = new Model(), t = (n, rows, o = {}) => A.loft(n, rows, { k: .022, per: 6, ...o });
  t('beam', [[1.050, 1.968, .0535, .0265], [1.038, 2.005, .066, .0262], [1.004, 2.066, .112, .0250], [.958, 2.150, .195, .0240], [.915, 2.270, .300, .0232], [.898, 2.410, .388, .0222], [.912, 2.550, .440, .0210], [.948, 2.675, .455, .0200], [.985, 2.765, .448, .0195]]);
  t('burr', [[1.049, 1.970, .054, .030], [1.044, 1.984, .058, .0375], [1.039, 1.999, .064, .030]], { k: .008 });
  t('brow', [[1.030, 2.014, .072, .018], [1.075, 2.012, .098, .0175], [1.145, 2.020, .126, .0155], [1.215, 2.060, .142, .0130], [1.262, 2.130, .142, .0095], [1.280, 2.200, .132, .0035]]);
  t('bez', [[.998, 2.080, .125, .016], [1.040, 2.092, .165, .0155], [1.105, 2.122, .203, .0135], [1.158, 2.178, .222, .0105], [1.182, 2.246, .222, .0035]]);
  t('trez', [[.912, 2.290, .312, .0165], [.955, 2.312, .352, .0155], [1.018, 2.352, .386, .0135], [1.066, 2.418, .400, .0105], [1.084, 2.492, .394, .0035]]);
  t('crown1', [[.975, 2.735, .450, .018], [1.022, 2.800, .436, .0162], [1.062, 2.880, .408, .0125], [1.078, 2.966, .368, .0035]]);
  t('crown2', [[.978, 2.750, .449, .018], [.972, 2.835, .452, .0160], [.958, 2.930, .438, .0120], [.946, 3.030, .402, .0035]]);
  t('crown3', [[.952, 2.695, .454, .016], [.905, 2.765, .470, .0150], [.862, 2.850, .470, .0115], [.836, 2.936, .446, .0035]]);
  t('crown4', [[.985, 2.765, .448, .014], [1.012, 2.812, .474, .0125], [1.032, 2.880, .492, .0095], [1.036, 2.940, .490, .003]]);
  let cav = 0; const rid = x => 1 - Math.abs(2 * x - 1);
  A.disp = (p, d) => { if (Math.abs(d) > .03) return 0; const a = p[1] * 9 + p[0] * 5, n = rid(vnoise(p[0] * 150 + p[2] * 60, a + p[2] * 130)) * .6 + rid(vnoise(p[2] * 210 - p[0] * 90, p[0] * 170 + p[1] * 14)) * .4, low = ss(2.75, 2.05, p[1]), pearl = Math.max(0, vnoise(p[0] * 120 + 9, p[1] * 120 + p[2] * 160) - .62) * low; return .0019 * (.45 + .55 * low) * (.55 - n) - .005 * pearl - .003 * (vnoise(p[1] * 22, p[0] * 22 + p[2] * 22) - .5); };
  const am = A.mesh(.0056 * Q, [.78, 1.93, .02, 1.33, 3.06, .53]); const dir = [];
  const af = rigid(am, 'head', (p, N) => { const d = A.disp(p, 0); const h = ss(2.0, 3.0, p[1]); return [0, Math.max(0, Math.min(1, .5 - d * 260)), h, tipness(p), 0, 0, 0, 0]; });
  function tipness(p) { let m = 0; for (const e of [[1.280, 2.2, .132], [1.182, 2.246, .222], [1.084, 2.492, .394], [1.078, 2.966, .368], [.946, 3.03, .402], [.836, 2.936, .446], [1.036, 2.94, .49]]) m = Math.max(m, ss(.17, .02, Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]))); return m; }
  // 左右は鏡映＋わずかに違う形（完全対称は作り物に見える）
  const both = (m, f, warp) => { const n = f.n, P = new Float32Array(n * 6), N = new Float32Array(n * 6), I = new Uint32Array(m.idx.length * 2), g = { n: n * 2, si: new Uint8Array(n * 8), sw: new Uint8Array(n * 8), F: new Float32Array(n * 6), T: new Float32Array(n * 16) };
    P.set(m.pos); N.set(m.nrm); I.set(m.idx); for (const k of ['si', 'sw', 'F', 'T']) { g[k].set(f[k]); g[k].set(f[k], f[k].length); }
    for (let v = 0; v < n; v++) { const p = [m.pos[v * 3], m.pos[v * 3 + 1], -m.pos[v * 3 + 2]], q = warp ? warp(p) : p; P.set(q, (n + v) * 3); N.set([m.nrm[v * 3], m.nrm[v * 3 + 1], -m.nrm[v * 3 + 2]], (n + v) * 3); g.F[(n + v) * 3 + 2] *= -1; } for (let i = 0; i < m.idx.length; i += 3) { I[m.idx.length + i] = m.idx[i] + n; I[m.idx.length + i + 1] = m.idx[i + 2] + n; I[m.idx.length + i + 2] = m.idx[i + 1] + n; } return [{ pos: P, nrm: N, idx: I }, g]; };
  put('antler', ...both(am, af, p => { const h = Math.max(0, p[1] - 2.0); return [p[0] + .05 * h * h + .012 * Math.sin(h * 7), p[1] - .035 * h * h, p[2] - .045 * h * Math.sin(h * 2.2 + .4)]; }));
  // ---------- 蹄：二つに割れた爪
  // 前壁は約50°で立ち、つま先が尖り、踵はまるい球。二つの爪の間は前が開く
  const HM = new Model(), hs = [[.086, -.096, -.048, .0170], [.070, -.104, -.040, .0200], [.050, -.110, -.026, .0225], [.030, -.113, -.011, .0240], [.012, -.114, .002, .0245], [.000, -.113, .008, .0240], [-.010, -.112, .010, .0235]];
  HM.loft('claw', hs.map(([y, b, f, w]) => [(b + f) / 2, y, w * .92 + .0010, (f - b) / 2, (f - b) / 2, w]), { mir: true, k: .002, n: 2.25, per: 5 });
  HM.blob('bulb', [-.100, .026, .021], [.026, .024, .020], { mir: true, dir: [.15, 1, 0], k: .014 });
  HM.loft('cleft', [[-.135, .02, 0, .1, .1, .0014], [-.085, .02, 0, .1, .1, .0018], [-.04, .02, 0, .1, .1, .0030], [.02, .02, 0, .1, .1, .0085]], { sub: true, k: .005, order: 5 });
  HM.disp = (p, d) => Math.abs(d) > .02 ? 0 : -.0005 * (vnoise(p[1] * 90 + (p[0] + .1) * 30, 3) - .5);
  const hm = HM.mesh(.0021 * Q, [-.15, -.006, -.065, .03, .10, .065], p => -p[1]);
  const all = { P: [], N: [], I: [], b: [] }; let base = 0;
  for (const [b, k, s] of [['fhoofL', .93, -1], ['fhoofR', .93, 1], ['hhoofL', .88, -1], ['hhoofR', .88, 1]]) { const o = b[0] === 'f' ? J.fToe : J.hToe; for (let v = 0; v < hm.pos.length / 3; v++) { all.P.push(o[0] + hm.pos[v * 3] * k, hm.pos[v * 3 + 1] * k, o[2] * s + hm.pos[v * 3 + 2] * k * (b[0] === 'f' ? 1.03 : .97)); all.N.push(hm.nrm[v * 3], hm.nrm[v * 3 + 1], hm.nrm[v * 3 + 2]); all.b.push(b); } for (const i of hm.idx) all.I.push(i + base); base += hm.pos.length / 3; }
  // 副蹄：球節の後ろに並ぶ小さな黒い爪2つ（毛は無い）。繋の骨に付く
  { const DM = new Model(); DM.loft('dew', [[.006, .010, .0155, .0085, .0095, .0085], [-.002, -.004, .0165, .0100, .0105, .0098], [-.010, -.017, .0165, .0088, .0085, .0088], [-.017, -.028, .0155, .0045, .0040, .0050]], { mir: true, k: .002, n: 2.2, per: 5 }); const dm = DM.mesh(.0019 * Q, [-.035, -.045, -.040, .025, .030, .040]);
    for (const [b, x, y, z, s] of [['fpasL', .3345, .1335, .115, -1], ['fpasR', .3345, .1335, .115, 1], ['hpasL', -.7220, .1350, .120, -1], ['hpasR', -.7220, .1350, .120, 1]]) { for (let v = 0; v < dm.pos.length / 3; v++) { all.P.push(x + dm.pos[v * 3], y + dm.pos[v * 3 + 1], z * s + dm.pos[v * 3 + 2]); all.N.push(dm.nrm[v * 3], dm.nrm[v * 3 + 1], dm.nrm[v * 3 + 2]); all.b.push(b); } for (const i of dm.idx) all.I.push(i + base); base += dm.pos.length / 3; } }
  const hM = { pos: new Float32Array(all.P), nrm: new Float32Array(all.N), idx: new Uint32Array(all.I) }; put('hoof', hM, rigid(hM, (p, v) => all.b[v], p => [0, ss(.02, .09, p[1]), 0, 0, 0, 0, 1, 0]));
  // ---------- 耳：葉形の器。外面と内面を持つ閉じた殻
  const ear = s => { const U = 26, W = 18, P = [], N = [], I = [], T = [], F = [], Ln = .205; const ax = norm([-.30, .60, .74]), op = norm([.80, .10, .45]), sd = norm(cross(ax, op)), oo = cross(sd, ax);
    for (const sh of [0, 1]) for (let i = 0; i <= U; i++) for (let j = 0; j <= W; j++) { const u = i / U, a = (j / W - .5) * 2, w = .049 * Math.pow(Math.sin(Math.PI * Math.pow(u, .62) * .985 + .02), .75) * (1 - .25 * u) + .010 * (1 - u) ** 3, cup = lerp(2.25, 1.28, ss(0, .75, u)), th = a * cup, r = w / Math.max(.35, Math.sin(Math.min(cup, 1.57))), th0 = (sh ? 1 : -1) * .0017 * (1 - .8 * Math.abs(a) ** 6) * (1 - .7 * u);
      const x = Math.sin(th) * r, z = (1 - Math.cos(th)) * r - .010 * u + .035 * u * u * (1 - .2 * a), h = u * Ln; const nn = [-Math.sin(th), Math.cos(th)], sg = sh ? 1 : -1, X = x - nn[0] * th0 * -1, Z = z + nn[1] * th0; const p = [0, 1, 2].map(c => EAR[c] + ax[c] * h + sd[c] * X + oo[c] * Z), n = norm([0, 1, 2].map(c => (sd[c] * nn[0] + oo[c] * nn[1]) * sg));
      P.push(p[0], p[1], p[2] * s); N.push(n[0], n[1], n[2] * s); T.push([sh ? .020 * (1 - u * .4) * (Math.abs(a) > .5 ? 1.4 : .5) : .009, 0, sh, u, Math.abs(a) ** 3, 0, 1, 0]); F.push([ax[0], ax[1], ax[2] * s]); }
    const S = W + 1, off = (U + 1) * S; for (const sh of [0, 1]) for (let i = 0; i < U; i++) for (let j = 0; j < W; j++) { const a = sh * off + i * S + j, q = [a, a + 1, a + S + 1, a, a + S + 1, a + S]; if ((sh === 1) !== (s === -1)) q.reverse(); I.push(...q); }
    for (let i = 0; i < U; i++) for (const j of [0, W]) { const a = i * S + j, b = a + off; I.push(a, a + S, b + S, a, b + S, b); } return { P, N, I, T, F }; };
  function lerp(a, b, t) { return a + (b - a) * t; }
  const eR = ear(1), eL = ear(-1), nv = eR.P.length / 3, eM = { pos: new Float32Array([...eR.P, ...eL.P]), nrm: new Float32Array([...eR.N, ...eL.N]), idx: new Uint32Array([...eR.I, ...eL.I.map(i => i + nv)]) }, eT = [...eR.T, ...eL.T], eF = [...eR.F, ...eL.F];
  put('ear', eM, rigid(eM, (p, v) => v < nv ? 'earR' : 'earL', (p, N, v) => eT[v], (p, N, v) => eF[v]));
  // ---------- 眼球と、瞬きする上まぶた
  const sph = (c, r, s, U, W, cap) => { const P = [], N = [], I = [], T = []; for (let i = 0; i <= U; i++) for (let j = 0; j <= W; j++) { const a = i / U * (cap || Math.PI), b = j / W * Math.PI * 2, o = norm([.40, .16, .90 * s]), e1 = norm(cross([0, 1, 0], o)), e2 = cross(o, e1); const d = [0, 1, 2].map(k => o[k] * Math.cos(a) + (e1[k] * Math.cos(b) + e2[k] * Math.sin(b)) * Math.sin(a)); P.push(c[0] + d[0] * r, c[1] + d[1] * r, c[2] * s + d[2] * r); N.push(...d); T.push([0, Math.sin(a) * Math.cos(b) * .5 + .5, Math.sin(a) * Math.sin(b) * .5 + .5, Math.cos(a) * .5 + .5, 0, 0, 0, 0]); } const S = W + 1; for (let i = 0; i < U; i++) for (let j = 0; j < W; j++) { const a = i * S + j; I.push(a, a + S, a + S + 1, a, a + S + 1, a + 1); } return { P, N, I, T }; };
  const join = (l, bones, name, tg) => { const P = [], N = [], I = [], T = [], B = []; for (const [k, q] of l.entries()) { const o = P.length / 3; for (const x of q.P) P.push(x); for (const x of q.N) N.push(x); for (const i of q.I) I.push(i + o); T.push(...q.T); for (let i = 0; i < q.P.length / 3; i++) B.push(bones[k]); } const m = { pos: new Float32Array(P), nrm: new Float32Array(N), idx: new Uint32Array(I) }; put(name, m, rigid(m, (p, v) => B[v], (p, n, v) => tg || T[v])); };
  join([sph(EYE, .0228, 1, 24, 40), sph(EYE, .0228, -1, 24, 40)], ['head', 'head'], 'eye');
  // 上まぶた：眼球の上半分を覆う球殻（骨 lid を回すと閉じる）
  const lid = s => { const P = [], N = [], I = [], U = 10, W = 22; const o = norm([.40, 0, .90 * s]), e1 = norm(cross([0, 1, 0], o)); for (let i = 0; i <= U; i++) for (let j = 0; j <= W; j++) { const el = lerp(.40, 1.5, i / U), az = (j / W - .5) * 3.0; const d = [0, 1, 2].map(k => (o[k] * Math.cos(az) + e1[k] * Math.sin(az)) * Math.cos(el) + (k === 1 ? Math.sin(el) : 0)); P.push(EYE[0] + d[0] * .0243, EYE[1] + d[1] * .0243, EYE[2] * s + d[2] * .0243); N.push(...d); } const S = W + 1; for (let i = 0; i < U; i++) for (let j = 0; j < W; j++) { const a = i * S + j; I.push(a, a + 1, a + S + 1, a, a + S + 1, a + S); } return { P, N, I, T: Array.from({ length: P.length / 3 }, () => [0]) }; };
  join([lid(1), lid(-1)], ['lidR', 'lidL'], 'lid', [.002, .2, 0, 0, 0, .8, 1, 0]);
}
