'use strict';
const renderer=new T.WebGLRenderer({canvas:document.querySelector('#view'),antialias:true,alpha:false});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,innerWidth/innerHeight,.1,180);
scene.background=col(0x89dcf9);
const sun=at(scene,new T.DirectionalLight(0xfff0dc,2.16),4,9,5);
sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-8,right:8,bottom:-7,top:7,near:.4,far:29});
sun.shadow.mapSize.set(1024,1024);
sun.shadow.normalBias=.013;sun.shadow.bias=-.00029;
scene.add(sun.target,new T.HemisphereLight(0xf7fcff,0xffe1db,1.82));
const ocean=sky(scene),scenery=land(scene),stand=depot(scene);
const cart=cartMesh(scene),push=child(scene,false),kid=child(scene,true);
const geos=Array.from({length:4},(_,i)=>fruitGeo(i));
const fruitMeshes=stack.map((_,id)=>mesh(scene,geos[id%4],lit,0,0,0));
const shadowGeometry=new T.PlaneGeometry(1,1);
function shadow(intensity){
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{intensity:{value:intensity}},
    vertexShader:`varying vec2 loc;void main(){loc=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 loc;uniform float intensity;void main(){
    gl_FragColor=vec4(.32,.13,.065,intensity*pow(max(0.,1.-length(loc)*2.),1.5));}`
  });
  const m=mesh(scene,shadowGeometry,mat,0,0,0);m.castShadow=m.receiveShadow=false;
  m.rotation.order='ZXY';m.rotation.x=-PI/2;
  return m;
}
const contacts=[shadow(.57),shadow(.62),shadow(.71),...stack.map(()=>shadow(.62))];
function contact(m,x,z,w,h){
  m.position.set(x,ground(x,z)+.022,z);m.scale.set(w,h,1);
  m.rotation.z=tilt(x);
}
const confetti=[];
const rand=rng(803);
for(let j=0;j<60;j++){
  const body=box(scene,[0xff9a00,0xffd843,0xff5835,0x03c394,0xfffbde][j%5],0,0,0,.064,.136,.031);
  body.castShadow=body.receiveShadow=false;body.visible=false;
  confetti.push({body,dx:rand()*7.6-3.8,dy:rand()*4.7+4.2,dz:rand()*5-2});
}
const dust=[];
for(let j=0;j<12;j++){
  const p=ball(scene,0xffedbc,0,0,0,1,1,1,8);
  p.castShadow=p.receiveShadow=false;dust.push(p);
}
let ui,drag=null,run,where=0,focus=0,finishCam=0,party=-1,muted=false,audioCtx;
const winCenter=()=>END+1.23;
function resize(){
  const pixel=Math.min(devicePixelRatio||1,1.65,Math.sqrt(2250000/(innerWidth*innerHeight)));
  renderer.setPixelRatio(pixel);
  renderer.setSize(innerWidth,innerHeight,false);
  ui=resizeUI(innerWidth,innerHeight,Math.min(devicePixelRatio||1,2));
  camera.aspect=innerWidth/innerHeight;
}
function reset(){
  run=newRun();
  run.fruit.forEach(f=>localFruit(run,f));
  where=focus=finishCam=0;drag=null;party=-1;
}
function completed(){return ['FULL','PARTIAL','EMPTY'].includes(run.phase);}
function sound(type){
  if(muted||!audioCtx||audioCtx.state!=='running')return;
  const spec={
    push:[124,47,.096,.084],tap:[222,414,.066,.053],slip:[418,174,.159,.043],
    fall:[135,51,.15,.078],catch:[590,981,.098,.05],rescue:[348,994,.22,.044],
    back:[330,117,.14,.04],gate:[240,490,.212,.031],pile:[321+run.delivered*8,182,.113,.047],
    FULL:[226,1087,.548,.063],PARTIAL:[277,610,.349,.044],EMPTY:[182,56,.462,.053]
  }[type];
  if(!spec)return;
  const [a,b,d,vol]=spec,t=audioCtx.currentTime;
  const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
  osc.type='sine';
  osc.frequency.setValueAtTime(a,t);osc.frequency.exponentialRampToValueAtTime(b,t+d);
  gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(vol,t+.009);
  gain.gain.exponentialRampToValueAtTime(.0001,t+d);
  osc.connect(gain);gain.connect(audioCtx.destination);osc.start(t);osc.stop(t+d+.03);
}
function project(x,y,z){
  const v=new V(x,y,z).project(camera);
  return [(1+v.x)*innerWidth*.5,(1-v.y)*innerHeight*.5];
}
function recoverable(f){return ['REST','ROLL'].includes(f.state)&&Math.abs(f.x-run.x)<=8.5;}
function hitFruit(x,y){
  let best=55*ui.u,chosen=null;
  for(const f of run.fruit){
    if(!recoverable(f))continue;
    const [u,v]=project(f.x,f.y,f.z);
    const d=hypot(u-x,v-y);
    if(d<best){chosen=f;best=d;}
  }
  return chosen;
}
function startTouch(e){
  if(drag||!e.isPrimary)return;
  if(!audioCtx&&(window.AudioContext||window.webkitAudioContext)){
    audioCtx=new (window.AudioContext||window.webkitAudioContext)();
  }
  if(audioCtx?.state==='suspended')audioCtx.resume();
  const x=e.clientX,y=e.clientY,u=x/ui.u,v=y/ui.u;
  const inside=(a,b,r)=>hypot(u-a,v-b)<r;
  if(inside(ui.w-56,57,40)||completed()&&inside(ui.w-108,ui.h-105,83)){
    reset();sound('tap');return;
  }
  if(inside(ui.w-132,57,38)){muted=!muted;sound('tap');return;}
  if(run.phase==='DEPOT')return;
  if(!completed()&&!inside(ui.w-108,ui.h-105,74)){
    const f=hitFruit(x,y);if(f&&pick(run,f)){sound('tap');return;}
  }
  hud.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x,y,dx:0,when:run.time,base:where,review:completed()};
  if(!drag.review){
    run.power=pressure(0,innerWidth);
    sound('push');
  }
}
function moving(e){
  if(!drag||e.pointerId!==drag.id)return;
  drag.dx=e.clientX-drag.x;
  if(drag.review)where=clamp(drag.base-drag.dx*END/(innerWidth*.78),0,winCenter());
  else if(run.phase==='ROAD')run.power=pressure(drag.dx,innerWidth);
}
function release(e){
  if(!drag||e&&e.pointerId!==drag.id)return;
  if(e?.type==='pointerup'&&!drag.review&&run.phase==='ROAD'&&run.time-drag.when<.23&&Math.abs(drag.dx)<innerWidth*.015){
    // Tap momentum still depends on duration, load, and speed at lift-off.
    const n=load(run);
    run.speed=Math.min(14.6,run.speed+(1.44-3.41*(run.time-drag.when))*(1+(TOTAL-n)*.024));
  }
  run.power=0;drag=null;
}
hud.addEventListener('pointerdown',startTouch);
hud.addEventListener('pointermove',moving);
for(const name of ['pointerup','pointercancel','lostpointercapture'])hud.addEventListener(name,release);
window.addEventListener('blur',()=>release());
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{release();lastTime=performance.now();});
function tick(){
  const s=run,prev=s.phase;
  const prevEvent=s.events[s.events.length-1];
  advance(s);
  if(s.events[s.events.length-1]!==prevEvent){
    for(let j=s.events.length-1;j>=0&&s.events[j]!==prevEvent;j--)sound(s.events[j].type);
  }
  if(prev==='ROAD'&&s.phase!=='ROAD'){release();where=winCenter();}
  if(prev==='DEPOT'&&completed()&&s.delivered>0)party=s.time;
  if(s.phase==='ROAD')where=s.x;
  finishCam=mix(finishCam,s.phase==='ROAD'?0:1,.025);
  focus=mix(focus,where,.094);
}
function draw(){
  const s=run,x=s.x,speed=Math.abs(s.speed),t=s.time;
  const review=completed()&&where<END-.1;
  const y=ground(focus,0),away=clamp(speed/8,0,1);
  const aimY=(elevation(focus-1.6)+y*2+elevation(focus+1.6))*.25;
  const swing=sin(focus*.09);
  const azimuth=.395+.085*swing-.183*finishCam;
  const distance=10.64+1.93*away+.79*finishCam+(review?1.85:0);
  const aim=1.32+.108*away+.156*finishCam;
  const lookDown=.197+.032*away+.031*finishCam+(review?.119:0);
  camera.fov=2*Math.atan(Math.tan(17*PI/180)*Math.max(1,1.39/camera.aspect))*180/PI;
  camera.updateProjectionMatrix();
  camera.position.set(focus+sin(azimuth)*distance,aimY+aim+distance*lookDown,cos(azimuth)*distance);
  camera.lookAt(focus,aimY+aim,0);camera.updateMatrixWorld();
  sun.position.set(focus+4,aimY+9.9,5.46);sun.target.position.set(focus,aimY,0);
  ocean(focus,aimY,t);scenery(focus);stand.visible=focus>END-13;
  cart.position.set(x+.86,axleY(x+.86)+s.rebound,0);
  cart.rotation.z=tilt(x+.86)-s.rebound*.41;
  for(const w of cart.wheels)w.rotation.z=-s.x/.467;
  const rearX=x-1.909;
  push.root.position.set(rearX,elevation(rearX)-.013,0);
  push.root.rotation.z=tilt(rearX)*.48;
  const cheer=completed()&&s.delivered;
  stride(push,s.step,speed,t,0,cheer);
  push.root.rotation.y=cheer?-.523:0;
  if(s.phase==='EMPTY')push.head.rotation.z=-.33;
  grip(cart,push,cheer);
  kid.root.position.set(s.helperX,ground(s.helperX,s.helperZ)-.012,s.helperZ);
  kid.root.rotation.y=cheer?-.524:s.target&&s.target.x<s.helperX&&s.target.state!=='SLIP'?-PI:0;
  stride(kid,s.step+(s.target?t*1.33:0),s.target?Math.max(3,speed):speed,t,s.reaching,cheer);
  if(s.phase==='EMPTY')kid.head.rotation.z=-.3;
  if(s.carry||s.target){
    for(const {arm} of kid.limbs)arm.rotation.z=s.carry?.1:.38;
  }
  contact(contacts[0],x+.86,0,3.83,2.94);
  contact(contacts[1],rearX,0,1.25,1.12);
  contact(contacts[2],s.helperX,s.helperZ,1.15,.932);
  const markers=[];
  for(const f of s.fruit){
    const body=fruitMeshes[f.id];
    body.position.set(f.x,f.y,f.z);body.rotation.set(.107*sin(f.id),f.id*2.1,f.spin,'ZXY');
    const m=contacts[f.id+3];
    m.visible=['REST','ROLL','AIR'].includes(f.state);
    if(m.visible)contact(m,f.x,f.z,.78,.62);
    if(s.phase==='ROAD'&&!s.carry&&!s.target&&recoverable(f)&&speed<=4.6)
      markers.push(project(f.x,f.y,f.z));
  }
  for(const [i,p] of dust.entries()){
    const k=(s.step*.589+i/12)%1;
    p.visible=speed>3.5;
    if(p.visible){
      const xx=x-.023-1.43*k;
      p.position.set(xx,elevation(xx)+.093+.33*k,1.023+sin(i*8)*.127);
      p.scale.setScalar((.047+.078*sin(k*PI))*clamp((speed-3.5)/3,0,1)*(1-k));
    }
  }
  for(const f of confetti){
    const dt=t-party;
    f.body.visible=party>=0&&dt<2.56&&s.phase!=='EMPTY';
    if(!f.body.visible)continue;
    f.body.position.set(END+1+f.dx*dt,elevation(END)+1.62+f.dy*dt-5.476*dt*dt,f.dz*dt);
    f.body.rotation.set(f.dx*dt*3,f.dy*dt,f.dz*dt*6);
  }
  renderer.render(scene,camera);
  paintUI(s,ui,drag,muted,where,markers);
}
let lastTime=performance.now(),remainder=0;
function frame(now){
  remainder+=Math.min(.1,Math.max(0,(now-lastTime)/1000));
  lastTime=now;
  while(remainder>=DT){tick();remainder-=DT;}
  draw();requestAnimationFrame(frame);
}
resize();reset();draw();requestAnimationFrame(frame);
