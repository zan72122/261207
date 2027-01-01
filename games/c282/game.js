'use strict';
const amounts=$('amounts'),season=$('season'),again=$('again'),finish=$('finish'),gauge=$('gauge'),grab=$('grab'),ghost=$('ghost'),aim=$('aim');
let sound=true,context,nextSound=0;
function wake(){
 if(!sound||!window.AudioContext&&!window.webkitAudioContext)return;
 context??=new (window.AudioContext||window.webkitAudioContext)();
 if(context.state==='suspended')context.resume()
}
// Short, pitch-swept impact and bubble effects, with a rate limit during the plume.
function pop(f,d=.1,v=.065,end=1.9){
 if(!context||!sound||context.state!=='running')return;
 let t=context.currentTime;
 if(d<=.078&&t<nextSound)return;
 nextSound=t+.042;
 const node=context.createOscillator(),gain=context.createGain();
 node.type='sine';node.frequency.setValueAtTime(f,t);node.frequency.exponentialRampToValueAtTime(f*end,t+d*.8);
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(v,t+.008);gain.gain.exponentialRampToValueAtTime(.0001,t+d);
 node.connect(gain).connect(context.destination);node.start();node.stop(t+d)
}
$('audio').onclick=()=>{sound=!sound;speaker(sound);wake();pop(560)};
const counts=[1,100,1600,7200],limits=[2,18,1020,2200000],duration=[.01,4.2,4.8,6.6];
const dust=batch(new T.OctahedronGeometry(1),7500),bits=batch(cube,160),dots=batch(soft,18),flying=[],debris=[];
const ray=new T.Raycaster(),point=new V(),plane=new T.Plane(new V(0,0,1),-1.48);
const start=new V(),end=new V(),v2=new V();
let mode='READY',outcome='',selected=1,scored=0,flavor=-1,payload=0,spawned=0,tossed=0,landedBefore=0,chosen=100,peakLoad=0;
let t=0,heat=0,elapsed=0,release=0,flight=0,expansion=0,remaining=0,hover=0;
let hx=4.72,hy=6.15,tx=hx,ty=hy,banking=0,tip=0,wind=0,dropX=0;
let gesture=null,shotRandom=rng(125),jitter=rng(682);
let history=[],baseProfile=0;
function mark(state){
 mode=state;
 history.push({state,seconds:+elapsed.toFixed(3),x:+hx.toFixed(2),basket:payload,ground:bankCount-landedBefore});
 if(history.length>32)history.shift();
 world.dataset.state=mode
}
function select(i){
 selected=i;
 [...amounts.children].forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
}
function score(){
 const out=$('score').querySelector('output');
 out.textContent=scored.toLocaleString('en-US');
 out.style.fontSize='calc('+clamp(25/out.textContent.length,2.45,4.15)+' * var(--u))'
}
function clearGesture(){gesture=null;ghost.hidden=true;dots.count=0}
function ready(reset=false){
 if(reset){clearBank();scored=0;select(1);score()}
 clearGesture();
 flying.length=debris.length=0;
 bits.count=seeds.count=poofs.count=bursts.count=tiny.count=cargo.count=0;
 payload=heat=elapsed=flight=release=spawned=peakLoad=tossed=remaining=tip=0;
 landedBefore=bankCount;baseProfile=profile;flavor=-1;outcome='';history=[];
 hx=tx=4.72;ty=6.15;hy=ty+4.18*profile**2;
 banking=0;ship.rotation.z=0;cabin.position.y=2.27;
 mark('READY');finish.hidden=season.hidden=grab.hidden=gauge.hidden=true;
 amounts.hidden=aim.hidden=false;
 loadBasket(0,0,-1)
}
$('reset').onclick=()=>{wake();pop(326,.17,.05,.5);ready(true)};
again.onclick=()=>{wake();pop(483);ready()};
function complete(){
 mark(outcome);finish.hidden=false;
 let success=mode==='SERVED';
 again.classList.toggle('won',success);
 again.innerHTML=success?svg('<path d="M32 15L79 50 32 85Z" stroke="#173b51" stroke-width="11" fill="#fff"/>'):retry;
 again.setAttribute('aria-label',success?'次の豆':'もう一度');
 season.hidden=grab.hidden=gauge.hidden=true
}
let scaleCap=1.5;
function resize(){
 const aspect=innerWidth/innerHeight;
 camera.aspect=aspect;
 camera.fov=2*Math.atan(Math.tan(39*pi/360)*max(1,1.34/aspect))*180/pi;
 camera.updateProjectionMatrix();renderer.setPixelRatio(min(devicePixelRatio,scaleCap,Math.sqrt(1920000/(innerWidth*innerHeight))));
 renderer.setSize(innerWidth,innerHeight,false)
}
function project(v){point.copy(v).project(camera);return {x:(point.x+1)*innerWidth/2,y:(1-point.y)*innerHeight/2}}
function position(el,p){el.style.left=p.x+'px';el.style.top=p.y+'px'}
function shootRay(x,y){ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera)}
function aimAt(x,y){
 const target=aim.getBoundingClientRect();
 if(x>=target.left&&x<=target.right&&y>=target.top-8&&y<=target.bottom){
  end.set(0,lip,0);return true
 }
 shootRay(x,y);let hit=ray.intersectObject(lava,false)[0];
 if(hit&&Math.hypot(hit.point.x,hit.point.z)<=vent+.11){end.copy(hit.point);return true}
 // A sky or beach miss stays outside the hot zone, including on a direct
 // throw over the far lip. Keep the unpopped kernels where the miss landed.
 ray.ray.intersectPlane(plane,end);
 const dx=end.x,dz=(lip-end.y)*2.65,a=Math.atan2(dx,dz);
 const r=clamp(Math.hypot(dx,dz),3.75,7.7);
 end.set(r*sin(a),groundY(r,a)+.34,r*cos(a));
 return false
}
function placeShip(x,y){
 shootRay(x,y);ray.ray.intersectPlane(plane,v2);
 tx=clamp(v2.x,-8.4,8.4);
 ty=clamp(v2.y-4.18*profile**2,5.55,7.18)
}
function tossFrom(){
 const r=amounts.children[selected].getBoundingClientRect();
 shootRay(r.x+r.width*.5,r.y+r.height*.33);
 ray.ray.intersectPlane(new T.Plane(new V(0,0,1),-7.8),start)
}
function ballistic(u,v){
 v.lerpVectors(start,end,u);v.y+=u*(1-u)*13;return v
}
function preview(x,y){
 const hit=aimAt(x,y);
 tossFrom();dots.count=0;
 for(let i=1;i<=16;i++){
  let p=ballistic(i/16,v2);stamp(dots,p.x,p.y,p.z,i===16?.21:.062,t,hit?0xfff9c4:0xff7255)
 }
 upload(dots)
}
function toss(x,y){
 if(mode!=='READY')return;
 const hit=aimAt(x,y);
 tossFrom();
 chosen=sizes[selected];
 shotRandom=rng(139+selected*749);
 tossed=min(chosen,[1,100,160,240][selected]);
 heat=0;wind=hit?end.x:0;remaining=chosen;
 mark(hit?'THROW':'WIDE');
 amounts.hidden=aim.hidden=true;
 if(hit){season.hidden=false;season.className='tray idle';grab.hidden=false}
 pop(190,.22,.063,3.4)
}
function spray(x,y,z,color,n,confetti=false){
 for(let i=0;i<n&&debris.length<160;i++){
  const a=jitter()*tau,k=1+jitter()*4;
  debris.push({x,y,z,vx:k*sin(a),vy:confetti?k*jitter()+2:k,vz:k*cos(a),age:0,s:confetti?.138:.082,c:color||[gold,ivory,red,0x23efca,0xea4b94][i%5]})
 }
}
function seal(i){
 if(!['ERUPT','LOADED'].includes(mode)||!payload||outcome||payload>=limits[selected])return;
 flavor=i;scored+=payload;score();release=0;outcome='SERVED';dropX=hx;
 loadBasket(payload,payload/limits[selected],flavor);
 mark('SEASONED');
 gauge.hidden=grab.hidden=season.hidden=true;
 pop(564,.26,.1,2.7)
}
function overload(){
 outcome='OVERLOAD';dropX=hx;release=0;
 gauge.hidden=grab.hidden=season.hidden=true;
 mark('SPILL');pop(230,.46,.18,.21)
}
function catchable(){return ['THROW','HEAT','ERUPT','LOADED'].includes(mode)}
function pointerDown(e){
 if(e.target.closest('nav,#finish'))return;
 if(gesture){
  const flavorButton=e.target.closest('[data-flavor]');
  if(gesture.kind==='ship'&&flavorButton)seal(+flavorButton.dataset.flavor);
  return
 }
 wake();
 const {clientX:x,clientY:y,pointerId:id}=e;
 let el=e.target.closest('button'),kind;
 const b=project(ship.position),scale=innerHeight/834;
 if(el?.dataset.size!==undefined&&mode==='READY'){
  select(+el.dataset.size);pop(275+selected*95);kind='seed'
 }else if(el?.dataset.flavor!==undefined&&catchable()){
  if(!payload){pop(127,.08);return}
  kind='spice'
 }else if(catchable()||mode==='READY'&&abs(x-b.x)<92*scale&&y>b.y-176*scale&&y<b.y+48*scale){
  kind='ship';grab.hidden=true;
 }else if(mode==='READY')kind='aim';
 if(!kind)return;
 const attached=kind==='ship'&&abs(x-b.x)<92*scale&&abs(y-b.y)<204*scale;
 gesture={id,kind,x,y,el,drag:false,ox:attached?b.x-x:0,oy:attached?b.y-y:0};
 e.target.setPointerCapture(id);
 if(kind==='ship'&&!attached)placeShip(x,y)
}
function pointerMove(e){
 const g=gesture;if(!g||e.pointerId!==g.id)return;
 const x=e.clientX,y=e.clientY;
 if(Math.hypot(x-g.x,y-g.y)>8)g.drag=true;
 if(g.kind==='ship'&&(mode==='READY'||catchable()))placeShip(x+g.ox,y+g.oy);
 else if(g.drag&&(g.kind==='seed'||g.kind==='aim'))preview(x,y);
 else if(g.drag&&g.kind==='spice'){
  if(ghost.hidden)ghost.innerHTML=g.el.innerHTML;
  ghost.hidden=false;position(ghost,{x,y})
 }
}
function pointerUp(e){
 const g=gesture;if(!g||g.id!==e.pointerId)return;
 const {clientX:x,clientY:y}=e,b=project(ship.position);
 if(g.kind==='aim'||g.kind==='seed'&&g.drag&&y<amounts.getBoundingClientRect().top)toss(x,y);
 if(g.kind==='spice'&&(!g.drag||Math.hypot(x-b.x,y-b.y)<innerHeight*.145))seal(+g.el.dataset.flavor);
 if(g.kind==='ship'&&g.drag&&(mode==='READY'||catchable()))placeShip(x+g.ox,y+g.oy);
 clearGesture()
}
const play=$('play');
play.addEventListener('pointerdown',pointerDown);
play.addEventListener('pointermove',pointerMove);
play.addEventListener('pointerup',pointerUp);
play.addEventListener('pointercancel',clearGesture);
window.addEventListener('resize',resize);
function launch(){
 const i=spawned++,n=counts[selected],weight=Math.floor((i+1)*chosen/n)-Math.floor(i*chosen/n);
 remaining-=weight;
 const a=shotRandom()*tau,p=shotRandom(),r=shotRandom(),single=!selected;
 let radius=single?0:[0,5.45,7.8,14.2][selected]*(.14+.86*p);
 const baseX=wind*.54,peak=(single?10.35:8.65+[0,3,5.3,10.4][selected]*r)+baseProfile*4.38;
 const xs=baseX+(single?0:shotRandom()-.5),zs=end.z*.3+(single?0:shotRandom()-.5);
 const rz=single?1.55:1.38+cos(a)*(.32+radius*.39);
 let rx=single?baseX:baseX+sin(a)*radius;
 // A wide spray scatters around both sides of the far lip.
 let angle=Math.atan2(rx,rz);
 if(selected===3&&cos(a)<-.55&&radius>4)angle=a;
 const speed=sqrt(2*15.5*(peak-lip)),tt=speed*2/15.5;
 flying.push({x:xs,y:lip,z:zs,vx:(rx-xs)/tt,vz:(rz-zs)/tt,vy:speed,age:0,w:weight,a:angle,u:shotRandom(),s:single?.48:(.164+.1*shotRandom())*(selected===3?.83:1),c:tones[i%5],roll:a,slide:-1,glaze:-1});
 if(i<5||i%16===0)pop(286+180*p,.07,.05)
}
function hitBasket(p){
 payload+=p.w;peakLoad=max(payload,peakLoad);
 loadBasket(payload,payload/limits[selected],-1);
 grab.hidden=true;season.className='tray live';
 if(payload>=limits[selected])overload();
 else{if(payload===p.w)mark('LOADED');pop(732,.075,.062,1.53)}
}
function unload(){
 let units=min(54,payload),a0=clamp(dropX/7,-.98,.98);
 const post=flavor>=0;
 for(let i=0;i<units;i++){
  const w=Math.floor((i+1)*payload/units)-Math.floor(i*payload/units);
  flying.push({x:hx+(jitter()-.5)*1.28,y:hy+.36+jitter()*.6,z:1.95,vx:0,vy:0,vz:0,age:0,w,a:a0+(jitter()-.5)*.73,u:jitter(),s:units===1?.45:.27,c:post?glazes[flavor]:tones[i%5],roll:i,slide:0,glaze:flavor})
 }
 payload=0;loadBasket(0,0,-1);
 if(post)spray(hx,hy+1,1.6,null,90,true)
}
function movePuffs(dt){
 for(let i=flying.length-1;i>=0;i--){
  let p=flying[i],gone=false;
  p.age+=dt;
  if(p.slide<0){
   const last=p.y;
   p.x+=dt*p.vx;p.z+=dt*p.vz;p.vy-=15.5*dt;p.y+=p.vy*dt;
   if(p.vy<0&&last>=hy&&p.y<hy&&catchable()&&((p.x-hx)/R)**2+((p.z-1.48)/1.4)**2<=1){
    hitBasket(p);gone=true
   }else if(p.vy<0&&p.y<=min(hy-.18,5.15+3.4*profile))p.slide=0
  }else{
   const u=p.glaze>=0?.12+.3*p.u:p.u;
   const r=bankRadius(p.a,u),y=heightAt(p.a,u,r);
   p.slide+=dt*(p.glaze>=0?1.58:2.61);
   const f=clamp(dt*6.5/max(.1,1-p.slide));
   p.x+=(r*sin(p.a)-p.x)*f;p.z+=(r*cos(p.a)-p.z)*f;
   p.y+=(y-p.y)*f*min(1,.23+p.slide*1.8);
   if(p.slide>=1){deposit(p.a,p.w,p.glaze,p.u);gone=true}
  }
  if(gone){flying[i]=flying[flying.length-1];flying.pop()}
 }
}
function step(dt){
 t+=dt;elapsed+=dt;
 const weight=payload/limits[selected];
 if(mode==='READY'||catchable()){
  const change=clamp((tx-hx)*dt*7,-dt*14,dt*14)*(1-.39*weight);
  hx+=change;
  banking+=(-change/dt*.014-banking)*min(1,dt*6);
  hy+=((ty+4.18*profile**2-.68*weight+.092*sin(t*2.7)+.064*weight*sin(29*t))-hy)*min(1,dt*6.4)
 }
 if(mode==='THROW'||mode==='WIDE'){
  flight+=dt*1.19;
  if(flight>=1){
   if(mode==='WIDE'){
    remaining=0;outcome='MISSED_RIM';pop(134,.22,.07,.42);
    spray(end.x,end.y,end.z,gold,12);complete()
   }else{
    mark('HEAT');spray(end.x,end.y,end.z,0xffaa00,31);pop(162,.28,.06,3.8)
   }
  }
 }else if(mode==='HEAT'){
  heat+=dt*(2.8-.17*Math.hypot(end.x,end.z));
  if(heat>=1){mark('ERUPT');hover=0;pop(120,.29,.18,2.35)}
 }
 if(['ERUPT','LOADED','SEASONED','SPILL'].includes(mode)){
  hover+=dt;
  let n=counts[selected],fraction=clamp(hover/duration[selected]);
  // A lumpy but monotone heat flux controls births, independently of draw rate.
  let births=Math.ceil(n*(fraction+.013*sin(12*pi*fraction)));
  while(spawned<min(n,births))launch();
  movePuffs(dt);
  if(bankChanged)updateProfile();
  if(outcome){
   release+=dt;
   const broken=outcome==='OVERLOAD';
   tip=(broken?-1:1)*clamp((release-(broken?0:.61))*3.5)*(broken?2.34:1.37);
   if(!broken&&release>.12&&release<.72&&debris.length<160){
    debris.push({x:hx-.85+.26*jitter(),y:hy+1.06,z:2.7,vx:1.5+jitter(),vy:-.36,vz:-1.03-jitter(),age:0,s:.086,c:glazes[flavor],sprinkle:true})
   }
   if(broken){
    hy+=(4.97+3.85*profile**2-hy)*dt*4;
    banking+=(-.27-banking)*dt*6;
    cabin.position.y=2.27+min(.74,release)
   }else{
    if(release>1.13)tip*=clamp(3.26-release*2);
    hx+=(clamp(dropX+3.6,4.8,7.4)-hx)*dt*1.2;
    hy+=(7.1+profile**2*4.3-hy)*dt*2;
    banking*=1-4*dt
   }
   if(payload&&abs(tip)>.65)unload()
  }
  if(spawned===n&&!flying.length&&!payload){
   if(!outcome)outcome='EMPTY';
   if(!release||release>1.65)complete()
  }
 }
 if(mode==='SERVED'||mode==='EMPTY')hy+=sin(t*2.3)*dt*.17;
 for(let j=debris.length-1;j>=0;j--){
  let p=debris[j];p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=dt*12;p.age+=dt;
  if(p.age>(p.sprinkle?.39:1.25))debris.splice(j,1)
 }
 const want=mode==='READY'?profile*.56:mode==='WIDE'||mode==='MISSED_RIM'?0:max(profile*.67,[0,.12,.4,1][selected]);
 expansion+=(want-expansion)*(1-Math.exp(-dt*1.73))
}
function showSeeds(){
 seeds.count=0;
 if(!['THROW','WIDE','HEAT','MISSED_RIM'].includes(mode))return;
 const miss=mode==='MISSED_RIM';
 for(let i=0;i<tossed;i++){
  const s=selected===0?.34:.118+sin(i)*.026,d=selected===0?0:.56+(selected*.13),u=clamp(flight*1.14-i/tossed*.14);
  const v=ballistic(u,v2);
  v.x+=sin(i*5.1)*d;v.z+=cos(i*1.35)*d;
  v.y+=.09+d*.41*sin(i*3.56);
  if(miss)v.y=max(.85,groundY(Math.hypot(v.x,v.z),Math.atan2(v.x,v.z))+.3);
  stamp(seeds,v.x,v.y,v.z,s,i+9*u)
 }
 upload(seeds)
}
let lastBankUpdate=-1;
function draw(){
 const e=expansion;
 camera.position.set(sin(t*.23)*.81+clamp(hx*.12,-.87,.87)-.47,10.9+e*9.35+.22*sin(.33*t),21+e*11+.47*sin(t*.37));
 camera.lookAt(hx*.047,5.13+2.65*e,0);
 camera.updateMatrixWorld();
 fly(t,hx,hy,payload/limits[selected],banking,tip);
 seasonVisual();
 environment(t,mode==='HEAT'?heat:remaining&&spawned?1:0);
 showSeeds();
 if(!flying.length||t-lastBankUpdate>.056){refreshBank();lastBankUpdate=t}
 poofs.count=bursts.count=tiny.count=dust.count=0;
 for(let i=0;i<flying.length;i++){
  let p=flying[i],s=p.s*clamp(.14+p.age*10);
  let b=i<84?poofs:i<882?bursts:tiny;
  stamp(b,p.x,p.y,p.z,s,p.roll+p.age*4,p.c);
  if(p.w>=10000&&p.glaze<0){
   let k=clamp(p.age*2)*.92;
   stamp(dust,p.x+k*sin(31*p.roll),p.y+k*cos(23*p.roll),p.z-k,s*.52,p.roll+p.age*6,p.c)
  }
 }
 bits.count=0;
 for(let p of debris)stamp(bits,p.x,p.y,p.z,p.s*clamp(1.3-p.age),p.age*17,p.c);
 upload(poofs,bursts,tiny,dust,bits);
 if(!aim.hidden)position(aim,project(v2.set(0,5.76,0)));
 const b=project(ship.position);
 if(!grab.hidden)position(grab,b);
 if(catchable()){
  const q=payload/limits[selected];
  gauge.hidden=false;gauge.className=q>.76?'hot':'';
  position(gauge,{x:b.x,y:b.y+innerHeight*(.089-.02*e)});
  gauge.firstElementChild.style.transform='scaleX('+q+')';
  gauge.firstElementChild.style.background=q>.76?'#ff4a35':q>.54?'#ffbd11':'#9af43d'
 }
 renderer.render(scene,camera)
}
// Sample sustained frame pressure. Do not change simulation, mass or hit tests.
let last,frames=0,sampleTime=0;
function loop(now){
 const delta=last===undefined?0:clamp((now-last)/1000,0,.1);
 last=now;
 if(++frames>75){
  const avg=(now-sampleTime)/frames;
  if(sampleTime>0&&avg>24&&renderer.getPixelRatio()>1){
   scaleCap=max(1,renderer.getPixelRatio()*.84);resize()
  }
  frames=0;sampleTime=now
 }
 for(let left=delta;left>1e-8;left-=1/90)step(min(1/90,left));
 draw();requestAnimationFrame(loop)
}
document.addEventListener('visibilitychange',()=>{last=undefined;clearGesture()});
resize();ready(true);loop(performance.now());
