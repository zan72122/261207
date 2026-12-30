// entry: loads everything, then runs one loop: input -> rules -> camera -> picture. the water runs in its own worker
import * as THREE from 'three'; import {Engine} from './engine.js'; import {Water} from './simlink.js'; import {Terrain} from './terrain.js'; import {WaterMesh} from './water.js'; import {Drops} from './drops.js'; import {Cam} from './camera.js'; import {Princess} from './princess.js';
const Q=new URLSearchParams(location.search),el=id=>document.getElementById(id);
async function boot(){const E=new Engine(el('c'),Q),W=new Water(E.R,E.U);E.size();await Promise.all([W.load('data/'),E.load('data/')]);
  const T=new Terrain(E.R,E.U,W),M=new WaterMesh(E.U,W,T),D=new Drops(E.U,W);E.scene.add(T.group);E.shS.add(T.shadow);E.waterS.add(M.group);E.overS.add(D.mesh);E.hooks.push({cull:(f,p)=>{T.cull(f,p);M.cull(f);},draw:px=>D.update(px,E.q)});
  const cg=E.world.cam;const C=new Cam(E.cam,W);if(cg)C.outer=(x,y)=>{const u=Math.min(cg.w-1.001,Math.max(0,(x-cg.x)/cg.s)),v=Math.min(cg.h-1.001,Math.max(0,(y-cg.y)/cg.s)),i=u|0,j=v|0,a=u-i,b=v-j,d=cg.data;return(d[j*cg.w+i]*(1-a)+d[j*cg.w+i+1]*a)*(1-b)+(d[(j+1)*cg.w+i]*(1-a)+d[(j+1)*cg.w+i+1]*a)*b;};
  const P=new Princess(E);P.pos.set(9.6,3.6,W.ground(9.6,3.6));P.update(.016,0);const ctx={E,W,T,M,D,C,P,Q,THREE};window.__dev=ctx;addEventListener('resize',()=>E.size());
  window.__view=async(c,n=0)=>{if(n)await W.ask('run',{n});while(W.take());W.age=0;E.U.uSM.value=1;const[az,el_,d,x,y,z,fov]=c;E.cam.fov=fov||38;E.cam.updateProjectionMatrix();const a=az*Math.PI/180,b=el_*Math.PI/180;E.cam.position.set(x+Math.cos(a)*Math.cos(b)*d,y+Math.sin(a)*Math.cos(b)*d,z+Math.sin(b)*d);E.cam.lookAt(x,y,z);E.render(W.S.T||0,new THREE.Vector3(x,y,z));return{...E.R.info.render,S:W.S};};
  document.body.classList.add('ready');window.__ready=true;
  if(!Q.has('manual')){W.send('go',{});let t0=performance.now();const f=now=>{const dt=Math.min(.05,(now-t0)/1000);t0=now;W.update(now);C.update(dt,{x:8,y:4,z:3.2});E.render(now/1000,C.tgt);requestAnimationFrame(f);};requestAnimationFrame(f);}}
boot().catch(e=>{console.error(e);el('msg').textContent=String(e.message||e);document.body.classList.add('err');});
