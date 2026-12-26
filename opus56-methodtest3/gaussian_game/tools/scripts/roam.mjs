// 目線と姫の通り抜け検査：でたらめに操作しながら多数の時刻で調べる
export default async({ev})=>{console.log(await ev(()=>{G.size();const g=G,C=g.cam,R=g.rig;let s=7;const rn=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};const bad={floor:0,glass:0,wall:0,bed:0,post:0,nan:0,inPr:0,prBed:0,prPost:0,prGoal:0},N=60000;let n=0,mn=9,mx=0,hem=0;const spec=(x,y,z)=>{const ax=Math.abs(x);const b={};if(y<.05)b.floor=1;if(ax>3.62||y>ROOF(x)-.06)b.glass=1;if(z>6.55||z<-8.95)b.wall=1;if(ax>1.52&&y<.36)b.bed=1;for(const pz of[-.62,-.18])if(y<2&&Math.hypot(ax-1.36,z-pz)<.07)b.post=1;return b;};
 let act=0,k=0;for(let i=0;i<N;i++){if(--k<0){act=rn()*6|0;k=5+rn()*50|0;if(rn()<.25)R.go((rn()*2-1)*1.4,rn()*12.5-8);if(rn()<.03)C.guide({yaw:rn()*6,pitch:rn()*.5-.2,dist:1+rn()*5,dur:3});}
  const h=act<5;if(act<2)C.orbit((rn()-.5)*90*(act+1),(rn()-.5)*70);else if(act===2)C.zoom(.86+rn()*.1);else if(act===3)C.zoom(1.04+rn()*.1);else if(act===4)C.pan((rn()-.5)*120,(rn()-.5)*120,900);
  R.walk(1/30);R.bx=R.x;R.bz=R.z;C.update(1/30,[R.x,0,R.z],!!R.goal,h);n++;const e=C.e;if(!e.every(Number.isFinite))bad.nan++;const b=spec(...e);for(const q in b)bad[q]++;const d=Math.hypot(e[0]-C.t[0],e[1]-C.t[1],e[2]-C.t[2]);mn=Math.min(mn,d);mx=Math.max(mx,d);
  const rd=Math.hypot(e[0]-R.x,e[2]-R.z);if(rd<(e[1]>1.05?.24:.30)&&e[1]<1.62)bad.inPr++;
  if(Math.abs(R.x)>1.03)bad.prBed++;for(const pz of[-.62,-.18])if(Math.hypot(Math.abs(R.x)-1.36,R.z-pz)<.45)bad.prPost++;}
 return JSON.stringify({n,bad,mn:+mn.toFixed(2),mx:+mx.toFixed(2)});}));}
