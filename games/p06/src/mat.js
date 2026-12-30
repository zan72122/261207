// 材質。建材16種を配列テクスチャ1組にまとめ、町のほぼすべてを1つの材質で描く
import * as THREE from 'three'; import {U,patch} from './gfx.js'; import {TILE} from './geo.js'; import {sprig,blossom} from './leaves.js';
async function img(u){ const i=new Image(); i.src=u; await i.decode(); return i; }
// 画像を1層ずつ小さな canvas に写して画素を取り出す（iPad の canvas 面積上限を超えないため）
export async function loadSet(base,name,size,L,ch,aniso){ const nf=Math.ceil(L/ch),fs=await Promise.all(Array.from({length:nf*2},(_,i)=>img(`${base}${name}_${i%2?'n':'a'}${i>>1}.webp`))); const N0=L; if(name==='build')L+=2; const A=new Uint8Array(size*size*4*L),o=new Uint8Array(size*size*4*L),W=size*4; const cv=(w,h)=>{ const c=document.createElement('canvas'); c.width=w;c.height=h; return c.getContext('2d',{willReadFrequently:true}); }; const xa=cv(size,size),xn=cv(W,size); for(let l=0;l<N0;l++){ const f=(l/ch)|0,y0=(l%ch)*size,B=l*size*size*4; xa.drawImage(fs[f*2],0,y0,size,size,0,0,size,size); A.set(xa.getImageData(0,0,size,size).data,B); xn.drawImage(fs[f*2+1],0,y0,W,size,0,0,W,size); const pn=xn.getImageData(0,0,W,size).data; for(let y=0;y<size;y++)for(let x=0;x<size;x++){ const k=B+(y*size+x)*4,s=(y*W+x)*4; o[k]=pn[s];o[k+1]=pn[s+size*4];o[k+2]=pn[s+size*8];o[k+3]=pn[s+size*12]; } } xa.canvas.width=xn.canvas.width=1; if(L>N0)[sprig(),blossom()].forEach((q,i)=>{ const B=(N0+i)*size*size*4; A.set(q.a,B); o.set(q.n,B); });
  const mk=(d,cs)=>{ const t=new THREE.DataArrayTexture(d,size,size,L); t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.colorSpace=cs;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=aniso;t.needsUpdate=true; t.onUpdate=()=>{t.image.data=null;}; return t; };
  return {a:mk(A,THREE.SRGBColorSpace),n:mk(o,THREE.NoColorSpace),bytes:size*size*4*L*2*1.333}; }
export const TOWN_VERT_P=/*glsl*/`
#ifdef LIT_INST
 attribute float iLit;
#endif
#ifdef TINT_INST
 attribute vec4 iTint;
#endif
attribute vec4 col; attribute vec4 aux; varying vec4 vC; varying vec3 vT; flat varying vec4 vX; uniform float uTime,uGreen,uBlossom; uniform vec3 uHero;
#ifdef FAR_TIER
 attribute vec4 iCol; attribute vec4 iAux; uniform float uTile[21];
#endif
`;
export const TOWN_FRAG_P=/*glsl*/`varying vec4 vC; varying vec3 vT; flat varying vec4 vX; uniform highp sampler2DArray tA,tN; uniform float uFade; uniform vec3 uFire;
vec3 pn(vec3 n,vec2 xy,vec2 uv,vec3 p){ vec3 q0=dFdx(p),q1=dFdy(p); vec2 s0=dFdx(uv),s1=dFdy(uv); vec3 a=cross(q1,n),b=cross(n,q0); vec3 T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y; float d=max(dot(T,T),dot(B,B)); float k=d==0.?0.:inversesqrt(d); return normalize(T*(xy.x*k)+B*(xy.y*k)+n*sqrt(max(0.,1.-dot(xy,xy)))); }
vec4 gN;`;
export function townEdit(o={}){ return (s)=>{ s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+(o.far?'#define FAR_TIER\n':'')+(o.lit?'#define LIT_INST\n':'')+(o.tint?'#define TINT_INST\n':'')+(o.tree?'attribute float iFade; varying float vFd;\n':'')+TOWN_VERT_P)
  .replace('#include <begin_vertex>',`#include <begin_vertex>
   vC=vec4(pow(col.rgb,vec3(2.2)),col.a); vX=aux; vT=vec3(uv,aux.x);${o.tree?' vFd=iFade;':''}
  #ifdef LIT_INST
   if(aux.z>1.5&&aux.z<2.5){ vX.w=iLit*255.; vC.rgb=mix(aux.w>.5?vec3(.62,.58,.50):vec3(.050,.075,.095),vC.rgb*(aux.w>.5?.55:.80),clamp(iLit,0.,1.)); }
  #endif
  #ifdef TINT_INST
   if(aux.x>12.5&&aux.x<13.5)vC.rgb*=pow(iTint.rgb,vec3(2.2));
  #endif
  #ifdef FAR_TIER
   vec3 is=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); float ly=aux.w>.5?aux.x:iAux.x; vX=vec4(ly,0.,aux.z,iCol.a*255.); vC=vec4(aux.w>.5?vC.rgb:pow(iCol.rgb,vec3(2.2)),col.a); if(aux.y>.5)vC.rgb=pow(iAux.yzw/255.,vec3(2.2));
   if(position.y>.99&&aux.w<.5)transformed.x*=1.-iCol.a; // 寄棟の棟の長さ
   vec3 sp=transformed*is; vec3 an=abs(normal); vec2 w=an.y>.95?sp.xz:an.x>an.z?vec2(sp.z,an.y>.05?length(vec2((.5-abs(position.x))*is.x,sp.y)):sp.y):vec2(sp.x,an.y>.05?length(vec2((.5-abs(position.z))*is.z,sp.y)):sp.y); vT=vec3(w/uTile[int(ly+.5)],ly);
  #endif
  if(aux.z>4.5&&aux.z<5.5){ vec3 wp=(modelMatrix*vec4(transformed,1.)).xyz; float a=aux.w/255.; transformed+=vec3(sin(uTime*1.7+wp.x*.8+wp.z),0.,cos(uTime*1.3+wp.z*.9))*.035*a; vC.rgb=mix(vC.rgb*vec3(1.15,.86,.55)+vec3(.05,.03,.0),vC.rgb,uGreen); }
  if(aux.z>3.5&&aux.z<4.5){ vC.rgb=mix(dot(vC.rgb,vec3(.33))*vec3(.26,.52,.12)+vec3(.02,.06,.008),vC.rgb,uBlossom); }`);
  if(o.vert)s.vertexShader=o.vert(s.vertexShader);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+(o.tree?'varying float vFd;\n':'')+TOWN_FRAG_P)
  .replace('#include <map_fragment>',(o.noDust||o.far?'':`float A2=1.,bn_=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;\n`)+(o.fade?`A2=min(A2,uFade*1.1+bn_*.24);\n`:'')+(o.tree?`A2=min(A2,vFd*1.15+bn_*.24);\n`:'')+(o.far||o.noDust?'':`if(${o.cut?'uCutB.z>.01':'false'}){ vec2 cd=vWPos.xz-uCutA.xy; if(abs(cd.x*uCutA.z-cd.y*uCutA.w)<uCutB.x&&abs(cd.x*uCutA.w+cd.y*uCutA.z)<uCutB.y&&vWPos.y>.05)A2=min(A2,1.-uCutB.z*1.2+bn_*.24); }
 if(${o.tree?'false':'uSee.w>0.'}){ vec3 sd=uSee.xyz-cameraPosition,sv=vWPos-cameraPosition; float sl=length(sd); sd/=sl; float sa=dot(sv,sd); if(sa<sl-.7){ float sr=length(sv-sd*sa); float k=smoothstep(.55,1.25,sr/(uSee.w*(.3+.7*max(sa,0.)/sl)))*smoothstep(1.2,2.3,length(sv)); k=max(k,smoothstep(sl-1.0,sl-.7,sa)); A2=min(A2,k>.99?1.:k+bn_*.22); } }\n`)+`vec4 aT=texture(tA,vT); gN=texture(tN,vT); ${o.noDust||o.far?'':`float fw_=max(fwidth(aT.a),.02); if(vX.x>18.5)A2*=clamp((aT.a-(vX.x>19.5?mix(1.08,.45,uBlossom):.45))/fw_+.5,0.,1.); if(A2<.06)discard; diffuseColor.a=A2;`} diffuseColor.rgb*=vC.rgb*aT.rgb*1.62;
   vec3 gW=normalize(inverseTransformDirection(vNormal,viewMatrix)); float du=uDust*smoothstep(.72,1.,gW.y+(gN.w-.5)*.35)*.6+uDust*.22*exp(-max(vWPos.y-1.5,0.)*.35); if(${o.noDust?'false':'vX.y<100.&&vX.z<.5'})diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.42,.20),clamp(du,0.,.8));`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(gN.z*(vX.z>.5&&vX.z<1.5?.18:1.),.06,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vX.y/255.;')
  .replace('#include <normal_fragment_maps>','{ vec2 xy=(gN.xy*2.-1.)*1.05; if(vX.z>.5&&vX.z<1.5)xy*=.1; normal=pn(normal,xy,vT.xy,-vViewPosition); }')
  .replace('#include <emissivemap_fragment>',`if(vX.z>.5&&vX.z<1.5){ float id=vX.w; float on=step(fract(id*.618),.72)*smoothstep(.25+fract(id*.37)*.5,.55+fract(id*.37)*.5,uNight); totalEmissiveRadiance+=vec3(1.7,.86,.30)*on*(.75+.25*gN.w); vec3 wn=normalize(inverseTransformDirection(vNormal,viewMatrix)),wv=normalize(vWPos-cameraPosition),wr=reflect(wv,normalize(wn+vec3(fract(id*.31)-.5,fract(id*.73)*.6-.2,fract(id*.47)-.5)*.10)); float wf=.16+.60*pow(1.-abs(dot(wv,wn)),3.); totalEmissiveRadiance+=skyEnv(wr,.08)*wf*(.55+.45*vC.a)*(1.-on*.8); }
   else if(vX.z>1.5&&vX.z<2.5)totalEmissiveRadiance+=vec3(2.6,1.45,.50)*${o.lit?'(vX.w/255.)':'uLampOn'}*(.09+1.21*uNight); else if(vX.z>2.5&&vX.z<3.5)totalEmissiveRadiance+=uFire*(.8+.2*sin(uTime*11.+vWPos.x*9.)*sin(uTime*7.3+vWPos.y*13.)); else if(vX.z>5.5)totalEmissiveRadiance+=vC.rgb*1.4;`)
  .replace('#include <aomap_fragment>',`float ao_=vC.a; reflectedLight.indirectDiffuse*=ao_*mix(vec3(1.10,1.0,.93),vec3(1.),ao_); reflectedLight.indirectSpecular*=ao_*smoothstep(0.,.6,ao_); reflectedLight.directDiffuse*=mix(.62,1.,ao_); reflectedLight.indirectSpecular+=material.specularColor*pL_*metalnessFactor*.75*ao_;`); if(!o.noDust)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','if(vX.y<100.){ /* 日なたの壁や花が白く飛ばないよう、明るい側だけ丸める */ vec3 l_=outgoingLight-totalEmissiveRadiance; float m_=max(l_.r,max(l_.g,l_.b)); if(m_>.80)outgoingLight=totalEmissiveRadiance+l_*((.80+(m_-.80)/(1.+(m_-.80)*1.15))/m_); }\n#include <opaque_fragment>'); if(o.frag)s.fragmentShader=o.frag(s.fragmentShader); }; }
export const fireU={value:new THREE.Color(0,0,0)};
export function townMat(tex,o={}){ const m=new THREE.MeshStandardMaterial({roughness:1,metalness:0,side:o.side||THREE.FrontSide,alphaToCoverage:!(o.noDust||o.far)}); m.userData.u={tA:{value:tex.a},tN:{value:tex.n},uFade:{value:1},uFire:fireU,uTile:{value:TILE},...(o.u||{})}; return patch(m,townEdit(o),'town'+(o.lit?'L':'')+(o.tint?'T':'')+(o.far?'F':'')+(o.fade?'D':'')+(o.tree?'R':'')+(o.cut?'C':'')+(o.key||'')); }
