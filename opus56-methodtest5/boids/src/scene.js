// 場面の組み立て：資産の読み込み → 群れ・丘・風車・草。画面（main.js）と撮影（tools/shot.mjs）で共有する
import*as T from'three';import{Engine,u}from'./engine.js';import{unpack,asset}from'./bin.js';import{load,DT}from'./flock.js';import{Birds}from'./birds.js';import{World}from'./world.js';import{Princess}from'./princess.js';import{perch}from'./perch.js';
export{T,u,DT};
async function tex(eng,name){const b=await createImageBitmap(new Blob([await asset(name)]),{imageOrientation:'none',premultiplyAlpha:'none',colorSpaceConversion:'none'});const t=new T.Texture(b);t.flipY=false;t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=Math.min(8,eng.r.capabilities.getMaxAnisotropy());t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.needsUpdate=true;return t}
export async function build(canvas,opt={},onp=()=>{}){
  const eng=new Engine(canvas,{msaa:opt.msaa??4,shadow:opt.shadow??2048});u.uWind.value=[.8,0,-.6,1];
  let k=0;const names=['flock.wasm','bird.bin','land.bin','mill.bin','plants.bin','princess.bin','perch.bin'];const g=async n=>{const a=await asset(n);onp(++k/(names.length+1),n);return a};
  const[fw,bb,lb,mb,pb,qb,cb]=await Promise.all(names.map(g));const ground=await tex(eng,'ground.webp');onp(1,'');
  eng.bakeSky();
  const W=new World(eng,unpack(lb),unpack(mb),unpack(pb),ground,{density:opt.density??1});
  const F=await load(fw);const B=new Birds(eng,F,unpack(bb));
  F.heights(-256,-256,2,(x,z)=>W.H(x,z));F.obstacles(W.obstacles());
  const Pr=new Princess(eng,unpack(qb),{pos:[0,W.H(0,0),0]});perch(Pr,unpack(cb));eng.focus.copy(Pr.world([0,1.0,.05]));
  const S={eng,F,B,W,P:Pr,T,u,DT,t:0};
  S.path=t=>({FOCX:Math.sin(t*.16)*34+6,FOCY:26+8*Math.sin(t*.23),FOCZ:-40+Math.sin(t*.32+1)*20});
  S.run=sec=>{const n=Math.round(sec/DT);for(let i=0;i<n;i++){F.set(S.path(F.t));F.step()}};
  S.update=(a=0)=>{const t=F.t+a*DT;u.uTime.value=t;W.update(t);Pr.photo=W.photo;Pr.update(t,DT);B.update(a)};
  S.look=(p,t,fov=42)=>{eng.cam.position.set(...p);eng.cam.fov=fov;eng.cam.lookAt(...t);eng.cam.updateProjectionMatrix();eng.cam.updateMatrixWorld(true)};
  S.draw=()=>{S.update();eng.r.info.reset();eng.frame()};
  return S}
