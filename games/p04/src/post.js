// 仕上げ：HDR(16bit浮動小数)へ描き、にじみを足し、露出と階調を一度に決める
import * as THREE from 'three';
const VS = `varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
export class Post {
  constructor(renderer) {
    this.r = renderer; this.cam = new THREE.Camera(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.q = new THREE.Mesh(g); this.q.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.q);
    const M = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: 'precision highp float;varying vec2 v;' + f, depthTest: false, depthWrite: false });
    this.mD = M({ t: { value: null }, p: { value: new THREE.Vector2() }, k: { value: 0 }, e: { value: 1 } }, `uniform sampler2D t;uniform vec2 p;uniform float k,e;vec3 s(vec2 o){vec3 c=texture2D(t,v+o*p).rgb;if(!(c.r+c.g+c.b<1e4))c=vec3(0.);c=min(c,vec3(60.));if(k>.5){c*=e;float l=max(c.r,max(c.g,c.b));c*=max(l-1.05,0.)/max(l,1e-4)+.012;c=c/(1.+max(l-8.,0.)*.08);}return c;}void main(){vec3 c=s(vec2(0.))*.5+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125;gl_FragColor=vec4(c,1.);}`);
    this.mU = M({ t: { value: null }, b: { value: null }, p: { value: new THREE.Vector2() }, w: { value: 1 } }, `uniform sampler2D t,b;uniform vec2 p;uniform float w;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=(texture2D(t,v+vec2(p.x,0.)).rgb+texture2D(t,v-vec2(p.x,0.)).rgb+texture2D(t,v+vec2(0.,p.y)).rgb+texture2D(t,v-vec2(0.,p.y)).rgb)*2.;c+=texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+vec2(p.x,-p.y)).rgb+texture2D(t,v+vec2(-p.x,p.y)).rgb;gl_FragColor=vec4(c/16.*w+texture2D(b,v).rgb,1.);}`);
    this.mF = M({ t: { value: null }, b: { value: null }, e: { value: 1 }, bl: { value: .9 }, sat: { value: 1.06 }, vig: { value: .3 }, fade: { value: 0 }, fc: { value: new THREE.Color(0, 0, 0) }, asp: { value: 1.33 }, scope: { value: 0 }, tm: { value: 0 } }, `uniform sampler2D t,b;uniform float e,bl,sat,vig,fade,asp,scope,tm;uniform vec3 fc;
vec3 rrt(vec3 c){vec3 a=c*(c+.0245786)-.000090537,b_=c*(.983729*c+.4329510)+.238081;return a/b_;}
vec3 aces(vec3 c){c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=rrt(c);return mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c;}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texture2D(t,v).rgb*e+texture2D(b,v).rgb*bl;vec2 q=(v-.5)*vec2(asp,1.)/max(asp,1.)*2.;c*=1.-vig*smoothstep(.35,1.45,length(q));
 c=aces(c*1.18);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=max(c,vec3(0.));c+=vec3(.010,.009,.020)*(1.-l);
 if(scope>0.){ // 接眼部：旋盤で挽いた真鍮の輪（内の斜面・目盛りのある平ら・外の丸み・ローレット）、筒の内側、硝子の映りこみ
  vec2 p=(v-.5)*vec2(asp,1.);float r=length(p),an=atan(p.y,p.x),px=fwidth(p.y);const float a0=.440,a1=.492;
  float u=(r-a0)/(a1-a0);float nr=u<.2?-.85*smoothstep(.0,.12,.2-u+.04):u<.70?0.:u<1.?1.15*(u-.70)/.30:0.;vec3 nn=normalize(vec3(p/r*nr,1.)),L=normalize(vec3(-.45,.72,.5));
  float d=max(dot(nn,L),0.),lathe=pow(.5+.5*cos(2.*(an-2.13)),7.);float br=.92+.08*h(vec2(floor(r*620.),3.))+.03*h(vec2(floor(an*40.),floor(r*620.)));
  vec3 bz=vec3(.40,.235,.075)*(.10+.95*d)*br+vec3(1.,.74,.36)*(lathe*(u>.2&&u<.70?.30:.10)*br+.55*pow(max(dot(nn,normalize(L+vec3(0.,0.,1.))),0.),40.)*step(.70,u));
  float tk=abs(fract(an/6.2831853*72.+.5)-.5)/72.*6.2831853*r,big=step(.5,1.-abs(sign(mod(floor(an/6.2831853*72.+.5),6.))));float mk=smoothstep(.0011+px,.0004,tk)*step(.30,u)*step(u,mix(.46,.62,big));bz*=1.-.72*mk;
  bz*=1.-.75*smoothstep(.055,.0,abs(u-.2))-.55*smoothstep(.04,.0,abs(u-.70));
  float ku=(r-a1)/.026;float kn=abs(fract(an*46.)-.5)*2.;vec3 kb=vec3(.30,.17,.055)*(.18+.8*kn*(.35+.65*lathe))*smoothstep(1.,.75,ku)*smoothstep(0.,.2,ku);
  vec3 tube=vec3(.017,.013,.020)+vec3(.075,.040,.013)*exp(-max(r-a1-.026,0.)*16.)*(.5+.5*lathe)+vec3(.010,.008,.009)*(h(floor(vec2(an*160.,r*120.)))-.5);vec3 ring=u<1.?bz:ku<1.?kb:tube;
  float gl=smoothstep(.016,.0,abs(r-.405))*smoothstep(.72,1.,cos(an-2.25))*.10+smoothstep(.007,.0,abs(r-.418))*smoothstep(.86,1.,cos(an+.85))*.08;
  vec3 im=c*(1.-.62*smoothstep(.30,.445,r))+vec3(.55,.72,1.)*gl;c=mix(c,mix(im,ring,smoothstep(a0-px,a0+px,r)),scope);}
 c=mix(c,fc,fade);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h(gl_FragCoord.xy+tm)-.5)/255.;gl_FragColor=vec4(c,1.);}`);
    this.exposure = 1; this.lv = [];
  }
  resize(w, h, msaa) {
    this.dispose(); const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.rt = new THREE.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples: msaa }); this.w = w; this.h = h; this.d = []; this.u = []; let a = w >> 1, b = h >> 1;
    for (let i = 0; i < 6 && b > 8; i++) { this.d.push(new THREE.WebGLRenderTarget(a, b, o)); if (i < 5) this.u.push(new THREE.WebGLRenderTarget(a, b, o)); a >>= 1; b >>= 1; } this.mF.uniforms.asp.value = w / h;
  }
  dispose() { this.rt && this.rt.dispose(); (this.d || []).forEach(x => x.dispose()); (this.u || []).forEach(x => x.dispose()); }
  pass(m, t) { this.q.material = m; this.r.setRenderTarget(t); this.r.render(this.sc, this.cam); }
  render(scene, cam, dyn) {
    const r = this.r; r.setRenderTarget(this.rt); r.clear(); if (dyn) r.render(dyn, cam); r.render(scene, cam); this.calls = r.info.render.calls; this.tris = r.info.render.triangles;
    let src = this.rt, sw = this.w, sh = this.h; this.d.forEach((d, i) => { const u = this.mD.uniforms; u.t.value = src.texture; u.p.value.set(1 / sw, 1 / sh); u.k.value = i === 0 ? 1 : 0; u.e.value = this.exposure; this.pass(this.mD, d); src = d; sw = d.width; sh = d.height; });
    let up = this.d[this.d.length - 1]; for (let i = this.d.length - 2; i >= 0; i--) { const u = this.mU.uniforms; u.t.value = up.texture; u.b.value = this.d[i].texture; u.p.value.set(1 / up.width, 1 / up.height); u.w.value = 1.0; const t = this.u[i] || this.d[i]; this.pass(this.mU, t); up = t; }
    const f = this.mF.uniforms; f.t.value = this.rt.texture; f.b.value = up.texture; f.e.value = this.exposure; this.pass(this.mF, this.out || null);
  }
}
