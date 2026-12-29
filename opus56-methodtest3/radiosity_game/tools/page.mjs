// 頁を組む。node tools/page.mjs <出力.html> [--dev]
//   そのまま：出力の隣に game.js と data/*.bin を置き、頁はそれらを並列に読む（名前の後ろの ?v= は中身の印。変わった物だけ読み直される）
//   --dev  ：検査と撮影のための一枚。プログラムは頁の中、データは build/ と assets/ から読む
import fs from 'fs';import path from 'path';import zlib from 'zlib';import{createHash}from'crypto';const R=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'),out=path.resolve(process.argv[2]),dev=process.argv.includes('--dev'),O=path.dirname(out);
const JS="'use strict';\n"+['gl','glsl','world','silk','princess','rig','cam','birds','water','light','garden','snd','play','magic','main'].map(n=>`${R}/game/${n}.js`).filter(f=>fs.existsSync(f)).map(f=>fs.readFileSync(f,'utf8').replace(/^'use strict';\s*$/m,'')).join('\n');
const html=fs.readFileSync(`${R}/game/index.html`,'utf8'),DATA=[['world','world.bin'],['vine','vine.bin'],['princess','princess.bin']],src={};fs.mkdirSync(O,{recursive:true});
if(dev){for(const[n,f]of DATA)src[n]=[fs.existsSync(`${R}/build/${f}`)?`/build/${f}`:`/assets/${f}`,fs.statSync(`${R}/assets/${f}`).size];fs.writeFileSync(out,html.replace('<!--PRE-->','').replace('<!--JS-->',()=>`<script>window.SRC=${JSON.stringify(src)};\n${JS}</script>`));}
else{const mark=b=>createHash('sha256').update(b).digest('hex').slice(0,10);fs.mkdirSync(`${O}/data`,{recursive:true});let pre='',sum=0;
  for(const[n,f]of DATA){let b=fs.readFileSync(`${R}/assets/${f}`);if(n==='princess')b=zlib.deflateSync(b,{level:9});fs.writeFileSync(`${O}/data/${f}`,b);src[n]=[`data/${f}?v=${mark(b)}`,b.length];sum+=b.length;pre+=`<link rel="preload" as="fetch" crossorigin href="${src[n][0]}">`;}
  fs.writeFileSync(`${O}/game.js`,JS);sum+=JS.length;fs.writeFileSync(out,html.replace('<!--PRE-->',()=>pre).replace('<!--JS-->',()=>`<script>window.SRC=${JSON.stringify(src)}</script>\n<script src="game.js?v=${mark(JS)}"></script>`));console.log(path.relative(R,O)+'/',((sum+fs.statSync(out).size)/1e6).toFixed(2)+' MB（',DATA.map(([n])=>n+' '+(src[n][1]/1e6).toFixed(2)).join('、'),'）');}
