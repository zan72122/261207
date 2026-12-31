// One-shot impacts and spring noises, unlocked by a touch.
const effects=(()=>{
  let ctx,muted=false;
  function unlock(){
    if(muted) return;
    try {
      ctx ||= new (window.AudioContext||window.webkitAudioContext)();
      if(ctx.state==='suspended') ctx.resume();
    } catch {}
  }
  function sound(kind,strength=1) {
    if(!ctx||muted) return;
    const pitch={
      pluck:[230+90*strength,480,.11], wall:[195,77,.10], floor:[185,80,.065],
      spring:[255,790,.14], kick:[830,470,.105], load:[325,102,.085],
      block:[282,118,.18], miss:[174,108,.13], catch:[670,1220,.18],
      stage:[512,1510,.36],win:[620,1900,.58]
    }[kind];
    if(!pitch) return;
    const osc=ctx.createOscillator(), amp=ctx.createGain(),t=ctx.currentTime;
    osc.type=kind==='pluck'?'triangle':'sine';
    osc.frequency.setValueAtTime(pitch[0],t);
    osc.frequency.exponentialRampToValueAtTime(pitch[1],t+pitch[2]);
    amp.gain.setValueAtTime(.001,t);
    amp.gain.exponentialRampToValueAtTime(kind==='floor'?.045:.105,t+.008);
    amp.gain.exponentialRampToValueAtTime(.0001,t+pitch[2]);
    osc.connect(amp);amp.connect(ctx.destination);osc.start(t);osc.stop(t+pitch[2]);
  }
  document.querySelector('#mute').onclick=function(){
    muted=!muted; this.setAttribute('aria-pressed',String(muted));
    unlock();sound('load');
  };
  return {unlock,sound};
})();

function feedback(scene) {
  const {mesh,oval,star,ring,group}=Toy;
  const white=new THREE.MeshBasicMaterial({color:0xfffef2});
  const gold=new THREE.MeshBasicMaterial({color:0xffd633});
  const dots=Array.from({length:16},()=>oval(scene,white,0,0,0,.06));
  const beacon=ring(scene,white,0,0,0,.43,.052);
  const hint=document.getElementById('hint');
  const total=document.getElementById('total'), stages=[...document.querySelectorAll('#steps svg')];
  const retry=document.getElementById('restart');
  const bits=[];
  const colors=[0xffc324,0xff6271,0x52c4ff,0xffffdc,0x9561ef];
  const paper=new THREE.BoxGeometry(.136,.268,.059);
  for(let i=0;i<108;i++){
    const o=i<23?star(scene,i%3?gold:white,0,0,0,.1):mesh(scene,paper,colors[i%5]);
    o.castShadow=o.receiveShadow=o.visible=false;
    bits.push({o,life:0});
  }
  const tail=Array.from({length:8},()=>oval(scene,white,0,0,0,.05));
  let trailTime=0,lastStage=-1;
  function burst(x,y,z,n,spread=1,celebrate=false) {
    for(const bit of bits){
      if(bit.life>0||(!celebrate&&bit.o.geometry===paper)) continue;
      const a=Math.random()*Math.PI*2, speed=(1.9+Math.random()*2.85)*spread;
      bit.o.visible=true;
      bit.o.position.set(x,y,z);
      bit.size=bit.o.geometry===paper?1:.107+Math.random()*.122;
      bit.life=celebrate?1.6:.45+Math.random()*.39;
      bit.vx=Math.cos(a)*speed; bit.vz=Math.sin(a)*speed*.73;
      bit.vy=(celebrate?7:3.4)+Math.random()*4.1;
      if(--n===0) break;
    }
  }
  function notify(kind,b,power) {
    effects.sound(kind,power);
    if(kind==='catch') burst(b.x,b.y,b.z,12);
    if(kind==='kick'||kind==='wall') burst(b.x,b.y,b.z,8,.64);
    if(kind==='stage'||kind==='win'){
      for(const s of [-1,1]) burst(s*3.6,1,.7,kind==='win'?54:25,1.68,true);
    }
  }
  function clear() {
    for(const bit of bits){bit.life=0; bit.o.visible=false;}
    tail.forEach(o=>o.visible=false);
  }
  function tick(dt) {
    for(const bit of bits) if(bit.life>0) {
      const {o}=bit;
      bit.life-=dt;bit.vy-=12*dt;
      o.position.x+=bit.vx*dt;o.position.y+=bit.vy*dt;o.position.z+=bit.vz*dt;
      o.rotation.z+=dt*bit.vx; o.rotation.x+=dt*3.3;
      o.scale.setScalar(bit.size*Math.min(1,Math.max(0,bit.life*4)));
      if(bit.life<=0||o.position.y<0) o.visible=false;
    }
    trailTime+=dt;
    const b=game.phase==='FLIGHT'?game.active:game.next?.mode==='kicked'?game.next:null;
    if(trailTime>.032){
      trailTime=0;
      const o=tail.pop();tail.unshift(o);
      o.visible=!!b;
      if(b) o.position.set(b.x,b.y,b.z);
      tail.forEach((v,k)=>v.scale.setScalar(.124-k*.013));
    }
  }
  function draw() {
    const {phase,active:b,score,time,homeX,stage}=game;
    if(total.textContent!==String(score)) total.textContent=score;
    if(stage!==lastStage) {
      stages.forEach((s,i)=>{
        s.classList.toggle('lit',i<=stage);
        s.classList.toggle('current',i===stage);
      });
      lastStage=stage;
    }
    const win=phase==='COMPLETE', ready=phase==='READY', pull=phase==='DRAW';
    retry.classList.toggle('visible',win);
    if(win) {
      const [x,y]=screenAt(0,.68,1.62);
      retry.style.left=x+'px';retry.style.top=y+'px';
    }
    const teach=ready&&score===0, fail=game.playable&&!ready;
    const bin=game.bins[b.color];
    const pullToBin=ready?aimed(bin.x-homeX,GOAL-Z):null;
    hint.hidden=!(teach||fail);
    hint.style.display=teach||fail?'block':'none';
    if(teach||fail) {
      const f=teach?(.5-.5*Math.cos(time*3.46)):.12*Math.sin(time*6);
      const [x,y]=screenAt(b.x,b.y,b.z+(teach?.92:0));
      const w=hint.getBoundingClientRect().width;
      const travel=f*innerHeight*Sorting.PULL_SCALE;
      hint.style.left=(x-w*.35-(teach?travel*pullToBin[0]:0))+'px';
      hint.style.top=(y-w*.09+(teach?travel*pullToBin[1]:f*innerHeight*.11))+'px';
    }
    dots.forEach(o=>o.visible=false);
    beacon.visible=fail;
    if(fail) {
      beacon.position.set(b.x,.09,b.z);
      beacon.scale.setScalar(1.9+.2*Math.sin(time*6));
    }
    if(!(pull||ready)) return;
    const v=pull?game.force:shot(...pullToBin);
    if(v.power<.11) return;
    const high=v.vy**2-2*G*(Sorting.RIM+.42-R);
    let tEnd=(v.vy+Math.sqrt(Math.max(0,high)))/G;
    const x=homeX+v.vx*tEnd,z=Z+v.vz*tEnd;
    const over=high>0&&game.bins.slice(0,game.open).some(bin=>((x-bin.x)/1.9)**2+((z-GOAL)/1.57)**2<=1);
    if(!over) tEnd=2*v.vy/G;
    if(pull&&over) {
      beacon.visible=true;beacon.position.set(x,Sorting.RIM+.48,z);
      beacon.scale.setScalar(.85+.11*Math.sin(time*9));
    }
    for(let i=0;i<(pull?16:9);i++) {
      const t=tEnd*(i+1.6+(time*2.3)%1)/(pull?17.8:15.3);
      const o=dots[i];
      o.position.set(homeX+v.vx*t,R+v.vy*t-.5*G*t*t,Z+v.vz*t);
      if(Math.abs(o.position.x)>6.22||o.position.z< -4.78) break;
      o.visible=true;
      o.scale.setScalar((pull?.097:.106)*(1-i*(pull?.021:.055)));
      o.castShadow=false;
    }
  }
  return {tick,draw,notify,clear};
}
