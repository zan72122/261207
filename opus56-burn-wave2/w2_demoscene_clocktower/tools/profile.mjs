// 起動時間の内訳（描画なし）: node tools/profile.mjs
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const S=path.join(path.dirname(fileURLToPath(import.meta.url)),'../src'),rd=f=>fs.readFileSync(path.join(S,f),'utf8');
let src=['00_core','05_parts','10_land','20_house','25_props','30_plaza','35_tower'].map(f=>rd(f+'.js')).join('\n')+`
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{let l=hypot(...a)||1;return a.map(v=>v/l)},add=(a,b,s=1)=>a.map((v,i)=>v+b[i]*s),dyn=[];
const sunDir=t=>{let e=mix(62,12.5,t**.8)*PI/180,a=mix(238,199,t)*PI/180;return[cos(a)*cos(e),sin(e),-sin(a)*cos(e)]},tip=t=>{let d=sunDir(t),k=TWH/d[1];return[TWX-d[0]*k,TWZ-d[2]*k,atan2(-d[2],-d[0]),t]};
const _t=(n,f)=>{let a=performance.now();f();console.log(n,(performance.now()-a).toFixed(0),'ms')};
_t('HD+PF',()=>{});const t0=performance.now();\n`+rd('40_princess.js')+`\nconsole.log('princess top-level',(performance.now()-t0).toFixed(0));
{const m0=mk,b0=blob;}
_t('princess()',princess);_t('plaza',plaza);_t('fountain',fountain);_t('tower',tower);_t('land',land);const zones=[];\n`+fs.readdirSync(S+'/zones').filter(d=>fs.existsSync(`${S}/zones/${d}/zone.js`)).map(d=>`{${rd(`zones/${d}/zone.js`)}\n}`).join('\n')+`\nzones.map((f,i)=>{seed=SEED+i*7919;_t('zone '+i,f)});`;
new Function(src)();
