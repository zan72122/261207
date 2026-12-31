'use strict';
const hud=document.querySelector('#hud'),ctx=hud.getContext('2d');
const ink='#374660',mint='#29bca5',paper='#fffbed',coral='#ff613b',gold='#ffb424',tau=2*PI;
function resizeUI(w,h,dpr){
  hud.width=w*dpr;hud.height=h*dpr;
  const u=Math.min(w/1194,h/834);
  ctx.setTransform(u*dpr,0,0,u*dpr,0,0);
  return {u,w:w/u,h:h/u};
}
function fill(c){ctx.fillStyle=c;ctx.fill();}
function line(c,w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();}
function gradient(y,h,c,d){
  const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c);g.addColorStop(1,d);return g;
}
function oval(x,y,w,h,c,a=0){
  ctx.beginPath();ctx.ellipse(x,y,w,h,a,0,tau);fill(c);
}
function circle(x,y,r,c){oval(x,y,r,r,c);}
function capsule(x,y,w,h,r,c){
  ctx.beginPath();ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();fill(c);
}
function path(a,c,w=0){
  ctx.beginPath();ctx.moveTo(a[0],a[1]);
  for(let i=2;i<a.length;i+=2)ctx.lineTo(a[i],a[i+1]);
  if(w)line(c,w);else{ctx.closePath();fill(c);}
}
function arc(x,y,r,a,b,c,w){
  ctx.beginPath();ctx.arc(x,y,r,a,b);line(c,w);
}
function shade(f){
  ctx.save();const d=ctx.getTransform().a;ctx.shadowColor='#58301444';
  ctx.shadowBlur=7*d;ctx.shadowOffsetY=4*d;f();ctx.restore();
}
function stamp(x,y,f,scale=1){
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);f();ctx.restore();
}
function type(x,y,n,size,c=ink){
  ctx.font='900 '+size+'px ui-rounded,"Arial Rounded MT Bold",system-ui,sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c;
  ctx.fillText(n,x,y+1);ctx.strokeStyle=c;ctx.lineWidth=size*.026;ctx.strokeText(n,x,y+1);
}
function tangerine(){
  oval(0,3,23,21,'#e65e0f');
  oval(0,1,23,20,gradient(-18,36,'#ffc324','#ff7a0a'));
  oval(-11,-6,6,3,'#ffea84',-.79);
  oval(0,-15,6,2.5,'#cf7014');
  path([0,-16,-3,-24],'#589232',4);
  oval(8,-21,13,6,'#42a94b',-.54);
  oval(8,-24,10,2,'#85cd45',-.46);
}
function roundKey(x,y,draw){
  stamp(x,y,()=>{
    shade(()=>circle(0,0,30,paper));circle(0,0,28,'#fffef6');
    draw();
  });
}
function replay(c=ink){
  arc(0,1,12,-1.96,2.55,c,4.3);
  path([-14,-10,-4,-15,-4,-5],c,3.7);path([-14,-10,-4,-15,-4,-5],c);
}
function speaker(muted){
  path([-14,-5,-8,-5,1,-12,1,12,-8,5,-14,5],ink);line(ink,3.1);
  if(muted){
    path([7,-5,15,5],coral,3.6);path([7,5,15,-5],coral,3.6);
  }else{
    for(const r of [9,16])arc(-1,0,r,-.78,.78,ink,3.4);
  }
}
function checkFlag(){
  path([-11,13,-11,-13],ink,3.5);
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const k=-10+i*5,h=-13+j*5;
    ctx.fillStyle=(i+j)%2?'white':ink;ctx.fillRect(k,h,5.2,5.2);
  }
}
function way(x,active,done,index){
  stamp(x,0,()=>{
    if(active)circle(0,0,27,'#ff9c17');
    circle(0,0,active?23:20,paper);
    if(index===3){checkFlag();return;}
    const r=active?19:16;
    circle(0,0,r,'#89ddf5');ctx.clip();
    const green=['#82c340','#1eaf91','#61ad32'][index];
    circle(-6,-7,5,'#fff1a7');
    if(index===0)oval(-8,14,31,17,green,-.23);
    if(index===1)path([-24,-17,25,9,24,23,-23,24],green);
    if(index===2)for(let u=-24;u<=24;u+=12)oval(u,11,8,13,green);
    if(done){circle(0,0,r,mint);path([-8,0,-2,6,8,-6],'white',4);}
  });
}
function route(s,w,where){
  stamp(w*.5,57,()=>{
    const pts=[-161,-54,54,161];
    shade(()=>capsule(-161,-7,322,14,7,paper));
    for(let i=0;i<3;i++){
      const from=pts[i],to=pts[i+1],a=SECTIONS[i],b=SECTIONS[i+1];
      const t=clamp((where-a)/(b-a),0,1);
      for(let j=0;j<6;j++)circle(from+22+12*j,0,3.6,'#c2dadd');
      if(t>0)path([from,0,from+(to-from)*t,0],'#ffad20',8);
    }
    for(let j=0;j<4;j++)shade(()=>way(pts[j],j===s.stage&&s.phase==='ROAD',s.x>=SECTIONS[j+1],j));
  });
}
function meter(s,x,y){
  const ratio=clamp(s.speed/safeAt(s.x),0,1.335);
  stamp(x,y,()=>{
    shade(()=>circle(0,0,58,paper));circle(0,0,53,'#fffef7');
    const a=.86*PI,b=2.14*PI;
    for(let j=0;j<12;j++)
      arc(0,0,41,mix(a,b,j/12),mix(a,b,(j+.54)/12),j<6?mint:j<9?gold:coral,7.61);
    const angle=mix(a,b,ratio/1.335);
    const c=ratio>1?coral:ink;
    stamp(0,0,()=>{
      ctx.rotate(angle);
      path([-6,-5,36,-1,36,1,-6,5],c);line(c,2);
    });
    circle(0,0,10,c);circle(0,0,4,paper);
    for(let i=0;i<3;i++)path([-14+i*10,24,-9+i*10,29,-14+i*10,34],ratio>1?coral:'#98b5b5',3.7);
  });
}
function arrowKey(s,x,y,ending,drag){
  const danger=s.speed>safeAt(s.x),press=s.power!==0&&s.phase==='ROAD';
  const cool=s.power<0||ending;
  const wobble=danger&&!ending?sin(s.time*18)*2:0;
  stamp(x,y+wobble,()=>{
    shade(()=>circle(0,0,72,paper));
    circle(0,0,67,paper);
    circle(0,1,64,cool?'#068887':danger?'#d43524':'#e36410');
    const j=press?0:-5;
    const colors=cool?['#58d7ad','#10b4a4']:danger?['#ff9f35','#ff523d']:['#ffca33','#ff8b0a'];
    circle(0,j,62,gradient(-65,124,...colors));
    arc(0,j,54,3.89,4.41,'#fff9bf99',4.5);
    if(ending)stamp(0,j,()=>replay('white'),2.06);
    else stamp(0,j,()=>{
      if(s.power<0)ctx.scale(-1,1);
      for(const a of [-21,4])path([a,-20,a+19,0,a,20],'#fffef4',12);
    });
  },press?.946:1);
  if(drag&&press){
    const progress=clamp((drag.dx/innerWidth+.11)/.15,0,1);
    stamp(x-212,y+13,()=>{
      shade(()=>capsule(-110,-17,220,34,17,paper));
      for(const [a,b,c] of [[-94,-70,'#329bd4'],[-61,6,mint],[15,53,gold],[62,94,coral]])path([a,0,b,0],c,7.5);
      const k=mix(-94,94,progress);
      circle(k,0,13,ink);circle(k,0,9,'white');
    });
  }
}
function star(x,y,r,c){
  const a=[];
  for(let j=0;j<10;j++){
    const l=j%2?r*.532:r;
    a.push(x+l*sin(j*.2*PI),y-l*cos(j*.2*PI));
  }
  path(a,c);line(c,2.3);
}
function paintUI(s,ui,drag,muted,where,markers){
  const {w,h}=ui;
  ctx.clearRect(0,0,w,h);
  ctx.lineJoin='round';ctx.lineCap='round';
  const ended=['FULL','EMPTY','PARTIAL'].includes(s.phase);
  const n=s.phase==='ROAD'?load(s):s.delivered;
  stamp(103,57,()=>{
    shade(()=>capsule(-75,-30,150,60,30,paper));
    stamp(-39,0,tangerine,.94);
    type(24,-1,n,38);
  });
  if(s.caught>0&&!ended)stamp(85,115,()=>{
    shade(()=>capsule(-54,-18,108,36,18,paper));
    path([-38,-3,-12,-3,-15,11,-35,11],'#ca713b');
    arc(-25,-2,9,PI,2*PI,'#c47636',3.8);
    stamp(-24,-1,tangerine,.278);
    type(14,0,s.caught,22);
  });
  route(s,w,where);
  roundKey(w-132,57,()=>speaker(muted));
  roundKey(w-56,57,()=>replay());
  for(const [x,y] of markers)stamp(x/ui.u,y/ui.u,()=>{
    ctx.translate(0,-36+4*sin(6*s.time));
    path([-9,-6,0,2,9,-6],'white',9);
    path([-9,-6,0,2,9,-6],mint,4.6);
  });
  if(!ended)meter(s,96,h-92);
  if(s.phase!=='DEPOT')arrowKey(s,w-108,h-105,ended,drag);
  if(ended){
    stamp(103,117,()=>{
      shade(()=>capsule(-74,-20,148,40,20,paper));
      circle(-48,1,11,mint);circle(-48,1,8,paper);
      path([-48,-4,-48,1,-44,2],ink,2.5);
      path([-50,-13,-46,-13],ink,3);
      const secs=Math.floor(s.elapsed%60).toString().padStart(2,'0');
      type(13,0,Math.floor(s.elapsed/60)+':'+secs+'.'+Math.floor(s.elapsed*10)%10,22);
    });
    stamp(w/2,147,()=>{
      shade(()=>capsule(-125,-36,250,72,36,paper));
      for(let i=-1;i<=1;i++){
        const on=s.phase==='FULL'||(s.phase==='PARTIAL'&&(i===-1||i===0&&s.delivered>=18));
        star(i*56,i===0?-2:3,i===0?25:19,on?gold:'#cbdcdd');
      }
    });
  }
}
