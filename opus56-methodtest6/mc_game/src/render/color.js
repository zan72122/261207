import * as THREE from 'three';
// 色は全部 OKLCH で決める
export function okl(L,C,H){const h=H*Math.PI/180,a=C*Math.cos(h),b=C*Math.sin(h);
  const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
  return[Math.max(0,4.0767416621*l-3.3077115913*m+.2309699292*s),Math.max(0,-1.2684380046*l+2.6097574011*m-.3413193965*s),Math.max(0,-.0041960863*l-.7034186147*m+1.707614701*s)]}
export const V3=a=>new THREE.Vector3(...a);
export const sc=(a,k)=>a.map(v=>v*k);
export const mixA=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export const css=(L,C,H)=>`oklch(${L} ${C} ${H})`;
