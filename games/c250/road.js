'use strict';
const clamp = (n,a,b)=> Math.max(a,Math.min(n,b));
const mix = (a,b,u)=>a+(b-a)*u;
const {sin,cos,PI,hypot}=Math;
const TOTAL=36, SECTIONS=[0,38,90,144], END=SECTIONS[3];
function smooth(t) { t=clamp(t,0,1); return t*t*(3-2*t); }
function elevation(x) {
  const s=clamp(x,0,END);
  return -.041*s - .15*clamp(s-38,0,52)
      + .13*sin(x*.54) * (1-smooth((x-34)/6))
      + smooth((x-87)/6)*smooth((142-x)/6) * (.39*sin((x-90)*.84)+.115*sin((x-92)*1.54));
}
function tilt(x) { return Math.atan((elevation(x+.74)-elevation(x-.74))/1.48); }
// The shallow scalloped gutter next to the wheels catches rolling fruit.
const lane = 2.35;
function trough(x) { return .09*(cos(PI*x/1.4)-1); }
function ground(x,z) { return elevation(x)+smooth((z-1)/1.1)*trough(x); }
function slots() {
  const layout=[];
  for(const [nx,nz,y] of [[5,4,1.06],[4,3,1.408],[3,1,1.759],[1,1,2.108]])
    for(let i=0;i<nx;i++) for(let j=0;j<nz;j++)
      layout.push([(i-(nx-1)/2)*.438,y,(j-(nz-1)/2)*.435]);
  return layout;
}
const stack=slots();

// Speeds and distances are in world units. Keep the fixed step independent of rendering.
const DT=1/120;
function pressure(dx,width){
  const f=dx/width;
  if(f<=-.11)return -1;
  if(f<-.015)return .22+(f+.11)*4.2;
  if(f<.04)return .8;
  return 1.15;
}
function slopeAt(x){return x<38?0:x<90?1:2;}
function safeAt(x){
  if(x<38)return 6.62;
  if(x<90)return 7.1;
  return 6.15-1.01*Math.min(1,Math.abs(tilt(x+1)-tilt(x-1))*1.55);
}
function newRun(){
  return {
    x:0,speed:0,accel:0,step:0,stage:0,elapsed:0,phase:'ROAD',power:0,time:0,
    stress:0,rebound:0,shake:0,helperX:-3.36,helperZ:.27,reaching:0,
    target:null,carry:null,delivered:0,dropped:0,caught:0,saved:0,unload:0,bank:0,
    fruit:stack.map((_,id)=>({id,slot:id,state:'LOAD',x:0,y:0,z:0,t:0,spin:0})),
    events:[]
  };
}
function event(s,type,data={}){
  s.events.push({type,t:+s.time.toFixed(3),x:+s.x.toFixed(3),...data});
  if(s.events.length>300)s.events.shift();
}
function load(s){let n=0;for(const f of s.fruit) if(f.state==='LOAD'||f.state==='SLIP')n++;return n;}
function force(s,n){
  const hill=clamp(-9.4*sin(tilt(s.x)),-1.8,2.44);
  const light=1+(TOTAL-n)*.024;
  if(s.power<0)return s.speed>0?-10+hill:-3.3-s.speed*1.55;
  if(s.speed<0)return 5.8;
  if(!s.power)return hill-3.5-.5*s.speed;
  return (5.16*s.power+Math.max(0,hill)*.3)*light+hill*.7-.595*s.speed;
}
function topFruit(s) {
  let top=null;
  for(const f of s.fruit) if(f.state==='LOAD'&&(!top||f.slot>top.slot))top=f;
  return top;
}
function throwBack(s,f){
  f.state='RETURN';f.t=0;f.start=[f.x,f.y,f.z];
  const used=new Set(s.fruit.filter(a=>a!==f&&['LOAD','SLIP','RETURN'].includes(a.state)).map(a=>a.slot));
  f.slot=0;while(used.has(f.slot))f.slot++;
  s.carry=null;
}
function pick(s,f){
  if(s.phase!=='ROAD'||s.carry||s.target||!['REST','ROLL'].includes(f.state)||
      Math.abs(f.x-s.x)>8.5||Math.abs(s.speed)>4.6)return false;
  s.target=f;event(s,'seek',{id:f.id});return true;
}
function axleY(x){
  const angle=tilt(x);
  const delta=.82*cos(angle);
  return .5*(elevation(x+delta)+elevation(x-delta))+.45*(1-cos(angle));
}
function localFruit(s,f){
  const [u,h,z]=stack[f.slot],a=tilt(s.x+.86);
  const dx=u-clamp((s.speed/safeAt(s.x)-.7)*.32,0,.25)*(.55+.45*sin(9*s.time+f.id));
  const height=h+s.shake*Math.abs(sin(s.time*10+f.id))*(h-.81);
  f.x=s.x+.86+cos(a)*dx-sin(a)*height;
  f.y=axleY(s.x+.86)+s.rebound+sin(a)*dx+cos(a)*height;
  f.z=z;
}
function receive(s,f){
  const n=load(s),prior=force(s,n);
  const rolling=f.state==='SLIP';
  f.t=0;f.state='HANDS';s.target=null;s.carry=f;
  s.caught++;
  if(!rolling)s.saved++;
  event(s,rolling?'catch':'rescue',{id:f.id,n,after:load(s),a0:prior,a1:force(s,load(s)),v:s.speed});
  if(rolling)s.rebound+=.044;
}
function updateHelper(s,dt){
  const f=s.target,rolling=f?.state==='SLIP';
  let x=s.x-3.36,z=.27;
  if(f){
    if(rolling){x=s.x-2.61;z=1.24;}
    else if(Math.abs(f.x-s.x)>9||s.speed>5.2||s.phase!=='ROAD')s.target=null;
    else {x=f.x-.54;z=f.z-.09;}
  }
  const dx=x-s.helperX,dz=z-s.helperZ,d=hypot(dx,dz);
  const scale=Math.min(1,(Math.abs(s.speed)+6.34)*dt/(d||1));
  s.helperX+=dx*scale;s.helperZ+=dz*scale;
  s.reaching=mix(s.reaching,(f&&d<.86&&!rolling)?1:0,.133);
  if(f&&s.target&&!rolling&&d<.145&&s.reaching>.86)receive(s,f);
}
function detach(s,f){
  f.state='AIR';f.vx=Math.max(.36,s.speed*.62);f.vy=1.81;f.vz=2.37;f.t=0;
  if(s.target===f)s.target=null;
  s.dropped++;s.rebound+=.033;
  event(s,'fall',{id:f.id,n:load(s)});
}
function hold(s,f){
  f.x=s.helperX+.509;f.z=s.helperZ+.077;
  f.y=ground(s.helperX,s.helperZ)+.85-.305*s.reaching;
}
function moveFruit(s,f,dt){
  f.t+=dt;
  switch(f.state) {
    case 'LOAD':
      localFruit(s,f);break;
    case 'SLIP': {
      const u=Math.min(1,f.t/.74),[x,y,z]=stack[f.slot];
      const a=tilt(s.x+.86);
      const k=Math.min(u/.63,1),b=clamp((u-.63)/.37,0,1);
      f.x=s.x+.86+mix(x,-1.17,k**1.57)-1.72*b-y*sin(a)*(1-u);
      f.y=mix(elevation(s.x+.86)+y+x*sin(a),elevation(s.x-.36)+1.69,k)+
        (.34+(2.12-y)*.53)*sin(PI*k)-b*b*.87;
      f.z=mix(z,1.12,k)+.19*b;
      f.spin+=6.4*dt;
      if(u>=1){
        const close=hypot(s.helperX+.53-f.x,s.helperZ-f.z)<.47;
        if(s.target===f&&close&&s.speed<8.68){receive(s,f);hold(s,f);}
        else detach(s,f);
      }
      break;
    }
    case 'AIR':
      f.vy-=12.8*dt;f.y+=f.vy*dt;f.x+=f.vx*dt;
      f.z=Math.min(2.64,f.z+f.vz*dt);f.spin-=dt*f.vx/.216;
      if(f.y<ground(f.x,f.z)+.206){
        f.y=ground(f.x,f.z)+.206;
        if(f.vy< -3.2){f.vy*=-.31;f.vz*=.39;f.vx*=.69;}
        else {
          f.state='ROLL';
          // Choose the next open hollow and one of three positions across it.
          let cell=Math.floor(f.x/2.8);
          if(cell*2.8+1.4<f.x-.28)cell++;
          for(let i=0;i<TOTAL;i++){
            const cx=(cell+Math.floor(i/3))*2.8+1.4,cz=lane+[0,-.465,.465][i%3];
            if(s.fruit.some(a=>a!==f&&['ROLL','REST'].includes(a.state)&&a.tx===cx&&a.tz===cz))continue;
            f.tx=cx;f.tz=cz;break;
          }
          f.vz=0;
        }
      }
      break;
    case 'ROLL': {
      const dx=f.tx-f.x,dz=f.tz-f.z;
      f.vx+=(dx*21-f.vx*7)*dt;f.vz+=(dz*21-f.vz*7)*dt;
      f.x+=f.vx*dt;f.z+=f.vz*dt;f.spin-=f.vx*dt/.215;
      f.y=ground(f.x,f.z)+.21;
      if(hypot(dx,dz)<.025&&Math.abs(f.vx)<.11){
        f.state='REST';f.x=f.tx;f.z=f.tz;f.y=ground(f.x,f.z)+.21;
        event(s,'rest',{id:f.id,at:f.tx});
      }
      break;
    }
    case 'HANDS':
      hold(s,f);
      if(f.t>.66)throwBack(s,f);
      break;
    case 'RETURN':{
      const u=Math.min(1,f.t/.78);
      localFruit(s,f);
      f.x=mix(f.start[0],f.x,u);f.y=mix(f.start[1],f.y,u)+1.572*sin(u*PI);
      f.z=mix(f.start[2],f.z,u);
      f.spin-=7*dt;
      if(u>=1){f.spin=0;f.state='LOAD';event(s,'back',{id:f.id});}
      break;
    }
    case 'DELIVER':{
      const u=Math.min(1,f.t/.72),[a,b,c]=stack[f.bank];
      f.x=mix(f.start[0],END+4.03+a,u);
      f.y=mix(f.start[1],elevation(END)+b-.526,u)+1.71*sin(u*PI);
      f.z=mix(f.start[2],c,u);
      f.spin-=7*dt;
      if(u>=1){f.spin=0;f.state='PILE';s.delivered++;event(s,'pile',{n:s.delivered});}
      break;
    }
  }
}
function finish(s,dt){
  if(s.fruit.some(f=>['SLIP','HANDS','RETURN'].includes(f.state)))return;
  s.unload-=dt;
  if(s.unload>0)return;
  const f=topFruit(s);
  if(f){
    f.state='DELIVER';f.t=0;f.start=[f.x,f.y,f.z];f.bank=s.bank++;
    s.unload=.074;
  }else if(s.fruit.every(a=>['REST','PILE'].includes(a.state))){
    s.phase=s.delivered===TOTAL?'FULL':s.delivered>0?'PARTIAL':'EMPTY';
    event(s,s.phase,{count:s.delivered});
  }
}
function advance(s,dt=DT){
  s.time+=dt;
  s.rebound*=.916;
  if(s.phase==='ROAD'){
    if(s.power>0||s.speed||s.elapsed)s.elapsed+=dt;
    s.accel=force(s,load(s));
    s.speed=clamp(s.speed+dt*s.accel,s.power<0?-2.3:0,14.6);
    if(s.x<=0&&s.speed<0)s.speed=0;
    s.x=clamp(s.x+dt*s.speed,0,END);
    s.step+=Math.abs(s.speed)*dt;
    if(s.stage!==slopeAt(s.x)){
      s.stage=slopeAt(s.x);event(s,'gate',{stage:s.stage});
    }
    const limit=safeAt(s.x),over=Math.max(0,s.speed-limit);
    s.shake=clamp((s.speed/limit-.8)*.24,0,.145);
    s.stress=Math.max(0,s.stress+dt*(over>0?.64+over*1.92:-3.8));
    if(s.stress>=1){
      const fruit=topFruit(s);
      if(fruit){
        fruit.state='SLIP';fruit.t=0;
        if(!s.target&&!s.carry&&s.speed<8.68)s.target=fruit;
        event(s,'slip',{id:fruit.id,v:s.speed});
      }
      s.stress=0;
    }
    if(s.x>=END){s.phase='DEPOT';s.power=0;s.speed=0;s.shake=0;event(s,'dock');}
  }
  updateHelper(s,dt);
  for(const f of s.fruit)moveFruit(s,f,dt);
  if(s.phase==='DEPOT')finish(s,dt);
}
