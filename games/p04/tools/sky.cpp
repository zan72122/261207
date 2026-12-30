// 昼・夕・夜の空と雲海を一枚のパノラマに描く。背景と、焼き付けの環境光の両方に使う。
// 使い方: sky OUTDIR W H   出力: sky_{day,dusk,night}.f32 (RGB float, 上が天頂。縦は地平線付近を細かくした sqrt 写像)
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <thread>
#include <string>
#include <algorithm>
#include <functional>
using namespace std; typedef float f;
struct V{f x,y,z;}; static V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};} static V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};} static V operator*(V a,f b){return{a.x*b,a.y*b,a.z*b};} static V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
static f dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static V norm(V a){return a*(1/sqrtf(dot(a,a)));} static f ss(f a,f b,f x){f t=min(1.f,max(0.f,(x-a)/(b-a)));return t*t*(3-2*t);} static f mixf(f a,f b,f t){return a+(b-a)*t;} static V mixv(V a,V b,f t){return a+(b-a)*t;}
const int NN=128; static vector<f> P3,W3;
static unsigned hs(int x,int y,int z,int s){unsigned h=x*374761393u+y*668265263u+z*2147483647u+s*1274126177u;h=(h^(h>>13))*1274126177u;return h^(h>>16);} static f h1(int x,int y,int z,int s){return (hs(x,y,z,s)&0xffffff)/16777215.f;}
static f grad(int x,int y,int z,f dx,f dy,f dz,int p,int s){x=((x%p)+p)%p;y=((y%p)+p)%p;z=((z%p)+p)%p;f a=h1(x,y,z,s)*6.2831853f,c=h1(x,y,z,s+7)*2-1,r=sqrtf(1-c*c);return dx*r*cosf(a)+dy*c+dz*r*sinf(a);}
static f perl(f x,f y,f z,int p,int s){int i=floorf(x),j=floorf(y),k=floorf(z);x-=i;y-=j;z-=k;auto q=[](f t){return t*t*t*(t*(t*6-15)+10);};f u=q(x),v=q(y),w=q(z);
 auto g=[&](int a,int b,int c){return grad(i+a,j+b,k+c,x-a,y-b,z-c,p,s);};return mixf(mixf(mixf(g(0,0,0),g(1,0,0),u),mixf(g(0,1,0),g(1,1,0),u),v),mixf(mixf(g(0,0,1),g(1,0,1),u),mixf(g(0,1,1),g(1,1,1),u),v),w);}
static f worl(f x,f y,f z,int p,int s){int i=floorf(x),j=floorf(y),k=floorf(z);f m=9;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){int X=((i+a)%p+p)%p,Y=((j+b)%p+p)%p,Z=((k+c)%p+p)%p;f dx=i+a+h1(X,Y,Z,s)-x,dy=j+b+h1(X,Y,Z,s+1)-y,dz=k+c+h1(X,Y,Z,s+2)-z;m=min(m,dx*dx+dy*dy+dz*dz);}return 1-min(1.f,sqrtf(m));}
static f smp(const vector<f>&T,f x,f y,f z){x=(x-floorf(x))*NN;y=(y-floorf(y))*NN;z=(z-floorf(z))*NN;int i=x,j=y,k=z;f u=x-i,v=y-j,w=z-k;i&=127;j&=127;k&=127;int a=(i+1)&127,b=(j+1)&127,c=(k+1)&127;auto g=[&](int p,int q,int r){return T[(r*NN+q)*NN+p];};
 return mixf(mixf(mixf(g(i,j,k),g(a,j,k),u),mixf(g(i,b,k),g(a,b,k),u),v),mixf(mixf(g(i,j,c),g(a,j,c),u),mixf(g(i,b,c),g(a,b,c),u),v),w);}
static void par(int n,function<void(int)>g){vector<thread>t;for(int k=0;k<4;k++)t.emplace_back([&,k]{for(int i=k;i<n;i+=4)g(i);});for(auto&x:t)x.join();}
// ---- 大気 ----
static V atmo(V d,V s,f I){const f Re=6371e3,Ra=6471e3;const V bR={5.5e-6f,13.0e-6f,28.4e-6f};const f bM=7e-6f; f y=max(d.y,-0.002f);d=norm(V{d.x,y,d.z});V o={0,Re+2400,0};f b=dot(o,d),c=dot(o,o)-Ra*Ra;f tm=-b+sqrtf(max(0.f,b*b-c));const int N=28;V rR={0,0,0},rM={0,0,0};f oR=0,oM=0;f mu=dot(d,s),pR=3/(16*3.14159f)*(1+mu*mu),g=.76f,pM=3/(8*3.14159f)*((1-g*g)*(1+mu*mu))/((2+g*g)*powf(1+g*g-2*g*mu,1.5f));f t0=0;
 for(int i=0;i<N;i++){f t1=tm*powf((i+1.f)/N,2.2f),ds=t1-t0;V p=o+d*((t0+t1)*.5f);t0=t1;f h=sqrtf(dot(p,p))-Re;f hR=expf(-h/7994)*ds,hM=expf(-h/1200)*ds;oR+=hR;oM+=hM;f bb=dot(p,s),cc=dot(p,p)-Ra*Ra,tl=-bb+sqrtf(max(0.f,bb*bb-cc));f dl=tl/8,lR=0,lM=0;bool sh=false;for(int j=0;j<8;j++){V q=p+s*((j+.5f)*dl);f hh=sqrtf(dot(q,q))-Re;if(hh<-400){sh=true;break;}lR+=expf(-hh/7994)*dl;lM+=expf(-hh/1200)*dl;}
  if(sh)continue;f oz=0.35f;V tau={bR.x*(oR+lR)+bM*1.1f*(oM+lM)+oz*1.0e-6f*(oR+lR)*.8f,bR.y*(oR+lR)+bM*1.1f*(oM+lM)+oz*2.6e-6f*(oR+lR)*.8f,bR.z*(oR+lR)+bM*1.1f*(oM+lM)};V a={expf(-tau.x),expf(-tau.y),expf(-tau.z)};rR=rR+a*hR;rM=rM+a*hM;}
 V r=rR*bR*pR+rM*bM*pM; // 多重散乱の代用：青みを薄く足す
 return r*I;}
struct Look{V sun;V sunC;f atmI;V amb;f cover;int night;f haze;V hazeC;};
// ---- 雲海の高さ ----
static f seaTop(f x,f z){f a=smp(P3,x/2600,.31f,z/2600),b=smp(W3,x/900+.2f,.12f,z/900),c=smp(W3,x/310,.44f,z/310+.3f);return -66+120*(a-.45f)+78*(b-.45f)*(.6f+.8f*a)+20*(c-.4f);}
static f seaDen(V p){f top=seaTop(p.x,p.z);f d=(top-p.y)/15.f;if(d<-1.2f)return 0;f e=smp(W3,p.x/120,p.y/120,p.z/120)*.62f+smp(W3,p.x/43,p.y/43,p.z/43)*.28f+smp(P3,p.x/22,p.y/22,p.z/22)*.10f;d+=(e-.52f)*2.6f;return min(1.f,max(0.f,d))*.085f;}
static f cuDen(V p,f cov){f h=(p.y-1500)/900.f;if(h<0||h>1)return 0;f a=smp(P3,p.x/9000,p.y/9000,p.z/9000+.37f);f b=smp(W3,p.x/2600,p.y/2600,p.z/2600);f prof=ss(0,.12f,h)*ss(1,.35f,h);f d=(a*.62f+b*.48f)*prof-(1-cov);if(d<=0)return 0;f e=smp(W3,p.x/700,p.y/700,p.z/700)*.6f+smp(W3,p.x/240,p.y/240,p.z/240)*.3f+smp(P3,p.x/110,p.y/110,p.z/110)*.1f;d-=(1-e)*.17f;return max(0.f,min(1.f,d*5))*.010f;}
static f phase(f mu){auto hg=[](f m,f g){return (1-g*g)/(12.566f*powf(1+g*g-2*g*m,1.5f));};return .7f*hg(mu,.62f)+.3f*hg(mu,-.18f)+.02f;}
static V star(V d){ // 天の川と微光星（明るい星は実行側で点として描く）
 V n=norm(V{.48f,.42f,-.77f});f b=dot(d,n);V u=norm(V{n.y,-n.x,0});V w={n.y*u.z-n.z*u.y,n.z*u.x-n.x*u.z,n.x*u.y-n.y*u.x};f lon=atan2f(dot(d,w),dot(d,u));
 f n1=smp(P3,d.x*.9f,d.y*.9f,d.z*.9f+.2f),n2=smp(P3,d.x*2.3f+.4f,d.y*2.3f,d.z*2.3f),n3=smp(W3,d.x*1.7f,d.y*1.7f,d.z*1.7f+.6f),n4=smp(P3,d.x*5.1f,d.y*5.1f+.3f,d.z*5.1f);
 f bb=b+.10f*(n1-.5f);f core=expf(-bb*bb/.020f),wide=expf(-bb*bb/.10f);f bul=expf(-powf(remainderf(lon-1.0f,6.2831853f),2)/.9f);f dust=ss(.46f,.74f,n2*.55f+n3*.45f+.10f*n4)*expf(-powf(b+.015f+.05f*(n1-.5f),2)/.006f);
 f I=(wide*.20f+core*(.50f+.75f*bul))*(.55f+.9f*(n2*.5f+n4*.5f))*(1-.78f*dust);V c=mixv(V{.62f,.74f,1.05f},V{1.10f,.86f,.80f},min(1.f,core*(.35f+.6f*bul)));
 return c*(I*.16f);}
int main(int ac,char**av){string out=av[1];int W=atoi(av[2]),H=atoi(av[3]);P3.resize(NN*NN*NN);W3.resize(NN*NN*NN);
 par(NN,[&](int k){for(int j=0;j<NN;j++)for(int i=0;i<NN;i++){f x=(f)i/NN,y=(f)j/NN,z=(f)k/NN;f a=0,am=1,s=0;for(int o=0;o<5;o++){int p=4<<o;a+=am*perl(x*p,y*p,z*p,p,11+o);s+=am;am*=.5f;}P3[(k*NN+j)*NN+i]=min(1.f,max(0.f,a/s*1.25f+.5f));f w=0;am=1;s=0;for(int o=0;o<3;o++){int p=4<<o;w+=am*worl(x*p,y*p,z*p,p,31+o*3);s+=am;am*=.5f;}W3[(k*NN+j)*NN+i]=w/s;}});
 V sD=norm(V{-.80f,.62f,.28f}),sK=norm(V{-.93f,.055f,.30f}),mN=norm(V{.52f,.66f,.50f});
 Look L[3]={{sD,{4.6f,4.25f,3.65f},17.f,{.46f,.60f,.86f},.475f,0,1.f,{.74f,.86f,1.02f}},{sK,{4.4f,1.75f,.62f},17.f,{.40f,.34f,.46f},.50f,0,1.f,{1.12f,.62f,.42f}},{mN,{.50f,.62f,.86f},0,{.055f,.078f,.135f},.345f,1,1.f,{.062f,.092f,.160f}}};const char*nm[3]={"day","dusk","night"};
 int only=ac>4?atoi(av[4]):-1;
 for(int q=0;q<3;q++){if(only>=0&&q!=only)continue;Look&l=L[q];vector<f>img(W*H*3);
  par(H,[&](int j){for(int i=0;i<W;i++){f v=1-(j+.5f)/H;f e=(v-.5f)*2;e=(e<0?-1:1)*e*e*1.5707963f;f a=((i+.5f)/W)*6.2831853f-3.14159265f;V d={sinf(a)*cosf(e),sinf(e),cosf(a)*cosf(e)};
   f mu=dot(d,l.sun);V sky;if(l.night){f h=max(d.y,0.f);sky=mixv(V{.050f,.082f,.150f},V{.0125f,.0230f,.060f},powf(h,.42f));sky=sky+V{.05f,.07f,.11f}*(.55f*powf(max(mu,0.f),24))+V{.030f,.045f,.075f}*powf(max(mu,0.f),4);sky=sky+star(d)*ss(.0f,.22f,d.y);}
   else{sky=atmo(d,l.sun,l.atmI);f bg=q==1?.05f:.035f;sky=sky+V{.35f,.62f,1.f}*bg;
    if(q==1){f h=max(d.y,0.f);sky=sky*1.15f+V{.30f,.10f,.22f}*(.42f*expf(-powf((h-.16f)/.14f,2)))*(.55f+.45f*max(0.f,-mu))+V{.9f,.38f,.12f}*(.32f*expf(-h*9))*(.35f+.65f*powf(max(0.f,.5f+.5f*mu),3));}}
   if(d.y>=0)sky=mixv(sky,l.hazeC,.5f*expf(-d.y*16));V o={0,3,0};f T=1;V C={0,0,0};f ph=phase(mu)*3.1f;
   // 上層の積雲
   if(d.y>.03f&&l.cover>0){f t0=1497/d.y,t1=2397/d.y;t1=min(t1,t0+16000.f);int n=56;f ds=(t1-t0)/n;f jt=h1(i,j,q,5);V cc={0,0,0};f tc=1;f fd=expf(-t0/42000.f)*ss(.03f,.09f,d.y);for(int k=0;k<n&&tc>.02f;k++){V p=o+d*(t0+(k+jt)*ds);f D=cuDen(p,l.cover);if(D<=0)continue;f sh=0;f st=70;for(int m=0;m<6;m++){sh+=cuDen(p+l.sun*(st*(m+.5f)),l.cover)*st;st*=1.45f;}f be=expf(-sh)*.75f+expf(-sh*.22f)*.25f;f hh=(p.y-1500)/900;V li=l.sunC*(be*(min(ph,1.6f)*.62f+.05f)*(1-.55f*expf(-D*900)))+l.amb*(.45f+.55f*hh);f a=1-expf(-D*ds);cc=cc+li*(a*tc);tc*=1-a;}
    f a=(1-tc)*fd;V col=tc<1?cc*(1/(1-tc+1e-5f)):cc;sky=sky*(1-a)+col*a;}
   // 雲海
   if(d.y<.075f){f t=18,tc=1;V cc={0,0,0};f wd=0,ws=0;f g=1.034f;f jt=h1(i,j,q,9);t*=1+jt*.012f;while(t<16000&&tc>.015f){V p=o+d*t;if(p.y>70&&d.y>0)break;f ds=t*(g-1);if(p.y<-320)break;f D=p.y<72?seaDen(p):0;if(D>0){f sh=0,st=7;for(int m=0;m<6;m++){sh+=seaDen(p+l.sun*(st*(m+.5f)))*st;st*=1.7f;}f be=expf(-sh*1.25f)*.80f+expf(-sh*.20f)*.20f;f dep=ss(-34,16,p.y-seaTop(p.x,p.z)+10)*ss(-125,-20,p.y);V li=l.sunC*((l.night?.62f:1.f)*be*(min(ph,1.1f)*.34f+.115f)*(1-.5f*expf(-D*220)))+l.amb*(.22f+.62f*dep);f a=1-expf(-D*ds);cc=cc+li*(a*tc);wd+=t*a*tc;ws+=a*tc;tc*=1-a;}t+=ds;}
    f al=1-tc;if(al>0){V col=cc*(1/al);f dist=wd/ws;f hz=1-expf(-dist/4300.f*l.haze);V hc=sky;if(d.y<0){V dd=norm(V{d.x,.004f,d.z});hc=l.night?mixv(V{.050f,.082f,.150f},V{.075f,.105f,.18f},.6f)+V{.03f,.045f,.075f}*powf(max(dot(dd,l.sun),0.f),4):atmo(dd,l.sun,l.atmI)+V{.35f,.62f,1.f}*.035f;if(q==1){hc=hc*1.15f+V{.9f,.38f,.12f}*(.32f)*(.35f+.65f*powf(max(0.f,.5f+.5f*dot(dd,l.sun)),3));}}hc=mixv(hc,l.hazeC,.5f);col=mixv(col,hc,hz);sky=sky*(1-al)+col*al;}
    if(d.y<0&&tc>.01f){sky=sky*(1-tc)+l.hazeC*(tc*.9f);} }
   f*o_=&img[(j*W+i)*3];o_[0]=max(0.f,sky.x);o_[1]=max(0.f,sky.y);o_[2]=max(0.f,sky.z);}});
  FILE*fp=fopen((out+"/sky_"+nm[q]+".f32").c_str(),"wb");fwrite(img.data(),4,img.size(),fp);fclose(fp);double m[3]={0,0,0};for(int j=0;j<H/2;j++)for(int i=0;i<W;i++)for(int c=0;c<3;c++)m[c]+=img[(j*W+i)*3+c];printf("%s upper mean %.3f %.3f %.3f\n",nm[q],m[0]/(W*H/2),m[1]/(W*H/2),m[2]/(W*H/2));fflush(stdout);}
}
