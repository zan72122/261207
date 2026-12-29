// capacity.mjs — 容量の実測: 原版と After の生バイト数・gzip・内訳
import fs from 'fs';import zlib from 'zlib';import {fileURLToPath} from 'url';import path from 'path';
const H=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),B=fs.readFileSync(H+'/cache/w2_demoscene_clocktower/dist/index.html'),A=fs.readFileSync(H+'/dist/index.html');
const gz=b=>zlib.gzipSync(b,{level:9}).length,df=b=>zlib.deflateRawSync(b,{level:9}).length,p=(n,b,a)=>console.log(n.padEnd(34),String(b).padStart(9),String(a).padStart(9),((a-b>=0?'+':'')+(a-b)).padStart(8),`(${((a/b-1)*100).toFixed(1)}%)`);
console.log('（実測、単位バイト）'.padEnd(28),'Before'.padStart(9),'After'.padStart(9),'差'.padStart(6));
p('dist/index.html 生',B.length,A.length);p('gzip -9',gz(B),gz(A));
const L=65536;console.log(`上限 ${L} に対して: Before 残り ${L-B.length} ／ After ${A.length>L?'超過 '+(A.length-L):'残り '+(L-A.length)}`);
console.log(`参考: 自己展開（deflate を base64 で包む）にした場合の下限 Before ${Math.ceil(df(B)/3)*4} ／ After ${Math.ceil(df(A)/3)*4}（展開部を除く。原版の決まりで禁じている方式なので配布物には使わない）`);
