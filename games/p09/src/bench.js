// 計測ページ：同じ品物・同じ並び・同じ見た目の素材で「個別メッシュ」と「インスタンシング」を比べる
import * as THREE from 'three';
import { KINDS, kindGeo, color } from './goods/kinds.js';
import { uber, makeNoise } from './gfx/uber.js'; import { goodsLike } from './actors/actors.js';
const q = new URLSearchParams(location.search), W = +(q.get('w') || 800), H = +(q.get('h') || 560), FR = +(q.get('f') || 12), ZN = 16;
const r = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.setSize(W, H, false); r.info.autoReset = true; document.body.append(r.domElement); makeNoise();
const out = document.createElement('pre'); out.style.cssText = 'position:fixed;left:8px;top:8px;margin:0;font:13px/1.45 ui-monospace,Menlo,monospace;color:#322;background:#fffb;padding:8px;max-height:96%;overflow:auto;white-space:pre'; document.body.append(out);
const put = s => { out.textContent += s + '\n'; };
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), geo = KINDS.map(k => kindGeo(k, 1)); let plain;
// 品物の並び：16の売り場に、21種を混ぜて積む（i番目の品物の場所は総数によらず同じ決まり）
function layout(n) { const per = Math.ceil(n / ZN), L = []; for (let i = 0; i < n; i++) { const z = i % ZN, j = i / ZN | 0, side = Math.ceil(Math.cbrt(per)), a = j % side, b = (j / side | 0) % side, c = j / (side * side) | 0, s = 5 / side; L.push({ k: (j * 5 + z) % KINDS.length, z, p: [(z % 4 - 1.5) * 9 + (a - side / 2) * s, .15 + c * .34, ((z / 4 | 0) - 1.5) * 9 + (b - side / 2) * s], ry: i * 2.4, ci: i }); } return L; }
function make(mode, n) {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(.86, .80, .80); sc.add(new THREE.HemisphereLight(0xffffff, 0xddccee, 1.5)); const d = new THREE.DirectionalLight(0xfff0dd, 2); d.position.set(3, 6, 4); sc.add(d); const L = layout(n);
  if (mode === 'mesh') { plain ||= uber({}); for (const o of L) { const m = new THREE.Mesh(geo[o.k], plain); m.position.set(...o.p); m.quaternion.setFromAxisAngle(Y, o.ry); m.updateMatrix(); m.matrixAutoUpdate = false; sc.add(m); } }
  else { const G = new Map(); for (const o of L) { const key = mode !== 'kind-zone' ? o.k : o.k * 100 + o.z; (G.get(key) || G.set(key, []).get(key)).push(o); } for (const A of G.values()) { const m = goodsLike(geo[A[0].k], A.length); A.forEach((o, i) => { M4.compose(new THREE.Vector3(...o.p), Q.setFromAxisAngle(Y, o.ry), new THREE.Vector3(1, 1, 1)); m.setMatrixAt(i, M4); const c = color(KINDS[o.k], o.ci); m.iCol.setXYZW(i, ...c, 1); m.iFx.setXY(i, -99, 0); }); if (mode === 'kind-same') m.material = plain ||= uber({}); m.frustumCulled = true; m.computeBoundingSphere(); sc.add(m); } }
  sc.updateMatrixWorld(true); return sc;
}
const cams = { all: [[0, 24, 34], [0, 0, 0]], near: [[-13.5, 2.2, -5], [-13.5, .8, -13.5]] }, med = a => a.sort((x, y) => x - y)[a.length >> 1], px = new Uint8Array(4), gl = r.getContext();
async function run(mode, n, view) {
  const sc = make(mode, n), c = new THREE.PerspectiveCamera(46, W / H, .1, 300); c.position.set(...cams[view][0]); c.lookAt(...cams[view][1]); c.updateMatrixWorld(); const js = [], fr = []; for (let i = 0; i < FR + 3; i++) { const a = performance.now(); r.render(sc, c); const b = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const e = performance.now(); if (i > 2) { js.push(b - a); fr.push(e - a); } if (i % 4 === 3) await new Promise(requestAnimationFrame); }
  const res = { mode, n, view, calls: r.info.render.calls, tris: r.info.render.triangles, js: +med(js).toFixed(2), frame: +med(fr).toFixed(1) }; put(`${mode.padEnd(10)} ${String(n).padStart(6)} ${view.padEnd(5)} calls ${String(res.calls).padStart(5)}  tris ${String(res.tris).padStart(8)}  js ${res.js.toFixed(2).padStart(7)}ms  frame ${res.frame.toFixed(1).padStart(7)}ms`); sc.traverse(o => o.isInstancedMesh && (o.geometry.dispose(), o.dispose())); return res;
}
window.bench = async list => { const R = []; for (const [m, n, v] of list) R.push(await run(m, n, v)); return R; };
window.gpu = () => { const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; };
const LIST = []; for (const v of ['all', 'near']) for (const n of [500, 2000, 5000]) for (const m of v === 'all' ? ['mesh', 'kind-same', 'kind', 'kind-zone'] : ['mesh', 'kind', 'kind-zone']) LIST.push([m, n, v]); for (const n of [10000, 20000, 40000]) LIST.push(['kind', n, 'all'], ['kind-zone', n, 'near']); window.LIST = LIST;
put(gpu()); if (!q.has('hold')) setTimeout(() => window.bench(LIST).then(R => { window.result = R; put('done'); }), 300);
