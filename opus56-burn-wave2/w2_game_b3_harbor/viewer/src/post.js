// post.js — にじみ → B3 の現像(render/post.py の grade)を GLSL に移した階調。純白・純黒・無彩色の画素を作らない
import * as THREE from 'three';
const VS = `out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const pass = (fs, u) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: 'precision highp float;in vec2 vUv;layout(location=0) out highp vec4 oC;\n' + fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
export class Post {
  constructor(r) {
    this.r = r; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.scene = new THREE.Scene(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2)); this.quad = new THREE.Mesh(g); this.quad.frustumCulled = false; this.scene.add(this.quad); this.L = 6;
    this.down = pass(`uniform sampler2D t;uniform vec2 px;uniform float first;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1)*2.-1.;vec3 c=texture(t,vUv+o*px).rgb;if(any(isnan(c))||any(isinf(c)))c=vec3(0.);if(first>.5){c=max(c-first,0.);c/=1.+max(c.r,max(c.g,c.b))/14.;}s+=c;}oC=vec4(s*.25,1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
    this.up = pass(`uniform sampler2D t,b;uniform vec2 px;uniform float k,w;void main(){vec3 s=texture(t,vUv).rgb*4.+(texture(t,vUv+px*vec2(1.,0.)).rgb+texture(t,vUv-px*vec2(1.,0.)).rgb+texture(t,vUv+px*vec2(0.,1.)).rgb+texture(t,vUv-px*vec2(0.,1.)).rgb)*2.+texture(t,vUv+px).rgb+texture(t,vUv-px).rgb+texture(t,vUv+px*vec2(1.,-1.)).rgb+texture(t,vUv+px*vec2(-1.,1.)).rgb;oC=vec4(texture(b,vUv).rgb*w+s/16.*k,1.);}`, { t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 1 }, w: { value: 1 } });
    this.final = pass(`uniform sampler2D t,b;uniform float ex,am,sat,fade,seed;uniform vec2 res;
vec3 toLab(vec3 c){vec3 l=vec3(dot(c,vec3(.4122214708,.5363325363,.0514459929)),dot(c,vec3(.2119034982,.6806995451,.1073969566)),dot(c,vec3(.0883024619,.2817188376,.6299787005)));l=pow(max(l,vec3(0.)),vec3(1./3.));return vec3(dot(l,vec3(.2104542553,.7936177850,-.0040720468)),dot(l,vec3(1.9779984951,-2.4285922050,.4505937099)),dot(l,vec3(.0259040371,.7827717662,-.8086757660)));}
vec3 toLin(vec3 L){vec3 l=vec3(L.x+.3963377774*L.y+.2158037573*L.z,L.x-.1055613458*L.y-.0638541728*L.z,L.x-.0894841775*L.y-1.2914855480*L.z);l=l*l*l;return vec3(dot(l,vec3(4.0767416621,-3.3077115913,.2309699292)),dot(l,vec3(-1.2684380046,2.6097574011,-.3413193965)),dot(l,vec3(-.0041960863,-.7034186147,1.7076147010)));}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec3 c=texture(t,vUv).rgb;vec3 bl=texture(b,vUv).rgb;if(any(isnan(c))||any(isinf(c)))c=bl;c=clamp(c,0.,64.)+bl*am;vec2 q=vUv-.5;c*=1.-.22*dot(q,q);
 vec3 x=max(c*ex,vec3(1e-6));float Y=max(dot(x,vec3(.2126,.7152,.0722)),1e-6);float tt=pow(Y,1.08)/pow(.18,.08);float y=tt*(1.+tt/81.)/(1.+tt);vec3 lab=toLab(max(x*(y/Y),vec3(1e-7)));float L=lab.x,C=length(lab.yz),h=atan(lab.z,lab.y);
 C*=sat*clamp(1.25-clamp(L-.55,0.,1.)*1.1,.35,1.25);L=.054+L*(1.-.054-.012);float sh=clamp(1.-L/.35,0.,1.);L-=.15*clamp(C/.10,0.,1.)*pow(clamp((L-.70)/.28,0.,1.),1.5);vec2 ab=C*vec2(cos(h),sin(h))+sh*.010*vec2(.2588,-.9659);L=mix(.16,L,fade);ab*=fade;float c1=length(ab);if(c1<.0062)ab=c1>1e-4?ab/c1*.0062:vec2(.0016,-.0060);L=clamp(L,.065,.982);
 vec3 o=toLin(vec3(L,ab));for(int i=0;i<9;i++){if(max(o.r,max(o.g,o.b))<=.985&&min(o.r,min(o.g,o.b))>=.0012)break;ab*=.90;o=toLin(vec3(L,ab));}o=clamp(o,.0012,.985);o=mix(12.92*o,1.055*pow(max(o,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,o));
 vec2 px=floor(vUv*res);float n=h2(px+seed)-.5;o=floor(o*255.+.5+n*.9);if(o.r==o.g&&o.g==o.b){if(ab.y>0.)o+=vec3(1.,0.,-1.);else o+=vec3(-1.,0.,1.);}oC=vec4(clamp(o,2.,253.)/255.,1.);}`, { t: { value: null }, b: { value: null }, ex: { value: 1 }, am: { value: .05 }, sat: { value: 1.06 }, fade: { value: 1 }, seed: { value: 0 }, res: { value: new THREE.Vector2(1, 1) } });
  }
  size(w, h, samples) {
    this.rt?.dispose(); this.mips?.forEach(m => { m.d.dispose(); m.u.dispose(); }); const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false };
    this.rt = new THREE.WebGLRenderTarget(w, h, { ...o, samples, depthBuffer: true }); this.mips = []; let a = w, b = h; for (let i = 0; i < this.L; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.mips.push({ w: a, h: b, d: new THREE.WebGLRenderTarget(a, b, { ...o, depthBuffer: false }), u: new THREE.WebGLRenderTarget(a, b, { ...o, depthBuffer: false }) }); }
  }
  draw(m, target) { this.quad.material = m; this.r.setRenderTarget(target); this.r.render(this.scene, this.cam); }
  render(scene, camera) {
    const r = this.r; r.setRenderTarget(this.rt); r.clear(); r.render(scene, camera); this.info = { calls: r.info.render.calls, tris: r.info.render.triangles }; let src = this.rt;
    this.mips.forEach((m, i) => { const u = this.down.uniforms; u.t.value = src.texture; u.px.value.set(.5 / m.w, .5 / m.h); u.first.value = i ? 0 : 2.0; this.draw(this.down, m.d); src = m.d; });
    const W = [.30, .26, .18, .13, .08, .05]; let acc = this.mips[this.L - 1].d, kk = W[this.L - 1]; for (let i = this.L - 2; i >= 0; i--) { const m = this.mips[i], u = this.up.uniforms; u.t.value = acc.texture; u.b.value = m.d.texture; u.px.value.set(1 / this.mips[i + 1].w, 1 / this.mips[i + 1].h); u.k.value = kk; u.w.value = W[i]; this.draw(this.up, m.u); acc = m.u; kk = 1; }
    const f = this.final.uniforms; f.t.value = this.rt.texture; f.b.value = acc.texture; f.res.value.set(this.rt.width, this.rt.height); f.seed.value = (f.seed.value + 7.13) % 97; this.draw(this.final, null);
  }
}
