// 雪の質感：細かな凹凸、青く透ける影、向きで光る結晶。地面・雪玉・木の雪に共通で使う。
import * as THREE from 'three';
import { GLSL_NOISE } from './util.js';
import { FX, FZ, FSX, FSZ, FW, FH } from './snowfield.js';

// kind: 'ground' 雪面 / 'ball' 雪玉 / 'mixed' 頂点ごとに雪と素地が混じる物（木・屋根・岩）
export function snowMaterial(shared, kind, fieldTex) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .88, metalness: 0, vertexColors: kind === 'mixed' });
  m.defines = { ['K_' + kind.toUpperCase()]: 1 };
  m.customProgramCacheKey = () => 'snow-' + kind;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared);
    if (kind === 'ground') s.uniforms.uField = { value: fieldTex };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
varying vec3 vSn; varying vec3 vWp; varying float vSnowy;
#ifdef K_GROUND
uniform sampler2D uField; varying vec3 vBaseN;
#endif
#ifdef K_MIXED
attribute vec2 aSnow; // x:雪らしさ y:雪の厚み
#ifdef USE_INSTANCING
attribute vec4 aState; // x:残っている雪 y:揺れ z:位相 w:色むら
#endif
uniform float uTime;
#endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
float sc=length(modelMatrix[0].xyz);
#ifdef USE_INSTANCING
sc*=length(instanceMatrix[0].xyz);
#endif
vSn=position*sc; vSnowy=1.;
#ifdef K_GROUND
vec2 fuv=vec2((position.x-(${FX.toFixed(1)}))/${FSX.toFixed(1)},(position.z-(${FZ.toFixed(1)}))/${FSZ.toFixed(1)});
transformed.y+=texture2D(uField,clamp(fuv,0.,1.)).r; vBaseN=normal;
#endif
#ifdef K_MIXED
vSnowy=aSnow.x;
#ifdef USE_INSTANCING
transformed-=normal*aSnow.y*(1.-aState.x);
vSnowy*=smoothstep(.0,.5,aState.x);
float hh=max(position.y,0.);
float sway=sin(uTime*1.1+aState.z*6.28+hh*.5)*.012+sin(uTime*17.+hh*1.3)*aState.y*.09;
transformed.x+=sway*hh; transformed.z+=sway*hh*.4*cos(aState.z*6.28);
#endif
#endif`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
vec4 wpp=vec4(transformed,1.);
#ifdef USE_INSTANCING
wpp=instanceMatrix*wpp;
#endif
vWp=(modelMatrix*wpp).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
${GLSL_NOISE}
varying vec3 vSn; varying vec3 vWp; varying float vSnowy;
uniform vec3 uSunV,uSunW,uScatter,uRim; uniform float uSpark,uLampOn,uGlowUp; uniform vec4 uLamps[17]; uniform vec3 uLampC[17]; uniform mat3 normalMatrix;
#ifdef K_GROUND
uniform sampler2D uField; varying vec3 vBaseN; uniform vec4 uPad; uniform float uTime2;
#endif`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float snowy=vSnowy;
#ifdef K_MIXED
snowy=smoothstep(.3,.7,vSnowy+(vn3(vSn*7.)-.5)*.5);
diffuseColor.rgb=mix(diffuseColor.rgb*(.72+.56*vn3(vSn*vec3(26.,9.,26.))),vec3(.86,.9,.96),snowy);
#else
diffuseColor.rgb=vec3(.86,.9,.96);
#endif
#ifndef K_BALL
diffuseColor.rgb*=1.-snowy*.08*vn3(vSn*2.3);
#endif`)
      .replace('#include <normal_fragment_begin>', `
#ifdef K_GROUND
vec2 fuv=vec2((vWp.x-(${FX.toFixed(1)}))/${FSX.toFixed(1)},(vWp.z-(${FZ.toFixed(1)}))/${FSZ.toFixed(1)}), px=vec2(1./${FW}.,1./${FH}.);
vec2 inb=step(px*2.,fuv)*step(fuv,1.-px*2.); float inb1=inb.x*inb.y;
float dC=texture2D(uField,fuv).r*inb1;
vec2 gr=vec2(texture2D(uField,fuv+vec2(px.x,0.)).r-texture2D(uField,fuv-vec2(px.x,0.)).r,texture2D(uField,fuv+vec2(0.,px.y)).r-texture2D(uField,fuv-vec2(0.,px.y)).r)*inb1/(2.*${(FSX / FW).toFixed(5)});
vec3 wn=normalize(vBaseN); wn=normalize(wn/max(wn.y,.2)-vec3(gr.x,0.,gr.y));
vec3 normal=normalize((viewMatrix*vec4(wn,0.)).xyz); vec3 nonPerturbedNormal=normal; float faceDirection=1.;
diffuseColor.rgb*=1.-vec3(.17,.11,.05)*smoothstep(0.,-.3,dC);
#else
#include <normal_fragment_begin>
#endif`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
float near=smoothstep(34.,8.,vViewPosition.z);
vec3 pn=vec3(vn3(vSn*6.),vn3(vSn*6.+17.),vn3(vSn*6.+31.))-.5;
vec3 pf=vec3(vn3(vSn*31.),vn3(vSn*31.+17.),vn3(vSn*31.+31.))-.5;
#ifdef K_BALL
normal=normalize(normal+pn*.11+pf*.17*near);
#else
normal=normalize(normal+(pn*.2+pf*.24*near)*snowy);
#endif`)
      .replace('#include <opaque_fragment>', `
vec3 V=normalize(vViewPosition);
float wrap=clamp(dot(normal,uSunV)*.5+.5,0.,1.);
float lit=dot(reflectedLight.directDiffuse,vec3(.3,.5,.2));
outgoingLight+=snowy*uScatter*(.35+.65*wrap*wrap);
#ifdef K_BALL
outgoingLight+=uScatter*(.5+.5*wrap)+diffuseColor.rgb*vec3(.8,.86,1.)*uGlowUp*.55*(.55+.45*normal.y);
#endif
float fr=pow(1.-clamp(dot(normal,V),0.,1.),3.);
outgoingLight+=uRim*fr*mix(.05,.13,snowy);
// 結晶のきらめき
if(snowy>.5){
 vec3 gp=vSn*21.; vec3 cell=floor(gp); vec3 rv=normalize(h33(cell)*2.-1.); vec3 rV=normalize(normalMatrix*rv);
 float g=pow(max(dot(rV,normalize(uSunV+V)),0.),240.)*smoothstep(.42,.1,length(fract(gp)-.5+.25*(h33(cell+7.)-.5)));
 outgoingLight+=g*uSpark*(lit*3.5+.12)*near*vec3(1.,.97,.9);
}
// 灯ったランタンの暖かい光だまり
if(uLampOn>.001){ vec3 warm=vec3(0.);
for(int i=0;i<17;i++){ vec3 L=uLamps[i].xyz-vWp; float d2=dot(L,L); if(uLamps[i].w>.001) warm+=uLampC[i]*uLamps[i].w*(.35+.65*clamp(dot(normal,normalize((viewMatrix*vec4(L,0.)).xyz)),0.,1.))/(1.+d2*.34); }
outgoingLight+=warm*diffuseColor.rgb*uLampOn; }
#ifdef K_GROUND
// 体を置く場所を示す、やわらかな光の輪
float pr=length((vWp.xz-uPad.xy)*vec2(1.,1.12))/max(uPad.z,.01);
float ring=exp(-pow((pr-1.)*7.,2.))*(.75+.25*sin(uTime2*3.2+atan(vWp.z-uPad.y,vWp.x-uPad.x)*6.))+.32*smoothstep(1.,.2,pr);
outgoingLight=mix(outgoingLight,vec3(1.35,.78,.25),clamp(uPad.w*ring*.62,0.,.75));
#endif
#include <opaque_fragment>`);
  };
  return m;
}
