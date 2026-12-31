'use strict';
const {Game,GOAL,Z,R,clamp,aimed,shot,G}=Sorting;
const T=THREE, canvas=document.querySelector('#play');
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.1,100);
scene.background=new T.Color(0x9de1da);
scene.add(new T.HemisphereLight(0xfffbef,0xf6c3ad,1.89));
const key=Toy.add(scene,new T.DirectionalLight(0xfff7df,2.02),-6.5,15,5);
key.castShadow=true;
Object.assign(key.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.5,far:37});
key.shadow.mapSize.set(1536,1536);key.shadow.bias=-.00037;key.shadow.normalBias=.021;
Toy.add(scene,new T.DirectionalLight(0xc5eaff,1.07),4,7,-9);
const game=new Game();
Garden.tray(scene);
const bins=game.bins.map((b,i)=>Garden.bin(scene,i));
const balls=game.balls.map(b=>Garden.marble(scene,b.color));
const deform=Garden.bow(scene);
function resize(){
  renderer.setSize(innerWidth,innerHeight,false);
  camera.aspect=innerWidth/innerHeight;
  camera.fov=31*Math.max(1,1.32/camera.aspect);
  camera.updateProjectionMatrix();
}
function render(){
  camera.position.set(0,18.8,15.35);camera.lookAt(0,.35,0);
  for(const [i,v] of bins.entries()){
    const bin=game.bins[i];
    v.p.visible=i<game.open; v.p.position.x=bin.x;
    const count=game.stage===0?3:(i===2?game.stage:game.stage+1)*3;
    v.pins.forEach(({base,gem},k)=>{
      base.visible=k<count; base.position.x=(k-(count-1)/2)*.458;
      gem.visible=k<bin.balls.length;
    });
  }
  for(const b of game.balls) {
    const {p,shadow,core}=balls[b.id];
    p.visible=b.mode!=='reserve'; p.position.set(b.x,b.y,b.z); p.scale.setScalar(b.r);
    core.rotation.x=b.spin;
    shadow.visible=p.visible&&b.mode!=='stack'&&b.mode!=='rack';
    shadow.position.set(b.x,.025,b.z);
    shadow.scale.set(1.59*b.r,1.52*b.r,1);
    shadow.material.opacity=.4/Math.max(1,b.y);
  }
  deform(game.homeX,game.bend,game.twist);
  renderer.render(scene,camera);
}
addEventListener('resize',resize);
resize();render();
