// 部品づくりのための小さな舞台。本番と同じ密度場・光・影・仕上げで、担当の部品だけを置いて見られる。
import * as THREE from 'three';import {Field} from '../core/field.js';import {LightVolume} from '../core/light.js';
import {G} from '../render/lib.js';import {Sky} from '../render/sky.js';import {Terrain} from '../render/terrain.js';import {Post} from '../render/post.js';
import {SIZE,OX,OY,OZ,NGRID,buildField,refreshHard} from '../game/layout.js';import {rng} from '../core/noise.js';
export async function loadTex(names=['soil','rock','turf','geode'],base='assets/'){const o={};await Promise.all(names.map(async n=>{const b=await(await fetch(base+n+'.webp')).blob(),im=await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'});
  const t=new THREE.Texture(im);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.flipY=false;t.needsUpdate=true;o[n]=t}));return o}
export async function loadCast(name,base='assets/cast/'){const[j,b]=await Promise.all([fetch(base+name+'.json').then(r=>r.json()),fetch(base+name+'.bin').then(r=>r.arrayBuffer())]);return{json:j,bin:b}}
export class Bus{constructor(){this.m={}}on(k,f){(this.m[k]||(this.m[k]=[])).push(f)}emit(k,d){for(const f of this.m[k]||[])f(d)}}
export async function stage({w=1194,h=834,tod=0,opened=0,dig=[],terrain=true,canvas}={}){
  const r=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(w,h);r.autoClear=false;r.outputColorSpace=THREE.LinearSRGBColorSpace;if(!canvas)document.body.appendChild(r.domElement);
  r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.shadowMap.autoUpdate=false;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(50,w/h,.08,420);
  const F=new Field(NGRID,SIZE,OX,OY,OZ);buildField(F,opened);for(const d of dig)F.dig(...d);
  const light=new LightVolume(F,32);light.open();const vt=new THREE.Data3DTexture(light.tex,32,32,32);vt.format=THREE.RGBAFormat;vt.type=THREE.UnsignedByteType;vt.minFilter=vt.magFilter=THREE.LinearFilter;vt.wrapS=vt.wrapT=vt.wrapR=THREE.ClampToEdgeWrapping;vt.unpackAlignment=1;vt.needsUpdate=true;
  G.uVol.value=vt;G.uVO.value.set(OX,OY,OZ);G.uVS.value=SIZE;
  const sky=new Sky(r);sky.set(tod);scene.add(sky.dome);
  const sun=new THREE.DirectionalLight(0xffffff,1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=sc.bottom=-15;sc.right=sc.top=15;sc.near=1;sc.far=70;sun.shadow.bias=0;scene.add(sun,sun.target);
  const tex=await loadTex(),ter=terrain?new Terrain(F,tex):null;if(ter)scene.add(ter.group);
  const post=new Post(r);post.size(w,h);
  const S={THREE,renderer:r,scene,camera,F,light,sky,sun,terrain:ter,post,G,tex,R:rng(7),bus:new Bus(),t:0,
    // 掘る：密度場・網・光を一度に更新する
    dig(x,y,z,rad=1.3,o){const b=F.dig(x,y,z,rad,o);ter?.update(b);light.open(b);r.shadowMap.needsUpdate=true;S.bus.emit('dig',{x,y,z,r:rad,b});return b},
    settleLight(n=60){for(let i=0;i<n;i++)light.step(true);vt.needsUpdate=true},
    look(p,t,fov=50){camera.fov=fov;camera.aspect=w/h;camera.position.set(...p);camera.lookAt(...t);camera.updateProjectionMatrix();camera.updateMatrixWorld()},
    lamp(p,d,k=5){G.uLampP.value.set(...p);G.uLampD.value.set(...d).normalize();G.uLampC.value.set(1*k,.78*k,.5*k)},
    frame(dt=1/60){S.t+=dt;G.uT.value=S.t;G.uEye.value.copy(camera.position);sky.update(dt);if(light.step())vt.needsUpdate=true;
      sun.position.copy(G.uSunD.value).multiplyScalar(35);sun.target.position.set(0,-1,0);sun.updateMatrixWorld();sun.target.updateMatrixWorld();if(sky.moved){r.shadowMap.needsUpdate=true;sky.moved=false}
      if(r.shadowMap.needsUpdate||!G.uSh.value){r.shadowMap.needsUpdate=true;r.setRenderTarget(post.rt);r.render(new THREE.Scene().add(sun),camera);scene.add(sun);r.shadowMap.needsUpdate=true}
      if(sun.shadow.map){G.uSh.value=sun.shadow.map.depthTexture;G.uShM.value.copy(sun.shadow.matrix);G.uShOn.value=1}
      post.exposure=sky.ex;post.render(scene,camera);if(sun.shadow.map&&!G.uSh.value){G.uSh.value=sun.shadow.map.depthTexture;G.uShM.value.copy(sun.shadow.matrix);G.uShOn.value=1;post.render(scene,camera)}}};
  return S}
