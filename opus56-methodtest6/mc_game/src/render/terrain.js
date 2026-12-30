import * as THREE from 'three';import {Mesher} from '../core/mc.js';import {G,mat} from './lib.js';import {okl} from './color.js';import {rng} from '../core/noise.js';import {ground,SIZE,OX,OY,OZ,TREE} from '../game/layout.js';
// 地形の描画。区画ごとに網を持ち、掘った区画だけ作り直す。
// 頂点の aux：x=奥まり(AO)、y=地表らしさ（地表 1 → 深さ DEEP で 0、まっすぐ減る。画素ごとの深さに戻して使う）、z=石らしさ（箱のふちと底の岩盤）
const DEEP=1.6,YT=9,YB=-12.6;
const FILL='vec3(.095,.082,.122)';
const c=(L,C,H)=>`vec3(${okl(L,C,H).map(v=>v.toFixed(4)).join(',')})`;
// 草地の色のむら。草花の担当も同じ式を使えば地面と色がそろう（引数は x,z）
export const TURF=/*glsl*/`
float tn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y);}
vec3 turfAlb(vec2 p){float a=tn(p*.045+7.3),b=tn(p*.21+vec2(a*2.,3.1)),d=tn(p*.93+1.7);
 vec3 k=mix(${c(.50,.100,133)},${c(.585,.112,123)},smoothstep(.15,.85,a*.45+b*.55));k=mix(k,${c(.63,.100,110)},smoothstep(.55,.95,b*.7+d*.3)*.5);
 return mix(k,${c(.46,.085,142)},smoothstep(.60,.95,d*.6+(1.-b)*.4)*.5);}
`;
// 地層の色の表（OKLCH で作る）。縦が高さ、rgb=色の平方根、a=小石の多さ
function strata(){
  const n=1024,D=new Uint8Array(n*4),R=rng(41),key=[[9,.40,.048,52],[5.2,.445,.056,56],[3.2,.53,.062,66],[.8,.56,.066,68],[-1.0,.50,.070,54],[-3.6,.465,.068,47],[-6.0,.45,.052,50],[-8.5,.43,.042,56],[-12.6,.39,.034,50]];
  const at=y=>{let i=0;while(i<key.length-2&&y<key[i+1][0])i++;const a=key[i],b=key[i+1],t=(a[0]-y)/(a[0]-b[0]);return[1,2,3].map(k=>a[k]+(b[k]-a[k])*Math.min(1,Math.max(0,t)))};
  const L=[];let y=YT,last='';while(y>YB){let k=R(),dp=(YT-y)/(YT-YB),t,q;const b=at(y);
    if(last!=='seam'&&k<.20){last='seam';t=.03+R()*.05;q=[.64+R()*.07,.046,78,0.05,.01]}            // 薄い明るい筋
    else if(last!=='vio'&&k<.20+.05+.17*dp){last='vio';t=.09+R()*.17;q=[.44+R()*.06,.030+R()*.014,284+R()*14,.0,.02]} // 青紫のうすい層
    else if(last!=='peb'&&k<.56){last='peb';t=.22+R()*.30;q=[b[0]+.02+R()*.05,b[1]*.85,b[2]+R()*10,.55+R()*.4,.02]}  // 小石の多い層
    else{last='';t=.22+R()*R()*.85;q=[b[0]+(R()-.5)*.13,b[1]*(.75+R()*.45),b[2]+(R()-.5)*16,R()<.4?.22:.09,.05]}
    L.push([y,t,q]);y-=t}
  let j=0,lam=0;for(let i=0;i<n;i++){const Y=YT-(i+.5)/n*(YT-YB);while(j<L.length-1&&Y<L[j][0]-L[j][1])j++;const[y0,t,q]=L[j],f=(y0-Y)/t;lam+=((R()-.5)*.075-lam*.45);
    const a=okl(q[0]+q[4]*(.5-f)+lam*.8,q[1],q[2]);for(let k=0;k<3;k++)D[i*4+k]=Math.sqrt(Math.min(1,a[k]))*255+.5;D[i*4+3]=q[3]*255*Math.min(1,Math.min(f,1-f)*6+.2)}
  const t=new THREE.DataTexture(D,1,n,THREE.RGBAFormat);t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
// 小石の素材（起動時に一度だけ作る）：R,G=法線の傾き、B=高さ、A=石ごとの出やすさ（0 は石なし）
function pebbles(){
  const n=512,h=new Float32Array(n*n),id=new Float32Array(n*n),R=rng(77),P=[];
  for(let k=0;k<5200&&P.length<620;k++){const r=k<260?20+R()*17:k<1500?9+R()*10:3.5+R()*5,x=R()*n,y=R()*n;let ok=true;
    for(const q of P){let a=Math.abs(q[0]-x),b=Math.abs(q[1]-y);if(a>n/2)a=n-a;if(b>n/2)b=n-b;if(Math.hypot(a,b)<(q[2]+r)*.84){ok=false;break}}if(ok)P.push([x,y,r,R()*6.28,.62+R()*.36,.22+R()*.78,R()*6.28])}
  for(const[x,y,r,a,as,t,s]of P){const c=Math.cos(a),q=Math.sin(a),e=Math.ceil(r*1.15);for(let j=-e;j<=e;j++)for(let i=-e;i<=e;i++){
    const u=(i*c+j*q)/r,v=(-i*q+j*c)/(r*as),g=Math.atan2(v,u),l=Math.pow(Math.pow(Math.abs(u),2.5)+Math.pow(Math.abs(v),2.5),.4)/(1+.07*Math.sin(g*3+s)+.05*Math.sin(g*5+s*2));if(l>=1)continue;
    const X=(Math.round(x)+i+n)%n,Y=(Math.round(y)+j+n)%n,z=Math.sqrt(1-l*l)*Math.min(r,15)*.72;if(z>h[X+n*Y]){h[X+n*Y]=z;id[X+n*Y]=t}}}
  const D=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=x+n*y,gx=(h[(x+1)%n+n*y]-h[(x+n-1)%n+n*y])*.5,gy=(h[x+n*((y+1)%n)]-h[x+n*((y+n-1)%n)])*.5,l=Math.sqrt(gx*gx+gy*gy+1);
    D[i*4]=(-gx/l*.5+.5)*255;D[i*4+1]=(-gy/l*.5+.5)*255;D[i*4+2]=Math.min(255,h[i]/11*255);D[i*4+3]=id[i]*255}
  const t=new THREE.DataTexture(D,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
const VS=/*glsl*/`in vec4 aux;out vec3 vP;out vec3 vQ;out vec3 vN;out vec4 vA;out vec4 vE;uniform vec4 uEgg[4];uniform vec3 uEggR[4];
void main(){vec3 p=position;vN=normal;vA=aux;vQ=p;for(int i=0;i<4;i++){vec3 d=p-uEgg[i].xyz,r=uEggR[i];float a=length(d/r),b=length(d/(r*r));vE[i]=a*(a-1.)/max(b,1e-3);}
 p+=wobble(p,normal);vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const FS=/*glsl*/`in vec3 vP;in vec3 vQ;in vec3 vN;in vec4 vA;in vec4 vE;uniform sampler2D tSoil,tRock,tTurf,tGeode,tStrata,tPeb;
${TURF}
vec3 W,DX,DY; // 三面の重みと、画素の幅
// 三面投影。重みの無い面は読まない。o=法線のずれ、戻り値=明るさ
float tri(sampler2D t,vec3 p,float s,out vec3 o){o=vec3(0);float b=0.;vec3 a=DX*s,d=DY*s;p*=s;
 if(W.x>0.){vec3 k=textureGrad(t,p.zy+vec2(.37,.11),a.zy,d.zy).rgb;b+=W.x*k.b;k.xy-=.5;o+=W.x*vec3(0,k.y,k.x);}
 if(W.y>0.){vec3 k=textureGrad(t,p.xz,a.xz,d.xz).rgb;b+=W.y*k.b;k.xy-=.5;o+=W.y*vec3(k.x,0,k.y);}
 if(W.z>0.){vec3 k=textureGrad(t,p.xy+vec2(.71,.53),a.xy,d.xy).rgb;b+=W.z*k.b;k.xy-=.5;o+=W.z*vec3(k.x,k.y,0);}
 return b;}
// 小石：いちばん正面の面だけで読む。戻り値 xyz=法線のずれ、h=高さ、id=石ごとの数
vec3 peb(vec3 p,float s,out float h,out float id){vec3 a=DX*s,d=DY*s;p*=s;vec4 k;vec3 o;
 if(W.y>=max(W.x,W.z)){k=textureGrad(tPeb,p.xz,a.xz,d.xz);k.xy-=.5;o=vec3(k.x,0,k.y);}
 else if(W.x>W.z){k=textureGrad(tPeb,p.zy+.4,a.zy,d.zy);k.xy-=.5;o=vec3(0,k.y,k.x);}
 else{k=textureGrad(tPeb,p.xy+.7,a.xy,d.xy);k.xy-=.5;o=vec3(k.x,k.y,0);}h=k.b;id=k.a;return o;}
vec3 eggHue(int i){return i==0?${c(.80,.13,185)}:i==1?${c(.74,.13,238)}:i==2?${c(.72,.17,305)}:${c(.83,.14,72)};}
// 正二十面体の折りたたみ：極のつぶれない、石の彫り模様
vec3 ico(vec3 p){const vec3 nc=vec3(-.5,-.809017,.309017);for(int i=0;i<5;i++){p.xy=abs(p.xy);p-=2.*min(0.,dot(p,nc))*nc;}return p;}
vec3 bump(vec3 n,float h){vec3 a=DX,b=DY,r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(max(abs(d),1e-9)*n-g);}
void main(){
 vec3 N=normalize(vN),Q=vQ;DX=dFdx(Q);DY=dFdy(Q);W=abs(N);W*=W;W*=W;W=max(W-.38*max(W.x,max(W.y,W.z)),0.);W/=W.x+W.y+W.z;
 float px=max(length(DX),length(DY)),dist=length(uEye-vP),dep=(1.-vA.y)*${DEEP.toFixed(2)},ao=min(1.,vA.x*1.28);
 float warp=.42*sin(Q.x*.29+1.3*sin(Q.z*.21+.6))+.26*sin(Q.z*.43-Q.x*.17+2.)+.10*sin(Q.x*1.13+Q.z*.71)+.035*sin(Q.x*3.1-Q.z*2.3)+Q.x*.045;
 float st=(${YT.toFixed(1)}-Q.y-warp)/${(YT-YB).toFixed(1)},sx=dFdx(st),sy=dFdy(st);
 int e=0;float de=vE.x;if(vE.y<de){de=vE.y;e=1;}if(vE.z<de){de=vE.z;e=2;}if(vE.w<de){de=vE.w;e=3;}float th=uEgg[e].w;
 // 彫り模様の座標は、枝分かれの外で作っておく（画面方向の差分を使うため）
 float R=uEggR[e].x;vec3 u=(Q-uEgg[e].xyz)/uEggR[e];u+=.035*sin(u.yzx*5.+float(e)*2.);vec3 f=ico(normalize(u));
 vec3 v5=f-vec3(.525731,0.,.850651),v3=f-vec3(0.,.356822,.934172),v2=f-vec3(0,0,1);
 float g5=mix(length(v5),dot(v5,vec3(-.850651,0.,.525731)),.55)*R,g3=mix(length(v3),dot(v3,vec3(0.,-.934172,.356822)),.4)*R,g2=length(v2)*R;
 float cup=min(min(g5-.40,g3-.24),g2-.15); // 宝石のくぼみのふちまでの距離（m）
 // 光の筋：くぼみを木の年輪のようにとりまく等高線。石の中のむらでゆらぐ
 vec3 lp=Q*1.15;float sm=-log(exp(-3.2*(g5-.40))+exp(-3.2*(g3-.24))+exp(-3.2*(g2-.15)))/3.2+.42*(vn(lp)-.5)+.12*(vn(lp*2.7+4.)-.5);
 float sg=length(vec2(dFdx(sm),dFdy(sm)))/max(px,1e-5),line=min(abs(sm-.07),min(abs(sm-.26),abs(sm-.60)))/clamp(sg,.35,2.)+step(cup,.0)+.05*smoothstep(.5,.15,sg);
 float hgt=(-.075*smoothstep(.0,-.12,cup)-.004*smoothstep(.030,.004,line))*smoothstep(.03,.008,px);
 vec3 cn=bump(N,hgt);
 float smk=max(smoothstep(.16,.40,dep),smoothstep(-th*.6,-th,de)),shell=smoothstep(.13,.02,de)*smk,inn=smoothstep(-th+.13,-th+.05,de);
 vec3 alb=vec3(0),off=vec3(0),em=vec3(0);float b=.5,ro=.92,sp=.6,sh=.4,wr=.30,tr=0.,met=0.;vec3 n=N;
 if(shell<1.){ // ── 土と草
  vec3 o1,o2,o3,o4;float t1=.45,t2=.45,turf=0.;if(dep<.30){vec3 q=Q+.16*sin(Q.zxy*1.37+1.)+.4*sin(Q.zxy*.31);t1=tri(tTurf,q,.70,o3);t2=tri(tTurf,q+5.1,.137,o4);float fd=smoothstep(.006,.030,px);t1=mix(t1,.55,fd*.75);o3*=1.-fd*.6;t2=mix(t2,.55,smoothstep(.02,.12,px));turf=smoothstep(.03,-.03,dep-.11-(t1-.55)*.24-(t2-.55)*.10);}
  float rockK=vA.z*(1.-smoothstep(.65,.35,dep));
  if(turf<1.){
   b=tri(tSoil,Q,.62,o1);float b2=tri(tSoil,Q+3.3,.145,o2);
   vec4 k=textureGrad(tStrata,vec2(.5,st+(b-.46)*.004+(b2-.46)*.005),vec2(0,sx),vec2(0,sy));vec3 s=k.rgb*k.rgb;
   float hum=smoothstep(.75,.22,dep+(b2-.46)*.6);s=mix(s,${c(.335,.048,50)},hum*.88);     // 表土は黒っぽく、草の根が多い
   s*=.30+1.52*b;s*=.72+.6*b2;
   off=o1*1.2+o2*.9;
   // 小石：多い層にはびっしり、ほかの層にはぽつぽつ。土に半分うまっている
   {float h,id;vec3 o3=peb(Q,1.18,h,id);float q=k.a*(1.-hum*.75),m=smoothstep(1.-q,1.06-q,id)*smoothstep(.10,.30,h+(b-.46)*.25);
    vec3 pc=mix(${c(.45,.030,28)},${c(.56,.042,60)},smoothstep(.3,.85,id));pc=mix(pc,${c(.66,.028,78)},smoothstep(.945,.955,id)); // 色は id のなめらかな関数にする（ふちで色がちらつかない）
    s*=1.-.45*(1.-m)*smoothstep(.55,.95,q)*smoothstep(.3,.0,h);s=mix(s,mix(s*1.15,pc*(.45+.55*h+.6*b2),.86),m);off=mix(off,o3*1.55+o1*.22,m*.9);ro=mix(ro,.66,m);sh*=1.-m*.75;}
   if(rockK>0.){vec3 o5;float b3=tri(tRock,Q,.30,o5);rockK=smoothstep(.38,.62,rockK+(b-.46)*.9);vec3 r=mix(${c(.43,.030,300)},${c(.50,.028,60)},b2)*(.1+1.75*b3);s=mix(s,r,rockK);off=mix(off,o5*1.9+o1*.25,rockK);ro=mix(ro,.55,rockK);sh=mix(sh,.1,rockK);}
   alb=s;
   // 雲母の粒：光の当たる所だけ、面の向きが合うと光る
   if(dist<7.){vec3 c0=floor(Q*130.);float h=hash13(c0);if(h>.990){vec3 l=fract(Q*130.)-.5;float m=smoothstep(.5,.2,length(l))*smoothstep(6.,2.,dist)*(1.-turf)*.8;vec3 t=vec3(fract(h*913.),fract(h*4271.),fract(h*7717.))-.5;off+=t*1.6*m;ro=mix(ro,.22,m);sp=mix(sp,3.5,m);}}
  }
  if(turf>0.){
   vec3 g=turfAlb(Q.xz)*(.10+1.28*t1*t1*1.5)*(.55+.62*t2);g=mix(g*vec3(.86,1.,1.08),g*vec3(1.13,1.02,.72),smoothstep(.40,.72,t1));
   g=mix(g,${c(.42,.055,88)}*(.35+1.4*t1),smoothstep(.04,.16,dep)*.8); // 掘ったふちは枯れ色の根もと
   alb=mix(alb,g,turf);off=mix(off,o3*1.15+o4*.8,turf);ro=mix(ro,.78,turf);sp=mix(sp,.7,turf);sh=mix(sh,1.1,turf);wr=mix(wr,.42,turf);tr=.35*turf;b=mix(b,t1+.05,turf);}
 }
 if(shell<1.)shell=smoothstep(.02,-.02,de-.055+(b-.46)*.20)*smk; // 石のふちに土のつぶが残る
 if(shell>0.){ // ── たまご石
  vec3 a,o1,o2,m=vec3(0);float r=.4,s=1.,h=.15,w=.1;vec3 hc=eggHue(e);vec3 nn=N;
  if(inn<1.){ // 殻
   b=tri(tRock,Q,.42,o1);float isOut=smoothstep(-.10,-.02,de);
   a=mix(${c(.27,.020,275)},${c(.345,.022,300)},smoothstep(.2,.9,b+.2*sin(Q.y*1.3+Q.x*.6)))*(.5+b);r=.22+.2*b;
   nn=normalize(mix(N,cn,isOut)+o1*.28);
   float op=uOpen-float(e),fill=op>.5?1.:op>-.5?uFill:0.,pulse=.88+.12*sin(uT*1.5+Q.y*1.7+Q.x);
   float inC=smoothstep(.0,-.012-px,cup),rad=clamp(-cup/(g5<.40?.40:g3<.24?.24:.15),0.,1.),fx=min(f.x,f.y)*R; // rad：1=くぼみの底
   float pool=smoothstep(1.03-fill,1.20-fill,rad)*step(.001,fill),star=smoothstep(.030,.0,abs(fx-.045*rad))*.8+.55*smoothstep(.0,.10,fx);
   float ln=(smoothstep(.010+px,.002,line)*(.008/(.008+px*.6))*(.35+.9*vn(Q*2.3))+.05*smoothstep(.09,.0,line))*(1.-inC),rim=smoothstep(.018+px,.0,abs(cup+.006))*.6;
   a*=1.-.45*inC*isOut;a+=${c(.46,.03,300)}*.35*rim*isOut;r=mix(r,.15,inC*isOut);
   vec3 hw=mix(hc,${c(.86,.11,76)},.72);
   m+=isOut*(hw*ln*(.08+1.15*fill)*(.55+.45*sin(sm*7.-uT*1.3))+pulse*mix(hc,hw,rad)*(pool*(.25+1.0*rad)*(.35+star)+inC*rad*.08*(.4+star)));
   // 殻の切り口：めのうのような細い帯
   float bd=sin(de*62.+b*5.)*.5+.5;a=mix(mix(a,mix(${c(.34,.04,290)},hc*.45,.35)*(.5+b),bd*.75),a,isOut);
  }
  if(inn>0.){ // 内がわ
   vec3 a2,m2=vec3(0),n2;float r2,s2=1.,h2=.5,w2=.3;float up=N.y;
   if(e==0){b=tri(tSoil,Q,.62,o1);float t=tri(tTurf,Q,.55,o2);float k=tn(Q.xz*.8+Q.y*.6)*.6+tn(Q.xy*1.9+Q.z)*.4;float ch,ci;vec3 co=peb(Q+1.9,.30,ch,ci);float ms=smoothstep(.44,.62,k+.16*up+(t-.55)*.55+(ch-.35)*.07);
    a2=mix(${c(.31,.034,58)},${c(.46,.050,68)},smoothstep(.45,.7,b))*(.35+1.35*b);vec3 g=mix(${c(.38,.052,182)},${c(.56,.082,138)},smoothstep(.3,.8,t*.6+k*.45))*(.25+1.2*t)*(.92+.16*ch)*(.7+.6*k);
    a2=mix(a2,g,ms);n2=mix(o1*1.35,o2*1.0+co*.30,ms);r2=mix(.52-.25*smoothstep(.45,.3,b),.68,ms);s2=1.2;h2=mix(.4,1.2,ms);m2=${c(.70,.10,180)}*ms*t*.012;}
   else if(e==1){b=tri(tRock,Q,.33,o1);float t=tri(tRock,Q+2.7,.95,o2);float wl=smoothstep(.45,-.15,Q.y+5.05+(b-.5)*.8);
    float k=vn(Q*vec3(.75,1.5,.75)+warp);a2=mix(${c(.36,.032,248)},${c(.50,.034,70)},smoothstep(.45,.95,k*.65+b*.5))*(.25+1.5*b)*(.6+.8*t);
    a2=mix(a2,${c(.38,.07,195)}*(.4+1.2*t),wl*.65);n2=o1*1.7+o2*.6;r2=mix(.36,.12,smoothstep(.55,.40,b)*.7+.3*wl);s2=1.6;h2=.1;w2=.12;m2=${c(.72,.12,215)}*wl*.02;}
   else if(e==2){b=tri(tGeode,Q,.21,o1);float t=tri(tGeode,Q+2.7,.62,o2);float k=tn(Q.xz*.42+Q.y*.3)*.65+tn(Q.zy*.9)*.35;
    a2=mix(${c(.40,.150,302)},${c(.50,.105,268)},smoothstep(.3,.7,k+(b-.5)));a2=mix(a2,${c(.78,.07,315)},smoothstep(.55,.70,b*.75+t*.25)*.6)*(.1+1.8*b);
    n2=o1*2.1+o2*.75;r2=.12+.16*t;s2=3.;h2=.0;w2=.22;m2=a2*(.035+.10*smoothstep(.5,.66,b));
    float fl=smoothstep(.55,.85,up);a2=mix(a2,a2*.7+${c(.40,.05,300)}*.25,fl);r2+=fl*.12;}
   else{b=tri(tSoil,Q,.62,o1);float t=tri(tTurf,Q,.48,o2);float k=tn(Q.xz*.75+Q.y*.5)*.6+tn(Q.zy*1.7)*.4;float ch,ci;vec3 co=peb(Q+1.9,.27,ch,ci);float ms=smoothstep(.44,.56,k+.22*up+(t-.55)*.35+(ch-.35)*.2);
    a2=mix(${c(.40,.060,48)},${c(.54,.075,62)},smoothstep(.4,.7,b))*(.35+1.35*b);vec3 g=mix(${c(.55,.080,72)},${c(.76,.090,88)},smoothstep(.3,.75,t))*(.25+1.2*t)*(.8+.32*ch);
    a2=mix(a2,g,ms);n2=mix(o1*1.35,o2*1.0+co*.5,ms);r2=.85;s2=.6;h2=1.1;w2=.42;m2=${c(.72,.15,55)}*(.018+.03*uBreath)*(.4+b);}
   vec3 q=normalize(N+(n2-N*dot(n2,N)));nn=normalize(mix(nn,q,inn));a=mix(a,a2,inn);r=mix(r,r2,inn);s=mix(s,s2,inn);h=mix(h,h2,inn);w=mix(w,w2,inn);m=mix(m,m2,inn);
  }
  alb=mix(alb,a,shell);ro=mix(ro,r,shell);sp=mix(sp,s,shell);sh=mix(sh,h,shell);wr=mix(wr,w,shell);tr*=1.-shell;em=m*shell;
  off-=N*dot(off,N);n=normalize(mix(normalize(N+off),nn,shell));
 }else{off-=N*dot(off,N);n=normalize(N+off);}
 alb=mix(alb*vec3(.86,.80,1.10),alb,smoothstep(.1,.8,ao)); // 奥まった所は青紫へ
 // 奥でも形が読める、見ている向きからのごく弱い明かり（青紫）。光の式は変えず、素材の側で足す
 em+=alb*${FILL}*(.25+.75*sat(dot(n,normalize(uEye-vP))))*(.35+.65*ao);
 // ヒント：土の向こうの宝石が、すきまからあたたかく脈打つ
 {vec3 d=vP-uHint.xyz;float k=uHint.w*exp(-dot(d,d)*.75);if(k>.004){float p=.62+.38*sin(uT*2.1);em+=k*p*${c(.78,.165,58)}*(.30+2.6*(1.-b)*(1.-b)*(1.-b));alb*=1.-.2*k;}}
 Surf s=Surf(alb,n,ro,sp,met,ao*smoothstep(.0,.42,b+.12),wr,sh,em,tr);outC=vec4(fogged(shade(s,vP),vP),1.);}`;
export class Terrain{
  constructor(F,tex){
    this.F=F;this.group=new THREE.Group();this.M=new Mesher(F,16);const M=this.M;
    // 地表の高さは格子の柱の値（F.col）を内分する。網の地表とぴったり合い、計算も軽い
    const gy=(x,z)=>{const s=F.s,n=F.n;let a=(x-F.ox)/F.h,b=(z-F.oz)/F.h;const i=Math.min(n-1,a|0),j=Math.min(n-1,b|0),q=i+s*j,C=F.col;a-=i;b-=j;const u=C[q]+(C[q+1]-C[q])*a,v=C[q+s]+(C[q+s+1]-C[q+s])*a;return u+(v-u)*b};
    M.skin=(x,y,z)=>{const g=(gy(x,z)-y)/DEEP;return g<0?1:g>1?0:1-g};
    M.stone=(x,y,z)=>{const b=Math.max(Math.abs(x)-10.35,Math.abs(z)-10.35,-11.55-y);return b<-.35?0:b>0?1:1+b/.35};
    this.strata=strata();
    this.mat=mat({uniforms:{tSoil:{value:tex.soil},tRock:{value:tex.rock},tTurf:{value:tex.turf},tGeode:{value:tex.geode},tStrata:{value:this.strata},tPeb:{value:pebbles()}},vs:VS,fs:FS});
    this.chunks=[];for(let i=0;i<M.m**3;i++)this.chunks.push(null);this.tris=0;
    this.meadow=this.makeMeadow();this.group.add(this.meadow);this.rebuildAll()}
  chunk(id){const m=this.M.m,r=this.M.build(id%m,((id/m)|0)%m,(id/m/m)|0);let c=this.chunks[id];
    if(c)this.tris-=c.userData.ni/3;
    if(!r.ni){if(c){c.visible=false;c.userData.ni=0}return}
    if(!c||c.userData.cv<r.nv||c.userData.ci<r.ni){if(c){this.group.remove(c);c.geometry.dispose()}
      const cv=Math.ceil(r.nv*1.35)+64,ci=Math.ceil(r.ni*1.35)+192,g=new THREE.BufferGeometry(),A=(a,n,z)=>new THREE.BufferAttribute(a,n,z).setUsage(THREE.DynamicDrawUsage);
      g.setAttribute('position',A(new Float32Array(cv*3),3));g.setAttribute('normal',A(new Int8Array(cv*4),4,true));g.setAttribute('aux',A(new Uint8Array(cv*4),4,true));g.setIndex(A(new Uint16Array(ci),1));
      const s=16*this.F.h;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(this.F.ox+(id%m+.5)*s,this.F.oy+(((id/m)|0)%m+.5)*s,this.F.oz+(((id/m/m)|0)+.5)*s),s*.9);
      c=new THREE.Mesh(g,this.mat);c.castShadow=true;c.matrixAutoUpdate=false;c.userData={cv,ci,id,ni:0};this.chunks[id]=c;this.group.add(c)}
    const g=c.geometry,put=(a,src,n)=>{a.array.set(src.subarray(0,n));a.clearUpdateRanges();a.addUpdateRange(0,n);a.needsUpdate=true};
    put(g.attributes.position,this.M.pos,r.nv*3);put(g.attributes.normal,this.M.nor,r.nv*4);put(g.attributes.aux,this.M.aux,r.nv*4);put(g.index,this.M.idx,r.ni);g.setDrawRange(0,r.ni);c.visible=true;c.userData.ni=r.ni;c.userData.nv=r.nv;this.tris+=r.ni/3}
  rebuildAll(){for(let i=0;i<this.chunks.length;i++)this.chunk(i)}
  // 密度場の格子の範囲 b（Field.stepDig / dig の戻り値）にかかる区画だけ作り直す。戻り値は区画の番号の集合
  update(b,set=new Set()){this.M.dirty(b,set);for(const id of set)this.chunk(id);return set}
  // 箱の外の野原：同心の網。いちばん内側の輪は、箱のふちの格子点と同じ位置・同じ法線にする（すきまも光の段差も出ない）
  makeMeadow(){
    const pos=[],nor=[],aux=[],idx=[],H=SIZE/2,h=this.F.h,per=this.F.n*4,rings=[-1];for(let k=0;k<46;k++)rings.push(k===0?0:Math.pow(k/45,2.5)*300+k*.12);
    for(const q0 of rings)for(let i=0;i<per;i++){const r=Math.max(0,q0),e=i/per*4,s=e|0,f=(e-s)*2-1;const sq=[[f,-1],[1,f],[-f,1],[-1,-f]][s],q=Math.hypot(...sq),b=Math.min(1,r/18);
        const cx=sq[0]*H,cz=sq[1]*H,ux=sq[0]/q,uz=sq[1]/q;let x=cx+(ux*(H*1.2)-cx)*b+ux*r,z=cz+(uz*(H*1.2)-cz)*b+uz*r;
        // 箱のふちの上では、マーチングキューブス側と同じ片側だけの差分にそろえる
        const E=H-1e-4,ed=q0<=0,x0=ed&&x<-E?x:x-h,x1=ed&&x>E?x:x+h,z0=ed&&z<-E?z:z-h,z1=ed&&z>E?z:z+h;
        const nx=ground(x0,z)-ground(x1,z),nz=ground(x,z0)-ground(x,z1),l=Math.hypot(nx,2*h,nz);let y=ground(x,z);
        if(q0<0){x-=sq[0]*.06;z-=sq[1]*.06;y-=.05} // 内側へ少しもぐる、すきま止めの折り返し
        pos.push(x,y,z);nor.push(nx/l,2*h/l,nz/l);aux.push(.785,1,0,1)}
    for(let k=0;k<rings.length-1;k++)for(let i=0;i<per;i++){const a=k*per+i,b=k*per+(i+1)%per;idx.push(a,b,a+per,b,b+per,a+per)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('aux',new THREE.Float32BufferAttribute(aux,4));g.setIndex(idx);
    const m=new THREE.Mesh(g,this.mat);m.receiveShadow=true;m.frustumCulled=false;return m}
}
