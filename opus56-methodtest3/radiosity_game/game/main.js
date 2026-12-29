// 起動
'use strict';
(async()=>{const cv=document.getElementById('c'),ld=document.getElementById('ld'),Q=new URLSearchParams(location.search);if(Q.has('shot'))window.KEEP=1;
const bytes=async(n,f)=>{const e=document.getElementById('d_'+n);if(e){const s=e.textContent;let b;if(Uint8Array.fromBase64)b=Uint8Array.fromBase64(s);else{const a=atob(s);b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i);}e.remove();return b;}return new Uint8Array(await(await fetch(f)).arrayBuffer());};
const W=window.W=new World(cv);await W.load(await bytes('world','/build/world.bin'),p=>ld.style.setProperty('--p',p*.8));
const SK=window.SK=new Silks(W);W.actors.push(SK);
window.hangAll=l=>{l.forEach(([i,k])=>{SK.hang(i,k);const L=silkLight(W,SK.s[i].c);W.setSlot(k,L.A,L.E,L.K,1);});for(let q=0;q<120;q++)SK.update(1/60);};
const cam={e:[4.2,2.2,4.2],t:[-1,1.8,-1],fov:52};window.cam=cam;window.shot=(o={},w=innerWidth,h=innerHeight)=>{cv.width=w;cv.height=h;Object.assign(cam,o);SK.update(1/60);W.render(cam,o.dt===undefined?1/60:o.dt,w,h);W.g.finish();return cv.toDataURL('image/png');};ld.remove();window.READY=1;})().catch(e=>{console.error(e);window.ERR=String(e.stack||e);});
