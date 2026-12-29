const T={f4:Float32Array,i1:Int8Array,u1:Uint8Array,i2:Int16Array,u2:Uint16Array,u4:Uint32Array};
export function unpack(ab){const d=new DataView(ab),n=d.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,8,n))),o={meta:h.meta};for(const k in h.a){const[t,dim,,off,len]=h.a[k];o[k]=new T[t](ab,8+n+off,len/T[t].BYTES_PER_ELEMENT);o[k].dim=dim}return o}
export const LOADERS={};
export async function asset(name){// file:// でも動くよう、同梱データは script から base64 で渡す。開発時は fetch
  if(globalThis.__DATA&&__DATA[name]){const s=__DATA[name];if(typeof s!=='string')return s;const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);__DATA[name]=0;return u.buffer}
  return(await fetch('data/'+name)).arrayBuffer()}
