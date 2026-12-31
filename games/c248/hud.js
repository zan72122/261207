'use strict';
const hud=document.getElementById('hud'), pen=hud.getContext('2d');
const edge='#273248', paper='#fff9e7', snow='#ffffff', red='#ff4f46', gold='#ffb821', teal='#13baac';
let scale, width, height;
const buttons={};
function layout(w,h) {
  scale=min(w/1120,h/816);
  const dpi=min(devicePixelRatio,2);
  hud.width=w*dpi;hud.height=h*dpi;
  width=w/scale;height=h/scale;
  pen.setTransform(dpi*scale,0,0,dpi*scale,0,0);
  pen.lineJoin=pen.lineCap='round';
  Object.assign(buttons,{
    sound:[width-137,58,36],pause:[width-56,58,36],pull:[width-110,height-107,85],
    retry:[width/2-77,height/2,59],resume:[width/2+77,height/2,59],
    replay:[width-110,height-107,63]
  });
}
function screenPoint(m,y=0,z=0) {
  const pos=m.localToWorld(V(0,y,z)).project(camera);
  return [(pos.x+1)*width/2,(1-pos.y)*height/2];
}
function local(x,y,f,r=1,angle=0) {
  pen.save();pen.translate(x,y);pen.rotate(angle);pen.scale(r,r);
  f();pen.restore();
}
function style(path,fill,stroke,weight) {
  if(fill){pen.fillStyle=fill;pen.fill(path);}
  if(stroke){pen.strokeStyle=stroke;pen.lineWidth=weight;pen.stroke(path);}
}
function path(svg,fill,stroke,weight=4) {style(new Path2D(svg),fill,stroke,weight);}
function disk(x,y,r,fill,stroke,weight=4) {
  const p=new Path2D();p.arc(x,y,r,0,2*pi);style(p,fill,stroke,weight);
}
function pill(x,y,w,h,r,fill,stroke,weight=4) {
  const p=new Path2D();
  r=min(r,w*.5,h*.5);
  p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);
  p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath();
  style(p,fill,stroke,weight);
}
function arc(x,y,r,k,stroke,weight) {
  const p=new Path2D();p.arc(x,y,r,-pi/2,(k*2-.5)*pi);style(p,null,stroke,weight);
}
function fade(h,a,b) {
  const g=pen.createLinearGradient(0,-h,0,h);g.addColorStop(0,a);g.addColorStop(1,b);
  return g;
}
function pop(x,y,r,c=gold) {
  local(x,y,()=>{
    path('M0 -18 Q2 -2 14 0 Q2 2 0 18 Q-2 2 -14 0 Q-2 -2 0 -18Z',c,snow,3);
  },r/16);
}
function number(s,x,y,size,color=edge,stroke=null,weight=5) {
  pen.font='1000 '+size+'px "Arial Rounded MT Bold", "Arial Black", "Arial", sans-serif';
  pen.textAlign='center';pen.textBaseline='middle';
  if(stroke){pen.lineWidth=weight;pen.strokeStyle=stroke;pen.strokeText(s,x,y);}
  pen.strokeStyle=pen.fillStyle=color;pen.lineWidth=size*.038;
  pen.strokeText(s,x,y);pen.fillText(s,x,y);
}
function plate(x,y,w,h) {
  pill(x,y+5,w,h,h/2,'#27324864',edge,4.3);
  pill(x,y,w,h,h/2,paper,edge,4.3);
  pill(x+5,y+4,w-10,h-9,h/2,null,snow,3);
}
function score(g) {
  local(24,24,()=>{
    plate(0,0,222,72);
    // Bent biceps and a cuff.
    local(36,35,()=>{
      disk(0,0,38,'#ff6c43',edge,4);
      disk(0,-1,32,fade(32,'#fff274','#ffae15'),'#ffda44',3);
      path('M-22 16 Q-25 10 -21 -3 L-14 -21 Q-13 -24 -8 -24 L2 -23 Q6 -22 6 -18 L7 -12 Q7 -8 2 -8 L-5 -9 L-5 2 Q2 -7 11 -5 Q20 -5 22 5 L22 14 Q15 22 -2 22 Q-12 22 -22 16Z','#ffbd74',edge,3.7);
      path('M-17 10 Q-4 18 8 14 Q16 12 19 7 L19 13 Q1 26 -20 14Z','#f49142');
      path('M-6 3 Q-2 -1 4 0 M-4 -16 L-5 -10',null,edge,2.6);
      path('M-17 -13 L-6 -10 L-7 -4 L-19 -7Z',red,edge,2);
      pop(20,-18,9);
    });
    local(117,40,()=>number(g.count,0,0,48),1+g.pulse*.11);
    path('M157 50L167 23',null,'#99a2af',4);
    number(Ride.goal,188,39,29,'#536278');
  });
}
function button(name,icon,size=32,bg=paper) {
  const [x,y]=buttons[name];
  local(x,y,()=>{
    disk(0,4,32,'#4a5365',edge,4);
    disk(0,0,32,bg,edge,4);
    arc(0,1,27,1,'#ffffffa8',3);
    if(icon==='sound'||icon==='mute') {
      path('M-17 -6 H-11 L-2 -14 V14 L-11 6 H-17Z',edge,edge,3);
      if(icon==='mute')path('M6 -6 L17 6 M17 -6 L6 6',null,red,4);
      else path('M5 -7Q12 0 5 7 M11 -13Q24 0 11 13',null,edge,3.8);
    }
    if(icon==='pause') for(const s of [-1,1])pill(s*7-4.5,-13,9,26,3,edge);
    if(icon==='play')path('M-7 -12 L13 0 L-7 12Z',paper,edge,3);
    if(icon==='replay') {
      path('M-13 -6 A14 14 0 1 1 -13 7',null,edge,5);
      path('M-16 -15 L-16 -3 L-4 -3Z',edge,edge,3);
    }
  },size/32);
}
function flag(on) {
  path('M0 2 V-31',null,edge,3.7);
  path('M1 -31 Q8 -35 15 -31 T32 -31 L27 -22 L32 -15 Q23 -11 15 -15 T1 -15Z',
    on?red:'#cdd5db',on?edge:'#798996',2.8);
  if(on)path('M5 -27 L11 -27',null,'#ffbd88',2.2);
}
function route(g,station) {
  local(26,height-52,()=>{
    plate(0,-27,408,54);
    const progress=g.count/Ride.goal;
    const end=351*progress;
    pill(23,-3,350,12,6,'#9da6b2',edge,3);
    if(end>0)pill(24,-2,end,10,5,teal);
    for(let i=1;i<=24;i++) {
      const x=23+i*14.6;
      if(i%4)disk(x,3,2.3,paper);
      else {
        const active=i<=g.count;
        const zoom= i===g.flags*4 ? 1+.36*station:1;
        local(x,3,()=>{
          local(0,-16,()=>flag(active));
          path('M0 -19 V-7',null,edge,3.7);
          disk(0,0,10,active?teal:snow,edge,3.2);
          if(active)path('M-4 0 L-1 3 L5 -4',null,snow,3);
        },zoom);
      }
    }
    local(20+end,5,()=>{
      path('M-20 22 L-12 10 L12 10 L20 22 L12 22 L10 19 L-10 19 L-12 22Z',edge,edge,2);
      pill(-22,-32,44,49,11,red,edge,3.6);
      pill(-16,-21,32,20,4,'#a6e6f4',edge,3);
      path('M0 -21V-1',null,edge,2.5);
      pill(-8,-28,16,4,2,paper);
      for(const d of [-1,1])disk(12*d,8,3.9,'#ffe86b',edge,1.9);
      path('M-4 8H4',null,paper,3);
    },.83);
  });
}
function paw(g,t) {
  const [x,y]=buttons.pull;
  const danger=g.gaze==='GASP'||g.gaze==='LOOK', warn=g.gaze==='WARN';
  const push=g.held?6:0;
  local(x,y,()=>{
    disk(0,7,72,'#28354788',edge,5);
    disk(0,0,72,paper,edge,5);
    arc(0,0,65,g.lift,teal,7);
    local(0,-4+push,()=>{
      disk(0,7,56,danger?'#c13742':'#e9741e',edge,4);
      disk(0,0,56,danger?red:fade(56,'#ffe970','#ffac1e'),edge,4);
      arc(0,0,49,1,'#fff29b99',3);
      path('M-40 -24Q-34 -35 -21 -40',null,'#fff9d3',5);
      if(danger) {
        path('M-31 0 Q0 -36 31 0 Q0 36 -31 0',paper,edge,4);
        disk(0,0,11,edge);disk(-3,-4,4,snow);
      } else {
        path('M-20 13 Q-10 -3 0 -3 Q10 -3 20 13 C28 29 14 32 5 27 Q0 25 -5 27 C-14 32 -28 29 -20 13Z',paper,edge,4);
        for(let i=0;i<4;i++){
          const a=(i-1.5)*.735;
          local(30*sin(a),-27*cos(a)+4,()=>pill(-7.1,-9.4,14.2,18.8,7,paper,edge,3.6),1,a*.7);
        }
      }
    });
    if(warn)arc(0,0,77,sat(1-g.timer/g.warning),red,7);
  },g.held?.957:1+.016*sin(t*4.3));
}
function guide(t) {
  const [x,y]=screenPoint(straps[3].grip,-.69);
  const k=(t*.59)%1, reach=sat(sin(pi*k)*2.85);
  local(x,y,()=>{
    disk(0,0,15+21*k,null,'rgba(255,252,232,'+(1-k)+')',5);
    disk(0,0,16,'#ffed8077',snow,2.8);
    arc(0,0,21,sat((k-.12)/.66),teal,5);
    local(11*(1-reach),14*(1-reach),()=>{
      path('M-5 42 V4 C-5 -6 9 -6 9 4 V24 Q17 17 23 25 Q32 21 37 31 Q49 27 49 41 V52 Q49 65 41 74 H6 Q-4 66 -18 43 Q-24 32 -14 30 Q-9 30 -5 42Z',
        paper,edge,4);
      path('M10 24V33 M23 25V34 M37 31V37',null,edge,3);
      pill(2,67,42,13,6,'#4dc8be',edge,4);
    },.91,-.46);
  });
  for(const d of [-1,1]){
    pop(x+d*103,y-91,14+3*sin(4*t+d));
    pop(x+d*129,y-69,8+2*cos(4*t+d));
  }
}
function alertFace(g,t) {
  const watch=g.gaze!=='AWAY', gasp=g.gaze==='GASP';
  if(g.done)return;
  for(const [i,who] of cast.people.entries()) {
    const [x,y]=screenPoint(who.head);
    if(watch && g.who===i) {
      const warn=g.gaze==='WARN';
      const k=warn?1-g.timer/g.warning:1;
      local(min(width-67,max(67,x)),max(128,y-(i===1?157:136)),()=>{
        if(gasp) {
          path('M-48 25 L-68 -25 L-36 -17 L-34 -52 L-12 -36 L3 -62 L21 -30 L53 -46 L46 -14 L72 -21 L49 20 L65 37 L25 34 L8 56 L-10 36 L-49 47 L-41 29Z',gold,edge,4);
          for(const d of [-1,1])local(d*14,-4,()=>{
            pill(-7,-24,14,34,7,red,edge,4);disk(0,23,7,red,edge,3.5);
          },1,.15*d);
        } else {
          path('M-11 34 L0 58 L14 34Z',edge,edge,4);
          disk(0,0,46,warn?gold:red,edge,4);
          arc(0,0,39,k,red,6);
          const h=13+k*30;
          path('M-29 0 Q0 -'+h+' 29 0 Q0 '+h+' -29 0Z',snow,edge,4);
          disk(0,0,5+7*k,edge);disk(-3,-3,3.5,snow);
          for(let s=-1;s<=1;s++)local(0,0,()=>path('M0 -54V-64',null,edge,5),1,s*.54);
        }
      },1+sin(17*t)*.038,gasp?.18*sin(t*26):0);
    } else if(!watch && i!==2 && (i===0||g.stage!==2||g.patrolX>2.8)) {
      local(x+(i?80:-60),y-86+4*sin(t*2.6+i),()=>{
        if(i===0) {
          for(let k=0;k<2;k++) local(-k*23,-k*24,()=>{
            const z='M-9 -10 H9 L-9 10 H9';
            path(z,null,snow,11);path(z,null,'#5376bb',6);
          },.71+k*.34,-.17);
        } else {
          path('M-8 9 V-13 L15 -18 V4 M-8 -6 L15 -11',null,snow,10);
          for(let j=0;j<2;j++)disk(-13+23*j,9-j*5,9,snow);
          path('M-8 9 V-13 L15 -18 V4 M-8 -8 L15 -13',null,'#e75986',5);
          for(let j=0;j<2;j++)disk(-13+23*j,9-j*5,6,'#e75986');
        }
      },1,.12*sin(t*3));
    }
  }
}
function feedback(g,t) {
  for(const [j,k] of [2,4].entries()){
    const a=abs(g.echo[j]);
    if (a<.105) continue;
    const [x,y]=screenPoint(straps[k].grip,-.4);
    local(x,y,()=>{
      for(const side of [-1,1])local(side*67,0,()=>{
        const arc='M0 -18 Q'+(side*9)+' 0 0 15 M'+(side*10)+' -12 q'+(side*7)+' 10 0 21';
        path(arc,null,snow,7);path(arc,null,'#ff9e12',4);
      },1,g.echo[j]);
    },.77+.4*sat(a*3));
  }
  if(g.pulse>0&&!g.done) {
    const [x,y]=screenPoint(cat.head);
    const k=g.pulse;
    local(x+175,y-77-42*(1-k),()=>{
      number('+1',0,0,42,edge,paper,10);
      pop(-32,-20,14);pop(36,6,11);
      if(g.bonus) {
        path('M0 -65 L8 -49 L25 -46 L13 -33 L16 -17 L0 -25 L-16 -17 L-13 -33 L-25 -46 L-8 -49Z',gold,edge,3);
      }
    },sat(k*5)*(1+.25*sin(k*pi)),-.14);
  }
  if (g.lock || (g.held && g.gaze==='WARN')) {
    const [px,py]=buttons.pull;
    local(px,py-108+10*sin(t*8),()=>{
      const up='M-17 0 L0 -14 L17 0 M-17 16 L0 2 L17 16';
      path(up,null,paper,13);path(up,null,red,7);
    });
  }
  if(g.gaze==='GASP') {
    const [x,y]=screenPoint(cat.head);
    local(x+126,y-59,()=>{
      path('M0 -19 C28 6 13 17 4 17 C-17 17 -13 4 0 -19Z','#43c7ff',snow,3);
      disk(6,6,3,snow);
    },1.1,.46);
  }
}
function celebration(t) {
  for(let i=1;i<77;i++) {
    const x=(i*.611%1)*width+17*sin(4*t+i*2);
    const y=((i*.316+(t*(.17+i%5*.036)))%1)*height;
    local(x,y,()=>pill(-5,-10,10,20,2,[red,gold,teal,'#ff82bc','#4b97ed'][i%5]),.8+.24*sin(4*t+i),t*4+i);
  }
  local(width/2,98,()=>{
    path('M-34 21 L-57 78 L-32 70 L-16 87 L0 42 L20 87 L35 70 L57 79 L32 15Z',red,edge,5);
    disk(0,0,57,'#ffa317',edge,5);disk(0,0,46,'#ffdc4b','#fff399',5);
    number('24',0,3,47);
    pop(-47,-31,24);pop(51,22,15);
  },sat(t*2.5),.09*sin(4*t));
  button('replay','replay',55,'#ffcd45');
}
function overlay(g,t) {
  pen.clearRect(0,0,width,height);
  const danger=g.gaze==='LOOK'||g.gaze==='GASP';
  const gradient=pen.createRadialGradient(width*.5,height*.5,height*.41,width*.5,height*.5,width*.622);
  gradient.addColorStop(0,'#fff0d700');gradient.addColorStop(1,danger?'#fc453677':'#39537326');
  pen.fillStyle=gradient;pen.fillRect(0,0,width,height);
  score(g);
  if(g.power>0) {
    local(25,109,()=>{
      plate(0,0,91,41);
      path('M23 4 L28 14 L40 16 L31 25 L33 36 L23 30 L12 36 L14 25 L6 16 L18 14Z',gold,edge,2.8);
      number(g.power,62,23,25);
    });
  }
  route(g,stationPop);
  button('sound',muted?'mute':'sound');
  if(!g.done) {
    button('pause','pause');
    paw(g,t);
    alertFace(g,t);
    feedback(g,t);
    if(!g.riding || (!g.held&&g.count===0&&g.sinceUp>2&&!g.lock&&g.gaze==='AWAY')) guide(t);
  } else if(ending>.46)celebration(ending-.46);
  if(paused) {
    pen.fillStyle='#23315099';pen.fillRect(0,0,width,height);
    button('retry','replay',53,paper);
    button('resume','play',61,'#44dfbb');
  }
}
