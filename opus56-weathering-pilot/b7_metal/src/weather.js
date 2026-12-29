// ============================================================
// weather : 時計塔の金属だけに、6層の古びを起動時に焼く（画像は1枚も持たない）
//   1) 塔の金属の実体に通し番号を振る  2) 面ごとの展開図を1枚に詰める  3) 深度図 64方向で遮蔽を測る  4) 6層を重ねて焼く
// ============================================================
let AT=matchMedia('(pointer:coarse)').matches?2048:4096,ND=4,     // 展開図の1辺（指で触る端末は半分） / 遮蔽を測る方向 ×16
 AD=6/AT,NW=0,TW,WM,TI,DY;                                        // 1テクセルの実寸(m。収まる最小値を探す) / 静止部品の数 / 番号→置き場所の表 / 焼いた2枚 / 塔の実体 / 動く部品
/*DEV*/const QS=(k,d)=>+(location.search.match(k+'=([\\d.]+)')||[0,d])[1];AT=QS('s',AT);ND=QS('d',ND);AD=6/AT;let WXON=1;const reseed=()=>seed=4321;/* 撮影の前後比較で、反射光の抽選を揃える */
const ck=n=>{let e=g.getError();e&&!wear.e&&(wear.e=n+' '+e)};/*END*/
// 6層の色。すべて OKLCH で宣言する
const WC=[[.30,.022,275],[.38,.028,262],[.54,.024,250],[.40,.088,48],[.30,.055,42],[.60,.080,170],[.50,.080,185],[.40,.062,45],[.80,.028,120],   // 0-8 (予備) 褪せ 鋼 赤錆 濃錆 緑青 青緑青 地銅 水垢
  [.62,.098,76],[.50,.080,68],[.42,.075,45],[.42,.070,50],[.42,.050,150],[.78,.105,70],[.86,.115,92],[.27,.032,292],[.58,.034,80]].flatMap(c=>lch(...c));  // 9 曇り金 10 褐金 11 箔の下地 12 鐘の皮膜 13 鐘の緑 14 磨かれた青銅 15 光る金 16 汚れ 17 埃
// 折れ目の辺（法線が40度以上変わる所と、1枚の面だけが使う辺＝鐘の口）を集める
const crease=([V,I])=>{let M={},r=[],K=p=>p.map(x=>round(x*2e3)).join();
  for(let i=0;i<I.length;i+=3){let q=[0,1,2].map(j=>V.slice(I[i+j]*7,I[i+j]*7+3)),n=cross(add(q[1],q[0],-1),add(q[2],q[0],-1));if(hypot(...n)>1e-7)n=nrm(n),
    J(3,j=>{let a=q[j],b=q[(j+1)%3],z=[K(a),K(b)].sort(),m=M[z];if(m){if(dot(m[0],n)<.76)r.push(...a,...b);m[1]=0}else M[z]=[n,a,b]})}
  for(let k in M){let[,a,b]=M[k];a&&hypot(...add(a,b,-1))>.01&&r.push(...a,...b)}return r};
// 塔の金属を、深度図1組で覆える大きさの塊に分ける [中心, 半径]: 文字盤4・鐘・尖塔・灯具4
const CLU=[0,1,2,3].flatMap(i=>{let a=i*PI/2,s=sin(a),c=cos(a);return[[[TWX+s*3.8,20,TWZ+c*3.8],3],[[TWX+c*1.4+s*3.7,3,TWZ-s*1.4+c*3.7],1.9]]}).concat([[[TWX,25.4,TWZ],2.2],[[TWX,35.6,TWZ],8.4]]);
// 番号: 箱型は -i, 輪は -(i+.5)。光り方の欄（金属では未使用）に入れる
const tag=(Ls,i)=>{Ls.map((L,k)=>L.map(a=>{if(a[15]==5)a[18]=-++i-(k==RG)/2}));return i};
// 部品 k の面 f の範囲 [u0,v0,u1,v1, 横の実寸, 縦の実寸]
const fcR=(k,f,l)=>{let{lo,hi}=parts[k],p=((f>>1)+1)%3,q=(p+1)%3;return k==RG?[0,.44,PI/2,.555,l[0]/2,l[0]]:[lo[p],lo[q],hi[p],hi[q],l[p],l[q]]},fcN=k=>k==RG?8:6;
const wear=()=>{
  let all=[],ch,tb,x,y,rh,near=(a,[o,r])=>hypot(a[9]-o[0],a[10]-o[1],a[11]-o[2])/r;
  parts.map(p=>{p.lo=[0,1,2].map(a=>p[0].reduce((s,v,i)=>i%7==a?min(s,v):s,9));p.hi=[0,1,2].map(a=>p[0].reduce((s,v,i)=>i%7==a?max(s,v):s,-9))});
  [TI,DY].map((Ls,dyn)=>Ls.map((L,k)=>L.map(a=>{if(a[18]<0){let c=0;CLU.map((o,i)=>{if(near(a,o)<near(a,CLU[c]))c=i});all.push([a,k,c,dyn])}})));
  // 展開図の大きさを決めて棚に詰める。1枚に収まる最も細かいテクセルを探す（余白4）
  do{ch=[];AD*=1.02;x=y=rh=0;tb=[];
    for(let[a,k,c,dyn]of all)J(fcN(k),f=>{if(c<8&&!(c&1)&&(k==RG?f&1:!dyn&&f==5))return;                       // 文字盤の壁側の面は見えない
      let b=fcR(k,f,[0,3,6].map(j=>hypot(a[j],a[j+1],a[j+2]))),D=AD*(c>8?k==CY?2.6:1.4:c&1?1.3:1);ch.push([max(2,ceil((b[3]-b[1])*b[5]/D)),max(2,ceil((b[2]-b[0])*b[4]/D)),b,(floor(-a[18])*8+f)*4])});
    ch.sort((a,b)=>b[0]-a[0]);
    for(let[h,w,b,o]of ch){if(x+w+5>AT)x=0,y+=rh,rh=0;rh=max(rh,h+5);let X=w/(b[2]-b[0]),Y=h/(b[3]-b[1]);tb[o]=x+2.5-b[0]*X;tb[o+1]=y+2.5-b[1]*Y;tb[o+2]=X;tb[o+3]=Y;x+=w+5}}while(y+rh>AT||ch.some(c=>c[1]+5>AT));
  let H=all.length+1,F=new F32(H*32),keep=[draws,dd],sh=layers(1024,16),WA,lists,o0={uS:S0,uE:[0,0,0],uT:t,uM,uTw:2,uV:F.slice(0,16),uAT:AT,uA:1,g0:0,uC:WC};
  /*DEV*/wear.info={n:all.length,charts:ch.length,used:ch.reduce((s,c)=>s+c[0]*c[1],0)/AT/AT,mm:AD*1e3};/*END*/
  tb.map((v,i)=>F[i]=v);TW=tex(8,H,34836);g.texSubImage2D(3553,0,0,0,8,H,6408,5126,F);WA=fbo(AT,AT,[tex(AT,AT,34842)]);WM=fbo(AT,AT,[0,0].map($=>tex(AT,AT,32856,0,3)));
  // 塊ごとの描画リスト（塔だけ・金属だけ）
  lists=CLU.map((_,c)=>up_(parts.map((_,k)=>all.flatMap(t=>t[1]==k&&t[2]==c?[t[0]]:[]))));
  const bake=(L,o)=>L.map(([A,c,n,,,p])=>{let k=parts.indexOf(p),e=p.e??=crease(p);J(fcN(k),f=>{pbake({...o0,...o,uK:1,uF:f,uH0:fcR(k,f,[]).slice(0,4),uB:p[2],uS1:e.length/6,uG:e.length?e:[0,0,0]});g.bindVertexArray(A);g.drawElementsInstanced(4,c,5125,0,n)})});
  on(WA);g.clearBufferfv(6144,0,[0,0,0,0]);
  CLU.map((o,c)=>{let oc=/* 影の元は静止部品だけ。針を入れると、針の跡が文字盤に黒く焼き付く */up_(TI.map(L=>L.filter(a=>near(a,o)<2.5+hypot(a[0],a[4],a[8])/o[1]/2)));J(ND,b=>{let Ms=[],Ls=[];draws=oc;dd=[];
    J(16,i=>{let j=b*16+i,y=1-(j+.5)/ND/8,a=j*2.4,s=sqrt(1-y*y),d=[cos(a)*s,y,sin(a)*s],M=orth(o[0],d,o[1]*1.08,60);Ls.push(...d);Ms.push(...M);depth(sh.f[i],1024,M,o0)});
    on(WA);g.disable(2929);g.enable(3042);g.blendFunc(1,1);bindT([TW,sh,TW]);bake(lists[c],{uZ:1,uX:o[1],uN:Ms,uI:Ls});g.disable(3042);/*DEV*/ck('ao'+c+b)/*END*/})});
  let b=Y=>{on(WM);g.disable(2929);g.clearBufferfv(6144,0,[.4,.35,.3,.5]);g.clearBufferfv(6144,1,[.5,.5,.5,1]);bindT([WA.t[0],sh,TW]);lists.map(L=>bake(L,{uZ:2,uY:Y}));WM.t.map(t=>{g.bindTexture(3553,t);g.generateMipmap(3553)})};b(63);
  [draws,dd]=keep;/*DEV*/wear.b=b;if(0)/*END*/[WA.t[0],sh].map(t=>g.deleteTexture(t))};
