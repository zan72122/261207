// ドレス：布の粒子そのものをガウスにする。粒子格子の接ベクトルから共分散を作るので、襞の向きに楕円がそろう。
#include "human.h"
#include <unistd.h>
#include <mutex>
Pose P=thePose();
LCH grad(float v){ // 胸元=淡い薔薇色 → 藤色 → 裾=紫陽花の青
 const LCH k[5]={{.810f,.074f,12},{.805f,.080f,346},{.800f,.082f,318},{.780f,.090f,288},{.745f,.095f,262}};v=clampf(v,0,.9999f)*4;int i=(int)v;return lmix(k[i],k[i+1],v-i);}
float bellR(float y,float a){float t=sat((1.02f-y)/1.02f);float r=.115f+.375f*std::pow(t,.78f);float f=std::sin(a); // a: z 方向が前
 r*=1+.06f*f*t;r+=.055f*gaus(y-.52f,.17f)*std::exp(-sq((a-1.32f)/.42f)); /* 踏み出した膝 */ return r;}
struct Cloth{int nu,nv;vector<V3> x;V3 at(int i,int j)const{return x[j*nu+((i%nu)+nu)%nu];}
 V3 P(float u,float v)const{float a=u*nu-.5f,b=clampf(v*(nv-1),0,nv-1.001f);int i=(int)floorf(a),j=(int)b;float f=a-i,g=b-j;auto C=[](V3 a,V3 b,V3 c,V3 d,float f){return (b*2+(c-a)*f+(a*2-b*5+c*4-d)*(f*f)+(b*3-a-c*3+d)*(f*f*f))*.5f;};V3 r[4];for(int k=0;k<4;k++){int jj=std::clamp(j-1+k,0,nv-1);r[k]=C(at(i-1,jj),at(i,jj),at(i+1,jj),at(i+2,jj),f);}return C(r[0],r[1],r[2],r[3],g);}};
// 層ごとの XPBD：腰で固定、体は釣鐘で押し返し、歩みぶんだけ腰を前へ運ぶ → 裾が後ろへ流れる
Cloth sim(int layer,int nu,int nv,float gather,float len0,float train,float off,bool lift,int steps,uint64_t seed){Cloth c;c.nu=nu;c.nv=nv;c.x.resize(nu*nv);vector<V3> pv(nu*nv),v(nu*nv,V3(0));Rng r(seed);vector<float> L(nu);
 auto ang=[&](int i){return TAU*(i+.5f)/nu;};auto waist=[&](float a,float o){return V3(std::cos(a)*(.108f+o),1.022f+.006f*std::sin(a),std::sin(a)*(.083f+o)-.002f);};
 for(int i=0;i<nu;i++){float a=ang(i);float bk=sq(max(0.f,-std::sin(a)));L[i]=len0+train*bk;}
 float zoff=-.46f;auto rest=[&](int j){return gather*.105f+(j/(nv-1.f))*(layer==0?.40f:.50f+.05f*layer);};
 for(int j=0;j<nv;j++)for(int i=0;i<nu;i++){float a=ang(i),t=j/(nv-1.f);V3 w=waist(a,off);float y=1.022f-t*L[i]*.93f;float ex=max(0.f,.012f+.01f*layer-y);y=max(y,.012f+.01f*layer);float R=bellR(y,a)+off+ex+.012f+.012f*std::sin(i*TAU*18/nu*(1+layer*.17f)+layer)*t;V3 p(std::cos(a)*R,y,std::sin(a)*R);if(j==0)p=w;p.z+=zoff;p+=V3(r.n(),r.n(),r.n())*.0015f;c.x[j*nu+i]=p;}
 V3 pin=AL.W+AL.H.y*.095f+V3(-.006f,.0f,.006f);int pi0=(int)(nu*(std::atan2(.10f,.31f)/TAU)),pj=(int)(nv*.235f);
 float dt=1/60.f;int sub=5;float h=dt/sub;
 struct Con{int a,b;float l,k;};vector<Con> con;for(int j=0;j<nv;j++)for(int i=0;i<nu;i++){int id=j*nu+i,ri=j*nu+(i+1)%nu;float du=TAU*rest(j)/nu;con.push_back({id,ri,du,2e-6f});if(j+1<nv){float dv=L[i]/(nv-1);con.push_back({id,id+nu,dv,1e-7f});float dg=std::sqrt(du*du+dv*dv);con.push_back({id,(j+1)*nu+(i+1)%nu,dg,6e-5f});con.push_back({ri,id+nu,dg,6e-5f});}if(j+2<nv)con.push_back({id,id+2*nu,2*L[i]/(nv-1),6e-5f});con.push_back({id,j*nu+(i+2)%nu,2*du,2.4e-4f*(1+j*.02f)});}
 for(int s=0;s<steps;s++){float T=s/(float)steps;float mv=zoff*(1-sstep(0,.72f,T));for(int q=0;q<sub;q++){
   for(int k=0;k<nu*nv;k++){int j=k/nu;pv[k]=c.x[k];if(j==0)continue;V3 g(0,-9.8f,0);float t=j/(nv-1.f);g+=V3(.35f*std::sin(s*.05f+k*.01f),0,-1.1f*t)*(T<.8f?1:.45f);v[k]+=g*h;v[k]*=(1-.9f*h);c.x[k]+=v[k]*h;}
   float cz=mv+zoff*0;auto fix=[&](){for(int i=0;i<nu;i++){V3 w=waist(ang(i),off);w.z+=cz;c.x[i]=w;}if(lift&&T>.35f){float a=sstep(.35f,.65f,T);for(int d=-3;d<=3;d++)for(int e=-1;e<=1;e++){int id=(pj+e)*nu+((pi0+d+nu)%nu);V3 t=pin+V3(.004f*d*0,-.010f*e,.0035f*d);t.z+=cz;c.x[id]=mix(c.x[id],t,a);}}};
   for(int it=0;it<6;it++){for(auto&k:con){V3 d=c.x[k.b]-c.x[k.a];float l=len(d);if(l<1e-7f)continue;bool wa=k.a<nu,wb=k.b<nu;float w=(wa?0:1)+(wb?0:1);if(w==0)continue;bool bend=k.k>5e-5f;if(bend&&l>k.l&&k.k>2e-4f)continue;float al=k.k/(h*h)*.02f;float m=(l-k.l)/(w+al);V3 g=d*(m/l);if(!wa)c.x[k.a]+=g;if(!wb)c.x[k.b]-=g;}fix();}
   for(int k=nu;k<nu*nv;k++){V3&p=c.x[k];float z=p.z-cz;float a=std::atan2(z,p.x);float R=bellR(p.y,a)*(layer==0?mix(1.f,.86f,sat((1.f-p.y)/.8f)):1.f)+off;float rr=std::sqrt(p.x*p.x+z*z);if(rr<R&&p.y>.0f){float m=R/max(rr,1e-4f);p.x*=m;p.z=cz+z*m;}float fl=.006f+.004f*layer;if(p.y<fl){p.y=fl;V3 pr=pv[k];p.x=mix(p.x,pr.x,.55f);p.z=mix(p.z,pr.z,.55f);}
     // 腕・手を避ける
     if(p.x>.2f&&p.y>.7f&&p.y<1.05f&&!lift){float d=cone(V3(p.x,p.y,p.z-cz),AL.E,AL.W+AL.H.y*.08f,.036f,.045f);if(d<0)p.x-=(-d);}}
   for(int k=0;k<nu*nv;k++){v[k]=(c.x[k]-pv[k])/h;float l=len(v[k]);if(l>4)v[k]*=4/l;}}}
 return c;}
vector<Set> outs(12);
// 襞の谷は青紫へ沈め、峰は少し明るくする（布どうしの照り返しと遮りを、周りとの高さの差から見積もる）
LCH pleat(LCH l,float q){q=clampf(q,-1.f,1.f);if(q<0)return lmix(l,{l.L-.20f,l.C+.030f,300},-q*.80f);l.L=min(.90f,l.L+.035f*q);return l;}
float ridge(const Cloth&c,float u,float v){float d=.011f;V3 p=c.P(u,v),m=(c.P(u+d,v)+c.P(u-d,v))*.5f;V3 o=nrm(V3(p.x,.0f,p.z));return dot(p-m,o)/.0045f;}
G clothG(const Cloth&c,float u,float v,float hu,float hv,float k,float sn){auto PP=[&](float a,float b){return c.P(a,b);};float eu=hu*.5f,ev=hv*.5f;float v0=max(v-ev,0.f),v1=min(v+ev,1.f);V3 p=PP(u,v),du=PP(u+eu,v)-PP(u-eu,v),dv=(PP(u,v1)-PP(u,v0))*(hv/(v1-v0));G g=patch(p,du,dv,k,sn,V3(.5f),4);M3 r=getR(g);V3 o(p.x,.10f,p.z);if(dot(r.z,o)<0)setQ(g,r.x,-r.y,-r.z);return g;}
int main(int ac,char**av){if(ac>1&&chdir(av[1]))return 1;double t0=omp_get_wtime();
 vector<Cloth> C(4);
 #pragma omp parallel for schedule(dynamic,1)
 for(int k=0;k<4;k++){const float ga[4]={1.15f,2.1f,2.5f,2.8f},tr[4]={.10f,.42f,.50f,.60f},ln[4]={1.055f,1.09f,1.10f,1.085f};C[k]=sim(k,k==0?150:210,64,ga[k],ln[k],tr[k],.004f+.010f*k,k>0,120,5+k);}
 // 層の順を守らせる：内側の布は、すぐ外の布の面より gap だけ内に収める（突き抜けは半透明の重なりで穴に見える）
 for(int k=2;k>=0;k--){Cloth&a=C[k];const Cloth&b=C[k+1];vector<V3> bn(b.x.size());for(int j=0;j<b.nv;j++)for(int i=0;i<b.nu;i++){V3 du=b.at(i+1,j)-b.at(i-1,j),dv=b.at(i,min(j+1,b.nv-1))-b.at(i,max(j-1,0));bn[j*b.nu+i]=nrm(cross(dv,du));}
  {float s=0;for(size_t i=0;i<b.x.size();i++)s+=dot(bn[i],V3(b.x[i].x,0,b.x[i].z));if(s<0)for(auto&n:bn)n=-n;}
  for(int rep=0;rep<4;rep++){const float gap=k==0?.010f:.0045f;vector<V3> x=a.x;
   #pragma omp parallel for schedule(dynamic,64)
   for(int q=a.nu;q<(int)a.x.size();q++){V3 p=a.x[q],mv(0);float w=0;for(size_t i=0;i<b.x.size();i++){V3 d=p-b.x[i];float d2=dot(d,d);if(d2>.0016f)continue;float s=dot(d,bn[i]);float v=std::exp(-d2/(2*.012f*.012f));w+=v;if(s>-gap)mv+=bn[i]*((-gap-s)*v);}if(w>1e-5f)x[q]=p+mv/w;}
   a.x=x;if(rep<3)for(int j=1;j<a.nv;j++)for(int i=0;i<a.nu;i++){int id=j*a.nu+i;V3 m=(a.at(i-1,j)+a.at(i+1,j)+a.at(i,j-1)+a.at(i,min(j+1,a.nv-1)))*.25f;x[id]=mix(a.x[id],m,.22f);}a.x=x;}}
 printf("布 %.1fs\n",omp_get_wtime()-t0);
 // 0:裏のサテン 1..3:チュール
 {Set o;Cloth&c=C[0];int nu=470,nv=170;Rng r(1);for(int j=0;j<nv;j++)for(int i=0;i<nu;i++){float u=(i+.5f*(j&1)+r.u(-.2f,.2f))/nu,v=(j+.5f)/nv;G g=clothG(c,u,v,1.f/nu,1.f/nv,.60f,.0006f);LCH l=grad(v*.92f+.05f);l.L-=.02f;l.C*=1.05f;l.L+=.012f*vnoise(g.p*160.f);g.a=g.b=l.lin();g.mat=GLOSS;g.spec=.50f;g.rough=.34f;g.tau=5;g.sway=(SW_DRESS<<5)|int(31*v*.55f);g.fl=F_MIRROR|F_LOD;o.add(g);}outs[0]=o;}
 {Set o;Cloth&c=C[1];int nu=720,nv=240;Rng r(12);for(int j=0;j<nv;j++)for(int i=0;i<nu;i++){float u=(i+.5f*(j&1)+r.u(-.2f,.2f))/nu,v=(j+.5f)/nv;G g=clothG(c,u,v,1.f/nu,1.f/nv,.60f,.0005f);LCH l=pleat(grad(v*.95f+.03f),ridge(c,u,v));l.L+=.02f*vnoise(g.p*200.f);g.a=g.b=l.lin();g.trans=.28f;g.mat=GLOSS;g.spec=.65f;g.rough=.30f;g.tau=3.2f;g.sway=(SW_DRESS<<5)|int(31*v*.75f);g.fl=F_MIRROR|F_LOD;o.add(g);}outs[1]=o;}
 #pragma omp parallel for
 for(int k=2;k<4;k++){Set o;Cloth&c=C[k];int nu=820,nv=215;Rng r(k+20);for(int j=0;j<nv;j++)for(int i=0;i<nu;i++){float u=(i+r.u(-.45f,.45f))/nu,v=(j+r.f())/nv;G g=clothG(c,u,v,1.f/nu,1.f/nv,.72f,.00035f);
   // チュール：縦糸に沿ってわずかに細長くし、濃さを糸目のように揺らす
   LCH l=pleat(grad(v+.02f),ridge(c,u,v)*.8f);float th=.72f+.55f*vnoise(V3(u*nu*.55f,v*46,k));g.a=l.lin();g.b=g.a;g.tau=.24f*max(th,.15f)*(1+.6f*sstep(.93f,1.f,v))*(k==3?.85f:1);g.trans=.36f;g.mat=GLOSS;g.spec=.10f+(r.f()<.02f?.8f:0);g.rough=.3f;g.sway=(SW_DRESS<<5)|int(31*v);g.fl=F_MIRROR|F_LOD;o.add(g);}
  outs[k]=o;}
 // 裾の縁取り（細いサテン糸）
 {Set o;for(int k=1;k<4;k++){int m=2400;for(int i=0;i<m;i++){V3 a=C[k].P(i/(float)m,1),b=C[k].P((i+1)/(float)m,1);G g=needle(a,b,.0011f,grad(1).lin(),3,.55f);g.mat=GLOSS;g.spec=.6f;g.rough=.3f;g.sway=(SW_DRESS<<5)|31;o.add(g);}}
  // 紫陽花の小花：4枚の萼片をガウスの花びらで。裾に密、上へまばら
  Rng r(77);auto floret=[&](V3 p,V3 n,float R,LCH base,int sw){M3 f=frameZ(n,V3(r.n(),r.n(),r.n()));float ph=r.f()*TAU;for(int q=0;q<4;q++){float a=ph+q*PI/2;V3 d=f.x*std::cos(a)+f.y*std::sin(a),s=cross(n,d);float cup=r.u(.10f,.45f);for(int i=0;i<4;i++)for(int j=0;j<4;j++){float x=(i+.5f)/4,y=(j+.5f)/4*2-1;float w=.62f*std::sin(PI*std::pow(x,.75f)*.93f+.1f);V3 q0=p+d*(R*x)+s*(R*w*y)+n*(R*(cup*x*x+.10f*y*y*x)+.0012f);V3 nn=nrm(n-d*(2*cup*x)-s*(.2f*y*x));LCH c=base;c.L+=.05f*x-.04f*(1-x)+r.u(-.012f,.012f);c.C*=.75f+.4f*x;G g=disc(q0,nn,d,R*.155f,R*w*.30f,R*.02f,c.lin(),3.0f);g.trans=.4f;g.mat=GLOSS;g.spec=.28f;g.rough=.4f;g.sway=sw;o.add(g);}}
   for(int i=0;i<5;i++){G g=blob(p+n*(R*.10f)+f.x*(r.n()*R*.05f)+f.y*(r.n()*R*.05f),R*.055f,oklch(.86f,.10f,95),3);g.sway=sw;o.add(g);}
   if(r.f()<.20f){float a=r.f()*TAU;V3 q=p+(f.x*std::cos(a)+f.y*std::sin(a))*(R*.5f)+n*(R*.18f);for(int i=0;i<18;i++){float z=1-(i+.5f)/18,b=i*2.39996f,s=std::sqrt(1-z*z);V3 m=f.x*(s*std::cos(b))+f.y*(s*std::sin(b))+n*z;G g=disc(q+m*(R*.13f),m,perp(m),R*.045f,R*.045f,R*.012f,base.lin()*.8f,1.4f);g.mat=DROP;g.spec=.45f;g.rough=.02f;g.sway=sw;g.fl=F_NOSHADOW;o.add(g);}}};
  auto hyd=[&](){float t=r.f();return t<.45f?LCH{.70f,.115f,r.u(262,285)}:t<.75f?LCH{.76f,.10f,r.u(295,325)}:LCH{.84f,.075f,r.u(345,365)};};
  const Cloth&c=C[3];for(int i=0;i<760;i++){float u=r.f();float v=1-std::pow(r.f(),2.1f)*.86f;v-=.015f;if(v<.12f)continue;float cl=vnoise(V3(std::cos(u*TAU)*4,std::sin(u*TAU)*4,v*5));if(cl<-.05f&&v<.86f)continue;G g=clothG(c,u,v,1/600.f,1/200.f,.5f,.0005f);V3 n=getR(g).z;floret(g.p+n*.002f,n,r.u(.0085f,.0155f)*(v>.8f?1.15f:1),hyd(),(SW_DRESS<<5)|int(31*v));}
  // 腰の花房
  for(int i=0;i<46;i++){float a=PI*.5f+.75f+r.n()*.20f;float y=1.018f+r.n()*.016f-.05f*sq(a-PI*.5f-.75f);V3 n=nrm(V3(std::cos(a),.25f*r.n(),std::sin(a)));V3 p(std::cos(a)*.122f,y,std::sin(a)*.098f);floret(p+n*r.u(0,.012f),nrm(n+V3(r.n(),r.n(),r.n())*.35f),r.u(.009f,.014f),hyd(),0);}
  // 胸もとの小花
  for(int i=0;i<22;i++){float a=PI*.5f+r.u(-1.15f,1.15f);V3 d(std::cos(a),0,std::sin(a));V3 p(0,1.300f-.028f*gaus(a-PI*.5f,.22f)+r.n()*.004f,-.01f);float t=.05f;for(int k=0;k<30;k++)t+=(torsoSDF(p+d*t)-.0075f)*.8f>-1?-(torsoSDF(p+d*t)-.0075f)*.8f:0;floret(p+d*t,nrm(d+V3(0,.3f,0)),r.u(.0065f,.0095f),hyd(),0);}
  outs[4]=o;}
 // 身頃：胴の場を少し膨らませた零面に、織り目のある円盤を敷く
 {Set o;auto neck=[](V3 p){float a=std::atan2(p.x,p.z);float s=std::fabs(a);float front=1.306f+.016f*std::exp(-sq((s-.62f)/.30f))-.030f*std::exp(-sq(s/.20f));return mix(front,1.255f,sstep(1.3f,2.6f,s));};
  auto F=[&](V3 p){return torsoSDF(p)-.0045f-.0018f*std::exp(-sq((p.y-neck(p)+.004f)/.004f));};auto pts=implicitPoints(F,V3(-.2f,.985f,-.14f),V3(.2f,1.34f,.15f),[](V3){return .0023f;},.0026f,3,.009f);
  for(auto&s:pts){float nk=neck(s.p);if(s.p.y>nk||s.p.y<.995f||std::fabs(s.p.x)>.155f)continue;float a=std::atan2(s.p.x,s.p.z);float u=a*.105f,v=s.p.y;LCH c=grad(.02f+.10f*sat((1.25f-v)/.25f));
   // 草花文の織り：螺旋の蔓を場で描く
   float m=0;{float x=u*26,y=v*26;float r1=std::sin(x*1.2f+1.6f*std::sin(y*.9f))*std::sin(y*1.1f+1.3f*std::cos(x*.8f));m=std::exp(-sq(r1/.13f));float fx=x*.36f-std::floor(x*.36f)-.5f,fy=y*.36f+.5f*(int(std::floor(x*.36f))&1);fy=fy-std::floor(fy)-.5f;float rr=std::sqrt(fx*fx+fy*fy),th=std::atan2(fy,fx);m=max(m,1-sstep(.15f,.21f,rr/(1+.35f*std::cos(5*th))));}
   float seam=0;for(float k:{.0f,.42f,-.42f,1.0f,-1.0f}){float ca=k*(1-.35f*sat((1.18f-v)/.16f)*.6f);seam=max(seam,std::exp(-sq((a-ca)*.1f/.0016f)));}
   c=lmix(c,{.70f,.105f,338},m*.60f);c=lmix(c,{.92f,.075f,78},seam*.75f);float edge=std::exp(-sq((v-nk+.004f)/.004f));c=lmix(c,{.92f,.055f,80},edge*.7f);G g=disc(s.p,s.n,s.t,s.su*.62f,s.sv*.62f,.0004f,c.lin(),6);g.mat=GLOSS;g.spec=.45f+.4f*m+.3f*edge;g.rough=.36f-.12f*m;g.fl=F_MIRROR|F_LOD;o.add(g);}
  // 襟ぐりの真珠と、ふわりと立つ薄絹のひだ
  for(int i=0;i<150;i++){float a=TAU*i/150.f;V3 d(std::sin(a),0,std::cos(a));V3 p(0,0,-.01f);p.y=neck(d);float t=.12f;for(int k=0;k<40;k++)t-=(torsoSDF(p+d*t)-.007f)*.7f;V3 q=p+d*t;if(std::fabs(q.x)>.150f)continue;for(int k=0;k<14;k++){float z=1-2*(k+.5f)/14,b=k*2.39996f,s=std::sqrt(1-z*z);V3 n(s*std::cos(b),z,s*std::sin(b));G g=disc(q+n*.0021f,n,perp(n),.0009f,.0009f,.0003f,oklch(.93f,.022f,60),4);g.mat=GLOSS;g.spec=1;g.rough=.2f;o.add(g);}}
  // 腰のサッシュ
  for(int j=0;j<26;j++)for(int i=0;i<460;i++){float a=TAU*(i+.5f*(j&1))/460,t=j/25.f;float fold=.0022f*std::sin(t*PI*5+a*1.5f+.6f*std::sin(a*3));V3 d(std::cos(a),0,std::sin(a));V3 p(d.x*(.1135f+fold),1.002f+t*.042f,d.z*(.0885f+fold)-.002f);V3 n=nrm(V3(d.x*1.1f,.0022f*15*std::cos(t*PI*5+a*1.5f)*-.8f,d.z*1.3f));LCH c=grad(.52f);c.L-=.02f;G g=disc(p,n,V3(-d.z,0,d.x),.00095f,.0011f,.0005f,c.lin(),5);g.mat=GLOSS;g.spec=.7f;g.rough=.26f;o.add(g);}
  outs[5]=o;}
 // 袖：肩を落とした薄絹の袖。小さな粒子布の代わりに、膨らみ＋ひだの曲面をそのままガウスで
 #pragma omp parallel for
 for(int sd=0;sd<2;sd++){Set o;const Arm&A=sd?AL:AR;Rng r(sd+3);V3 ax=nrm(A.E-A.S);V3 e1=nrm(cross(ax,V3(0,0,1))),e2=cross(ax,e1);V3 out=nrm(V3(A.S.x,.0f,0));if(dot(e1,out)<0)e1=-e1;
  for(int lay=0;lay<2;lay++){auto PP=[&](float u,float v){float a=TAU*u;float L=.032f+.150f*v;float puff=std::pow(std::sin(PI*std::pow(v,.80f)),.62f);float R=.0415f+(.036f-.010f*lay)*puff;float fold=(.0060f+.0062f*puff)*std::sin(a*17+2.5f*std::sin(a*2+lay)+3*v)*(.35f+.65f*std::fabs(std::cos(PI*(v-.5f))))+.004f*std::sin(a*31+lay*2);R+=fold;V3 c=A.S+ax*L+V3(0,-.012f*puff,0);float ca=std::cos(a),sa=std::sin(a);/* 内側（胴側）は潰す */float in=ca<0?mix(1.f,.72f,-ca):1;return c+(e1*(ca*in)+e2*sa)*R;};
   surface(o,PP,250,86,[&](G&g,float u,float v,Rng&q){float aa=TAU*u;LCH c=pleat(grad(.03f+.16f*v),-.15f+1.15f*std::sin(aa*17+2.5f*std::sin(aa*2+lay)+3*v)-.55f*(1-std::pow(std::sin(PI*std::pow(clampf(v,.001f,.999f),.80f)),.62f)));g.a=g.b=c.lin();g.tau=.55f*(.75f+.6f*vnoise(V3(u*180,v*30,lay)))*(1+1.5f*sstep(.95f,1,v)+1.5f*(1-sstep(0,.05f,v)));g.trans=.30f;g.mat=GLOSS;g.spec=.30f;g.rough=.36f;V3 rad=g.p-(A.S+ax*dot(g.p-A.S,ax));M3 m=getR(g);if(dot(m.z,rad)<0)setQ(g,m.x,-m.y,-m.z);return true;},.70f,.0003f,1,sd*10+lay,.4f);}
  // 袖口のリボンと、襟ぐりへつながる帯
  for(int j=0;j<7;j++)for(int i=0;i<200;i++){float a=TAU*i/200,L=.176f+j*.0016f;V3 d=e1*std::cos(a)+e2*std::sin(a);G g=disc(A.S+ax*L+d*(.0405f)+V3(0,-.0f,0),d,cross(ax,d),.0008f,.0010f,.0004f,grad(.45f).lin(),5);g.mat=GLOSS;g.spec=.7f;g.rough=.25f;o.add(g);}
  outs[6+sd]=o;}
 // 靴：裾からのぞくつま先
 {Set o;for(int f=0;f<2;f++){V3 a(f?.062f:-.058f,.0f,f?.02f:.21f);auto F=[&](V3 p){V3 q=p-a;float d=ell(q,{0,.030f,.075f},{.036f,.026f,.075f});d=smin(d,ell(q,{0,.050f,-.02f},{.034f,.046f,.060f}),.03f);return max(d,-(q.y-.004f));};for(auto&s:implicitPoints(F,a+V3(-.05f,.0f,-.1f),a+V3(.05f,.11f,.17f),[](V3){return .0026f;},.003f,4,.009f)){LCH c{.95f,.030f,60};G g=disc(s.p,s.n,s.t,s.su*.62f,s.sv*.62f,.0004f,c.lin(),5);g.mat=GLOSS;g.spec=.9f;g.rough=.18f;o.add(g);}}outs[8]=o;}
 Set A;for(auto&s:outs)A.append(s);A.save("dress.gs");if(getenv("DBG"))for(int k=0;k<6;k++)outs[k].save("dbg"+std::to_string(k)+".gs");printf("計 %.1fs\n",omp_get_wtime()-t0);}
