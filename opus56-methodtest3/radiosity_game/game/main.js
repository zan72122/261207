// 起動
'use strict';
(async()=>{const cv=document.getElementById('c'),ld=document.getElementById('ld'),Q=new URLSearchParams(location.search);if(Q.has('shot'))window.KEEP=1;
const bytes=async(n,f)=>{const e=document.getElementById('d_'+n);if(e){const s=e.textContent;let b;if(Uint8Array.fromBase64)b=Uint8Array.fromBase64(s);else{const a=atob(s);b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i);}e.remove();return b;}return new Uint8Array(await(await fetch(f)).arrayBuffer());};
const W=window.W=new World(cv);await W.load(await bytes('world','/build/world.bin'),p=>ld.style.setProperty('--p',p*.8));
const PM=window.PM=new PrincessMesh(W,await bytes('princess','/assets/princess.bin')),RG=window.RG=new Rig(PM);W.actors.push(PM);RG.update(1/60);
window.pose=(o={})=>{RG.place(o.x||0,o.z||0,o.yaw||0);RG.sp=0;RG.goal=null;RG.face=null;RG.walkW=0;RG.gaze=o.gaze||null;RG.set(o.pose||'idle',o.ov);RG.v.set(RG.tg);RG.vv.fill(0);if(o.walk){const s=Math.sin(o.yaw||0),c=Math.cos(o.yaw||0);RG.place((o.x||0)-s*o.walk*1.05,(o.z||0)-c*o.walk*1.05,o.yaw||0);RG.go((o.x||0)+s*3,(o.z||0)+c*3);}for(let i=0;i<Math.round((o.walk||1.2)*60);i++)RG.update(1/60);RG.blinkV=0;RG.blinkT=9;RG.update(1/60);};
const SK=window.SK=new Silks(W);W.actors.push(SK);
window.hangAll=l=>{l.forEach(([i,k])=>{SK.hang(i,k);const L=silkLight(W,SK.s[i].c);W.setSlot(k,L.A,L.E,L.K,1);});for(let q=0;q<120;q++)SK.update(1/60);};
const cam={e:[4.2,2.2,4.2],t:[-1,1.8,-1],fov:52};window.cam=cam;window.shot=(o={},w=innerWidth,h=innerHeight)=>{cv.width=w;cv.height=h;Object.assign(cam,o);SK.update(1/60);W.render(cam,o.dt===undefined?1/60:o.dt,w,h);W.g.finish();return cv.toDataURL('image/png');};ld.remove();window.READY=1;})().catch(e=>{console.error(e);window.ERR=String(e.stack||e);});
