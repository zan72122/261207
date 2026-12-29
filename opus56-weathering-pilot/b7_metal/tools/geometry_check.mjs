// geometry_check.mjs — 形状が変わっていないことの実測。原版の配布物と After の配布物を開き、
//  (1) 全部品の頂点・法線・属性・索引、(2) 全実体の配置行列・色・材質番号・所属、(3) 動く部品（針など）の配置、(4) 意味の登録、(5) 各画角の画素ごとの位置・法線の元・材質番号 を突き合わせる
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {execSync} from 'child_process';import {fileURLToPath} from 'url';
const H=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),{chromium}=createRequire(execSync('npm root -g').toString().trim()+'/')('playwright'),cams=JSON.parse(fs.readFileSync(H+'/tools/cams.json'));
const W=400,HH=300,part=process.argv[2]||'all';
const init=()=>{const P=WebGL2RenderingContext.prototype;window.__up=null;window.__fb=[];
  const bd=P.bufferData;P.bufferData=function(t,d,u){if(window.__up&&t==34962&&d.length%20==0)window.__up.push(Array.from(d));return bd.call(this,t,d,u)};
  const db=P.drawBuffers;P.drawBuffers=function(a){if(a.length==4){const g=this;window.__fb.push({f:g.getParameter(36006)})}return db.call(this,a)}};
const probe=()=>{const h=(a,f=x=>x)=>{const b=new Uint32Array(Float32Array.from(a).buffer);let x=2166136261,y=5381;for(const v of b){x=Math.imul(x^v,16777619)>>>0;y=(Math.imul(y,33)+v)>>>0}return x.toString(16)+y.toString(16)};
  const drop=a=>a.filter((_,i)=>i!=18),met=a=>a[15]==5;
  window.__up=[];app.t(.9);const dyn=window.__up;window.__up=null;
  const dy=dyn.map(d=>{const r=[];for(let i=0;i<d.length;i+=20)r.push(...drop(d.slice(i,i+20)));return h(r)});
  return{parts:app.parts.map(p=>[p[0].length/7,p[1].length/3,h(p[0]),h(p[1]),p[2]].join()),inst:app.inst.map(L=>L.length+':'+h(L.flatMap(drop))),tris:app.inst.reduce((s,L,i)=>s+L.length*app.parts[i][1].length/3,0),dyn:dy,dynN:dyn.reduce((s,d)=>s+d.length/20,0),
    glowOther:h(app.inst.flatMap(L=>L.filter(a=>!met(a)).map(a=>a[18]))),glowMetal:app.inst.flatMap(L=>L.filter(a=>met(a)&&a[18])).length,sem:app.SEM.length+':'+h([...JSON.stringify(app.SEM)].map(c=>c.charCodeAt(0)))}};
const shot=c=>{typeof c=='number'?app.view(c):app.cam(c);app.t(.9);app.frame(1e9,2);const g=document.querySelector('canvas').getContext('webgl2'),fb=window.__fb[window.__last];g.bindFramebuffer(36160,fb.f);g.readBuffer(36066);const p=new Float32Array(400*300*4);g.readPixels(0,0,400,300,6408,5126,p);g.readBuffer(36064);const a=new Float32Array(400*300*4);g.readPixels(0,0,400,300,6408,5126,a);
  const b=new Uint32Array(p.buffer);let x=2166136261,m=0,k=[];for(let i=0;i<b.length;i++)x=Math.imul(x^b[i],16777619)>>>0;for(let i=3;i<p.length;i+=4){k.push(p[i]);if(p[i]==6)m++}return{h:x.toString(16),m,mats:[...new Set(k)].slice(0,8).join(),p:Array.from(p)}};
const go=async f=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--js-flags=--max-old-space-size=6000']}),p=await b.newPage();p.setDefaultTimeout(6e5);const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>/error|INVALID/i.test(m.text())&&er.push(m.text().slice(0,200)));
  await p.addInitScript(init);const t=Date.now();await p.goto('file://'+H+'/'+f+'#shot',{timeout:6e5});await p.evaluate('document.querySelector("canvas").getContext("webgl2").getParameter(7936)');const r={load:Date.now()-t,p:await p.evaluate(probe),s:{},er};
  await p.evaluate(()=>{window.__fb=[];app.size(400,300,.5);window.__last=0});if(part!='data')for(const k in cams)r.s[k]=await p.evaluate(shot,cams[k]);await b.close();return r};
const [B,A]=await Promise.all(['cache/w2_demoscene_clocktower/dist/index.html','dist/index.html'].map(go)),out=[],say=(...a)=>{console.log(...a);out.push(a.join(' '))};let ok=1;
const cmp=(n,x,y,note='')=>{const e=JSON.stringify(x)==JSON.stringify(y);if(!e)ok=0;say((e?'一致  ':'不一致 ')+n,note)};
say('形状の一致（実測）  Before=原版の配布物 / After=dist/index.html');
cmp('部品の頂点・法線・属性・面取り・索引',B.p.parts,A.p.parts,`${B.p.parts.length}種`);cmp('静止実体の配置行列・色・材質番号・所属',B.p.inst,A.p.inst,`${B.p.inst.reduce((s,x)=>s+parseInt(x),0)}個 / ${B.p.tris}三角形`);
cmp('動く実体（針・鐘以外の可動部）',B.p.dyn,A.p.dyn,`${B.p.dynN}個 → ${A.p.dynN}個`);cmp('光り方の欄（金属以外）',B.p.glowOther,A.p.glowOther);cmp('意味の登録',B.p.sem,A.p.sem,B.p.sem.split(':')[0]+'件');
say(`番号を書き込んだ欄（金属では表示に使われていない「光り方」）: Before ${B.p.glowMetal}個 → After ${A.p.glowMetal}個`);
for(const k in B.s){const b=B.s[k],a=A.s[k];let d=0,kd=0,mx=0;for(let i=0;i<b.p.length;i+=4){if(b.p[i+3]!=a.p[i+3])kd++;const e=Math.max(...[0,1,2].map(j=>Math.abs(b.p[i+j]-a.p[i+j])));if(e>0)d++;mx=Math.max(mx,e)}if(d||kd)ok=0;say(`${d||kd?'不一致':'一致  '} 画角 ${k}: 位置の違う画素 ${d} / 材質番号の違う画素 ${kd} / 最大差 ${mx}m（金属 ${b.m}画素 / 全${W*HH}）`)}
say(`読み込み（ソフトウェア描画） Before ${B.load}ms / After ${A.load}ms`,'エラー',JSON.stringify([B.er,A.er]));say(ok?'結論: すべて一致':'結論: 不一致あり');fs.writeFileSync(H+'/data/geometry_check.txt',out.join('\n')+'\n');process.exit(ok?0:1);
