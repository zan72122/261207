// HDR描画→明るい所だけをにじませる→色調整。拡張は使わず自作
import * as THREE from 'three';
const VS = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const M = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
export class Post {
  constructor(r) {
    this.r = r; this.bloom = true; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new THREE.Scene(); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null); this.q.frustumCulled = false; this.sc.add(this.q); const T = () => ({ value: null });
    this.down = M(`varying vec2 v; uniform sampler2D t; uniform vec2 px; uniform float th; void main(){ vec3 c=(texture2D(t,v+px*vec2(-1,-1)).rgb+texture2D(t,v+px*vec2(1,-1)).rgb+texture2D(t,v+px*vec2(-1,1)).rgb+texture2D(t,v+px).rgb)*.25; if(th>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(th,th*2.2,l); c=min(c,vec3(6.)); } gl_FragColor=vec4(c,1.); }`, { t: T(), px: { value: new THREE.Vector2() }, th: { value: 0 } });
    this.up = M(`varying vec2 v; uniform sampler2D t,b; uniform vec2 px; uniform float k; void main(){ vec3 c=texture2D(t,v).rgb*4.; c+=2.*(texture2D(t,v+px*vec2(1,0)).rgb+texture2D(t,v-px*vec2(1,0)).rgb+texture2D(t,v+px*vec2(0,1)).rgb+texture2D(t,v-px*vec2(0,1)).rgb); c+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+px*vec2(1,-1)).rgb+texture2D(t,v+px*vec2(-1,1)).rgb; gl_FragColor=vec4(c/16.*k+texture2D(b,v).rgb,1.); }`, { t: T(), b: T(), px: { value: new THREE.Vector2() }, k: { value: .8 } });
    this.fin = M(`varying vec2 v; uniform sampler2D t,b; uniform float kb,exposure,fade,night,asp; 
      vec3 aces(vec3 x){ mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),c=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); x=a*x; x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081); return clamp(c*x,0.,1.); }
      void main(){ vec3 c=texture2D(t,v).rgb; c+=texture2D(b,v).rgb*kb; vec2 q=(v-.5)*vec2(1.,.9); c*=1.-dot(q,q)*.42; c*=exposure; { float pk=max(max(c.r,max(c.g,c.b)),1e-4); vec3 a=aces(c), b=c/pk*aces(vec3(pk)).g; float w=smoothstep(.0,1.6,pk); c=mix(a,b,.55); c=mix(c,vec3(max(c.r,max(c.g,c.b))),.10*w*w); } float l=dot(c,vec3(.3,.55,.15)); c=mix(vec3(l),c,1.06); c=mix(c,c*vec3(1.02,.995,.97)+vec3(.012,.006,.022)*(1.-l),.8);
      c=mix(c*12.92,1.055*pow(max(c,vec3(.0031)),vec3(1./2.4))-.055,step(.0031308,c)); c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.; gl_FragColor=vec4(mix(c,vec3(.98,.95,.93),fade),1.); }`, { t: T(), b: T(), kb: { value: .5 }, exposure: { value: 1 }, fade: { value: 0 }, night: { value: 0 }, asp: { value: 1.4 } });
    this.black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); this.black.needsUpdate = true;
  }
  size(w, h, samples = 4) { if (this.w === w && this.h === h) return; this.w = w; this.h = h; this.main?.dispose(); this.lv?.forEach(x => (x.d.dispose(), x.u.dispose())); const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }; this.main = new THREE.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples }); this.lv = []; let a = w, b = h; for (let i = 0; i < 5; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.lv.push({ d: new THREE.WebGLRenderTarget(a, b, o), u: new THREE.WebGLRenderTarget(a, b, o), w: a, h: b }); } }
  pass(m, rt) { this.q.material = m; this.r.setRenderTarget(rt); this.r.render(this.sc, this.cam); }
  render(scene, cam) {
    const r = this.r, L = this.lv; r.setRenderTarget(this.main); r.render(scene, cam); this.calls = r.info.render.calls; this.tris = r.info.render.triangles; const sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    let blur = this.black;
    if (this.bloom) { let src = this.main.texture, sw = this.w, sh = this.h; L.forEach((l, i) => { this.down.uniforms.t.value = src; this.down.uniforms.px.value.set(.5 / sw, .5 / sh); this.down.uniforms.th.value = i ? 0 : 1.05; this.pass(this.down, l.d); src = l.d.texture; sw = l.w; sh = l.h; }); for (let i = L.length - 2; i >= 0; i--) { const s = i === L.length - 2 ? L[i + 1].d : L[i + 1].u; this.up.uniforms.t.value = s.texture; this.up.uniforms.b.value = L[i].d.texture; this.up.uniforms.px.value.set(1 / L[i + 1].w, 1 / L[i + 1].h); this.pass(this.up, L[i].u); } blur = L[0].u.texture; }
    this.fin.uniforms.t.value = this.main.texture; this.fin.uniforms.b.value = blur; this.fin.uniforms.kb.value = this.bloom ? .22 : 0; this.pass(this.fin, null); r.shadowMap.autoUpdate = sh;
  }
}
