// 撮影: node tools/shot.mjs --html=dist/index.html --out=x.png --v=0 | --cam='[[ex,ey,ez],[tx,ty,tz],fov,r]' [--t=.9 --n=8 --w=960 --h=540 --q=.5 --hero=1 --haze=0 --fresh=2]
// 複数: --jobs=jobs.json（[{out,cam|v,t,n,...}]）
import {createRequire} from 'module';import {execSync} from 'child_process';import fs from 'fs';import path from 'path';
const {chromium}=createRequire(execSync('npm root -g').toString().trim()+'/')('playwright');
const a=Object.fromEntries(process.argv.slice(2).map(s=>{let i=s.indexOf('=');return[s.slice(2,i),s.slice(i+1)]}));
const jobs=a.jobs?JSON.parse(fs.readFileSync(a.jobs)):[a],num=(j,k,d)=>+(j[k]??a[k]??d);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--js-flags=--max-old-space-size=6000']});
const p=await b.newPage();let err=0;p.on('console',m=>{let t=m.text();if(!/GPU stall|GL_CLOSE_PATH/.test(t)&&t.trim())console.log('[page]',t.slice(0,1500))});p.on('pageerror',e=>{err=1;console.log('[error]',e.message.slice(0,800),(e.stack||'').split('\n').slice(1,4).join(' | ').slice(0,600))});
let T=Date.now();await p.goto('file://'+path.resolve(a.html||'dist/dev.html')+'#shot',{timeout:300000});
if(!await p.evaluate('!!window.app')){console.log('app なし');await b.close();process.exit(1)}
console.log('load',Date.now()-T,'ms gen',await p.evaluate('app.ms'),'inst',await p.evaluate('app.inst.reduce((s,a)=>s+a.length,0)'),'tris',await p.evaluate('app.inst.reduce((s,a,i)=>s+a.length*app.parts[i][1].length/3,0)|0'),'sem',await p.evaluate('app.SEM.length'));
if(a.sem)fs.writeFileSync(a.sem,await p.evaluate('JSON.stringify(app.SEM)'));
if(a.eval)console.log(JSON.stringify(await p.evaluate(a.eval)));
let sz='';for(const j of jobs){if(!(j.out||a.out))continue;const w=num(j,'w',960),h=num(j,'h',540),q=num(j,'q',.5),n=num(j,'n',8),t0=Date.now();
  if(sz!=[w,h,q]+''){await p.evaluate(`app.size(${w},${h},${q})`);sz=[w,h,q]+''}
  const v=j.v??a.v,cam=j.cam?(typeof j.cam=='string'?j.cam:JSON.stringify(j.cam)):a.cam;await p.evaluate(cam?`app.cam(${cam})`:`app.view(${+(v??0)})`);if(j.hero??a.hero)await p.evaluate(`app.hero(${+(j.hero??a.hero)})`);
  await p.evaluate(`app.haze(${num(j,'haze',0)});app.t(${num(j,'t',.9)})`);
  for(let i=0;i<n;i++){const d=await p.evaluate(`app.frame(1e9,${num(j,'fresh',2)});${i==n-1?"document.querySelector('canvas').toDataURL('image/png')":'1'}`);if(i==n-1)fs.writeFileSync(j.out||a.out,Buffer.from(d.split(',')[1],'base64'))}
  console.log(j.out||a.out,Date.now()-t0,'ms',n,'spp')}
await b.close();process.exit(err);
