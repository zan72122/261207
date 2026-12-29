// surf: particles -> water surface. Anisotropic kernels (Yu & Turk 2013) on a block-sparse grid, dual contouring by naive surface nets.
//  * loop closing: two solver frames are blended as weighted density fields (particles keep moving, only their weight changes)
//  * fast falling water is stretched along its own velocity by a short exposure (env SHUTTER seconds, default 1/36): the streaks a camera records
//  * the field is extended into rock along the SDF gradient so that the surface meets stone without a gap; water/bed interface is not meshed
// usage: surf sdf wheel.sdf|- d g N M first count dir out cx cy cz ax ay az
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cmath>
#include <cstdint>
#include <vector>
#include <string>
#include <algorithm>
#include <chrono>
#include <omp.h>
using namespace std; typedef float F; struct V{F x,y,z;}; static inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};} static inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};} static inline V operator*(V a,F s){return{a.x*s,a.y*s,a.z*s};} static inline F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
struct SDF{int n[3];F o[3],h;vector<F>d;bool ok=false; void load(const char*f){FILE*p=fopen(f,"rb");if(!p)return;if(fread(n,4,3,p)!=3||fread(o,4,3,p)!=3||fread(&h,4,1,p)!=1)return;d.resize((size_t)n[0]*n[1]*n[2]);ok=fread(d.data(),4,d.size(),p)==d.size();fclose(p);} 
  F s(V p,V*g=nullptr)const{F fx=(p.x-o[0])/h,fy=(p.y-o[1])/h,fz=(p.z-o[2])/h; if(fx<0||fy<0||fz<0||fx>=n[0]-1||fy>=n[1]-1||fz>=n[2]-1){if(g)*g={0,0,0};return 4*h;} int i=fx,j=fy,k=fz;F a=fx-i,b=fy-j,c=fz-k;const F*q=&d[((size_t)k*n[1]+j)*n[0]+i];size_t Y=n[0],Z=(size_t)n[0]*n[1];F c0=q[0],c1=q[1],c2=q[Y],c3=q[Y+1],c4=q[Z],c5=q[Z+1],c6=q[Z+Y],c7=q[Z+Y+1];F x0=c0+(c1-c0)*a,x1=c2+(c3-c2)*a,x2=c4+(c5-c4)*a,x3=c6+(c7-c6)*a,y0=x0+(x1-x0)*b,y1=x2+(x3-x2)*b;if(g){g->x=((c1-c0)*(1-b)*(1-c)+(c3-c2)*b*(1-c)+(c5-c4)*(1-b)*c+(c7-c6)*b*c)/h;g->y=((x1-x0)*(1-c)+(x3-x2)*c)/h;g->z=(y1-y0)/h;}return y0+(y1-y0)*c;}};
struct Frame{size_t n=0;double hd[3];vector<V>p,v;vector<F>air,nr;}; static bool load(const string&f,Frame&r){FILE*p=fopen(f.c_str(),"rb");if(!p)return false;uint64_t n;size_t q=fread(&n,8,1,p);q+=fread(r.hd,8,3,p);vector<F>a(n*7);q+=fread(a.data(),4,n*7,p);fclose(p);r.n=n;r.p.resize(n);r.v.resize(n);r.air.resize(n);r.nr.resize(n);for(size_t i=0;i<n;i++){r.p[i]={a[7*i],a[7*i+1],a[7*i+2]};r.v[i]={a[7*i+3],a[7*i+4],a[7*i+5]};F k=floorf(a[7*i+6]*.5f);r.nr[i]=k;r.air[i]=a[7*i+6]-2*k;}return true;}
struct Hash{F ih;V o;int n[3];vector<uint32_t>st,id; void build(const vector<V>&p,F cell,V lo,V hi){ih=1/cell;o=lo;n[0]=(hi.x-lo.x)*ih+2;n[1]=(hi.y-lo.y)*ih+2;n[2]=(hi.z-lo.z)*ih+2;st.assign((size_t)n[0]*n[1]*n[2]+1,0);vector<uint32_t>c(p.size());for(size_t i=0;i<p.size();i++){c[i]=cell_(p[i]);st[c[i]+1]++;}for(size_t i=1;i<st.size();i++)st[i]+=st[i-1];id.resize(p.size());vector<uint32_t>q(st.begin(),st.end()-1);for(size_t i=0;i<p.size();i++)id[q[c[i]]++]=i;}
  int cl(F v,F o,int n)const{int i=(v-o)*ih;return i<0?0:(i>=n?n-1:i);} uint32_t cell_(V p)const{return((uint32_t)cl(p.x,o.x,n[0])*n[1]+cl(p.y,o.y,n[1]))*n[2]+cl(p.z,o.z,n[2]);}
  template<class G>void each(V p,G g)const{int a=cl(p.x,o.x,n[0]),b=cl(p.y,o.y,n[1]),c=cl(p.z,o.z,n[2]);for(int i=max(0,a-1);i<=min(n[0]-1,a+1);i++)for(int j=max(0,b-1);j<=min(n[1]-1,b+1);j++){uint32_t q=((uint32_t)i*n[1]+j)*n[2];for(uint32_t k=st[q+max(0,c-1)];k<st[q+min(n[2]-1,c+1)+1];k++)g(id[k]);}}};
static void eig3(F A[3][3],F w[3],F U[3][3]){for(int i=0;i<3;i++)for(int j=0;j<3;j++)U[i][j]=i==j;for(int s=0;s<8;s++){F off=fabsf(A[0][1])+fabsf(A[0][2])+fabsf(A[1][2]);if(off<1e-12f)break;for(int p=0;p<2;p++)for(int q=p+1;q<3;q++){if(fabsf(A[p][q])<1e-14f)continue;F t=(A[q][q]-A[p][p])/(2*A[p][q]);F r=(t>=0?1:-1)/(fabsf(t)+sqrtf(t*t+1));F c=1/sqrtf(r*r+1),z=r*c;for(int k=0;k<3;k++){F x=A[k][p],y=A[k][q];A[k][p]=c*x-z*y;A[k][q]=z*x+c*y;}for(int k=0;k<3;k++){F x=A[p][k],y=A[q][k];A[p][k]=c*x-z*y;A[q][k]=z*x+c*y;}for(int k=0;k<3;k++){F x=U[k][p],y=U[k][q];U[k][p]=c*x-z*y;U[k][q]=z*x+c*y;}}}for(int i=0;i<3;i++)w[i]=A[i][i];}
static inline F P(F q){if(q>=1)return 0;if(q<=.5f)return 6*q*q*(q-1)+1;F t=1-q;return 2*t*t*t;}
int main(int c,char**v){ if(c<17){puts("args");return 1;} SDF S,Wh;S.load(v[1]);Wh.load(v[2]);F d=atof(v[3]),g=atof(v[4]);int N=atoi(v[5]),M=atoi(v[6]),first=atoi(v[7]),cnt=atoi(v[8]);string dir=v[9],out=v[10];V wc={(F)atof(v[11]),(F)atof(v[12]),(F)atof(v[13])},wa={(F)atof(v[14]),(F)atof(v[15]),(F)atof(v[16])};V wt={-wa.y,wa.x,0},wz=cross(wa,wt);
  const F Sp=2.2f*d,Rc=3.0f*d,Vol=.8f*d*d*d,iso=.5f; const int step=c>17?atoi(v[17]):1;
  for(int fr=first;fr<min(N,first+cnt);fr+=step){ auto T0=chrono::steady_clock::now(); vector<V>p,vel;vector<F>air,wt_;double hd[3]={0,0,0};
    auto app=[&](int k,F w,bool main){Frame f;char b[64];snprintf(b,64,"/f%04d.bin",k);if(!load(dir+b,f)){fprintf(stderr,"missing %d\n",k);exit(1);}if(main)memcpy(hd,f.hd,24);for(size_t i=0;i<f.n;i++){if(f.nr[i]<5||(f.nr[i]<10&&dot(f.v[i],f.v[i])>1.44f))continue;p.push_back(f.p[i]);vel.push_back(f.v[i]);air.push_back(f.air[i]);wt_.push_back(w);}};
    size_t split=0; F w=fr<M?(F)fr/M:1.f; w=w*w*(3-2*w); if(w>0)app(fr,w,true); split=p.size(); double angA=hd[1]; if(fr<M)app(N+fr,1-w,true); size_t n=p.size();
    // wheel angle of the loop: both populations are turned to a common angle modulo the bucket pitch, so the water stays in its bucket while blending
    { static double turn=-1; const char*pe=getenv("BUCKETS"); double pitch=2*M_PI/(pe?atoi(pe):20); if(turn<0){Frame q;char b[64];double a0,a1;snprintf(b,64,"/f%04d.bin",0);load(dir+b,q);a0=q.hd[1];snprintf(b,64,"/f%04d.bin",N);if(load(dir+b,q)){a1=q.hd[1];turn=round((a1-a0)/pitch)*pitch;}else turn=0;if(fr==first)fprintf(stderr,"loop wheel turn %.4f rad = %.0f buckets, residual %.4f rad\n",turn,turn/pitch,a1-a0-turn);}
      if(fr<M){double B=hd[1]-turn; if(w<=0)angA=B; double th=angA*w+B*(1-w); auto rot=[&](size_t a,size_t e,F q){F cs=cosf(q),sn=sinf(q);for(size_t i=a;i<e;i++){V r=p[i]-wc;F ax=dot(r,wa);F X=dot(r,wt),Y=dot(r,wz);F rr=sqrtf(X*X+Y*Y);if(fabsf(ax)>.34f||rr>1.29f||rr<.9f)continue;p[i]=wc+wa*ax+wt*(cs*X-sn*Y)+wz*(sn*X+cs*Y);}};rot(0,split,th-angA);rot(split,n,th-B);hd[1]=th;} hd[0]=fr; }
    V lo={S.o[0],S.o[1],S.o[2]},hi={S.o[0]+S.h*(S.n[0]-1),S.o[1]+S.h*(S.n[1]-1),S.o[2]+S.h*(S.n[2]-1)}; 
    // two populations never see each other when their neighbourhoods are analysed
    vector<V> pa(p.begin(),p.begin()+split),pb(p.begin()+split,p.end()); Hash ha,hb;ha.build(pa,Rc,lo,hi);hb.build(pb,Rc,lo,hi);
    struct G6{F a,b,c,d,e,f,det,rx,ry,rz;};vector<G6>gm(n);const F shut=getenv("SHUTTER")?atof(getenv("SHUTTER")):1.f/36,smax=4.5f;const F mr=Sp*1.15f;vector<V>xb(n); const F l0=Rc*.3873f*.92f;
    #pragma omp parallel for schedule(dynamic,1024)
    for(size_t i=0;i<n;i++){const vector<V>&Q=i<split?pa:pb;const Hash&h=i<split?ha:hb;V x=p[i];F s=0;V m={0,0,0};int k=0;h.each(x,[&](uint32_t j){V e=Q[j]-x;F r2=dot(e,e);if(r2<Rc*Rc){F r=sqrtf(r2)/Rc;F W=1-r*r*r;s+=W;m=m+e*W;k++;}});m=m*(1/s);F C[3][3]={{0}};h.each(x,[&](uint32_t j){V e=Q[j]-x;F r2=dot(e,e);if(r2<Rc*Rc){F r=sqrtf(r2)/Rc;F W=1-r*r*r;V q=e-m;C[0][0]+=W*q.x*q.x;C[0][1]+=W*q.x*q.y;C[0][2]+=W*q.x*q.z;C[1][1]+=W*q.y*q.y;C[1][2]+=W*q.y*q.z;C[2][2]+=W*q.z*q.z;}});for(int a=0;a<3;a++)for(int b=a;b<3;b++){C[a][b]/=s;C[b][a]=C[a][b];}
      F e[3]={.55f,.55f,.55f},U[3][3]={{1,0,0},{0,1,0},{0,0,1}};F lam=k>12?.9f:0.f;if(k>12){F ww[3];eig3(C,ww,U);F bl=min(1.f,(k-12)/20.f);for(int a=0;a<3;a++){F q=sqrtf(max(ww[a],0.f))/l0;q=min(1.15f,max(.38f,q));e[a]=.55f*(1-bl)+q*bl;}}
      xb[i]=x+m*lam;F G[3][3];F ie[3]={1/(Sp*e[0]),1/(Sp*e[1]),1/(Sp*e[2])};for(int a=0;a<3;a++)for(int b=0;b<3;b++){G[a][b]=0;for(int q=0;q<3;q++)G[a][b]+=U[a][q]*ie[q]*U[b][q];}{V q=vel[i];F sp=sqrtf(dot(q,q));F t=max((sp-1.7f)/1.6f,(-q.z-.8f)/1.2f);t=t<0?0:(t>1?1:t);t=t*t*(3-2*t);F st=min(smax,1+t*sp*shut*.5f/(Sp*.6f));V u=q*(1/(sp+1e-9f));F uu[3]={u.x,u.y,u.z},K[3][3],W2[3][3];F sh=1/st-1;for(int a=0;a<3;a++)for(int b=0;b<3;b++){K[a][b]=0;for(int z=0;z<3;z++)K[a][b]+=G[a][z]*((z==b)+sh*uu[z]*uu[b]);}
        for(int a=0;a<3;a++)for(int b=0;b<3;b++){W2[a][b]=0;for(int z=0;z<3;z++)W2[a][b]+=K[z][a]*K[z][b];}F ex=(st-1)*mr;gm[i]={W2[0][0],2*W2[0][1],2*W2[0][2],W2[1][1],2*W2[1][2],W2[2][2],ie[0]*ie[1]*ie[2]*powf(st,-.55f),mr+ex*fabsf(u.x),mr+ex*fabsf(u.y),mr+ex*fabsf(u.z)};}}
    // sparse grid
    const int B=8;int gn[3]={(int)((hi.x-lo.x)/g)+B,(int)((hi.y-lo.y)/g)+B,(int)((hi.z-lo.z)/g)+B};int bn[3];for(int a=0;a<3;a++){bn[a]=gn[a]/B+1;gn[a]=bn[a]*B;}vector<int32_t>tab((size_t)bn[0]*bn[1]*bn[2],-1);const F ig=1/g;
    auto cb=[&](F x,F o,int n){int q=(int)floorf((x-o)*ig);return q<0?0:(q>=n?n-1:q);};
    #pragma omp parallel for schedule(static)
    for(size_t i=0;i<n;i++){V x=xb[i];F Rx=gm[i].rx+4*g,Ry=gm[i].ry+4*g,Rz=gm[i].rz+4*g;int a0=cb(x.x-Rx,lo.x,gn[0])/B,a1=cb(x.x+Rx,lo.x,gn[0])/B,b0=cb(x.y-Ry,lo.y,gn[1])/B,b1=cb(x.y+Ry,lo.y,gn[1])/B,c0=cb(x.z-Rz,lo.z,gn[2])/B,c1=cb(x.z+Rz,lo.z,gn[2])/B;for(int a=a0;a<=a1;a++)for(int b=b0;b<=b1;b++)for(int e=c0;e<=c1;e++){int32_t&t=tab[((size_t)a*bn[1]+b)*bn[2]+e];if(t<0)
      #pragma omp atomic write
      t=1;}}
    int nbk=0;vector<int>bl;for(size_t i=0;i<tab.size();i++)if(tab[i]>=0){tab[i]=nbk++;bl.push_back((int)i);}vector<F>f((size_t)nbk*512,0.f);
    auto at=[&](int i,int j,int k)->F*{if(i<0||j<0||k<0||i>=gn[0]||j>=gn[1]||k>=gn[2])return nullptr;int t=tab[((size_t)(i>>3)*bn[1]+(j>>3))*bn[2]+(k>>3)];return t<0?nullptr:&f[(size_t)t*512+(((i&7)<<6)|((j&7)<<3)|(k&7))];};
    int slab=max(1,(int)ceilf((2*mr*smax+2*g)/(g*B)));int ns=bn[0]/slab+1;vector<vector<uint32_t>>sl(ns);for(size_t i=0;i<n;i++)sl[cb(xb[i].x,lo.x,gn[0])/B/slab].push_back(i);
    for(int col=0;col<2;col++)
    #pragma omp parallel for schedule(dynamic,1)
    for(int s=col;s<ns;s+=2)for(uint32_t i:sl[s]){V x=xb[i];const G6&G=gm[i];F amp=wt_[i]*Vol*(8/(F)M_PI)*G.det;int a0=max(0,(int)ceilf((x.x-G.rx-lo.x)*ig)),a1=(x.x+G.rx-lo.x)*ig,b0=max(0,(int)ceilf((x.y-G.ry-lo.y)*ig)),b1=(x.y+G.ry-lo.y)*ig,c0=max(0,(int)ceilf((x.z-G.rz-lo.z)*ig)),c1=(x.z+G.rz-lo.z)*ig;for(int a=a0;a<=a1;a++)for(int b=b0;b<=b1;b++){F dx=lo.x+a*g-x.x,dy=lo.y+b*g-x.y;for(int e=c0;e<=c1;e++){F dz=lo.z+e*g-x.z;F s2=dx*(G.a*dx+G.b*dy+G.c*dz)+dy*(G.d*dy+G.e*dz)+G.f*dz*dz;if(s2<1){F*t=at(a,b,e);if(t)*t+=amp*P(sqrtf(s2));}}}}
    auto samp=[&](V x,V*gr)->F{F fx=(x.x-lo.x)*ig,fy=(x.y-lo.y)*ig,fz=(x.z-lo.z)*ig;int i=floorf(fx),j=floorf(fy),k=floorf(fz);F a=fx-i,b=fy-j,e=fz-k,s=0;for(int q=0;q<8;q++){F*t=at(i+(q&1),j+((q>>1)&1),k+(q>>2));if(t)s+=*t*((q&1)?a:1-a)*((q&2)?b:1-b)*((q&4)?e:1-e);}(void)gr;return s;};
    // solid distance for (rock union wheel)
    F cw=cosf(hd[1]),sw=sinf(hd[1]);auto solid=[&](V x,V*gr)->F{V g1;F a=S.s(x,&g1);if(Wh.ok){V q=x-wc;F X=dot(q,wt),Y=dot(q,wz),Z=dot(q,wa);V l={cw*X+sw*Y,-sw*X+cw*Y,Z};V g2;F b=Wh.s(l,&g2);if(b<a){F gx=cw*g2.x-sw*g2.y,gy=sw*g2.x+cw*g2.y;if(gr)*gr=wt*gx+wz*gy+wa*g2.z;return b;}}if(gr)*gr=g1;return a;};
    const F ext=.75f*d; vector<F>f2=f,sd((size_t)nbk*512);
    #pragma omp parallel for schedule(dynamic,16)
    for(int t=0;t<nbk;t++){int bi=bl[t],be=bi%bn[2],bb=(bi/bn[2])%bn[1],ba=bi/bn[2]/bn[1];for(int q=0;q<512;q++){V x={lo.x+(ba*8+(q>>6))*g,lo.y+(bb*8+((q>>3)&7))*g,lo.z+(be*8+(q&7))*g};V gr;F s=solid(x,&gr);sd[(size_t)t*512+q]=s;if(s<ext&&s>-3.5f*g){F l=sqrtf(dot(gr,gr));if(l>.2f){V y=x+gr*((ext-s)/l);F s2=solid(y,nullptr);if(s2>.3f*ext)f2[(size_t)t*512+q]=max(f2[(size_t)t*512+q],samp(y,nullptr));}}}}
    f.swap(f2);
    // surface nets
    vector<int32_t>vid((size_t)nbk*512,-1);vector<vector<V>>tv(nbk);vector<vector<int>>tq(nbk);
    auto cellv=[&](int i,int j,int k,F*o)->bool{for(int q=0;q<8;q++){F*t=at(i+(q&1),j+((q>>1)&1),k+(q>>2));o[q]=t?*t:0;}return true;};
    #pragma omp parallel for schedule(dynamic,16)
    for(int t=0;t<nbk;t++){int bi=bl[t],be=bi%bn[2],bb=(bi/bn[2])%bn[1],ba=bi/bn[2]/bn[1];for(int q=0;q<512;q++){int i=ba*8+(q>>6),j=bb*8+((q>>3)&7),k=be*8+(q&7);F o[8];cellv(i,j,k,o);int m=0;for(int z=0;z<8;z++)m|=(o[z]>iso)<<z;if(m==0||m==255)continue;if(sd[(size_t)t*512+q]<-2.2f*g)continue;V s={0,0,0};int e=0;for(int a=0;a<8;a++)for(int ax=0;ax<3;ax++){int b=a|(1<<ax);if(b==a)continue;if(((m>>a)&1)==((m>>b)&1))continue;F u=(iso-o[a])/(o[b]-o[a]);V pa={(F)(a&1),(F)((a>>1)&1),(F)(a>>2)},pb={(F)(b&1),(F)((b>>1)&1),(F)(b>>2)};s=s+pa+(pb-pa)*u;e++;}s=s*(1.f/e);vid[(size_t)t*512+q]=(int)tv[t].size();tv[t].push_back({lo.x+(i+s.x)*g,lo.y+(j+s.y)*g,lo.z+(k+s.z)*g});tq[t].push_back(q);}}
    vector<int>vo(nbk+1,0);for(int t=0;t<nbk;t++)vo[t+1]=vo[t]+tv[t].size();vector<V>P_(vo[nbk]);
    #pragma omp parallel for schedule(dynamic,64)
    for(int t=0;t<nbk;t++){for(size_t a=0;a<tv[t].size();a++)P_[vo[t]+a]=tv[t][a];for(int q=0;q<512;q++)if(vid[(size_t)t*512+q]>=0)vid[(size_t)t*512+q]+=vo[t];}
    auto vat=[&](int i,int j,int k)->int{if(i<0||j<0||k<0)return-1;int t=tab[((size_t)(i>>3)*bn[1]+(j>>3))*bn[2]+(k>>3)];return t<0?-1:vid[(size_t)t*512+(((i&7)<<6)|((j&7)<<3)|(k&7))];};
    vector<vector<uint32_t>>ti(nbk);
    #pragma omp parallel for schedule(dynamic,16)
    for(int t=0;t<nbk;t++){int bi=bl[t],be=bi%bn[2],bb=(bi/bn[2])%bn[1],ba=bi/bn[2]/bn[1];for(int q=0;q<512;q++){int i=ba*8+(q>>6),j=bb*8+((q>>3)&7),k=be*8+(q&7);F a=f[(size_t)t*512+q];for(int ax=0;ax<3;ax++){F*o=at(i+(ax==0),j+(ax==1),k+(ax==2));F b=o?*o:0;if((a>iso)==(b>iso))continue;int w0,w1,w2,w3;if(ax==0){w0=vat(i,j-1,k-1);w1=vat(i,j,k-1);w2=vat(i,j,k);w3=vat(i,j-1,k);}else if(ax==1){w0=vat(i-1,j,k-1);w1=vat(i-1,j,k);w2=vat(i,j,k);w3=vat(i,j,k-1);}else{w0=vat(i-1,j-1,k);w1=vat(i,j-1,k);w2=vat(i,j,k);w3=vat(i-1,j,k);}if(w0<0||w1<0||w2<0||w3<0)continue;if(a<b)swap(w1,w3);uint32_t A=w0,E=w1,Cc=w2,D=w3;V d1=P_[A]-P_[Cc],d2=P_[E]-P_[D];if(dot(d1,d1)<dot(d2,d2)){for(uint32_t z:{A,E,Cc,A,Cc,D})ti[t].push_back(z);}else{for(uint32_t z:{A,E,D,E,Cc,D})ti[t].push_back(z);}}}}
    vector<uint32_t>I;for(auto&a:ti)I.insert(I.end(),a.begin(),a.end());
    // drop tiny components; fast ones are spray and are drawn as droplets (tools/drops.py uses the same particle rule)
    {vector<uint32_t>u(P_.size());for(size_t i=0;i<u.size();i++)u[i]=i;auto fd=[&](uint32_t a){while(u[a]!=a){u[a]=u[u[a]];a=u[a];}return a;};for(size_t i=0;i<I.size();i+=3){uint32_t a=fd(I[i]),b=fd(I[i+1]);if(a!=b)u[a]=b;b=fd(I[i]);uint32_t e=fd(I[i+2]);if(b!=e)u[e]=b;}vector<uint32_t>cn(u.size(),0);for(size_t i=0;i<I.size();i+=3)cn[fd(I[i])]++;vector<uint32_t>J;vector<F>cs(u.size(),0);vector<uint32_t>ck(u.size(),0);for(size_t i=0;i<I.size();i+=3){uint32_t r=fd(I[i]);if(cn[r]>=420||ck[r]>24)continue;ck[r]++;V x=P_[I[i]];F bd=1e9f,sp=0;auto nn=[&](uint32_t j,const vector<V>&Q,size_t off){V e=Q[j]-x;F r2=dot(e,e);if(r2<bd){bd=r2;sp=sqrtf(dot(vel[off+j],vel[off+j]));}};ha.each(x,[&](uint32_t j){nn(j,pa,0);});hb.each(x,[&](uint32_t j){nn(j,pb,split);});cs[r]+=sp;}
      for(size_t i=0;i<I.size();i+=3)if(cn[fd(I[i])]>=(cs[fd(I[i])]>1.2f*ck[fd(I[i])]?420u:40u))for(int q=0;q<3;q++)J.push_back(I[i+q]);I.swap(J);vector<int32_t>mp(P_.size(),-1);vector<V>Q;for(auto&i:I){if(mp[i]<0){mp[i]=Q.size();Q.push_back(P_[i]);}i=mp[i];}P_.swap(Q);}
    size_t nv=P_.size(); // Taubin smoothing (shape preserving)
    // foam on the pool is smoothed more (its lumps are single particles, not waves), and so is calm water; falling water keeps its detail
    vector<F>fw(nv);{vector<V>ac(nv);vector<F>ct(nv);
      #pragma omp parallel for schedule(dynamic,512)
      for(size_t i=0;i<nv;i++){V x=P_[i];F sa=0,sv=0,ss=1e-9f;auto acc=[&](uint32_t j,size_t off,const vector<V>&Q){V r=Q[j]-x;F r2=dot(r,r);if(r2<Rc*Rc){F t=1-r2/(Rc*Rc);t*=t;sa+=air[off+j]*t;sv-=vel[off+j].z*t;ss+=t;}};ha.each(x,[&](uint32_t j){acc(j,0,pa);});hb.each(x,[&](uint32_t j){acc(j,split,pb);});F a=(sa/ss-.12f)/.3f,b=1-(sv/ss-.8f)/1.0f;a=min(1.f,max(0.f,a));b=min(1.f,max(0.f,b));fw[i]=b*(.80f+.20f*a);}
      for(int it=0;it<28;it++){F mu=(it&1)?-.52f:.50f;fill(ac.begin(),ac.end(),V{0,0,0});fill(ct.begin(),ct.end(),0);for(size_t i=0;i<I.size();i+=3)for(int q=0;q<3;q++){uint32_t a=I[i+q],b=I[i+(q+1)%3];ac[a]=ac[a]+P_[b];ct[a]++;ac[b]=ac[b]+P_[a];ct[b]++;}for(size_t i=0;i<nv;i++)if(ct[i]>0)P_[i]=P_[i]+(ac[i]*(1/ct[i])-P_[i])*(mu*(it<4?max(.65f,fw[i]):fw[i]));}}
    vector<V>Nn(nv,{0,0,0}),Vv(nv);vector<F>Aa(nv); for(size_t i=0;i<I.size();i+=3){V a=P_[I[i]],b=P_[I[i+1]],e=P_[I[i+2]];V m=cross(b-a,e-a);for(int q=0;q<3;q++)Nn[I[i+q]]=Nn[I[i+q]]+m;}
    #pragma omp parallel for schedule(dynamic,512)
    for(size_t i=0;i<nv;i++){V x=P_[i];const F e=g*1.3f;V gr={samp({x.x+e,x.y,x.z},0)-samp({x.x-e,x.y,x.z},0),samp({x.x,x.y+e,x.z},0)-samp({x.x,x.y-e,x.z},0),samp({x.x,x.y,x.z+e},0)-samp({x.x,x.y,x.z-e},0)};F l=sqrtf(dot(gr,gr)),lm=sqrtf(dot(Nn[i],Nn[i]))+1e-12f;V m=Nn[i]*(1/lm);if(l>1e-4f){V q=gr*(-1/l);F bl=max(0.f,dot(q,m));bl*=.65f*(1-fw[i]);m=m*(1-bl)+q*bl;F z=sqrtf(dot(m,m))+1e-9f;m=m*(1/z);}Nn[i]=m;
      V sv={0,0,0};F sa=0,ss=1e-9f;auto acc=[&](uint32_t j,size_t off,const vector<V>&Q){V r=Q[j]-x;F r2=dot(r,r);if(r2<Rc*Rc){F t=1-r2/(Rc*Rc);t=t*t*wt_[off+j]+1e-6f;sv=sv+vel[off+j]*t;sa+=air[off+j]*t;ss+=t;}};ha.each(x,[&](uint32_t j){acc(j,0,pa);});hb.each(x,[&](uint32_t j){acc(j,split,pb);});Vv[i]=sv*(1/ss);Aa[i]=sa/ss;}
    char b[64];snprintf(b,64,"/s%04d.bin",fr);FILE*o=fopen((out+b).c_str(),"wb");uint32_t h2[2]={(uint32_t)nv,(uint32_t)(I.size()/3)};fwrite(h2,4,2,o);fwrite(hd,8,3,o);fwrite(P_.data(),12,nv,o);fwrite(Nn.data(),12,nv,o);fwrite(Vv.data(),12,nv,o);fwrite(Aa.data(),4,nv,o);fwrite(I.data(),4,I.size(),o);fclose(o);
    double el=chrono::duration<double>(chrono::steady_clock::now()-T0).count();fprintf(stderr,"frame %d particles %zu verts %zu tris %zu blocks %d %.2fs\n",fr,n,nv,I.size()/3,nbk,el);} return 0;}
