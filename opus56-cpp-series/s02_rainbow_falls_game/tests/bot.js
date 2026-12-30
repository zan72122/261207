// bot.js — plays the game the way a child would: only taps and drags at screen positions.  Runs inside the page.
export function makeBot(g){const G=g.G,log=[];const step=n=>{for(let i=0;i<n;i++)G.update(1/30);};let pid=50;
  const cv=document.getElementById('c'),ev=(t,id,x,y)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:x,clientY:y,bubbles:true,cancelable:true,pointerType:'touch'}));
  const tap=(x,y)=>{const id=++pid;ev('pointerdown',id,x,y);step(2);ev('pointerup',id,x,y);log.push([+G.t.toFixed(1),'tap',G.lastTouch]);return G.lastTouch;};
  const drag=(x0,y0,x1,y1,n=12)=>{const id=++pid;ev('pointerdown',id,x0,y0);for(let i=1;i<=n;i++){ev('pointermove',id,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n);step(1);}step(4);ev('pointerup',id,x1,y1);};
  // turn the camera until the target is on the screen
  const see=(id,k)=>{for(let i=0;i<22;i++){const w=g.where(id,k);if(!w||id==='goblet'||id==='tiara')return w;if(w.ok&&w.x>60&&w.x<G.w-60&&w.y>110&&w.y<G.h-70&&!(w.x>G.w-190&&w.y>G.h-250))return w;let dx=280,dy=0;if(w.front){dx=Math.max(-300,Math.min(300,(G.w*.5-w.x)*.55));dy=Math.max(-200,Math.min(200,(G.h*.5-w.y)*.5));}const x0=G.w*(dx>0?.2:.55),y0=G.h*(dy>0?.55:.8);if(G.cine)G.cine.skip&&G.cine.skip();drag(x0,y0,x0+dx,y0+dy,6);step(6);}return null;};
  const touch=(id,k)=>{const w=see(id,k);if(!w)return 'unseen:'+id;return tap(w.x,w.y);};
  const calm=(max=600)=>{let n=0;while(n<max&&(G.busy||G.path||G.cine)){step(5);n+=5;}return n;};
  const act=()=>{const s=G.state();if(G.held){step(20);return tap(G.w*.5,G.h*.5);}if(G.busy||G.riding){step(10);return 'wait';}if(G.cine){step(10);return 'wait';}
    if(s.full&&s.drops>=s.cap){return touch('goblet');}
    const q=G.goal();if(!q){step(20);return 'nogoal';}
    if(q.k==='fish'){const P=G.P.pos;if(q.p.y>3&&Math.hypot(q.p.x-P.x,q.p.z-P.z)>3){const r=touch('butterfly');calm(900);return r;}let r=touch('fish');if(r==='unseen:fish'){r=touch('butterfly');calm(900);}step(40);return r;}
    if(q.k==='lily'){const r=touch('lily',-1);step(60);return r;}
    if(q.k==='rainCloud'){const i=G.found.includes(3)?1:0;let b=0,bd=1e9;const W=g.W.ISLES[[2,3][i]];G.rains.forEach((c,k)=>{const d=Math.hypot(c.p.x-W.x,c.p.z-W.z);if(d<bd){bd=d;b=k;}});const P=G.P.pos;if(Math.hypot(P.x-W.x,P.z-W.z)>8){const w=see('point',[W.x*.5+P.x*.5,0,Math.max(W.z+4,-4)]);if(w){tap(w.x,w.y);calm();}}
      const a=see('rainCloud',b),d=g.where('dry',i);if(a&&d&&d.ok){drag(a.x,a.y,d.x,d.y,20);step(130);return 'drag';}{const P=G.P.pos,w=see('point',[(W.x+P.x)/2,0,(W.z+P.z)/2+1]);if(w)tap(w.x,w.y);calm();}return 'turn';}
    if(q.k==='column'){const k=G.up.indexOf(false);const S=g.W.STAIRS.filter(s=>s.grp===k)[1],P=G.P.pos;if(Math.hypot(S.x-P.x,S.z-P.z)>7&&k<3){touch('butterfly');calm();}else if(k>=3&&P.y<4){touch('butterfly');calm(900);}const r=touch('column',k);step(70);return r;}
    if(q.k==='bow'){let r=touch('bow',4);if(r!=='bow'){calm(300);r=touch('butterfly');}step(30);return r;}step(20);return 'idle '+q.k;};
  return {act,tap,drag,touch,see,calm,step,log};}
