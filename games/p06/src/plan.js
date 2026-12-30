// 町の骨格。地形の高さ・塔の階段・施設の定義。生成器(tools)・検査・ゲーム本体が同じものを使う
import {ss,clamp,mix,vnoise,polyDist,smoothPoly,TAU} from './util.js';
export const TOWN_R=68, TOP_Y=3.5, TERRACE_Y=10, TERRACE_R=10.6, STAIR_R=13.4;
export const PLAZA={x:0,z:25,r:12.5};
export const CANAL_RAW=[-46,-47,-47.5,-38,-48,-24,-46,-8,-43,8,-35,25,-21,38,-3,42.2,16,40.5,31,33.5,41,38,50,49,60,60,72,70];
export const CANAL=smoothPoly(CANAL_RAW,5), CANAL_W=3.2, WATER_Y=.72;
// 必須施設の表。生成器はこれを必ず置き、検査器はこれと突き合わせる。w,d は敷地（建物本体は生成側で小さくとる）
export const FACILITIES={
  tower:{x:0,z:0,r:0,w:27,d:27,use:[0,14.6]}, plaza:{x:0,z:25,r:0,w:25,d:25,use:[4,30]}, fountain:{x:0,z:25,r:0,w:6.4,d:6.4,use:[2,29.4]},
  table:{x:-6.8,z:31.2,r:.55,w:6.4,d:3,use:[-5.4,33.2]}, timetree:{x:9.4,z:32.2,r:0,w:4.6,d:4.6,use:[6.3,31]},
  watergate:{x:-42.6,z:-45.6,r:.12,w:5,d:4.4,use:[-41.2,-41.4]}, mill:{x:-39.6,z:-5.5,r:1.62,w:8.4,d:7.4,use:[-34.2,-3.4]},
  bakery:{x:-20.6,z:17.6,r:1.2,w:9,d:7,use:[-14.8,19.4]}, garden:{x:33.4,z:12.4,r:-1.45,w:17,d:15,use:[24.4,11.6]},
  glassworks:{x:31,z:-22.5,r:-.95,w:10,d:9,use:[25.2,-18.2]}, home:{x:-16.2,z:31.8,r:2,w:5.6,d:5.2,use:[-11.4,29.4]}, gate:{x:0,z:67.5,r:Math.PI,w:12,d:5,use:[0,62.5]} };
export const MIN={house:60,bridge:3,lamp:12,tree:20,drift:10};
export const ROADS=[ // [幅, 点列]
  [5.4,[0,36,0,62.5]], [4.4,[-14,2,-27,1,-36,-1.5,-41,1.5,-50,2,-57,2]], [4.4,[-10,-10.5,-22,-22,-33,-33,-40.5,-40]], [4,[2,-14,5,-32,2,-54]], [4.6,[14,2,24,3,38,1,56,-2]],
  [4,[10.5,-10,20,-15,27,-17.5,40,-31,45,-34]], [3.8,[-11.5,20,-15,19.5,-25,10,-31,2]], [3.8,[12,22,19,19,24.5,11,25,3]], [3.4,[-11.5,25.4,-18.5,25.6,-29,16,-31,2]], [3.6,[10,33,20,33,27,26,33,24,40,25,52,20]] ];
function ringRoad(r,a0,a1){ const o=[]; const n=Math.ceil(Math.abs(a1-a0)*r/5); for(let i=0;i<=n;i++){ const a=a0+(a1-a0)*i/n, rr=r+1.6*Math.sin(a*3+1); o.push(+(Math.cos(a)*rr).toFixed(1),+(Math.sin(a)*rr).toFixed(1)); } return o; }
ROADS.push([4,ringRoad(56,0,TAU)]); ROADS.push([3.4,ringRoad(32,-Math.PI*.93,-.12)]);
export const inPlaza=(x,z)=>Math.hypot(x-PLAZA.x,z-PLAZA.z)<PLAZA.r;
// 塔の外階段: 南東から反時計まわりに登る。角度 a は atan2(z,x)
export const ST_A0=.95, ST_LEN=4.15; // rad
export function stairT(x,z){ let a=Math.atan2(z,x); let k=(ST_A0-a)%TAU; if(k<0)k+=TAU; return k/ST_LEN; } // 0..1 が階段
export function dune(x,z){ const r=Math.hypot(x,z), a=vnoise(x*.012+7,z*.017+3), b=vnoise(x*.03+z*.012,z*.034+9), ridge=1-Math.abs(vnoise(x*.009+z*.006+20,z*.011-x*.003+5)*2-1);
  return ss(74,150,r)*(ridge*ridge*15+a*6-3.5)+ss(70,100,r)*b*1.7*(1-.5*ss(150,300,r))+ss(260,520,r)*(ridge*16+4); }
const OASIS=[96,92];
export function ground(x,z){ // 自然地形（水路の溝を掘る前の岸の高さ）
  const r=Math.hypot(x,z); let h=mix(1.5,TOP_Y,1-ss(27,45,r)); h=mix(h,.55,ss(60,72,r))+dune(x,z);
  const o=Math.hypot(x-OASIS[0],z-OASIS[1]); h=mix(-1.7,h,ss(9,27,o)); return h; }
export const OASIS_C=OASIS;
export function canalAt(x,z){ return polyDist(CANAL,x,z); }
export function terrain(x,z){ let h=ground(x,z); const c=canalAt(x,z); if(c.d<CANAL_W*.5+.45){ h=mix(Math.min(h,-.55),h,ss(CANAL_W*.5+.1,CANAL_W*.5+.45,c.d)); } return h; }
// 塔まわりの歩ける高さ。階段とテラス
export function towerH(x,z){ const r=Math.hypot(x,z); if(r<TERRACE_R)return TERRACE_Y; if(r<STAIR_R){ const t=stairT(x,z); if(t<=1)return mix(TOP_Y,TERRACE_Y,clamp(t)); if(t<1+.42/ (ST_LEN))return TERRACE_Y; } return null; }
export function bridgeH(br,x,z){ // br {x,z,r,w(橋の長さ=道方向),d(幅)}
  const c=Math.cos(br.r),s=Math.sin(br.r),dx=x-br.x,dz=z-br.z,l=dx*c-dz*s,k=dx*s+dz*c; if(Math.abs(l)>br.w/2||Math.abs(k)>br.d/2)return null; const u=l/(br.w/2); return 1.42+.95*(1-u*u); }

// 花畑の花壇（garden の局所座標）。3本の弧。咲く順番は列に沿って隣へ
export const BEDS=(()=>{ const o=[]; [[2.7,7],[4.3,11],[5.9,15]].forEach(([r,n],k)=>{ for(let i=0;i<n;i++){ const a=Math.PI*(1.06+.88*i/(n-1)); if(Math.abs(Math.cos(a))*r<.95&&k<3)continue; o.push([Math.cos(a)*r,6.7+Math.sin(a)*r,k,i]); } }); return o; })();
