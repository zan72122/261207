// 梱包：gsp を gzip → base64 で一枚の HTML に埋める。 node tools/pack.mjs 場面.gsp 出力.html
import fs from 'fs';import path from 'path';import zlib from 'zlib';
const root=path.join(path.dirname(new URL(import.meta.url).pathname),'..');const [scene,out]=process.argv.slice(2);const rd=f=>fs.readFileSync(path.join(root,'viewer',f),'utf8');
const raw=fs.readFileSync(scene),gz=zlib.gzipSync(raw,{level:9}),b=gz.toString('base64');const CH=4*1024*1024;let d='';for(let i=0;i<b.length;i+=CH)d+=`<script type="text/plain" class="gsd">${b.slice(i,i+CH)}</script>\n`;
// データを先に置き、最後に本体を走らせる
let h=rd('index.html').replace('<!--DATA-->','');const gs=rd('gs.js'),app=rd('app.js');for(const s of[gs,app])if(s.includes('</script'))throw new Error('</script を含む');
h=h.replace('<script>/*GS*/</script>',()=>d+`<script>${gs}</script>`).replace('/*APP*/',()=>app);fs.writeFileSync(out,h);
console.log(`${path.basename(out)}  素 ${(raw.length/1e6).toFixed(1)} MB → gzip ${(gz.length/1e6).toFixed(1)} MB → HTML ${(Buffer.byteLength(h)/1e6).toFixed(1)} MB`);
