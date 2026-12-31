const $ = id => document.getElementById(id);
const show = (el, yes) => el.toggleAttribute('hidden',!yes);
const canvas=renderer.domElement, tabs=[], earned=new Set();
const bits=group(scene);
let soundOn=true, audioCtx, noise;
function unlock() {
  if (!soundOn || !(window.AudioContext || window.webkitAudioContext)) return;
  if (!audioCtx) {
    audioCtx=new (window.AudioContext || window.webkitAudioContext)();
    noise=audioCtx.createBuffer(1,audioCtx.sampleRate*.4,audioCtx.sampleRate);
    const data=noise.getChannelData(0);
    for(let j=0;j<data.length;j++) data[j]=(Math.random()-.5)*2;
  }
  if(audioCtx.state==='suspended') audioCtx.resume();
}
function sfx(event) {
  if(!audioCtx || !soundOn) return;
  const ctx=audioCtx,t=ctx.currentTime;
  const friction=['BLOT','NICK','CROSS','CLEAR','PIERCE','CIRCLE','SCRUB'].includes(event);
  const len=({CLEAR:.32,PIERCE:.26,CIRCLE:.18,WIN:.29,LOSS:.4,SLIP:.25})[event]||.106;
  const vol=ctx.createGain();
  vol.gain.setValueAtTime(.001,t);
  vol.gain.exponentialRampToValueAtTime(friction?.215:.077,t+.012);
  vol.gain.exponentialRampToValueAtTime(.0001,t+len);
  vol.connect(ctx.destination);
  if(friction) {
    const src=ctx.createBufferSource(), band=ctx.createBiquadFilter();
    src.buffer=noise;
    band.type='bandpass';
    band.frequency.value=({CLEAR:770,PIERCE:420,NICK:4100,SCRUB:1630})[event]||2360;
    band.frequency.linearRampToValueAtTime(band.frequency.value*1.75,t+len);
    band.Q.value=.91;
    src.connect(band).connect(vol);src.start();src.stop(t+len);
  } else {
    const src=ctx.createOscillator();
    src.type='sine';
    const low=event==='LOSS' || event==='SLIP' || event==='WHIFF';
    src.frequency.setValueAtTime(low?332:566,t);
    src.frequency.exponentialRampToValueAtTime(low?78:event==='WIN'?1550:820,t+len);
    src.connect(vol);src.start();src.stop(t+len);
  }
}
function markers() {
  for(let i=0;i<3;i++) {
    const g=group(scene,1.116*(i-1),-4.433,.025);
    const edge=0x293355, col=[0x14bec4,0xff8851,0x9979ee][i];
    box(g,edge,0,0,0,1.032,.506,.084,.145);
    box(g,col,0,.018,.04,.975,.45,.085,.119);
    const dots=group(g);
    for(let j=0;j<=i;j++) ball(dots,cream,(j-i/2)*.239,.022,.1,.076,.074,.036);
    const trophy=star(g,0xffdc2c,0,.031,.114,.167);
    tabs.push({g,dots,trophy});
  }
}
function selectBoard(b) {
  tabs.forEach(({g,dots,trophy},i)=>{
    const active=i===b.level;
    g.position.y=active?-4.296:-4.431;
    g.scale.setScalar(active?1.086:.945);
    g.rotation.z=active?.046:0;
    dots.visible=!earned.has(i);
    trophy.visible=!dots.visible;
  });
}
function burst(p,kind) {
  const win=kind==='WIN';
  const palette=kind==='CLEAR'?[0xffdad9,0xbeb8aa,0xaba7a5]:kind==='BLOT'?[graphite]:
    kind==='SLIP'?[red,gold]:[blue,red,gold,0x3accba,0xff90bd];
  const n=win?62:kind==='CLEAR'?13:8;
  for(let i=0;i<n;i++){
    const a=TAU*i/n, k=Math.random(), color=palette[i%palette.length];
    const spark=win || kind==='CIRCLE' || kind==='SLIP';
    const m=spark?star(bits,win?color:i%2?0xffd622:0xff9040,p.x,p.y,.19,win?.068+k*.08:.066):
      box(bits,color,p.x,p.y,.13,.121,.064,.055,.029);
    const spread=win?6:1.58;
    m.userData={v:v3(Math.cos(a)*spread*(.55+k),Math.sin(a)*spread*(.55+k),2+k*2.7),
      life:win?1.55:.42, spin:k*11-5, gravity:win?5:17};
    m.rotation.z=a;
  }
}
function fly(dt) {
  for(let i=bits.children.length-1;i>=0;i--) {
    const m=bits.children[i],u=m.userData;
    u.life-=dt;
    if(u.life<=0) {bits.remove(m);continue}
    m.position.addScaledVector(u.v,dt);
    u.v.y-=2.4*dt; u.v.z-=u.gravity*dt;
    if(m.position.z<.089){m.position.z=.089;u.v.z*=-.35}
    m.rotation.z+=u.spin*dt;
    m.rotation.x+=u.spin*dt*.64;
    if(u.life<.17) m.scale.multiplyScalar(Math.max(.05,1-dt/.08));
  }
}
function guide(color,r) {
  const g=group(scene);
  for(let i=0;i<16;i++) {
    const m=mesh(g,geometry('dash'+r,()=>new T.TorusGeometry(r,.014,5,6,.23)),color,0,0,0,false);
    m.rotation.z=i*PI/8;
  }
  batch(g);
  g.visible=false;
  return g;
}
const halo=guide(0x5195fc,.302);
const threat=guide(0xff7481,.392);
const nib=group(scene);
const ghost=group(scene);
const cursorGlow=box(scene,0xffe16b,0,0,0,1,1,.006,.145,.002);
function placeHints(b,t,idle,tool,penDown) {
  halo.visible=false;
  threat.visible=false;
  show($('hint'),false);
  if(Duel.finished(b) || penDown) return;
  if (b.phase==='LIVE' && b.aim && b.strokes>.13) {
    threat.position.copy(place(b.aim)); threat.position.z=.053;
    threat.rotation.z=-t;
    threat.scale.setScalar(cellScale*(1-.12*b.strokes));
    threat.visible=true;
  }
  if(idle<1.2 || (b.phase==='LIVE' && idle<4)) return;
  const rub=tool==='eraser' || Math.floor((idle-1.2)/2.9)%2;
  const c=rub? b.cells.find(c=>c.nick || c.mark==='*') || b.cells.find(c=>c.mark==='X'):
    b.cells.find(c=>c.mark==='.' && c.x===2 && c.y===1) || b.cells.find(c=>c.mark==='.' || c.mark==='?');
  if(!c) return;
  const p=(idle-1.2)%2.9;
  if(p>2.32) return;
  const pos=place(c);
  halo.visible=!rub; halo.position.copy(pos); halo.position.z=.046; halo.scale.setScalar(cellScale);
  const a=-TAU*p*.95;
  const hand=pos.clone();
  hand.x+=cellScale*(rub?.228*Math.sin(p*9):.305*Math.cos(a));
  hand.y+=cellScale*(rub?.067*Math.cos(p*9):.305*Math.sin(a));
  const {x,y}=screen(hand);
  const hint=$('hint');
  hint.style.transform='translate('+x+'px,'+y+'px) translate(-35%,-9%) rotate(-16deg)';
  hint.style.opacity=clamp(Math.min(p*5,(2.32-p)*5));
  show(hint,true);
}
function result(b,paused) {
  const win=b.phase==='WIN',end=Duel.finished(b);
  show($('actions'),paused || end);
  $('actions').classList.toggle('paused',paused);
  show($('resume'),paused);
  show($('next'),win);
  show($('reward'),!paused);
  $('cup').setAttribute('fill',win?'#ffc020':b.phase==='LOSS'?'#ff5264':'#90889e');
  $('badge').setAttribute('d',win?'M50 10L55 21 67 23 58 31 60 43 50 37 40 43 42 31 33 23 45 21Z':
    b.phase==='LOSS'?'M37 18 L42 13 50 21 58 13 63 18 55 26 63 34 58 39 50 31 42 39 37 34 45 26Z':
    'M36 20H64V25H36ZM36 30H64V35H36Z');
  show($('pause'),!end && !paused);
  show($('tools'),!end && !paused);
  show($('menu'),!paused);
  if(end || paused) show($('hint'),false);
}
