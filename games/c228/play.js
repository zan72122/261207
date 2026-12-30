'use strict';
const canvas=document.querySelector('#play');
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.25,75);
scene.background=new T.Color(0x472144);
scene.add(new T.HemisphereLight(0xfff3ec,0xffc7b3,1.56));
const key=put(scene,new T.DirectionalLight(0xffecd1,2.04),-4.8,9,6);
key.castShadow=true;
key.shadow.mapSize.set(1536,1536);
Object.assign(key.shadow.camera,{left:-8,right:8,bottom:-6,top:6,near:.5,far:24});
key.shadow.normalBias=.021;key.shadow.bias=-.00023;
put(scene,new T.DirectionalLight(0xffefc3,2.25),3,5,-4.8);
put(scene,new T.DirectionalLight(0xffebe4,.54),1,1.1,6.5);
backdrop(scene);velvet(scene);boards(scene);
const actors=stations.map((x,i)=>{
  const actor=child(scene,i);
  actor.suit=makeSuit(actor,i);
  actor.shadow=shade(scene,x,.012,.02,1.13,.8,.6);
  if(i){
    actor.flaps=door(scene,x);
    actor.pillow=pillow(scene,x,pillowColors[i-1]);
    actor.lever=lever(scene,x);
    actor.lever.arm.rotation.x=-.21;
    shade(scene,x,.007,1.859,1.01,.56);
  }
  return actor;
});
const hero=actors[0];
let width,height,dist;
function resize(){
  width=innerWidth;height=innerHeight;
  camera.aspect=width/height;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2850000/(width*height))));
  renderer.setSize(width,height,false);
  dist=Math.max(18.37,26.32/camera.aspect);
  camera.updateProjectionMatrix();
}
addEventListener('resize',resize);resize();
function test(){
  camera.position.set(1.3,1+dist*.194,dist*.98);
  camera.lookAt(0,.955,0);
  for(const a of actors){
    a.arms[0].rotation.z=a.i?-.94:-2.48;
    a.arms[1].rotation.z=a.i?1.27:2.48;
  }
  renderer.render(scene,camera);
}
test();
