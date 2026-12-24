// 区画の自己点検: node tools/zone.mjs <区画名> → 圧縮後バイト数の見積り（共有APIの名前は2文字換算）
import fs from 'fs';import {minify} from 'terser';import path from 'path';import {fileURLToPath} from 'url';
const S=path.join(path.dirname(fileURLToPath(import.meta.url)),'../src'),z=process.argv[2];
const api=new Set();for(const f of fs.readdirSync(S).filter(f=>/^\d.*js$/.test(f)))for(const m of fs.readFileSync(path.join(S,f),'utf8').matchAll(/(?:^|[;,]|const |let )\s*([A-Za-z_]\w*)\s*=/gm))if(m[1].length>2)api.add(m[1]);
let {code}=await minify(fs.readFileSync(`${S}/zones/${z}/zone.js`,'utf8'),{module:true,ecma:2022,compress:{passes:4,unsafe:true,unsafe_arrows:true,booleans_as_integers:true,unused:false},mangle:{toplevel:true}});
code=code.replace(/\b[A-Za-z_]\w{2,}\b/g,(w,i)=>api.has(w)&&code[i-1]!='.'&&code[i-1]!="'"?'zz':w);console.log(z,Buffer.byteLength(code),'bytes (目安)');
