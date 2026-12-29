// 色はすべて OKLCH で宣言し、線形 sRGB に直して使う
export function lch(L,C,h){h*=Math.PI/180;const a=C*Math.cos(h),b=C*Math.sin(h),l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return[Math.max(0,4.0767416621*l-3.3077115913*m+.2309699292*s),Math.max(0,-1.2684380046*l+2.6097574011*m-.3413193965*s),Math.max(0,-.0041960863*l-.7034186147*m+1.707614701*s)]}
export const V=(L,C,h,k=1)=>`vec3(${lch(L,C,h).map(x=>(x*k).toFixed(5)).join(',')})`; // シェーダーへ定数として埋める
export const mul=(c,k)=>c.map(x=>x*k);
