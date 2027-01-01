// Metres along the pitch are positive. The renderer uses z = ball.s - s.
'use strict';
const Pitch = (() => {
  const diameter=.82, full=9, half=5.9;
  const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
  const approach=(x,y,step)=>x+clamp(y-x,-step,step);
  const level=n=>n>=100?2:n>=10?1:0;
  const power=n=>1+(n>=20)+(n>=40)+(n>=80);
  const gap=n=>3-2*Math.min(1,n/100);
  const span=open=>open?1.68:1.08;
  const opening=[3,2,3,2];
  function row(s,index,n) {
    let size=n<10?opening[index]:n===14||n===17?3:n<40?4:n<100?5:6;
    size=Math.min(size,(n<10?10:n<100?100:1000)-n);
    const space=gap(n)*diameter;
    const kids=[];
    let width=0;
    for(let i=0;i<size;i++){
      const open=index===0?i===2:(i+index*2)%4===1;
      kids.push({id:n+i,open,x:width+span(open)/2,step:0,shift:0,push:0});
      width+=span(open)+space;
    }
    width-=space;
    let offset=index===0?.3:index===1?0:index===2?-.3:Math.sin(index*2.36)*Math.min(.88,Math.max(0,half-width/2));
    for(const k of kids) k.home=k.x+=offset-width/2;
    return {s,index,n,space,kids,pass:null};
  }
  function fill(g) {
    let r=g.rows[g.rows.length-1];
    while(g.rows.length<9){
      const n=r?r.n+r.kids.length:0;
      if(n>=1000)break;
      const index=r?r.index+1:0;
      // Bigger packs have shorter intervals within them and breathing room between them.
      const pack=power(n)+1;
      const distance=n<=10?6.5:(index%pack===0?6.6:4.8-Math.min(1.25,n/100));
      g.rows.push(r=row(r?r.s+distance:3.85,index,n));
    }
  }
  function start(){
    const g={t:0,x:0,s:0,aim:0,end:0,speed:0,tilt:0,lift:0,roll:0,sideRoll:0,
      rows:[],team:[],prints:[],state:'READY',last:'READY',charge:0,shot:0,
      shotX:0,stage:0,score:0,chain:0,misses:0,fx:[],finger:null,track:[],
      passAt:-10,fallAt:-10,stageAt:-10,finishAt:-10,near:false,orbit:0,review:false,reviewTime:0};
    fill(g);
    return g;
  }
  function press(g,x,y,t,h){
    if(g.state==='TUMBLE'||g.shot)return;
    g.finger={x,y,t,h,base:g.x,start:g.s,drag:false,delta:0,forward:0,orbit:g.orbit};
  }
  function drag(g,x,y,t){
    const f=g.finger;
    if(!f)return;
    const dx=(x-f.x)/f.h,dy=(f.y-y)/f.h;
    if(Math.hypot(dx,dy)<.014&&!f.drag)return;
    f.drag=true;
    if(g.state==='PARADE'){g.orbit=clamp(f.orbit+dx*2,-1.2,1.2);return}
    f.delta=dx;
    f.forward=dy;
    g.aim=clamp(f.base+dx*10.1,-half+.45,half-.45);
    if(dy>.012) {
      g.end=Math.max(g.s,f.start+Math.max(1.08,dy*17.5));
      if(g.state==='READY')g.state='ROLL';
    } else if(dy<-.04) g.end=g.s;
  }
  function release(g,x,y,t,ballX,ballY){
    const f=g.finger;
    if(!f)return;
    drag(g,x,y,t);
    g.finger=null;
    if(f.drag||t-f.t>460)return;
    if(g.state==='PARADE'){g.near=!g.near;return}
    const dx=(x-ballX)/f.h,dy=(ballY-y)/f.h;
    if(g.charge>=full){
      g.shot=power(g.score);
      g.shotX=clamp(Math.abs(dx)<.08?g.tilt*.17:dx/Math.max(.27,dy),-.54,.54);
      g.charge=0;g.state='SHOT';g.fx.push({at:g.t,type:'shoot',x:g.x,s:g.s});
      // Unwind a pending interception if the player shoots before the heel line.
      if(g.rows[0])g.rows[0].pass=null;
    }else if(dy>.06 || Math.abs(dx)>.08) {
      g.aim=clamp(g.x+dx*10,-half+.45,half-.45);
      if(dy>.06)g.end=g.s+clamp(dy*16,1.1,5.4);
    }else {
      g.lift=.24;
      g.fx.push({at:g.t,type:'bounce',x:g.x,s:g.s});
    }
  }
  function closest(kids,x){
    return kids.reduce((a,b)=>Math.abs(a.x-x)<Math.abs(b.x-x)?a:b);
  }
  function readDefense(g,r,d,dt){
    const nearest=closest(r.kids,g.x);
    for(const k of r.kids){
      if(g.shot){
        const intercept=g.x+g.shotX*d;
        const dist=k.home-intercept;
        k.push=approach(k.push,(Math.sign(dist)||1)*Math.max(0,1.65-Math.abs(dist))*clamp(1-d/4,0,1),6*dt);
      }else if(k===nearest&&!k.step&&!k.open && d<3.05 && d>.88){
        // Watch the live drag, plant a foot and commit to that side until the ball is past.
        const lure=g.x-k.home;
        if(Math.abs(lure)>.39 && Math.abs(lure)<1.46 && (g.aim-k.home)*lure>0){
          k.step=Math.sign(lure);k.at=g.t;
        }
      }
      k.shift=approach(k.shift,k.step*Math.min(.64,(r.space-diameter)*.5),3.9*dt);
      k.x=k.home+k.shift+k.push;
    }
  }
  function decide(g,r){
    const k=closest(r.kids,g.x);
    const dx=g.x-k.x;
    if(k.open&&Math.abs(dx)<=.48)return {id:'NUTMEG',x:k.x,k};
    // A blocked centre has no magnet. Going straight into it loses possession.
    if(Math.abs(dx)<(k.open?.67:.45))return {id:'TRAPPED',x:k.x,k};
    const side=Math.sign(dx);
    const other=r.kids[r.kids.indexOf(k)+side];
    const near=k.x+side*(span(k.open)+diameter)/2;
    const far=other?other.x-side*(span(other.open)+diameter)/2:side*(half-.1);
    if((far-near)*side<-.001)return {id:'TRAPPED',x:k.x,k};
    const x=clamp(g.x,Math.min(near,far),Math.max(near,far));
    const cut=r.kids.find(c=>c.step&&(x-c.home)*c.step<-.12&&Math.abs(x-c.home)<2.5);
    return {id:cut?'CUT':'GAP',x,k:cut||k};
  }
  function intercept(g,r){
    g.finger=null;g.speed=0;g.end=g.s;g.aim=g.x;g.chain=0;
    g.misses++;g.state=g.last='TUMBLE';g.fallAt=g.t;
    g.fx.push({at:g.t,type:'fall',x:g.x,s:g.s});
    r.pass.k.caught=true;
  }
  function passRow(g,r){
    const via=r.pass;
    g.last=via.id;g.passAt=g.t;g.chain++;
    g.fx.push({at:g.t,type:via.id,x:g.x,s:g.s});
    const ordered=r.kids.slice().sort((a,b)=>Math.abs(a.x-g.x)-Math.abs(b.x-g.x));
    // Left and right queues curl behind the dribble in order of proximity.
    for(const [i,k] of ordered.entries()){
      k.join=g.t+i*.047;k.s=r.s;k.via=via.id;k.lead=k===via.k;
      k.from=k.x;
      // Alternate the files, keeping the nearest pair on their original sides.
      if(i===0)r.firstSide=k.x>=g.x?1:-1;
      k.file=(i%2?-1:1)*r.firstSide;
      g.team.push(k);
      g.prints.push({x:g.x+Math.sin(i*2.65)*.24,s:r.s+.15-i*.57,time:k.join});
      g.charge=Math.min(full,g.charge+1);
    }
    g.score=g.team.length;
    if(g.shot){g.shot--;g.end=g.s+.83;g.aim=g.x}
    g.state=g.shot?'SHOT':via.id;
    g.rows.shift();
    if(g.stage!==level(g.score)){
      g.stage=level(g.score);g.stageAt=g.t;g.fx.push({at:g.t,type:'stage',x:g.x,s:g.s});
    }
    if(g.score<1000)fill(g);
    if(g.score===1000){
      g.state='PARADE';g.finishAt=g.t;g.shot=0;g.speed=0;g.finger=null;
      g.fx.push({at:g.t,type:'win',x:g.x,s:g.s});
    }
  }
  // Called with substeps <= 1/60 s so that even a fast shot tests every line.
  function step(g,dt){
    g.t+=dt;
    if(g.state==='PARADE')return;
    const r=g.rows[0];
    if(g.state==='TUMBLE'){
      if(g.t-g.fallAt>1.32){
        g.state='READY';g.aim=g.x=clamp(g.x,-4.9,4.9);
        g.s=g.end=r.s-3.15;
        for(const k of r.kids){
          k.x=k.home;k.shift=k.step=k.push=0;
          k.caught=false;
        }
        // Losing possession never moves the ball around a defender.
        r.pass=null;
      }
      return;
    }
    const f=g.finger;
    if(f&&f.forward>.12)g.end=Math.max(g.end,g.s+.85);
    const before=g.s,oldX=g.x;
    const d=r.s-g.s;
    readDefense(g,r,d,dt);
    const speed=g.shot?15.6:g.s<g.end?5.4:0;
    g.speed=approach(g.speed,speed,dt*(g.shot?59:26));
    g.s=Math.min(g.shot?Infinity:g.end,g.s+dt*g.speed);
    if(g.shot){
      g.x=clamp(g.x+g.shotX*(g.s-before),-5.42,5.42);
      r.pass={id:'BLAST',x:g.x,k:closest(r.kids,g.x)};
    }else{
      if(!r.pass&&d<=.94&&g.s>before){
        r.pass=decide(g,r);
        if(r.pass.id==='TRAPPED'){intercept(g,r);return}
        if(!f)g.aim=r.pass.x;
      }
      g.x=approach(g.x,r.pass?r.pass.x:g.aim,dt*(r.pass?9.5:10.2));
    }
    g.tilt+=(clamp((g.x-oldX)/dt/7,-1,1)-g.tilt)*(1-Math.exp(-9*dt));
    g.lift=Math.max(0,g.lift-dt);
    g.roll-=(g.s-before)*2/diameter;g.sideRoll-=(g.x-oldX)*2/diameter;
    if(!g.track.length||g.s-g.track[0].s>=.21){
      g.track.unshift({s:g.s,x:g.x});
      if(g.track.length>130)g.track.pop();
    }
    if(g.s>=r.s+.34&&r.pass)passRow(g,r);
  }
  return {start,press,drag,release,step,clamp,level,power,gap,full,diameter,half};
})();
if(typeof module!=='undefined')module.exports=Pitch;
