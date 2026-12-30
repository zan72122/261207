import * as THREE from 'three';import {mat} from './lib.js';
// 生き物の描画：骨つきの網＋毛の層（重ねた殻）＋目。材の番号は頂点ごと：
// 0 毛 1 はだ 2 ほうろう 3 金属 4 ランプのガラス 5 布 6 針 7 つるつるのはだ 8 翼の膜
const VS=/*glsl*/`
#include <skinning_pars_vertex>
in vec4 aC;in float aF;out vec3 vP,vN,vC,vO;out float vF;flat out float vM;out float vSh;uniform float uShells,uLen;uniform vec3 uGrav;
void main(){vec3 transformed=position;vec3 objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
 float k=float(gl_InstanceID)/uShells;vO=position;vSh=k;vF=aF;vM=floor(aC.a*255.+.5);vC=aC.rgb*aC.rgb;
 vec3 wn=normalize(mat3(modelMatrix)*objectNormal);vec4 wp=modelMatrix*vec4(transformed,1.);
 vec3 g=uGrav-wn*dot(uGrav,wn);wp.xyz+=(wn+g*k*.9)*k*uLen*aF;
 vN=wn;vP=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`;
const FS=/*glsl*/`
in vec3 vP,vN,vC,vO;in float vF;flat in float vM;in float vSh;uniform float uShells,uDens,uGlow;
void main(){vec3 n=normalize(vN);vec3 a=vC;float ao=1.;Surf s=Surf(a,n,.8,.6,0.,1.,.35,0.,vec3(0),0.);
 if(vM<.5){ // 毛：小さな升ごとに 1 本。先ほど細く
  vec3 q=vO*uDens;vec3 i=floor(q);float h=hash13(i);vec3 f=fract(q)-.5;float r=length(f);
  if(vSh>0.){float w=.62*(1.-vSh/(.45+.55*h));if(r>w)discard;}
  ao=.42+.58*pow(vSh,.8);s.alb=a*(.72+.5*h*vSh);s.rough=.75;s.wrap=.55;s.sheen=1.6*vSh;s.trans=.25*vSh;s.spec=.5;
 }else if(vM<1.5){s.rough=.55;s.wrap=.45;s.sheen=.5;s.trans=.15;}
 else if(vM<2.5){s.rough=.26;s.spec=1.3;}else if(vM<3.5){s.rough=.3;s.metal=.85;}else if(vM<4.5){s.em=vec3(1.,.82,.5)*uGlow;s.rough=.15;}
 else if(vM<5.5){s.rough=.92;s.sheen=1.2;s.wrap=.4;float w=sin(vO.x*420.)*sin(vO.y*420.+vO.z*420.);s.alb*=.9+.14*w;}
 else if(vM<6.5){s.rough=.5;s.wrap=.3;}else if(vM<7.5){s.rough=.34;s.wrap=.5;s.trans=.3;}else{s.rough=.6;s.wrap=.6;s.trans=1.1;}
 s.ao=ao;outC=vec4(shade(s,vP),1.);}`;
const EYE_VS='out vec3 vP,vN,vL;void main(){vL=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}';
const EYE_FS=/*glsl*/`in vec3 vP,vN,vL;uniform vec3 uIris;void main(){vec3 n=normalize(vN),V=normalize(uEye-vP);vec3 l=normalize(vL);float r=length(l.xy);
 vec3 a=mix(uIris,uIris*.12,smoothstep(.62,.50,r)*step(0.,l.z));a*=1.-.7*smoothstep(.72,.98,r);Surf s=Surf(a,n,.08,1.4,0.,1.,.2,0.,vec3(0),0.);vec3 c=shade(s,vP);
 vec3 up=normalize(cross(cross(V,vec3(0,1,0)),V));vec3 h=normalize(V+up*.45+normalize(cross(vec3(0,1,0),V))*.30);c+=vec3(1.,.97,.9)*smoothstep(.955,.975,dot(n,h))*.95;
 vec3 h2=normalize(V-up*.42-normalize(cross(vec3(0,1,0),V))*.25);c+=uIris*3.*smoothstep(.90,.99,dot(n,h2))*.6;outC=vec4(c,1.);}`;
// data: {json, bin}（assets/cast/<name>.json と .bin）。opts: {shells, len, dens, iris, eyes:[[x,y,z,r],...]（骨 head の子。静止姿勢の座標）}
export class Actor{
  constructor(data,opts={}){const o={shells:12,len:.045,dens:95,iris:[.05,.02,.012],eyes:[],eyeBone:'head',...opts},I=data.json,b=data.bin;this.info=I;this.o=o;
    const nv=I.nv,buf=b.slice(I.off,I.off+nv*28),g=new THREE.BufferGeometry();
    const f=new THREE.InterleavedBuffer(new Float32Array(buf),7),i8=new THREE.InterleavedBuffer(new Int8Array(buf),28),u8=new THREE.InterleavedBuffer(new Uint8Array(buf),28);
    const at=(ib,n,o,z)=>new THREE.InterleavedBufferAttribute(ib,n,o,z);
    g.setAttribute('position',at(f,3,0,false));g.setAttribute('normal',at(i8,3,12,true));g.setAttribute('aF',at(u8,1,15,true));g.setAttribute('aC',at(u8,4,16,false));
    g.attributes.aC=new THREE.InterleavedBufferAttribute(u8,4,16,true);g.setAttribute('skinIndex',at(u8,4,20,false));g.setAttribute('skinWeight',at(u8,4,24,true));
    const io=I.off+nv*28;g.setIndex(new THREE.BufferAttribute(I.i32?new Uint32Array(b.slice(io,io+I.ni*4)):new Uint16Array(b.slice(io,io+I.ni*2)),1));
    this.bones={};const list=I.bones.map(([n,p,r])=>{const q=new THREE.Bone();q.name=n;this.bones[n]=q;q.userData.rest=new THREE.Vector3(...r);return q});
    this.root=new THREE.Group();I.bones.forEach(([n,p,r],i)=>{const q=list[i];q.position.set(...r);if(p>=0){q.position.sub(list[p].userData.rest);list[p].add(q)}q.userData.p0=q.position.clone()});
    this.u={uShells:{value:o.shells},uLen:{value:o.len},uDens:{value:o.dens},uGlow:{value:2.5},uGrav:{value:new THREE.Vector3(0,-.6,0)}};
    const m=mat({vs:VS,fs:FS,wob:false,uniforms:{...this.u,uShells:{value:1}}}),base=new THREE.SkinnedMesh(g,m);
    list.forEach((q,i)=>{if(I.bones[i][1]<0)this.root.add(q)});this.root.updateMatrixWorld(true);const sk=new THREE.Skeleton(list);base.bind(sk,new THREE.Matrix4());base.castShadow=true;base.frustumCulled=false;this.root.add(base);this.base=base;
    if(I.nfur&&o.shells>1){const fg=new THREE.InstancedBufferGeometry();for(const k in g.attributes)fg.setAttribute(k,g.attributes[k]);fg.setIndex(g.index);fg.setDrawRange(0,I.nfur);fg.instanceCount=o.shells;
      const fm=new THREE.SkinnedMesh(fg,mat({vs:VS,fs:FS,wob:false,uniforms:this.u}));fm.bind(sk,new THREE.Matrix4());fm.frustumCulled=false;this.root.add(fm);this.fur=fm}
    this.eyes=o.eyes.map(([x,y,z,r])=>{const e=new THREE.Mesh(Actor.eyeG||(Actor.eyeG=new THREE.SphereGeometry(1,24,18)),mat({vs:EYE_VS,fs:EYE_FS,wob:false,uniforms:{uIris:{value:new THREE.Vector3(...o.iris)}}}));e.scale.setScalar(r);
      const B=this.bones[o.eyeBone];e.position.set(x,y,z).sub(B.userData.rest);e.lookAt(e.position.clone().add(new THREE.Vector3(x*1.4,0,1).normalize()));e.userData.r=r;B.add(e);return e})}
  blink(k){for(const e of this.eyes)e.scale.y=e.userData.r*Math.max(.06,1-k)}
}
