#include "human.h"
#include <unistd.h>
Pose P=thePose();
LCH skinCol(V3 p){p.y=squash(p.y);float ax=std::fabs(p.x);V3 q(ax,p.y,p.z);LCH c{.825f,.063f,46};auto add=[&](LCH t,float w){c=lmix(c,t,sat(w));};
 add({.79f,.095f,28},br(q,{3.9f,-2.8f,8.0f},{1.45f,1.05f,2.2f},.60f));add({.79f,.085f,30},br(q,{0,-3.5f,11.0f},{.75f,.6f,.9f},.40f));add({.80f,.075f,32},br(q,{0,-10.0f,9.4f},{1.1f,.7f,1},.28f));
 add({.77f,.075f,25},br(q,{3.4f,.75f,8.4f},{1.2f,.42f,1.4f},.42f));add({.78f,.055f,355},br(q,{3.0f,-1.05f,8.6f},{1.0f,.30f,1.2f},.22f));add({.74f,.10f,28},br(q,{7.0f,-1.6f,-.2f},{1.0f,3,2},.45f));
 float n=fbm(p*1.1f,3),f=fbm(p*9.f,3);c.L+=.012f*n+.010f*f;c.h+=3*n;c.C+=.004f*f;
 float yu=lipU(ax),yl=lipLo(ax),ym=lipM(ax);if(p.z>7.5f&&ax<MW+.2f){float e=min(yu-p.y,p.y-yl);float m=sstep(-.05f,.07f,e)*(1-sstep(MW-.05f,MW+.12f,ax));LCH l{.715f,.108f,18};l.L+=.020f*std::sin(ax*26+3*vnoise(p*3.f))*gaus(ax,1.6f)+(p.y<ym?.025f:-.02f);add(l,m*.92f);add({.40f,.10f,18},std::exp(-.5f*sq((p.y-ym)/.045f))*(1-sstep(MW-.1f,MW+.15f,ax))*.9f);}
 if(p.z>EY.cz){float w=std::fabs(p.y-lidU(ax));if(ax>EY.x0&&ax<EY.x1){add({.50f,.055f,35},std::exp(-.5f*sq((p.y-lidU(ax)-.02f)/.07f))*.75f);add({.78f,.075f,25},std::exp(-.5f*sq((p.y-lidL(ax))/.06f))*.4f);add({.66f,.065f,32},std::exp(-.5f*sq((p.y-lidU(ax)-.36f)/.08f))*.35f);}(void)w;}
 add({.45f,.10f,25},br(q,{.46f,-4.24f,9.85f},{.20f,.28f,.36f},.95f));return c;}
int main(int ac,char**av){if(ac>1&&chdir(av[1]))return 1;auto F=[](V3 p){return headSDF(p);};
 auto rad=[](V3 p){float ax=std::fabs(p.x);float r=.30f;float face=sstep(3.0f,6.5f,p.z)*sstep(-13.f,-10.5f,p.y)*(1-sstep(5.f,8.f,p.y));r=mix(r,.085f,face);float eye=std::exp(-.5f*(sq((ax-3.2f)/1.3f)+sq((p.y-.1f)/.8f)))*(p.z>6?1:0),mo=std::exp(-.5f*(sq(ax/2.0f)+sq((p.y+6.6f)/.75f)))*(p.z>7?1:0),no=std::exp(-.5f*(sq(ax/1.3f)+sq((p.y+4.2f)/.7f)))*(p.z>8.5f?1:0);r=mix(r,.046f,sat(max(max(eye,mo),no)*1.4f));return r;};
 Set o;auto run=[&](V3 lo,V3 hi,float rm,float co,int sd,std::function<bool(V3)> keep){auto pts=implicitPoints(F,lo,hi,rad,rm,sd,co);for(auto&s:pts){if(!keep(s.p))continue;LCH c=skinCol(s.p);G g=disc(P.toW(s.p),P.hr*s.n,P.hr*s.t,s.su*.0062f,s.sv*.0062f,min(s.r*.0016f,.0002f),c.lin(),5.f);g.mat=SKIN;float ax=std::fabs(s.p.x);float sy=squash(s.p.y);bool lip=s.p.z>7.5f&&sy<lipU(ax)&&sy>lipLo(ax)&&ax<MW;g.spec=lip?.95f:.42f;g.rough=lip?.26f:.40f;if(!lip){g.spec*=.75f+.5f*sat(gaus(ax,1.2f)*sstep(-5,0,s.p.y));}g.fl=F_MIRROR|(s.r<.2f?F_LOD:0);o.add(g);}};
 auto isFace=[](V3 p){return p.z>4.2f&&p.y>-12&&p.y<8.0f;};
 run({-7.6f,-12.2f,4.0f},{7.6f,8.2f,12.2f},.31f,.16f,3,isFace);
 run({-8.5f,-13.0f,-10.5f},{8.5f,11.8f,9.5f},.31f,.5f,4,[&](V3 p){return !isFace(p)&&p.y>-12.2f;});
 // 目：白目・虹彩・瞳孔・角膜
 V3 gazeL=nrm(V3(-.19f,-.135f,1)); // 落ちる雫と手のひらへ
 for(int sd=-1;sd<=1;sd+=2){V3 c(sd*EY.cx,EY.cy,EY.cz);V3 g0=nrm(gazeL+V3(-sd*.045f,0,0));M3 E=frameZ(g0);const float ri=.700f,rp=.285f;Rng r(sd+9);
  auto put=[&](float th,float ph,float h){V3 d(std::sin(th)*std::cos(ph),std::sin(th)*std::sin(ph),std::cos(th));float rr=std::sin(th)*EY.R;V3 n=d;float R=EY.R;float iris=1-sstep(ri-.03f,ri+.03f,rr);R-=iris*.10f*(1-rr/ri*.5f);V3 p=c+E*(d*R);if(E.z.z*0+p.z<EY.cz+.1f)return;float ax=std::fabs(p.x);if(ax<EY.x0-.25f||ax>EY.x1+.25f||p.y>lidU(ax)+.25f||p.y<lidL(ax)-.25f)return;
   LCH col{.90f,.016f,75};float ed=std::exp(-sq((ax-EY.x0)/.45f));col=lmix(col,{.82f,.05f,28},.60f*ed+.10f*std::exp(-sq((ax-EY.x1)/.3f)));col.L-=.02f*sat(fbm(p*7.f,3)*2);
   float q=rr/ri;LCH ir=lmix({.66f,.088f,168},{.50f,.080f,212},sstep(.35f,.95f,q));float fib=fbm(V3(std::cos(ph)*7,std::sin(ph)*7,rr*2.2f+sd),4,.6f);float fib2=vnoise(V3(std::cos(ph)*22,std::sin(ph)*22,rr*1.5f));ir.L+=.10f*fib+.06f*fib2;ir=lmix(ir,{.74f,.12f,92},std::exp(-sq((q-.50f)/.13f))*.6f*(.6f+fib));ir.L-=.10f*sstep(0,1,(p.y-EY.cy)/ri+.1f);ir=lmix(ir,{.22f,.05f,215},sstep(.80f,1.0f,q)*.85f);ir=lmix(ir,{.13f,.03f,290},1-sstep(rp-.03f,rp+.025f,rr));
   col=lmix(col,ir,iris);G g=disc(P.toW(p),P.hr*(E*n),P.hr*perp(E*n),h*.0060f,h*.0060f,.00008f,col.lin()*(iris>.5f?1.25f:1.f),6);g.mat=MATTE;g.spec=0;g.fl=F_MIRROR;o.add(g);
   };
  float h=.030f;for(float rr=0;rr<1.25f;){float hh=rr<ri+.05f?h:.055f;float th=std::asin(min(rr/EY.R,1.f));int m=max(1,(int)(TAU*rr/hh));for(int i=0;i<m;i++)put(th,TAU*(i+r.u(-.2f,.2f)+.37f*m)/m,hh);rr+=hh*.9f;}
  // 角膜の膜：ほぼ透明で、窓と太陽だけを映す
  for(float th=0;th<1.0f;th+=.030f){int m=max(1,(int)(TAU*std::sin(th)/.030f));for(int i=0;i<m;i++){float ph=TAU*(i+.5f*(int(th/.030f)&1))/m;V3 d(std::sin(th)*std::cos(ph),std::sin(th)*std::sin(ph),std::cos(th));float bul=.10f*std::exp(-sq(th/.42f));V3 n=nrm(d+V3(d.x,d.y,0)*(.85f*std::exp(-sq(sq(th/.56f)))));V3 p=c+E*(d*(EY.R+.012f+bul));float ax=std::fabs(p.x);if(p.z<EY.cz+.1f||ax<EY.x0-.1f||ax>EY.x1+.1f||p.y>lidU(ax)+.12f||p.y<lidL(ax)-.12f)continue;G g=disc(P.toW(p),P.hr*(E*n),P.hr*perp(E*n),.00028f,.00028f,.00006f,oklch(.30f,.03f,250)*.12f,1.f);g.mat=CORNEA;g.spec=1;g.fl=F_NOSHADOW;o.add(g);}}
  // 目頭の涙丘
  V3 tc(sd*(EY.x0+.10f),EY.y0+.02f,EY.cz+.98f);for(int i=0;i<60;i++){V3 q=tc+V3(r.n()*.06f,r.n()*.05f,r.n()*.03f);G g=disc(P.toW(q),P.hr*V3(0,0,1),P.hr*V3(1,0,0),.00035f,.0003f,.0001f,oklch(.70f,.10f,24),4);g.mat=GLOSS;g.spec=.9f;g.rough=.15f;o.add(g);}
  // まつげ・下まつげ
  auto lash=[&](float t,bool up,float L,float lat){t+=.010f*std::sin(t*95+sd);lat+=.16f*std::sin(t*47+sd*2);L*=1+.16f*std::sin(t*61);float x=mix(EY.x0+.12f,EY.x1-.03f,t);float y=up?lidU(x):lidL(x);float dz=sq(EY.R+.13f)-sq(x-EY.cx)-sq(y-EY.cy);V3 b(x,y,EY.cz+std::sqrt(max(dz,.05f))+(up?.03f:.0f));V3 out=nrm(V3((x-EY.cx)*.42f+lat+.10f,up?-.02f:-.40f,1));V3 upv(0,up?1:-.55f,0);int m=7;V3 q=b;for(int k=0;k<m;k++){float s=(k+1.f)/m;V3 dir=nrm(out*(1-s*.75f)+upv*(.10f+s*1.05f)+V3((x-EY.cx)*.30f*s,0,0));V3 e=q+dir*(L/m);V3 A(q.x*sd,q.y,q.z),B(e.x*sd,e.y,e.z);G g=needle(P.toW(A),P.toW(B),.000075f*(1-.72f*s)*(up?1.25f:.8f),oklch(.27f,.045f,45),up?3.f:1.3f);g.mat=MATTE;g.fl=F_MIRROR|F_NOSHADOW;o.add(g);q=e;}};
  for(int i=0;i<120;i++){float t=std::pow((i+r.f())/120,.85f);lash(t,true,(.22f+.40f*sstep(0,.80f,t)-.10f*sstep(.92f,1,t))*r.u(.78f,1.1f),r.u(-.13f,.13f));}for(int i=0;i<64;i++){float t=mix(.18f,.97f,(i+r.f())/64);lash(t,false,(.17f+.16f*t)*r.u(.7f,1.15f),r.u(-.12f,.12f));}
  // アイライン
  for(int i=0;i<90;i++){float t=i/89.f,x=mix(EY.x0+.1f,EY.x1,t),y=lidU(x)-.005f;float dz=sq(EY.R+.115f)-sq(x-EY.cx)-sq(y-EY.cy);V3 b(x*sd,y,EY.cz+std::sqrt(max(dz,.05f)));G g=disc(P.toW(b),P.hr*V3(0,-.3f,1),P.hr*V3(1,0,0),.00024f,.00016f+.00012f*t,.0001f,oklch(.30f,.045f,38),1.6f+1.6f*t);g.fl=F_MIRROR|F_NOSHADOW;o.add(g);}
  // 眉
  for(int i=0;i<760;i++){float t=r.f();float x=mix(1.35f,4.95f,t);float yc=1.74f+.42f*std::sin(min(t*1.18f,1.f)*PI*.5f)-.52f*sstep(.62f,1.f,t)*sstep(.55f,1,t);float w=mix(.38f,.09f,std::pow(t,1.4f))*sstep(-.05f,.12f,t);float v=clampf(r.n()*.5f,-1,1);float y=yc+v*w;V3 p(x,y,9.6f);for(int k=0;k<14;k++)p.z-=headSDF(p)*.8f;if(p.z<3)continue;V3 dir=nrm(V3(.75f+.35f*t,mix(.75f,-.32f,sstep(0,.75f,t))-.3f*v,-.42f*t-.05f));float L=.40f*r.u(.7f,1.2f)*(1-.35f*t);V3 q=p;for(int k=0;k<4;k++){float s=(k+1)/4.f;V3 e=q+nrm(dir+V3(0,-.25f*s,-.1f*s))*(L/4);float h=headSDF(e);e.z-=(h-.045f)*.8f;V3 A(q.x*sd,q.y,q.z),B(e.x*sd,e.y,e.z);G g=needle(P.toW(A),P.toW(B),.00014f*(1-.6f*s),oklch(.51f+r.u(-.05f,.04f),.068f,58),.70f);g.fl=F_MIRROR|F_NOSHADOW;o.add(g);q=e;}}}
 o.save("face.gs");}
