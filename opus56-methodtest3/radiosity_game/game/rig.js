// 姫の動き：骨の姿勢、足を地面に留めた歩き、手の届かせ方、まなざし、髪と裾の揺れ
'use strict';
// 中庭の通り道：噴水・鉢・腰掛け・壁をよけて歩く
const NAV={R:4.10,C:[[1.875,1.25,1.60],[-4.15,4.15,.98],[4.2,-4.1,.98],[4.2,4.2,.98],[4.35,-1.25,.80],[4.35,3.75,.80],[-1.25,4.35,.80],[2.85,4.35,.80],[-4.42,-4.42,.80]],B:[[4.30,0,.66,1.22],[.25,4.30,1.22,.66]],n:42,
 d(x,z){let d=Math.min(this.R-Math.abs(x),this.R-Math.abs(z));for(const[a,b,r]of this.C)d=Math.min(d,Math.hypot(x-a,z-b)-r);for(const[a,b,p,q]of this.B){const u=Math.abs(x-a)-p,v=Math.abs(z-b)-q;d=Math.min(d,u>0&&v>0?Math.hypot(u,v):Math.max(u,v));}return d;},
 push(x,z){for(let k=0;k<4;k++){const d=this.d(x,z);if(d>=0)break;const h=.02,gx=this.d(x+h,z)-this.d(x-h,z),gz=this.d(x,z+h)-this.d(x,z-h),l=Math.hypot(gx,gz)||1;x-=gx/l*d*1.03;z-=gz/l*d*1.03;}return[x,z];},
 free(x,z){let q=[clamp(x,-this.R,this.R),clamp(z,-this.R,this.R)];for(let i=0;i<6;i++)q=this.push(...q);if(this.d(...q)>=-.02)return q;let b=null,bd=1e9;for(let a=-4;a<=4;a+=.2)for(let c=-4;c<=4;c+=.2)if(this.d(a,c)>.02){const e=Math.hypot(a-x,c-z);if(e<bd){bd=e;b=[a,c];}}return b;},
 see(a,b){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.08);for(let i=1;i<n;i++)if(this.d(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n))<-.03)return false;return true;},
 path(a,b){if(this.see(a,b))return[b];const n=this.n,S=2*this.R/(n-1),id=p=>Math.round((p[0]+this.R)/S)+Math.round((p[1]+this.R)/S)*n,P=i=>[(i%n)*S-this.R,Math.floor(i/n)*S-this.R];if(!this.g){this.g=new Uint8Array(n*n);for(let i=0;i<n*n;i++)this.g[i]=this.d(...P(i))>=.0?1:0;}
  const s=id(this.free(...a)),t=id(b),D=new Float32Array(n*n).fill(1e9),F=new Int32Array(n*n).fill(-1),Q=[s];D[s]=0;while(Q.length){let m=0,mv=1e9;for(let i=0;i<Q.length;i++){const q=P(Q[i]),v=D[Q[i]]+Math.hypot(q[0]-b[0],q[1]-b[1]);if(v<mv){mv=v;m=i;}}const c=Q.splice(m,1)[0];if(c===t||mv-D[c]<S*1.5)
    {const o=[b];let k=c;while(k!==s&&k>=0){o.unshift(P(k));k=F[k];}const r=[];let cur=a,i=0;while(i<o.length){let j=o.length-1;while(j>i&&!this.see(cur,o[j]))j--;r.push(o[j]);cur=o[j];i=j+1;}return r;}
   const cx=c%n,cz=Math.floor(c/n);for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const x=cx+dx,z=cz+dz;if(x<0||z<0||x>=n||z>=n)continue;const k=z*n+x;if(!this.g[k])continue;const v=D[c]+Math.hypot(dx,dz)*S;if(v<D[k]-1e-6){D[k]=v;F[k]=c;if(!Q.includes(k))Q.push(k);}}}return[b];},
 // 裾が石にめり込まない
 skirt(p){if(p[1]<.52){const dx=p[0]-1.875,dz=p[2]-1.25,l=Math.hypot(dx,dz);if(l<1.16){const k=1.16/Math.max(l,.1);p[0]=1.875+dx*k;p[2]=1.25+dz*k;}if(p[0]<-4.52)p[0]=-4.52;}for(const[a,b,r]of this.C){if(r!==.80||p[1]>.42)continue;const dx=p[0]-a,dz=p[2]-b,l=Math.hypot(dx,dz);if(l<.29){p[0]=a+dx*.29/l;p[2]=b+dz*.29/l;}}}};
// 3x3（列優先）
const m3={I:()=>[1,0,0,0,1,0,0,0,1],mul(a,b){const o=new Array(9);for(let c=0;c<3;c++)for(let r=0;r<3;r++)o[c*3+r]=a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2];return o;},v:(m,a)=>[m[0]*a[0]+m[3]*a[1]+m[6]*a[2],m[1]*a[0]+m[4]*a[1]+m[7]*a[2],m[2]*a[0]+m[5]*a[1]+m[8]*a[2]],T:m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]],
 rot(ax,a){const[x,y,z]=ax,c=Math.cos(a),s=Math.sin(a),t=1-c;return[t*x*x+c,t*x*y+s*z,t*x*z-s*y,t*x*y-s*z,t*y*y+c,t*y*z+s*x,t*x*z+s*y,t*y*z-s*x,t*z*z+c];},
 ypr:(y,p,r)=>m3.mul(m3.rot([0,1,0],y),m3.mul(m3.rot([1,0,0],p),m3.rot([0,0,1],r))),
 frame(d,n){const x=v3.nrm(d);let z=v3.mad(n,x,-v3.dot(n,x));if(v3.len(z)<1e-5)z=Math.abs(x[1])<.9?v3.cross(x,[0,1,0]):v3.cross(x,[1,0,0]);z=v3.nrm(z);const y=v3.cross(z,x);return[...x,...y,...z];},
 mixN(a,b,t){const x=v3.nrm([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]),z=[a[6]+(b[6]-a[6])*t,a[7]+(b[7]-a[7])*t,a[8]+(b[8]-a[8])*t];return m3.frame(x,z);}};
// 姿勢の台帳：[骨盤ずれ xyz, 骨盤 前傾/ひねり/傾き, 背 前傾/ひねり/傾き, 首の追従, 左手 xyz, 右手 xyz, 左掌 向き, 右掌 向き, 左指 向き, 右指 向き, 指の曲げ 左右, 肘の張り 左右, 笑み, 口, 眉, 目を細める]
const PK=['px','py','pz','pp','pyw','pr','sp','sy','sr','lk','Lx','Ly','Lz','Rx','Ry','Rz','LNx','LNy','LNz','RNx','RNy','RNz','LFx','LFy','LFz','RFx','RFy','RFz','Lc','Rc','Le','Re','smile','open','browUp','squint','hp'];
const PI_={};PK.forEach((k,i)=>PI_[k]=i);
const BASE={lk:1,Lx:.285,Ly:.905,Lz:.105,Rx:-.285,Ry:.905,Rz:.105,LNx:-.75,LNy:-.15,LNz:-.35,RNx:.75,RNy:-.15,RNz:-.35,LFx:.35,LFy:-.86,LFz:.34,RFx:-.35,RFy:-.86,RFz:.34,Lc:.32,Rc:.32,Le:.35,Re:.35,smile:.28};
const POSES={ // 手の位置は体の向きを基準にした座標（前が +z、左手側が +x）
 idle:{},
 walk:{Lx:.315,Ly:.90,Lz:.12,Rx:-.315,Ry:.90,Rz:.12,Lc:.55,Rc:.55,LFx:.30,LFy:-.80,LFz:.42,RFx:-.30,RFy:-.80,RFz:.42},
 // 絹を両の前腕に掛けて運ぶ
 hold:{Lx:.150,Ly:1.055,Lz:.300,Rx:-.150,Ry:1.055,Rz:.300,LNx:-.12,LNy:.97,LNz:-.12,RNx:.12,RNy:.97,RNz:-.12,LFx:-.30,LFy:.10,LFz:.94,RFx:.30,RFy:.10,RFz:.94,Lc:.30,Rc:.30,Le:.62,Re:.62,sp:-.01,smile:.42,lk:.9},
 // 床の絹へ手を伸べる：膝を折り、背をかがめて両手でそっと
 pick:{Lx:.130,Ly:.36,Lz:.560,Rx:-.130,Ry:.36,Rz:.560,LNx:-.55,LNy:.10,LNz:-.60,RNx:.55,RNy:.10,RNz:-.60,LFx:-.10,LFy:-.86,LFz:.48,RFx:.10,RFy:-.86,RFz:.48,Lc:.55,Rc:.55,Le:.30,Re:.30,pp:.62,sp:.50,py:-.300,pz:-.150,smile:.5,hp:.05},
 // 腰掛けや噴水の縁から取る
 pick2:{Lx:.130,Ly:.68,Lz:.600,Rx:-.130,Ry:.68,Rz:.600,LNx:-.55,LNy:.05,LNz:-.60,RNx:.55,RNy:.05,RNz:-.60,LFx:-.10,LFy:-.70,LFz:.70,RFx:.10,RFy:-.70,RFz:.70,Lc:.50,Rc:.50,Le:.30,Re:.30,pp:.40,sp:.40,py:-.120,pz:-.085,smile:.5,hp:.05},
 // 放る前のため、放り上げ
 ready:{Lx:.170,Ly:.93,Lz:.330,Rx:-.170,Ry:.93,Rz:.330,LNx:-.10,LNy:.97,LNz:.10,RNx:.10,RNy:.97,RNz:.10,LFx:-.20,LFy:.05,LFz:.97,RFx:.20,RFy:.05,RFz:.97,Lc:.30,Rc:.30,Le:.6,Re:.6,sp:.10,pp:.04,py:-.045,smile:.5,browUp:.3,lk:1},
 toss:{Lx:.250,Ly:1.80,Lz:.330,Rx:-.250,Ry:1.80,Rz:.330,LNx:-.10,LNy:.35,LNz:.93,RNx:.10,RNy:.35,RNz:.93,LFx:.12,LFy:.95,LFz:.22,RFx:-.12,RFy:.95,RFz:.22,Lc:.08,Rc:.08,Le:.25,Re:.25,sp:-.17,pp:-.03,py:.022,smile:.9,open:.30,browUp:.75,hp:-.12},
 // 鳩に手をさしのべる
 perch:{Rx:-.335,Ry:1.120,Rz:.390,RNx:.30,RNy:.93,RNz:-.10,RFx:.52,RFy:.10,RFz:.84,Rc:.16,Re:.30,Lx:.10,Ly:1.10,Lz:.235,LNx:-.90,LNy:.10,LNz:-.30,LFx:-.50,LFy:.72,LFz:.40,Lc:.25,Le:.6,sp:-.02,smile:.95,open:.10,browUp:.5,squint:.15,lk:1},
 // 手をかざして光に透かす
 light:{Rx:-.20,Ry:1.46,Rz:.420,RNx:.10,RNy:.55,RNz:-.80,RFx:.05,RFy:.86,RFz:.45,Rc:.10,Re:.30,sp:-.06,smile:.7,browUp:.4,lk:1},
 delight:{Lx:.075,Ly:1.17,Lz:.20,Rx:-.075,Ry:1.17,Rz:.20,LNx:-.95,LNy:.05,LNz:.05,RNx:.95,RNy:.05,RNz:.05,LFx:-.12,LFy:.92,LFz:.25,RFx:.12,RFy:.92,RFz:.25,Lc:.12,Rc:.12,Le:.9,Re:.9,sp:-.03,smile:.95,open:.35,browUp:.6,squint:.25,py:.01},
 wonder:{Lx:.42,Ly:1.10,Lz:.24,Rx:-.42,Ry:1.10,Rz:.24,LNx:-.10,LNy:.96,LNz:.20,RNx:.10,RNy:.96,RNz:.20,LFx:.72,LFy:.15,LFz:.65,RFx:-.72,RFy:.15,RFz:.65,Lc:.18,Rc:.18,Le:.4,Re:.4,sp:-.16,pp:-.02,smile:.75,open:.45,browUp:.85,hp:-.12},
 wave:{Rx:-.33,Ry:1.47,Rz:.17,RNx:.10,RNy:.05,RNz:.98,RFx:-.10,RFy:.98,RFz:0,Rc:.10,Re:.35,smile:.9,open:.25,browUp:.4,sr:.03},
 twirl:{Lx:.50,Ly:1.20,Lz:.10,Rx:-.50,Ry:1.20,Rz:.10,LNx:0,LNy:-.90,LNz:.25,RNx:0,RNy:-.90,RNz:.25,LFx:.92,LFy:.12,LFz:.30,RFx:-.92,RFy:.12,RFz:.30,Lc:.14,Rc:.14,Le:.2,Re:.2,sp:-.08,smile:1,open:.5,browUp:.6,squint:.3,py:.02},
 touch:{Rx:-.10,Ry:.98,Rz:.55,RNx:.15,RNy:-.35,RNz:.70,RFx:.12,RFy:.10,RFz:.98,Rc:.20,Re:.3,pp:.16,sp:.20,py:-.03,pz:-.03,smile:.7},
 smell:{Lx:.14,Ly:1.0,Lz:.45,Rx:-.14,Ry:1.0,Rz:.45,LNx:-.8,LNy:.35,LNz:.2,RNx:.8,RNy:.35,RNz:.2,LFx:-.1,LFy:.35,LFz:.9,RFx:.1,RFy:.35,RFz:.9,Lc:.3,Rc:.3,pp:.34,sp:.36,py:-.08,pz:-.06,smile:.8,squint:.7},
 invite:{Rx:-.23,Ry:1.20,Rz:.43,RNx:.10,RNy:.95,RNz:-.05,RFx:-.22,RFy:.26,RFz:.92,Rc:.20,Re:.25,sp:-.02,smile:.95,open:.18,browUp:.45,lk:.9},
 // 光をすくう・両手に受けて持つ・注ぐ・投げかける・頭上から浴びる・木の葉に触れる
 scoop:{Lx:.075,Ly:.520,Lz:.610,Rx:-.075,Ry:.520,Rz:.610,LNx:-.42,LNy:.88,LNz:-.10,RNx:.42,RNy:.88,RNz:-.10,LFx:-.22,LFy:-.10,LFz:.95,RFx:.22,RFy:-.10,RFz:.95,Lc:.42,Rc:.42,Le:.45,Re:.45,pp:.50,sp:.44,py:-.140,pz:-.120,smile:.6,hp:.05},
 cup:{Lx:.066,Ly:1.130,Lz:.335,Rx:-.066,Ry:1.130,Rz:.335,LNx:-.40,LNy:.90,LNz:-.16,RNx:.40,RNy:.90,RNz:-.16,LFx:-.24,LFy:.16,LFz:.94,RFx:.24,RFy:.16,RFz:.94,Lc:.40,Rc:.40,Le:.55,Re:.55,smile:.62,sp:-.005,lk:.95},
 pour:{Lx:.075,Ly:1.150,Lz:.480,Rx:-.075,Ry:1.150,Rz:.480,LNx:-.30,LNy:.62,LNz:.70,RNx:.30,RNy:.62,RNz:.70,LFx:-.14,LFy:-.52,LFz:.82,RFx:.14,RFy:-.52,RFz:.82,Lc:.22,Rc:.22,Le:.40,Re:.40,pp:.10,sp:.12,py:-.02,smile:.8,open:.12},
 give:{Lx:.17,Ly:1.42,Lz:.510,Rx:-.17,Ry:1.42,Rz:.510,LNx:-.10,LNy:.62,LNz:.75,RNx:.10,RNy:.62,RNz:.75,LFx:.06,LFy:.62,LFz:.76,RFx:-.06,RFy:.62,RFz:.76,Lc:.10,Rc:.10,Le:.30,Re:.30,sp:-.06,smile:.9,open:.25,browUp:.5},
 shower:{Lx:.095,Ly:1.800,Lz:.190,Rx:-.095,Ry:1.800,Rz:.190,LNx:-.30,LNy:-.35,LNz:-.85,RNx:.30,RNy:-.35,RNz:-.85,LFx:-.25,LFy:.90,LFz:.28,RFx:.25,RFy:.90,RFz:.28,Lc:.22,Rc:.22,Le:.55,Re:.55,sp:-.09,pp:-.02,smile:.9,open:.15,browUp:.3,squint:.55,hp:-.05},
 reach:{Rx:-.12,Ry:1.52,Rz:.480,RNx:.10,RNy:-.10,RNz:.95,RFx:.08,RFy:.90,RFz:.40,Rc:.16,Re:.30,Lx:.24,Ly:.93,Lz:.16,sp:-.05,smile:.8,browUp:.3,lk:1},
 curtsy:{Lx:.42,Ly:.86,Lz:.10,Rx:-.42,Ry:.86,Rz:.10,Lc:.9,Rc:.9,py:-.12,pp:.12,sp:.10,sr:.02,smile:.7,squint:.2},
};
class Rig{
  constructor(PM){this.PM=PM;const B=this.B=PM.bones,n=B.length;this.n=n;const id=this.id=PM.name;this.R=B.map(()=>m3.I());this.P=B.map(b=>b.head.slice());this.M=new Float32Array(n*12);this.off=B.map(b=>b.parent<0?b.head.slice():v3.sub(b.head,B[b.parent].head));this.done=new Uint8Array(n);
    const h=k=>B[id[k]].head;this.arm={};this.leg={};for(const[s,sg]of[['l',1],['r',-1]]){const a=h('upperarm_'+s),b=h('lowerarm_'+s),c=h('hand_'+s),du=v3.sub(b,a),df=v3.sub(c,b),f=v3.nrm(v3.sub(h('middle_01_'+s),c)),lt=v3.sub(h('pinky_01_'+s),h('index_01_'+s));let p=v3.nrm(v3.cross(f,lt));if(p[0]*-sg-p[1]<0)p=v3.mul(p,-1);const bn=v3.nrm(v3.cross(du,df));
      const fg={};for(const q of['index','middle','ring','pinky','thumb']){const d=v3.nrm(v3.sub(B[id[q+'_03_'+s]].tail,h(q+'_01_'+s)));fg[q]=v3.nrm(v3.cross(d,p));}
      // 親指は掌の内側へ折れる
      {const d=v3.nrm(v3.sub(B[id['thumb_03_'+s]].tail,h('thumb_01_'+s)));fg.thumb=v3.nrm(v3.cross(d,v3.nrm(v3.add(v3.mul(p,.8),v3.nrm(lt)))));}
      this.arm[s]={sg,u:id['upperarm_'+s],f:id['lowerarm_'+s],h:id['hand_'+s],cl:id['clavicle_'+s],lu:v3.len(du),lf:v3.len(df),Fu:m3.frame(du,bn),Ff:m3.frame(df,bn),Fh:m3.frame(f,p),fg,fd:df};
      const k0=h('thigh_'+s),k1=h('calf_'+s),k2=h('foot_'+s),dt=v3.sub(k1,k0),dc=v3.sub(k2,k1);this.leg[s]={sg,t:id['thigh_'+s],c:id['calf_'+s],f:id['foot_'+s],b:id['ball_'+s],lt:v3.len(dt),lc:v3.len(dc),Ft:m3.frame(dt,[-1,0,0]),Fc:m3.frame(dc,[-1,0,0]),ank:k2[1],ax:k2[0],az:k2[2]};}
    // 裾と髪の鎖
    this.sk=[];for(let c=0;c<16;c++){const q=[];for(let k=0;k<3;k++)q.push(id[`skirt_${String(c).padStart(2,'0')}_${k}`]);const nd=[B[q[0]].head,B[q[1]].head,B[q[2]].head,B[q[2]].tail];this.sk.push({b:q,rest:nd,p:nd.map(x=>x.slice()),o:nd.map(x=>x.slice()),len:[0,1,2].map(i=>v3.len(v3.sub(nd[i+1],nd[i]))),F:[0,1,2].map(i=>m3.frame(v3.sub(nd[i+1],nd[i]),[nd[i][0],0,nd[i][2]-.04]))});}
    this.hr=[];for(const nm of['hairB0','hairB1','hairB2','hairB3','hairB4','hairFL','hairFR']){const q=[0,1,2,3].map(k=>id[nm+'_'+k]);const nd=[...q.map(i=>B[i].head),B[q[3]].tail];this.hr.push({b:q,front:nm[4]==='F',rest:nd,p:nd.map(x=>x.slice()),o:nd.map(x=>x.slice()),len:[0,1,2,3].map(i=>v3.len(v3.sub(nd[i+1],nd[i]))),F:[0,1,2,3].map(i=>m3.frame(v3.sub(nd[i+1],nd[i]),[0,0,1]))});}
    this.v=new Float32Array(PK.length);this.vv=new Float32Array(PK.length);this.tg=new Float32Array(PK.length);this.set('idle');this.v.set(this.tg);this.w=7;
    this.x=0;this.z=0;this.yaw=0;this.vx=0;this.vz=0;this.sp=0;this.ph=0;this.feet={l:{p:[.065,0,.0],a:0,y:0,sw:-1},r:{p:[-.065,0,0],a:0,y:0,sw:-1}};this.goal=null;this.face=null;this.gaze=null;this.gz=[0,1.45,3];this.ez=[0,1.45,3];this.t=0;this.blinkT=3.7;this.blinkV=0;this.sacc=[0,0];this.saccT=0;this.act='idle';this.fr=true;this.stepN=0;this.onStep=null;this.kick=0;this.spin=0;this.walkW=0;this.carry=0;}
  set(name,ov){this.act=name;const p={...BASE,...POSES[name],...ov};for(let i=0;i<PK.length;i++)this.tg[i]=p[PK[i]]||0;}
  go(x,z,face,cb,fast){const q=NAV.free(x,z),w=NAV.path([this.x,this.z],q);this.goal={x:w[0][0],z:w[0][1],w,cb,fast};this.face=face===undefined?null:face;}
  stop(){this.goal=null;}
  place(x,z,yaw){this.x=x;this.z=z;this.yaw=yaw;this.fr=true;const c=Math.cos(yaw),s=Math.sin(yaw);for(const k of['l','r']){const f=this.feet[k],sg=k==='l'?1:-1;f.p=[x+c*sg*.065,0,z-s*sg*.065];f.a=yaw;f.sw=-1;f.y=0;}}
  // ---- 足取り ----
  walk(dt){const g=this.goal;let want=0,dir=this.yaw,last=true;if(g){let dx=g.x-this.x,dz=g.z-this.z,d=Math.hypot(dx,dz);while(g.w.length>1&&d<.34){g.w.shift();[g.x,g.z]=g.w[0];dx=g.x-this.x;dz=g.z-this.z;d=Math.hypot(dx,dz);}last=g.w.length===1;for(let i=1;i<g.w.length;i++)d+=Math.hypot(g.w[i][0]-g.w[i-1][0],g.w[i][1]-g.w[i-1][1]);this.left=d;if(last&&d<.035){this.goal=null;const cb=g.cb;if(cb)cb();}else{dir=Math.atan2(dx,dz);const far=g.fast?1.62:clamp(.95+d*.17,.95,1.5);want=Math.min(far,Math.sqrt(2*1.35*Math.max(d-.02,0))+.05);const da=Math.abs(wrapA(dir-this.yaw));if(d>=.30)want*=clamp(1.25-da*.95,.0,1);if(d<.35)want=Math.min(want,Math.max(.16,d*2.2));}}
    else if(this.face!==null){dir=this.face;if(Math.abs(wrapA(dir-this.yaw))<.03)this.face=null;}
    const near=g&&last&&Math.hypot(g.x-this.x,g.z-this.z)<.30;const da=wrapA(((near&&this.face!==null)?this.face:dir)-this.yaw);const tr=clamp(da*5.0,-3.6,3.6);this.tr=(this.tr||0)+(tr-(this.tr||0))*Math.min(1,dt*9);this.yaw+=this.tr*dt+this.spin*dt;
    this.sp+=clamp(want-this.sp,-dt*2.6,dt*2.0);if(g){const dx=g.x-this.x,dz=g.z-this.z,d=Math.hypot(dx,dz)||1,st=Math.min(d,this.sp*dt);const mv=near?[dx/d,dz/d]:[lerp(Math.sin(this.yaw),dx/d,.55),lerp(Math.cos(this.yaw),dz/d,.55)];const l=Math.hypot(...mv)||1;this.vx=mv[0]/l*this.sp;this.vz=mv[1]/l*this.sp;this.x+=mv[0]/l*st;this.z+=mv[1]/l*st;const q=NAV.push(this.x,this.z);this.x+=(q[0]-this.x)*Math.min(1,dt*8);this.z+=(q[1]-this.z)*Math.min(1,dt*8);}else{this.vx*=.8;this.vz*=.8;this.sp=Math.min(this.sp,.05);}
    // 歩幅と拍子：速いほど大股に
    const sp=this.sp,stride=.36+.40*Math.min(sp,1.5),rate=sp>.04?sp/stride:0;this.walkW+=((sp>.06||Math.abs(this.tr)>.5?1:0)-this.walkW)*Math.min(1,dt*6);const c=Math.cos(this.yaw),s=Math.sin(this.yaw);const hw=.058;
    const home=(k,lead)=>{const sg=k==='l'?1:-1;return[this.x+c*sg*hw+(this.vx)*lead,0,this.z-s*sg*hw+(this.vz)*lead];};
    const T=rate>0?.5/rate:.42,sw=Math.min(T*.86,.52);let busy=false;for(const k of['l','r']){const f=this.feet[k];if(f.sw>=0){busy=true;f.sw+=dt/f.T;const u=Math.min(f.sw,1),e=u*u*(3-2*u);const to=home(k,sp>.05?T*.52:0);f.p=[lerp(f.a0[0],to[0],e),0,lerp(f.a0[2],to[2],e)];f.y=Math.sin(Math.PI*Math.pow(u,.85))*(.030+.045*Math.min(sp,1.2));f.a=f.b0+wrapA(this.yaw-f.b0)*e;f.pt=lerp(.30,-.18,u)*Math.min(1,sp*1.4);if(f.sw>=1){f.sw=-1;f.y=0;f.pt=0;this.last=k;if(this.onStep&&sp>.12)this.onStep(f.p,sp);}}}
    this.clk=(this.clk||0)+dt;if(!busy||(rate>0&&this.clk>=T)){const err=k=>{const f=this.feet[k],h=home(k,0);return Math.hypot(f.p[0]-h[0],f.p[2]-h[2])+Math.abs(wrapA(f.a-this.yaw))*.16;};const nx=this.last==='l'?'r':'l';let pick=null;if(rate>0&&this.clk>=T*.98)pick=nx;else if(rate===0){const a=err('l'),b=err('r');if(Math.max(a,b)>.055&&this.clk>.18)pick=a>b?'l':'r';}
      if(pick&&this.feet[pick].sw<0){const f=this.feet[pick];f.sw=0;f.T=rate>0?sw:.36;f.a0=f.p.slice();f.b0=f.a;this.clk=0;}}
    this.phase=(()=>{const f=this.feet;const a=f.l.sw>=0?f.l.sw*.5:f.r.sw>=0?.5+f.r.sw*.5:null;return a===null?(this.phase||0):a;})();}
  // ---- 骨の合成 ----
  fk(i,R){const b=this.B[i];if(b.parent<0){this.R[i]=R;return;}const pR=this.R[b.parent],pP=this.P[b.parent];this.P[i]=v3.add(pP,m3.v(pR,this.off[i]));this.R[i]=m3.mul(pR,R);}
  global(i,R){const b=this.B[i];this.P[i]=v3.add(this.P[b.parent],m3.v(this.R[b.parent],this.off[i]));this.R[i]=R;}
  two(a,u,f,lu,lf,Fu,Ff,T,pole){const S=this.P[u];let d=v3.sub(T,S),D=v3.len(d);const mx=(lu+lf)*.996;if(D>mx){T=v3.mad(S,d,mx/D);d=v3.sub(T,S);D=mx;}D=Math.max(D,Math.abs(lu-lf)+.02);const n=v3.nrm(d);let p=v3.mad(pole,n,-v3.dot(pole,n));p=v3.nrm(p);const c=(lu*lu+D*D-lf*lf)/(2*lu*D),s=Math.sqrt(Math.max(0,1-c*c));const E=v3.add(S,v3.add(v3.mul(n,lu*c),v3.mul(p,lu*s)));const du=v3.sub(E,S),df=v3.sub(T,E);let bn=v3.cross(du,df);if(v3.len(bn)<1e-6)bn=v3.cross(n,p);this.R[u]=m3.mul(m3.frame(du,bn),m3.T(Fu));this.P[f]=E;this.R[f]=m3.mul(m3.frame(df,bn),m3.T(Ff));return{E,T,bn};}
  update(dt){dt=Math.min(dt,.05);this.t+=dt;const t=this.t,id=this.id;this.walk(dt);
    // 姿勢のばね（目標が変わっても、なめらかに追いつく）
    const w=this.w,v=this.v,vv=this.vv;for(let i=0;i<v.length;i++){const a=w*w*(this.tg[i]-v[i])-2*w*vv[i];vv[i]+=a*dt;v[i]+=vv[i]*dt;}
    const g=k=>v[PI_[k]];const yaw=this.yaw,ry=m3.rot([0,1,0],yaw),ww=this.walkW,ph=this.phase*2*Math.PI,sp=Math.min(this.sp,1.3);
    const L=this.feet.l,Rf=this.feet.r;const br=Math.sin(t*1.55),br2=Math.sin(t*1.55-.6),sh=Math.sin(t*.43)*.5+Math.sin(t*.27+1)*.5;
    // 骨盤：足の間に乗り、歩みで上下左右に揺れる
    const mid=[(L.p[0]+Rf.p[0])/2,0,(L.p[2]+Rf.p[2])/2];const sup=L.sw>=0?Rf:Rf.sw>=0?L:null;let bx=lerp(this.x,mid[0],.35),bz=lerp(this.z,mid[2],.35);if(sup){const k=.16*Math.sin(Math.PI*(L.sw>=0?L.sw:Rf.sw));bx=lerp(bx,sup.p[0],k);bz=lerp(bz,sup.p[2],k);}this.bx=this.fr?bx:lerp(this.bx,bx,Math.min(1,dt*14));this.bz=this.fr?bz:lerp(this.bz,bz,Math.min(1,dt*14));
    const bob=-.014*ww-.023*ww*Math.cos(ph*2)*Math.min(1,sp);const pel=v3.add([this.bx,this.B[1].head[1]-.012+g('py')+bob+.0025*br*(1-ww),this.bz],m3.v(ry,[g('px')+sh*.010*(1-ww),0,g('pz')+.012]));this.P[0]=[this.bx,0,this.bz];this.R[0]=ry;
    const pyw=g('pyw')+.12*ww*Math.sin(ph)*sp,prl=g('pr')+.048*ww*Math.sin(ph)*sp-sh*.012*(1-ww);this.P[1]=pel;this.R[1]=m3.mul(ry,m3.ypr(pyw,g('pp')+.025*sp,prl));
    const S=[['spine_01',.3],['spine_02',.33],['spine_03',.37]];for(const[k,f]of S)this.fk(id[k],m3.ypr(g('sy')*f-pyw*f*1.35,g('sp')*f+.010*br*f*1.5+.012*sp*ww*f,g('sr')*f-prl*f*1.1+sh*.010*f));
    // まなざし：目 → 頭 → 首 の順に追う
    const ns=m3.rot([1,0,0],-g('sp')*.30-g('pp')*.25);this.fk(id.neck_01,ns);this.P[id.head]=v3.add(this.P[id.neck_01],m3.v(this.R[id.neck_01],this.off[id.head]));const hp=v3.add(this.P[id.head],[0,.035,0]);
    this.saccT-=dt;if(this.saccT<0){this.saccT=.7+Math.random()*2.2;this.sacc=[(Math.random()-.5)*.09,(Math.random()-.5)*.05];}
    const fwd=[Math.sin(yaw),0,Math.cos(yaw)];const G=this.gaze||v3.add(hp,v3.mad([0,-.03,0],fwd,2.5));this.gz=v3.mix(this.gz,G,this.fr?1:Math.min(1,dt*4.2));this.ez=v3.mix(this.ez,G,this.fr?1:Math.min(1,dt*13));
    const loc=(p,q,R)=>{const d=m3.v(m3.T(R),v3.sub(p,q));return[Math.atan2(d[0],d[2]),Math.atan2(d[1],Math.hypot(d[0],d[2]))];};
    const Rc=this.R[id.spine_03];let[ay,ap]=loc(this.gz,hp,ry);const lk=g('lk');ay=clamp(ay,-1.15,1.15)*lk*.86;ap=(ap>.30?.30+(Math.min(ap,1.1)-.30)*.38:Math.max(ap*.60,-.36))*lk*.86;this.dn=(this.dn||0)+(clamp(-ap*2.4,0,1)-(this.dn||0))*Math.min(1,dt*6);const RH=m3.mul(ry,m3.ypr(ay,-ap+g('hp')+.012*br2,-ay*.10+sh*.015+.012*ww*Math.sin(ph)));const RN=m3.mixN(this.R[id.neck_01],RH,.45);this.R[id.neck_01]=RN;this.P[id.head]=v3.add(this.P[id.neck_01],m3.v(RN,this.off[id.head]));this.R[id.head]=RH;
    for(const s of'lr'){const i=id['eye_'+s];this.fk(i,m3.I());let[ey,ep]=loc(this.ez,this.P[i],RH);ey=clamp(ey+this.sacc[0]*.6,-.42,.42);ep=clamp(ep+this.sacc[1]*.6,-.40,.34);this.fk(i,m3.ypr(ey,-ep,0));if(s==='l'){this.eyeP=ep;this.PM.look=m3.v(this.R[i],[0,0,1]);}}
    // 腕
    const toW=q=>v3.add([this.bx,0,this.bz],m3.v(ry,q));for(const s of'lr'){const a=this.arm[s],K=s==='l'?'L':'R',sg=a.sg;const sw_=ww*sp*Math.sin(ph+(s==='l'?Math.PI:0))*(this.carry>.5?.15:1);const amp=(this.act==='walk'||this.act==='idle')?1:.18;
      let q=[g(K+'x'),g(K+'y')+.004*br*(1-ww),g(K+'z')];q[2]+=(sw_*.135+(sw_>0?.02*sw_:0))*amp;q[1]+=(Math.abs(sw_)*.018+Math.max(0,sw_)*.045)*amp;q[0]-=sg*Math.max(0,sw_)*.045*amp;if(this.act==='wave'&&s==='r'){q[0]+=Math.sin(t*7.5)*.050;}
      const cl=clamp((g(K+'y')-1.08)*.75,-.02,.42);this.fk(a.cl,m3.rot([0,0,1],sg*cl*.55));this.global(a.u,m3.I());const pole=m3.v(ry,v3.nrm([sg*(.35+g(K+'e')),-.75,-.55]));const T=toW(q);const r=this.two(a,a.u,a.f,a.lu,a.lf,a.Fu,a.Ff,T,pole);
      const pn=m3.v(ry,v3.nrm([g(K+'Nx'),g(K+'Ny'),g(K+'Nz')])),fd=m3.v(ry,v3.nrm([g(K+'Fx')+(this.act==='wave'&&s==='r'?Math.sin(t*7.5+.5)*.35:0),g(K+'Fy'),g(K+'Fz')]));const RHd=m3.mul(m3.frame(fd,pn),m3.T(a.Fh));
      // 手首のねじれの半分を前腕に分ける
      const fx=v3.nrm(v3.sub(r.T,r.E)),n0=m3.v(this.R[a.f],m3.v(a.Fh,[0,0,1])),n1=m3.v(RHd,m3.v(a.Fh,[0,0,1]));const pj=x=>v3.nrm(v3.mad(x,fx,-v3.dot(x,fx)));const A=pj(n0),C=pj(n1);const an=Math.atan2(v3.dot(v3.cross(A,C),fx),v3.dot(A,C));this.R[a.f]=m3.mul(m3.rot(fx,an*.55),this.R[a.f]);
      this.P[a.h]=r.T;this.R[a.h]=RHd;const cu=g(K+'c');for(const q of['index','middle','ring','pinky']){const e=(q==='index'?.80:q==='middle'?.95:q==='ring'?1.05:1.12)*cu;const o=(q==='index'?-.05:q==='pinky'?.06:0);for(let j=1;j<=3;j++)this.fk(id[`${q}_0${j}_${s}`],m3.rot(a.fg[q],e*(j===1?.75:j===2?1.05:.7)+(j===1?o:0)+.02*Math.sin(t*.7+j)));}
      for(let j=1;j<=3;j++)this.fk(id[`thumb_0${j}_${s}`],m3.rot(a.fg.thumb,cu*(j===1?.35:.45)));
      if(s==='l')this.hL=r.T;else this.hR=r.T;}
    {const a=this.arm.l,b=this.arm.r;const f=x=>v3.add(this.P[x.h],v3.add(m3.v(this.R[x.h],v3.mul(m3.v(x.Fh,[1,0,0]),.075)),m3.v(this.R[x.h],v3.mul(m3.v(x.Fh,[0,0,1]),.030))));this.cup=v3.mul(v3.add(f(a),f(b)),.5);}
    // 脚：足首の目標へ膝を前に折って届かせる
    for(const s of'lr'){const l=this.leg[s],f=this.feet[s];this.fk(l.t,m3.I());const fa=m3.rot([0,1,0],f.a),pt=f.pt||0;const T=[f.p[0],l.ank+f.y+Math.max(0,pt)*.05,f.p[2]];const po=m3.v(ry,[l.sg*.12,0,1]);this.two(null,l.t,l.c,l.lt,l.lc,l.Ft,l.Fc,T,po);this.P[l.f]=T;this.R[l.f]=m3.mul(fa,m3.rot([1,0,0],pt));this.fk(l.b,m3.rot([1,0,0],-Math.max(0,pt)*.6));}
    this.cloth(dt);this.face_(dt,g);
    const M=this.M;for(let i=0;i<this.n;i++){const R=this.R[i],h=this.B[i].head,p=this.P[i],k=i*12;const tx=p[0]-(R[0]*h[0]+R[3]*h[1]+R[6]*h[2]),ty=p[1]-(R[1]*h[0]+R[4]*h[1]+R[7]*h[2]),tz=p[2]-(R[2]*h[0]+R[5]*h[1]+R[8]*h[2]);M[k]=R[0];M[k+1]=R[3];M[k+2]=R[6];M[k+3]=tx;M[k+4]=R[1];M[k+5]=R[4];M[k+6]=R[7];M[k+7]=ty;M[k+8]=R[2];M[k+9]=R[5];M[k+10]=R[8];M[k+11]=tz;}
    this.PM.setBones(M);this.PM.root=[this.bx,0,this.bz];this.fr=false;}
  face_(dt,g){this.blinkT-=dt;if(this.blinkT<0){this.blinkT=1.8+Math.random()*3.6;this.blinkV=1;if(Math.random()<.18)this.blinkT=.28;}this.blinkV=Math.max(0,this.blinkV-dt*6.2);const b=Math.sin(Math.PI*Math.min(1,this.blinkV*1.0));const m=this.PM.mw,sq=g('squint'),lid=.10-(this.eyeP<0?.20:.38)*this.eyeP;m.blinkL=m.blinkR=clamp(Math.max(b,clamp(lid,0,.45))+sq*.30,0,1);this.joy=Math.max(0,(this.joy||0)-dt);const J=sstep(0,.35,this.joy);this.jo=(this.jo||0)+(J-(this.jo||0))*Math.min(1,dt*8);m.smile=clamp(Math.max(g('smile'),this.jo),0,1.1);m.open=clamp(g('open')*.85,0,1);m.browUp=clamp(Math.max(g('browUp'),this.jo*.5)+Math.max(0,this.eyeP)*.4+(this.dn||0)*1.1,0,1.45);m.smile=Math.min(1.1,m.smile+(this.dn||0)*.22);m.squint=clamp(sq*.6,0,1);m.lookU=clamp(this.eyeP*1.6,0,.6);this.PM.blush=clamp(g('smile')-.3,0,.7);}
  // ---- 裾と髪：軽い粒の鎖。形へ戻る力、慣性、脚と縁石と床へのぶつかり ----
  cloth(dt){const sub=2,h=dt/sub,id=this.id;const Rp=this.R[1],Pp=this.P[1],hp=this.B[1].head,ryw=this.R[0];const hang=m3.mixN(Rp,ryw,.80);const anchor=(q,R)=>v3.add(Pp,m3.v(R,v3.sub(q,hp)));
    const caps=[];for(const s of'lr'){const l=this.leg[s];caps.push([this.P[l.t],this.P[l.c],.085],[this.P[l.c],this.P[l.f],.062]);}
    const low=Math.max(0,-(Pp[1]-hp[1])-.02);
    // 振り出す脚が、ひざの前の布を押し上げる
    const kk=[];for(const s of'lr'){const f=this.feet[s];if(f.sw>=0){const u=Math.min(1,f.sw),a=Math.sin(Math.PI*Math.pow(u,.8))*Math.min(1,this.sp*1.1);kk.push([m3.v(ryw,v3.nrm([s==='l'?.32:-.32,0,1])),a]);}}
    for(const c of this.sk){const tgt=c.rest.map((q,k)=>{const a=anchor(q,k===0?Rp:hang);if(k){const r=[q[0],0,q[2]-.04],o=m3.v(ryw,v3.nrm(r));a[0]+=o[0]*low*.55*k/3;a[2]+=o[2]*low*.55*k/3;for(const[d,am]of kk){const u=Math.max(0,v3.dot(o,d)),w=u*u*am*k/3;a[0]+=d[0]*w*.085;a[2]+=d[2]*w*.085;a[1]+=w*.075;}a[1]=Math.max(a[1],.022);}return a;});
      if(this.fr){for(let k=0;k<4;k++){c.p[k]=tgt[k].slice();c.o[k]=tgt[k].slice();}}
      c.p[0]=tgt[0];const st=[0,30,19,13.5];for(let n=0;n<sub;n++){for(let k=1;k<4;k++){const p=c.p[k],o=c.o[k],s=st[k]*st[k]*h*h,dp=Math.exp(-h*(k===3?3.4:4.6));const nx=[0,0,0];for(let a=0;a<3;a++){nx[a]=p[a]+(p[a]-o[a])*dp+(tgt[k][a]-p[a])*s;}c.o[k]=p;c.p[k]=nx;}
        for(let it=0;it<2;it++){for(let k=0;k<3;k++){const a=c.p[k],b=c.p[k+1],d=v3.sub(b,a),l=v3.len(d)||1,e=(l-c.len[k])/l;if(k===0){c.p[1]=v3.mad(b,d,-e*.9);}else{c.p[k]=v3.mad(a,d,e*.35);c.p[k+1]=v3.mad(b,d,-e*.55);}}
          for(let k=1;k<4;k++){let p=c.p[k];for(const[a,b,r]of caps){const ab=v3.sub(b,a),t=clamp(v3.dot(v3.sub(p,a),ab)/v3.dot(ab,ab),0,1),q=v3.mad(a,ab,t),d=v3.sub(p,q),l=Math.hypot(d[0],d[2]);const R=r+.035;if(l<R){const o=v3.sub(p,[this.bx,p[1],this.bz]),n=v3.nrm(o);p=v3.mad(p,n,(R-l));}}if(p[1]<.020)p[1]=.020;NAV.skirt(p);c.p[k]=p;}}}}
    // 隣どうしを引き合わせ、裾の輪をなめらかに
    const N=this.sk.length;for(let k=2;k<4;k++){const q=this.sk.map((c,i)=>{const a=this.sk[(i+1)%N],b=this.sk[(i+N-1)%N];const tg=v3.mul(v3.add(v3.sub(a.p[k],a.rest0?a.rest0[k]:anchor(a.rest[k],hang)),v3.sub(b.p[k],anchor(b.rest[k],hang))),.5);return v3.add(anchor(c.rest[k],hang),tg);});this.sk.forEach((c,i)=>{const e=v3.mul(v3.sub(q[i],c.p[k]),.22);c.p[k]=v3.add(c.p[k],e);c.o[k]=v3.add(c.o[k],v3.mul(e,.8));if(c.p[k][1]<.02)c.p[k][1]=.02;});}
    for(const c of this.sk)for(let k=0;k<3;k++){const a=c.p[k],b=c.p[k+1],q=c.rest[k];const out=m3.v(ryw,[q[0],0,q[2]-.04]);this.P[c.b[k]]=a;this.R[c.b[k]]=m3.mul(m3.frame(v3.sub(b,a),out),m3.T(c.F[k]));}
    // 髪：頭の動きに遅れて、胸と背に沿って流れる
    const Rh=this.R[id.head],Ph=this.P[id.head],hh=this.B[id.head].head,Rs=this.R[id.spine_03],Ps=this.P[id.spine_03],hs=this.B[id.spine_03].head;const CH=[[0,1.21,.045,.125],[.075,1.20,.075,.085],[-.075,1.20,.075,.085],[0,1.06,.045,.120],[.13,1.275,.02,.062],[-.13,1.275,.02,.062],[0,1.33,.02,.070]];if(!this.hr[0].R)for(const c of this.hr)c.R=c.rest.map(q=>CH.map(b=>Math.min(b[3]+.012,Math.hypot(q[0]-b[0],q[1]-b[1],q[2]-b[2])*.985)));const ch=[[0,1.21,.045,.125],[.075,1.20,.075,.085],[-.075,1.20,.075,.085],[0,1.06,.045,.120],[.13,1.275,.02,.062],[-.13,1.275,.02,.062],[0,1.33,.02,.070]].map(q=>[v3.add(Ps,m3.v(Rs,v3.sub(q,hs))),q[3]]);
    for(const c of this.hr){const tgt=c.rest.map((q,k)=>{const a=v3.add(Ph,m3.v(Rh,v3.sub(q,hh))),b=v3.add(Ps,m3.v(m3.mixN(Rs,ryw,.45),v3.sub(q,hs)));return v3.mix(a,b,k===0?0:k===1?.40:k===2?.72:.86);});if(this.fr)for(let k=0;k<5;k++){c.p[k]=tgt[k].slice();c.o[k]=tgt[k].slice();}c.p[0]=tgt[0];const st=[0,26,17,12.5,10];
      for(let n=0;n<sub;n++){for(let k=1;k<5;k++){const p=c.p[k],o=c.o[k],s=st[k]*st[k]*h*h,dp=Math.exp(-h*4.2);const nx=[0,0,0];for(let a=0;a<3;a++)nx[a]=p[a]+(p[a]-o[a])*dp+(tgt[k][a]-p[a])*s;nx[0]+=Math.sin(this.t*1.1+k*.7+c.rest[0][0]*9)*.00006*k;c.o[k]=p;c.p[k]=nx;}
        for(let it=0;it<2;it++){for(let k=0;k<4;k++){const a=c.p[k],b=c.p[k+1],d=v3.sub(b,a),l=v3.len(d)||1,e=(l-c.len[k])/l;c.p[k+1]=v3.mad(b,d,-e*(k?.75:1));if(k)c.p[k]=v3.mad(a,d,e*.22);}
          for(let k=1;k<5;k++){let p=c.p[k];for(let j=0;j<ch.length;j++){const q=ch[j][0],R=c.R[k][j];const d=v3.sub(p,q),l=v3.len(d);if(l<R)p=v3.mad(q,d,R/(l||1));}c.p[k]=p;}}}
      const rf=m3.mixN(Rh,Rs,.6);for(let k=0;k<4;k++){const a=c.p[k],b=c.p[k+1];this.P[c.b[k]]=a;const z=k<1?m3.v(Rh,[0,0,1]):m3.v(rf,[0,0,1]);this.R[c.b[k]]=m3.mul(m3.frame(v3.sub(b,a),z),m3.T(c.F[k]));}}}
}
