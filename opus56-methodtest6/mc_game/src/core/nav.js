// 歩く所の地図。密度場を 0.7 m の升で読み、縦の列ごとに「立てる床の高さ」を並べて持つ。
// 見た目の網は読まない。床の高さは列の中で場が 0 になる所そのもの（F.ground と同じ点）なので、粗いのは横の並びだけ。
// 箱の外の野原（中心から 17 m まで）も同じ升の続きとして持つので、丘の中と外を区別せずに道を探せる。
import {ground} from '../game/layout.js';import {density,gradient,contact} from './bodies.js';
const K=8,UP=1.05,DOWN=3,OUT=17;                   // 1 列に床は 8 枚まで。上へ跳べる高さ、飛び降りられる高さ、野原の広さ
const nn=[0,1,0],cc=[0,0,0],DX=[1,-1,0,0,1,1,-1,-1],DZ=[0,0,1,-1,1,-1,1,-1];
// 体は球 2 つ。足もとの面から r だけ浮かせた所に下の球、その上に頭の球（斜面でも、下の球は面にぴったり乗る）
export function bodyBalls(x,y,z,n,r,H,out){out[0]=x+n[0]*r;out[1]=y+n[1]*r;out[2]=z+n[2]*r;out[3]=out[0];out[4]=out[1]+Math.max(0,H-2*r);out[5]=out[2];return out}
const BB=new Float64Array(6);
// (x,z) の列で、y より下 depth m までの最初の床。無い時や y が土の中の時は null。箱の外は野原の高さ。
// 場は縦の列の中では折れ線なので、格子の段を下へたどって符号が変わる段を内分すれば、飛び越しなしに正確な高さが出る
export function floorAt(F,x,y,z,depth=1.2){
  const{h,n,s,d}=F;
  if(x>F.ox&&z>F.oz&&x<F.ox+F.size&&z<F.oz+F.size){
    const u=(x-F.ox)/h,w=(z-F.oz)/h,xi=Math.min(n-1,u|0),zi=Math.min(n-1,w|0),a=u-xi,b=w-zi,q=xi+s*s*zi,o=q+s*s;
    const at=j=>{const i=j*s,p=d[q+i]+(d[q+i+1]-d[q+i])*a;return p+(d[o+i]+(d[o+i+1]-d[o+i])*a-p)*b};
    let v=Math.min(n,(y-F.oy)/h);if(v<=0)return null;const e=(y-depth-F.oy)/h;let j=Math.min(n-1,Math.floor(v)),pv=v===j?at(j):at(j)+(at(j+1)-at(j))*(v-j),pj=v;if(pv>=0)return null;if(v===j)j--;
    for(;j>=0;j--){const c=at(j);if(c>=0){const g=j+(pj-j)*c/(c-pv);return g>=e?F.oy+g*h:null}if(j<=e)return null;pv=c;pj=j}
    return null}
  const g=ground(x,z);return g<=y&&g>=y-depth?g:null}

export class Nav{
  constructor(F,{n=32,radius=.38,height=.95,blocks=[]}={}){
    this.F=F;this.blocks=blocks; // blocks：土でない柱（木の幹など）[{x,z,r,y0,y1}]。道はこれをよける
    this.c=F.size/n;this.r=radius;this.H=height;
    const pad=Math.ceil((OUT-F.size/2)/this.c);this.w=n+pad*2;this.x0=F.ox-pad*this.c;this.z0=F.oz-pad*this.c;this.cx=F.ox+F.size/2;this.cz=F.oz+F.size/2;
    const N=this.w*this.w;this.cnt=new Uint8Array(N);this.fy=new Float32Array(N*K);
    this.gs=new Float32Array(N*K);this.from=new Int32Array(N*K);this.mark=new Uint32Array(N*K);this.shut=new Uint32Array(N*K);this.run=0;
    this.heap=new Int32Array(1<<16);this.key=new Float32Array(1<<16);this.hn=0;this.col=new Float32Array(F.s);this.old=new Float32Array(K);
    for(let k=0;k<this.w;k++)for(let i=0;i<this.w;i++)this.scan(i,k)}
  px(i){return this.x0+(i+.5)*this.c}
  pz(k){return this.z0+(k+.5)*this.c}
  // 体が入るか。足もと (x,y,z)。slack だけのめり込みは許す（土はふわふわなので）
  fits(x,y,z,slack=.03){
    for(const b of this.blocks)if(y>b.y0-this.H&&y<b.y1&&(x-b.x)**2+(z-b.z)**2<(b.r+this.r*.8)**2)return false;
    const F=this.F,r=this.r-slack;gradient(F,x,y,z,nn,.3);if(nn[1]<.4)return false;
    bodyBalls(x,y,z,nn,this.r,this.H,BB);
    // 下の球は床に乗っているので、床の側ではなく横と上の壁だけを見る
    const a=contact(F,BB[0],BB[1]+slack,BB[2],r,cc);if(a>0&&(cc[1]<.55||a>.12))return false;
    return contact(F,BB[3],BB[4]+slack,BB[5],r,cc)<=0||cc[1]>.55}
  // y0〜y1 の外の床は、掘っても変わらないので前の答えを使う
  scan(i,k,y0=-1e9,y1=1e9){
    const F=this.F,x=this.px(i),z=this.pz(k),c=i+k*this.w,b=c*K;let m=0;
    if(Math.hypot(x-this.cx,z-this.cz)>OUT){this.cnt[c]=0;return}
    if(!(x>F.ox&&z>F.oz&&x<F.ox+F.size&&z<F.oz+F.size)){this.fy[b]=ground(x,z);this.cnt[c]=1;return}
    // 縦の列の値を先に作り、空気から土へ変わる所を上から順に拾う（列の中では場は折れ線なので、内分点が正確な高さ）
    const{d,s,h,n}=F,u=(x-F.ox)/h,w=(z-F.oz)/h,xi=Math.min(n-1,u|0),zi=Math.min(n-1,w|0),fu=u-xi,fw=w-zi,C=this.col,ss=s*s;
    for(let y=0,q=xi+ss*zi;y<s;y++,q+=s){const p=d[q]+(d[q+1]-d[q])*fu,o=d[q+ss]+(d[q+ss+1]-d[q+ss])*fu;C[y]=p+(o-p)*fw}
    const O=this.old,on=this.cnt[c];for(let q=0;q<on;q++)O[q]=this.fy[b+q];
    for(let y=s-2;y>=0&&m<K;y--)if(C[y]>=0&&C[y+1]<0){const Y=F.oy+(y+C[y]/(C[y]-C[y+1]))*h;let ok=false;if(Y<y0||Y>y1){const f=Math.fround(Y);for(let q=0;q<on;q++)if(O[q]===f)ok=true}else ok=this.fits(x,Y,z);if(ok)this.fy[b+m++]=Y}
    this.cnt[c]=m}
  // 掘った格子の範囲 b（F.dig の戻り値）のまわりの列だけ見直す
  update(b){const F=this.F,m=this.r*2+.2,c=this.c,f=(v,o)=>Math.max(0,Math.min(this.w-1,Math.floor((v-o)/c)));
    const i0=f(F.ox+b[0]*F.h-m,this.x0),i1=f(F.ox+b[3]*F.h+m,this.x0),k0=f(F.oz+b[2]*F.h-m,this.z0),k1=f(F.oz+b[5]*F.h+m,this.z0);
    for(let k=k0;k<=k1;k++)for(let i=i0;i<=i1;i++)this.scan(i,k,F.oy+b[1]*F.h-this.H-.4,F.oy+b[4]*F.h+.35);return(i1-i0+1)*(k1-k0+1)}
  // その足もとに立てるか（床から 0.25 m 以内）
  walkable(x,y,z){if(Math.hypot(x-this.cx,z-this.cz)>OUT)return false;const g=floorAt(this.F,x,y+.25,z,.5);return g!==null&&this.fits(x,g,z)}
  node(id,out=[0,0,0]){const c=(id/K)|0;out[0]=this.px(c%this.w);out[1]=this.fy[id];out[2]=this.pz((c/this.w)|0);return out}
  // 一番近い升の番号。無ければ −1
  nearId(x,y,z,see=false){
    const ci=Math.floor((x-this.x0)/this.c),ck=Math.floor((z-this.z0)/this.c);let best=-1,bd=1e9;
    for(let R=0;R<this.w;R++){if(best>=0&&(R-1)*this.c>Math.sqrt(bd))break;
      for(let k=ck-R;k<=ck+R;k++)for(let i=ci-R;i<=ci+R;i++){if(Math.max(Math.abs(i-ci),Math.abs(k-ck))!==R||i<0||k<0||i>=this.w||k>=this.w)continue;
        const c=i+k*this.w,X=this.px(i)-x,Z=this.pz(k)-z;for(let q=0;q<this.cnt[c];q++){const Y=this.fy[c*K+q]-y;let e=X*X+Y*Y+Z*Z;
          if(e<bd){if(see&&R<3&&!this.open(x,y+.5,z,x+X,y+Y+.5,z+Z))e+=4;if(e<bd){bd=e;best=c*K+q}}}}}
    return best}
  nearest(x,y,z){const id=this.nearId(x,y,z);return id<0?null:this.node(id)}
  // 2 点の間が空いているか（体の中ほどの高さで見る）
  open(ax,ay,az,bx,by,bz,m=.2){const l=Math.hypot(bx-ax,by-ay,bz-az),n=Math.ceil(l/.2);for(let i=0;i<=n;i++){const t=n?i/n:0;if(density(this.F,ax+(bx-ax)*t,ay+(by-ay)*t,az+(bz-az)*t)>-m)return false}return true}
  // 隣の升へ行けるか。上がる時は先に真上へ、降りる時は先に横へ動くと考えて、角の所が空いているかを見る
  edge(ax,ay,az,bx,by,bz,diag){
    const dy=by-ay;if(dy>UP*(diag?1.3:1)||dy<-DOWN)return false;const F=this.F,W=-.3,top=Math.max(ay,by)+.52,mx=(ax+bx)/2,mz=(az+bz)/2;
    if(density(F,mx,top,mz)>W)return false;
    if(dy>.45||dy<-.45){ // 低い方の列の真上が、高い方の高さまで体の幅だけ空いていること（間に土の棚や天井が無い）
      const x=dy>0?ax:bx,z=dy>0?az:bz,lo=dy>0?ay:by,g=floorAt(F,x,top,z,top-lo+.2);if(g===null||g>lo+.1)return false;for(let y=top;y>lo+.5;y-=.4)if(density(F,x,y,z)>W)return false}
    if(Math.abs(dy)>.9){const k=dy>0?.2:.8;return density(F,ax+(bx-ax)*k,top,az+(bz-az)*k)<W}
    return true}
  // まっすぐ歩けるか。床を 0.15 m ずつたどる（上りは約 58 度、下りは約 66 度まで。歩く体の決まりより少し厳しくしておく）
  line(ax,ay,az,bx,by,bz){
    const l=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(l/.15)),st=l/n;let y=ay;
    for(let i=1;i<=n;i++){const x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n,up=st*1.6+.03,g=floorAt(this.F,x,y+up,z,up+st*2.2+.08);if(g===null)return false;y=g;if(i<n&&!this.fits(x,y,z))return false}
    return Math.abs(y-by)<.15}
  hpush(id,f){let i=this.hn++;const H=this.heap,Q=this.key;while(i>0){const p=(i-1)>>1;if(Q[p]<=f)break;H[i]=H[p];Q[i]=Q[p];i=p}H[i]=id;Q[i]=f}
  hpop(){const H=this.heap,Q=this.key,r=H[0],n=--this.hn,id=H[n],f=Q[n];let i=0;for(;;){let c=i*2+1;if(c>=n)break;if(c+1<n&&Q[c+1]<Q[c])c++;if(Q[c]>=f)break;H[i]=H[c];Q[i]=Q[c];i=c}H[i]=id;Q[i]=f;return r}
  // 道。戻り値 {pts, reached, end, hop}。hop[i] は pts[i] へ行くのに跳ぶ（飛び降りる）か
  path(a,b){
    const none={pts:[[...a]],hop:[false],reached:false,end:[...a]},s=this.nearId(a[0],a[1],a[2],true);if(s<0)return none;
    const [bx,by,bz]=b,stand=this.walkable(bx,by,bz),goal=this.nearId(bx,by,bz,stand);if(goal<0)return none;
    const run=++this.run,{gs,from,mark,shut,w,cnt,fy,c}=this,P=[0,0,0],Q=[0,0,0];this.hn=0;this.node(goal,Q);const gx=Q[0],gy=Q[1],gz=Q[2];
    const hh=(x,y,z)=>Math.sqrt((x-gx)**2+(y-gy)**2+(z-gz)**2);
    gs[s]=0;from[s]=-1;mark[s]=run;this.node(s,P);this.hpush(s,hh(...P));let best=s,bd=1e9,found=false;this.seen=0;
    while(this.hn){const id=this.hpop();if(shut[id]===run)continue;shut[id]=run;this.seen++;this.node(id,P);const[x,y,z]=P,e=(x-bx)**2+(y-by)**2+(z-bz)**2;
      if(id===goal){best=id;found=true;break}if(e<bd){bd=e;best=id}
      const ci=((id/K)|0)%w,ck=(((id/K)|0)/w)|0;
      for(let q=0;q<8;q++){const i=ci+DX[q],k=ck+DZ[q];if(i<0||k<0||i>=w||k>=w)continue;const o=i+k*w,X=x+DX[q]*c,Z=z+DZ[q]*c;
        for(let m=0;m<cnt[o];m++){const t=o*K+m;if(shut[t]===run)continue;const Y=fy[t],dy=Y-y,l=Math.sqrt((q>3?2:1)*c*c+dy*dy);
          const g=gs[id]+l+(dy>.8?dy*1.2:dy<-.9?-dy*.5:0);if(mark[t]===run&&g>=gs[t])continue;if(!this.edge(x,y,z,X,Y,Z,q>3))continue;
          mark[t]=run;gs[t]=g;from[t]=id;if(this.hn<65000)this.hpush(t,g+hh(X,Y,Z))}}}
    const raw=[];for(let id=best;id>=0;id=from[id])raw.push(this.node(id));raw.reverse();
    // 両はしを、実際の足もとと目的地に付けかえる
    const f0=floorAt(this.F,a[0],a[1]+.4,a[2],3),st=[a[0],f0===null?a[1]:f0,a[2]];
    if(raw.length>1&&this.line(...st,...raw[1]))raw[0]=st;else raw.unshift(st);
    const reached=found&&stand;if(reached){const g=[bx,floorAt(this.F,bx,by+.25,bz,.5),bz],L=raw.length;if(L>1&&this.line(...raw[L-2],...g))raw[L-1]=g;else raw.push(g)}
    // 見通せる点をまとめる
    const pts=[raw[0]],hop=[false];let i=0;while(i<raw.length-1){let j=i+1,ok=this.line(...raw[i],...raw[j]);
      if(ok){let step=1;while(j+step<raw.length&&this.line(...raw[i],...raw[j+step])){j+=step;step*=2}while(step>1){step>>=1;if(j+step<raw.length&&this.line(...raw[i],...raw[j+step]))j+=step}}
      pts.push(raw[j]);hop.push(!ok);i=j}
    return{pts,hop,reached,end:[...pts[pts.length-1]]}}
}

// 歩く体の動かし方。pos は足もと（書きかえる）、delta は動きたい量。球 2 つの体が土に入らないように、壁に沿ってすべる。
// 戻り値 {ground:床に乗っているか, hit:壁に当たったか, n:足もとの面の向き}。delta[1]>0 か air=true の間は、床に吸い付かない。
// 決まりは三つ。(1) 足は床の高さに置く（62 度より急な所は壁あつかい）(2) 体の球が横の土に触れたら、横へ押し戻す
// (3) 床の側に触れたら（くぼみや溝）、足を少し浮かせる。押し戻した先が土の中なら、その 1 歩は無かったことにする（薄い壁を通り抜けない）
const RES={ground:false,hit:false,n:[0,1,0]},B2=new Float64Array(6),pn=[0,1,0],LIFT=.22,SOFT=.03; // SOFT：毛と土のやわらかさ。3 cm までの重なりは押し戻さない
function settle1(F,p,rise,fly,r,H){ // 1 歩ぶんの置き直し。置けなければ false
  const n=RES.n;let lift=0;
  for(let k=0;k<5;k++){
    const up=fly?.12:rise,y0=p[1]-lift,g=floorAt(F,p[0],y0+up,p[2],fly?up+.4:rise+Math.max(.12,rise+.1)+LIFT),on=g!==null&&(!fly||g>=y0-.02);
    if(g===null&&density(F,p[0],y0+up,p[2])>=0)return false;
    RES.ground=on;if(g!==null){gradient(F,p[0],g,p[2],n,.3);if(n[1]<.4){const q=Math.sqrt(.84/(n[0]*n[0]+n[2]*n[2]));n[0]*=q;n[2]*=q;n[1]=.4}
      if(on)p[1]=g+lift;else{const q=Math.max(0,1-(y0-g)/.4);n[0]*=q;n[2]*=q;n[1]=Math.sqrt(1-n[0]*n[0]-n[2]*n[2])}} // 空中では、床に近づくほど面に合わせて体をかたむける
    else{n[0]=n[2]=0;n[1]=1}
    bodyBalls(p[0],p[1],p[2],n,r,H,B2);let mx=0,my=0,mz=0,hit=false;
    for(let b=0;b<6;b+=3){const e=contact(F,B2[b],B2[b+1],B2[b+2],r,pn);if(e<=SOFT)continue;if(e>r+.12)return false;
      if(!on){mx+=pn[0]*e;my+=pn[1]*e;mz+=pn[2]*e;hit=true;continue}
      const h=Math.sqrt(pn[0]*pn[0]+pn[2]*pn[2]);
      if(pn[1]>.5||b===0&&pn[0]*n[0]+pn[1]*n[1]+pn[2]*n[2]>.8){if(lift<LIFT){lift=Math.min(LIFT,lift+e/Math.max(.4,pn[1]));hit=true}}
      else if(h>.25){const q=Math.min(e/h,.12)/h;mx+=pn[0]*q;mz+=pn[2]*q;hit=true;RES.hit=true}}
    if(!hit)return true;if(!on)RES.hit=true;p[0]+=mx;p[1]+=my;p[2]+=mz}
  return density(F,p[0],p[1]+r,p[2])<0}
const WN=[0,0,0];
export function moveSphere(F,pos,delta,r=.38,H=.95,air=false){
  const l=Math.sqrt(delta[0]*delta[0]+delta[1]*delta[1]+delta[2]*delta[2]),n=Math.max(1,Math.ceil(l/.08));RES.hit=false;RES.ground=false;
  let dx=delta[0]/n,dy=delta[1]/n,dz=delta[2]/n;const st=Math.sqrt(dx*dx+dz*dz),rise=st*1.9+.05,fly=air||dy>1e-6;
  for(let i=0;i<n;i++){
    const ox=pos[0],oy=pos[1],oz=pos[2];pos[0]+=dx;pos[1]+=dy;pos[2]+=dz;if(settle1(F,pos,rise,fly,r,H))continue;
    // 壁：前の足もとから、壁に沿う分だけ動いてみる。それもだめなら、その場にとどまる（空中なら縦だけ動く）
    RES.hit=true;gradient(F,ox+dx,oy+dy+r,oz+dz,WN,.3);const h=Math.sqrt(WN[0]*WN[0]+WN[2]*WN[2])||1,a=WN[0]/h,b=WN[2]/h,q=Math.min(0,dx*a+dz*b);
    pos[0]=ox+dx-q*a;pos[1]=oy+dy;pos[2]=oz+dz-q*b;if(settle1(F,pos,rise,fly,r,H))continue;
    pos[0]=ox;pos[1]=oy+(fly?dy:0);pos[2]=oz;if(fly&&settle1(F,pos,rise,fly,r,H))continue;
    pos[0]=ox;pos[1]=oy;pos[2]=oz;RES.ground=floorAt(F,ox,oy+.1,oz,.4)!==null}
  return RES}

// 道に沿って歩く人。step(dt) を毎コマ呼ぶだけで、歩く・跳ぶ・飛び降りる・すべるをこなす
const smooth=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
export class Walker{
  constructor(nav,p,{speed=3.2}={}){this.nav=nav;this.F=nav.F;this.pos=[...p];this.speed=speed;this.vy=0;this.path=null;this.i=0;this.jump=null;this.state='idle';this.d=[0,0,0];this.n=[0,1,0];this.near=1e9;this.wait=0;this.squeezed=0;this.tries=0;this.n=[...moveSphere(nav.F,this.pos,[0,0,0],nav.r,nav.H).n]}
  go(b){this.path=this.nav.path(this.pos,b);this.next(1);this.jump=null;this.tries=0;return this.path}
  next(i){this.i=i;this.near=1e9;this.wait=0}
  stop(){this.path=null;this.jump=null}
  get done(){return!this.jump&&(!this.path||this.i>=this.path.pts.length)}
  // 跳ぶ・飛び降りる。soft の時は土にふれても止まらない（つっかえた時の「ふわっと道があく」）
  leap(b,soft){const p=this.pos,dy=b[1]-p[1],l=Math.hypot(b[0]-p[0],b[2]-p[2]);this.jump={a:[...p],b,t:0,soft,h:soft&&Math.abs(dy)<.3?.12:Math.max(.3,dy>0?dy*.5+.32:.3),T:.34+Math.abs(dy)*.12+l*(soft?.25:.08)};if(soft)this.squeezed++}
  // つっかえた時：今の場所から道を引き直し、その道の上で体が入る少し先の点（1〜2 m）へふわっと跳ぶ
  free(){const p=this.pos,e=this.path.end,nav=this.nav;if(++this.tries>12){this.stop();return this.state='idle'}
    const keep=this.path;this.path=nav.path(p,e);this.path.end=e;this.path.reached=keep.reached;this.next(1);const q=this.path.pts[1]||e,l=Math.hypot(q[0]-p[0],q[2]-p[2]),m=.6+this.tries*.2;let b=null;
    if(l<1.5)b=q;else for(let a=m;a<Math.min(l,m+1);a+=.25){const x=p[0]+(q[0]-p[0])*a/l,z=p[2]+(q[2]-p[2])*a/l,g=floorAt(this.F,x,p[1]+a*.9+.2,z,a*2+.4);if(g!==null&&nav.fits(x,g,z)){b=[x,g,z];break}}
    if(!b)b=nav.nearest(p[0]+(q[0]-p[0])*m/l,p[1]+(q[1]-p[1])*m/l,p[2]+(q[2]-p[2])*m/l)||q;
    this.leap(b,true);return this.state='hop'}
  // 戻り値：'idle' 'walk' 'hop'（上がる）'fall'（下がる）
  step(dt){
    const{pos,nav,F,d}=this,P=this.path;
    if(this.jump){const j=this.jump,t0=j.t;j.t=Math.min(1,j.t+dt/j.T);const f=t=>j.a[1]+(j.b[1]-j.a[1])*t+j.h*4*t*(1-t);
      const up=j.b[1]>j.a[1]+.3,e=up?smooth((j.t-.25)/.75):smooth(j.t/.75),tx=j.a[0]+(j.b[0]-j.a[0])*e,tz=j.a[2]+(j.b[2]-j.a[2])*e; // 上がる時は先に上へ、降りる時は先に前へ
      this.state=f(j.t)>f(t0)?'hop':'fall';
      if(j.soft){pos[0]=tx;pos[1]=f(j.t);pos[2]=tz;const n=this.n;gradient(F,tx,pos[1],tz,n,.3);const q=Math.max(0,1-Math.max(0,-density(F,tx,pos[1],tz))/.4)*(n[1]>.4?1:0);n[0]*=q;n[2]*=q;n[1]=Math.sqrt(1-n[0]*n[0]-n[2]*n[2])}
      else{d[0]=tx-pos[0];d[1]=f(j.t)-pos[1];d[2]=tz-pos[2];this.n=moveSphere(F,pos,d,nav.r,nav.H,true).n}
      if(j.t>=1){this.jump=null;this.vy=0;const b=j.b;if(!j.soft&&Math.hypot(b[0]-pos[0],b[1]-pos[1],b[2]-pos[2])>.3)this.leap(b,true)}
      return this.state}
    const go=P&&this.i<P.pts.length,q=go?P.pts[this.i]:null;let l=0;
    if(go){l=Math.hypot(q[0]-pos[0],q[2]-pos[2]);if(P.hop[this.i]){this.next(this.i+1);this.leap(q,false);return this.state='hop'}
      if(l<.04){this.next(this.i+1);return this.state='walk'}
      if(l<this.near-.03){this.near=l;this.wait=0}else if((this.wait+=dt)>.4)return this.free()}
    const g=floorAt(F,pos[0],pos[1]+.06,pos[2],.06+LIFT+.1),air=g===null,k=go?Math.min(l,this.speed*(air?.5:1)*dt)/(l||1):0;
    d[0]=go?(q[0]-pos[0])*k:0;d[2]=go?(q[2]-pos[2])*k:0;if(air){this.vy=Math.max(-9,this.vy-9.8*dt);d[1]=this.vy*dt}else this.vy=d[1]=0;
    const m=moveSphere(F,pos,d,nav.r,nav.H,air);this.n=m.n;if(air&&(m.ground||m.hit&&this.vy<-3))this.vy=0;
    return this.state=air?'fall':go?'walk':'idle'}
}
