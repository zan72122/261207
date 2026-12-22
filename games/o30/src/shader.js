// 性質 → 見た目。すべての「もの」が、このただ1つのシェーダーを通る。
import { DataTexture, MeshStandardMaterial, MeshLambertMaterial, MeshDepthMaterial, RGBADepthPacking, Vector4, Vector3, Color, DoubleSide, FrontSide, ShaderMaterial, InstancedBufferGeometry, InstancedBufferAttribute, BufferGeometry, BufferAttribute } from 'three';

const WHITE = new DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); WHITE.needsUpdate = true;
export const NGL = 6; // 光る「もの」が周りを照らす数
export const G = { // 全体で共有する値
  uT: { value: 0 }, uBeat: { value: 0 },
  uGp: { value: Array.from({ length: NGL }, () => new Vector4()) }, uGc: { value: Array.from({ length: NGL }, () => new Vector3()) }
};

export const NOISE = /* glsl */`
float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
vec3 h33(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec3 rainbow(float t){ return pow(clamp(.62+.42*cos(6.2832*(t+vec3(0.,.67,.33))),0.,1.),vec3(1.6)); }
`;

// 体のゆれ・のび・溶け。部品も毛も花も同じ式で動くので、どの性質とも食い違わない
export const DEFORM = /* glsl */`
uniform float uT; uniform float uBeat;
uniform vec4 uA0,uA1,uB0,uB1,uC0,uC1; // A:光 きら 冷 熱 / B:毛 透 蜜 柔 / C:甘 虹 濡 -
uniform vec4 uHit;                    // 薬が当たった所と、広がった半径
uniform vec4 uSq,uSw,uRp,uWag,uKo;    // 変形
vec3 deform(vec3 p,float wag){
  float H=uSw.z, h=(p.y-uSw.w)/H;
  p.x+=(sin(uWag.y+p.y*2.)*uWag.x+uWag.z)*wag; p.z+=cos(uWag.y*.73+p.x*3.)*uWag.x*.45*wag;
  // 平たいもの（じゅうたん）は布のように波うつ
  p.y+=uKo.x*(sin(p.x*3.1-uT*2.6)*.5+sin(p.z*4.3+p.x*1.7-uT*2.1)*.35);
  float j=uRp.w;
  vec3 pj=p*uKo.y;
  p+=j*vec3(sin(pj.y*7.+uT*7.3)+.5*sin(pj.z*6.-uT*9.1),.7*sin(pj.x*6.+pj.z*5.+uT*8.3),cos(pj.y*6.5+uT*6.7))*min(1.,abs(h)*3.+.15);
  float rd=length(p-uHit.xyz); p+=normalize(p-uHit.xyz+vec3(0.,1e-3,0.))*uRp.x*sin(rd*uRp.z-uRp.y)*exp(-rd*1.6)*min(1.,abs(h)*4.+.1);
  float sy=uSq.x, sx=inversesqrt(max(sy,.25)), hc=clamp(h,0.,1.);
  p.y=uSw.w+(p.y-uSw.w)*sy; p.xz*=mix(1.,sx,.85)*(1.+(1.-sy)*.55*sin(hc*3.1416));
  p.xz*=1.+uWag.w*.42*exp(-hc*6.);
  float a=h*abs(h); p.x+=uSq.y*a+uSw.x*sin(3.1416*h); p.z+=uSq.z*a+uSw.y*sin(3.1416*h);
  float tw=uSq.w*h, c=cos(tw), s=sin(tw); p.xz=mat2(c,-s,s,c)*p.xz;
  return p;
}
vec3 deformN(vec3 p,vec3 n,float wag,vec3 P){
  vec3 t=normalize(abs(n.y)<.9?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))), b=cross(n,t); const float e=.012;
  return normalize(cross(deform(p+t*e,wag)-P,deform(p+b*e,wag)-P)+n*1e-5);
}
float frontK(vec3 p){ return 1.-smoothstep(uHit.w-.16,uHit.w,distance(p,uHit.xyz)); }
`;

const COAT = /* glsl */`
// 上から垂れてくる層（蜜・クリーム・雪）。長さは性質の強さ、形は共通
float coatLen(vec3 p,float L,float f){ return L*(.3+.95*vn(vec3(p.x*f,L*1.7,p.z*f))); }
float coat(float top,vec3 p,float L,float f){ if(L<.004||top>L*1.3+.03) return 0.; return smoothstep(0.,.022,coatLen(p,L,f)-top); }
`;

const VHEAD = NOISE + DEFORM + COAT + /* glsl */`
attribute vec4 acol,aux,det,pa0,pa1; attribute float top;
varying vec3 vO,vON,vWp; varying vec4 vCol,vAux,vDet,vPa,vA,vB,vC; varying float vTop,vK;
`;
const VNORM = /* glsl */`
float kf=frontK(position); vK=kf;
vA=mix(uA0,uA1,kf); vB=mix(uB0,uB1,kf); vC=mix(uC0,uC1,kf); vPa=mix(pa0,pa1,kf);
vO=position; vON=normal; vCol=vec4(acol.rgb*acol.rgb,acol.a); vAux=aux; vDet=det; vTop=top;
vec3 dP=deform(position,aux.w); vec3 objectNormal=deformN(position,normal,aux.w,dP);
float th=uKo.z;
dP+=objectNormal*th*(coat(top,position,vB.z*.75,13.)*.9*smoothstep(0.,.2,vB.z)+coat(top,position,vC.x*.17,17.)*1.15+coat(top,position,vA.z*.10,11.)*(.5+.9*max(0.,normal.y)));
`;

const FHEAD = NOISE + COAT + /* glsl */`
uniform float uT,uBeat; uniform vec4 uHit,uKo,uPc,uLit,uDk; uniform sampler2D uDec; uniform vec4 uGp[${NGL}]; uniform vec3 uGc[${NGL}];
varying vec3 vO,vON,vWp; varying vec4 vCol,vAux,vDet,vPa,vA,vB,vC; varying float vTop,vK;
float gRough,gMetal,gGel,gFres; vec3 gEmit; float gAlpha,gBump;
`;
// ここが「重ねがけ」の重なり順：もとの色 → 薬の色 → 虹 → 霜 → 蜜 → クリーム → 雪 → 光
export const LAYERS = /* glsl */`
vec3 bodyColor(vec3 p,vec3 on,out float coatG,out float icing,out float snowM){
  vec3 c=vCol.rgb; float lum=dot(c,vec3(.3,.6,.1));
  // 描いた柄（じゅうたん・ポット・水さし）
  if(vDet.w>.02){ vec2 uv=uDk.x<.5?p.xz/uDk.yz+.5:vec2(atan(p.z,p.x)*.1591549+.5,(p.y-uDk.y)/uDk.z); vec4 d=texture2D(uDec,uv); c=mix(c,d.rgb*d.rgb/max(d.a,.001)/max(d.a,.001),d.a*smoothstep(.3,.7,vDet.w)); lum=dot(c,vec3(.3,.6,.1)); }
  // 木目・布目
  if(vDet.x>.02){ float gy=smoothstep(.45,.8,abs(on.y)); float gr=mix(vn(p*vec3(46.,5.,46.)),vn(p*vec3(5.,40.,46.)),gy), gr2=vn(p*vec3(9.,3.,9.)); c*=mix(1.,.74+.36*gr+.16*gr2,vDet.x); }
  if(vDet.y>.02) c*=mix(1.,.86+.24*vn(p*170.),vDet.y*.8);
  // 薬の色：もとの明るさの差を残して染める
  vec3 pc=vPa.rgb*vPa.rgb;
  if(vPa.a>.01){ float a=vPa.a*(.72+.4*vn(p*uKo.w*5.+3.)); c=mix(c,pc*(.58+.85*sqrt(lum)),clamp(a,0.,.93)); }
  if(vC.y>.01){ vec3 rb=rainbow(dot(p,vec3(.35,.8,.3))*uKo.w*.9+uT*.06); c=mix(c,rb*(.45+.7*sqrt(lum)),clamp(vC.y*.95,0.,.9)); }
  if(vA.z>.01) c=mix(c,mix(c*vec3(.75,.95,1.12)+vec3(.05,.14,.24),vec3(.72,.92,1.),.4*vn(p*24.*uKo.w)),vA.z*.62);
  if(vC.w>.02){ vec3 w=p*uKo.w; w+=.03*vec3(vn(w*31.),vn(w*29.+5.),vn(w*33.+9.)); float sp=vn(w*95.)*.5+vn(w.zxy*61.+3.)*.5, sp2=vn(w*17.+4.), cr=abs(vn(w*4.4)-.5); vec3 st=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.6)*(.78+.42*smoothstep(.3,.7,sp))*(.82+.3*sp2); st*=mix(.5,1.,smoothstep(.0,.022,cr)); c=mix(c,st,min(1.,vC.w*1.25)); }
  coatG=coat(vTop,p,vB.z*.75,13.)*smoothstep(0.,.12,vB.z);
  vec3 gc=mix(c*.4+pc*.75,pc*1.05,step(.02,vPa.a)); c=mix(c,gc,coatG*.92);
  icing=coat(vTop,p,vC.x*.17,17.);
  vec3 ic=mix(vec3(1.,.93,.86),pc,.22*step(.05,vPa.a)); c=mix(c,ic,icing);
  // 砂糖つぶ
  if(icing>.01){ vec3 q=p*21.*uKo.w, id=floor(q), o=h33(id); float d=length((fract(q)-.28-.44*o)*vec3(1.,1.,1.));
  float dots=(1.-smoothstep(.19,.23,d))*step(.3,o.x)*icing*smoothstep(.1,.4,vC.x); c=mix(c,rainbow(o.y)*rainbow(o.y),dots); }
  snowM=0.; if(vA.z>.05){ snowM=max(coat(vTop,p,vA.z*.10,11.),smoothstep(.35,.75,on.y+.25*vn(p*20.)-.1)*vA.z); snowM*=smoothstep(.06,.3,vA.z); }
  c=mix(c,vec3(.86,.94,1.),snowM*.94);
  return c;
}
`;
const FCOLOR = /* glsl */`
vec3 p=vO,on=normalize(vON); float coatG,icing,snowM;
vec3 cc=bodyColor(p,on,coatG,icing,snowM);
vec3 pcol=mix(cc,vPa.rgb*vPa.rgb,smoothstep(0.,.3,vPa.a)*.75);
float ao=vCol.a; diffuseColor.rgb=cc*mix(vec3(1.),mix(vec3(.42,.34,.52),vec3(1.),ao),.85);
gGel=max(vDet.z,vB.w*.85); gMetal=vAux.y*(1.-max(coatG,max(icing,snowM)))*(1.-.6*vPa.a);
gRough=mix(vAux.x,.82,min(1.,vC.w*1.2)); gMetal*=1.-min(1.,vC.w*1.2); gRough=mix(gRough,.16,vB.w*.8); gRough=mix(gRough,.1,vC.z); gRough=mix(gRough,.09,coatG); gRough=mix(gRough,.5,icing); gRough=mix(gRough,.18,vA.z*.4); gRough=mix(gRough,.85,snowM);
gBump=(1.-coatG)*(1.-icing);
`;
const FNORM = /* glsl */`
{ // 細かな凹凸（木目・布・雪・霜）
  float am=vDet.x*.0016*gBump+vDet.y*.0010*gBump+snowM*.004; vec3 q=vO*(snowM>.5?60.:90.); q.y*=mix(1.,.15,vDet.x);
  if(am>.0001){ float e=.35; float n0=vn(q); vec3 g=vec3(vn(q+vec3(e,0,0))-n0,vn(q+vec3(0,e,0))-n0,vn(q+vec3(0,0,e))-n0)/e*90.*am; normal=normalize(normal-(viewMatrix*vec4(g-dot(g,vON)*vON,0.)).xyz*2.2); }
}
`;
const FEMIT = /* glsl */`
vec3 V=normalize(vViewPosition); float ndv=saturate(dot(normal,V)); gFres=pow(1.-ndv,3.);
gEmit=vec3(0.);
vec3 satc=pcol/max(.12,max(pcol.r,max(pcol.g,pcol.b)));
float pulse=.82+.18*sin(uT*1.9+vO.y*3.);
gEmit+=satc*satc*vA.x*(.34+.5*(1.-ndv)+.3*gGel)*pulse*1.1;
gEmit+=vCol.rgb*vCol.rgb*vAux.z*uLit.x*(1.+.12*sin(uT*9.+vO.y*20.)*uLit.y)*.62;
// あたたかさ：下からゆらゆらと赤く
if(vA.w>.01){ float hy=clamp(vO.y*uLit.z,0.,1.); float em=vn(vec3(vO.x*7.*uKo.w,vO.y*6.*uKo.w-uT*1.1,vO.z*7.*uKo.w));
gEmit+=mix(vec3(1.,.13,.03),vec3(1.,.48,.10),em)*vA.w*(1.-snowM)*(smoothstep(1.05,.0,hy)*1.25+.22)*(.22+1.25*em*em)*1.15; }
// きらきら：向きによって瞬く小さな粒
if(vA.y>.02||snowM>.1){ float sp=0.; for(int i=0;i<2;i++){ vec3 q=vO*(i==0?44.:23.)*uKo.w+float(i)*7.; vec3 id=floor(q),o=h33(id); float d=length(fract(q)-.5-.3*(o-.5));
  float tw=pow(max(0.,sin(o.x*6.28+uT*(1.2+2.4*o.y)+dot(V,o-.5)*26.)),14.); sp+=smoothstep(.32,.0,d)*tw*step(.45,o.z)*(i==0?1.:1.5); }
  gEmit+=mix(vec3(1.,.95,.82),satc,.35)*sp*(vA.y*4.2+snowM*.9); }
// ゼリー・すきとおり：ふちが明るく、内側に光がたまる
gEmit+=cc*gGel*(.10+.30*(1.-ndv)*(1.-ndv)+.12*saturate(dot(normal,vec3(.2,.2,-.9))*.5+.5));
gEmit+=mix(vec3(.75,.9,1.),rainbow(ndv*1.4+vO.y*1.5+uT*.05),.55)*gFres*vB.y*.55;
gEmit+=vec3(.55,.85,1.)*gFres*vA.z*.35;
// 薬が広がっていく縁の光
float ring=smoothstep(uHit.w-.20,uHit.w-.02,distance(vO,uHit.xyz))*vK*step(uHit.w,uPc.w); gEmit+=(uPc.rgb*1.1+.25)*ring*1.5;
// 近くの光るものに照らされる
for(int i=0;i<${NGL};i++){ vec3 L=uGp[i].xyz-vWp; float d2=dot(L,L); if(uGp[i].w>.001){ float w=saturate(dot(normal,(viewMatrix*vec4(L,0.)).xyz)*inversesqrt(d2+1e-4)*.6+.4); gEmit+=diffuseColor.rgb*uGc[i]*w*uGp[i].w/(.22+d2*1.5)*smoothstep(.02,.12,d2)*(1.-.75*vA.x); } }
totalEmissiveRadiance=gEmit;
`;

const std = `#include <common>`;
function patch(sh, u, frag = true) {
  Object.assign(sh.uniforms, u, G);
  sh.vertexShader = sh.vertexShader.replace(std, std + VHEAD).replace('#include <beginnormal_vertex>', VNORM).replace('#include <begin_vertex>', 'vec3 transformed=dP;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
  if (!frag) return;
  sh.fragmentShader = sh.fragmentShader.replace(std, std + FHEAD + LAYERS)
    .replace('#include <color_fragment>', FCOLOR)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(gRough,.04,1.);')
    .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gMetal;')
    .replace('#include <normal_fragment_maps>', FNORM)
    .replace('#include <emissivemap_fragment>', FEMIT)
    .replace('#include <opaque_fragment>', `
      #ifdef OPAQUE
      diffuseColor.a=1.;
      #else
      float solid=max(max(coatG*.75,icing*.95),max(snowM*.9,vDet.x*0.)); float cl=vB.y*(1.-solid);
      diffuseColor.a=clamp(mix(1.,.10+.75*gFres+.5*dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.5)),cl)+vAux.z*.3,0.,1.);
      outgoingLight+=diffuseColor.rgb*.12*cl;
      #endif
      outgoingLight=clamp(outgoingLight,vec3(0.),vec3(6.)); { float l=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); if(l>1.05) outgoingLight*=(1.05+(l-1.05)*.36)/l; } // 白飛びと、縁に出る光の点を防ぐ
      #include <opaque_fragment>`);
}

export function thingUniforms() {
  const v = (...a) => ({ value: new Vector4(...a) });
  return { uA0: v(), uA1: v(), uB0: v(), uB1: v(), uC0: v(), uC1: v(), uHit: v(0, 0, 0, 99), uSq: v(1, 0, 0, 0), uSw: v(0, 0, 1, 0), uRp: v(0, 0, 9, 0), uWag: v(0, 0, 0, 0), uKo: v(0, 1, 0.02, 1), uPc: v(1, 1, 1, 0), uLit: v(0, 0, 1, 0), uDk: v(0, 1, 1, 0), uDec: { value: WHITE } };
}
export function thingMaterial(u) {
  const m = new MeshStandardMaterial({ roughness: 0.6, metalness: 0 });
  m.onBeforeCompile = sh => patch(sh, u); m.customProgramCacheKey = () => 'thing'; return m;
}
export function depthMaterial(u) {
  const m = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u, G);
    sh.vertexShader = sh.vertexShader.replace(std, std + VHEAD).replace('#include <begin_vertex>', VNORM + 'vec3 transformed=dP;');
    // すきとおるほど影もうすくなる
    sh.fragmentShader = sh.fragmentShader.replace(std, std + '\nvarying vec4 vB;\nfloat bay(vec2 p){return fract(52.98*fract(dot(floor(p),vec2(.0671,.00584))));}').replace('#include <map_fragment>', 'if(vB.y*.8>bay(gl_FragCoord.xy)) discard;');
  };
  m.customProgramCacheKey = () => 'thingd'; return m;
}
// 先に奥行きだけ描く（すきとおった時に、内側の面が重なって見えないように）
export function prepassMaterial(u) {
  const m = new MeshDepthMaterial(); m.colorWrite = false;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u, G); sh.vertexShader = sh.vertexShader.replace(std, std + VHEAD).replace('#include <begin_vertex>', VNORM + 'vec3 transformed=dP;'); };
  m.customProgramCacheKey = () => 'thingp'; return m;
}

// ---- ふわふわ：同じ皮を何枚も重ねて毛にする ----
export function furGeometry(geo, layers) {
  const g = new InstancedBufferGeometry(); g.index = geo.index;
  for (const k of ['position', 'normal', 'acol', 'aux', 'det', 'top', 'pa0', 'pa1']) g.setAttribute(k, geo.attributes[k]);
  g.instanceCount = layers; g.boundingSphere = geo.boundingSphere.clone(); g.boundingSphere.radius += 0.3; return g;
}
export function furMaterial(u, fu) {
  const m = new MeshLambertMaterial({});
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u, G, fu);
    sh.vertexShader = sh.vertexShader.replace(std, std + VHEAD + 'uniform vec4 uFur; varying float vL; varying float vBare;').replace('#include <beginnormal_vertex>', VNORM + `
      vL=(float(gl_InstanceID)+1.)/uFur.x; float len=uFur.y*smoothstep(0.,.6,vB.x); vBare=max(aux.y,aux.z*.6);
      vec3 wind=vec3(sin(uT*1.7+position.y*6.+position.x*4.),0.,cos(uT*1.3+position.x*5.))*.16+vec3(uFur.z,-.42,uFur.w);
      dP+=(objectNormal+wind*vL*vL*(.9+uB1.z))*len*vL*(1.-vBare);`)
      .replace('#include <begin_vertex>', 'vec3 transformed=dP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace(std, std + FHEAD + LAYERS + '\nvarying float vL; varying float vBare; uniform vec4 uFur;').replace('#include <color_fragment>', `
      if(vB.x<.02||vBare>.5) discard;
      vec3 q=mat3(.68,-.51,.53,.61,.79,-.02,-.41,.34,.85)*vO*uLit.w+.35*vec3(vn(vO*uLit.w*.31),vn(vO*uLit.w*.27+7.),0.); vec3 id=floor(q),o=h33(id); float d=length(fract(q)-.5-.5*(o-.5));
      if(d>.62*(1.-vL*.82)*(.75+.5*o.x) || o.y<vL*.55 || (vB.y>.05&&o.z<vB.y*.75)) discard;
      vec3 on=normalize(vON); float cg,ic,sn; vec3 cc=bodyColor(vO,on,cg,ic,sn);
      float ao=vCol.a; float shr=smoothstep(.05,.45,vB.x); diffuseColor.rgb=cc*mix(1.,.42+.72*vL,.25+.75*shr)*mix(1.,.88+.24*o.x,shr)*mix(vec3(.5,.42,.6),vec3(1.),ao);`)
      .replace('#include <emissivemap_fragment>', `
      vec3 V=normalize(vViewPosition); float ndv=saturate(dot(normal,V)); vec3 pcol=mix(cc,vPa.rgb*vPa.rgb,smoothstep(0.,.3,vPa.a)*.7); vec3 satc=pcol/max(.12,max(pcol.r,max(pcol.g,pcol.b)));
      vec3 ge=cc*(1.-ndv)*(1.-ndv)*.35*vL+satc*vA.x*(.25+.75*vL)*.9; ge+=mix(vec3(1.,.3,.08),vec3(1.,.7,.2),vL)*vA.w*.4*vL;
      if(vA.y>.02){ float tw=pow(max(0.,sin(o.x*6.28+uT*(1.+2.5*o.y)+dot(V,o-.5)*20.)),18.); ge+=vec3(1.,.95,.85)*tw*vA.y*3.*step(.6,vL); }
      for(int i=0;i<${NGL};i++){ vec3 L=uGp[i].xyz-vWp; float d2=dot(L,L); if(uGp[i].w>.001) ge+=diffuseColor.rgb*uGc[i]*.7*uGp[i].w/(.22+d2*1.5)*smoothstep(.02,.12,d2); }
      totalEmissiveRadiance=ge;`);
  };
  m.customProgramCacheKey = () => 'fur'; return m;
}

// ---- 体に生えるもの（花・氷・しずく）：体の表面の点に、同じ変形でついていく ----
export function decorGeometry(base, anchors, n) {
  const g = new InstancedBufferGeometry(); g.index = base.index;
  for (const k in base.attributes) g.setAttribute(k, base.attributes[k]);
  g.setAttribute('aP', new InstancedBufferAttribute(anchors.p, 3)); g.setAttribute('aN', new InstancedBufferAttribute(anchors.n, 3)); g.setAttribute('aS', new InstancedBufferAttribute(anchors.s, 4));
  g.instanceCount = n; return g;
}
const DECO_V = kind => /* glsl */`
vec3 aw=deform(aP,aS.w); vec3 an=deformN(aP,aN,aS.w,aw); float kf=frontK(aP); vA=mix(uA0,uA1,kf); vB=mix(uB0,uB1,kf); vC=mix(uC0,uC1,kf); vS=aS; vLp=position; vCol=acol;
float grow=${kind === 'flower' ? 'smoothstep(aS.x*.75,aS.x*.75+.25,mix(uDe.x,uDe.y,kf))' : kind === 'ice' ? 'smoothstep(aS.x*.8,aS.x*.8+.2,mix(uDe.x,uDe.y,kf))' : 'smoothstep(aS.x*.8,aS.x*.8+.2,mix(uDe.x,uDe.y,kf))'};
vec3 ax=an; float ph=aS.y*6.2832; vec3 l=position;
${kind === 'flower' ? 'ax=normalize(an+vec3(sin(uT*1.4+ph),0.,cos(uT*1.1+ph))*.16); float op=.86+.14*sin(uT*1.2+ph*3.); l.xz*=op; l*=uDe.z*(.6+.75*aS.z);'
    : kind === 'ice' ? 'ax=normalize(an+(h33(vec3(aS.xyz*91.))-.5)*.7); l*=uDe.z*(.45+1.0*aS.z); l.y*=1.+aS.y;'
    : `ax=vec3(0.,1.,0.); float cyc=fract(uT*(.10+.10*aS.y)*uDe.w+aS.z*7.); float st=smoothstep(0.,.62,cyc), fall=max(0.,cyc-.72)/.28; l*=uDe.z*(.5+.7*aS.z)*(.35+.65*st)*(1.-smoothstep(.55,1.,fall)); l.y=l.y<0.?l.y*(1.+2.2*st*(1.-fall)):l.y*(1.+fall*0.); l.y-=fall*fall*.55/max(.3,uDe.w);`}
vec3 tx=normalize(abs(ax.y)<.95?cross(vec3(0,1,0),ax):vec3(1,0,0)), tz=cross(tx,ax); float cs=cos(ph),sn=sin(ph); vec3 x2=tx*cs+tz*sn, z2=tz*cs-tx*sn;
vec3 dP=aw+an*uDe2.x*.6+(x2*l.x+ax*l.y+z2*l.z)*grow/uDe2.y; vec3 objectNormal=normalize(x2*normal.x+ax*normal.y+z2*normal.z);
`;
export function decorMaterial(u, du, kind) {
  const m = new MeshStandardMaterial({ roughness: kind === 'flower' ? 0.6 : 0.06, metalness: 0, side: DoubleSide, transparent: kind === 'ice', emissive: 0x000000 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u, G, du);
    sh.vertexShader = sh.vertexShader.replace(std, std + NOISE + DEFORM + 'attribute vec3 aP,aN; attribute vec4 aS; attribute vec3 acol; uniform vec4 uDe,uDe2; varying vec4 vA,vB,vC,vS; varying vec3 vCol,vLp;')
      .replace('#include <beginnormal_vertex>', DECO_V(kind)).replace('#include <begin_vertex>', 'vec3 transformed=dP;');
    sh.fragmentShader = sh.fragmentShader.replace(std, std + NOISE + 'uniform float uT; uniform vec4 uPc,uDc; varying vec4 vA,vB,vC,vS; varying vec3 vCol,vLp;')
      .replace('#include <color_fragment>', kind === 'flower' ? `
        vec3 pet=mix(uDc.rgb,rainbow(vS.y),clamp(.42+vC.y,0.,1.)); pet=mix(pet*pet,vec3(1.),.05+.12*vS.z); pet=mix(pet,vec3(.72,.92,1.),vA.z*.75);
        diffuseColor.rgb=vCol.b>.9&&vCol.r>.9?pet*(.62+.5*length(vLp.xz)):vCol; float rr=vCol.b>.9?1.:0.;`
        : kind === 'ice' ? 'diffuseColor.rgb=mix(vec3(.62,.86,1.),uDc.rgb,.22); diffuseColor.a=.78;' : 'diffuseColor.rgb=uDc.rgb;')
      .replace('#include <emissivemap_fragment>', `
        vec3 V=normalize(vViewPosition); float ndv=saturate(abs(dot(normal,V))); ${kind === 'flower' ? 'totalEmissiveRadiance=diffuseColor.rgb*(.12+vA.x*1.1)+vec3(1.,.6,.3)*vA.w*.12;' : 'totalEmissiveRadiance=diffuseColor.rgb*(.22+.5*pow(1.-ndv,2.)+vA.x*.9);'}
        if(vA.y>.05){ totalEmissiveRadiance+=vec3(1.,.95,.8)*vA.y*1.4*pow(max(0.,sin(uT*2.+vS.y*40.)),12.); }`);
  };
  m.customProgramCacheKey = () => 'deco' + kind; return m;
}

// ---- 目：いのちを持つと、どんな「もの」にもひらく ----
export const eyeMaterial = () => new ShaderMaterial({
  uniforms: { uLook: { value: new Vector3() }, uBlink: { value: 0 }, uJoy: { value: 0 }, uTone: { value: new Color(0.16, 0.09, 0.2) }, uL: { value: 1 } },
  vertexShader: `varying vec3 vP; varying vec3 vN; void main(){ vP=position; vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `varying vec3 vP; varying vec3 vN; uniform vec3 uLook,uTone; uniform float uBlink,uJoy,uL;
  void main(){ vec2 p=vP.xy; vec3 c=vec3(.98,.96,.95)*(.72+.28*vN.z);
    vec2 q=p-uLook.xy*.3; float r=length(q*vec2(1.,.92)); float ir=smoothstep(.76,.70,r);
    vec3 iris=mix(uTone*1.0,uTone*3.4+vec3(.10,.06,.14),smoothstep(-.1,-.75,q.y)*smoothstep(.2,.7,r)); c=mix(c,iris,ir);
    float hi=smoothstep(.27,.22,length(q-vec2(-.24,.30))); float h2=smoothstep(.14,.10,length(q-vec2(.26,-.26))); c=mix(c,vec3(2.0),max(hi,h2*.75)*step(vP.z,2.));
    c*=uL; float lid=uBlink*2.1-1.05; float up=smoothstep(1.02-lid*0.-uBlink*1.15-.03,1.02-uBlink*1.15+.03,p.y+ (p.x*p.x)*.25*uBlink), lo=smoothstep(-1.02+uJoy*.62+.03,-1.02+uJoy*.62-.03,p.y-(1.-p.x*p.x)*.28*uJoy);
    if(max(up,lo)>.5) discard; float edge=smoothstep(1.02-uBlink*1.15-.17,1.02-uBlink*1.15-.05,p.y+(p.x*p.x)*.25*uBlink); c=mix(c,uTone*.7,edge*smoothstep(.0,.12,uBlink+.12));
    gl_FragColor=vec4(c,1.); }`
});
