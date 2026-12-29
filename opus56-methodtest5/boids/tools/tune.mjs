// 群れの調整用：条件×時刻の一覧を作る。node tools/tune.mjs out '{"name":{..}}' "t1,t2,t3" N
import{bundle,serve,open,grab}from'./dev.mjs';import fs from'node:fs';import{execSync}from'node:child_process';
const[,,out,cs,ts='20,28,36',N='6000',cam='[[-9,3,22],[2,20,-40],48]']=process.argv;const C=Object.entries(JSON.parse(cs)),TS=ts.split(',').map(Number);await bundle('src/dev.js','work/dev');const s=await serve('work/dev');fs.mkdirSync('work/tune',{recursive:true});
await Promise.all(C.map(async([k,o])=>{const{b,p}=await open(s.url+'?w=960&h=540&sh=1024');await p.waitForFunction('window.D&&D.ready');let l=[];for(let i=0;i<TS.length;i++){const st=await p.evaluate(([o,t,N,cam])=>{const{F}=D;if(!D.go){D.go=1;D.B.bs.value=o.BS||1;const q={...o};delete q.BS;D.q=q;F.set(q);F.reset(N,7)}while(F.t<t-1e-6)D.run(1/60);D.look(...cam);D.draw();return F.stats()},[o,TS[i],+N,JSON.parse(cam)]);l.push(st);await grab(p,`work/tune/${k}_${i}.png`)}console.log(k,l.map(s=>`nnd ${s.nnd.toFixed(2)} 広がり ${s.spread.toFixed(1)} 群 ${s.groups} 揃い ${s.polar.toFixed(2)}`).join(' | '));await b.close()}));
s.close();fs.writeFileSync('work/tune/m.py',`from PIL import Image
k=${JSON.stringify(C.map(c=>c[0]))};n=${TS.length}
W=Image.new('RGB',(n*640,len(k)*360))
for j,a in enumerate(k):
  for i in range(n):W.paste(Image.open(f'work/tune/{a}_{i}.png').resize((640,360),Image.LANCZOS),(i*640,j*360))
W.save('${out}',quality=92)`);execSync('python3 work/tune/m.py');
