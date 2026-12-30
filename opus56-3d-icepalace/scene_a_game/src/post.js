// 後処理: 1/4の大きさから始める軽いブルーム、低解像度の光の筋、ACES
import * as T from 'three';
import { COMMON, U } from './gl.js';
import { O } from './color.js';
const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const cam = new T.Camera(), VS = 'out vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', DEC = 'vec3 dec(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.02);}';
export const pass = (fs, u, full) => new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: u, vertexShader: VS, fragmentShader: (full ? COMMON : 'precision highp float;') + 'layout(location=0) out highp vec4 oC;in vec2 vU;' + DEC + fs, depthTest: false, depthWrite: false });
export function buildPost(r) {
  const sc = new T.Scene(), q = new T.Mesh(tri, null); q.frustumCulled = false; sc.add(q); const run = (m, rt) => { q.material = m; r.setRenderTarget(rt); r.render(sc, cam); };
  const rt = (w, h) => new T.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: T.HalfFloatType, format: T.RGBAFormat, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
  const V = () => ({ value: new T.Vector2() }), N = () => ({ value: null });
  const first = pass('uniform sampler2D t;uniform vec2 px;vec3 S(vec2 o){vec3 c=dec(texture(t,vU+o*px).rgb);float l=dot(c,vec3(.25,.65,.1));c*=smoothstep(1.05,3.2,l);return min(c,vec3(9.))/(1.+l*.12);}void main(){oC=vec4((S(vec2(-1.))+S(vec2(1.,-1.))+S(vec2(-1.,1.))+S(vec2(1.)))*.25,1.);}', { t: N(), px: V() });
  const down = pass('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture(t,vU).rgb*.5;c+=(texture(t,vU+px).rgb+texture(t,vU-px).rgb+texture(t,vU+px*vec2(1.,-1.)).rgb+texture(t,vU+px*vec2(-1.,1.)).rgb)*.125;oC=vec4(c,1.);}', { t: N(), px: V() });
  const upF = add => pass((add ? '\n#define ADD\n' : '') + 'uniform sampler2D t,b,s;uniform vec2 px;uniform float k;void main(){vec3 c=texture(t,vU+px).rgb+texture(t,vU-px).rgb+texture(t,vU+px*vec2(1.,-1.)).rgb+texture(t,vU+px*vec2(-1.,1.)).rgb;c=texture(b,vU).rgb+c*.25*k;\n#ifdef ADD\nc=c*.20+texture(s,vU).rgb;\n#endif\noC=vec4(c,1.);}', { t: N(), b: N(), s: N(), px: V(), k: { value: .85 } }), up = upF(0), upS = upF(1); /* 最後の1枚に光の筋も足しておき、仕上げの読み出しを1回へらす */
  /* 光の筋: 窓の形の光の中を7歩だけ進み、漂う粉雪に当たった分を足す。歩き出しを画素ごとにむらなくずらすので、少ない歩数でも縞にならない */
  const shaft = pass(`uniform sampler2D t;uniform mat4 uIVP;uniform vec3 uCam;void main(){float z=texture(t,vU).a*30.;vec4 h=uIVP*vec4(vU*2.-1.,1.,1.);vec3 d=normalize(h.xyz/h.w-uCam);vec4 c0=uIVP*vec4(0.,0.,1.,1.);z/=max(dot(d,normalize(c0.xyz/c0.w-uCam)),.3);float L=min(z,15.),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.;for(int i=0;i<7;i++){vec3 q=uCam+d*L*(float(i)+j)/7.;float m=winMask(q);if(m>.01){vec3 e=(uShM*vec4(q,1.)).xyz*.5+.5;float sh=texture(uShD,e);if(sh<.999)sh=mix(lum(texture(uShC,e.xy).rgb),1.,sh);if(sh<.02)continue;float du=n3(q*.17+vec3(uTime*.004,-uTime*.002,0.)).x;s+=m*sh*(.30+1.4*du*du)*smoothstep(-.1,.5,q.y);}}float c=dot(d,uSun);oC=vec4(mix(uSunCol,vec3(lum(uSunCol))*vec3(1.05,1.,.92),.30)*s*L/7.*(.0052+.013*pow(sat(c*.5+.5),3.)),1.);}`, { ...U, t: N(), uIVP: { value: new T.Matrix4() }, uCam: { value: new T.Vector3() } }, 1);
  const comp = pass(`uniform sampler2D t,b;uniform float uFade,uEx;uniform vec2 uAsp;vec3 fit(vec3 v){vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return a/b;}
void main(){vec3 c=dec(texture(t,vU).rgb);c+=texture(b,vU).rgb;vec2 q=(vU-.5)*uAsp;c*=1.-.20*smoothstep(.30,.95,dot(q,q)*1.6);c*=uEx;
 c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=fit(c);c=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c;c=clamp(c,0.,1.);
 float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.10);c=max(c,vec3(.010,.012,.022));c=min(c,vec3(.998,.996,.988));c=mix(vec3(.80,.86,.93),c,uFade);
 c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;oC=vec4(c,1.);}`, { t: N(), b: N(), uFade: { value: 1 }, uEx: { value: 1.0 }, uAsp: V() });
  const P = { L: [], M: [], comp, shaft }; P.size = (w, h) => { for (const a of [...P.L, ...P.M, P.S]) a && a.dispose(); P.L = []; P.M = []; for (let i = 0, a = w / 4, b = h / 4; i < 5; i++, a /= 2, b /= 2) { P.L.push(rt(a, b)); if (i < 4) P.M.push(rt(a, b)); } P.S = rt(w / 5, h / 5); comp.uniforms.uAsp.value.set(1, h / w); };
  P.render = (src, camera, out = null) => { const t = src.texture, L = P.L, M = P.M; first.uniforms.t.value = t; first.uniforms.px.value.set(1 / src.width, 1 / src.height); run(first, L[0]);
    shaft.uniforms.t.value = t; shaft.uniforms.uIVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).invert(); shaft.uniforms.uCam.value.copy(camera.position); run(shaft, P.S);
    for (let i = 1; i < 5; i++) { down.uniforms.t.value = L[i - 1].texture; down.uniforms.px.value.set(1 / L[i - 1].width, 1 / L[i - 1].height); run(down, L[i]); } let s = L[4]; for (let i = 3; i >= 0; i--) { const u = i ? up : upS; u.uniforms.t.value = s.texture; u.uniforms.b.value = L[i].texture; u.uniforms.s.value = P.S.texture; u.uniforms.px.value.set(1 / s.width, 1 / s.height); run(u, M[i]); s = M[i]; }
    comp.uniforms.t.value = t; comp.uniforms.b.value = M[0].texture; run(comp, out); };
  return P;
}
