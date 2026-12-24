// ============================================================
// 00_core : 乱数・行列・メッシュ化・インスタンス登録・意味マップ登録
// 座標系: メートル。x=東, y=上, z=南（-z=北, -x=西=夕日側）
// ============================================================
const {sin,cos,PI,min,max,abs,exp,floor,ceil,atan2,acos,sqrt,sign,round}=Math;

const F32=Float32Array,
 hypot=(a,b,c=0,d=0)=>sqrt(a*a+b*b+c*c+d*d);          // Math.hypot は数十倍遅いので自前

// ---- 乱数（seed を変えると別の街になる） ----
const SEED=7;
let seed=SEED;
const rnd=()=>(seed=Math.imul(seed^seed>>>15,2246822519)+1013904223>>>0)/2**32;
const R=(a,b)=>a+(b-a)*rnd();                       // 一様乱数
const pick=a=>a[rnd()*a.length|0];                   // 配列から1つ
const J=(n,f)=>{for(let i=0;i<n;i++)f(i,n)};          // 回数ループ
const mix=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>min(b,max(a,x));
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}; // smoothstep

// ---- 2D値ノイズ / fbm（地形・配置密度） ----
const h2=(x,z)=>{let n=sin(x*127.1+z*311.7)*43758.5453;return n-floor(n)};
const n2=(x,z)=>{let i=floor(x),k=floor(z),u=ss(0,1,x-i),v=ss(0,1,z-k);
  return mix(mix(h2(i,k),h2(i+1,k),u),mix(h2(i,k+1),h2(i+1,k+1),u),v)};
const fb=(x,z)=>n2(x,z)*.5+n2(x*2.1+9,z*2.1)*.27+n2(x*4.3,z*4.3+5)*.15+n2(x*9,z*9)*.08;

// ---- OKLCH → 線形sRGB ----
const lch=(L,c,H)=>{H*=PI/180;let a=c*cos(H),b=c*sin(H),
  l=(L+.3963*a+.2158*b)**3,m=(L-.1056*a-.0639*b)**3,s=(L-.0895*a-1.2915*b)**3;
  return[4.0767*l-3.3077*m+.2310*s,-1.2684*l+2.6098*m-.3413*s,-.0042*l-.7034*m+1.7076*s].map(v=>max(v,.001))};

// ---- 3x4 行列（列優先, 回転はY→X→Z） ----
const trs=(x,y,z,ry=0,rx=0,rz=0,X=1,Y=1,Z=1)=>{let a=cos(ry),b=sin(ry),c=cos(rx),d=sin(rx),e=cos(rz),f=sin(rz);
  return[(a*e+b*d*f)*X,c*f*X,(a*d*f-b*e)*X,(b*d*e-a*f)*Y,c*e*Y,(b*f+a*d*e)*Y,b*c*Z,-d*Z,a*c*Z,x,y,z]};
const mul=(A,B)=>{let r=[];J(4,j=>J(3,i=>r.push(A[i]*B[j*3]+A[i+3]*B[j*3+1]+A[i+6]*B[j*3+2]+(j>2?A[i+9]:0))));return r};
let C=trs(0,0,0);                                    // 現在の座標系
const T=(x,y,z,ry,f,s=1,rx=0,rz=0)=>{let o=C;C=mul(C,trs(x,y,z,ry,rx,rz,s,s,s));f();C=o}; // 入れ子の座標系

// ---- 部品（メッシュ）登録 ----
// parts[k]=[頂点配列(x,y,z,nx,ny,nz,a…), 索引配列, 面取り(m), 影を落とすか]
const parts=[], inst=[];
const reg=(V,I,b=0,sh=1)=>(inst.push([]),parts.push([V,I,b,sh])-1);
// 三角形スープ（点 [x,y,z,a] の並び）→ 折れ角 cr より滑らかな所だけ法線を平均した索引メッシュ
const mk=(S,cr=.6,b=0,sh=1)=>{let F=[],M=new Map,V=[],I=[],D=new Map,q=3e4/S.reduce((m,p)=>max(m,abs(p[0]),abs(p[1]),abs(p[2])),7),
  key=p=>((round(p[0]*q)+32768)*65536+round(p[1]*q)+32768)*65536+round(p[2]*q)+32768;  // 位置を48bitの数に詰めた鍵
  for(let i=0;i<S.length;i+=3){let[p,q,r]=S.slice(i,i+3),a=q.map((v,j)=>v-p[j]),c=r.map((v,j)=>v-p[j]),
    n=[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]],l=hypot(...n)||1;n[3]=l;F.push(n);J(3,j=>n[j]/=l);
    if(l>1e-12)J(3,j=>{let k=key(S[i+j]),m=M.get(k);m?m.push(n):M.set(k,[n])})}
  S.map((p,i)=>{let f=F[i/3|0],n=[0,0,0];if(f[3]<1e-12)return;M.get(key(p)).map(g=>{if(f[0]*g[0]+f[1]*g[1]+f[2]*g[2]>cr)J(3,j=>n[j]+=g[j]*g[3])});
    let l=hypot(...n)||1,k=key(p)*16+((p[3]||0)*15|0),o;if(cr>0)k+=''+n.map(v=>v/l*50|0);o=D.get(k);
    if(o==null)D.set(k,o=V.push(p[0],p[1],p[2],n[0]/l,n[1]/l,n[2]/l,p[3]||0)/7-1);I.push(o)});
  return reg(V,I,b,sh)};
// 媒介変数曲面 f(u,v)->[x,y,z,a?] を nu×nv の格子でスープ化（掃引・回転体・布の共通基盤）
const grid=(U,V,f)=>{let S=[],g=[];J(U+1,i=>J(V+1,j=>g.push(f(i/U,j/V))));
  J(U,i=>J(V,j=>{let k=i*(V+1)+j,a=g[k],b=g[k+1],c=g[k+V+2],d=g[k+V+1];S.push(a,b,c,a,c,d)}));return S};
// 回転体: 輪郭 [r,y, r,y, ...]
const lathe=(p,n=16,cr=.6)=>mk(grid(p.length/2-1,n,(u,v)=>{let i=round(u*(p.length/2-1))*2;return[p[i]*sin(v*2*PI),p[i+1],p[i]*cos(v*2*PI),u]}),cr);
// 曲線掃引: pt(u)->[x,y,z], rad(u,角)->半径
const memo=f=>{let k,v;return u=>u===k?v:v=f(k=u)};   // 同じ u の再計算を省く
const tube=(U,V,pt,rad)=>{let F=memo(u=>[pt(u),pt(u+.01)]);return grid(U,V,(u,v)=>{let[p,q]=F(u),d=q.map((x,i)=>x-p[i]),l=hypot(...d)||1;d=d.map(x=>x/l);
  let a=abs(d[1])>.9?[1,0,0]:[0,1,0],s=[a[1]*d[2]-a[2]*d[1],a[2]*d[0]-a[0]*d[2],a[0]*d[1]-a[1]*d[0]],k=hypot(...s);s=s.map(x=>x/k);
  let t=[d[1]*s[2]-d[2]*s[1],d[2]*s[0]-d[0]*s[2],d[0]*s[1]-d[1]*s[0]],w=v*2*PI,r=rad(u,w),c=cos(w)*r,e=sin(w)*r;
  return[p[0]+s[0]*c+t[0]*e,p[1]+s[1]*c+t[1]*e,p[2]+s[2]*c+t[2]*e,u]})};
// 陰関数（距離場）→メッシュ（Surface Nets, 4セル塊で空き領域を飛ばす）。有機形状（姫・彫像）専用。
let mA=0;                                            // 距離関数が書く頂点マスク（唇など）
const blob=(f,X,Y,Z,x,y,z,s)=>{let nx=ceil((x-X)/s)+1,ny=ceil((y-Y)/s)+1,nz=ceil((z-Z)/s)+1,F=new F32(nx*ny*nz).fill(1e9),
  c={},A=[],V=[],I=[],at=(i,j,k)=>i+nx*(j+ny*k),val=(i,j,k)=>{let q=at(i,j,k);return F[q]>1e8?F[q]=f(X+i*s,Y+j*s,Z+k*s):F[q]};
  for(let K=0;K<nz-1;K+=4)for(let E=0;E<ny-1;E+=4)for(let B=0;B<nx-1;B+=4)if(abs(f(X+(B+2)*s,Y+(E+2)*s,Z+(K+2)*s))<s*5)
    for(let k=K;k<min(K+4,nz-1);k++)for(let j=E;j<min(E+4,ny-1);j++)for(let i=B;i<min(B+4,nx-1);i++){
      let v=[],p=[0,0,0],n=0;J(8,q=>v[q]=val(i+(q&1),j+(q>>1&1),k+(q>>2)));
      J(8,q=>J(3,a=>{let r=q|1<<a;if(r>q&&v[q]<0!=v[r]<0){let t=v[q]/(v[q]-v[r]);J(3,b=>p[b]+=(q>>b&1)+(b==a?t:0));n++}}));
      if(n){p=[X+(i+p[0]/n)*s,Y+(j+p[1]/n)*s,Z+(k+p[2]/n)*s];let g=[0,1,2].map(a=>{let q=[...p];q[a]+=s*.7;return f(...q)}),l=f(...p);g=g.map(v=>v-l);l=hypot(...g)||1;
        c[at(i,j,k)]=V.push(...p,g[0]/l,g[1]/l,g[2]/l,mA)/7-1;A.push([i,j,k])}}
  A.map(([i,j,k])=>[[1,0,0],[0,1,0],[0,0,1]].map((e,a)=>{let u=val(i,j,k)<0,w=val(i+e[0],j+e[1],k+e[2])<0;if(u!=w){
    let o=[[0,1,0,0,0,1],[0,0,1,1,0,0],[1,0,0,0,1,0]][a],q=(x,y)=>c[at(i-o[0]*x-o[3]*y,j-o[1]*x-o[4]*y,k-o[2]*x-o[5]*y)],h=[q(0,0),q(1,0),q(1,1),q(0,1)];
    if(!h.includes(undefined))I.push(h[0],h[u?1:3],h[2],h[0],h[2],h[u?3:1])}}));
  return reg(V,I)};
// 距離場の部品
const smin=(a,b,k)=>{let h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k/4};
const cap=(x,y,z,a,b,r,q=r)=>{let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],X=x-a[0],Y=y-a[1],Z=z-a[2],
  h=clamp((X*d[0]+Y*d[1]+Z*d[2])/(d[0]**2+d[1]**2+d[2]**2));return hypot(X-d[0]*h,Y-d[1]*h,Z-d[2]*h)-mix(r,q,h)};
const ell=(x,y,z,a,b,c,A,B,D)=>{x-=a;y-=b;z-=c;let k=hypot(x/A,y/B,z/D),g=hypot(x/A/A,y/B/B,z/D/D);return k<.01?-min(A,B,D):k*(k-1)/g};

// ---- インスタンス配置 ----
// 材質 m: 数値=パレット番号, 配列=[材質型,L,C,H,ばらつき]
let own=0, glow=0, base=0, hero=0;                            // 所属する構造物ID / 発光・模様の係数 / 建物の足元高さ
const P=(k,m,x=0,y=0,z=0,X=1,Y=X,Z=X,ry,rx,rz)=>{let q=m.length?m:PAL[m],v=(rnd()-.5)*(q[4]||0);
  inst[k==CN&&m==21?PN:k==BU&&X+Y>5?k=CR:k].push([...mul(C,trs(x,y,z,ry,rx,rz,X,Y,Z)),...lch(q[1]+v,q[2]*(1+v*2),q[3]+v*60),q[0],own,rnd(),k==CR||glow,base,hero])};
// 箱（底面中心基準）。w,h,d=幅,高さ,奥行。最頻出なので短い名前にする
const B=(x,y,z,w,h,d,m,ry,rx,rz)=>P(BB,m,x,y+h/2,z,w,h,d,ry,rx,rz);
// 棒: a→b を結ぶ円柱（枝・索・手すり・梁）
const rod=(a,b,r,m,k=CY)=>{let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d);
  P(k,m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r*2,l,r*2,atan2(d[0],d[2]),acos(clamp(d[1]/l,-1,1)))};
// たるんだ索: 各分割点で f(x,y,z,i) を呼べる（洗濯物・旗・電飾）
const rope=(a,b,s,n,r,m,f)=>{let p=i=>[0,1,2].map(j=>mix(a[j],b[j],i/n)-(j==1)*s*4*(i/n)*(1-i/n));J(n,i=>{rod(p(i),p(i+1),r,m);f&&i&&f(...p(i),i)})};

// ---- 意味マップ: 構造物は必ず S() 経由で置く → 登録漏れが構造的に起きない ----
const SEM=[], cnt={}, fdoor=[],                    // fdoor: 扉の1.2m前の点（ここへ小物と街灯を置かない）
  r2=v=>round(v*100)/100;
const W3=(x,y,z)=>[0,1,2].map(i=>r2(C[i]*x+C[i+3]*y+C[i+6]*z+C[i+9]));
// 型ごとの既定: [当たり判定, 可動(種類,軸,量), 反応, 反応点の高さ比]
const TY={door:['box',['door',[0,1,0],95],'open',.45],window:['box',0,'light',.5],lamp:['cylinder',0,'light',.85],
  water:['cylinder',0,'splash',1],tree:['cylinder',0,'rustle',.6],tower:['box',0,'ring',.8],character:['cylinder',0,'greet',.8]};
// 目印になる物には番号でなく名前を与える
const NM={water1:'fountain',tower1:'clocktower',building1:'theatre',building2:'cityhall',water2:'trough',building3:'castle',building4:'cathedral',water3:'river',bridge1:'oldbridge',character1:'princess'};
// S(型, x,y,z(足元中心), ry, 幅,高さ,奥行, 中身, 可動, 反応)
const S=(ty,x,y,z,ry,w,h,d,f,mv,ia)=>T(x,y,z,ry,()=>{if((!ty||ty=='lamp')&&fdoor.some(o=>hypot(o[0]-C[9],o[2]-C[11])<w/2+.7&&C[10]<o[1]+1))return;let o=own,b=base,t=TY[ty||='prop']||['box'],p=W3(0,h/2,0),n=o?SEM[o-1].id+'/'+ty:ty,g=hypot(C[0],C[1],C[2]),
    a=r2(atan2(-C[2],C[0]));cnt[n]=(cnt[n]||0)+1;mv=mv||t[1];ia=ia||t[2];w=r2(w*g);h=r2(h*g);d=r2(d*g);
  own=SEM.push({id:NM[n+=cnt[n]]||n,type:ty,position:p,bounds:[w,h,d],rotationY:a,
    movable:mv?{kind:mv[0],axis:mv[1],pivot:mv[0]=='door'?W3(-w/2/g,h/2/g,0):p,amount:mv[2]}:null,
    interact:ia?{point:W3(0,h/g*(t[3]||.5),d/2/g),reaction:ia}:null,
    collision:{shape:t[0],center:p,size:t[0]=='box'?[w,h,d]:[max(w,d)/2,h]}});
  if(!o)base=C[10];
  f&&f();own=o;base=b});
