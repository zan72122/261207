import {T,group,dispose,air,sunlight,pi,tau,sin,cos,abs,min,max,smooth,clamp,random,pearl} from './model.js';
import {sky,garden,palaceHall,windowSource,panes} from './world.js';
import {createSource,loseColor,stops} from './creatures.js';
import {princess,tailor,ballGown} from './princess.js';

const $=id=>document.getElementById(id), canvas=$('world');
const scene=new T.Scene(), camera=new T.PerspectiveCamera(35.5,1,.1,100);
camera.layers.enable(1);
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
const sun=sunlight(renderer,scene), dome=sky(scene);
air.mist.value.setRGB(.918,.89,1);
const pearlWhite=0xfff4da;
const stopsLayout=[
  [-2.405,.924,1.148],[2.434,.836,1.115],[-4.433,-1.64,1.26],[4.433,-1.64,1.26],
  [-2.966,3.522,1.038],[2.966,3.522,1.038]
];
const stageNames=['MEADOW','ZOO','WINDOWS','BALL'];
const state={
  stop:0,id:'EXPLORE',dyes:[],followers:[],taken:0,items:[],drain:0,
  selected:null,gesture:null,walk:null,look:'',turn:0,spin:0,ballX:0,ballZ:0
};
let viewW,viewH,scale,quality=1,backdrop,player,clock=0,previous=0,lastInput=0,lastSun=-10,dirty=true;
let sound=true,audio,swatch,stage;
const next=$('next'), slots=$('slots'),hint=$('hint'),glove=$('guide'),drop=$('drop'),spill=$('spill'),ribbon=$('ribbon');
const color=c=>'#'+c.toString(16).padStart(6,'0');
const needed=()=>state.stop===6?4:2;
const canWalk=()=>!state.walk&&!state.selected&&state.taken>=needed()&&state.stop<7;
const phase=()=>state.stop===7?3:state.stop===6?2:state.stop>=3?1:0;
const rnd=random(1984);

// Short tactile sound effects. Each droplet has its own timbre and pitch.
function tone(hz,end,duration,vol=.1,delay=0){
  if(!audio||!sound)return;
  const t=audio.currentTime+delay, osc=audio.createOscillator(), gain=audio.createGain();
  osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration);
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.009);
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+duration+.015);
}
function unlock(){
  if(!sound)return;
  const AC=window.AudioContext||window.webkitAudioContext;
  if(AC&&!audio)audio=new AC();
  if(audio?.state==='suspended')audio.resume().catch(()=>{});
}
function fit(){
  viewW=innerWidth;viewH=innerHeight;scale=min(viewW/1194,viewH/834);
  camera.aspect=viewW/viewH;
  camera.fov=2*Math.atan(Math.tan(35.5*pi/360)*max(1,1.414/camera.aspect))*180/pi;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(min(devicePixelRatio||1,1.5,Math.sqrt(1720000/(viewW*viewH)))*quality);
  renderer.setSize(viewW,viewH,false);dirty=true;
}
fit();
addEventListener('resize',fit);

function screen(object,x,y,z){
  const p=new T.Vector3(x,y,z).applyMatrix4(object.matrixWorld).project(camera);
  return {x:(p.x+1)*viewW/2,y:(1-p.y)*viewH/2};
}
function target(s){
  const isWindow=s.dye.kind==='window', flower=s.dye.kind==='flower';
  const center=screen(s.g,0,isWindow?2.855:flower?.934:s.height*.494,.138);
  const base=screen(s.g,0,isWindow?.538:0,0), top=screen(s.g,0,s.height,0);
  const w=abs(screen(s.g,isWindow?1.148:flower?.703:.742,.7,.2).x-center.x);
  return {...center,w:max(24,w),h:max(25,(base.y-top.y)*.562)};
}
function gown(){
  const waist=screen(player.root,0,1.593,.21), base=screen(player.root,0,.194,1.137);
  const w=abs(screen(player.root,1.304,.351,0).x-waist.x);
  return {x:waist.x,y:waist.y+(base.y-waist.y)*.59,w,top:waist.y,bottom:base.y};
}
function onDress(x,y){
  const d=gown(), t=(y-d.top)/(d.bottom-d.top);
  return t>=-.132 && t<=1.126 && abs(x-d.x)<=d.w*(.554+.58*clamp(t));
}
function hit(x,y){
  let chosen=null,best=1.17;
  for(const s of state.items){
    if(s.stolen)continue;
    const a=target(s), dx=abs(x-a.x)/a.w,dy=abs(y-a.y)/a.h;
    const dist=s.dye.kind==='window'?max(dx,dy):Math.hypot(dx,dy);
    if(dist<best){best=dist;chosen=s}
  }
  return chosen;
}

function hud(){
  const p=phase();
  document.querySelectorAll('#route div').forEach((el,i)=>el.className=i===p?'current':i<p?'done':'locked');
  $('route').setAttribute('aria-label',stageNames[p]);
  $('progress').hidden=p===3||!!state.walk;
  next.disabled=!canWalk();
  const local=state.dyes.slice(-state.taken);
  slots.replaceChildren();
  for(let j=0;j<needed();j++){
    const c=j<state.taken?color(local[j].color):'#d2ad87';
    slots.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 36 42"><path d="M18 2L34 21 18 40 2 21Z" fill="${c}" stroke="${j<state.taken?'#dc882a':'#ae7552'}" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 4L30 20 18 15 6 20Z" fill="#fff" opacity=".47"/><path d="M18 16L30 21 18 37Z" fill="#663145" opacity=".18"/><path d="M6 21L18 16 18 37Z" fill="#fff" opacity=".19"/></svg>`);
  }
}
function setState(id){
  state.id=id;
  canvas.dataset.state=id;
  canvas.dataset.stop=state.stop;
  canvas.dataset.colors=state.dyes.length;
  canvas.dataset.followers=state.followers.length;
  canvas.dataset.look=state.look;
  canvas.dataset.taken=state.taken;
  hud();
}
function buildStop(index){
  if(backdrop)dispose(backdrop);
  backdrop=group(scene);
  state.stop=index; state.taken=0;state.items=[];stage=phase();
  dome.material.uniforms.inside.value=stage>=2?1:0;
  if(index<6){
    garden(backdrop,index);
    state.items=stops[index].map((name,j)=>{
      let [x,z,s]=stopsLayout[j];
      if(index>=3){
        if(j>1)s=j>=4?.78:1.04;
        if(name==='giraffe')s*=.91;
        if(j>3){z-=.15;x*=1.035}
      }
      return createSource(backdrop,name,x,z,s);
    });
  }else{
    const ball=index===7;
    palaceHall(backdrop,ball);
    for(let j=0;j<4;j++)state.items.push(windowSource(backdrop,stops[6][j],panes[j],ball));
    if(ball){
      state.look=ballGown(player,state.dyes,state.followers.length);
      sparkle(0,1.426,.98,state.dyes[state.dyes.length-1].color);
    }
  }
  setState(index===7?'BALL_'+state.look:'EXPLORE');
  dirty=true;
}
function init(){
  if(player)dispose(player.root);
  for(const s of state.followers)dispose(s.g);
  Object.assign(state,{dyes:[],followers:[],turn:0,spin:0,ballX:0,ballZ:0,look:'',drain:0,selected:null,walk:null,gesture:null});
  air.drain.value=0;player=princess(scene);buildStop(0);
  lastInput=clock;clearFx();
}

// Glints and blossom petals are small solid objects, batched into instance buffers.
function motes(n,shape){
  const m=new T.InstancedMesh(shape,new T.MeshBasicMaterial({toneMapped:false,side:T.DoubleSide}),n);
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.layers.set(1);scene.add(m);return m;
}
const starShape=new T.Shape();
for(let i=0;i<8;i++){
  const a=i*pi/4,r=i%2?.244:1;
  starShape[i?'lineTo':'moveTo'](r*sin(a)*.737,r*cos(a));
}
const stars=motes(144,new T.ShapeGeometry(starShape)), petals=motes(76,new T.SphereGeometry(1,6,4));
const seed=Array.from({length:144},()=>[rnd(),rnd(),rnd(),rnd()]);
const stamp=new T.Object3D(), hue=new T.Color();
let burstTime=-10,burstColor,burstCenter;
function put(m,x,y,z,w,h,d,r,c){
  stamp.position.set(x,y,z);stamp.rotation.set(0,0,r);stamp.scale.set(w,h,d);stamp.updateMatrix();
  m.setMatrixAt(m.count,stamp.matrix);m.setColorAt(m.count++,hue.setHex(c));
}
function sparkle(x,y,z,c){
  burstTime=clock;burstCenter={x,y,z};burstColor=c;
}
function particles(){
  stars.count=petals.count=0;
  for(let i=0;i<(stage<2?42:stage===3?72:24);i++){
    const [a,b,c,d]=seed[i],t=clock*(.24+a*.27)+a*19;
    const x=b*13-6.5+.51*sin(t),z=c*9-5.4;
    const y=6.1-((d*6.2+clock*(.361+a*.313))%6.2);
    const r=.017+.049*d;
    if(i%3===0&&stage<2)put(petals,x,y,z,r*.93,r*.53,r*.236,2*t,air.drain.value<.54?0xffaec0:pearl);
    else{
      const w=r*max(0,sin(t*3.754));
      put(stars,x,y,z,w,w,w,.23,stage===3?0xffdb80:pearlWhite);
    }
  }
  for(const s of state.items){
    if(s.stolen)continue;
    const [a,b]=seed[state.items.indexOf(s)];
    for(let j=0;j<2;j++){
      const t=clock*2.66+a*34+j*2.621;
      const w=(.091+.057*b)*(.13+.87*max(0,sin(t)));
      put(stars,s.g.position.x+(j?1:-1)*.494,s.height*s.g.scale.x*(j?.8:.93)+.04*sin(t),s.g.position.z+.422,w,w,w,.08*cos(t),j?0xfff6af:pearl);
    }
  }
  const shoulder=player.root.position;
  for(let i=0;i<(stage===3?17:4);i++){
    const [a,b,c]=seed[i];
    const w=(.057+a*.064)*max(0,cos(clock*3.274+b*28))**3;
    const x=i<4?(i%2?1:-1)*(i<2?.415:1.061):2.32*sin(tau*c);
    const y=i<4?(i<2?3.48:.476):1.74+1.62*cos(tau*c);
    put(stars,shoulder.x+x,shoulder.y+y,shoulder.z+.526,w,w,w,.154,0xfff6bf);
  }
  const elapsed=clock-burstTime;
  if(elapsed<.936){
    for(let i=0;i<36;i++){
      const [a,b,c,d]=seed[i],r=.048+.066*d;
      const x=burstCenter.x+(a-.5)*4.67*elapsed,y=burstCenter.y+elapsed*(3*b+1.526)-elapsed**2*3.71;
      const z=burstCenter.z+(c-.33)*elapsed*2.38,w=r*(1-elapsed);
      put(stars,x,y,z,w,w,w,d*4+elapsed,i%3?pearlWhite:burstColor);
    }
  }
  for(const m of [stars,petals]){
    m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;
  }
}

function clearFx(){
  for(const el of [hint,drop,ribbon,spill])el.style.display='none';
  glove.hidden=true;swatch=null;
}
function dyeSymbol(dye){
  const c=color(dye.color),a=color(dye.accent);
  drop.setAttribute('fill',c);
  const shapes={
    stripe:'<path d="M-21 15L12 2 -13 19ZM-11 25L21 11 0 26Z"/>',
    dot:'<circle cx="7" cy="4" r="6"/><circle cx="-9" cy="17" r="5"/><circle cx="12" cy="21" r="4"/>',
    gem:'<path d="M0 -6L14 10 0 26 -14 10Z"/>',
    petal:'<path d="M0 23Q-25 13 -17 7Q-12 4 -5 13Q-9 -5 0 -5Q9 -5 5 13Q12 4 17 7Q25 13 0 23Z"/>'
  };
  $('print').innerHTML=shapes[dye.pattern];$('print').setAttribute('fill',a);
  ribbon.children[1].style.stroke=c;ribbon.children[2].style.stroke=a;
}
function drawThread(x,y){
  const a=target(state.selected), curve=`M${a.x} ${a.y}Q${(a.x+x)*.5} ${(a.y+y)*.5-abs(a.x-x)*.3} ${x} ${y}`;
  for(const p of ribbon.children)p.setAttribute('d',curve);
  ribbon.style.display='block';drop.style.display='block';
  drop.setAttribute('transform',`translate(${x},${y}) scale(${max(.82,scale)})`);
}
function select(s,x,y){
  clearFx();state.selected=s;
  dyeSymbol(s.dye);swatch={x,y};
  tone(285,720,.182,.066);
  setState('PULL');drawThread(x,y);
}
function fail(x,y){
  const {dye}=state.selected;
  state.selected=null;clearFx();
  spill.setAttribute('fill',color(dye.color));spill.setAttribute('transform',`translate(${x},${y})`);
  spill.style.display='block';tone(239,65,.286,.135);
  setState('SPILL');
}
function attach(){
  const source=state.selected;
  if(!source||source.stolen)return;
  state.selected=null;clearFx();
  // A valid transfer creates a permanent fabric layer. Only its owner loses colour.
  state.dyes.push(source.dye);tailor(player,state.dyes);
  source.stolen=state.dyes[state.dyes.length-1]===source.dye;
  source.white=1;
  for(const part of source.parts)part.material.uniforms.bleach.value=source.white;
  state.taken=state.items.filter(s=>s.stolen).length;
  if(source.white===1&&source.dye.kind==='animal'){
    loseColor(source);scene.attach(source.g);
    source.joined=clock; source.from=source.g.position.clone();source.origScale=source.g.scale.x;
    state.followers.push(source);
  }
  state.turn=Math.atan2(sin(state.turn),cos(state.turn));state.spin=-state.turn;
  const count=state.followers.length;
  state.look=count>=12?'WINGS':count>=6?'FAN':'TRAIN';
  const extra=state.dyes.length-2*min(6,state.stop)-state.taken;
  state.drain=stage===2?.406+.593*state.taken/4:
      min(.955,min(6,state.stop)*.067+extra*.017+state.taken*.127);
  sparkle(0,1.084,1.19,source.dye.color);
  tone(770+(source.dye.color%371),1311,.358,.103);
  tone(2224,1967,.49,.033,.06);
  dirty=true;setState('SEWN');
}

function guide(){
  const idle=clock-lastInput;
  const s=state.selected||state.items.find(item=>!item.stolen);
  if(!s||state.walk||state.gesture||stage===3||!$('confirm').hidden||
    (!state.selected&&(idle<2.35||state.taken>0&&idle<8||state.id==='SPILL'))){
    glove.hidden=true;hint.style.display='none';return;
  }
  const t=state.selected?.75:((idle-2.35)%5)/2.193;
  glove.hidden=t>1;hint.style.display=t>1?'none':'block';
  if(t>1)return;
  const a=state.selected?swatch:target(s),d=gown(), dx=d.x-a.x,dy=d.y-a.y,f=smooth((t-.146)*1.45);
  const arch=max(58,abs(dx)*.37);
  hint.children[0].setAttribute('d',`M${a.x} ${a.y} Q${(a.x+d.x)/2} ${(a.y+d.y)/2-arch} ${d.x} ${d.y}`);
  const circle=hint.children[1];
  circle.setAttribute('r',scale*(31+5*sin(clock*6)));
  circle.setAttribute('cx',d.x);circle.setAttribute('cy',d.y);
  glove.style.left=a.x+dx*f+'px';glove.style.top=a.y+dy*f-2*arch*f*(1-f)+'px';
}

function down(e){
  if(state.gesture||state.walk||!$('confirm').hidden||e.button!==0)return;
  unlock();lastInput=clock;
  const x=e.clientX,y=e.clientY;
  const s=hit(x,y),held=state.selected;
  state.gesture={x,y,lastX:x,lastY:y,dist:0,id:e.pointerId,held:!!held};
  canvas.setPointerCapture(e.pointerId);
  hint.style.display='none';glove.hidden=true;
  if(stage===3)return;
  if(s&&s!==held){
    state.gesture.held=false;select(s,x,y);
  }else if(!held){
    clearFx();setState('EXPLORE');
  }
}
function move(e){
  const g=state.gesture;
  if(!g||g.id!==e.pointerId)return;
  const x=e.clientX,y=e.clientY;
  g.dist=max(g.dist,Math.hypot(x-g.x,y-g.y));
  if(stage===3){
    state.turn+=(x-g.lastX)*.014/scale;
    state.ballX=clamp((x/viewW-.5)*5,-1.83,1.83);
    state.ballZ=clamp((y/viewH-.553)*4,-.94,1.51);
  }else if(!state.selected&&g.dist>12){
    state.turn+=(x-g.lastX)*.013/scale;
  }else if(state.selected){
    swatch={x,y};drawThread(x,y);
  }
  g.lastX=x;g.lastY=y;
}
function up(e){
  const g=state.gesture;
  if(!g||g.id!==e.pointerId)return;
  const x=e.clientX,y=e.clientY;
  const tap=max(g.dist,Math.hypot(x-g.x,y-g.y))<max(11,15*scale);
  state.gesture=null;lastInput=clock;
  if(stage===3){
    if(tap){
      state.spin=(x<viewW/2?-1:1)*tau;state.ballX=clamp((x/viewW-.5)*4,-1.72,1.72);
      state.ballZ=clamp((y/viewH-.553)*4,-.94,1.51);
      sparkle(player.root.position.x,1.8,player.root.position.z+.9,state.dyes[state.dyes.length-1].color);
      tone(477,1464,.5,.1);
    }
    return;
  }
  if(!state.selected){
    if(onDress(x,y)&&tap)state.spin=x<viewW*.5?-tau:tau;
    return;
  }
  if(onDress(x,y))attach();
  else if(tap&&!g.held){
    const a=target(state.selected);
    swatch={x:a.x+(a.x<viewW/2?1:-1)*a.w*.778,y:max(108,a.y-a.h*.669)};
    drawThread(swatch.x,swatch.y);setState('HELD');
  }else fail(x,y);
}
canvas.addEventListener('pointerdown',down);
canvas.addEventListener('pointermove',move);
canvas.addEventListener('pointerup',up);
canvas.addEventListener('pointercancel',e=>{
  if(e.pointerId===state.gesture?.id){
    state.gesture=null;
    if(state.selected)fail(swatch.x,swatch.y);
  }
});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
next.onclick=()=>{
  if(!canWalk()||state.gesture)return;
  unlock();clearFx();tone(473,1402,.46,.096);
  state.turn=Math.atan2(sin(state.turn),cos(state.turn));state.spin=-state.turn;
  state.walk={to:state.stop+1,start:clock,changed:false};
  lastInput=clock;setState('WALK');
};
$('sound').onclick=()=>{
  sound=!sound;$('sound').setAttribute('aria-pressed',String(sound));unlock();tone(520,872,.138);
};
$('restart').onclick=()=>{if(!state.gesture)$('confirm').hidden=false};
$('cancel').onclick=()=>{$('confirm').hidden=true;lastInput=clock};
$('again').onclick=()=>{$('confirm').hidden=true;canvas.style.opacity=1;init()};

const queue=[
  [-1.704,-.919],[-2.488,-1.799],[-3.351,-2.464],[-4.177,-3.471],[-3.13,-4.04],[-2.089,-4.15],[-1.068,-4.15],
  [0,-4.15],[1.068,-4.15],[2.089,-4.15],[3.13,-4.04],[4.177,-3.471],[3.351,-2.464],[2.488,-1.799],[1.704,-.919],
  [1.655,.145],[2.555,.635],[3.375,.034],[3.664,-.974],[2.887,-1.57],[1.997,-1.342]
];
function follow(dt,stride){
  const n=state.followers.length,ball=stage===3;
  state.followers.forEach((s,i)=>{
    const age=clock-s.joined, f=smooth(age/.97), step=clock*8-i*.934;
    const [u,v]=queue[i], castle=stage===2;
    // Each place in the queue reaches the walking princess a little later.
    let x=u+stride, z=castle?v*.686:v;
    const small=n>14?.551:n>7?.619:.702;
    let scale=small, facing=.58;
    if(ball){
      const a=tau*(i/n+.54)+clock*(.144+.004*n);
      const r=3.28+(i%2)*.47;
      x=player.root.position.x*.488+sin(a)*r;
      z=player.root.position.z*.394+cos(a)*r*.683-.247;
      scale=n>15?.51:n>8?.621:.758;
      facing=sin(a)*-.62+.4;
    }
    const pos=s.g.position, delay=1-Math.exp(-dt*(state.walk?6.3-i*.172:7));
    if(f<1){
      pos.lerpVectors(s.from,new T.Vector3(x,0,z),f);
      pos.y=sin(f*pi)*.4;
    }else{
      pos.x+=(x-pos.x)*delay;pos.z+=(z-pos.z)*delay;
      pos.y=(ball||state.walk)?.158*abs(sin(step)):0;
    }
    s.g.rotation.y+=((ball?facing:state.walk?1.317:-Math.sign(x)*.58)-s.g.rotation.y)*delay;
    s.g.scale.setScalar(s.origScale*(1-f)+scale*f);
    s.face.rotation.x= .187+.066*sin(step*.5);
    s.face.rotation.z=.082*sin(step*.4);
  });
}
function idleSources(){
  for(let j=0;j<state.items.length;j++){
    const s=state.items[j],flower=s.dye.kind==='flower';
    if(s.stolen&&!flower)continue;
    const selected=state.selected===s;
    if(!s.stolen){
      let peel=0;
      if(selected&&swatch){
        const a=target(s);
        peel=clamp(Math.hypot(swatch.x-a.x,swatch.y-a.y)/(viewH*.255));
      }
      for(const m of s.parts){
        m.material.uniforms.bleach.value=peel*.845;
        m.material.uniforms.flash.value=selected?.106:0;
      }
    }
    if(s.dye.kind==='window')continue;
    const t=clock*1.78+j*2.687;
    s.face.rotation.x=flower?(s.stolen?.803:-.21):-.077+.05*cos(t);
    s.face.rotation.z=(flower?.157:.116)*sin(t*.666);
    s.root.rotation.z=s.stolen?.291:(flower?.082:.036)*sin(t);
    s.root.position.y=flower?(s.stolen?-.219:0):.033+.033*sin(t);
  }
}

// Stay below the native Retina fill rate and take smaller steps on thermally
// constrained devices. Slow, backgrounded frames do not trigger reallocation.
let sumTime=0, samples=0;
function adapt(elapsed){
  if(document.hidden||state.walk||elapsed>.25||elapsed<.004)return;
  sumTime+=elapsed;
  if(++samples<60)return;
  const ms=1000*sumTime/samples;
  sumTime=samples=0;
  if(ms>31 && quality>.72){
    quality=max(.72,quality-.14);fit();
  }else if(ms<18 && quality<1){
    quality=min(1,quality+.07);fit();
  }
}
function animate(t){
  const elapsed=previous?(t-previous)*.001:.016,dt=min(.16,elapsed);
  adapt(elapsed);previous=t;clock+=min(.6,elapsed);
  let stride=0,travel=0,lift=0;
  const w=state.walk;
  if(w){
    const f=clamp((clock-w.start)/1.575);
    if(f>=.5&&!w.changed){
      w.changed=true;buildStop(w.to);
      state.drain=stage===3?1:stage===2?.406:min(.735,state.stop*.067+(state.dyes.length-state.stop*2)*.017);
      air.drain.value=state.drain;
    }
    stride=(smooth(f)-(w.changed?1:0))*7.423;
    travel=sin(pi*f);lift=abs(sin(f*pi*6))*.127;
    canvas.style.opacity=1-smooth((.185-abs(f-.5))/.17);
    if(f>=1){state.walk=null;lastInput=clock;canvas.style.opacity=1;hud()}
  }
  const ball=stage===3;
  const speed=1-Math.exp(-dt*5.72);
  air.drain.value+=(state.drain-air.drain.value)*speed;
  const spin=state.spin*(1-Math.exp(-dt*3.957));state.turn+=spin;state.spin-=spin;
  const pos=player.root.position;
  if(ball){
    pos.x+=(state.ballX-pos.x)*speed;pos.z+=(state.ballZ-pos.z)*speed;
  }else pos.set(stride,0,0);
  player.root.rotation.y=state.turn+sin(clock*.808)*.097+travel*1.416+(ball?.314*sin(clock*1.73):0);
  player.body.position.y=lift+.012*sin(clock*2.673)+(ball?.099*abs(sin(clock*3.3)):0);
  player.torso.rotation.z=sin(clock*1.733)*(ball?.068:.023);
  player.h.rotation.y=sin(clock*1.267)*.074+(state.selected?clamp((swatch.x-viewW*.5)/viewW)*.619:0);
  player.h.rotation.x=-.057+.028*sin(clock*1.676);
  player.eyes.scale.y=max(.085,clamp(abs((clock+.742)%4.361-2.186)*11.59));
  player.arms.forEach((m,i)=>m.rotation.z=(i?1:-1)*(.628+.159*sin(clock*2.519+i)+
    (state.selected?.474:0)+(ball?.533+.256*sin(clock*2.356):0)));
  player.skirt.rotation.y=.068*sin(clock*1.561)-spin*.45;
  player.regalia.rotation.z=.028*cos(clock*3.226);
  player.regalia.scale.x=1+.073*sin(clock*2.45);
  const puff=1+.137*max(0,1-(clock-burstTime)*2.612);
  player.skirt.scale.set(puff,1,puff);
  const pan=ball?1.743*sin(clock*.414):.626*sin(clock*.239);
  camera.position.set(pan+stride*.73+pos.x*.26,
    (ball?3.791:3.62)+.101*sin(clock*.372)+.61*travel,
    (ball?10.525:11.57)+.132*cos(clock*.468)-.938*travel);
  camera.lookAt(stride*.737+pos.x*.263,ball?1.771:1.75,0);
  camera.updateMatrixWorld();
  follow(dt,stride);idleSources();particles();
  guide();
  if(state.selected)drawThread(swatch.x,swatch.y);
  if(air.shadows.value&&(dirty||clock-lastSun>(state.walk||ball||clock-burstTime<1?.055:.15))){
    lastSun=clock;sun(pos.x);dirty=false;
  }
  renderer.render(scene,camera);
  requestAnimationFrame(animate);
}
init();
requestAnimationFrame(animate);
