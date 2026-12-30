import {MeshoptDecoder as D} from 'meshoptimizer/decoder';
export async function inflate(buf){return new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());}
export const ready=D.ready;
export function vtx(n,size,src){const o=new Uint8Array(n*size);D.decodeVertexBuffer(o,n,size,src);return o;}
export function idx(n,src){const o=new Uint8Array(n*4);D.decodeIndexBuffer(o,n,4,src);return new Uint32Array(o.buffer);}
export async function fetchBin(url,onp){const r=await fetch(url);if(!r.ok)throw new Error(url+' '+r.status);const tot=+r.headers.get('content-length')||0;if(!r.body||!onp)return new Uint8Array(await r.arrayBuffer());const rd=r.body.getReader(),ch=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;onp(n,tot);}const o=new Uint8Array(n);let k=0;for(const c of ch){o.set(c,k);k+=c.length;}return o;}
