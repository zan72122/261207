// 丘の設計図。場所・形・置き場はここだけに書く（意味マップの件数もここから数える）。
import {vnoise,fbm,rng} from '../core/noise.js';
export const SIZE=22.4, OX=-11.2, OY=-12.4, OZ=-11.2, NGRID=64;
const sm=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
export const smooth=sm;
// 野原と丘の高さ。箱の外の野原（動かない網）も同じ式を使うので、境目がそろう
export function ground(x,z){
  const r=Math.hypot(x,z);
  let g=.35*vnoise(x*.09+3,0,z*.09)+.12*vnoise(x*.31,2,z*.31);
  g+=sm(24,75,r)*(3.2+4.5*vnoise(x*.022+7,1,z*.022+2)); // 遠くはゆるい起伏
  const a=Math.atan2(z,x),R=10.1+.5*Math.sin(a*3+1)+.35*Math.sin(a*5+2.2);
  const u=Math.min(1,r/R);
  let dome=Math.pow(Math.max(0,1-u*u),1.25)*8.3;
  dome*=1+.10*vnoise(x*.33+9,4,z*.33);
  dome+=sm(1,.55,u)*.28*vnoise(x*.8,6,z*.8);
  return g+dome}
// たまご石：中心・外側の半径・殻の厚み
export const EGGS=[
  {id:'kinoko',c:[4.7,.7,1.3],r:[4.1,3.1,3.9],t:.62,need:3},
  {id:'mizuumi',c:[-4.7,-3.7,2.7],r:[4.5,3.15,4.5],t:.62,need:7},
  {id:'suisho',c:[3.7,-7.3,-3.3],r:[4.9,3.8,4.9],t:.66,need:11},
  {id:'kokoro',c:[-5.3,-8.6,-5.2],r:[3.7,3.0,3.5],t:.7,need:16},
];
export function eggD(e,x,y,z){ // 楕円体までのおよその距離（外が正）
  const[a,b,c]=e.r,dx=x-e.c[0],dy=y-e.c[1],dz=z-e.c[2];
  const k0=Math.hypot(dx/a,dy/b,dz/c),k1=Math.hypot(dx/(a*a),dy/(b*b),dz/(c*c));return k1>1e-6?k0*(k0-1)/k1:-Math.min(a,b,c)}
export const WATER_Y=-5.05;
// たまご石の中の空洞（正が空気）
function hollow(e,i,x,y,z){
  let a=-(eggD(e,x,y,z)+e.t+.06*vnoise(x*1.3,y*1.3,z*1.3));
  const fl=e.c[1]-e.r[1]; // 床を平らにする
  let floor;
  if(i===0){floor=fl+1.45+.25*vnoise(x*.7,9,z*.7)+.5*sm(1.6,3.1,Math.hypot(x-e.c[0],z-e.c[2]))}
  else if(i===1){const r=Math.hypot(x-e.c[0]-.3,z-e.c[2]-.2);floor=fl+1.0+1.35*sm(1.7,3.0,r)+.12*vnoise(x*.9,9,z*.9)}
  else if(i===2){floor=fl+1.5+.3*vnoise(x*.6,9,z*.6)+.7*sm(2.0,3.9,Math.hypot(x-e.c[0],z-e.c[2]))}
  else{floor=fl+1.15+.75*sm(1.0,2.6,Math.hypot(x-e.c[0],z-e.c[2]))+.08*vnoise(x,9,z)}
  return Math.min(a,y-floor)}
export const ROOT={c:[-.3,5.35,-.2],r:[2.7,1.55,2.6]};
// 丘の中の小さな空洞。うさぎの寝床や、巻貝の石のまわり
export const POCKETS=[
  {c:[-5.6,1.9,4.2],r:1.15},{c:[2.2,3.7,-5.3],r:1.15},
  {c:[-6.8,.4,-3.0],r:1.0},{c:[7.6,-4.6,4.4],r:1.1},{c:[-.2,-1.2,-6.8],r:1.1},{c:[-.4,-9.9,2.8],r:1.15},
];
const smax=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.max(a,b)+h*h*k*.25};
export const TREE=[0,0];
export function solid(x,y,z,G=ground(x,z)){
  let slope=.78;let f=(G-y)*slope; // 斜面では縦の差が距離より大きくなる
  let air=-9;
  {const e=ROOT,a=-eggD(e,x,y,z)+.16*vnoise(x*1.4,y*1.4,z*1.4);air=smax(air,Math.min(a,y-4.35-.12*vnoise(x,3,z)),.3)}
  for(const p of POCKETS){const a=p.r-Math.hypot(x-p.c[0],(y-p.c[1])*1.25,z-p.c[2])+.1*vnoise(x*1.8,y*1.8,z*1.8);air=smax(air,a,.3)}
  EGGS.forEach((e,i)=>{air=Math.max(air,hollow(e,i,x,y,z))});
  return Math.min(f,-air)}
// 掘れない所：未開封のたまご石の殻、箱のふち、木の根もと
export function hardAt(x,y,z,opened,G=ground(x,z)){
  let v=-9;
  EGGS.forEach((e,i)=>{if(opened>i)return;const d=eggD(e,x,y,z);v=Math.max(v,Math.min(-d,d+e.t))});
  const b=Math.max(Math.abs(x)-10.35,Math.abs(z)-10.35,-11.55-y);
  v=Math.max(v,Math.min(b,(G-y)*.78));
  const t=Math.min(1.15-Math.hypot(x-TREE[0],z-TREE[1])+.15*vnoise(x*2,y,z*2),y-6.85+.2*vnoise(x*2,3,z*2),(G-y)*.78);
  return Math.max(v,t)}
export function buildField(F,opened=0){
  const{s,h,ox,oy,oz,d,hard}=F;const col=new Float32Array(s*s);
  for(let z=0;z<s;z++)for(let x=0;x<s;x++)col[x+s*z]=ground(ox+x*h,oz+z*h);
  let i=0;for(let z=0;z<s;z++)for(let y=0;y<s;y++)for(let x=0;x<s;x++,i++){
    const X=ox+x*h,Y=oy+y*h,Z=oz+z*h,G=col[x+s*z];let v=solid(X,Y,Z,G);d[i]=v>1.4?1.4:v<-1.4?-1.4:v;hard[i]=hardAt(X,Y,Z,opened,G)}
  F.col=col}
export function refreshHard(F,opened){const{s,h,ox,oy,oz,hard,col}=F;let i=0;for(let z=0;z<s;z++)for(let y=0;y<s;y++)for(let x=0;x<s;x++,i++)hard[i]=hardAt(ox+x*h,oy+y*h,oz+z*h,opened,col[x+s*z])}
