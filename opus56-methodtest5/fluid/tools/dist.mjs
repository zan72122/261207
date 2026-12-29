// 束ねる： node tools/dist.mjs <場面フォルダ> <水Aフォルダ> <出力 dist> [水Bフォルダ]
import fs from 'fs';import path from 'path';const [,,sc,wa,out,wb]=process.argv;const root=path.dirname(path.dirname(new URL(import.meta.url).pathname));const rd=f=>fs.readFileSync(path.join(root,f),'utf8');
fs.mkdirSync(out+'/data',{recursive:true});for(const f of fs.readdirSync(out+'/data'))fs.unlinkSync(out+'/data/'+f);
const CH=3e6;const files={};const wr=(n,b)=>{let k=0;for(let o=0;o<b.length;o+=CH,k++)fs.writeFileSync(`${out}/data/${n}${k}.js`,`__D["${n}${k}"]="${b.subarray(o,o+CH).toString('base64')}"`);files[n]=k};
wr('scene',fs.readFileSync(sc+'/scene.bin'));const wj=JSON.parse(fs.readFileSync(wa+'/frames.json','utf8'));wr('water',Buffer.concat([...wj.frames.map((f,i)=>fs.readFileSync(`${wa}/w${String(i).padStart(3,'0')}.bin`)),fs.readFileSync(wa+'/drops.bin'),fs.readFileSync(wa+'/mist.bin')]));
const wjb=wb&&fs.existsSync(wb+'/frames.json')?JSON.parse(fs.readFileSync(wb+'/frames.json','utf8')):undefined;if(wjb){wjb.drops=0;wr('waterb',Buffer.concat(wjb.frames.map((f,i)=>fs.readFileSync(`${wb}/w${String(i).padStart(3,'0')}.bin`))))}
const ex=f=>fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):undefined;const man={files,scene:JSON.parse(fs.readFileSync(sc+'/scene.json','utf8')),water:wj,waterb:wjb,...(ex(root+'/web/manifest_extra.json')||{})};
if(fs.existsSync(wa+'/parts.bin')){const pj=ex(wa+'/parts.json');fs.writeFileSync(`${out}/data/parts.js`,`__D["parts"]=${JSON.stringify({...pj,b:fs.readFileSync(wa+'/parts.bin').toString('base64')})}`)}
fs.writeFileSync(out+'/data/manifest.js',`__D["manifest"]=${JSON.stringify(man)}`);
let h=rd('web/index.src.html');const put=(k,s)=>{h=h.replace(`/*${k}*/`,()=>s.replace(/<\/script/g,'<\\/script'))};put('DECODER',rd('third_party/meshoptimizer/meshopt_decoder.js'));put('SHADERS',rd('web/shaders.js'));put('MAIN',rd('web/main.js'));put('APP',rd('web/app.js'));fs.writeFileSync(out+'/index.html',h);
let t=0;const w=d=>fs.readdirSync(d,{withFileTypes:true}).forEach(e=>e.isDirectory()?w(d+'/'+e.name):t+=fs.statSync(d+'/'+e.name).size);w(out);console.log('dist',(t/1048576).toFixed(1)+'MB',JSON.stringify(files));
