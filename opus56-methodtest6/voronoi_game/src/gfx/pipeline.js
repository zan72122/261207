// 1枚の絵ができるまで：接触の影 → 太陽の影 → 本番（HDR・4倍の縁ならし）→ にじみ → 仕上げ
import * as THREE from 'three';
import { U, mat, MAXF, LIB } from './shared.js';

const FSV = 'out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const fsm = (fs, uniforms) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, depthTest: false, depthWrite: false, vertexShader: 'precision highp float;' + FSV, fragmentShader: 'precision highp float; in vec2 vUv; layout(location=0) out vec4 oC;' + fs });

export class Pipeline {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    r.autoClear = false; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false;
    this.scene = new THREE.Scene(); this.shadowScene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = true;
    this.casters = [];
    this.cam = new THREE.PerspectiveCamera(50, 4 / 3, 0.06, 260);
    this.sunCam = new THREE.OrthographicCamera(-15, 15, 15, -15, 1, 60);
    const dt = new THREE.DepthTexture(2048, 2048, THREE.UnsignedIntType); dt.format = THREE.DepthFormat; dt.compareFunction = THREE.LessEqualCompare; dt.minFilter = dt.magFilter = THREE.LinearFilter;
    this.shRT = new THREE.WebGLRenderTarget(2048, 2048, { depthTexture: dt, format: THREE.RedFormat, type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    U.tShadow.value = dt;
    this.aoRT = new THREE.WebGLRenderTarget(512, 512, { depthBuffer: false, type: THREE.UnsignedByteType });
    U.tAO.value = this.aoRT.texture;
    // 動く物それぞれの下に、やわらかい接触の影を1枚ずつ敷く
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = MAXF;
    this.aoMesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, uniforms: { tXf: U.tXf, uAOR: U.uAOR }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor,
      vertexShader: 'precision highp float; precision highp int; uniform highp sampler2D tXf; uniform vec4 uAOR; out vec2 vP; out float vK; void main(){ vec4 a=texelFetch(tXf,ivec2(0,gl_InstanceID),0), s=texelFetch(tXf,ivec2(3,gl_InstanceID),0); float gap=max(s.x,0.), r=s.y*(1.35+gap*1.6)+gap*.25; vK=s.z*exp(-gap*3.2/(s.y+.06)); vP=position.xy; vec2 w=a.xz+position.xy*r; vec2 u=(w-uAOR.xy)/uAOR.zw; gl_Position=vK<.01?vec4(2.,2.,2.,1.):vec4(u*2.-1.,0.,1.); }',
      fragmentShader: 'precision highp float; in vec2 vP; in float vK; layout(location=0) out vec4 oC; void main(){ float d=dot(vP,vP); float k=max(0.,1.-d); oC=vec4(vec3(k*k*(.6+.4*k)*vK*.86),1.); }',
    }));
    this.aoMesh.frustumCulled = false; this.aoScene = new THREE.Scene(); this.aoScene.add(this.aoMesh);
    this.fsScene = new THREE.Scene(); this.fsMesh = new THREE.Mesh(tri); this.fsMesh.frustumCulled = false; this.fsScene.add(this.fsMesh); this.fsCam = new THREE.Camera();
    this.mDown = fsm('uniform sampler2D t; uniform vec2 px; uniform float first; vec3 s(vec2 o){ vec3 c=texture(t,vUv+o*px).rgb; if(first>.5){ c=min(c,vec3(40.)); float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.9,2.6,l)/(1.+l*.12);} return c; } void main(){ vec3 c=s(vec2(0))*.25; c+=(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125; c+=(s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,-2))+s(vec2(0,2)))*.0625; oC=vec4(c,1.); }', { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
    this.mUp = fsm('uniform sampler2D t; uniform vec2 px; uniform float k; void main(){ vec3 c=texture(t,vUv).rgb*4.; for(int y=-1;y<2;y+=2) for(int x=-1;x<2;x+=2) c+=texture(t,vUv+vec2(x,y)*px).rgb*2.; c+=(texture(t,vUv+vec2(px.x*1.6,0.)).rgb+texture(t,vUv-vec2(px.x*1.6,0.)).rgb+texture(t,vUv+vec2(0.,px.y*1.6)).rgb+texture(t,vUv-vec2(0.,px.y*1.6)).rgb); oC=vec4(c/16.*k,1.); }', { t: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 1 } });
    this.mUp.transparent = true; this.mUp.blending = THREE.CustomBlending; this.mUp.blendSrc = THREE.OneFactor; this.mUp.blendDst = THREE.OneFactor;
    this.mFin = fsm(`uniform sampler2D t,b; uniform float ex,bl,white,sat_; uniform vec3 tint; 
      vec3 aces(vec3 c){ c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c; vec3 a=c*(c+.0245786)-.000090537, d=c*(.983729*c+.4329510)+.238081; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/d),0.,1.); }
      void main(){ vec3 c=texture(t,vUv).rgb+texture(b,vUv).rgb*bl; c*=ex*tint; vec2 q=vUv-.5; c*=1.-dot(q,q)*.22; c=aces(c*1.55);
      float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,sat_),0.); c=mix(c,vec3(1.,.985,.95),white);
      c=mix(12.92*c,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)); c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.; oC=vec4(c,1.); }`,
    { t: { value: null }, b: { value: null }, ex: { value: 1 }, bl: { value: 0.16 }, white: { value: 0 }, sat_: { value: 1.12 }, tint: { value: new THREE.Vector3(1, 1, 1) } });
    this.envRT = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    this.envCam = new THREE.CubeCamera(0.1, 260, this.envRT);
    this.dummyCube = new THREE.WebGLCubeRenderTarget(4, { type: THREE.HalfFloatType });
    U.tEnv.value = this.dummyCube.texture;
    this.stats = { calls: 0, tris: 0 };
    this.msaa = 4;
  }
  // 影を落とす物を登録（形は共有、材質だけ影用）
  cast(mesh, depth) {
    const t = new THREE.Mesh(mesh.geometry, depth); t.frustumCulled = false; t.matrixAutoUpdate = false; t.matrixWorldAutoUpdate = false; t.userData.src = mesh; mesh.userData.twin = t;
    this.shadowScene.add(t); this.casters.push(t); return mesh;
  }
  uncast(mesh) { const t = mesh.userData.twin; if (!t) return; this.shadowScene.remove(t); this.casters.splice(this.casters.indexOf(t), 1); mesh.userData.twin = null; }
  setSun(dir, half = 15, center = [0, 0, 0]) {
    const c = this.sunCam; c.left = c.bottom = -half; c.right = c.top = half; c.position.set(center[0] + dir.x * 30, center[1] + dir.y * 30, center[2] + dir.z * 30); c.lookAt(center[0], center[1], center[2]); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
    U.uShadowM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  }
  resize(w, h) {
    w = Math.max(16, Math.round(w)); h = Math.max(16, Math.round(h));
    if (this.w === w && this.h === h) return;
    this.w = w; this.h = h; this.r.setSize(w, h, false);
    this.rt?.dispose(); this.bl?.forEach((t) => t.dispose());
    this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: this.msaa });
    this.bl = []; for (let i = 0, a = w >> 1, b = h >> 1; i < 5 && a > 8 && b > 8; i++, a >>= 1, b >>= 1) this.bl.push(new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, depthBuffer: false }));
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
  }
  pass(m, target) { this.fsMesh.material = m; this.r.setRenderTarget(target); this.r.render(this.fsScene, this.fsCam); }
  shadows() {
    for (const t of this.casters) { const s = t.userData.src; let v = s.visible, p = s.parent; while (p && v) { v = p.visible; p = p.parent; } t.visible = v && !!s.parent; if (v) { t.geometry = s.geometry; t.matrixWorld.copy(s.matrixWorld); } }
    this.r.setRenderTarget(this.shRT); this.r.clear(); this.r.render(this.shadowScene, this.sunCam);
  }
  aoPass() { const r = this.r; r.setRenderTarget(this.aoRT); r.setClearColor(0, 1); r.clear(); r.render(this.aoScene, this.fsCam); }
  // まわりの景色を小さな箱絵に写し取る（宝石とつやの映り込み用）
  captureEnv(pos, hide = []) {
    this.scene.updateMatrixWorld(true); this.aoPass(); this.shadows();
    const vis = hide.map((o) => o.visible); hide.forEach((o) => (o.visible = false));
    U.tEnv.value = this.dummyCube.texture; this.envCam.position.copy(pos); this.envCam.update(this.r, this.scene); U.tEnv.value = this.envRT.texture;
    hide.forEach((o, i) => (o.visible = vis[i]));
  }
  render() {
    const r = this.r; r.info.reset();
    this.scene.updateMatrixWorld(); this.cam.updateMatrixWorld();
    this.aoPass(); this.shadows();
    r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, this.cam);
    this.stats.calls = r.info.render.calls; this.stats.tris = r.info.render.triangles;
    let src = this.rt;
    this.bl.forEach((t, i) => { const m = this.mDown.uniforms; m.t.value = src.texture; m.px.value.set(1 / src.width, 1 / src.height); m.first.value = i === 0 ? 1 : 0; this.pass(this.mDown, t); src = t; });
    for (let i = this.bl.length - 1; i > 0; i--) { const m = this.mUp.uniforms, s = this.bl[i]; m.t.value = s.texture; m.px.value.set(1 / s.width, 1 / s.height); m.k.value = 0.9; this.pass(this.mUp, this.bl[i - 1]); }
    const f = this.mFin.uniforms; f.t.value = this.rt.texture; f.b.value = this.bl[0].texture; this.pass(this.mFin, null);
  }
}
