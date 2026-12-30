// 担当01 地形の見た目：場面ごとに密度場を作り直して撮る
import {stage} from '../src/dev/stage.js';import {buildField} from '../src/game/layout.js';
const S=await stage({opened:4}),{G,F,light}=S;
function set({opened=0,dig=[],lights=[],tod=0,fill=0,hint=null,lamp=0}={}){
  buildField(F,opened);for(const d of dig)F.dig(...d);S.terrain.rebuildAll();light.em.clear();light.L.fill(0);light.eDirty=true;light.open();for(const[i,l]of lights.entries())light.set('l'+i,...l);S.settleLight();
  G.uOpen.value=opened;G.uFill.value=fill;G.uHint.value.set(...(hint||[0,-99,0,0]));G.uLampC.value.set(0,0,0);if(S.sky.t!==tod)S.sky.set(tod);S.t=.4;S.renderer.shadowMap.needsUpdate=true}
const cut=[[1.2,4.6,6.6,1.25],[.9,3.4,7.0,1.35],[1.0,2.2,7.6,1.4],[1.0,1.2,8.6,1.4],[-.5,2.4,7.4,1.2]];
const sh=(o)=>()=>{const{cam,to,fov,lamp,...q}=o;set(q);if(lamp)S.lamp(...lamp);S.look(cam,to,fov);S.frame()};
const L0=[[6.9,1.7,.7,7,4,5],[4.6,2.0,-1.2,3,6,6.5],[2.6,1.6,2.8,6,5,3]],L1=[[-7.4,-2.6,3.4,1.5,5,10],[-3.0,-3.2,1.8,2,9,8],[-4.6,-4.9,3,1,5,7]],L2=[[3.7,-6.2,-3.3,9,6,12],[6.7,-6.2,-4.6,4,7,12],[1,-6.4,-1.8,10,5,8]],L3=[[-5.3,-7.6,-5.2,12,7,2.5]];
window.__shots={
  hill:sh({cam:[-7,5.5,23],to:[0,3.2,0],dig:cut}),
  cut:sh({cam:[2.6,3.3,11.2],to:[.6,2.9,6.4],fov:50,dig:cut}),
  near:sh({cam:[1.3,3.5,7.9],to:[.5,3.2,5.8],fov:50,dig:cut}),
  egg0:sh({opened:4,lights:L0,cam:[3.0,1.9,4.0],to:[5.8,.6,-.6],fov:68,lamp:[[3,1.6,4],[.6,-.1,-1],2.5]}),
  egg1:sh({opened:4,lights:L1,cam:[-2.4,-2.7,5.0],to:[-6,-4.0,1],fov:68,lamp:[[-2.4,-3,5],[-.7,-.2,-.8],2.5]}),
  egg2:sh({opened:4,lights:L2,cam:[1.4,-6.3,-.6],to:[5,-7.4,-5],fov:70,lamp:[[1.4,-6.6,-.6],[.6,-.2,-.8],2.5]}),
  egg3:sh({opened:4,lights:L3,cam:[-3.3,-8,-3.4],to:[-6.4,-8.8,-6.6],fov:70,lamp:[[-3.3,-8.2,-3.4],[-.7,-.2,-.7],2]}),
  shell:sh({opened:0,fill:.6,cam:[5.6,2.9,9.4],to:[4.7,1.1,5.2],fov:52,dig:[[4.7,1.7,8.3,1.5],[4.9,1.5,7.2,1.5],[4.2,1.5,6.3,1.6],[5.4,1.9,5.8,1.5],[4.7,2.6,5.2,1.4]]}),
  edge:sh({cam:[9.2,1.9,13.2],to:[11.4,0,6],fov:55}),
  night:sh({tod:3,cam:[-7,5.5,23],to:[0,3.2,0],dig:cut,lights:[[.9,2.6,6.8,6,3.5,1]]}),
  hint:sh({hint:[-3.4,5.2,5.2,1],cam:[-5.5,6.5,9.5],to:[-3.2,4.8,4.8],fov:45}),
  hint2:sh({hint:[1.0,3.0,5.2,1],cam:[1.6,3.5,8.6],to:[.6,3.0,5.8],fov:50,dig:cut}),
  bed:sh({cam:[7.2,-6.6,5.2],to:[11.2,-7.4,6.4],fov:62,dig:[[7.4,-7,5.4,1.6],[8.8,-7,5.8,1.7],[10,-7.4,6.2,1.7],[10.4,-6.4,5.2,1.5]],lamp:[[7.2,-6.6,5.2],[1,-.15,.3],5]}),
  deep:sh({cam:[.6,-8.2,9.2],to:[.2,-8.9,5],fov:62,dig:[[.6,-8.4,9,1.6],[.6,-8.6,7.6,1.7],[.2,-7.6,6.2,1.7],[.3,-9.6,6.2,1.7],[1.8,-8.8,6.4,1.6]],lamp:[[.6,-8.2,9.2],[-.05,-.15,-1],5],lights:[[1.6,-8.2,6.6,8,5,2]]}),
  dusk:sh({tod:2,cam:[-7,5.5,23],to:[0,3.2,0],dig:cut}),
  seam:sh({cam:[13.4,.9,8.2],to:[10.8,.2,7.4],fov:50}),
};window.__report={tris:S.terrain.tris};window.__ready=true;
