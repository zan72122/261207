// 自作ポスト: ブルーム（13タップ縮小＋テント拡大のピラミッド）、光の筋（低解像度レイマーチ）、ACES合成
import * as T from 'three';
import { COMMON, U } from './common.js';
import { O } from './color.js';
const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const cam = new T.Camera(); const VS = `out vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
const pass = (fs, u, raw, final) => final ? new T.ShaderMaterial({ uniforms: u, vertexShader: VS.replace('out vec2', 'varying vec2'), fragmentShader: 'precision highp float;varying vec2 vU;\n' + fs, depthTest: false, depthWrite: false }) : new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: u, vertexShader: VS, fragmentShader: (raw ? COMMON : 'precision highp float;') + 'layout(location=0) out highp vec4 oC;\nin vec2 vU;\n' + fs, depthTest: false, depthWrite: false });
export function buildPost(renderer) {
  const sc = new T.Scene(), q = new T.Mesh(tri, null); q.frustumCulled = false; sc.add(q);
  const run = (m, rt) => { q.material = m; renderer.setRenderTarget(rt); renderer.render(sc, cam); };
  const rt = (w, h, o = {}) => new T.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: T.HalfFloatType, format: T.RGBAFormat, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, ...o });
  const down = pass(`uniform sampler2D t;uniform vec2 px;uniform float first;vec3 S(vec2 o){vec3 c=texture(t,vU+o*px).rgb;if(first>.5)c/=max(1.-max(c.r,max(c.g,c.b)),.02);return min(c,vec3(40.));}float L(vec3 c){return dot(c,vec3(.25,.65,.1));}
vec3 K(vec3 a,vec3 b,vec3 c,vec3 d){vec3 s=(a+b+c+d)*.25;return first>.5?s/(1.+L(s)*.25):s;}
void main(){vec3 e=S(vec2(0.)),j=S(vec2(-1,-1)),k=S(vec2(1,-1)),l=S(vec2(-1,1)),m=S(vec2(1,1));vec3 a=S(vec2(-2,-2)),b=S(vec2(0,-2)),c=S(vec2(2,-2)),d=S(vec2(-2,0)),f=S(vec2(2,0)),g=S(vec2(-2,2)),h=S(vec2(0,2)),i=S(vec2(2,2));
vec3 o=K(j,k,l,m)*.5+(K(a,b,d,e)+K(b,c,e,f)+K(d,e,g,h)+K(e,f,h,i))*.125;if(first>.5){float l=L(o);o*=smoothstep(.75,2.6,l);}oC=vec4(o,1.);}`, { t: { value: null }, px: { value: new T.Vector2() }, first: { value: 0 } });
  const up = pass(`uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 s=texture(t,vU).rgb*4.;s+=(texture(t,vU+vec2(px.x,0.)).rgb+texture(t,vU-vec2(px.x,0.)).rgb+texture(t,vU+vec2(0.,px.y)).rgb+texture(t,vU-vec2(0.,px.y)).rgb)*2.;s+=texture(t,vU+px).rgb+texture(t,vU-px).rgb+texture(t,vU+px*vec2(1,-1)).rgb+texture(t,vU+px*vec2(-1,1)).rgb;oC=vec4(texture(b,vU).rgb+s/16.*k,1.);}`, { t: { value: null }, b: { value: null }, px: { value: new T.Vector2() }, k: { value: .8 } });
  const shaft = pass(`uniform sampler2D tD;uniform mat4 uIVP;uniform vec3 uCam;void main(){float z=texture(tD,vU).r;vec4 h=uIVP*vec4(vU*2.-1.,z*2.-1.,1.);vec3 p=h.xyz/h.w,d=p-uCam;float L=min(length(d),17.);d=normalize(d);float j=hash1(gl_FragCoord.xy+fract(uTime)*.0);float s=0.;const int N=18;for(int i=0;i<N;i++){float t=L*(float(i)+j)/float(N);vec3 q=uCam+d*t;float m=winMask(q);if(m>.01){vec4 c=uShM*vec4(q,1.);vec3 u=c.xyz/c.w*.5+.5;float sh=step(u.z-.001,texture(uShOp,u.xy).r)*treeSh(q,u.xy);float du=n3(q*.16+vec3(uTime*.004,-uTime*.002,0.)).x;s+=m*sh*(.35+1.3*du*du)*smoothstep(-.2,.5,q.y);}}float c=dot(d,uSun);float ph=.06+.10*pow(sat(c*.5+.5),3.)+.03*sq(c);oC=vec4(mix(uSunCol,vec3(lum(uSunCol))*vec3(1.05,1.,.94),.35)*s*L/float(N)*ph*.105,1.);}`, { ...U, tD: { value: null }, uIVP: { value: new T.Matrix4() }, uCam: { value: new T.Vector3() } }, true);
  const blur = pass(`uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-4;i<=4;i++){float g=exp(-float(i*i)*.09);s+=texture(t,vU+px*float(i)).rgb*g;w+=g;}oC=vec4(s/w,1.);}`, { t: { value: null }, px: { value: new T.Vector2() } });
  const comp = pass(`uniform sampler2D t,b,s;uniform float uB;uniform vec2 px;
 /* 輪郭のギザギザをならす（自作）: 明るさの段差の向きを調べ、段の端までの距離に応じて隣の画素を混ぜる。圧縮したままの値で比べるので、明るい窓の縁でも効く */
 float Y(vec3 c){return sqrt(dot(c,vec3(.30,.59,.11)));}float yT(vec2 u){return Y(texture(t,u).rgb);}
 vec3 aa(vec2 u){vec3 m=texture(t,u).rgb;float M=Y(m),n=yT(u+vec2(0.,px.y)),s=yT(u-vec2(0.,px.y)),e=yT(u+vec2(px.x,0.)),w=yT(u-vec2(px.x,0.)),hi=max(M,max(max(n,s),max(e,w))),lo=min(M,min(min(n,s),min(e,w))),r=hi-lo;if(r<max(.022,hi*.075))return m;
  float ne=yT(u+px),nw=yT(u+px*vec2(-1.,1.)),se=yT(u+px*vec2(1.,-1.)),sw=yT(u-px);float sb=clamp(abs((2.*(n+s+e+w)+ne+nw+se+sw)/12.-M)/r,0.,1.);sb=sb*sb*(3.-2.*sb);sb=sb*sb*.60;
  bool h=abs(ne+se-2.*e)+2.*abs(n+s-2.*M)+abs(nw+sw-2.*w)<abs(nw+ne-2.*n)+2.*abs(w+e-2.*M)+abs(sw+se-2.*s)?false:true;float a=h?n:e,b=h?s:w,ga=abs(a-M),gb=abs(b-M);bool up=ga>=gb;float st=h?px.y:px.x,g=max(ga,gb)*.25,av=.5*((up?a:b)+M);if(!up)st=-st;
  vec2 q=u,d=h?vec2(px.x,0.):vec2(0.,px.y);if(h)q.y+=st*.5;else q.x+=st*.5;float l1=0.,l2=0.,d1=1.,d2=1.;bool k1=false,k2=false;for(int i=0;i<7;i++){float f=i<3?1.:i<5?2.:4.;if(!k1){l1=yT(q+d*d1)-av;k1=abs(l1)>=g;if(!k1)d1+=f;}if(!k2){l2=yT(q-d*d2)-av;k2=abs(l2)>=g;if(!k2)d2+=f;}if(k1&&k2)break;}
  float dm=min(d1,d2),o=.5-dm/(d1+d2);if(((d1<d2?l1:l2)<0.)==(M-av<0.))o=0.;o=max(o,sb);if(h)u.y+=o*st;else u.x+=o*st;return texture(t,u).rgb;}
void main(){vec3 c=aa(vU);c/=max(1.-max(c.r,max(c.g,c.b)),.02);c+=texture(s,vU).rgb;{vec3 bl=texture(b,vU).rgb;bl=mix(bl,dot(bl,vec3(.28,.60,.12))*vec3(1.01,1.,1.03),.40);/* にじみは氷と雪で散った光なので色を薄める（暗い所に橙の輪を作らない） */c+=bl*uB;}vec2 q=vU-.5;float v=dot(q,q);c*=mix(vec3(1.),${O(.62, .06, 262)}*1.6,smoothstep(.12,.62,v)*.55);
 float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;c*=1.+n*.012;gl_FragColor=vec4(max(c,0.),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 // 出力側の歯止め: 彩度0の灰・純白・純黒へ落とさない（ごくわずかに色相を残す）
 float g=dot(gl_FragColor.rgb,vec3(.3,.59,.11));gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(vec3(.055,.050,.085),vec3(.996,.990,.975),g),smoothstep(.93,1.,g)+smoothstep(.06,.0,g));gl_FragColor.rgb+=n/255.;}`.replace(/texture\(/g, 'texture2D('), { t: { value: null }, b: { value: null }, s: { value: null }, uB: { value: .16 }, px: { value: new T.Vector2() } }, false, true);
  const P = { rts: [], size(w, h) { P.rts.forEach(r => r.dispose()); P.w = w; P.h = h; const n = 6; P.d = []; P.u = []; for (let i = 0; i < n; i++) { P.d.push(rt(w >> i + 1, h >> i + 1)); if (i < n - 1) P.u.push(rt(w >> i + 1, h >> i + 1)); } P.s0 = rt(w / 4, h / 4); P.s1 = rt(w / 4, h / 4); P.rts = [...P.d, ...P.u, P.s0, P.s1]; },
    render(src, depth, camera, out = null) { let t = src, w = P.w, h = P.h; P.d.forEach((r, i) => { down.uniforms.t.value = t; down.uniforms.px.value.set(1 / w, 1 / h); down.uniforms.first.value = i == 0 ? 1 : 0; run(down, r); t = r.texture; w = r.width; h = r.height; });
      for (let i = P.u.length - 1; i >= 0; i--) { up.uniforms.t.value = t; up.uniforms.b.value = P.d[i].texture; const s = i == P.u.length - 1 ? P.d[i + 1] : P.u[i + 1]; up.uniforms.px.value.set(1 / s.width, 1 / s.height); run(up, P.u[i]); t = P.u[i].texture; }
      shaft.uniforms.tD.value = depth; shaft.uniforms.uIVP.value.copy(camera.matrixWorld).multiply(camera.projectionMatrixInverse); shaft.uniforms.uCam.value.setFromMatrixPosition(camera.matrixWorld); run(shaft, P.s0);
      blur.uniforms.t.value = P.s0.texture; blur.uniforms.px.value.set(1.4 / P.s0.width, 0); run(blur, P.s1); blur.uniforms.t.value = P.s1.texture; blur.uniforms.px.value.set(0, 1.4 / P.s0.height); run(blur, P.s0);
      comp.uniforms.t.value = src; comp.uniforms.px.value.set(1 / P.w, 1 / P.h); comp.uniforms.b.value = P.u[0].texture; comp.uniforms.s.value = P.s0.texture; run(comp, out); } };
  return P;
}
