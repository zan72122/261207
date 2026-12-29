// all colours are authored in OKLCH (L 0..1, C, H deg) and converted to linear sRGB
export function oklch(L,C,H){const h=H*Math.PI/180,a=C*Math.cos(h),b=C*Math.sin(h);const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(v=>Math.max(v,0));}
import pal from '../palette.json';
export const PAL=pal;
export const col=(n,k=1)=>{const p=pal[n];if(!p)throw new Error('palette '+n);return oklch(...p).map(v=>v*k);};
export const v3=(n,k=1)=>'vec3('+col(n,k).map(v=>v.toFixed(5)).join(',')+')';
