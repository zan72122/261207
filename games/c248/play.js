'use strict';
const canvas=document.querySelector('#scene');
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(), camera=new T.PerspectiveCamera(41,1,.09,60);
scene.add(new T.HemisphereLight(0xf4f8ff,0xffebec,1.74));
const light=add(scene,new T.DirectionalLight(0xfff4df,2.19),-4.6,7,5.9);
light.castShadow=true;
Object.assign(light.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.5,far:19});
light.shadow.mapSize.set(1024,1024);
light.shadow.normalBias=.018;
light.shadow.bias=-.00043;
add(scene,new T.DirectionalLight(0xb1efff,1.69),3,3,-3);
const view=exterior(scene);
const signs=train(scene);
const straps=[-4.37,-2.89,-1.51,0,1.51,2.89,4.37].map(x=>strap(scene,x,x===0));
const cat=kitten(scene,straps[3]);
const cast=riders(scene);
let game=new Ride(onEvent), paused=false, ending=0, lift=0;
let W,H;
function resize() {
  W=innerWidth;H=innerHeight;
  renderer.setPixelRatio(min(window.devicePixelRatio,1.65,Math.sqrt(2650000/W/H)));
  renderer.setSize(W,H,false);
  layout(W,H);
  camera.aspect=W/H;
  camera.fov=2*Math.atan(Math.tan(41*pi/360)*max(1,1.31/camera.aspect))*180/pi;
  camera.updateProjectionMatrix();
}
resize();
addEventListener('resize',()=>{resize();draw();});
function draw() {
  const g=game,t=g.time;
  const angle=.181+.074*sin(t*.67)+.047*lift;
  const dist=6.67-.245*lift+.067*sin(t*1.13);
  camera.position.set(dist*sin(angle),2.65+.082*sin(t*1.21)+.2*lift,dist*cos(angle));
  camera.lookAt(.052*sin(t*.83),2.01+.328*lift,0);
  camera.rotateZ(.007*sin(t*1.84));
  camera.updateMatrixWorld();
  view(t);
  signs(g.flags);
  straps.forEach((s,i)=>{
    const a=abs(i-3);
    const motion=a===0?g.tilt:a===1?g.echo[Number(i>3)]:.022*sin(t*2.4+i);
    s.update(motion+.034*sin(t*1.84+i*.11),a?0:g.stretch);
  });
  cat.update(g,t,lift,ending);
  cast.update(g,t);
  renderer.render(scene,camera);
  overlay(g,t);
}
function tick() {
  game.tick();
  stationPop=max(0,stationPop-Ride.step*1.75);
  lift+=(game.lift-lift)*.175;
  if(game.done) ending+=Ride.step;
}
let last=performance.now(),acc=0;
function frame(now) {
  const delta=max(0,min(.1,(now-last)/1000));
  last=now;
  if(!paused && !document.hidden) {
    acc+=delta;
    while(acc>=Ride.step) { tick();acc-=Ride.step; }
    draw();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

let finger=null,startX=0,startY=0,stationPop=0,muted=false,audio=null;
function tone(from,to,length,wave='sine',delay=0,volume=.075) {
  if (!audio||muted) return;
  const at=audio.currentTime+delay;
  const oscillator=audio.createOscillator(),gain=audio.createGain();
  oscillator.type=wave;
  oscillator.frequency.setValueAtTime(from,at);
  oscillator.frequency.exponentialRampToValueAtTime(to,at+length);
  gain.gain.setValueAtTime(.0001,at);
  gain.gain.exponentialRampToValueAtTime(volume,at+.008);
  gain.gain.exponentialRampToValueAtTime(.0001,at+length);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(at);oscillator.stop(at+length+.01);
}
function onEvent(type) {
  if(type==='grip')tone(204,509,.1);
  if(type==='CLEAN'||type==='POWER')tone(402,924,.22,'triangle');
  if(type==='station') {
    stationPop=1;
    tone(1360,1230,.52,'sine',.13);
  }
  if(type==='turn'||type==='rattle') {
    tone(235,620,.16,'triangle');
    tone(328,872,.16,'triangle',.17);
  }
  if(type==='eye')tone(720,440,.14);
  if(type==='gasp')tone(820,111,.48,'triangle',0,.11);
  if(type==='finish')tone(201,1659,.64,'sine',.39);
}
function drop() {
  if(finger!==null) game.release();
  finger=null;
}
function pause(value) {
  drop();paused=value;
  last=performance.now();
  draw();
}
function reset() {
  drop();
  game=new Ride(onEvent);
  lift=ending=acc=stationPop=0;
  pause(false);
}
function hit(x,y,name) {
  const [a,b,r]=buttons[name];
  return Math.hypot(x-a,y-b)<r;
}
hud.addEventListener('pointerdown',ev=>{
  if(finger!==null||ev.button!==0)return;
  ev.preventDefault();
  const x=ev.clientX/scale,y=ev.clientY/scale;
  if(!audio && (window.AudioContext||window.webkitAudioContext)){
    try {audio=new (window.AudioContext||window.webkitAudioContext)();}
    catch {muted=true;}
  }
  if(audio?.state==='suspended')audio.resume();
  if(paused) {
    if(hit(x,y,'resume'))pause(false);
    else if(hit(x,y,'retry'))reset();
  } else if(hit(x,y,'sound')) {
    muted=!muted;tone(570,840,.09);
  } else if(game.done) {
    if(ending>.46&&hit(x,y,'replay'))reset();
  } else if(hit(x,y,'pause')) {
    pause(true);
  } else {
    const [cx,cy]=screenPoint(straps[3].grip,-.42);
    const [bx,by]=screenPoint(cat.head);
    if(!hit(x,y,'pull') && !(abs(x-cx)<163 && abs(y-cy)<129) &&
       !(abs(x-bx)<141 && y>by-130 && y<by+278))return;
    finger=ev.pointerId;
    startX=ev.clientX;startY=ev.clientY;
    hud.setPointerCapture(finger);
    game.press();
  }
});
function drag(ev) {
  if(ev.pointerId===finger)game.move((ev.clientX-startX)/W,(ev.clientY-startY)/H);
}
hud.addEventListener('pointermove',drag);
hud.addEventListener('pointerup',ev=>{
  if(ev.pointerId!==finger)return;
  drag(ev);drop();
});
for(const event of ['lostpointercapture','pointercancel'])hud.addEventListener(event,ev=>{
  if(ev.pointerId===finger)drop();
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&game.riding&&!game.done)pause(true);
});
hud.addEventListener('contextmenu',ev=>ev.preventDefault());
