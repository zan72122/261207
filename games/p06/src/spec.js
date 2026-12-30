// 配置1件 → 家の寸法表。遠景も近景もこの同じ表から作るので、切り替わっても形と色が揃う
import {rng} from './util.js'; import {col} from './geo.js';
export const WALLS=[[.905,.035,85],[.855,.062,80],[.84,.055,42],[.865,.062,62],[.86,.032,135],[.87,.03,230]];
export const ROOFC=[[.63,.125,42],[.60,.062,195],[.68,.098,22],[.70,.088,66],[.53,.062,28]];
export const SHUT=[[.56,.07,195],[.54,.08,250],[.57,.075,150],[.53,.115,12],[.74,.11,80]];
export const WOOD=[.50,.055,52], WOODL=[.66,.065,62], STONE=[.83,.035,78], BRASS=[.80,.115,82], IRON=[.36,.02,270];
export const c3=(a,dl=0)=>col(a[0]+dl,a[1],a[2]);
export const GF=2.9, UF=2.55;
export function spec(h){ if(h._sp)return h._sp; const R=rng(h.s+17),w=h.w,d=h.d,s={w,d,fl:h.fl,type:h.roof,R0:h.s}; const top=GF+(h.fl-1)*UF; s.top=top; s.st=R.i(4); if(h.roof===2||h.roof===3)s.st=R.p([0,2]); s.jet=s.st===1&&h.fl>1&&(h.roof===0||h.roof===4)?.32:0;
  s.wall=WALLS[h.wc]; s.roof=ROOFC[h.rc]; s.shut=SHUT[R.i(5)]; s.sc=h.rc===1||h.rc===4&&R.b(.5); // scallop 屋根
  const D=d+s.jet*2; s.D=D; s.axis=h.roof===0||h.roof===4?(w>D*.92&&!R.b(.3)?0:1):(w>=D?0:1); const span=s.axis?w:D,len=s.axis?D:w; s.span=span;s.len=len; s.ov=.42; s.pitch=h.roof===1?R.r(.62,.8):R.r(.85,1.12); s.rh=h.roof<2||h.roof===4?span/2*s.pitch:0; s.hip=h.roof===1?Math.max(.0,1-(span*.92)/len):1;
  // 窓と扉
  const win=[]; const arch=R.b(.3); s.arch=arch; const faces=[[w,0],[d,1],[w,2],[d,3]]; const dn=Math.max(1,Math.floor((w-.7)/1.72)); s.doorX=(R.i(dn)-(dn-1)/2)*((w-.7)/dn); s.doorA=R.b(.5); if(h.roof===4)s.doorX=Math.min(s.doorX,w/2-3.02); // 小塔の丸い壁から離す
 
  for(let f=0;f<h.fl;f++)for(const[W,k]of faces){ const n=Math.max(1,Math.floor((W-.7)/1.72)),st=(W-.7)/n; for(let i=0;i<n;i++){ const x=(i-(n-1)/2)*st; if(k===0&&f===0&&Math.abs(x-s.doorX)<(h.roof===4?1.5:.9))continue; if(k!==0&&R.b(k===2?.35:.42))continue; if(h.roof===4&&k===0&&x>w/2-2.95)continue; if(h.roof===4&&k===1&&x<-d/2+2.95)continue; const big=f===0&&k===0&&n>=3&&R.b(.4); win.push({k,f,x,y:(f?GF+(f-1)*UF:0)+(f?.78:1.0),w:big?1.25:.88,h:f?1.22:1.18,shut:!big&&R.b(.8),box:(k===0||k===2||R.b(.5))&&R.b(k===0?.8:.35)&&!(f===0&&big),id:1+R.i(250)}); } }
  s.win=win; s.shop=h.fl>0&&!h.far&&R.b(.34)&&h.roof!==4; s.awn=s.shop?[s.doorX,Math.min(w-.8,3.2)]:null; s.balc=h.fl>1&&R.b(.3)&&h.roof!==4?{f:1,w:Math.min(w-1.2,2.6)}:null;
  const cs=R.b(.5)?1:-1; s.chim=h.roof<2||h.roof===4?{x:s.axis?cs*w*.24:cs*w*.3,z:s.axis?-D*.22:-D*.16,h:0,w:.62}:h.roof===3?{x:cs*w*.34,z:-d*.32,h:0,w:.55}:null; if(s.chim){ const off=s.axis?Math.abs(s.chim.x):Math.abs(s.chim.z); s.chim.y0=top+(s.rh?s.rh*(1-off/(span/2))-.6:0); s.chim.y1=s.rh?top+s.rh+R.r(.35,.7):top+1.9; }
  s.dorm=(h.roof===0)&&s.axis===0&&s.rh>2.0&&w>5.6&&R.b(.6)?(w>7&&R.b(.5)?[-w*.22,w*.22]:[0]):[]; s.vine=R.b(.36); s.quoin=s.st!==1; s.id=R(); s.lampSide=R.b(.5)?1:-1; h._sp=s; return s; }
