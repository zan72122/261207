const T={f4:Float32Array,i1:Int8Array,u1:Uint8Array,i2:Int16Array,u2:Uint16Array,u4:Uint32Array};
export function unpack(ab){const d=new DataView(ab),n=d.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,8,n))),o={meta:h.meta};for(const k in h.a){const[t,dim,,off,len]=h.a[k];o[k]=new T[t](ab,8+n+off,len/T[t].BYTES_PER_ELEMENT);o[k].dim=dim}return o}
export{asset}from'./load.js';
