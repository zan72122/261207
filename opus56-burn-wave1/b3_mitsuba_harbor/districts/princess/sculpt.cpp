// 姫区画の造形核: (1)頭部SDF (2)汎用プリミティブ列SDF(手・ブーツ・子ぎつね) (3)布の位置ベース力学 (4)足跡の雪粒計算
#include <cmath>
#include <cstdint>
#include <vector>
#include <algorithm>
#include <cstring>
typedef double D;
static inline D sq(D a){return a*a;}
static inline D smin(D a,D b,D k){D h=std::clamp(.5+.5*(b-a)/k,0.,1.);return b*(1-h)+a*h-k*h*(1-h);}
static inline D smax(D a,D b,D k){return -smin(-a,-b,k);}
static inline D sstep(D a,D b,D x){D t=std::clamp((x-a)/(b-a),0.,1.);return t*t*(3-2*t);}
static inline D ell(D x,D y,D z,D cx,D cy,D cz,D rx,D ry,D rz){x-=cx;y-=cy;z-=cz;D k0=sqrt(sq(x/rx)+sq(y/ry)+sq(z/rz)),k1=sqrt(sq(x/(rx*rx))+sq(y/(ry*ry))+sq(z/(rz*rz)));return k0*(k0-1)/std::max(k1,1e-9);}
static inline D sph(D x,D y,D z,D cx,D cy,D cz,D r){return sqrt(sq(x-cx)+sq(y-cy)+sq(z-cz))-r;}
static inline D cap(D x,D y,D z,D ax,D ay,D az,D bx,D by,D bz,D r0,D r1){D dx=bx-ax,dy=by-ay,dz=bz-az,t=std::clamp(((x-ax)*dx+(y-ay)*dy+(z-az)*dz)/(dx*dx+dy*dy+dz*dz+1e-12),0.,1.);return sqrt(sq(x-ax-t*dx)+sq(y-ay-t*dy)+sq(z-az-t*dz))-(r0+(r1-r0)*t);}
static inline D gs(D a,D ra){D q=a/ra;return exp(-q*q);}
// 頭部: 原点=両目の中点の高さ・正中、f=前方、z=上。単位m。頭頂 z=.108、顎先 z=-.105
#define EX .0335
#define EF .0520
#define EZ .0
#define ER .0185
static D skull(D ax,D f,D z){   // 目鼻のない頭(髪の土台にも使う)
  D d=ell(ax,f,z,0,-.014,.0235,.0730,.0895,.0835);
  d=smin(d,ell(ax,f,z,0,.010,-.036,.0585,.0610,.0600),.030);
  d=smin(d,ell(ax,f,z,0,.026,.040,.0560,.0500,.0420),.030);
  d=smin(d,sph(ax,f,z,.0305,.0375,-.0415,.0285),.022);
  d=smin(d,ell(ax,f,z,.0200,.0300,-.0640,.0240,.0270,.0200),.024);
  d=smin(d,ell(ax,f,z,0,.0535,-.0790,.0230,.0190,.0160),.030);
  return d;}
static void lids(D t,D&vU,D&vL){D q=std::max(0.,1-t*t);D tilt=.055*t;vU=tilt+.385*pow(q,.60)*(1-.05*t);vL=tilt-.350*pow(q,.78)*(1+.10*t);}
#define UC .055
#define UW .985
static D aper(D u,D v){D t=(u-UC)/UW;auto g=[&](D uu,D vv){D tt=(uu-UC)/UW,a,b;lids(tt,a,b);D m=std::max(vv-a,b-vv);D o=fabs(tt)-1;return o>0?std::max(m,0.)+o*UW:m;};
  D e=.01,g0=g(u,v),gu=(g(u+e,v)-g(u-e,v))/(2*e);return g0/sqrt(1+std::min(gu*gu,9.));}
static D mouthz(D ax){return -.0575+.0034*sq(ax/.0185)-.0006*gs(ax,.004)+.0006*gs(ax-.007,.004);}
static void lipshape(D ax,D z,D&tu,D&tl,D&m){D q=std::clamp(1-sq(ax/.0185),0.,1.);m=mouthz(ax);D hu=.0045*pow(q,.62)-.0008*gs(ax,.0034)*q+1e-5,hl=(.0062*pow(q,.45)+.65*(m+.0581)*sqrt(q))+1e-5;tu=(z-m)/hu;tl=(m-z)/hl;}
static D head(D x,D f,D z){
  D ax=fabs(x),d=skull(sqrt(x*x+3.6e-5),f,z);if(d>.06)return d-.02;
  D fr=sstep(.005,.045,f);
  // 眼窩・眉の高まり・こめかみ
  d+=fr*(.0050*gs(ax-.0300,.0150)*gs(z-.0065,.0125)+.0022*gs(ax-.0170,.0075)*gs(z-.0045,.0100));
  d-=fr*(.0016*gs(ax-.029,.017)*gs(z-.0215,.0065));
  // 鼻
  D n=cap(ax,f,z,0,.0670,.0060,0,.0775,-.0270,.0060,.0070);d=smin(d,n,.0110);
  d=smin(d,ell(ax,f,z,0,.0815,-.0300,.0074,.0082,.0070),.0070);
  d=smin(d,ell(ax,f,z,.0086,.0748,-.0338,.0047,.0066,.0050),.0045);
  // 口の台(口輪筋)と人中
  d-=fr*(.0064*gs(ax,.0215)*gs(z+.0565,.0185));
  d+=fr*(.0011*gs(ax,.0024)*sstep(-.0535,-.050,z)*(1-sstep(-.0445,-.041,z)));
  D tu,tl,m;lipshape(ax,z,tu,tl,m);D wm=(1-sstep(.0155,.0205,ax))*pow(std::clamp(1-sq(ax/.0185),0.,1.),.35);
  if(f>.03){
    if(tu>=0&&tu<1.35){D q=std::clamp(tu/1.35,0.,1.);d-=wm*.0030*pow(sin(M_PI*pow(q,.62)),1.0);}
    if(tl>0&&tl<1.30){D q=std::clamp(tl/1.30,0.,1.);d-=wm*.0037*pow(sin(M_PI*pow(q,.72)),.9);}
    d+=.0019*gs(z-m,.0011)*(1-sstep(.0170,.0212,ax));
    d+=.0014*gs(ax-.0212,.0038)*gs(z-m,.0036)*.3;            // 口角のくぼみ
    d+=.0012*gs(ax,.012)*gs(z+.0700,.0040);               // 下唇の下
  }
  d-=fr*.0014*gs(ax-.0400,.0140)*gs(z+.0205,.0075);
  d-=fr*.0024*gs(ax-.0550,.0085)*gs(z+.0130,.0130);
  // 微笑みの頬、鼻唇溝はごく浅く
  d-=fr*.0016*gs(ax-.0345,.013)*gs(z+.0300,.0120);
  d+=fr*.0005*gs((ax-.0215)+(z+.045)*.45,.0028)*gs(z+.0440,.0085);
  // 鼻孔
  d+=fr*.0026*exp(-sq((ax-.0045)/.0024)-sq((f-.0795)/.0042)-sq((z+.0374)/.0028));
  // 耳
  {D X=ax-.0735,Y=f+.0140,Z=z+.0080;D c=cos(.38),s=sin(.38);D a=X*c+Y*s,b=-X*s+Y*c;D c2=cos(-.15),s2=sin(-.15);D b2=b*c2-Z*s2,z2=b*s2+Z*c2; // a:外 b:前後 z
   D e=ell(a,b2,z2,0,0,0,.0060,.0165,.0270);e=smin(e,sph(a,b2,z2,-.001,.0040,-.0225,.0062),.006);
   D sh=sqrt(sq(b2/.0165)+sq((z2-.001)/.0270));e+=.0034*gs(sh-.72,.13)*sstep(-.001,.003,a)*(z2>-.017?1:sstep(-.024,-.017,z2));e+=.0040*gs(b2-.0025,.0060)*gs(z2+.0020,.0075)*sstep(-.001,.003,a);
   d=smin(d,e,.0050);}
  // まぶた: 眼球の殻 → 開口を彫る → 二重の線
  D dx=ax-EX,df=f-EF,dz=z-EZ,rr=sqrt(dx*dx+df*df+dz*dz);
  if(rr<.037&&df>-.004){D u=atan2(dx,std::max(df,1e-6)),v=asin(std::clamp(dz/std::max(rr,1e-6),-1.,1.));
    D w=1-sstep(.95,1.75,fabs(u));D sh=rr-(ER+.0019*w-.003*(1-w));d=smin(d,sh,.0090);
    D g=aper(u,v),t=(u-UC)/UW,vU,vL;lids(std::clamp(t,-1.,1.),vU,vL);
    D ct=std::max(0.,1-sq(t*.92));D c=vU+.10+.15*pow(ct,.5);d+=.0013*gs((v-c)*ER,.0010)*sstep(0.,.35,ct)*sstep(ER-.002,ER+.001,rr)*(1-sstep(ER+.0045,ER+.0085,rr));
    D c2=vL-.20;d+=.0004*gs((v-c2)*ER,.0014)*sstep(.1,.5,ct)*(1-sstep(ER+.0045,ER+.0085,rr));     // 下まぶたの浅い線
    D hole=std::max(g*ER+1.1*std::max(0.,rr-ER-.0032),(ER-.0022)-rr);d=smax(d,-hole,.0008);}
  return d;}
extern "C"{
void f_head(const D*P,int64_t n,D*o){
  #pragma omp parallel for schedule(dynamic,4096) if(n>4096)
  for(int64_t i=0;i<n;i++)o[i]=head(P[3*i],P[3*i+1],P[3*i+2]);}
void f_skull(const D*P,int64_t n,D*o){
  #pragma omp parallel for schedule(dynamic,4096) if(n>4096)
  for(int64_t i=0;i<n;i++)o[i]=skull(sqrt(sq(P[3*i])+3.6e-5),P[3*i+1],P[3*i+2]);}
// 顔の色・材質づけ用の領域量: (開口距離m, 眼球中心からの距離, tu, tl, 口線z, t, vU, v)
void f_face_reg(const D*P,int64_t n,D*o){
  #pragma omp parallel for schedule(static) if(n>4096)
  for(int64_t i=0;i<n;i++){D ax=fabs(P[3*i]),f=P[3*i+1],z=P[3*i+2],dx=ax-EX,df=f-EF,dz=z-EZ,rr=sqrt(dx*dx+df*df+dz*dz),u=atan2(dx,std::max(df,1e-6)),v=asin(std::clamp(dz/std::max(rr,1e-6),-1.,1.)),t=(u-UC)/UW,a,b;lids(std::clamp(t,-1.,1.),a,b);
    D*q=o+8*i;q[0]=aper(u,v)*ER;q[1]=rr;lipshape(ax,z,q[2],q[3],q[4]);q[5]=t;q[6]=a;q[7]=v;}}
void lid_curve(const D*t,int64_t n,D*o){for(int64_t i=0;i<n;i++){D a,b;lids(t[i],a,b);D u=UC+UW*t[i];o[3*i]=u;o[3*i+1]=a;o[3*i+2]=b;}}
void eye_const(D*o){o[0]=EX;o[1]=EF;o[2]=EZ;o[3]=ER;}
// 汎用プリミティブ列。1個24要素: type,op,k, c3, r3, R9(世界→局所の行), extra... type0 楕円体 1 先細りカプセル(c3=a,r3=b,R0=r0,R1=r1) 2 角丸箱(R後に丸みを extra) 3 ガウス変位(amp=k)  op 0 和 1 差 
void f_prims(const D*P,int64_t n,const D*Q,int m,const D*M,D*o){
  #pragma omp parallel for schedule(dynamic,2048) if(n>4096)
  for(int64_t i=0;i<n;i++){D p0=P[3*i],p1=P[3*i+1],p2=P[3*i+2];
    D x=M[0]*p0+M[1]*p1+M[2]*p2+M[3],y=M[4]*p0+M[5]*p1+M[6]*p2+M[7],z=M[8]*p0+M[9]*p1+M[10]*p2+M[11],d=1e3;
    for(int j=0;j<m;j++){const D*q=Q+24*j;int ty=(int)q[0];D k=q[2],e;
      if(ty==1)e=cap(x,y,z,q[3],q[4],q[5],q[6],q[7],q[8],q[9],q[10]);
      else{D a=x-q[3],b=y-q[4],c=z-q[5];const D*R=q+9;D X=R[0]*a+R[1]*b+R[2]*c,Y=R[3]*a+R[4]*b+R[5]*c,Z=R[6]*a+R[7]*b+R[8]*c;
        if(ty==0)e=ell(X,Y,Z,0,0,0,q[6],q[7],q[8]);
        else if(ty==2){D r=q[18],u=fabs(X)-(q[6]-r),v=fabs(Y)-(q[7]-r),w=fabs(Z)-(q[8]-r);e=sqrt(sq(std::max(u,0.))+sq(std::max(v,0.))+sq(std::max(w,0.)))+std::min(std::max(u,std::max(v,w)),0.)-r;}
        else{d-=k*exp(-(sq(X/q[6])+sq(Y/q[7])+sq(Z/q[8])));continue;}}
      if((int)q[1]==0)d=d>900?e:(k>0?smin(d,e,k):std::min(d,e));else d=k>0?smax(d,-e,k):std::max(d,-e);}
    o[i]=d;}}
// ---------- 布: 位置ベース力学。格子 a(周)×b(丈)、wrap で周を閉じる
struct Hash{D h;int nb;std::vector<int>head,next;};
void cloth(int a,int b,int wrap,D*X,const D*W,const D*Lu,const D*Lv,int steps,int iters,D dt,const D*g,const D*wind,D drag,D damp,D kbend,D thick,
           int nc,const D*C,int nz,int nth,D z0,D dz,const D*ax,const D*R,D eps,int np,const int*pi,const D*pt,int ramp,const D*gp,D fr){
  int n=a*b;std::vector<D>Cr(3*n,0.),V(3*n,0.),Y(3*n),N(3*n),P0(3*np);for(int i=0;i<np;i++)for(int c=0;c<3;c++)P0[3*i+c]=X[3*pi[i]+c];
  std::vector<D>w(W,W+n);for(int i=0;i<np;i++)w[pi[i]]=0;
  auto id=[&](int i,int j){return ((i%a+a)%a)*b+j;};struct Co{int i,j;D l,k;};std::vector<Co>co;
  int aa=wrap?a:a-1;
  for(int i=0;i<a;i++)for(int j=0;j<b;j++){int p=i*b+j;
    if(i<aa)co.push_back({p,id(i+1,j),Lu[p],1.});
    if(j<b-1)co.push_back({p,p+1,Lv[p],1.});
    if(i<aa&&j<b-1){D l=sqrt(sq(.5*(Lu[p]+Lu[p+1]))+sq(Lv[p]));co.push_back({p,id(i+1,j+1),l,.25});co.push_back({p+1,id(i+1,j),l,.25});}
    if(wrap||i<a-2)co.push_back({p,id(i+2,j),Lu[p]+Lu[id(i+1,j)],-kbend});
    if(j<b-2)co.push_back({p,p+2,Lv[p]+Lv[p+1],-kbend});
    if(wrap||i<a-4)co.push_back({p,id(i+4,j),Lu[p]+Lu[id(i+1,j)]+Lu[id(i+2,j)]+Lu[id(i+3,j)],-kbend*.5});
    if(j<b-4)co.push_back({p,p+4,Lv[p]+Lv[p+1]+Lv[p+2]+Lv[p+3],-kbend*.5});}
  D h=std::max(thick,1e-3);const int HN=1<<17;std::vector<int>hd(HN),nx(n);
  for(int s=0;s<steps;s++){
    for(int i=0;i<a;i++)for(int j=0;j<b;j++){int p=i*b+j,i0=wrap?id(i-1,j):std::max(i-1,0)*b+j,i1=wrap?id(i+1,j):std::min(i+1,a-1)*b+j,j0=i*b+std::max(j-1,0),j1=i*b+std::min(j+1,b-1);
      D u[3],v[3];for(int c=0;c<3;c++){u[c]=X[3*i1+c]-X[3*i0+c];v[c]=X[3*j1+c]-X[3*j0+c];}
      D m[3]={u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]},l=sqrt(m[0]*m[0]+m[1]*m[1]+m[2]*m[2])+1e-12;for(int c=0;c<3;c++)N[3*p+c]=m[c]/l;}
    D gust=1+.35*sin(s*.05)+.2*sin(s*.13+1);
    for(int p=0;p<n;p++){if(w[p]==0){for(int c=0;c<3;c++)Y[3*p+c]=X[3*p+c];continue;}
      D rv=0;for(int c=0;c<3;c++)rv+=(wind[c]*gust-V[3*p+c])*N[3*p+c];
      for(int c=0;c<3;c++){V[3*p+c]=(V[3*p+c]+dt*(g[c]+drag*rv*N[3*p+c]))*(1-damp);Y[3*p+c]=X[3*p+c]+dt*V[3*p+c];}}
    std::fill(Cr.begin(),Cr.end(),0.);D rp=ramp>0?std::min(1.,(s+1.)/ramp):1.;rp=rp*rp*(3-2*rp);for(int i=0;i<np;i++)for(int c=0;c<3;c++)Y[3*pi[i]+c]=P0[3*i+c]*(1-rp)+pt[3*i+c]*rp;
    for(int it=0;it<iters;it++){
      for(auto&q:co){D*A=&Y[3*q.i],*B=&Y[3*q.j];D wa=w[q.i],wb=w[q.j],ws=wa+wb;if(ws==0)continue;D d[3]={B[0]-A[0],B[1]-A[1],B[2]-A[2]},l=sqrt(d[0]*d[0]+d[1]*d[1]+d[2]*d[2])+1e-12,k=q.k;
        if(k<0){k=-k;if(l>=q.l)continue;}   // 曲げ: 縮み(折れ)だけに抵抗
        D e=k*(l-q.l)/(l*ws);for(int c=0;c<3;c++){A[c]+=wa*e*d[c];B[c]-=wb*e*d[c];}}
      if(it>=iters-2)for(int i=0;i<a;i++)for(int j=1;j<b;j++){int p=i*b+j;if(w[p]==0)continue;D*A=&Y[3*p],*B=A-3;D d[3]={A[0]-B[0],A[1]-B[1],A[2]-B[2]},l=sqrt(d[0]*d[0]+d[1]*d[1]+d[2]*d[2])+1e-12,m=Lv[p-1]*1.02;if(l>m)for(int c=0;c<3;c++){D q=B[c]+d[c]*m/l;Cr[3*p+c]+=q-A[c];A[c]=q;}}   // 丈方向の伸び止め(上から順に)
      if(it%3==2||it==iters-1){
        #pragma omp parallel for schedule(static) if(n>4096)
        for(int p=0;p<n;p++){if(w[p]==0)continue;D*A=&Y[3*p];const D*O=&X[3*p];bool hit=false;
          for(int q=0;q<nc;q++){const D*c=C+8*q;D dx=c[4]-c[0],dy=c[5]-c[1],dz_=c[6]-c[2],t=std::clamp(((A[0]-c[0])*dx+(A[1]-c[1])*dy+(A[2]-c[2])*dz_)/(dx*dx+dy*dy+dz_*dz_+1e-12),0.,1.);
            D e[3]={A[0]-c[0]-t*dx,A[1]-c[1]-t*dy,A[2]-c[2]-t*dz_},l=sqrt(e[0]*e[0]+e[1]*e[1]+e[2]*e[2])+1e-9,r=c[3]+(c[7]-c[3])*t+eps;if(l<r){for(int k=0;k<3;k++)A[k]+=e[k]*(r-l)/l;hit=true;}}
          if(nz>0){D zz=(A[2]-z0)/dz;if(zz>=0&&zz<nz-1){int k=(int)zz;D fz=zz-k,cx=ax[2*k]*(1-fz)+ax[2*k+2]*fz,cy=ax[2*k+1]*(1-fz)+ax[2*k+3]*fz,ex=A[0]-cx,ey=A[1]-cy,r=sqrt(ex*ex+ey*ey)+1e-9,th=atan2(ey,ex)/(2*M_PI);th=(th-floor(th))*nth;int i0=((int)th)%nth,i1=(i0+1)%nth;D ft=th-floor(th);
              D Rr=(R[k*nth+i0]*(1-ft)+R[k*nth+i1]*ft)*(1-fz)+(R[(k+1)*nth+i0]*(1-ft)+R[(k+1)*nth+i1]*ft)*fz+eps;if(r<Rr&&Rr>eps+1e-4){A[0]+=ex/r*(Rr-r);A[1]+=ey/r*(Rr-r);hit=true;}}}
          D gz=gp[0]+gp[1]*A[0]+gp[2]*A[1];if(A[2]<gz){A[2]=gz;hit=true;}
          if(hit)for(int k=0;k<3;k++)A[k]+=fr*(O[k]-A[k])*.5;}}
    }
    if(thick>0&&s%2==0){ // 自己衝突: 近すぎる非隣接点を離す
      std::fill(hd.begin(),hd.end(),-1);auto hs=[&](int x,int y,int z){return (unsigned)(x*73856093^y*19349663^z*83492791)&(HN-1);};
      for(int p=0;p<n;p++){int q=hs((int)floor(Y[3*p]/h),(int)floor(Y[3*p+1]/h),(int)floor(Y[3*p+2]/h));nx[p]=hd[q];hd[q]=p;}
      for(int p=0;p<n;p++){int bx=(int)floor(Y[3*p]/h),by=(int)floor(Y[3*p+1]/h),bz=(int)floor(Y[3*p+2]/h),pi_=p/b,pj=p%b;
        for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++)for(int q=hd[hs(bx+x,by+y,bz+z)];q>=0;q=nx[q]){if(q<=p)continue;int di=abs(pi_-q/b),dj=abs(pj-q%b);if(wrap)di=std::min(di,a-di);if(di<=2&&dj<=2)continue;
          D e[3]={Y[3*q]-Y[3*p],Y[3*q+1]-Y[3*p+1],Y[3*q+2]-Y[3*p+2]},l=sqrt(e[0]*e[0]+e[1]*e[1]+e[2]*e[2])+1e-9;if(l>=h)continue;D ws=w[p]+w[q];if(ws==0)continue;D c=.5*(h-l)/(l*ws);for(int k=0;k<3;k++){Y[3*p+k]-=w[p]*c*e[k];Y[3*q+k]+=w[q]*c*e[k];}}}}
    for(int p=0;p<n;p++)for(int c=0;c<3;c++){D v=(Y[3*p+c]-X[3*p+c]-.97*Cr[3*p+c])/dt;V[3*p+c]=std::clamp(v,-2.5,2.5);X[3*p+c]=Y[3*p+c];}
  }}
}
