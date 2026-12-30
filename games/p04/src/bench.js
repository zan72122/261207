// 照明構成の比べもの。?bench=1 で開くと、その端末での1こまの重さを測って表にする（遊びの画面には出ない）
import * as THREE from 'three';
const START = 'Lit bakedLight(vec2 uv,float x){', END = 'o.lamp=uLampC*l;return o;}';
const DYN = /* glsl */`uniform sampler2D uBS;uniform mat4 uBM;
Lit dynLight(vec3 p0,vec3 n0){Lit o;vec3 n=normalize(n0),p=p0+n*.03;o.amb=mix(vec3(.10,.09,.07),vec3(.17,.21,.30),n.y*.5+.5)*(uDayTint+uNgtTint*.12);
 vec4 s=uBM*vec4(p,1.);vec3 q=s.xyz*.5+.5;float v=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)v+=step(q.z-.0012,texture2D(uBS,q.xy+vec2(float(i),float(j))/2048.).r);v/=9.;o.sun=v;o.moon=v;
 float l=0.;for(int i=0;i<8;i++){float w=i<4?uLampA[i]:uLampB[i-4];vec3 d=uLampP[i].xyz-p;float k=dot(d,d);l+=w*uLampP[i].w*max(dot(n,d),0.)/(sqrt(k)*(k+.05))*.318;}l=lsoft(l);o.lampI=l;o.lamp=uLampC*l;return o;}
#define bakedLight(a,b) dynLight(vW,vN)
`;
const ONE = 'Lit bakedLight(vec2 uv,float x){Lit o;o.sun=1.;o.moon=0.;o.lampI=0.;o.lamp=vec3(0.);vec3 c=cub(texture2D(uLD,uv).rgb)*uLS.x;o.amb=c;return o;}';
export function makeBench(app) {
  const { renderer: r, world: w, G } = app, gl = r.getContext(); const mats = new Set(); w.group.traverse(m => m.isMesh && m.material.fragmentShader?.includes(START) && mats.add(m.material)); const keep = new Map(); mats.forEach(m => keep.set(m, m.fragmentShader));
  const dt = new THREE.DepthTexture(2048, 2048, THREE.UnsignedIntType), rt = new THREE.WebGLRenderTarget(2048, 2048, { depthTexture: dt, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), cam = new THREE.OrthographicCamera(-32, 32, 32, -32, 1, 120), dm = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }), uBM = { value: new THREE.Matrix4() }, uBS = { value: dt }; dm.colorWrite = false; let mode = 'baked', shTris = 0;
  const swap = f => mats.forEach(m => { const s = keep.get(m), a = s.indexOf(START), b = s.indexOf(END) + END.length; m.fragmentShader = f ? s.slice(0, a) + f + s.slice(b) : s; m.uniforms.uBS = uBS; m.uniforms.uBM = uBM; m.needsUpdate = true; });
  const pass = () => { const d = (app.L.ngt > .5 ? G.uMoonD : G.uSunD).value; cam.position.copy(d).multiplyScalar(60); cam.up.set(0, 1, 0); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); uBM.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); w.group.traverse(m => { if (m.isMesh) { m._m = m.material; m.material = dm; } }); const p = w.group.parent; r.setRenderTarget(rt); r.clear(); const n0 = r.info.render.triangles; r.render(w.group, cam); shTris = r.info.render.triangles - n0; r.setRenderTarget(null); w.group.traverse(m => { if (m._m) { m.material = m._m; m._m = null; } }); p && p !== w.group.parent && p.add(w.group); };
  const px = new Uint8Array(4), sync = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  const SHE = 'vec3 shE(vec3 n){', keepD = new Map(); app.dyn.traverse(m => m.isMesh && m.material.fragmentShader?.includes(SHE) && keepD.set(m.material, m.material.fragmentShader));
  const flat = on => keepD.forEach((s, m) => { m.fragmentShader = on ? s.replace(SHE, 'vec3 shE(vec3 n){return uSH[0]*.282095;}vec3 shE_(vec3 n){') : s; m.needsUpdate = true; });
  const VAR = [['A 本構成（昼夜2枚＋SH補間）', () => { }], ['B 動的光（全域の影2048＋点光源8＋一様な環境光）', () => { swap(DYN); mode = 'dyn'; }], ['C ライトマップ1枚だけ（昼夜なし）', () => swap(ONE)], ['D 人物の環境光を一様に', () => flat(true)], ['E 人物・小物なし', () => { app.dynOn = false; }]];
  const VIEW = [['広場・昼', 0, .9, [[0, 1.9, 8.5], 0, -6, 52], [0, 5]], ['広場・夜・灯籠8', 1, 2.7, [[0, 1.9, 8.5], 0, -6, 52], [0, 5]], ['天文台の中・夜', 1, 2.6, [[.9, 1.75, -13.4], -20, -4, 62], [.5, -15.8]]];
  const frame = (v, k) => { for (let i = 0; i < k; i++) { if (mode === 'dyn') pass(); app.draw(undefined, v[1], v[2]); } };
  const setV = v => { const g = app.game; g.tod = v[1]; for (let i = 0; i < 8; i++) app.L.lamp[i] = v[1] > .5 ? 1 : 0; g.shut = v[1]; app.hime.pos.set(v[4][0], w.height(...v[4]), v[4][1]); app.hime.rig.first = true; app.look(...v[3]); };
  const time = (v, k) => { frame(v, 1); sync(); const t = performance.now(); frame(v, k); sync(); return performance.now() - t; };
  const reset = () => { swap(null); flat(false); mode = 'baked'; app.dynOn = true; };
  return { VAR, VIEW, reset, setV, time, frame, sync, info: () => ({ calls: r.info.render.calls, tris: r.info.render.triangles, shTris }) };
}
export async function bench(app) {
  const B = makeBench(app), el = document.createElement('pre'); el.style.cssText = 'position:fixed;inset:0;z-index:99;margin:0;padding:24px;background:#101426f0;color:#f3e9d2;font:15px/1.6 ui-monospace,monospace;overflow:auto;white-space:pre-wrap;user-select:text;-webkit-user-select:text'; document.body.append(el); const out = [navigator.userAgent, `画面 ${app.renderer.domElement.width}×${app.renderer.domElement.height}  ${app.post.rt.samples || 1}×MSAA`, `テクスチャ ${(app.mem.tex / 1048576).toFixed(0)}MB（非圧縮換算）`, '']; const show = s => { el.textContent = out.join('\n') + '\n' + (s || ''); }; const nap = () => new Promise(r => setTimeout(r, 30));
  for (const v of B.VIEW) { out.push(`■ ${v[0]}`); const base = []; for (const [n, f] of B.VAR) { B.reset(); f(); B.setV(v); show('測定中… ' + n); B.time(v, 1); await nap(); const T = []; for (let i = 0; i < 5; i++) { const a = B.time(v, 1), b = B.time(v, 5); T.push((b - a) / 4); await nap(); } T.sort((a, b) => a - b); const m = T[2]; base.push(m); out.push(`  ${m.toFixed(2).padStart(7)} ms  ×${(m / base[0]).toFixed(2)}  ${n}`); show(); } out.push(''); }
  B.reset(); const n = 20000, o = new Float32Array(27), vi = new Float32Array(8); const t = performance.now(); for (let i = 0; i < n; i++) app.sampleProbe(Math.sin(i) * 20, 1, Math.cos(i * 1.7) * 20, o, vi); out.push(`SHプローブの空間補間 ${((performance.now() - t) / n * 1000).toFixed(2)} µs/回`); show('おわり（この表を写真に撮って METHOD.md に足せます）');
}
