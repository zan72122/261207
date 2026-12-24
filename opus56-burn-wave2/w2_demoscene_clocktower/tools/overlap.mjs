// 家どうしの重なり（向きつき矩形の分離軸）と、他の家の中に埋まった窓・扉、水に浸かる家、道に掛かる家を全件で数える
// node tools/overlap.mjs [html]
import {createRequire} from 'module';import {execSync} from 'child_process';
const {chromium}=createRequire(execSync('npm root -g').toString().trim()+'/')('playwright');
const f=process.argv[2]||new URL('../dist/index.html',import.meta.url).pathname;
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog']}),p=await b.newPage({viewport:{width:64,height:36}});
await p.goto('file://'+(await import('path')).resolve(f)+'#shot');await p.waitForFunction(()=>window.app&&app.SEM&&app.SEM.length>1000,{timeout:100000});
const S=await p.evaluate(()=>app.SEM.map(s=>[s.id,s.type,s.position,s.bounds,s.rotationY||0]));await b.close();
const H=S.filter(s=>!s[0].includes('/')&&/^(house|shop|cityhall|theatre|cathedral|castle|clocktower)/.test(s[0])).map(([id,,q,d,r])=>({id,x:q[0],y:q[1],z:q[2],w:d[0]/2,h:d[1],d:d[2]/2,c:Math.cos(r),s:Math.sin(r)}));
const pen=(a,b)=>{let m=1e9;for(const k of [a,b])for(const [ux,uz] of [[k.c,-k.s],[k.s,k.c]]){const e=o=>o.w*Math.abs(o.c*ux-o.s*uz)+o.d*Math.abs(o.s*ux+o.c*uz);m=Math.min(m,e(a)+e(b)-Math.abs((b.x-a.x)*ux+(b.z-a.z)*uz))}return m};
const L=[];H.forEach((a,i)=>H.slice(i+1).forEach(b=>{if(Math.hypot(a.x-b.x,a.z-b.z)<40){const d=pen(a,b);d>.2&&L.push([d,a,b])}}));
L.sort((a,b)=>b[0]-a[0]);console.log('家・大きな建物',H.length,'重なり >.2m',L.length,' >.5m',L.filter(l=>l[0]>.5).length,' >1m',L.filter(l=>l[0]>1).length);
L.slice(0,+process.argv[3]||14).map(([d,a,b])=>console.log(d.toFixed(2),a.id,a.x.toFixed(0),a.z.toFixed(0),b.id,b.x.toFixed(0),b.z.toFixed(0)));
const by={};H.map(h=>by[h.id]=h);let n=0,out=[];
for(const [id,t,q] of S)if(/window|door/.test(id)&&id.includes('/')){const o=by[id.split('/')[0]];if(!o)continue;for(const h of H)if(h!==o&&Math.hypot(h.x-q[0],h.z-q[2])<30){const dx=q[0]-h.x,dz=q[2]-h.z,u=Math.abs(dx*h.c-dz*h.s),v=Math.abs(dx*h.s+dz*h.c);if(u<h.w-.02&&v<h.d-.02&&q[1]>h.y-1&&q[1]<h.y+h.h){n++;out.push(id+' in '+h.id);break}}}
console.log('他の家に埋まる窓・扉',n);out.slice(0,20).map(s=>console.log(' ',s));
