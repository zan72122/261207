// 仕上げ：にじむ光（ブルーム）・手前と奥のぼけ・フィルム調のトーン
import * as THREE from 'three';

const VS = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
export class Post {
  constructor(renderer) {
    this.r = renderer; this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.scene.add(this.quad);
    const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.main = new THREE.WebGLRenderTarget(4, 4, { ...o, depthBuffer: true, samples: 4 }); this.main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.mips = Array.from({ length: 6 }, () => new THREE.WebGLRenderTarget(4, 4, o)); this.ups = Array.from({ length: 5 }, () => new THREE.WebGLRenderTarget(4, 4, o));
    const mk = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
    this.down = mk(`varying vec2 u; uniform sampler2D t; uniform vec2 px; uniform float first;
void main(){ vec3 a=texture2D(t,u).rgb*.5; a+=texture2D(t,u+px*vec2(1.,1.)).rgb*.125; a+=texture2D(t,u+px*vec2(-1.,1.)).rgb*.125; a+=texture2D(t,u+px*vec2(1.,-1.)).rgb*.125; a+=texture2D(t,u+px*vec2(-1.,-1.)).rgb*.125; if(first>.5){ if(isnan(a.r+a.g+a.b)||isinf(a.r+a.g+a.b)) a=vec3(0.); a=clamp(a,0.,14.); } gl_FragColor=vec4(a,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
    this.up = mk(`varying vec2 u; uniform sampler2D t,b; uniform vec2 px; uniform float k;
void main(){ vec3 a=texture2D(t,u+px*vec2(-1.,0.)).rgb+texture2D(t,u+px*vec2(1.,0.)).rgb+texture2D(t,u+px*vec2(0.,1.)).rgb+texture2D(t,u+px*vec2(0.,-1.)).rgb; a=a*2.+texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+px*vec2(1.,-1.)).rgb+texture2D(t,u+px*vec2(-1.,1.)).rgb; gl_FragColor=vec4(mix(texture2D(b,u).rgb,a/12.,k),1.); }`, { t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, k: { value: .6 } });
    this.final = mk(`varying vec2 u; uniform sampler2D t,bl,m1,m2,dep; uniform float exposure,bloom,near,far,focus,range,night,asp,time; uniform vec2 px;
float z(vec2 p){ float d=texture2D(dep,p).r; return near*far/(far-d*(far-near)); }
vec3 film(vec3 x){ // 白い雪が飛びにくい、肩のやわらかいカーブ
 x=max(x,0.); vec3 a=x*(x*2.35+.06), b=x*(x*2.25+.62)+.16; return a/b; }
void main(){
 float d=z(u); float c=clamp((abs(d-focus)-range)/(range*2.2),0.,1.); if(d<focus) c*=1.15; c=min(c,1.)*.95; c*=d>focus?mix(1.,.3,smoothstep(focus,focus+26.,d)):1.;
 vec3 s=texture2D(t,u).rgb; if(isnan(s.r+s.g+s.b)) s=texture2D(m1,u).rgb;
 if(c>.01){ vec2 o=px*3.2; vec3 b=(texture2D(m1,u+o*vec2(.7,.3)).rgb+texture2D(m1,u+o*vec2(-.3,.7)).rgb+texture2D(m1,u+o*vec2(-.7,-.3)).rgb+texture2D(m1,u+o*vec2(.3,-.7)).rgb)*.25; vec3 b2=texture2D(m2,u).rgb; s=mix(s,mix(b,b2,smoothstep(.5,1.,c)*.6),smoothstep(0.,.5,c)); }
 s=mix(s,texture2D(bl,u).rgb,bloom);
 vec2 q=(u-.5)*vec2(asp,1.); float v=1.-dot(q,q)*mix(.2,.36,night); s*=v*exposure;
 s=film(s);
 float l=dot(s,vec3(.2126,.7152,.0722)); s=mix(vec3(l),s,1.12); s=mix(s,s*s*(3.-2.*s),.22);
 s+=vec3(.004,.002,.012)*(1.-l);
 s=clamp(s,0.,1.); s=mix(s*12.92,1.055*pow(max(s,1e-5),vec3(1./2.4))-.055,step(.0031308,s));
 s+=(fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453)-.5)/255.*1.4;
 gl_FragColor=vec4(s,1.); }`, { t: { value: null }, bl: { value: null }, m1: { value: null }, m2: { value: null }, dep: { value: null }, exposure: { value: 1 }, bloom: { value: .07 }, near: { value: .1 }, far: { value: 200 }, focus: { value: 20 }, range: { value: 7 }, night: { value: 0 }, asp: { value: 1.33 }, time: { value: 0 }, px: { value: new THREE.Vector2() } });
  }
  size(w, h) {
    this.main.setSize(w, h); this.w = w; this.h = h; let a = w, b = h;
    this.mips.forEach((m, i) => { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); m.setSize(a, b); if (i < 5) this.ups[i].setSize(a, b); });
    this.final.uniforms.asp.value = w / h; this.final.uniforms.px.value.set(1 / w, 1 / h);
  }
  pass(mat, target) { this.quad.material = mat; this.r.setRenderTarget(target); this.r.render(this.scene, this.cam); }
  render(scene, camera, o) {
    const r = this.r; r.setRenderTarget(this.main); r.clear(); r.render(scene, camera);
    let src = this.main.texture, w = this.w, h = this.h; const d = this.down.uniforms, u = this.up.uniforms, f = this.final.uniforms;
    this.mips.forEach((m, i) => { d.t.value = src; d.px.value.set(1 / w, 1 / h); d.first.value = i ? 0 : 1; this.pass(this.down, m); src = m.texture; w = m.width; h = m.height; });
    let t = this.mips[5];
    for (let i = 4; i >= 0; i--) { u.t.value = t.texture; u.b.value = this.mips[i].texture; u.px.value.set(1 / t.width, 1 / t.height); u.k.value = .72; this.pass(this.up, this.ups[i]); t = this.ups[i]; }
    f.t.value = this.main.texture; f.bl.value = this.ups[0].texture; f.m1.value = this.mips[1].texture; f.m2.value = this.ups[2].texture; f.dep.value = this.main.depthTexture;
    f.near.value = camera.near; f.far.value = camera.far; Object.entries(o).forEach(([k, v]) => { f[k].value = v; });
    this.pass(this.final, null);
  }
}
