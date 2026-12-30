import * as THREE from 'three';import {Mesher} from '../core/mc.js';import {G,mat} from './lib.js';import {ground,SIZE,OX,OZ} from '../game/layout.js';
// 地形の描画。区画ごとに網を持ち、掘った区画だけ作り直す。
export class Terrain{
  constructor(F,tex){
    this.F=F;this.group=new THREE.Group();this.M=new Mesher(F,16);const M=this.M;
    M.skin=(x,y,z)=>{const g=ground(x,z)-y;return g<.16&&g>-.4?1:g<.42?1-(g-.16)/.26:0};
    M.stone=(x,y,z)=>{const s=F.s,i=Math.round((x-F.ox)/F.h)+s*(Math.round((y-F.oy)/F.h)+s*Math.round((z-F.oz)/F.h)),v=F.hard[i];return v>-.28?Math.min(1,(v+.28)/.2):0};
    this.mat=mat({uniforms:{tSoil:{value:tex.soil},tRock:{value:tex.rock},tTurf:{value:tex.turf},tGeode:{value:tex.geode}},
      vs:/*glsl*/`in vec4 aux;out vec3 vP;out vec3 vN;out vec4 vA;void main(){vec3 p=position;vN=normal;vA=aux;p+=wobble(p,normal);vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fs:/*glsl*/`in vec3 vP;in vec3 vN;in vec4 vA;uniform sampler2D tSoil,tRock,tTurf,tGeode;
      void main(){vec3 n=normalize(vN);float g=vA.y*smoothstep(.3,.6,n.y);vec3 a=mix(vec3(.16,.075,.035),vec3(.10,.20,.03),g);a=mix(a,vec3(.12,.11,.13),vA.z);
      Surf s=Surf(a*(.6+.8*texture(tSoil,vP.xz*.3+vP.y*.2).b),n,.9,1.,0.,vA.x,.3,.5,vec3(0),0.);outC=vec4(fogged(shade(s,vP),vP),1.);}`});
    this.chunks=[];for(let i=0;i<M.m**3;i++)this.chunks.push(null);this.tris=0;
    this.meadow=this.makeMeadow();this.group.add(this.meadow);this.rebuildAll()}
  chunk(id){const m=this.M.m,r=this.M.build(id%m,((id/m)|0)%m,(id/m/m)|0);let c=this.chunks[id];
    if(!r.ni){if(c){c.visible=false;c.userData.ni=0}return}
    if(!c||c.userData.cv<r.nv||c.userData.ci<r.ni){if(c){this.group.remove(c);c.geometry.dispose()}
      const cv=Math.ceil(r.nv*1.35)+64,ci=Math.ceil(r.ni*1.35)+192,g=new THREE.BufferGeometry(),A=(a,n,z)=>new THREE.BufferAttribute(a,n,z).setUsage(THREE.DynamicDrawUsage);
      g.setAttribute('position',A(new Float32Array(cv*3),3));g.setAttribute('normal',A(new Int8Array(cv*4),4,true));g.setAttribute('aux',A(new Uint8Array(cv*4),4,true));g.setIndex(A(new Uint16Array(ci),1));
      const s=16*this.F.h;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(this.F.ox+(id%m+.5)*s,this.F.oy+(((id/m)|0)%m+.5)*s,this.F.oz+(((id/m/m)|0)+.5)*s),s*.9);
      c=new THREE.Mesh(g,this.mat);c.castShadow=true;c.matrixAutoUpdate=false;c.userData={cv,ci,id,ni:0};this.chunks[id]=c;this.group.add(c)}
    const g=c.geometry,put=(a,src,n)=>{a.array.set(src.subarray(0,n));a.clearUpdateRanges();a.addUpdateRange(0,n);a.needsUpdate=true};
    put(g.attributes.position,this.M.pos,r.nv*3);put(g.attributes.normal,this.M.nor,r.nv*4);put(g.attributes.aux,this.M.aux,r.nv*4);put(g.index,this.M.idx,r.ni);g.setDrawRange(0,r.ni);c.visible=true;c.userData.ni=r.ni;c.userData.nv=r.nv}
  rebuildAll(){for(let i=0;i<this.chunks.length;i++)this.chunk(i)}
  // 密度場の格子の範囲 b（Field.stepDig / dig の戻り値）にかかる区画だけ作り直す。戻り値は区画の番号の集合
  update(b,set=new Set()){this.M.dirty(b,set);for(const id of set)this.chunk(id);return set}
  makeMeadow(){ // 箱の外の野原：同心の網。内側のふちは箱のふちに合わせる
    const pos=[],nor=[],aux=[],idx=[],H=SIZE/2,per=256,rings=[];for(let k=0;k<44;k++)rings.push(k===0?0:Math.pow(k/43,2.1)*150+k*.12);
    for(const r of rings)for(let i=0;i<per;i++){const e=i/per*4,s=e|0,f=(e-s)*2-1;const sq=[[f,-1],[1,f],[-f,1],[-1,-f]][s],q=Math.hypot(...sq),b=Math.min(1,r/18);
        const cx=sq[0]*H,cz=sq[1]*H,ux=sq[0]/q,uz=sq[1]/q;const x=cx+(ux*(H*1.2)-cx)*b+ux*r,z=cz+(uz*(H*1.2)-cz)*b+uz*r;pos.push(x,ground(x,z)-(r===0?.0:0),z);
        const d=.15,nx=ground(x-d,z)-ground(x+d,z),nz=ground(x,z-d)-ground(x,z+d),l=Math.hypot(nx,2*d,nz);nor.push(nx/l,2*d/l,nz/l);aux.push(1,1,0,1)}
    for(let k=0;k<rings.length-1;k++)for(let i=0;i<per;i++){const a=k*per+i,b=k*per+(i+1)%per;idx.push(a,a+per,b,b,a+per,b+per)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('aux',new THREE.Float32BufferAttribute(aux,4));g.setIndex(idx);
    const m=new THREE.Mesh(g,this.mat);m.receiveShadow=true;m.frustumCulled=false;return m}
}
