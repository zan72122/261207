'use strict';
const {Game,GOAL,Z,R,clamp,aimed,shot,G}=Sorting;
const T=THREE, canvas=document.querySelector('#play');
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.1,100);
scene.add(new T.HemisphereLight(0xfffbef,0xf4c3c5,1.81));
const key=Toy.add(scene,new T.DirectionalLight(0xfff7df,1.89),-6.5,15,5);
key.castShadow=true;
Object.assign(key.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.5,far:37});
key.shadow.mapSize.set(1536,1536);key.shadow.bias=-.00048;key.shadow.normalBias=.025;
Toy.add(scene,new T.DirectionalLight(0xc5eaff,1.04),4,7,-9);
meadow(scene);
Garden.tray(scene);
const fx=feedback(scene),game=new Game(fx.notify);
const bins=game.bins.map((b,i)=>Garden.bin(scene,i));
const balls=game.balls.map(b=>Garden.marble(scene,b.color));
const deform=Garden.bow(scene);
let orbit=0,zoom=0;
function resize(){
  renderer.setSize(innerWidth,innerHeight,false);
  camera.aspect=innerWidth/innerHeight;
  camera.fov=31.8*Math.max(1,1.29/camera.aspect);
  camera.updateProjectionMatrix();
}
function screenAt(x,y,z) {
  const p=new T.Vector3(x,y,z).project(camera);
  return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2];
}
function advance(dt) {
  game.tick(dt);fx.tick(dt);
  const focus=game.phase==='SETTLE'&&game.next?game.next:game.active;
  const follow=game.phase!=='COMPLETE'&&game.phase!=='EXPAND';
  const pan=(follow?clamp(focus.x,-4,4)*.34:0)+.48*Math.sin(game.time*.39);
  const push=follow?clamp((focus.y-R)*.56,-.1,1.32):.15;
  orbit+=(pan-orbit)*(1-Math.exp(-dt*4));
  zoom+=(push-zoom)*(1-Math.exp(-dt*3.9));
}
function render(){
  const {stage,time,phase,homeX}=game;
  camera.position.set(orbit,18.8-zoom,15.35-.68*zoom);
  camera.lookAt(orbit*.084,.31,-.14*zoom);
  camera.updateMatrixWorld();
  for(const [i,v] of bins.entries()){
    const bin=game.bins[i];
    v.p.visible=i<game.open;
    if(!v.p.visible) continue;
    v.p.position.x=bin.x;
    const born=i===2&&phase==='EXPAND'?Math.max(.001,(game.bins[1].x-3.08)/1.2):1;
    const jiggle=Math.sin(8*Math.log(bin.pulse+.00001))*bin.pulse*.117;
    v.p.scale.set(born*(1-jiggle*.4),born*(1+jiggle),born);
    const held=game.target===bin&&phase==='REJECTED';
    const blink=Math.pow(Math.max(0,Math.cos(time*1.59+2*i+1.9)),180);
    v.eyes.forEach(eye=>eye.scale.y=held?.13:1-.94*blink);
    v.ears.forEach((e,k)=>e.rotation.z=(k?1:-1)*((i===2?-.61:-.26)+.053*Math.sin(3*time+i)+jiggle*3-(held?.55:0)));
    const count=(i===2?stage:stage+1)*3;
    v.pins.forEach(({base,gem},k)=>{
      base.visible=k<count;
      base.position.x=(k-(count-1)/2)*.454;
      gem.visible=k<bin.balls.length;
      base.scale.setScalar(k===bin.balls.length-1?1+bin.pulse*.53:1);
    });
  }
  for(const b of game.balls) {
    const {p,shadow,core,emblem}=balls[b.id];
    p.visible=b.mode!=='reserve';
    const wobble=b.mode==='stack'?game.bins[b.color].pulse*Math.sin(time*17+b.id)*.19:0;
    const bounce=b.mode==='held'?.055*Math.sin(3*time):0;
    p.position.set(b.x,b.y+wobble+bounce,b.z);
    p.scale.setScalar(b.r);
    if(b.mode==='loaded') p.scale.y*=1-.066*game.force.power;
    core.rotation.x=b.mode==='stack'||b.mode==='bar'||b.mode==='loaded'?0:b.spin;
    core.rotation.z=stage===2&&b===game.active&&b.mode==='bar'?-b.x/R:0;
    emblem.visible=b.mode!=='rack' && b.mode!=='stack';
    shadow.visible=['bar','loaded','loose','low','flying','return','kicked','rolling','held'].includes(b.mode);
    shadow.position.set(b.x,.025,b.z);
    shadow.scale.set(1.69*b.r,1.61*b.r,1);
    shadow.material.opacity=.4/Math.max(1,b.y);
  }
  deform(homeX,game.bend,game.twist);
  fx.draw();renderer.render(scene,camera);
}

// Resolve the finger ray on the basket plane. A tap inside a projected mouth
// aims at its centre. A tap over empty felt keeps that location as its target.
function tapAt(x,y) {
  for(const bin of game.bins.slice(0,game.open)) {
    const [cx,cy]=screenAt(bin.x,1.26,GOAL+.23);
    const r=innerHeight*.158;
    if(((x-cx)/r)**2+((y-cy)/(.81*r))**2<=1) return aimed(bin.x-game.homeX,GOAL-Z);
  }
  const ray=new T.Raycaster();
  ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera);
  const q=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-1.94),new T.Vector3());
  return q&&q.z<Z-.49?aimed(q.x-game.homeX,q.z-Z):[0,.34];
}
const gesture={id:null};
function dragVector(dx,dy) {
  const scale=innerHeight*Sorting.PULL_SCALE;
  return [(dy<0?dx:-dx)/scale,Math.abs(dy)/scale];
}
function move(e) {
  if(e.pointerId!==gesture.id) return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(Math.hypot(dx,dy)>innerHeight*.014) {
    if(!gesture.drawn) gesture.drawn=game.begin();
    if(gesture.drawn) game.draw(...dragVector(dx,dy));
  } else if(gesture.drawn) game.draw(0,0);
}
canvas.addEventListener('pointerdown',e=>{
  if(gesture.id!==null||!game.playable||e.button!==0) return;
  effects.unlock();
  canvas.setPointerCapture(e.pointerId);
  Object.assign(gesture,{id:e.pointerId,x:e.clientX,y:e.clientY,drawn:false});
});
canvas.addEventListener('pointermove',move);
canvas.addEventListener('pointerup',e=>{
  if(e.pointerId!==gesture.id) return;
  move(e);
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(gesture.drawn) game.release(...dragVector(dx,dy));
  else if(game.phase!=='READY') game.recall();
  else {
    const f=tapAt(e.clientX,e.clientY);
    if(game.begin()) game.release(...f);
  }
  gesture.id=null;
});
function cancel(){gesture.id=null;game.cancel();}
canvas.addEventListener('pointercancel',cancel);
canvas.addEventListener('lostpointercapture',e=>{if(e.pointerId===gesture.id)cancel();});
addEventListener('blur',cancel);
function reset() {
  cancel();fx.clear();game.reset();
  orbit=zoom=0;effects.unlock();effects.sound('load');
}
document.querySelector('#reset').onclick=reset;
document.querySelector('#restart').onclick=reset;
let last=0,remainder=0,slow=0,quality=2;
// Reduce GPU pressure after sustained slow frames. Keep input and collisions
// at CSS resolution and the same fixed physics step on all devices.
function monitorCost(ms) {
  if(!quality || document.hidden) return;
  slow=ms>(quality===2?38:90) ? slow+1 : Math.max(0,slow-1);
  if(slow<8) return;
  slow=0;
  quality--;
  renderer.setPixelRatio(Math.min(devicePixelRatio,quality?1:.8));
  if(!quality) { key.castShadow=false; renderer.shadowMap.enabled=false; }
}
const step=1/120;
function frame(now) {
  if(last) monitorCost(now-last);
  remainder+=last?clamp((now-last)/1000,0,.16):0;
  last=now;
  while(remainder>=step) { advance(step);remainder-=step; }
  render();requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange',()=>{last=slow=0;cancel();});
addEventListener('resize',resize);
resize();render();requestAnimationFrame(frame);
