// 検証: dist/index.html を実際に動かし、(1) バイト数 (2) 外部参照 (3) 意味マップと実体の件数一致 (4) ID一意 (5) semantics.json との同一性 を調べる
// node tools/verify.mjs [--write]  … --write で semantics.json を書き出す
import {createRequire} from 'module';import {execSync} from 'child_process';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),{chromium}=createRequire(execSync('npm root -g').toString().trim()+'/')('playwright');
const f=root+'/dist/index.html',html=fs.readFileSync(f,'utf8'),bytes=fs.statSync(f).size,out={bytes,within:bytes<=65536,external:(html.match(/https?:\/\/|src=|href=|url\(|import\(|fetch\(|atob|DecompressionStream/g)||[])};
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog']}),p=await b.newPage(),errs=[],reqs=[];
p.on('pageerror',e=>errs.push(e.message));p.on('request',r=>reqs.push(r.url()));await p.goto('file://'+f+'#shot',{timeout:60000});
const r=await p.evaluate(()=>{const own=new Set(),S=app.SEM;app.inst.forEach(l=>l.forEach(a=>a[16]&&own.add(a[16])));
  // 実体側: 形を持つ構造物番号。自分の形が無く子だけを持つ物は、子の実体で数える
  const idx=new Map(S.map((s,i)=>[s.id,i+1])),has=new Set();for(const o of own){let id=S[o-1].id;for(;;){has.add(idx.get(id));const k=id.lastIndexOf('/');if(k<0)break;id=id.slice(0,k)}}
  const ty={};S.forEach(s=>ty[s.type]=(ty[s.type]||0)+1);return{sem:S,entries:S.length,withGeometry:has.size,direct:own.size,missing:S.filter((s,i)=>!has.has(i+1)).slice(0,9).map(s=>s.id),unique:idx.size==S.length,types:ty,movable:S.filter(s=>s.movable).length,interact:S.filter(s=>s.interact).length,
    badFields:S.filter(s=>!(s.id&&s.type&&s.position?.length==3&&s.bounds?.length==3&&'interact'in s&&s.collision?.size)||s.position.some(v=>!isFinite(v))).length,instances:app.inst.reduce((a,l)=>a+l.length,0),broken:app.inst.reduce((a,l)=>a+l.filter(q=>q.slice(0,20).some(v=>!isFinite(v))||[0,3,6].some(k=>Math.hypot(q[k],q[k+1],q[k+2])<1e-6)).length,0),triangles:app.inst.reduce((a,l,i)=>a+l.length*app.parts[i][1].length/3,0)|0,genMs:app.ms}});
await b.close();const js='[\n'+r.sem.map(s=>JSON.stringify(s)).join(',\n')+'\n]\n';delete r.sem;
if(process.argv.includes('--write'))fs.writeFileSync(root+'/semantics.json',js);
const disk=fs.existsSync(root+'/semantics.json')?fs.readFileSync(root+'/semantics.json','utf8'):'';
Object.assign(out,r,{jsonSame:disk===js,jsonEntries:disk?JSON.parse(disk).length:0,errors:errs,requests:reqs.filter(u=>!u.startsWith('file:')).length});
console.log(JSON.stringify(out,null,1));process.exit(out.within&&out.entries==out.withGeometry&&out.jsonSame&&out.unique&&!out.broken&&!errs.length?0:1);
