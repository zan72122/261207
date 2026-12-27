// 髪：一本の流れ＝細長いガウスの連なり。頭皮の上は櫛の流れに沿い、耳の後ろで放して重力で垂らす
#include "human.h"
#include <unistd.h>
Pose P=thePose();
float hairY(float f){const float a[][2]={{0,5.75f},{.34f,5.45f},{.64f,4.25f},{.88f,2.45f},{1.10f,.2f},{1.36f,-1.6f},{1.60f,1.2f},{1.95f,-2.0f},{2.4f,-5.2f},{3.15f,-6.6f}};for(int i=0;i<9;i++)if(f<=a[i+1][0]){float t=(f-a[i][0])/(a[i+1][0]-a[i][0]);return mix(a[i][1],a[i+1][1],t*t*(3-2*t));}return -6.6f;}
const float XP=.55f; // 分け目
V3 gradH(V3 p){float e=.08f;return nrm(V3(headSDF(p+V3(e,0,0))-headSDF(p-V3(e,0,0)),headSDF(p+V3(0,e,0))-headSDF(p-V3(0,e,0)),headSDF(p+V3(0,0,e))-headSDF(p-V3(0,0,e))));}
float skull(V3 p){float d=ell(p,{0,3.3f,-.7f},{7.15f,7.75f,8.9f});return smin(d,ell(p,{0,2.6f,2.3f},{6.45f,6.3f,6.75f}),1.6f);}
V3 gradS(V3 p){float e=.05f;return nrm(V3(skull(p+V3(e,0,0))-skull(p-V3(e,0,0)),skull(p+V3(0,e,0))-skull(p-V3(0,e,0)),skull(p+V3(0,0,e))-skull(p-V3(0,0,e))));}
V3 flow(V3 p,float side){float top=sstep(3,9,p.y);float fr=sstep(1,8,p.z);return nrm(V3(side*(1.0f*top+.25f),-.95f+.25f*fr*top,-.80f-1.0f*fr-.2f*top));}
struct Path{vector<V3> p;bool free=false;int rel=0;};
Path comb(V3 r,float lift,float side,float step,float maxL){float ry=-1.8f+1.5f*vnoise(r*2.7f);Path o;V3 p=r;V3 n=gradS(p);o.p.push_back(p+n*.02f);float s=0;V3 d=flow(p,side);while(s<maxL){V3 n=gradS(p);V3 f=flow(p,side);f=nrm(f-n*dot(f,n));d=nrm(mix(d,f,.35f));p+=d*step;s+=step;float h=lift*sstep(0,3.2f,s)+.05f;p-=gradS(p)*(skull(p)-h);o.p.push_back(p);if(p.y<ry||(p.z<-4.f&&p.y<1.2f))break;}o.rel=o.p.size()-1;return o;}
float bodyCol(V3 w){float d=torsoSDF(w);d=min(d,cone(w,P.toW({0,-6.5f,-1.2f}),NECKW,.050f,.052f));for(int a=0;a<2;a++){const Arm&A=a?AL:AR;V3 c=mix(A.S,A.E,.36f);d=min(d,len((w-c)/V3(.078f,.088f,.078f))*.078f-.078f);d=min(d,cone(w,A.S,A.E,.045f,.036f));}V3 l=P.toL(w);d=min(d,skull(l)*.01f);d=min(d,ell(l,{0,-3.4f,3.3f},{5.6f,6.6f,5.95f})*.01f);return d;}
int main(int ac,char**av){if(ac>1&&chdir(av[1]))return 1;double t0=omp_get_wtime();Rng R(4);const float seg=.0135f; // 1.35cm
 struct Guide{vector<V3> w;V3 rel;int k0;float phase,amp,wl;V3 e1;bool front;};vector<Guide> Gd;
 auto root=[&](Rng&r,bool full,V3&p,float&side){for(;;){V3 d=nrm(V3(r.n(),r.n(),r.n()));p=V3(0,2.8f,0)+d*9;for(int i=0;i<12;i++)p-=gradS(p)*skull(p);float f=std::atan2(std::fabs(p.x),p.z);float hy=hairY(f)+.16f*vnoise(p*1.3f)+.10f*vnoise(p*5.f);if(p.y<hy)continue;if(f<1.3f&&p.y<hy+.5f&&r.f()<.5f)continue;side=p.x>XP?1:-1;return;}};
 // --- 案内の毛束 ---
 for(int i=0;i<230;i++){V3 p;float sd;root(R,true,p,sd);Guide g;Path c=comb(p,R.u(.35f,1.25f),sd,1.2f,40);g.k0=c.rel;for(auto&q:c.p)g.w.push_back(P.toW(q));float total=.60f+R.u(-.08f,.05f);int n=int(total/seg);V3 last=c.p.back();bool L=last.x>0;g.front=L?R.f()<.58f:R.f()<.07f;if(last.z<-6.5f)g.front=false;V3 dir=nrm(g.w.back()-g.w[max(0,(int)g.w.size()-2)]);
  V3 w=g.w.back();while((int)g.w.size()<n){float t=(g.w.size()-g.k0)*seg;V3 aim=g.front?V3((L?1:-1)*(.112f+.034f*R.n()),1.36f,.066f+.012f*R.n()):V3((L?1:-1)*.055f+.01f*R.n(),1.36f,-.13f);V3 to=nrm(V3(aim.x-w.x,0,aim.z-w.z));float pull=w.y>1.37f?.85f*sstep(0,.05f,t):.0f;dir=nrm(dir*.6f+V3(0,-1,0)*.55f+to*pull*.55f);w+=dir*seg;g.w.push_back(w);}
  g.phase=R.f()*TAU;g.amp=R.u(.45f,1.35f);g.wl=R.u(.095f,.165f);g.e1=nrm(V3(R.n(),0,R.n()));Gd.push_back(g);}
 // ロープとして緩める（頭皮の上は固定、体に当たれば押し戻す）
 #pragma omp parallel for schedule(dynamic,2)
 for(size_t q=0;q<Gd.size();q++){auto&g=Gd[q];int n=g.w.size();vector<V3> v(n,V3(0)),pv(n);float off=.006f+.018f*h01(q,1,2);for(int s=0;s<130;s++){float h=.012f;for(int i=g.k0+1;i<n;i++){pv[i]=g.w[i];v[i]=(v[i]+V3(0,-9.8f,-.7f)*h)*.90f;g.w[i]+=v[i]*h;}
   for(int it=0;it<10;it++)for(int i=g.k0+1;i<n;i++){V3 d=g.w[i]-g.w[i-1];float l=len(d);V3 c=d*((l-seg)/max(l,1e-6f));if(i==g.k0+1)g.w[i]-=c;else{g.w[i]-=c*.5f;g.w[i-1]+=c*.5f;}if(i>g.k0+1){V3 m=(g.w[i]+g.w[i-2])*.5f-g.w[i-1];g.w[i-1]+=m*.10f;g.w[i]-=m*.05f;}}
   if(s%2==0)for(int i=g.k0+1;i<n;i++){V3&p=g.w[i];float d=bodyCol(p)-off;if(d<0){float e=.002f;V3 gr=nrm(V3(bodyCol(p+V3(e,0,0))-bodyCol(p-V3(e,0,0)),bodyCol(p+V3(0,e,0))-bodyCol(p-V3(0,e,0)),bodyCol(p+V3(0,0,e))-bodyCol(p-V3(0,0,e))));p-=gr*d;pv[i]=mix(pv[i],p,.4f);}}
   for(int i=g.k0+1;i<n;i++)v[i]=(g.w[i]-pv[i])/h;}
  g.rel=g.w[g.k0];}
 printf("毛束 %.1fs\n",omp_get_wtime()-t0);
 auto wave=[&](const Guide&g,int i,float ph){float t=max(0,i-g.k0)*seg;float a=.0125f*g.amp*sstep(.02f,.22f,t)*(1-.25f*sstep(.4f,.6f,t));float w=TAU*t/g.wl+g.phase+ph;V3 T=nrm(g.w[min(i+1,(int)g.w.size()-1)]-g.w[max(i-1,0)]);V3 e=nrm(g.e1-T*dot(g.e1,T)),f=cross(T,e);return e*(a*std::cos(w))+f*(a*.75f*std::sin(w));};
 int NS=8600;vector<Set> outs(NS);
 #pragma omp parallel for schedule(dynamic,16)
 for(int s=0;s<NS;s++){Rng r(s*17+3);V3 p;float sd;root(r,true,p,sd);bool fly=r.f()<.05f;float lay=std::pow(r.f(),.7f);float lift=.18f+1.15f*lay+(fly?.35f:0);float f0=std::atan2(std::fabs(p.x),p.z);float hd=f0<1.35f?sat((p.y-hairY(f0))/1.7f):1;lift*=mix(.22f,1.f,hd);Path c=comb(p,lift,sd,f0<1.35f?.8f:1.2f,40);vector<V3> w;for(auto&q:c.p)w.push_back(P.toW(q));V3 rel=w.back();
  int bi=0;float bd=1e9f;for(size_t k=0;k<Gd.size();k++){float d=len(Gd[k].rel-rel)*(1+.25f*h01(s,k,3));if(d<bd){bd=d;bi=k;}}auto&g=Gd[bi];V3 o0=rel-g.rel;V3 co;{float a=r.f()*TAU,q=std::sqrt(r.f());co=V3(std::cos(a)*q,0,std::sin(a)*q);}
  int n=(int)g.w.size()-g.k0-int(h01(bi,9,4)*9)-int(r.f()*r.f()*15);float ph=r.n()*.42f,frz=r.u(.5f,1.5f)*(fly?3.5f:1);for(int i=1;i<n;i++){int gi=g.k0+i;float t=i*seg;float cl=sstep(0,.13f,t);float rad=.0205f*(1-.62f*sstep(.16f,.60f,t))*(.65f+.7f*h01(bi,2,5));V3 T=nrm(g.w[min(gi+1,(int)g.w.size()-1)]-g.w[gi-1]);V3 ce=co-T*dot(co,T);V3 q=g.w[gi]+wave(g,gi,ph)+o0*(1-cl)+ce*(rad*cl);q+=V3(vnoise(V3(s*3.1f,t*22,1)),vnoise(V3(s*3.1f,t*22,5))*.5f,vnoise(V3(s*3.1f,t*22,9)))*(.0022f*frz*sstep(0,.2f,t));w.push_back(q);}
  float tone=r.n();LCH ro{.37f,.060f,58},mi{.51f,.078f,66},ti{.64f,.085f,76};int m=w.size();float wd=(fly?.00009f:mix(.00030f,.00019f,lay));
  for(int i=0;i+1<m;i++){float t=i/(m-1.f);LCH cc=t<.4f?lmix(ro,mi,sstep(0,.4f,t)):lmix(mi,ti,(t-.4f)/.6f);cc.L+=.028f*tone+.018f*vnoise(V3(s,t*6,2))-.05f*(1-lay);cc.h+=2.5f*r.n();float ed=mix(sstep(-.3f,3.2f,(float)i),1.f,hd);cc.L+=.10f*(1-ed);G g=needle(w[i],w[i+1],wd*(1-.55f*sstep(.7f,1,t))*mix(.42f,1.f,ed),cc.lin(),(fly?.8f:1.9f)*mix(.45f,1.f,ed),.46f);g.b=cc.lin();g.mat=FIBER;g.spec=.85f;g.rough=.3f+.4f*r.f();g.sway=(SW_HAIR<<5)|int(31*sstep(.25f,1,t));g.fl=F_MIRROR|F_LOD;outs[s].add(g);}}
 // 顔まわりの後れ毛
 Set A;for(auto&s:outs)A.append(s);
 {Rng r(41);for(int i=0;i<460;i++){float f=r.u(0,1.32f),sd=r.f()<.5f?-1:1;V3 d(sd*std::sin(f),0,std::cos(f));V3 p(d.x*9,hairY(f)+r.u(-.10f,.55f),d.z*9);for(int k=0;k<14;k++)p-=gradS(p)*skull(p);V3 fl=nrm(flow(p,p.x>XP?1:-1)*.55f+V3(0,1.1f*gaus(f,.55f),-.3f));float L=r.u(.5f,1.5f);V3 q=p;for(int k=0;k<5;k++){V3 n=gradS(q);V3 dd=nrm(fl-n*dot(fl,n)+V3(r.n(),r.n(),r.n())*.16f);V3 e=q+dd*(L/5)+n*.03f;G g=needle(P.toW(q),P.toW(e),.00007f*(1-.5f*k/5),oklch(.50f,.070f,62),.45f,.5f);g.mat=FIBER;g.spec=.7f;A.add(g);q=e;}}}
 // 分け目：細い線だけ地肌を残し、両側から短い毛をかぶせる
 {const int NP=5200;vector<Set> ps(NP);
  #pragma omp parallel for schedule(dynamic,16)
  for(int s=0;s<NP;s++){Rng r(s*11+9001);float sd=r.f()<.5f?-1:1;float zf=r.f();V3 p;float a=mix(.02f,1.35f,zf);V3 d(0,std::sin(a),std::cos(a));p=V3(XP,2.8f,0)+d*9;float wv=.055f*vnoise(V3(zf*9,3,1))+.02f*vnoise(V3(zf*31,5,1));p.x=XP+wv+sd*(.012f+.05f*r.f()*r.f()+.80f*std::pow(r.f(),2.4f));for(int k=0;k<14;k++){p-=gradS(p)*skull(p);}if(p.y<hairY(std::atan2(std::fabs(p.x),p.z))+.05f)continue;
   float L=r.u(1.6f,4.6f),lift=r.u(.10f,.62f);V3 q=p+gradS(p)*.03f;float tone=r.n();V3 dir=nrm(flow(p,sd)+V3(sd*.5f,.10f*r.n(),.35f*r.n()));int m=int(L/.32f);for(int k=0;k<m;k++){float t=(k+1.f)/m;if(q.y<hairY(std::atan2(std::fabs(q.x),q.z))+.30f)break;V3 n=gradS(q),f=flow(q,sd);f=nrm(f-n*dot(f,n));dir=nrm(mix(dir,f,.22f));dir=nrm(dir-n*dot(dir,n));V3 e=q+dir*.32f;e-=gradS(e)*(skull(e)-(.03f+lift*std::sin(PI*min(t*1.05f,1.f)*.62f)));LCH c=lmix({.35f,.056f,57},{.43f,.068f,62},t);c.L+=.026f*tone;G g=needle(P.toW(q),P.toW(e),.00020f*(k==0?.6f:1.f)*(1-.55f*sstep(.6f,1,t)),c.lin(),1.7f*(1-.5f*sstep(.7f,1,t)),.48f);g.mat=FIBER;g.spec=.85f;g.rough=.3f+.4f*r.f();g.fl=F_MIRROR|F_LOD;ps[s].add(g);q=e;}}
  for(auto&s:ps)A.append(s);
  // 細い線の地肌：髪寄りの暗い色
  Rng r(77);for(int i=0;i<1500;i++){float a=mix(.0f,1.40f,r.f());V3 p=V3(XP,2.8f,0)+V3(0,std::sin(a),std::cos(a))*9;p.x+=r.n()*.05f;for(int k=0;k<12;k++)p-=gradS(p)*skull(p);if(p.y<hairY(std::atan2(std::fabs(p.x),p.z))+.10f)continue;V3 n=gradS(p);A.add(disc(P.toW(p+n*.035f),P.hr*n,P.hr*nrm(V3(0,.1f,1)-n*n.z),.0016f,.0009f,.0002f,oklch(.44f+r.u(-.03f,.03f),.064f,48),2.4f));}}
 // 顔を縁どる流し毛：分け目から額の角をおおい、頬の脇を通って鎖骨へ。先は緩く巻く
 {const V3 K[9]={{.35f,6.75f,7.2f},{3.1f,6.30f,6.95f},{5.75f,4.50f,5.95f},{7.40f,.85f,4.75f},{7.75f,-3.9f,3.9f},{7.05f,-8.4f,3.9f},{7.5f,-12.8f,3.7f},{8.3f,-17.6f,3.9f},{7.9f,-22.6f,4.3f}};
  auto cr=[&](float t){t=clampf(t,0,.9999f)*8;int i=(int)t;float f=t-i;V3 a=K[max(i-1,0)],b=K[i],c=K[i+1],d=K[min(i+2,8)];return (b*2+(c-a)*f+(a*2-b*5+c*4-d)*(f*f)+(b*3-a-c*3+d)*(f*f*f))*.5f;};
  const int NC=1500;vector<Set> cs(NC);
  #pragma omp parallel for schedule(dynamic,16)
  for(int s=0;s<NC;s++){Rng r(s*13+7001);float sd=s%2?1:-1;int lk=r.i(7);Rng rl(lk*3+(sd>0?1:0)+400);float la=rl.u(-1.f,1.f),lb=rl.u(-.6f,1.f),ph=rl.f()*TAU,am=rl.u(.45f,1.05f),wl=rl.u(9.f,14.f),Lk=rl.u(.70f,1.f);float a=TAU*r.f(),q=std::sqrt(r.f());float oa=std::cos(a)*q,ob=std::sin(a)*q;bool fly=r.f()<.06f;
   float Ls=Lk*(1-.22f*r.f()*r.f());int n=44;V3 prev;float tone=r.n();float dl=r.f();float t0=.24f*r.f(),tq=t0+.04f+.13f*r.f(),bk=r.u(-.15f,1.f);bk=bk*std::fabs(bk)*2.3f;/* 根元をばらして、束の縁を地の髪へ溶かす */for(int i=0;i<=n;i++){float t=mix(t0,Ls,i/(float)n);V3 c=cr(t),T=nrm(cr(min(t+.02f,1.f))-cr(max(t-.02f,0.f)));V3 out=nrm(V3(c.x,.15f*c.y,c.z*.9f));out=nrm(out-T*dot(out,T));V3 e=cross(T,out);float W=mix(.80f,1.55f,sstep(0,.30f,t))*(1-.45f*sstep(.55f,1,t));float sub=mix(1.f,.36f,sstep(.30f,.62f,t));
     V3 p=c+e*(W*(la*.75f*sstep(.05f,.4f,t)+oa*sub))+out*(W*.42f*(lb*.6f+ob*sub+.4f));float sL=t*34;float A=am*sstep(.34f,.75f,t);p+=e*(A*std::cos(TAU*sL/wl+ph+r.f()*0))+out*(A*.8f*std::sin(TAU*sL/wl+ph));p+=V3(vnoise(V3(s*2.7f,t*13,1)),0,vnoise(V3(s*2.7f,t*13,5)))*((fly?.75f:.16f)*sstep(.1f,.6f,t));p+=V3(-.10f,.50f,-1.f)*(bk*(1-sstep(t0,t0+.30f,t)));p.x*=1;p.x=p.x*sd+(1-sstep(0,.25f,t))*XP;
     {float h=.16f+.80f*sstep(t0,t0+.20f,t)*(.35f+.65f*(ob*.5f+.5f));for(int k=0;k<2;k++){float dk=skull(p);if(dk<h||t<tq){float a=t<tq?1-sstep(tq*.6f,tq,t):0.f;p-=gradS(p)*((dk-h)*(dk<h?1.f:a));}}float df=headSDF(p);if(df<.22f&&p.y<4)p+=gradH(p)*(.22f-df);}
     V3 w=P.toW(p);{float d=torsoSDF(w)-.006f;if(d<0){float h=.002f;w-=nrm(V3(torsoSDF(w+V3(h,0,0))-torsoSDF(w-V3(h,0,0)),torsoSDF(w+V3(0,h,0))-torsoSDF(w-V3(0,h,0)),torsoSDF(w+V3(0,0,h))-torsoSDF(w-V3(0,0,h))))*d;}}
     if(i){float u=t/Ls;LCH c2=lmix({.365f,.058f,58},{.62f,.084f,75},sstep(.02f,.80f,u));c2.L+=.062f*tone+.034f*vnoise(V3(lk*3.f,t*9,sd))+.012f*r.n();c2.h+=2.5f*r.n();G g=needle(prev,w,(fly?.00008f:.00018f)*(1-.6f*sstep(.7f,1,u))*mix(.60f,1.f,sstep(0,.05f,i/(float)n)),c2.lin(),(fly?.8f:1.9f),.46f);g.mat=FIBER;g.spec=mix(.42f,.85f,sstep(.14f,.42f,t))*(.8f+.2f*dl);g.rough=.3f+.4f*r.f();g.sway=(SW_HAIR<<5)|int(26*sstep(.35f,1,u));g.fl=F_MIRROR|F_LOD;cs[s].add(g);}prev=w;}}
  for(auto&s:cs)A.append(s);}
 // 頭皮の下地（分け目から地肌が見えすぎないよう、髪色の円盤）
 {Rng r(8);for(int i=0;i<15000;i++){V3 p;float sd;root(r,true,p,sd);{float f=std::atan2(std::fabs(p.x),p.z);if(f<1.35f&&p.y<hairY(f)+.75f+.4f*r.f())continue;}if(std::fabs(p.x-XP)<.06f&&p.y>5)continue;V3 n=gradS(p);G g=disc(P.toW(p+n*.10f),P.hr*n,P.hr*nrm(flow(p,sd)-n*dot(flow(p,sd),n)),.0032f,.0011f,.0003f,oklch(.33f+r.u(-.03f,.03f),.058f,55),2.2f);g.fl=F_MIRROR|F_LOD;A.add(g);}}
 // ティアラ：金の針金と雫の石
 {Rng r(6);auto surf=[&](float f,float up){ // f: -1..1 左右、頭頂の少し前を通る輪
     float a=f*1.35f;V3 d=nrm(V3(std::sin(a),std::cos(a)*.93f,std::cos(a)*.36f));V3 p=V3(0,2.6f,.4f)+d*9.5f;for(int i=0;i<14;i++)p-=gradS(p)*(skull(p)-1.32f-up*.0f);V3 u=nrm(gradS(p)*.80f+V3(0,.35f,.45f));return p+u*up;};
  auto wire=[&](std::function<V3(float)> C,int n,float w,LCH c){for(int i=0;i<n;i++){V3 a=P.toW(C(i/(float)n)),b=P.toW(C((i+1)/(float)n));V3 t=nrm(b-a);V3 e=perp(t),h=cross(t,e);for(int k=0;k<4;k++){float q=TAU*k/4+.4f;V3 nn=e*std::cos(q)+h*std::sin(q);G g=disc((a+b)*.5f+nn*w*.7f,nn,t,len(b-a)*.6f,w*.72f,w*.2f,c.lin(),5);g.mat=GLOSS;g.spec=1;g.rough=.17f;A.add(g);}}};
  LCH gold{.80f,.115f,84};wire([&](float t){return surf(t*2-1,0);},150,.00085f,gold);wire([&](float t){return surf(t*2-1,.22f);},150,.0005f,gold);
  auto gem=[&](V3 c,float R,LCH col){M3 f=frameZ(P.hr*V3(0,.2f,1));for(int i=0;i<90;i++){float z=1-2*(i+.5f)/90,b=i*2.39996f,s=std::sqrt(1-z*z);V3 n(s*std::cos(b),z*1.25f,s*std::sin(b));V3 nn=nrm(n+V3(std::round(n.x*3)/3,std::round(n.y*3)/3,std::round(n.z*3)/3)*.8f);G g=disc(P.toW(c)+n*R,nn,perp(nn),R*.16f,R*.16f,R*.05f,col.lin()*.9f,2.2f);g.mat=DROP;g.spec=1;g.rough=.02f;A.add(g);}(void)f;};
  int m=13;for(int i=0;i<m;i++){float f=(i-(m-1)/2.f)/((m-1)/2.f);float H=1.55f*(1-.72f*f*f)*(i%2?.68f:1.f);float w=.075f;for(int sd=-1;sd<=1;sd+=2)wire([&](float t){return surf(f*.92f+sd*w*std::sin(PI*t)*(1-.25f*t),.22f+H*t);},26,.00045f,gold);gem(surf(f*.92f,.22f+H*.52f),.0026f*(1-.35f*std::fabs(f)),i%2?LCH{.80f,.075f,330}:LCH{.76f,.095f,235});gem(surf(f*.92f,.36f+H),.0013f,{.93f,.02f,80});}}
 for(int sd=-1;sd<=1;sd+=2){V3 e=P.toW(V3(sd*6.95f,-3.75f,.15f));for(int i=0;i<120;i++){float z=1-2*(i+.5f)/120,b=i*2.39996f,s=std::sqrt(1-z*z);V3 n(s*std::cos(b),z,s*std::sin(b));float ta=n.y>0?1-.72f*n.y:1;V3 q=e+V3(0,-.019f,0)+n*V3(.0042f*ta,.0085f,.0042f*ta);G g=disc(q,nrm(n+V3(0,.3f*n.y,0)),perp(n),.0010f,.0010f,.0003f,oklch(.76f,.09f,235)*.8f,2.f);g.mat=DROP;g.spec=1;g.rough=.02f;A.add(g);}for(int i=0;i<10;i++){G g=blob(e+V3(0,-.0005f*i*2,0),.0007f,oklch(.80f,.115f,84),4);g.mat=GLOSS;g.spec=1;g.rough=.2f;A.add(g);}}
 A.save("hair.gs");printf("髪 計 %.1fs\n",omp_get_wtime()-t0);}
