// WASM の群れを包む薄い層。画面のある所でも Node でも同じ物を使う
export const P={W_SEP:0,W_ALI:1,W_COH:2,W_EXTRA:3,V0:4,R_SEP:5,ROOST_R:6,W_ROOST:7,W_VERT:8,NOISE:9,FOCX:10,FOCY:11,FOCZ:12,CALL:13,CX:14,CY:15,CZ:16,CTOP:17,FALX:18,FALY:19,FALZ:20,FAL_ON:21,WINDX:22,WINDZ:23,GROUND:24,W_FLIGHT:25,WAVE:26,W_AIR:27,AIR_L:28,CORE:29,SHEET:30};
export const DEFAULTS={W_SEP:.9,W_ALI:.35,W_COH:1.6,W_EXTRA:1,V0:9.6,R_SEP:3.3,ROOST_R:16,W_ROOST:.40,W_VERT:.9,NOISE:.16,FOCX:0,FOCY:24,FOCZ:-30,CALL:0,CX:0,CY:1.6,CZ:0,CTOP:20,FALX:0,FALY:-99,FALZ:0,FAL_ON:0,WINDX:0,WINDZ:0,GROUND:5,W_FLIGHT:1,WAVE:1,W_AIR:.45,AIR_L:50,CORE:.55,SHEET:13};
export const STRIDE=16,DT=1/60;
export class Flock{
  constructor(inst){const e=this.e=inst.exports;this.mem=e.memory;const F=(p,n)=>new Float32Array(this.mem.buffer,p,n);this.max=e.max_n();this.params=F(e.ptr_params(),64);this.obs=F(e.ptr_obs(),96);this.h=F(e.ptr_h(),65536);this.out=[0,1,2,3].map(l=>F(e.ptr_out(l),this.max*STRIDE));this.shd=[0,1,2,3].map(l=>F(e.ptr_shd(l),this.max*STRIDE));this.st=F(e.ptr_stats(),8);this.x=F(e.ptr_px(),this.max);this.y=F(e.ptr_py(),this.max);this.z=F(e.ptr_pz(),this.max);this.al=F(e.ptr_alarm(),this.max);this.vx=F(e.ptr_vx(),this.max);this.vy=F(e.ptr_vy(),this.max);this.vz=F(e.ptr_vz(),this.max);this.set(DEFAULTS);this.t=0}
  set(o){for(const k in o)this.params[P[k]]=o[k]}
  get(k){return this.params[P[k]]}
  obstacles(l){l.forEach((o,i)=>this.obs.set(o,i*6));this.e.set_nobs(l.length)}
  heights(x0,z0,st,fn){for(let j=0;j<256;j++)for(let i=0;i<256;i++)this.h[j*256+i]=fn(x0+i*st,z0+j*st);this.e.set_h(x0,z0,st)}
  reset(n,seed=7){this.e.reset(n,seed);this.t=0}
  resize(n){this.e.resize(n)}
  get n(){return this.e.count()}
  step(){this.e.step(DT);this.t+=DT}
  stats(){this.e.stats();const s=this.st;return{polar:s[0],localAlign:s[1],nnd:s[2],tooClose:s[3],spread:s[4],groups:s[5],biggest:s[6]}}
}
export async function load(bytes){const{instance}=await WebAssembly.instantiate(bytes,{});return new Flock(instance)}
