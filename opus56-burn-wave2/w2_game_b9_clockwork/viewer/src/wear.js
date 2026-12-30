// wear.js — 使い込んだ金属。opus56-weathering-pilot/b9_gears の6層を、実時間の計算に置き換えた物
//  (a) 角の摩耗  (b) 凹みの油汚れ  (c) 埃  (d) 映り込みのむら・擦り傷  (e) 地金の色むら  (f) 緑青・赤錆
// b9_gears の実測に合わせた決まり：(e) が一番効く／青焼きの鋼には半分以下／真鍮は赤へ寄せず茶とオリーブへ／角は全周を縁取らず、削れた区間と残った区間に分ける／
// 埃は止まっている上向きの面だけ／凹みは黒にせず、油焼けの茶から青紫へ
export const WEAR_F = /* glsl */`
// 面の上での f の傾き（1 m あたり）。歯車の「軸方向の高さ」に使うと、平らな面 0・面取り 0.7・歯の側面 1 になる
float slope(vec3 dx,vec3 dy,vec3 n,float f){vec3 r=cross(dy,n),q=cross(n,dx);float d=dot(dx,r);return length(r*dFdx(f)+q*dFdy(f))/max(abs(d),1e-9);}
struct Wear{float edge;float lines;};
vec4 wh(vec2 p){vec4 q=fract(vec4(p.xyxy)*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
// 擦り傷：区画ごとに一本、向きも長さも曲がりもばらばらの細い線。遠くで見えない細さになったら、消えていく
float scratch(vec2 p,float s,float k,float px){p/=s;vec4 h=wh(floor(p)+k);float a=h.x*3.1416;vec2 d=vec2(cos(a),sin(a)),f=fract(p)-.5-(h.yz-.5)*.24;float t=dot(f,d),e=abs(dot(f,vec2(-d.y,d.x))+t*t*(h.w-.5)*.5),w=.00085/s,aw=max(w,px/s*.75);return (1.-smoothstep(aw*.4,aw*1.3,e))*min(1.,w/aw*1.6)*smoothstep(.12+.26*h.z,.02+.12*h.z,abs(t))*step(.30,h.w);}
// 打ち傷：小さなへこみ。日の当たる側が明るく、反対が暗い
float ding(vec2 p,float s,float k,float px){p/=s;vec4 h=wh(floor(p)+k);vec2 f=fract(p)-.5-(h.xy-.5)*.7;float r=(.0012+.0026*h.z*h.z)/s,l=length(f);return step(.45,h.w)*clamp(1.-px/s/r*.6,0.,1.)*(smoothstep(r,r*.3,length(f+vec2(r*.35)))-smoothstep(r,r*.3,length(f-vec2(r*.35))));}
// q: 部品の上の位置（回しても動かない） qn: その面の向き  bev: 角らしさ 0..1  ao: 周りの開け具合 0..1  up: 上向き 0..1（回る部品は 0）  k: 全体の強さ  D: 目からの距離
Wear wear(inout vec3 a,inout float ro,inout float me,vec3 q,vec3 qn,float bev,float ao,float up,float k,float D){
 Wear w;w.edge=0.;w.lines=0.;float fd=k/(1.+D*.035);if(fd<.02)return w;
 float mx=max(a.r,max(a.g,a.b)),mn=min(a.r,min(a.g,a.b)),sat=(mx-mn)/max(mx,.02);
 float steel=me>.5?smoothstep(.42,.22,sat)+step(a.r,a.b):0.;steel=min(1.,steel);float cu=me>.5?smoothstep(1.55,2.1,a.r/max(a.g,.01))*(1.-steel):0.;
 vec4 A=tri(q,qn,.83),B=tri(q+7.3,qn,3.9);float n1=A.r*.62+B.r*.38,n2=A.a*.45+B.a*.55;
 if(me>.5){
  // (e) 曇り：雲のような濃淡。真鍮と金は茶とオリーブへ、赤銅は焦げ茶へ、鋼はごく弱く灰青へ
  float t=smoothstep(.27,.84,n1+(B.g-.5)*.16)*fd;vec3 base=a;vec3 olive=a*vec3(.80,.68,.44),brown=a*vec3(.74,.54,.36);vec3 tar=mix(mix(olive,brown,smoothstep(.35,.65,B.r)),a*vec3(.42,.32,.29),cu);tar=mix(tar,a*vec3(.80,.86,.96),steel);
  a=mix(a,tar,t*mix(.78,.36,steel));a*=1.+(B.b-.5)*.16*fd;ro=mix(ro,min(.72,ro+.20),t);
  // (d) 拭いた跡：帯状に戻った艶。擦り傷：向きのそろった細い線
  float wipe=smoothstep(.60,.70,tri(q.yzx*vec3(1.,.35,1.)+2.1,qn.yzx,.55).r)*fd;a=mix(a,base*1.05,wipe*.6);ro=mix(ro,max(.14,ro-.13),wipe);
  if(D<9.){float near=smoothstep(9.,2.5,D);vec2 u=abs(qn.y)>.7?q.xz:abs(qn.x)>.7?q.zy:q.xy;float px=max(length(fwidth(u)),1e-5);mat2 m1=mat2(.8,.6,-.6,.8),m2=mat2(.35,-.937,.937,.35);
   float s=scratch(u,.17,1.,px)+scratch(m1*u,.10,7.,px)*.85+scratch(m2*u,.27,19.,px)+scratch(m2*u+.31,.062,29.,px)*.6;w.lines=min(1.2,s)*near*k;a=mix(a,a*1.75+vec3(.05,.040,.024),min(1.,w.lines*.80));ro=mix(ro,.20,w.lines*.45);
   float g=(ding(u,.075,3.,px)+ding(m1*u,.13,11.,px))*near*k;a*=1.+g*.75;w.lines+=abs(g)*.5;}
 }else{a*=1.+(n1-.5)*.22*fd;ro=clamp(ro+(n2-.5)*.20*fd,.08,.9);}
 // (b) 凹みの油汚れ：開けた所から奥へ、茶 → 青紫
 float deep=smoothstep(.62,.12,ao+(n2-.5)*.34);if(me>.5){vec3 oil=mix(vec3(.150,.086,.044),vec3(.046,.037,.054),smoothstep(.55,1.,deep));a=mix(a,oil,deep*.52*fd);ro=mix(ro,.56,deep*.55*fd);me=mix(me,.70,deep*.6*fd);}
 // (a) 角：低い周波数のむらで、磨かれた区間と残った区間に分ける
 float e=bev*smoothstep(.40,.60,A.r*.70+B.a*.34);w.edge=e*k;
 if(me>.5){vec3 lit=mix(a,vec3(1.)*max(a.r,max(a.g,a.b)),.0);lit=clamp(a*1.55+.03*vec3(1.,.86,.62),0.,.97);a=mix(a,lit,e*.80*fd);ro=mix(ro,.17,e*.72*fd);me=mix(me,1.,e*fd);}
 else{/* 塗りと琺瑯：角が欠け、鉄の地が出る。まわりは少し暗い */float c0=bev*(A.r*.6+B.a*.5);float chip=smoothstep(.585,.60,c0)*k,ring=smoothstep(.54,.585,c0)*(1.-chip)*k;a=mix(a,a*.55,ring*.6);a=mix(a,mix(vec3(.33,.30,.27),vec3(.30,.135,.060),smoothstep(.5,.75,B.r)),chip*.92);ro=mix(ro,.46,chip);me=mix(me,.75*(1.-smoothstep(.5,.75,B.r)),chip);}
 // (f) 緑青は真鍮と赤銅の湿る隅に、赤錆は鋼の隅に。少しだけ
 float wet=smoothstep(.86,.40,ao+(B.r-.5)*.5)*smoothstep(.48,.80,A.b*.35+B.a*.42+A.r*.30);if(me>.3){float g=(wet*(.10+.24*cu)+/* 面取りの、磨かれずに残った区間には緑青が付く */bev*(1.-e)*smoothstep(.47,.62,B.b*.55+A.b*.45)*.60)*(1.-steel)*fd;a=mix(a,mix(vec3(.105,.225,.165),vec3(.20,.37,.29),B.a),g);ro=mix(ro,.78,g);me*=1.-g*.9;float r=wet*steel*.55*fd;a=mix(a,vec3(.205,.082,.032),r);ro=mix(ro,.80,r);me*=1.-r*.85;}
 // (c) 埃：止まっている上向きの面に薄く。角と拭いた所には残らない
 float du=up*smoothstep(.30,.70,n1*.6+B.a*.4)*(1.-w.edge)*.42*fd;a=mix(a,vec3(.44,.365,.27),du);ro=mix(ro,.86,du);me*=1.-du*.8;return w;}
// 丸めた角：法線の曲がりの速さから。平らな面 0、半径 1〜2 cm の角で 1
float bevelOf(vec3 n,vec3 p){float k=length(fwidth(n))/max(length(fwidth(p)),1e-6);return smoothstep(22.,60.,k)*(1.-smoothstep(500.,900.,k));}
`;
