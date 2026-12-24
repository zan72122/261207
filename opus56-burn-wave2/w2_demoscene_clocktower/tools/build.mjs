// ビルド: src/*.js + src/zones/*/zone.js + shaders → dist/index.html（単一ファイル・外部参照なし）
// 使い方: node tools/build.mjs [--dev] [--zones=a,b] [--out=path]
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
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
// 頻出する長い予約語を1〜2文字のマクロへ（全シェーダが COMMON を先頭に持つ）
if(!dev){const all=Object.values(sh).join(' '),used=new Set(all.match(/[A-Za-z_]\w*/g)),cnt={};for(const w of all.match(/[A-Za-z_]\w*/g))cnt[w]=(cnt[w]||0)+1;
  const nm=[];for(const a of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz')if(!used.has(a))nm.push(a);for(const a of 'ABCDEFGHIJ')for(const b of 'ABCDEFGHIJ')if(!used.has(a+b))nm.push(a+b);
  let d='\n';for(const[w,c]of Object.entries(cnt).filter(([w,c])=>w.length>3&&!/^(main|layout|location|u[A-Z]|g\d|define)$/.test(w)).sort((a,b)=>b[1]*(b[0].length-1)-a[1]*(a[0].length-1))){const n=nm[0],gain=c*(w.length-n.length)-(10+w.length+n.length);if(gain<8)continue;nm.shift();
    for(let k in sh)sh[k]=sh[k].replace(new RegExp('\\b'+w+'\\b','g'),n);d+=`#define ${n} ${w}\n`}sh.COMMON=d+sh.COMMON}
// ---- 連結 ----
let src=js.map(f=>{let s=rd(f);if(f.startsWith('99')){let z=zs.map(d=>`// ==== zone ${d} ====\n`+rd(`zones/${d}/zone.js`)).join('\n');s=s.replace('const T0=',()=>z+'\nconst T0=')}return s}).join('\n');
src=Object.entries(sh).map(([k,v])=>`const ${k}=${dev?JSON.stringify(v):'`'+v+'`'};`).join('\n')+'\n'+src;
if(!dev){src=src.replace(/\/\*DEV\*\/[\s\S]*?\/\*END\*\//g,'');const {minify}=await import('terser');
  const o={module:true,ecma:2022,compress:{passes:4,unsafe:true,unsafe_arrows:true,unsafe_math:false,booleans_as_integers:true,pure_getters:true,hoist_props:true,toplevel:true,keep_fargs:false},mangle:{toplevel:true},format:{ecma:2022,quote_style:1}};
  const r=await minify(src,o);src=r.code;
  // 区画ごとの圧縮後バイト数の目安
  const szs={};for(const f of [...js,...zs.map(z=>`zones/${z}/zone.js`)]){let c=(await minify(rd(f).replace(/\/\*DEV\*\/[\s\S]*?\/\*END\*\//g,''),{...o,compress:{...o.compress,unused:false}})).code;szs[f]=Buffer.byteLength(c)}for(let k in sh)szs[k]=Buffer.byteLength(sh[k]);
  fs.writeFileSync(root+'/dist/sizes.json',JSON.stringify(szs,null,1))}
const css=rd('style.css').replace(/\s+/g,' ').replace(/ ?([{};:,]) ?/g,'$1').trim(),body=rd('body.html').trim();
const html=`<!DOCTYPE html><html lang=ja><meta charset=utf-8><meta name=viewport content="width=device-width"><title>夕暮れの時計塔広場と姫</title><style>${css}</style>${body}<script type=module>${dev?'\n':''}${src.replace(/<\/script/g,'<\\/script')}</script>`;
const out=arg('out')||path.join(root,dev?'dist/dev.html':'dist/index.html');fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,html);
console.log(out,Buffer.byteLength(html),'bytes',dev?'(dev)':`残り ${65536-Buffer.byteLength(html)}`,'zones:',zs.join(',')||'-');
