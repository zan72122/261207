// ビルド: src/*.js + src/zones/*/zone.js + shaders → dist/index.html（単一ファイル・外部参照なし）
// 使い方: node tools/build.mjs [--dev] [--zones=a,b] [--seed=8] [--out=path]
import {squeeze,noargs} from './squeeze.mjs';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),S=path.join(root,'src'),arg=k=>(process.argv.find(a=>a.startsWith('--'+k))||'').split('=')[1];
const dev=process.argv.includes('--dev'),rd=f=>fs.readFileSync(path.join(S,f),'utf8');
let zs=fs.existsSync(S+'/zones')?fs.readdirSync(S+'/zones').filter(d=>fs.existsSync(`${S}/zones/${d}/zone.js`)).sort():[];
if(arg('zones')!==undefined)zs=arg('zones').split(',').filter(Boolean);
const js=fs.readdirSync(S).filter(f=>/^\d.*\.js$/.test(f)).sort();
// ---- シェーダ: 注釈・空白除去と識別子の短縮 ----
let prin=fs.existsSync(S+'/shaders/princess.glsl')?rd('shaders/princess.glsl'):'';
let sh={COMMON:rd('shaders/common.glsl'),GEOV:rd('shaders/geo.vert.glsl'),GEOF:rd('shaders/geo.frag.glsl').replace(/#include princess/,()=>prin),LIGHTF:rd('shaders/light.frag.glsl'),POSTF:rd('shaders/post.frag.glsl')};
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/.*$/gm,'').replace(/\s+/g,' ').replace(/ ?([^\w ]) ?/g,'$1').replace(/(\d)\.0+(?=\D)/g,'$1.').trim();
for(let k in sh)sh[k]=dev?sh[k]:strip(sh[k]);
// 頻出する語・語の並びを1〜2文字のマクロへ（全シェーダが COMMON を先頭に持つ）。得になる物が無くなるまで貪欲に繰り返す
if(!dev){const K=Object.keys(sh),tok=s=>s.match(/[A-Za-z_]\w*|(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?|[^\s\w]/g),W=t=>/[\w.]/.test(t);
  const join=a=>a.reduce((s,t,i)=>s+(i&&/\w/.test(t[0])|(i&&t[0]=='.'&&t.length>1)&&/^[\w.]/.test(a[i-1][0])&&(a[i-1].length>1||/\w/.test(a[i-1]))?' ':'')+t,'');
  for(const k of K)sh[k]=tok(sh[k].replace(/layout\(location=(\d)\)/g,'LL($1)').replace(/else if\(k==(\d+)\)/g,'EK($1)'));
  // 数値の短縮: .50→.5、vec3(1.,.5,0.)→vec3(1,.5,0)（構築子の引数は整数でもよい）
  for(const k of K){const a=sh[k];for(let i=0;i<a.length;i++){if(/^\d*\.\d+$/.test(a[i]))a[i]=a[i].replace(/0+$/,'').replace(/^0+(?=\.\d)/,'').replace(/^\.$/,'0.');
    if(/^(vec[234]|mat2)$/.test(a[i])&&a[i+1]=='(')for(let j=i+2,d=1;d;j++){if(a[j]=='(')d++;else if(a[j]==')')d--;else if(d==1&&/^\d+\.$/.test(a[j])&&/^[,)]$/.test(a[j+1])&&(/^[(,]$/.test(a[j-1])||a[j-1]=='-'&&/^[(,]$/.test(a[j-2])))a[j]=a[j].slice(0,-1)}}}
  const used=new Set(K.flatMap(k=>sh[k])),nm=[];for(const a of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz')if(!used.has(a))nm.push(a);
  for(const a of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')for(const b of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')if(!used.has(a+b)&&a+b!='LL'&&a+b!='EK')nm.push(a+b);
  let d='';const total=()=>K.reduce((s,k)=>s+join(sh[k]).length,0);
  for(;;){const c=new Map(),n=nm[0].length;for(const k of K){const a=sh[k];for(let i=0;i<a.length;i++){let s='';for(let L=0;L<14&&i+L<a.length;L++){if(a[i+L]==';'&&L==0)break;s+=(L?'\u0001':'')+a[i+L];const e=c.get(s);if(e){if(i>=e[1]||e[2]!=k){e[0]++;e[1]=i+L+1;e[2]=k}}else c.set(s,[1,i+L+1,k])}}}
    const cand=[...c].filter(([s,e])=>e[0]>1).map(([s,e])=>{const t=s.split('\u0001'),len=join(t).length;return[e[0]*(len-n)-(10+len+n),t]}).filter(x=>x[0]>3).sort((a,b)=>b[0]-a[0]).slice(0,6);
    // 区切りの空白も含めた実際の縮みで最良の1つを選ぶ
    let best=0,B;const t0=total();for(const[,t]of cand){if(/^(main|u[A-Z]|g\d)$/.test(t.join('')))continue;const r=Object.fromEntries(K.map(k=>{const a=sh[k],o=[];for(let i=0;i<a.length;)if(t.every((x,j)=>a[i+j]===x)){o.push(nm[0]);i+=t.length}else o.push(a[i++]);return[k,o]}));
      const old=sh;const keep={...sh};Object.assign(sh,r);const g=t0-total()-(join(t).length+nm[0].length+10);Object.assign(sh,keep);if(g>best)best=g,B=[t,r]}
    if(!B)break;Object.assign(sh,B[1]);d=`#define ${nm.shift()} ${join(B[0])}\n`+d}
  for(const k of K)sh[k]=join(sh[k]);sh.COMMON='\n#define LL(n) layout(location=n)\n#define EK(n) else if(k==n)\n'+d+sh.COMMON}
// ---- 連結 ----
let src=js.map(f=>{let s=rd(f);if(f.startsWith('99')){let z=zs.map(d=>`// ==== zone ${d} ====\n`+rd(`zones/${d}/zone.js`)).join('\n');s=s.replace('const T0=',()=>z+'\nconst T0=')}return s}).join('\n');
if(arg('seed'))src=src.replace(/const SEED=\d+/,'const SEED='+arg('seed'));   // --seed=8 で別の街
src=Object.entries(sh).map(([k,v])=>`const ${k}=${dev?JSON.stringify(v):'`'+v+'`'};`).join('\n')+'\n'+src;
if(!dev){src=src.replace(/\/\*DEV\*\/[\s\S]*?\/\*END\*\//g,'');const {minify}=await import('terser');
  // WebGL の長いメソッド名を、起動時に作る短い別名へ（別名は全メソッドと衝突しない添字の組を探す）
  const all=JSON.parse(fs.readFileSync(root+'/tools/webgl2_methods.json')),use=[...new Set([...src.matchAll(/\bg\.([a-z]\w+)/g)].map(m=>m[1]))].filter(n=>all.includes(n)&&n.length>4);let H,best=0,alias=[];
  for(let a=0;a<8;a++)for(let b=a+1;b<12;b++)for(let c=b+1;c<20;c++){const h=k=>k[a]+[k[b]]+[k[c]]+k.length,m={};all.forEach(k=>m[h(k)]=(m[h(k)]||0)+1);
    const ok=use.filter(k=>m[h(k)]==1&&/^[a-z]/i.test(h(k))&&!all.includes(h(k))),gain=ok.reduce((s,k)=>s+(k.length-h(k).length)*(src.split('g.'+k+'(').length-1),0);if(gain>best)best=gain,H=[a,b,c,h],alias=ok}
  src=src.replace('/*GLHASH*/',`for(let k in g)g[k[${H[0]}]+[k[${H[1]}]]+[k[${H[2]}]]+k.length]=g[k];`);
  const o={module:true,ecma:2022,compress:{passes:4,unsafe:true,unsafe_arrows:true,unsafe_math:false,booleans_as_integers:true,pure_getters:true,hoist_props:true,toplevel:true,keep_fargs:false},mangle:{toplevel:true},format:{ecma:2022,quote_style:1}};
  // 配列の頻出メソッドを1文字の別名へ、[-1,1] を共有の定数へ
  src="const PM1=[-1,1];"+src.replace(/\[-1,1\]\./g,'PM1.').replace(/\bS\('prop',/g,'S(0,');
  const r=await minify(src,o);r.code=noargs(squeeze(r.code)).replace(/'(\\n#define(?:[^'\\]|\\n)*)'/g,(_,t)=>'`'+t.replaceAll('\\n','\n')+'`');src='{let a=[].__proto__;a.m=a.map;a.p=a.push;a.F=a.flatMap}'+r.code.replace(/\.map\(/g,'.m(').replace(/\.push\(/g,'.p(').replace(/\.flatMap\(/g,'.F(').replace(/\bconst /g,'let ');for(const k of alias)src=src.replace(new RegExp('\\.'+k+'\\b','g'),'.'+H[3](k));
  // 区画ごとの圧縮後バイト数の目安
  const szs={};for(const f of [...js,...zs.map(z=>`zones/${z}/zone.js`)]){let c=(await minify(rd(f).replace(/\/\*DEV\*\/[\s\S]*?\/\*END\*\//g,''),{...o,compress:{...o.compress,unused:false}})).code;szs[f]=Buffer.byteLength(c)}for(let k in sh)szs[k]=Buffer.byteLength(sh[k]);
  if(!arg('out'))fs.writeFileSync(root+'/dist/sizes.json',JSON.stringify(szs,null,1))}
const css=rd('style.css').replace(/\s+/g,' ').replace(/ ?([{};:,]) ?/g,'$1').trim(),body=rd('body.html').trim();
const html=`<!DOCTYPE html><html lang=ja><meta charset=utf-8><meta name=viewport content="width=device-width"><title>夕暮れの時計塔広場と姫</title><style>${css}</style>${body}<script type=module>${dev?'\n':''}${src.replace(/<\/script/g,'<\\/script')}</script>`;
const out=arg('out')||path.join(root,dev?'dist/dev.html':'dist/index.html');fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,html);
console.log(out,Buffer.byteLength(html),'bytes',dev?'(dev)':`残り ${65536-Buffer.byteLength(html)}`,'zones:',zs.join(',')||'-');
