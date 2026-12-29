import * as THREE from 'three'; import {COMMON} from './glsl.js'; import {v3} from './color.js';
const HEAD=/*glsl*/`precision highp float;in vec4 aPos;in vec2 aNrm;in vec4 aCol,aMsk,aAmb;uniform vec3 uLo;uniform float uEx;uniform mat4 modelMatrix,uVP;uniform float uTime;out vec3 vP,vN,vL;out vec4 vC,vM,vA;
vec3 octd(vec2 e){vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.);return normalize(v);}
`;
const VS=HEAD+/*glsl*/`void main(){vec3 p=uLo+aPos.xyz/65535.*uEx;vL=p;vec3 n=octd(aNrm/2047.);vC=aCol;vM=aMsk;vA=vec4(aAmb.rgb*aAmb.rgb*4.,aAmb.a*aAmb.a*4.);vP=(modelMatrix*vec4(p,1.)).xyz;vN=mat3(modelMatrix)*n;gl_Position=uVP*vec4(vP,1.);}`;
const DVS=/*glsl*/`precision highp float;in vec4 aPos;uniform vec3 uLo;uniform float uEx;uniform mat4 modelMatrix,projectionMatrix,viewMatrix;void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(uLo+aPos.xyz/65535.*uEx,1.);}`;
const FS=/*glsl*/`${COMMON}
in vec3 vP,vN,vL;in vec4 vC,vM,vA;out vec4 o;
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 v=normalize(uCam-vP);vec3 alb=pow(vC.rgb,vec3(2.2));float rough=vC.a;vec3 F0=vec3(.04);vec3 amb=vA.rgb;float ao=clamp(vA.a,0.,1.);
#ifdef ROCK
 float a=fbm3(vP*vec3(5.,5.,9.)),b=fbm3(vP*21.);float h=a*.6+b*.4;alb*=mix(.62,1.38,h);n=perturb(n,vP,(a*.05+b*.016));float mo=smoothstep(.42,.62,vM.y+(b-.5)*.5+(n.z-.75)*.35);vec3 m=mix(${v3('mossDark')},${v3('mossTip')},b*b*1.4);alb=mix(alb,m,mo);rough=mix(rough,.95,mo);float wet=vM.x*(1.-.6*mo);alb*=mix(1.,.42,wet);rough=mix(rough,.16+.25*b,wet);
#endif
#ifdef GROUND
 float a=fbm3(vP*3.1),b=fbm3(vP*17.);alb*=mix(.6,1.4,a*.5+b*.5);n=perturb(n,vP,b*.03);
#endif
#ifdef WOOD
 float g=fbm3(vL*vec3(14.,14.,14.)+vM.w*30.);alb*=mix(.6,1.35,g);float wet=vM.x;alb*=mix(1.,.45,wet);rough=mix(rough,.25,wet);
#endif
 vec3 c=shade(alb,n,v,rough,F0,amb,ao,vP,0.);o=vec4(c,1.);}`;
export function worldMaterials(U,wj){const cache={};return{get(m,u){const D={rock:'ROCK',ground:'GROUND',wood:'WOOD'}[m.mat];return new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS,fragmentShader:(D?`#define ${D}\n`:'')+FS,uniforms:{...U,...u},side:m.mat==='ground'||m.mat==='rock'?THREE.FrontSide:THREE.DoubleSide});}};}
export function depthMaterial(U,m,u){return new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:DVS,fragmentShader:'precision mediump float;void main(){}',uniforms:u,side:THREE.DoubleSide,colorWrite:false});}
