// 乱数・数学の小物。生成器とゲーム本体で共有する
export function rng(seed){ let a=(seed*2654435761)>>>0||1; const f=()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296; };
  f.r=(lo,hi)=>lo+(hi-lo)*f(); f.i=(n)=>Math.floor(f()*n); f.p=(arr)=>arr[Math.floor(f()*arr.length)]; f.b=(p)=>f()<p; return f; }
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const mix=(a,b,t)=>a+(b-a)*t;
export const ss=(a,b,x)=>{ const t=clamp((x-a)/(b-a)); return t*t*(3-2*t); };
export const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export const TAU=Math.PI*2;
export const angDiff=(a,b)=>{ let d=(b-a)%TAU; if(d>Math.PI)d-=TAU; if(d<-Math.PI)d+=TAU; return d; };
function h2(x,y){ let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0; n=Math.imul(n^n>>>13,1274126177); return ((n^n>>>16)>>>0)/4294967296; }
export function vnoise(x,y){ const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10);
  return mix(mix(h2(xi,yi),h2(xi+1,yi),u),mix(h2(xi,yi+1),h2(xi+1,yi+1),u),v); }
// 折れ線までの距離。戻り {d, t(始点からの道のり), x, z}
export function polyDist(p,x,z){ let b=1e9,bt=0,bx=0,bz=0,acc=0; for(let i=0;i+3<p.length;i+=2){ const ax=p[i],az=p[i+1],dx=p[i+2]-ax,dz=p[i+3]-az,L=Math.hypot(dx,dz); const t=clamp(((x-ax)*dx+(z-az)*dz)/(L*L||1)); const qx=ax+dx*t,qz=az+dz*t,d=Math.hypot(x-qx,z-qz); if(d<b){b=d;bt=acc+t*L;bx=qx;bz=qz;} acc+=L; } return {d:b,t:bt,x:bx,z:bz,L:acc}; }
export function polyAt(p,s){ for(let i=0;i+3<p.length;i+=2){ const dx=p[i+2]-p[i],dz=p[i+3]-p[i+1],L=Math.hypot(dx,dz); if(s<=L||i+5>=p.length){ const t=clamp(s/L); return {x:p[i]+dx*t,z:p[i+1]+dz*t,dx:dx/L,dz:dz/L}; } s-=L; } }
export const polyLen=(p)=>{ let a=0; for(let i=0;i+3<p.length;i+=2)a+=Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1]); return a; };
export function smoothPoly(p,k=6){ const n=p.length/2,o=[]; const g=(i,c)=>p[clamp(i,0,n-1)*2+c]; for(let i=0;i<n-1;i++)for(let j=0;j<k;j++){ const t=j/k,t2=t*t,t3=t2*t; for(let c=0;c<2;c++){ const a=g(i-1,c),b=g(i,c),d=g(i+1,c),e=g(i+2,c); o.push(.5*(2*b+(d-a)*t+(2*a-5*b+4*d-e)*t2+(3*b-a-3*d+e)*t3)); } } o.push(p[n*2-2],p[n*2-1]); return o; }
// 有向矩形（中心x,z 回転r 幅w 奥行d）の交差判定
export function obbHit(a,b,m=0){ const ax=[Math.cos(a.r),-Math.sin(a.r)],az=[Math.sin(a.r),Math.cos(a.r)],bx=[Math.cos(b.r),-Math.sin(b.r)],bz=[Math.sin(b.r),Math.cos(b.r)],dx=b.x-a.x,dz=b.z-a.z;
  for(const n of[ax,az,bx,bz]){ const pr=(ux,uz,h)=>Math.abs(ux*n[0]+uz*n[1])*h; const s=pr(ax[0],ax[1],a.w/2)+pr(az[0],az[1],a.d/2)+pr(bx[0],bx[1],b.w/2)+pr(bz[0],bz[1],b.d/2); if(Math.abs(dx*n[0]+dz*n[1])>s+m)return false; } return true; }
export function toLocal(o,x,z){ const c=Math.cos(o.r),s=Math.sin(o.r),dx=x-o.x,dz=z-o.z; return [dx*c-dz*s,dx*s+dz*c]; }
export function toWorld(o,lx,lz){ const c=Math.cos(o.r),s=Math.sin(o.r); return [o.x+lx*c+lz*s,o.z-lx*s+lz*c]; }
export const inObb=(o,x,z,m=0)=>{ const [a,b]=toLocal(o,x,z); return Math.abs(a)<=o.w/2+m&&Math.abs(b)<=o.d/2+m; };
// OKLCH -> 線形sRGB（色はすべてこれで決める）
export function lch(L,C,H){ const h=H*Math.PI/180,a=C*Math.cos(h),b=C*Math.sin(h),l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
  return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(v=>clamp(v)); }
