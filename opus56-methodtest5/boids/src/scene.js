// 場面の組み立て：資産の読み込み → 群れ・丘・風車・草。画面（main.js）と撮影（tools/shot.mjs）で共有する
import*as T from'three';import{Engine,u}from'./engine.js';import{unpack,asset}from'./bin.js';import{load,DT}from'./flock.js';import{Birds}from'./birds.js';import{World}from'./world.js';import{Princess}from'./princess.js';import{perch}from'./perch.js';import{Show,LOOP}from'./show.js';
export{T,u,DT};
async function tex(eng,name){const b=await createImageBitmap(new Blob([await asset(name)]),{imageOrientation:'none',premultiplyAlpha:'none',colorSpaceConversion:'none'});const t=new T.Texture(b);t.flipY=false;t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=Math.min(8,eng.r.capabilities.getMaxAnisotropy());t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.needsUpdate=true;return t}
export async function build(canvas,opt={},onp=()=>{}){
  const eng=new Engine(canvas,{msaa:opt.msaa??4,shadow:opt.shadow??2048,keep:opt.keep??true});u.uWind.value=[.8,0,-.6,1];
  let k=0;const names=['flock.wasm','bird.bin','land.bin','mill.bin','plants.bin','princess.bin','perch.bin'];const g=async n=>{const a=await asset(n);onp(++k/(names.length+1),n);return a};
  const[fw,bb,lb,mb,pb,qb,cb]=await Promise.all(names.map(g));const[ground,fld,cl]=await Promise.all([tex(eng,'ground.webp'),tex(eng,'fields.webp'),tex(eng,'clouds.webp')]);onp(1,'');fld.generateMipmaps=false;fld.minFilter=T.LinearFilter;fld.anisotropy=1;fld.colorSpace=T.NoColorSpace;fld.needsUpdate=true;cl.wrapS=T.RepeatWrapping;cl.generateMipmaps=false;cl.minFilter=T.LinearFilter;cl.anisotropy=1;eng.clouds.value=cl;eng.clOn.value=1;
  eng.bakeSky();
  const W=new World(eng,unpack(lb),unpack(mb),unpack(pb),ground,fld,{density:opt.density??1});
  const F=await load(fw);const bd=unpack(bb),B=new Birds(eng,F,bd);
  F.heights(-256,-256,2,(x,z)=>W.H(x,z));F.obstacles(W.obstacles());
  const Pr=new Princess(eng,unpack(qb),{pos:[0,W.H(0,0),0]});perch(Pr,unpack(cb));eng.focus.copy(Pr.world([0,1.0,.05]));
  const S={eng,F,B,W,P:Pr,T,u,DT,t:0};
  S.show=new Show(S,bd);
  S.step=()=>{S.show.before(DT);F.step()};
  S.run=(sec,poseEvery=0)=>{const n=Math.round(sec/DT);for(let i=0;i<n;i++){S.step();if(poseEvery&&i%poseEvery===0){S.show.after();Pr.pose(F.t,DT*poseEvery)}}};
  S.update=(a=0,dt=DT)=>{const t=F.t+a*DT;u.uTime.value=t;W.update(t);Pr.photo=B.photo=W.photo;S.show.after();Pr.update(t,dt);B.update(a)};
  S.look=(p,t,fov=42)=>{eng.cam.position.set(...p);eng.cam.fov=fov;eng.cam.lookAt(...t);eng.cam.updateProjectionMatrix();eng.cam.updateMatrixWorld(true)};
  S.view=v=>{let p=v.p,t=v.t;B.pan.set(0,0,0);if(v.fl){const c=S.show.c;p=[c.x+p[0],c.y+p[1],c.z+p[2]];t=[c.x+t[0],c.y+t[1],c.z+t[2]];p[1]=Math.max(p[1],W.H(p[0],p[2])+1.2)}S.look(p,t,v.fov);
    // 流し撮り：手前の鳥たちの平均の速さにカメラを合わせ、胴は止め、翼先だけをぶらす
    if(v.sh){const d=new T.Vector3(...t).sub(new T.Vector3(...p)).normalize();let w=0;for(let i=0;i<F.n;i++){const x=F.x[i]-p[0],y=F.y[i]-p[1],z=F.z[i]-p[2],r=Math.hypot(x,y,z);if((x*d.x+y*d.y+z*d.z)/r<.86||r>14)continue;const k=1/(1+r*r*r);w+=k;B.pan.x+=F.vx[i]*k;B.pan.y+=F.vy[i]*k;B.pan.z+=F.vz[i]*k}if(w)B.pan.multiplyScalar(1/w)}};
  S.draw=()=>{S.update();eng.r.info.reset();eng.frame()};
  return S}
