// ============================================================
// 10_land : 地形・川・道（スプライン掃引）
// 北東(.55,-.83)方向へ登り、南西へ下る斜面の途中に広場(半径31m,y=0)がある
// ============================================================
const up=(x,z)=>x*.55-z*.83, al=(x,z)=>x*.83+z*.55;           // 斜面を登る座標 / 等高線に沿う座標
const rv=(x,z)=>up(x,z)+165+18*sin(al(x,z)/75);                // 川の中心線からの符号付き距離
const WY=-20;                                                   // 川の水面
const hy=(x,z)=>{let r=hypot(x,z),k=max(0,1-32/(r+.01)),s=up(x,z),u=s*k,h=u>0?62*(1-exp(-u/210)):-34*(1-exp(u/190)),d=abs(rv(x,z))+ss(700,1100,r)*40;                     // 川は遠くで細って丘へ消える
  h-=5*ss(31,33,r)*ss(-.15,-.4,s/(r+.01))*ss(80,40,r);           // 西〜南の擁壁段差（展望テラス）
  h+=(fb(x/70,z/70)-.5)*14*ss(90,260,r)*ss(20,80,d);
  if(s<-165)h=mix(h,-16+fb(x/160,z/160)*9,ss(20,120,d));
  h+=ss(800,2600,r)*(60+420*abs(fb(x/900+7,z/900)-.45)*2+60*fb(x/170,z/170))*(1-.55*ss(500,0,abs(z-.36*-x))*(x<0));
  // 川床。岸壁のある区間(流れ方向 -220..56)は切り立ち、その外はなだらかな土手。半径1.1km より先は丘の下へ消える
  let g=ss(138,170,abs(al(x,z)+82))*9;return mix(WY-4,max(h,-18),ss(23-g/2-max(0,r-300)*.015,25.5+g,d))};
// 地形メッシュ: 極座標格子（近くは細かく遠くは粗い）
const land=()=>P(mk(grid(420,600,(u,v)=>{let a=v*2*PI,r=31.6+(u*26)**2+3500*u**10,x=cos(a)*r,z=sin(a)*r;return[x,hy(x,z),z,0]}),-1),37);
// 折れ線 q=[[x,z],...] を滑らかに通る点（Catmull-Rom）
const spl=(q,u)=>{let n=q.length-1,i=min(floor(u*n),n-1),t=u*n-i,g=k=>q[clamp(k,0,n)];return[0,1].map(j=>{let a=g(i-1)[j],b=g(i)[j],c=g(i+1)[j],d=g(i+2)[j];
  return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))})};
const edge=[], wayQ=[], roads=[];                                                  // 道の標本点（家が道へ食い込まないための占有）
// 道: 幅 w の帯を地形に沿わせて掃引し、両縁に縁石。side(x,y,z,向き,i) を両側で呼ぶ
const way=(q,w,side,gap=12)=>{let L=0,p=spl(q,0),N;J(60,i=>{let c=spl(q,(i+1)/60);L+=hypot(c[0]-p[0],c[1]-p[1]);p=c});N=ceil(L/2);roads.push([q,L]);                      // 道の長さ L を道の番号として使う
  let at=(u,o)=>{let a=spl(q,u),b=spl(q,u+.004),c=spl(q,u-.004),x=b[0]-c[0],z=b[1]-c[1],l=hypot(x,z)||1;return[a[0]-z/l*o,a[1]+x/l*o,atan2(x,z)]};
  P(mk(grid(N,6,(u,v)=>{let c=at(u,clamp(v*1.5-.75,-.5,.5)*w);return[c[0],hy(c[0],c[1])+.12-!(v%1)*.4,c[1],1]}),-1),37);
  J(N,i=>{wayQ.push([...at((i+.5)/N,0),w/2,L]);[-1,1].map(s=>{let[a,b]=at(i/N,s*w/2),[c,d]=at((i+1)/N,s*w/2);edge.push([(a+c)/2,(b+d)/2,atan2(c-a,d-b),hypot(a-c,b-d),L,hy(a,b)-hy(c,d)])})});
  side&&todo.push(()=>todo.push(()=>J(floor(L/gap),i=>[-1,1].map(s=>{let u=(i+.5)/floor(L/gap),c=at(u,s*w/2);side(c[0],hy(c[0],c[1]),c[1],c[2]+s*PI/2,i,s)}))));return[at,L]};
// 縁石は全ての道が決まってから置く（交差する道の上は省く）
const curbs=()=>edge.map(([x,z,r,l,q,e])=>hypot(x,z)<54||wayQ.some(o=>o[4]!=q&&hypot(o[0]-x,o[1]-z)<o[3]+.8)||P(BB,31,x,hy(x,z)-.07,z,.25,.5,hypot(l,e)+.03,r,atan2(e,l)));
// 局所 (x,z) の真下の地面に原点を下ろして f を置く（斜面で小物を浮かせない）
const gd=(x,y,z)=>{let[X,Y,Z]=W3(x,y,z);return hy(X,Z)-Y},                         // gd: 局所点から見た地面の高さ（正なら地中）
  dn=(x,z,f)=>T(x,gd(x,0,z),z,0,f);
// 占有判定: 半径 r の円が既存の建物・道・川に当たらなければ true（当たらなければ登録）。q=0 道を無視 / q=道の番号 その道だけ無視し、同じ街路の隣家とは詰めてよい（t=道の向き。曲がる所は家の奥が寄るので、向きの差だけ間を空ける）
// 街路の家は、その区画の道が全部決まってから（最初の free の時に）まとめて建てる
const occ=[],todo=[];let lock=0;                                                // lock: todo の処理中（入れ子で走らせず、順番を守る）
const free=(x,z,r,q=1,t=0)=>{for(;!lock&&todo[0];lock=0)lock=1,todo.shift()();
  if(occ.some(o=>hypot(o[0]-x,o[1]-z)<(o[2]+r)*(o[3]==q&&q>1?.78:1)+5*abs(sin((o[4]-t)*(o[3]==q))||0))||q&&wayQ.some(o=>hypot(o[0]-x,o[1]-z)<o[3]+(o[4]==q?4.5:r+.7)))return 0;occ.push([x,z,r,q,t]);return 1};
// 街路: 道を敷き、両側へ間口 b の区画を切って f(b,側) で家を建てる（正面=道側=+z）。a..e は使う長さの範囲
const street=(q,w,f,lo=6,hi=9,side,gap)=>{let[at,L]=way(q,w,side,gap);todo.push(()=>[-1,1].map(s=>{for(let l=1;l<L-3;){let b=R(lo,hi),c=at((l+b/2)/L,s*(w/2+5.2));
  l+=free(c[0],c[1],b*.66,L,c[2])?(T(c[0],hy(c[0],c[1]),c[1],c[2]+s*PI/2,()=>f(b,s)),b+.4):1}}))};
// 区画散布: 極座標の扇形(半径 a..b, 方位 p..q 度: 0=東 90=北 180=西)へ n 回投げ、空いた所だけ f(x,z,r) を呼ぶ
const scat=(n,a,b,p,q,r,f,road=1)=>J(n,()=>{let e=R(p,q)*PI/180,k=sqrt(R(a*a,b*b)),x=cos(e)*k,z=-sin(e)*k;abs(rv(x,z))>22+r&&free(x,z,r,road)&&T(x,hy(x,z),z,0,()=>f(x,z,k))});
