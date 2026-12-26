// dist/ を組み立てる：node tools/dist.mjs 生成物の置場 出力先
import fs from 'fs';import path from 'path';import zlib from 'zlib';import {execFileSync} from 'child_process';
const root=path.join(path.dirname(new URL(import.meta.url).pathname),'..');const [b,out=path.join(root,'dist')]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});const G=f=>path.join(root,'game',f),A=f=>path.join(root,'assets',f);
execFileSync('node',[path.join(root,'tools/pack.mjs'),path.join(out,'world.bin'),`tex=${b}/tex.bin`,`env=${b}/baked.bin.env`,`probe=${b}/baked.bin.probe`,`floorA=${A('floor_a.webp')}`,`floorN=${A('floor_n.webp')}`,`wasm=${b}/sort.wasm`],{stdio:'inherit'});
const gz=(i,o)=>{const st=fs.existsSync(o)&&fs.existsSync(i)&&fs.statSync(o).mtimeMs>fs.statSync(i).mtimeMs;if(st)return;fs.writeFileSync(o,zlib.gzipSync(fs.readFileSync(i),{level:9}));};
gz(path.join(b,'scene.bin'),path.join(out,'scene.bin'));gz(A('princess.bin'),path.join(out,'princess.bin'));fs.copyFileSync(G('worker.js'),path.join(out,'worker.js'));
const js=['actors.js','engine.js','princess.js','rig.js','life.js','cam.js','snd.js','play.js','main.js'].map(f=>`// ==== ${f} ====\n`+fs.readFileSync(G(f),'utf8').replace(/^'use strict';$/m,'')).join('\n');
const sz={};for(const k of['world','scene','princess'])sz[k]=fs.statSync(path.join(out,k+'.bin')).size;
fs.writeFileSync(path.join(out,'index.html'),fs.readFileSync(G('index.html'),'utf8').replace('<!--SCRIPTS-->',()=>`<script>\n'use strict';\nwindow.OPT={size:${JSON.stringify(sz)}};\n${js}\n</script>`));
let t=0;for(const f of fs.readdirSync(out)){const s=fs.statSync(path.join(out,f)).size;t+=s;console.log(f.padEnd(16),(s/1e6).toFixed(2)+' MB');}console.log('合計',(t/1e6).toFixed(2)+' MB');
