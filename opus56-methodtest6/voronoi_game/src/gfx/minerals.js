// 岩・かけら・水晶・宝石の見た目
import * as THREE from 'three';
import { U, mat, depthMat } from './shared.js';
import { OCT } from '../core/rockshape.js';

const XF = /* glsl */ `uniform sampler2D tXf; vec3 qrot(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }\n`;

// ---- 岩の「深さ」の表（1つの岩につき1枚）
export const LAYERS = 40;
const octData = new Uint8Array(OCT * OCT * LAYERS).fill(160);
export const octTex = new THREE.DataArrayTexture(octData, OCT, OCT, LAYERS);
octTex.format = THREE.RedFormat; octTex.type = THREE.UnsignedByteType; octTex.minFilter = octTex.magFilter = THREE.LinearFilter; octTex.unpackAlignment = 1; octTex.needsUpdate = true;
export function setOct(layer, table) { octData.set(table, layer * OCT * OCT); octTex.addLayerUpdate(layer); octTex.needsUpdate = true; }

const ROCK_SURF = /* glsl */ `
uniform sampler2D tRamp; uniform sampler2DArray tOct;
uniform float uLayer, uPal, uRad, uKind; uniform vec3 uSc, uOff, uRA, uRB, uRC, uGlow; uniform vec4 uHit; uniform vec2 uCrack;
vec4 ramp(float t){ vec4 c=texture(tRamp,vec2(clamp(t,.002,.998),(uPal+.5)/8.)); return vec4(c.rgb*c.rgb,c.a); }
float octR(vec3 d){ d/=abs(d.x)+abs(d.y)+abs(d.z); vec2 u=d.y>=0.?d.xz:(1.-abs(d.zx))*vec2(d.x>=0.?1.:-1.,d.z>=0.?1.:-1.); return texture(tOct,vec3(u*.5+.5,uLayer)).r*1.6; }
float depthOf(vec3 r){ vec3 q=r/uSc; float l=length(q); return l/max(octR(q/max(l,1e-4)),.05); }
// 粒の面が光をはね返す、細かいきらめき
float glints(vec3 r, vec3 N, vec3 V, float s){
  float fw=length(fwidth(r))*s*32.; float vis=1.-smoothstep(.5,1.5,fw); if(vis<=0.) return 0.;
  vec3 q=fract(r*s*32.)-.5; vec4 f=textureLod(tFacet,r*s,0.); vec3 e=f.rgb*2.-1., g=normalize(N*.8+e); vec3 H=normalize(uSun+V);
  float sh=smoothstep(.34,.2,length(q-e*.12)+abs(dot(q,e.yzx))*.7); // ゆがんだ小さなかけらの形
  float a=pow(sat(dot(g,H)),160.)*10.+pow(sat(dot(g,normalize(V+vec3(.25,1.,.15)))),200.)*3.5; return a*vis*sh*step(.4,f.a);
}
vec4 gB,gC; // 中くらい・細かいノイズ。ひびと角の欠けでも使い回す（読み込みを増やさない）
void outer(vec3 r, vec3 wp, float edge, float ao, inout Surf s){
  vec3 p=r/uRad; float fw=length(fwidth(p)), nearK=1.-smoothstep(.005,.016,fw);
  vec4 a=nz(p*.13+uOff), b=nz(p*.46+uOff.yzx), c=nz(p*1.7+uOff.zxy), d=nz(p*7.7+uOff); gB=b; gC=c;
  // 地層：うねりながら重なる薄い層。やわらかい層は少しへこむ
  vec4 st=nz(vec3(p.x*.05,p.y*(uKind>1.5?.34:.78)+b.a*.03,p.z*.05)+uOff*2.+a.xyz*.02);
  vec4 ce=texture(tCell,p*(uKind<.5?3.4:3.1)+uOff+c.xyz*.05);
  float m=smoothstep(-.4,.4,a.a+b.a*.45);
  vec3 col=mix(uRA,uRB,m*.85); col=mix(col,uRC,smoothstep(-.02,.3,st.a)*(uKind<.5?.8:.5));
  float pit=smoothstep(-.3,-.7,c.a+d.a*.3+b.a*.2)*(.35+.65*nearK);
  float gr=smoothstep(-.10,.12,d.a+c.a*.25); col*=(1.+.1*b.a+.13*c.a+.1*d.a)*mix(1.,mix(.9,1.06,gr),uKind<.5?1.:.7); col*=mix(vec3(1.),vec3(.86,.79,.78),pit*.6);
  float dot_=smoothstep(.05,.0,ce.r-.1-.26*fract(ce.a*7.3))*nearK;
  s.N=bump(s.N,b.xyz*.34+c.xyz*.46+d.xyz*.42+st.xyz*vec3(.1,.5,.1),uKind<.5?.72:.5);
  float top=smoothstep(.3,.85,s.N.y+c.a*.15), shd=sat(.45-dot(s.N,uSun)*1.1);
  if(uKind<.5){ // 砂岩：桃色がかった層、石英の砂つぶ、上の面の日焼け、小さくて縁のはっきりした地衣類
    col=mix(col,{oklch(.78,.095,64)},smoothstep(.1,.4,st.r+.12*c.a)*.6);
    col=mix(col,ce.b>.45?{oklch(.93,.03,85)}:{oklch(.78,.085,58)},dot_*step(.45,ce.a)*.38);
    col=mix(col,{oklch(.89,.045,80)},top*.35);
    float lf=a.g+b.r*.35+c.a*.3+d.a*.16, lm=smoothstep(.44,.49,lf)*smoothstep(-.2,.3,s.N.y); vec3 lc=mix({oklch(.78,.085,108)},{oklch(.90,.06,96)},smoothstep(.62,.46,lf));
    col=mix(col,lc*(1.+.3*d.a+.12*c.a),lm*.85); s.rough=.88;
  } else if(uKind<1.5){ // ぬれた川の石：白とうす青のつぶ、白い石英のすじ、水のつや
    col=mix(col,ce.b>.3?{oklch(.9,.016,200)}:{oklch(.70,.02,230)},dot_*step(.55,ce.a)*.36);
    float wet=smoothstep(.5,.0,wp.y-uWater)*.75+.25; col*=mix(1.,.9,wet); s.rough=mix(.62,.2,sat(wet*(.75+.6*b.a-.3*c.a))); s.N=normalize(mix(s.N,normalize(s.N+vec3(0.,.12,0.)),wet));
    float lf=a.g+b.r*.35+c.a*.3+d.a*.16, lm=smoothstep(.32,.4,lf)*top; col=mix(col,{oklch(.66,.075,140)}*(1.+.45*d.a+.2*c.a),lm*.85); s.rough=mix(s.rough,.9,lm);
  } else { // うす紫の石：雲母の細かな光
    s.rough=.55; float mi=dot_*step(.6,ce.b); col=mix(col,{oklch(.92,.03,320)},mi*.4); col=mix(col,{oklch(.84,.05,350)},smoothstep(.15,.45,st.r)*.4); s.rough=mix(s.rough,.25,mi);
  }
  // 日かげは濁らせず、空の色を少しだけ受ける
  col*=mix(vec3(1.),uKind<.5?vec3(1.16,1.1,1.2):uKind<1.5?vec3(1.26,1.12,1.03):vec3(1.3,1.24,1.12),shd);
  // 中の色をそっと教える細い筋
  if(uLayer>=0.){ vec4 vn=nz(p*.17+uOff*3.1); float v=abs(vn.a+c.a*.03+d.a*.006)/(length(vn.rgb)+.14), w=.024+.03*sat(b.g+.3); // 傾きで割って、太さをそろえる
    float vein=(1.-smoothstep(w*.86,w,v))*smoothstep(-.08,.1,b.a*.5+a.r*.7);
    float q=v/w; vec3 pw=vec3(.88,.84,.78), sg=mix(ramp(.008).rgb,pw,.3), vc=mix(mix(sg,pw,.45*(1.-smoothstep(.0,.35,q))),mix(uRC,pw,.5),smoothstep(.45,.85,q));
    col=mix(col,vc*(1.+.16*d.a),vein*.92); s.rough=mix(s.rough,.17,vein); s.N=normalize(mix(s.N,normalize(s.N+c.xyz*.15),vein)); } // 中の石が、細くのぞいている
  s.ao=min(s.ao,1.-pit*.3); s.alb=col; s.f0=.035; s.trans=vec3(0.);
}
void inner(vec3 r, float edge, float type, inout Surf s, vec3 V){
  vec3 p=r/uRad; vec4 b=nz(p*.4+uOff), c=nz(p*1.5+uOff.yzx), d=nz(p*5.3); gB=b; gC=c;
  // しまのうねり：大きな波と、所どころの細かな震え
  float t=1.-depthOf(r)+b.a*.055+c.a*.019*(1.+b.r)+d.a*.0035*(1.+b.b); vec4 k=ramp(t);
  float t2=t+(depthOf(r)-depthOf(r-(V-s.N*dot(V,s.N)*.5)*.05*uRad))*.9+.006*c.r, haze=smoothstep(-.35,.45,b.r+c.g*.4); k=mix(k,ramp(t2),.16+.34*haze);
  float rind=smoothstep(.05,.032,t+c.a*.008); float cr=type>1.5?1.:k.a*(1.-rind);
  vec3 col=k.rgb; float lum=dot(col,vec3(.3,.6,.1));
  col=mix(col,mix(vec3(lum),col,1.35),b.g*.9); col*=1.+.16*b.b+.10*c.a+.05*d.a; // 同じ帯の中でも、濃さがゆっくり変わる
  col=max(col,vec3(0.)); col=mix(col,mix(uRA,uRB,.4)*vec3(1.02,.94,.88)*(1.+.35*c.a+.2*d.a),rind);
  // 石英の部分は粒でできている：粒ごとに向きと明るさを変える
  vec4 ce=texture(tCell,p*1.05+uOff+b.xyz*.02); vec3 fv=vec3(ce.b,ce.a,1.-1.6*abs(ce.b-ce.a))*2.-1.;
  float raw=smoothstep(-.05,.3,b.r+c.a*.45); // 割れたままのざらつき（0＝みがいた面）
  s.N=bump(s.N,b.xyz*.4+c.xyz*mix(.07,.34,raw)+d.xyz*mix(.0,.13,raw),.55*(1.-cr*.4)); s.N=normalize(s.N+fv*cr*.5);
  col*=1.+cr*(ce.b-.45)*.6; col*=mix(1.,.7,cr*smoothstep(.14,.0,ce.g));
  s.alb=col; s.rough=mix(mix(mix(.10,.36,raw),.14,cr),.85,rind); s.f0=mix(mix(.10,.05,raw),.085,cr); s.wrap=.35; s.trans=col*.9*(1.-rind);
  float g=glints(r/uRad,s.N,V,1.9)*mix(.12,1.,cr)*(1.-rind); s.emit+=g*(uSunCol*.14+uAmb[2]*.25)*mix(vec3(1.),col*1.6,.5);
}
`;

const ROCK_VS = /* glsl */ `${XF}
uniform float uBase; in float aEdge; in vec4 aId; out vec3 vR,vW,vN,vC; out float vE; flat out float vT; flat out vec4 vF;
void main(){ int row=int(uBase+aId.x+.5); vec4 a=texelFetch(tXf,ivec2(0,row),0), q=texelFetch(tXf,ivec2(1,row),0), c=texelFetch(tXf,ivec2(2,row),0);
  vec3 l=position-c.xyz; vR=position; vN=qrot(q,normal); vC=qrot(q,normalize(l+vec3(1e-5))); vW=a.xyz+qrot(q,l*a.w); vE=aEdge; vT=aId.y; vF=vec4(c.w,texelFetch(tXf,ivec2(3,row),0).yzw); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
const ROCK_FS = /* glsl */ `
in vec3 vR,vW,vN,vC; in float vE; flat in float vT; flat in vec4 vF;
${ROCK_SURF}
void main(){
  vec3 V=normalize(cameraPosition-vW), gN=normalize(vN); Surf s; s.N=gN; s.ao=1.; s.wrap=0.; s.trans=vec3(0.); s.emit=vec3(0.); s.rough=.8; s.f0=.04; s.alb=vec3(.5);
  float free=uLayer<0.?0.:step(.001,vF.x);
  if(vT<.5){ outer(vR,vW,vE,1.,s); s.alb*=1.1-.22*uCave; s.rough*=.92; } else inner(vR,vE,vT,s,V);
  // 角のまるみと小さな欠け：切り口のふちに近いほど、かけら全体の丸い向きへ寄せ、欠けは明るい粉の色に
  float w=.034*uRad*(1.+.9*gC.a+.6*gB.a), bev=(1.-smoothstep(0.,w,vE))*free; vec3 bN=normalize(mix(gN,normalize(vC),bev*.72)); s.N=normalize(bN+s.N-gN);
  float chip=(1.-smoothstep(w*.12,w*.42,vE))*free; s.alb=mix(s.alb,sqrt(max(s.alb,vec3(0.)))*.62+s.alb*.5,chip*.6); s.rough=mix(s.rough,.5,chip);
  // 地面に近い所は暗く（まわりにさえぎられる光）
  s.ao*=mix(mix(.42,.62,uCave),1.,smoothstep(-.05,.5*min(uRad,1.)+.12,vW.y-vF.w+max(s.N.y,0.)*.25));
  // ひびからもれる光：奥は明るく暖かく、縁は中の色。走る先は細い
  if(uCrack.x>0.&&vT<.5){
    float rr=distance(vR,uHit.xyz)+gB.a*.14*uRad, go=uHit.w-rr, on=smoothstep(0.,.05*uRad,go), tip=smoothstep(0.,.55*uRad,go);
    float ww=uCrack.x*mix(.22,1.,tip)*max(.2,.7+1.5*gC.a+.9*gB.r)*on; vec3 ec=mix(ramp(.008).rgb,uGlow,.35);
    float fe=clamp(fwidth(vE)*.8,2e-4,.02*uRad), we=max(ww,fe), th=ww/we; float ln=(1.-smoothstep(we*.45,we+fe*.4,vE))*th, core=(1.-smoothstep(0.,we*.7,vE))*th, hal=exp(-vE/(.0005+uCrack.x*1.2))*on*tip, far=exp(-vE/(.001+uCrack.x*3.6))*on*tip;
    vec3 warm=vec3(1.,.72,.38); s.alb=mix(s.alb,ec*.45,ln*.9); s.emit+=(ec*ln*.62+mix(warm,uGlow,.2)*core*1.25*(.3+.7*tip)+mix(ec,warm,.45)*(hal*.4+far*.16)*s.alb*1.2)*uCrack.y;
  }
  if(uWater>-50.&&vW.y<uWater){ // 水の中：深いほど赤がへって淡い青緑へ。光の網は1回の読み込みで軽く
    float dw=uWater-vW.y, k=smoothstep(0.,.06,dw), l=dw*(1.+.75/max(V.y,.22)); vec2 q=vW.xz-uSun.xz/max(uSun.y,.2)*dw;
    float n=textureLod(tCell,vec3(q*.3+gB.rg*.012+uTime*.004,uTime*.021),0.).g, ca=exp(-n*n*24.);
    s.alb=s.alb*exp(-l*vec3(.78,.17,.24))*mix(1.,.74+ca*.95,k)+vec3(.004,.02,.021)*smoothstep(0.,.5,l); s.rough=.95; s.f0=0.; s.emit*=.4; }
  s.emit+=uGlow*vF.x*step(.5,vT)*.9*smoothstep(.0,1.,vF.x);
  oC=vec4(fogged(shade(s,vW,V,bN),vW),1.);
}`;

export function rockMaterial(look) {
  const V = (a) => ({ value: new THREE.Vector3(...a) });
  return mat({
    uniforms: { tOct: { value: octTex }, uBase: { value: 0 }, uLayer: { value: -1 }, uPal: { value: 0 }, uRad: { value: 1 }, uKind: { value: look.kind }, uSc: V([1, 1, 1]), uOff: V([0, 0, 0]), uRA: V(look.a), uRB: V(look.b), uRC: V(look.c), uGlow: V([1, 0.7, 0.4]), uHit: { value: new THREE.Vector4(0, 0, 0, 0) }, uCrack: { value: new THREE.Vector2(0, 1) } },
    vs: ROCK_VS, fs: ROCK_FS,
  });
}
export const rockDepth = (u) => depthMat(`${XF} uniform float uBase; in vec4 aId; void main(){ int row=int(uBase+aId.x+.5); vec4 a=texelFetch(tXf,ivec2(0,row),0), q=texelFetch(tXf,ivec2(1,row),0), c=texelFetch(tXf,ivec2(2,row),0); gl_Position=projectionMatrix*viewMatrix*vec4(a.xyz+qrot(q,(position-c.xyz)*a.w),1.); }`, { uBase: u.uBase });

// 動かない大岩（谷のかべ・門の石）。同じ岩の計算を、世界の座標で使う
export function staticRockMaterial(look, scale = 1.6) {
  const V = (a) => ({ value: new THREE.Vector3(...a) });
  return mat({
    uniforms: { tOct: { value: octTex }, uLayer: { value: -1 }, uPal: { value: 0 }, uRad: { value: scale }, uKind: { value: look.kind }, uSc: V([1, 1, 1]), uOff: V([0.31, 0.77, 0.13]), uRA: V(look.a), uRB: V(look.b), uRC: V(look.c), uGlow: V([0, 0, 0]), uHit: { value: new THREE.Vector4() }, uCrack: { value: new THREE.Vector2() } },
    vs: 'in float aAO; out vec3 vW,vN; out float vA; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=mat3(modelMatrix)*normal; vA=aAO; gl_Position=projectionMatrix*viewMatrix*w; }',
    fs: `in vec3 vW,vN; in float vA; ${ROCK_SURF}
    void main(){ vec3 V=normalize(cameraPosition-vW), gN=normalize(vN); Surf s; s.N=gN; s.ao=1.; s.wrap=0.; s.trans=vec3(0.); s.emit=vec3(0.); s.rough=.85; s.f0=.03; s.alb=vec3(.5);
      outer(vW,vW,1.,1.,s); s.ao*=vA*mix(1.,aoAt(vW),smoothstep(.6,.0,abs(gN.y-1.))); oC=vec4(fogged(shade(s,vW,V,gN),vW),1.); }`,
  });
}
export const staticDepth = (side) => depthMat('void main(){ gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }', {}, side);

// ---- 水晶（空洞の内側に生えるもの・ほらあなの壁のもの）
export function crystalGeometry(tip = 0.32) {
  const p = [], n = [], h = [], ring = (r, y, t) => Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * 6.283185 + t; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
  const A = ring(0.86, 0, 0), B = ring(1, 1 - tip, 0.0), T = [0.12, 1, 0.06];
  const face = (...v) => { const [a, b, c] = v, u = b.map((q, i) => q - a[i]), w = c.map((q, i) => q - a[i]); const m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...m) || 1; for (let i = 1; i < v.length - 1; i++) for (const q of [v[0], v[i], v[i + 1]]) { p.push(...q); n.push(m[0] / l, m[1] / l, m[2] / l); h.push(q[1]); } };
  for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; face(A[i], B[i], B[j], A[j]); face(B[i], T, B[j]); }
  return { p: new Float32Array(p), n: new Float32Array(n) };
}
const CRY_FS = /* glsl */ `
in vec3 vW,vN,vL; in vec3 vCol; in float vG;
void main(){
  vec3 V=normalize(cameraPosition-vW), N0=normalize(vN), N=N0; float h=vL.y, ang=atan(vL.z,vL.x)*.9549297, fa=fract(ang)-.5; // 6つの面それぞれの中での横の位置（-.5〜.5）
  vec4 a=nz(vL*vec3(.16,.045,.16)+vCol*3.), b=nz(vL*vec3(.5,1.6,.5)+vCol*5.);
  N=bump(N,a.xyz+vec3(0.,b.g*.5,0.),.09); // 柱の面に横すじ
  float fw=length(fwidth(vL.xz))/max(length(vL.xz),.12), rim=(1.-smoothstep(.0,.03+fw,.5-abs(fa)))*(1.-smoothstep(.08,.35,fw));
  float lum=dot(vCol,vec3(.3,.6,.1)), veil=smoothstep(.1,.55,a.a+b.a*.35+(.45-h)*.5);
  vec3 milk=mix(vec3(lum),vCol,.5)*.6+.26, deep=vCol*mix(vec3(1.),vCol/max(lum,.05),.55)*.92, tint=mix(deep,milk,sat(veil*.45+smoothstep(.42,-.05,h)*.7));
  vec3 sun=sunAt(vW,N0); float nl=sat(dot(N,uSun)*.6+.4), nv=sat(dot(N,V));
  vec3 R=reflect(-V,N), T=refract(-V,N,.66); float F=.045+.955*pow(1.-nv,5.);
  // 中へ入った光は、向こうがわの面でもう一度折れる
  vec3 bk=normalize(-N0+(fract(vCol*37.+floor(ang)*.37+.13)-.5)*1.1), I2=dot(T,bk)>.45?normalize(T+vec3(0.,.1,0.)):reflect(T,-bk);
  vec3 bent=envAt(I2,.16); float facet=pow(sat(dot(N,normalize(uSun+V))),110.)*8.;
  float dpt=mix(.42,1.08,smoothstep(-.05,.6,h));
  vec3 c=tint*(sun*nl*nl*.13+ambient(N)*.4)*dpt+mix(tint,deep,.6)*bent*.72*dpt+envAt(R,.05)*F*1.3+sun*facet*.36+sun*deep*pow(sat(dot(-V,uSun)),4.)*.55;
  c+=(ambient(N)*.2+sun*.05)*mix(tint,vec3(1.),.4)*rim*dpt; // 稜線の細い光
  c+=deep*vG*(.6+1.2*h);
  for(int i=0;i<4;i++){ vec3 l=uPt[i].xyz-vW; float q=dot(l,l); l*=inversesqrt(q); c+=uPtC[i]/(q+uPt[i].w)*tint*(sat(dot(N,l)*.5+.5)*.3+pow(sat(dot(N,normalize(l+V))),80.)*1.5); }
  oC=vec4(fogged(c,vW),1.);
}`;
// 破片にくっついて動く水晶
export function druseMaterial(u) {
  return mat({
    uniforms: { uBase: u.uBase, uGlowC: { value: 0 } },
    vs: `${XF} uniform float uBase,uGlowC; in vec3 iPos,iDir,iCol; in vec4 iS; out vec3 vW,vN,vL,vCol; out float vG;
    void main(){ int row=int(uBase+iS.x+.5); vec4 a=texelFetch(tXf,ivec2(0,row),0), q=texelFetch(tXf,ivec2(1,row),0), c=texelFetch(tXf,ivec2(2,row),0);
      vec3 y=iDir, x=normalize(cross(abs(y.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),y)), z=cross(x,y); float s=sin(iS.w),k=cos(iS.w); vec3 X=x*k+z*s, Z=z*k-x*s;
      vec3 l=iPos+(X*position.x+Z*position.z)*iS.y+y*(position.y*iS.z-.12*iS.z); vL=position; vCol=iCol; vG=c.w*.5+uGlowC; vN=qrot(q,normalize(X*normal.x*iS.z+Z*normal.z*iS.z+y*normal.y*iS.y));
      vW=a.xyz+qrot(q,(l-c.xyz)*a.w); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
    fs: CRY_FS,
  });
}
// 壁や床に生えた、動かない水晶（iG = 目ざめの明るさ）
const WCRY = `in vec3 iPos,iDir,iCol; in vec4 iS; out vec3 vW,vN,vL,vCol; out float vG; uniform vec4 uWake;
    void main(){ vec3 y=iDir, x=normalize(cross(abs(y.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),y)), z=cross(x,y); float s=sin(iS.w),k=cos(iS.w); vec3 X=x*k+z*s, Z=z*k-x*s;
      float d=distance(iPos,uWake.xyz), wk=smoothstep(uWake.w,uWake.w-2.5,d), pul=exp(-abs(uWake.w-1.2-d)*1.1)*step(.01,uWake.w); float g=mix(.55,1.,iS.x)*(1.+pul*.1);
      vW=iPos+((X*position.x+Z*position.z)*iS.y+y*position.y*iS.z)*g; vL=position; vCol=iCol; vG=wk*.16+pul*1.1; vN=normalize(X*normal.x*iS.z+Z*normal.z*iS.z+y*normal.y*iS.y); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
export const wallCrystalMaterial = () => mat({ uniforms: { uWake: { value: new THREE.Vector4(0, 0, 0, 0) } }, vs: WCRY, fs: CRY_FS });
export const wallCrystalDepth = (u) => depthMat(WCRY, u, THREE.FrontSide, 'in vec3 vW,vN,vL,vCol; in float vG; void main(){}');
export function instanced(base, attrs, count) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(base.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(base.n, 3));
  if (base.i) g.setIndex(new THREE.BufferAttribute(base.i, 1));
  for (const k in attrs) g.setAttribute(k, new THREE.InstancedBufferAttribute(attrs[k][0], attrs[k][1]));
  g.instanceCount = count; return g;
}
