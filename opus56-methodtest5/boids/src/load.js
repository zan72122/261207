// 資産の受け取り：.gz は届いた量で進み具合を出し、ブラウザの伸長器（無い時は fflate）で開く
import{gunzipSync}from'fflate';let cb=()=>{};export const setLoader=f=>cb=f;
const NAME={'flock.wasm':'群れの計算','bird.bin':'ムクドリ','land.bin':'丘と谷','mill.bin':'風車','plants.bin':'草と花','princess.bin':'姫','perch.bin':'指の一羽','ground.webp':'野の色','fields.webp':'畑の筋','clouds.webp':'夕方の雲'};
let man=null,got=0;
export async function asset(name){man=man||fetch('data/manifest.json').then(r=>r.ok?r.json():{}).catch(()=>({}));const m=(await man),e=m[name];const r=await fetch('data/'+(e?e.f:name));if(!r.ok)throw Error(name+' '+r.status);const tot=e?Object.values(m).reduce((s,x)=>s+x.z,0):0;
  if(!e||!r.body)return r.arrayBuffer();const rd=r.body.getReader(),parts=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;got+=value.length;cb(Math.min(1,got/tot),NAME[name])}
  const b=new Blob(parts);if(!e.f.endsWith('.gz'))return b.arrayBuffer();if(typeof DecompressionStream!=='undefined')return new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();return gunzipSync(new Uint8Array(await b.arrayBuffer())).buffer}
