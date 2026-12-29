// ============================================================
// weather : 時計塔の金属だけに、6層の古びを起動時に焼く
//   1) 塔の金属の実体に通し番号を振る  2) 面ごとの展開図を1枚に詰める  3) 深度図96方向で遮蔽を測る  4) 6層を重ねて焼く
// ============================================================
let AT=matchMedia('(pointer:coarse)').matches?2048:4096,ND=4;       // 展開図の1辺（指で触る端末は半分） / 遮蔽を測る方向 ×16
/*DEV*/const QS=(k,d)=>+(location.search.match(k+'=([\\d.]+)')||[0,d])[1];AT=QS('s',AT);ND=QS('d',ND);/*END*/
let AD=6/AT;                                                      // 1テクセルの実寸(m)。収まる最小値を探す
let NW=0,TW,TB,WA,WM,tdraw=[],DY;
// 色はすべて OKLCH で宣言する
const WC=[[.30,.022,275],[.38,.028,262],[.54,.024,250],[.40,.088,48],[.30,.055,42],[.62,.070,168],[.52,.075,185],[.40,.062,45],[.80,.028,120],   // 0-8 塗膜 褪せ 鋼 赤錆 濃錆 緑青 青緑青 地銅 水垢
  [.62,.098,76],[.50,.080,68],[.42,.075,45],[.36,.062,50],[.42,.050,150],[.78,.105,70],[.86,.115,92],[.20,.030,292],[.58,.034,80]].flatMap(c=>lch(...c));  // 9 曇り金 10 褐金 11 箔の下地 12 鐘の皮膜 13 鐘の緑 14 磨かれた青銅 15 光る金 16 汚れ 17 埃
// 折れ目の辺（法線が40度以上変わる所）を集める
const crease=k=>{let[V,I]=parts[k],M=new Map,r=[],v=i=>[V[i*7],V[i*7+1],V[i*7+2]],K=p=>p.map(x=>round(x*2e3)).join();
  for(let i=0;i<I.length;i+=3){let q=[v(I[i]),v(I[i+1]),v(I[i+2])],n=cross(add(q[1],q[0],-1),add(q[2],q[0],-1));if(hypot(...n)<1e-7)continue;n=nrm(n);
    J(3,j=>{let a=q[j],b=q[(j+1)%3],x=K(a),y=K(b),z=x<y?x+'|'+y:y+'|'+x,m=M.get(z);if(!m)M.set(z,[n,a,b]);else{if(dot(m[0],n)<.76)r.push(...a,...b);m[1]=0}})}M.forEach(m=>m[1]&&hypot(...add(m[1],m[2],-1))>.01&&r.push(...m[1],...m[2]));return r};   // 1枚の面だけが使う辺（鐘の口）も角として扱う
// 塔の範囲を、深度図1組で覆える大きさの塊に分ける [中心, 半径]
const CLU=[...[0,1,2,3].map(i=>{let a=i*PI/2;return[[TWX+sin(a)*3.8,20,TWZ+cos(a)*3.8],3]}),[[TWX,25.4,TWZ],2.2],[[TWX,35.6,TWZ],8.4],...[0,1,2,3].map(i=>{let a=i*PI/2;return[[TWX+cos(a)*1.4+sin(a)*3.7,3,TWZ-sin(a)*1.4+cos(a)*3.7],1.9]})];
const sizeOf=k=>{let V=parts[k][0],lo=[9,9,9],hi=[-9,-9,-9];J(V.length/7,i=>J(3,a=>{lo[a]=min(lo[a],V[i*7+a]);hi[a]=max(hi[a],V[i*7+a])}));return[lo,hi]};
// 番号: 箱型は -(i), 輪は -(i+.5)
const tag=(L,k,i)=>L.map(a=>{if(a[15]==5){a[18]=-(++i+(k==RG?.5:0))}})&&i;
const wear=(n0,S0_)=>{
  const tower=inst.map((L,k)=>L.slice(n0[k][0],n0[k][1])),dy=DY.map(L=>L.filter(a=>a[15]==5));let all=[],id=0;
  // 通し番号は tag() と同じ順
  const reg_=(Ls,dyn)=>Ls.map((L,k)=>L.map(a=>{if(a[15]!=5)return;id++;let c=0,b=9;CLU.map(([o,r],i)=>{let d=hypot(a[9]-o[0],a[10]-o[1],a[11]-o[2])/r;if(d<b)b=d,c=i});all.push({a,k,id,c,dyn})}));
  reg_(tower,0);reg_(dy,1);
  // 展開図の大きさ → 棚詰め。1枚に収まる最も細かいテクセルを探す
  let ch,box={},tb,x,y,rh,used;const pad=4;do{ch=[];AD*=1.02;for(const t of all){const{a,k}=t,[lo,hi]=box[k]??=sizeOf(k),l=[0,3,6].map(j=>hypot(a[j],a[j+1],a[j+2])),D=AD*(t.c==5?k==CY?2.6:1.4:t.c>5?1.3:1);
    J(k==RG?8:6,f=>{let u0,u1,v0,v1,su,sv;if(k==RG){if(t.c<4&&f&1)return;u0=0;u1=PI/2;v0=.44;v1=.555;su=.5*l[0];sv=l[0]}
      else{let x=f>>1,p=(x+1)%3,q=(x+2)%3;if(t.c<4&&!t.dyn&&f==5)return;u0=lo[p];u1=hi[p];v0=lo[q];v1=hi[q];su=l[p];sv=l[q]}
      const w=max(3,ceil((u1-u0)*su/D)+1),h=max(3,ceil((v1-v0)*sv/D)+1);ch.push({i:t.id,f,w,h,u0,u1,v0,v1,c:t.c})})}
  ch.sort((a,b)=>b.h-a.h);x=y=rh=used=0;tb=new F32(8*(id+1)*4);
  for(const c of ch){if(x+c.w+pad>AT){x=0;y+=rh;rh=0}rh=max(rh,c.h+pad);c.x=x;c.y=y;x+=c.w+pad;used+=c.w*c.h;
    const o=(c.i*8+c.f)*4,sx=(c.w-1)/(c.u1-c.u0),sy=(c.h-1)/(c.v1-c.v0);tb[o]=c.x+pad/2+.5-c.u0*sx;tb[o+1]=c.y+pad/2+.5-c.v0*sy;tb[o+2]=sx;tb[o+3]=sy}}while(y+rh>AT||ch.some(c=>c.w+pad>AT));
  /*DEV*/wear.use=[];ch.map(c=>wear.use[c.c]=(wear.use[c.c]||0)+c.w*c.h/AT/AT);wear.use=wear.use.map(v=>+v.toFixed(3));wear.big=ch.slice(0,4);/*END*/
  wear.info={n:id,charts:ch.length,used:used/AT/AT,mm:AD*1e3};
  TW=g.createTexture();TW.T=3553;g.bindTexture(3553,TW);g.texStorage2D(3553,1,34836,8,id+1);g.texSubImage2D(3553,0,0,0,8,id+1,6408,5126,tb);[10241,10240].map(k=>g.texParameteri(3553,k,9728));
  WA=fbo(AT,AT,[tex(AT,AT,34842)]);WM=fbo(AT,AT,[tex(AT,AT,32856,0,3),tex(AT,AT,32856,0,3)]);
  // 塊ごとの描画リスト（塔だけ・金属だけ）
  const keep=[draws,dd],occ=CLU.map(([o,r])=>up_(tower.map((L,k)=>L.concat(DY[k]||[]).filter(a=>hypot(a[9]-o[0],a[10]-o[1],a[11]-o[2])<r*2.5+hypot(a[0],a[4],a[8])/2)))),lists=CLU.map((_,c)=>{const L=parts.map(()=>[]);all.map(t=>t.c==c&&L[t.k].push(t.a));return up_(L)}),sh=layers(2048,16);
  const each=(Ls,o)=>Ls.map(([A,c,n,,,pt])=>{const k=parts.indexOf(pt),e=box[k];const cr=pt.cr??=crease(k);J(k==RG?8:6,f=>{const p=((f>>1)+1)%3,q=(p+1)%3,b=k==RG?[0,.44,PI/2,.555]:[e[0][p],e[0][q],e[1][p],e[1][q]];pbake({...o,uK:1,uF:f,uH0:[(b[0]+b[2])/2,(b[1]+b[3])/2,4/(b[2]-b[0]),4/(b[3]-b[1])],uB:pt[2],uS1:cr.length/6,uG:cr.length?cr:[0,0,0],uV1:k==RG?[.1,.1,.1]:e[1].map((v,i)=>v-e[0][i])});g.bindVertexArray(A);g.drawElementsInstanced(4,c,5125,0,n)})});
  const o0={uS:S0,uE:[0,0,0],uT:t,uM,uTw:2,uV:M4I,uAT:AT};
  on(WA);g.disable(2929);g.clearBufferfv(6144,0,[0,0,0,0]);
  /*DEV*/const ck=n=>{let e=g.getError();e&&!wear.e&&(wear.e=n+' '+e)};ck('init');/*END*/CLU.map(([o,r],c)=>J(ND,b=>{const Ms=[],Ls=[];draws=occ[c];dd=[];
    J(16,i=>{const j=b*16+i,y=1-(j+.5)/(ND*8),a=j*2.399963,s=sqrt(1-y*y),d=[cos(a)*s,y,sin(a)*s],M=orth(o,d,r*1.08,60);Ls.push(...d);Ms.push(...M);depth(sh.f[i],2048,M,o0)});/*DEV*/ck('depth'+c+b);/*END*/
    on(WA);g.disable(2929);g.enable(3042);g.blendFunc(1,1);bindT([WA.none??=tex(1,1,34842),sh,TW]);each(lists[c],{...o0,uZ:1,uX:r,uN:Ms,uI:Ls,uA:1,g0:0});g.disable(3042);/*DEV*/ck('ao'+c+b)/*END*/}));
  wear.bake=Y=>{on(WM);g.disable(2929);g.clearBufferfv(6144,0,[.4,.35,.3,.5]);g.clearBufferfv(6144,1,[.5,.5,.5,1]);bindT([WA.t[0],sh,TW]);lists.map(L=>each(L,{...o0,uZ:2,uY:Y,uC:WC,uA:1,g0:0}));WM.t.map(t=>{g.bindTexture(3553,t);g.generateMipmap(3553)})};
  wear.bake(63);[draws,dd]=keep};
const M4I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const reseed=()=>seed=4321;                                   // 撮影の前後比較で、反射光の抽選を揃える
