// HDR scene target -> bloom pyramid -> tone map + grade
import * as THREE from 'three';
const VS = 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}';
export class Post {
  constructor(r) {
    this.r = r; const o = (d = false, s = 0) => ({ type: THREE.HalfFloatType, depthBuffer: d, samples: s, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
    this.rt = new THREE.WebGLRenderTarget(4, 4, o(true, 4)); this.lv = [...Array(5)].map(() => new THREE.WebGLRenderTarget(4, 4, o())); this.up = [...Array(4)].map(() => new THREE.WebGLRenderTarget(4, 4, o()));
    const M = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    this.down = M(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float th; vec3 S(vec2 o){vec3 c=min(texture2D(t,vUv+o*px).rgb,vec3(12.)); if(th>0.){float l=max(c.r,max(c.g,c.b)); c*=clamp((l-th)/max(l,1e-4)*1.4,0.,1.);} return c;} void main(){vec3 a=S(vec2(-1.,-1.))+S(vec2(1.,-1.))+S(vec2(-1.,1.))+S(vec2(1.,1.)); vec3 b=S(vec2(-2.,0.))+S(vec2(2.,0.))+S(vec2(0.,2.))+S(vec2(0.,-2.)); gl_FragColor=vec4(a*.15+b*.06+S(vec2(0.))*.16,1.);}`, { t: { value: null }, px: { value: new THREE.Vector2 }, th: { value: 0 } });
    this.upM = M(`varying vec2 vUv; uniform sampler2D t,t2; uniform vec2 px; uniform float k; void main(){vec3 s=texture2D(t,vUv).rgb*4.; s+=(texture2D(t,vUv+px*vec2(1.,0.)).rgb+texture2D(t,vUv-px*vec2(1.,0.)).rgb+texture2D(t,vUv+px*vec2(0.,1.)).rgb+texture2D(t,vUv-px*vec2(0.,1.)).rgb)*2.; s+=texture2D(t,vUv+px).rgb+texture2D(t,vUv-px).rgb+texture2D(t,vUv+px*vec2(1.,-1.)).rgb+texture2D(t,vUv+px*vec2(-1.,1.)).rgb; gl_FragColor=vec4(s/16.*k+texture2D(t2,vUv).rgb,1.);}`, { t: { value: null }, t2: { value: null }, px: { value: new THREE.Vector2 }, k: { value: .85 } });
    this.fin = M(`varying vec2 vUv; uniform sampler2D t,b; uniform float bs,flash,asp,time; uniform vec3 fc;
 vec3 neutral(vec3 c){const float S=.76,D=.12; float x=min(c.r,min(c.g,c.b)); float o=x<.08?x-6.25*x*x:.04; c-=o; float p=max(c.r,max(c.g,c.b)); if(p<S)return c; float d=1.-S; float n=1.-d*d/(p+d-S); c*=n/p; float g=1.-1./(D*(p-n)+1.); return mix(c,vec3(n),g);}
 void main(){vec3 c=texture2D(t,vUv).rgb+texture2D(b,vUv).rgb*bs; vec2 q=(vUv-.5)*vec2(asp/1.4,1.); c*=1.-.30*smoothstep(.35,.95,length(q)); c+=fc*flash; c*=1.06; c=neutral(c); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.10); c=pow(max(c,0.),vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.16); c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+time)*43758.5453)-.5)/255.; gl_FragColor=vec4(c,1.);}`, { t: { value: null }, b: { value: null }, bs: { value: .20 }, flash: { value: 0 }, fc: { value: new THREE.Color(1, .9, .7) }, asp: { value: 1.4 }, time: { value: 0 } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)); this.q = new THREE.Mesh(g); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q); this.c = new THREE.Camera();
  }
  size(w, h) { this.rt.setSize(w, h); let a = w >> 1, b = h >> 1; this.lv.forEach((t, i) => { t.setSize(Math.max(a, 2), Math.max(b, 2)); if (i < 4) this.up[i].setSize(Math.max(a, 2), Math.max(b, 2)); a >>= 1; b >>= 1; }); this.fin.uniforms.asp.value = w / h; }
  pass(m, t) { this.q.material = m; this.r.setRenderTarget(t); this.r.render(this.s, this.c); }
  render(scene, cam) {
    const r = this.r, D = this.down.uniforms, U = this.upM.uniforms; r.setRenderTarget(this.rt); r.render(scene, cam); r.shadowMap.autoUpdate = false; let s = this.rt;
    this.lv.forEach((t, i) => { D.t.value = s.texture; D.px.value.set(1 / s.width, 1 / s.height); D.th.value = i ? 0 : .92; this.pass(this.down, t); s = t; });
    for (let i = 3; i >= 0; i--) { U.t.value = s.texture; U.t2.value = this.lv[i].texture; U.px.value.set(1 / s.width, 1 / s.height); this.pass(this.upM, this.up[i]); s = this.up[i]; }
    this.fin.uniforms.t.value = this.rt.texture; this.fin.uniforms.b.value = s.texture; this.pass(this.fin, null); r.shadowMap.autoUpdate = true;
  }
}
