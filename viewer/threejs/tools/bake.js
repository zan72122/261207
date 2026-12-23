// ブラウザ内で元の作品を組み立て、元の材質シェーダーを「頂点」または「UVアトラス」に向けて描いて色を焼く。
// 元のソースは読むだけ (opus56-methodtest/threejs/src)。
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Engine } from '../../../opus56-methodtest/threejs/src/engine.js';
import * as World from '../../../opus56-methodtest/threejs/src/world.js';
import { buildPrincess } from '../../../opus56-methodtest/threejs/src/princess.js';
import { PRESETS } from '../../../opus56-methodtest/threejs/src/presets.js';
import { load } from '../../../opus56-methodtest/threejs/src/load.js';

const Q = new URLSearchParams(location.search);
const NV = +(Q.get('nv') || 48), NT = +(Q.get('nt') || 32);
const only = Q.get('only') ? Q.get('only').split(',') : null;
const G = 0.6180339887498949;
const log = (...a) => console.log('[bake]', ...a);

const V3 = () => new THREE.Vector3();
const full = PRESETS.full, CAM = new THREE.Vector3(...full.pos);

async function post(name, head, arrays) {
  const meta = { ...head, arrays: arrays.map(([k, a]) => ({ k, type: a.constructor.name, len: a.length })) };
  const hb = new TextEncoder().encode(JSON.stringify(meta));
  const parts = [new Uint32Array([hb.length]), hb, ...arrays.map(([, a]) => a)];
  const r = await fetch('/save?name=' + encodeURIComponent(name), { method: 'POST', body: new Blob(parts) });
  if (!r.ok) throw new Error('save failed ' + name);
}

// ---------- 収集 ----------
function classify(o) {
  const m = o.material, u = m.uniforms || {};
  if (u.uAlpha) return null;                       // 影専用の窓板
  if (o.userData.reflOnly) return null;            // 映り込み用の代理
  if (u.uDr) return 'water';
  if (u.uPl) return 'crystal';
  if (u.uVol) return 'ice';
  if (o.name === 'drops') return 'drops';
  if (u.cBase) return 'skin';
  if (u.c1 && u.cS) return 'eye';
  if (u.cA && u.uAl) return 'cloth';
  if (u.uDens && u.cR) return null;                // 毛は元データから帯を作り直す
  if (u.cSt) return 'flora';
  if (u.cF) return 'metal';
  if (u.cP) return 'pearl';
  if (u.cC) return 'petal';
  if (m.fragmentShader.includes('vec3(34.,22.,11.)')) return 'flame';
  if (u.cSnow || u.cSky) return 'hall';
  log('unclassified', o.name, m.fragmentShader.slice(-200));
  return null;
}

// 1個分の形状をワールド座標の配列にする(インスタンスは展開)
function flatten(o, geom) {
  const g = geom || o.geometry; const P = g.attributes.position; const n = P.count;
  const idx = g.index ? g.index.array : Uint32Array.from({ length: n }, (_, i) => i);
  const ni = o.isInstancedMesh ? o.count : 1; const names = ['aW', 'aN', 'aR', 'aM', 'aUv', 'aT', 'aI', 'aD', 'aS', 'aIC'];
  const size = { aW: 3, aN: 3, aR: 3, aM: 4, aUv: 2, aT: 3, aI: 3, aD: 3, aS: 2, aIC: 3 };
  const A = {}; for (const k of names) A[k] = new Float32Array(n * ni * size[k]);
  const I = new Uint32Array(idx.length * ni); const M = new THREE.Matrix4(), IM = new THREE.Matrix4(), NM = new THREE.Matrix3(), RM = new THREE.Matrix3(), v = V3();
  const N = g.attributes.normal, R = g.attributes.rest, Mk = g.attributes.mask, Uv = g.attributes.uv, T = g.attributes.tang, Ir = g.attributes.irr, Dm = g.attributes.dom, Sp = g.attributes.spr;
  o.updateWorldMatrix(true, false); RM.setFromMatrix4(o.matrixWorld);
  for (let k = 0; k < ni; k++) {
    M.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(k, IM); M.multiply(IM); } NM.getNormalMatrix(M); const b = k * n;
    for (let i = 0; i < n; i++) {
      const j = b + i;
      v.fromBufferAttribute(P, i).applyMatrix4(M); v.toArray(A.aW, j * 3);
      if (N) { v.fromBufferAttribute(N, i).applyMatrix3(NM).normalize(); v.toArray(A.aN, j * 3); } else A.aN[j * 3 + 1] = 1;
      const rs = R || P; A.aR[j * 3] = rs.getX(i); A.aR[j * 3 + 1] = rs.getY(i); A.aR[j * 3 + 2] = rs.getZ(i);
      if (Mk) for (let c = 0; c < 4; c++) A.aM[j * 4 + c] = Mk.array[i * 4 + c];
      if (Uv) { A.aUv[j * 2] = Uv.getX(i); A.aUv[j * 2 + 1] = Uv.getY(i); }
      if (T) { v.fromBufferAttribute(T, i).applyMatrix3(RM); v.toArray(A.aT, j * 3); }
      if (Ir) for (let c = 0; c < 3; c++) A.aI[j * 3 + c] = Ir.array[i * 3 + c] ** 2 * 16;
      if (Dm) for (let c = 0; c < 3; c++) A.aD[j * 3 + c] = Dm.array[i * 3 + c];
      if (Sp) { A.aS[j * 2] = Sp.getX(i); A.aS[j * 2 + 1] = Sp.getY(i); }
      if (o.instanceColor) for (let c = 0; c < 3; c++) A.aIC[j * 3 + c] = o.instanceColor.array[k * 3 + c];
      else A.aIC.set([1, 1, 1], j * 3);
    }
    for (let i = 0; i < idx.length; i++) I[k * idx.length + i] = idx[i] + b;
  }
  return { A, I, n: n * ni };
}

// ---------- シェーダー変換 ----------
function bakeMaterial(src, attrs, mode, E) {
  let fs = src.fragmentShader;
  const a = fs.indexOf('layout(location=0) out vec4 oCol;');
  if (a >= 0) {
    const b = fs.indexOf('oAlb=vec4(sqrt(alb),1.);}', a) + 'oAlb=vec4(sqrt(alb),1.);}'.length;
    fs = fs.slice(0, a) + `out vec4 oB;float bkA=1.,bkK=1.;void emit(vec3 c,vec3 W){oB=vec4(min(c,vec3(200.)),bkA);}void emitSss(vec3 c,vec3 irr,vec3 alb,float scale,vec3 W){oB=vec4(min(c+irr*sqrt(alb),vec3(200.)),bkA);}` + fs.slice(b);
  }
  if (mode === 'vertex') {
    fs = fs.replace(/vec3 bump\(vec3 P,vec3 N,float h\)\{.*\}/, 'vec3 bump(vec3 P,vec3 N,float h){return N;}');
    fs = fs.replace('#define PI 3.14159265359', '#define PI 3.14159265359\n#define fwidth(x) ((x)*0.+.003)');
  }
  fs = fs.replace('if(rnd()>al)discard;', 'bkA=al*bkK;').replace('if(q.y<sc)discard;', 'if(q.y<sc){bkK=0.;}');
  fs = fs.replaceAll('gl_FrontFacing', 'true').replace('if(limb>.98)oSss=vec4(0.);', '');
  fs = fs.replaceAll('uCam-vW', 'bVv');
  fs = fs.replaceAll('vec3 V=normalize(bVv)', 'vec3 V=normalize(bVv)');
  if (fs.includes('hairBSDF')) fs = fs.replace('keyOcc(vW+uKeyDir*.0009)', 'keyOcc(vW+vCn*.006+uKeyDir*.0009)').replace('envOcc(i,vW+uEnvDir[i]*.0012)', 'envOcc(i,vW+vCn*.006+uEnvDir[i]*.0012)');
  // 頂点シェーダーは断片側の in 宣言から組み立てる
  const map = { vW: 'aW', vN: 'aN', vR: 'aR', vM: 'aM', vUv: 'aUv', vT: 'aT', vI: 'aI', vD: 'aD', vS: 'aS', vIC: 'aIC', vCn: 'aN', vId: 'aId', bVv: 'aV' };
  const seen = new Map([['bVv', 'vec3'], ['vW', 'vec3']]);
  for (const m of fs.matchAll(/(?<=^|[;\n{}])\s*(?:flat )?in (float|vec2|vec3|vec4) ([\w,]+);/g)) for (const n of m[2].split(',')) if (map[n]) seen.set(n, m[1]);
  if (!/in [^;]*\bbVv\b/.test(fs)) fs = fs.replace('uniform float uFrame;', 'in vec3 bVv;uniform float uFrame;');
  const decl = new Map();
  let vs = 'precision highp float;\n';
  for (const [n, t] of seen) { const at = map[n]; if (!decl.has(at)) { decl.set(at, t); vs += `in ${t} ${at};`; } vs += `out ${t} ${n};`; }
  vs += mode === 'vertex' ? 'uniform vec2 uDim;' : 'in vec3 aAtl;';
  vs += 'void main(){' + [...seen].map(([n]) => `${n}=${map[n]};`).join('');
  vs += mode === 'vertex'
    ? 'int w=int(uDim.x);vec2 p=vec2(float(gl_VertexID%w),float(gl_VertexID/w))+.5;gl_Position=vec4(p/uDim*2.-1.,0.,1.);gl_PointSize=1.;}'
    : 'gl_Position=vec4(aAtl.xy*2.-1.,aAtl.z,1.);}';
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vs, fragmentShader: fs, uniforms: { ...src.uniforms, uDim: { value: new THREE.Vector2() } }, defines: src.defines, side: THREE.DoubleSide, toneMapped: false, depthWrite: false, depthTest: mode !== 'vertex', blending: THREE.CustomBlending });
  Object.assign(m, { blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, transparent: true });
  return m;
}

function makeGeo(A, extra = {}) {
  const size = { aW: 3, aN: 3, aR: 3, aM: 4, aUv: 2, aT: 3, aI: 3, aD: 3, aS: 2, aIC: 3, aV: 3, aId: 1, aAtl: 3 };
  const g = new THREE.BufferGeometry();
  for (const [k, a] of Object.entries({ ...A, ...extra })) g.setAttribute(k, new THREE.BufferAttribute(a, size[k]));
  g.setAttribute('position', g.attributes.aW);
  return g;
}

// 頂点の見る向き: 法線を主に、全景カメラ側へ少し寄せる(背面へ回っても破綻しない)
function viewDirs(A, n, orient) {
  const out = new Float32Array(n * 3); const c = V3(), nn = V3(), p = V3();
  for (let i = 0; i < n; i++) {
    p.fromArray(A.aW, i * 3); nn.fromArray(A.aN, i * 3); c.copy(CAM).sub(p).normalize();
    if (orient && orient(p, nn)) { nn.negate(); nn.toArray(A.aN, i * 3); }
    nn.multiplyScalar(1.0).addScaledVector(c, .8).normalize(); nn.toArray(out, i * 3);
  }
  return out;
}

// ---------- 本体 ----------
(async () => {
  const canvas = document.getElementById('c');
  const E = new Engine(canvas);
  E.resize(960, 540);
  const has = () => true;
  const ctx = { E, has, clay: false, Q: new URLSearchParams(), THREE };
  const envScene = await World.build(ctx);
  await buildPrincess(ctx);
  E.captureEnv(envScene, new THREE.Vector3(.2, 1.35, .2));
  E.buildShadowScenes();
  log('scene built');
  const p = full;
  const cam = new THREE.PerspectiveCamera(p.fov, 16 / 9, .02, 80); cam.position.copy(CAM); cam.lookAt(...p.at);
  E.setCamera(cam);
  E.hero.c.set(.35, 1.15, 0); E.hero.r = 2.35;
  const U = E.U; const r = E.r;
  U.uCam.value.copy(CAM); U.uV.value.copy(cam.matrixWorldInverse); U.uVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  U.uRes.value.set(2048, 2048);
  const black = new THREE.DataTexture(new Uint8Array(4), 1, 1); black.needsUpdate = true; U.uScene.value = black; U.uRefl.value = black;

  // --- 収集
  const meshes = [];
  for (const s of [E.scene, ...E.iceLayers, E.water]) s.traverse(o => { if (o.isMesh) meshes.push(o); });
  const vjobs = [], tjobs = [], stat = [];
  let bodyBVH = null;
  { const b = meshes.find(o => o.material.uniforms?.cBase); const g = b.geometry.clone(); b.updateWorldMatrix(true, false); g.applyMatrix4(b.matrixWorld); bodyBVH = new MeshBVH(g); }
  const layer = (o) => { let q = o; while (q.parent) q = q.parent; return q === E.iceLayers[1] ? 1 : 0; };
  const DRnames = ctx.DR ? Object.keys(ctx.DR) : [];
  const clothName = (o) => DRnames.find(k => ctx.DR[k].attrs.pos.a.length === o.geometry.attributes.position.array.length && ctx.DR[k].attrs.pos.a[0] === o.geometry.attributes.position.array[0]) || 'trim';
  let serial = 0;
  for (const o of meshes) {
    const cls = classify(o); if (!cls) continue;
    const name = cls === 'cloth' ? 'cloth_' + clothName(o) : cls === 'hall' ? 'hall_' + (o.name || 'x') : cls === 'ice' ? 'ice_' + (o.name || 'unicorn') : cls;
    const id = name + '_' + (serial++);
    if (only && !only.some(k => name.startsWith(k))) continue;
    let geom = o.geometry;
    // 小さな球のインスタンスは粗い球に置き換える(見た目は変わらない大きさ)
    if (o.isInstancedMesh && geom.type === 'IcosahedronGeometry') {
      const g2 = new THREE.IcosahedronGeometry(1, cls === 'drops' ? 2 : 1); g2.deleteAttribute('uv'); geom = mergeVertices(g2);
    }
    const f = flatten(o, geom);
    const head = { name, cls, layer: layer(o), side: o.material.side, sig: o.material.uniforms.uSigA?.value.toArray() };
    stat.push(name + ':' + f.n + '/' + f.I.length / 3);
    if (cls === 'water' || cls === 'drops' || cls === 'crystal' || cls === 'flame') {
      await post(id, head, [['pos', f.A.aW], ['nor', f.A.aN], ['idx', f.I]]); continue;
    }
    if (cls === 'hall') { tjobs.push({ id, head, f, mat: o.material }); continue; }
    let orient = null;
    if (cls === 'flora' || cls === 'petal') orient = (pp, nn) => nn.y < -.15;
    if (cls === 'cloth') { // 布の法線は体の外向きにそろえる(元は画面の表裏判定で反転していた)
      const hit = {}, d = V3();
      orient = /cloth_(skirt|tulle|bodice|piping)/.test(name)
        ? (pp, nn) => (pp.x - (-.33)) * nn.x + pp.z * nn.z < 0 && Math.abs(nn.y) < .9 // 胴とスカートは体軸から外向き
        : (pp, nn) => { bodyBVH.closestPointToPoint(pp, hit); d.copy(pp).sub(hit.point); return d.dot(nn) < 0; }; // 袖は腕から外向き
    }
    const aV = viewDirs(f.A, f.n, orient);
    if (cls === 'eye') { const d = V3().set(0, 0, 1).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion())); for (let i = 0; i < f.n; i++) d.toArray(aV, i * 3); }
    vjobs.push({ id, head, f, mat: o.material, aV });
  }
  log('collected', stat.join(' '));

  // --- 髪とまつげ: 元の毛束データから帯(2頂点/点)を作る
  const hairJob = async (packName, key, stride, width, mats) => {
    const pk = (await load(packName))[key]; const pos = pk.attrs.pos.a, len = pk.attrs.len.a, kind = pk.attrs.kind?.a;
    for (const { kinds, mat, w, tag } of mats) {
      const pts = []; let o = 0;
      for (let s = 0; s < len.length; s++) {
        const L = len[s];
        if (!kinds || kinds.includes(kind[s])) { const ids = []; for (let j = 0; j < L - 1; j += stride) ids.push(j); ids.push(L - 1); pts.push({ o, L, ids, s }); }
        o += L;
      }
      const n = pts.reduce((a, q) => a + q.ids.length, 0);
      const A = { aW: new Float32Array(n * 3), aN: new Float32Array(n * 3), aT: new Float32Array(n * 3), aS: new Float32Array(n * 2), aId: new Float32Array(n), aV: new Float32Array(n * 3) };
      const side = new Float32Array(n * 3); const lens = new Uint16Array(pts.length);
      const gm = ctx.princess.matrixWorld, head = new THREE.Vector3(...ctx.J.head.h); const rm = new THREE.Matrix3().setFromMatrix4(gm);
      const P = V3(), T = V3(), R = V3(), W = V3(), C = V3(), B = V3(); let j = 0;
      pts.forEach((q, si) => {
        lens[si] = q.ids.length;
        for (let k = 0; k < q.ids.length; k++, j++) {
          const i = q.ids[k], a = (q.o + Math.max(0, i - 1)) * 3, b = (q.o + Math.min(q.L - 1, i + 1)) * 3;
          P.fromArray(pos, (q.o + i) * 3); T.fromArray(pos, b).sub(B.fromArray(pos, a)).normalize();
          R.copy(P).sub(head); R.addScaledVector(T, -R.dot(T)).normalize();
          P.applyMatrix4(gm); T.applyMatrix3(rm); R.applyMatrix3(rm);
          P.toArray(A.aW, j * 3); T.toArray(A.aT, j * 3); R.toArray(A.aN, j * 3);
          const s = i / (q.L - 1); A.aS[j * 2] = s; A.aId[j] = (q.s * 37) % 255;
          W.crossVectors(T, R).normalize().multiplyScalar(w * (1 - .7 * Math.max(0, (s - .55) / .45))); W.toArray(side, j * 3);
          C.copy(CAM).sub(P).normalize(); C.toArray(A.aV, j * 3);
        }
      });
      // vS は float
      A.aS = Float32Array.from({ length: n }, (_, i) => A.aS[i * 2]);
      vjobs.push({ id: tag, head: { name: tag, cls: 'hair', layer: 0 }, f: { A, n }, mat, hair: { side, lens }, float: ['aS'] });
      log('hair', tag, 'strands', pts.length, 'points', n);
    }
  };
  const hairMats = []; E.scene.traverse(o => { if (o.isMesh && o.material.uniforms?.uDens && o.material.uniforms.cR) hairMats.push(o.material); });
  if (!only || only.includes('hair')) {
    const hm = ctx.hairMats[0]; await hairJob('hair', 'hair', 4, 0, [{ mat: hm, w: .00028, tag: 'hair' }]);
    await hairJob('lash', 'lash', 1, 0, [{ kinds: [0], mat: ctx.lashMats[0], w: .00007, tag: 'brow' }, { kinds: [1], mat: ctx.lashMats[1], w: .00011, tag: 'lash' }]);
  }

  // --- 焼き込み用オブジェクト
  const mkRT = (w, h, depth) => new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: depth, generateMipmaps: false });
  const flatCam = new THREE.Camera();
  const W = 2048;
  for (const j of vjobs) {
    j.parts = [];
    const CH = W * 1024;
    for (let s = 0; s < j.f.n; s += CH) {
      const c = Math.min(CH, j.f.n - s); const A = {};
      for (const [k, a] of Object.entries(j.f.A)) { const sz = a.length / j.f.n; A[k] = a.subarray(s * sz, (s + c) * sz); }
      if (j.aV) A.aV = j.aV.subarray(s * 3, (s + c) * 3);
      const m = bakeMaterial(j.mat, A, 'vertex', E);
      if (j.float) { m.vertexShader = m.vertexShader; }
      const h = Math.ceil(c / W); m.uniforms.uDim.value = new THREE.Vector2(W, h);
      const geo = makeGeo(A); geo.setDrawRange(0, c);
      const pts = new THREE.Points(geo, m); pts.frustumCulled = false; const sc = new THREE.Scene(); sc.add(pts);
      j.parts.push({ sc, rt: mkRT(W, h, false), s, c });
    }
  }
  // テクスチャの割り付け
  const atlas = {
    hall_vault: { res: [4096, 1536], uv: 'uv' }, hall_frame: { res: [2048, 256], uv: 'uv' }, hall_floor: { res: [3072, 4096], uv: 'xz' },
    hall_back: { res: [2048, 1280], uv: 'xy' }, hall_nicheL: { res: [1024, 1344], uv: 'xy' }, hall_nicheR: { res: [1024, 1344], uv: 'xy' },
    hall_bricks: { res: [2048, 1536], uv: 'xy' }, hall_mortar: { res: [1536, 1024], uv: 'xy' },
  };
  for (const j of tjobs) {
    const at = atlas[j.head.name] || (j.head.name.startsWith('hall_rib') ? { res: [4096, 128], uv: 'uv' } : null);
    if (!at) { log('no atlas', j.head.name); continue; }
    const A = j.f.A, n = j.f.n;
    const get = (i) => at.uv === 'uv' ? [A.aUv[i * 2], A.aUv[i * 2 + 1]] : at.uv === 'xz' ? [A.aW[i * 3], A.aW[i * 3 + 2]] : [A.aW[i * 3], A.aW[i * 3 + 1]];
    const mn = [1e9, 1e9], mx = [-1e9, -1e9]; let z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < n; i++) { const q = get(i); for (let c = 0; c < 2; c++) { mn[c] = Math.min(mn[c], q[c]); mx[c] = Math.max(mx[c], q[c]); } z0 = Math.min(z0, A.aW[i * 3 + 2]); z1 = Math.max(z1, A.aW[i * 3 + 2]); }
    const atl = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const q = get(i); for (let c = 0; c < 2; c++) { const m = 3 / at.res[c]; uv[i * 2 + c] = m + (q[c] - mn[c]) / (mx[c] - mn[c]) * (1 - 2 * m); atl[i * 3 + c] = uv[i * 2 + c]; }
      atl[i * 3 + 2] = at.uv === 'xy' ? -((A.aW[i * 3 + 2] - z0) / (z1 - z0 + 1e-6) * 1.8 - .9) : 0;
    }
    const aV = new Float32Array(n * 3), v = V3();
    for (let i = 0; i < n; i++) { v.set(CAM.x - A.aW[i * 3], CAM.y - A.aW[i * 3 + 1], CAM.z - A.aW[i * 3 + 2]); v.toArray(aV, i * 3); }
    const m = bakeMaterial(j.mat, A, 'texture', E);
    const geo = makeGeo(A, { aAtl: atl, aV }); geo.setIndex(new THREE.BufferAttribute(j.f.I, 1));
    const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; const sc = new THREE.Scene(); sc.add(mesh);
    const depth = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: 'in vec3 aAtl;void main(){gl_Position=vec4(aAtl.xy*2.-1.,aAtl.z,1.);}', fragmentShader: 'precision highp float;out vec4 o;void main(){o=vec4(0.);}', colorWrite: false });
    const dm = new THREE.Mesh(geo, depth); dm.frustumCulled = false; const ds = new THREE.Scene(); ds.add(dm);
    j.tex = { sc, ds, uv, res: at.res, rt: mkRT(at.res[0], at.res[1], true) };
  }

  // --- 蓄積
  const clear = (rt, depth) => { r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(true, depth, false); };
  for (const j of vjobs) for (const q of j.parts) clear(q.rt, false);
  for (const j of tjobs) if (j.tex) { clear(j.tex.rt, true); r.render(j.tex.ds, flatCam); }
  const lights = (i) => {
    const rn = (k) => ((i + 1) * k + .5) % 1; const seq = [rn(.5497004779019703), rn(.8566748838545029)];
    U.uFrame.value = i; if (E.heroRU) E.heroRU.value = E.hero.r;
    const kd = E.key.dir, b1 = new THREE.Vector3(0, 1, 0).cross(kd).normalize(), b2 = kd.clone().cross(b1); const kr = Math.sqrt(seq[0]) * E.key.ang, kp = seq[1] * 6.2831853;
    const K = i % 2 === 0; if (K) U.uKeyDir.value.copy(kd).addScaledVector(b1, kr * Math.cos(kp)).addScaledVector(b2, kr * Math.sin(kp)).normalize(); U.uKeyCol.value.copy(E.key.col);
    E.envSample(0, (i * G + .17) % 1 * .5); U.uEnvCol.value[0].multiplyScalar(.5); E.envSample(1, .5 + (i * G + .61) % 1 * .5); U.uEnvCol.value[1].multiplyScalar(.5);
    const jt = [Math.random(), Math.random()];
    if (K) E.shadowPass(E.sm.key, U.uKeyDir.value, E.hero, U.uKeyM.value, U.uKeyRange, jt, 'hero');
    if (i % 4 === 0) E.shadowPass(E.sm.keyB, U.uKeyDir.value, E.hall, U.uKeyBM.value, U.uKeyBRange, jt, 'hall');
    E.shadowPass(E.sm.env0, U.uEnvDir.value[0], E.hero, U.uEnvM.value[0], U.uEnvRange, jt, 'env'); E.shadowPass(E.sm.env1, U.uEnvDir.value[1], E.hero, U.uEnvM.value[1], U.uEnvRange, jt, 'env');
  };
  const sync = () => r.readRenderTargetPixels(E.sm.key, 0, 0, 1, 1, new Uint8Array(4));
  r.autoClear = false;
  const N = Math.max(NV, NT); const t0 = performance.now();
  for (let i = 0; i < N; i++) {
    lights(i);
    if (i < NV) for (const j of vjobs) for (const q of j.parts) { r.setRenderTarget(q.rt); r.render(q.sc, flatCam); }
    if (i < NT) for (const j of tjobs) if (j.tex) { r.setRenderTarget(j.tex.rt); r.render(j.tex.sc, flatCam); }
    sync();
    if (i === 0 || i % 4 === 3) log('sample', i + 1, '/', N, ((performance.now() - t0) / 1000).toFixed(0) + 's');
    if (i === 0) { const gl = r.getContext(); const e = gl.getError(); if (e) log('glError', e); }
  }
  // --- 回収
  for (const j of vjobs) {
    const col = new Float32Array(j.f.n * 4);
    for (const q of j.parts) { const b = new Float32Array(q.rt.width * q.rt.height * 4); r.readRenderTargetPixels(q.rt, 0, 0, q.rt.width, q.rt.height, b); for (let i = 0; i < q.c * 4; i++) col[q.s * 4 + i] = b[i] / NV; }
    if (j.hair) await post(j.id, j.head, [['pos', j.f.A.aW], ['side', j.hair.side], ['lens', j.hair.lens], ['col', col]]);
    else await post(j.id, j.head, [['pos', j.f.A.aW], ['nor', j.f.A.aN], ['col', col], ['idx', j.f.I]]);
  }
  for (const j of tjobs) {
    if (!j.tex) continue;
    const [w, h] = j.tex.res; const b = new Float32Array(w * h * 4); r.readRenderTargetPixels(j.tex.rt, 0, 0, w, h, b);
    for (let i = 0; i < b.length; i++) b[i] /= NT;
    await post(j.id, { ...j.head, tex: j.tex.res }, [['pos', j.f.A.aW], ['uv', j.tex.uv], ['img', b], ['idx', j.f.I]]);
  }
  log('done', ((performance.now() - t0) / 1000).toFixed(0) + 's');
  window.__done = true;
})().catch(e => { console.log('[bake] ERROR ' + (e.stack || e)); window.__done = 'error'; });
