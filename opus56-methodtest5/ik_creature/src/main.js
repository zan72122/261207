import * as THREE from 'three'; import { gunzip, parseBin, b64 } from './load.js'; import { U, Shadows, Post, litMat } from './gfx.js'; import { P, Pv, ok } from './oklch.js'; import { Deer } from './deer.js'; import { DeerPose } from './core/deerpose.js'; import { mainPath } from './core/path.js'; import { groundH } from './core/terrain.js';
const qs = new URLSearchParams(location.search);
export async function boot(o = {}) {
  const get = async n => parseBin(await gunzip(window.__ASSETS ? b64(window.__ASSETS[n]) : new Uint8Array(await (await fetch(n)).arrayBuffer())));
  const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; document.body.appendChild(r.domElement);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .05, 120), sh = new Shadows(r), post = new Post(r); const G = { r, sc, cam, sh, post, THREE, U };
  const cast = (m, k, opt) => sh.add(m, k, opt);
  G.deer = new Deer(await get('build/deer.bin.gz'), { fur: +(qs.get('fur') ?? 1), cast }); sc.add(G.deer.group); G.pose = new DeerPose(mainPath);
  // 仮の地面と空
  const g = new THREE.PlaneGeometry(40, 34, 570, 480); g.rotateX(-Math.PI / 2); const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, groundH(a.getX(i), a.getZ(i))); g.computeVertexNormals(); const gm = new THREE.Mesh(g, litMat(new THREE.MeshStandardMaterial({ color: P('litterB'), roughness: 1 }))); sc.add(gm);
  U.uSun.value.set(-.45, .62, -.5).normalize(); const es = new THREE.Scene(); es.background = null; const sky = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: Pv('skyZen', 1.1) }, b: { value: Pv('skyHor', 1.0) }, c: { value: Pv('moss', .30) } }, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;uniform vec3 a,b,c;void main(){vec3 n=normalize(v);gl_FragColor=vec4(n.y>0.?mix(b,a,pow(n.y,.6)):mix(b*.5,c,pow(-n.y,.4)),1.);}' })); es.add(sky); const pm = new THREE.PMREMGenerator(r); sc.environment = pm.fromScene(es, .02).texture; sc.background = Pv('fog', 1) && P('fog', .8);
  G.size = (w, h, ms) => { r.setPixelRatio(1); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); post.size(w, h, ms); };
  G.set = (gc, t) => { G.pose.solve(gc, t); G.deer.apply(G.pose); G.center = new THREE.Vector3().setFromMatrixPosition(G.pose.T); };
  // 視点を鹿の体に合わせて置く（体座標: 前,上,右）
  G.view = (pos, tgt, fov) => { const m = G.pose.T, d = new THREE.Vector3(1, 0, 0).transformDirection(m); d.y = 0; d.normalize(); const q = new THREE.Vector3(-d.z, 0, d.x), c = G.center, y0 = groundH(c.x, c.z), f = v => new THREE.Vector3(c.x - d.x * .16, y0, c.z - d.z * .16).addScaledVector(d, v[0]).addScaledVector(q, v[2]).add(new THREE.Vector3(0, v[1], 0)); cam.position.copy(f(pos)); cam.up.set(0, 1, 0); cam.lookAt(f(tgt)); cam.fov = fov || 30; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
  G.still = (n = 1, exp = 1) => { sh.render(sc, 1, G.center, 3.2, 14); post.P.fin.uExp.value = exp; const w = post.w, h = post.h; for (let i = 0; i < n; i++) { const hx = (b, k) => { let f = 1, x = 0; while (k > 0) { f /= b; x += f * (k % b); k = Math.floor(k / b); } return x; }; U.uJit.value.set(0, 0, n > 1 ? hx(5, i + 1) : 0, n > 1 ? 1 : 0); if (n > 1) cam.setViewOffset(w, h, hx(2, i + 1) - .5, hx(3, i + 1) - .5, w, h); post.accumulate(sc, cam, i); } cam.clearViewOffset(); post.finish(n); };
  window.G = G; return G;
}
if (!window.__noboot) boot().then(() => { window.READY = true; });
