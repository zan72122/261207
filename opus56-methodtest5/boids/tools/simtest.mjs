// 画面を使わない試験：群れの統計と、横・上から見た点の図を PPM で出す
import fs from'node:fs';import{load}from'../src/flock.js';
const[,,N='4000',T='40',outp='work/sim',extra='{}']=process.argv;const F=await load(fs.readFileSync('work/flock.wasm'));F.heights(-256,-256,2.0078431,()=>0);F.set(JSON.parse(extra));F.reset(+N,7);
const path=t=>[Math.sin(t*.16)*34,26+8*Math.sin(t*.23),-34+Math.sin(t*.32+1)*20];
let ms=0,c=0;const W=320,H=180,shots=[];
for(let k=0;k<+T*60;k++){const p=path(F.t);F.set({FOCX:p[0],FOCY:p[1],FOCZ:p[2]});const a=performance.now();F.step();ms+=performance.now()-a;c++;
  if((k+1)%Math.round(+T*60/12)==0){const im=new Uint8Array(W*H*2*3).fill(235);for(let i=0;i<F.n;i++){const u=Math.floor(W/2+F.x[i]*2),v=Math.floor(H-10-F.y[i]*2),w=Math.floor(H/2+(F.z[i]+34)*1.3);if(u>=0&&u<W&&v>=0&&v<H){const o=(v*W+u)*3;im[o]*=.6;im[o+1]*=.6;im[o+2]*=.65}if(u>=0&&u<W&&w>=0&&w<H){const o=((w+H)*W+u)*3;im[o]*=.6;im[o+1]*=.62;im[o+2]*=.6}}shots.push(im);
   const s=F.stats();console.log('t',F.t.toFixed(0),Object.entries(s).map(([a,b])=>a+' '+b.toFixed(2)).join('  '))}}
console.log('一刻み',(ms/c).toFixed(3),'ms');
const C=4,R=3,big=new Uint8Array(W*C*H*2*R*3);shots.forEach((im,q)=>{const x=(q%C)*W,y=Math.floor(q/C)*H*2;for(let r=0;r<H*2;r++)big.set(im.subarray(r*W*3,(r+1)*W*3),((y+r)*W*C+x)*3)});
fs.writeFileSync(outp+'.ppm',Buffer.concat([Buffer.from(`P6 ${W*C} ${H*2*R} 255\n`),big]));
