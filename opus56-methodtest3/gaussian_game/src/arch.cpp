// 温室の骨組み・ガラス・濡れた石畳・外の庭と空
#include "world.h"
#include "sky.h"
#include <unistd.h>
const float HW=3.7f,WY=.72f,SY=2.35f,TOP=2.45f,ZB=-9.0f,ZF=6.6f,AW=1.55f;
const LCH IRON{.80f,.035f,158};
V3 prof(float s){ // 断面 0..1（左の低い壁 → 頂 → 右）
 float a=SY-WY,b=1.5708f*(HW+TOP)*.5f*1.0f,L=2*a+2*b;float d=s*L;if(d<a)return{-HW,WY+d,0};d-=a;if(d<2*b){float th=PI-d/(2*b)*PI;return{HW*std::cos(th),SY+TOP*std::sin(th),0};}d-=2*b;return{HW,SY-d,0};}
const float PL=2*(SY-WY)+3.1416f*(HW+TOP)*.5f;
Rng R(11);
Items IT_iron,IT_floor,IT_curb,IT_glass,IT_out;
V3 ironCol(V3 p){float n=fbm(p*3.f,3);LCH c=IRON;c.L+=n*.05f;c.C+=.01f*n;float rust=sstep(.28f,.6f,fbm(p*7.f+V3(5),4));c=lmix(c,{.55f,.09f,55},rust*.45f);return c.lin();}
// 折れ線・曲線に沿う角棒／丸棒
void bar(Set&o,std::function<V3(float)> C,float L,float w,float h,V3 up,float step,int m,float tau=7,std::function<V3(V3)> col=ironCol){int n=max(2,(int)ceilf(L/step));for(int i=0;i<n;i++){float t=(i+.5f)/n,e=.5f/n;V3 c=C(t),T=nrm(C(min(t+e,1.f))-C(max(t-e,0.f)));V3 U=up-T*dot(up,T);U=len(U)<1e-3f?perp(T):nrm(U);V3 B=cross(T,U);float ds=L/n;
  for(int k=0;k<m;k++){float a=TAU*(k+.5f)/m;float ca=std::cos(a),sa=std::sin(a);float r=std::pow(std::pow(std::fabs(ca),6.f)+std::pow(std::fabs(sa),6.f),-1/6.f);if(m<=6)r=1;V3 q=B*(ca*r*w*.5f)+U*(sa*r*h*.5f);V3 N=nrm(B*(ca/w*std::pow(std::fabs(ca),3.f))+U*(sa/h*std::pow(std::fabs(sa),3.f)));float sw=.9f*(w+h)/m;V3 p=c+q;G g=disc(p,N,T,ds*.52f,sw*.62f,min(w,h)*.10f,col(p),tau);g.mat=GLOSS;g.spec=.55f;g.rough=.32f;o.add(g);}}}
void scroll(Set&o,V3 c,V3 ex,V3 ey,float r0,float turns,float w,float dir){auto C=[=](float t){float a=dir*t*turns*TAU,r=r0*std::pow(1-t*.86f,1.15f);return c+ex*(std::cos(a)*r)+ey*(std::sin(a)*r);};bar(o,C,r0*turns*TAU*.55f,w,w*1.3f,cross(ex,ey),.024f,5);}
void iron(){Set o;
 // 主リブ：1.56m おき
 int NR=11;for(int i=0;i<NR;i++){size_t s0=o.size();float z=mix(ZB,ZF,i/float(NR-1));auto C=[=](float s){V3 p=prof(s);p.z=z;return p;};bar(o,C,PL,.055f,.10f,V3(0,0,1),.055f,8);
  auto C2=[=](float s){V3 p=prof(s);V3 c(0,SY*.62f,0);V3 d=nrm(p-V3(0,SY-.6f,0));p=p-d*.26f;p.z=z;return p;};bar(o,[&](float s){return C2(mix(.13f,.87f,s));},PL*.70f,.032f,.045f,V3(0,0,1),.055f,5);
  for(int k=0;k<17;k++){float s=mix(.145f,.855f,k/16.f);V3 a=C(s),b=C2(s);V3 m=(a+b)*.5f;V3 e=nrm(a-b),f=cross(V3(0,0,1),e);scroll(o,m,f,e,.105f,1.35f,.014f,k%2?1:-1);}
  for(int sd=-1;sd<=1;sd+=2){V3 q(sd*(HW-.02f),SY-.35f,z);scroll(o,q+V3(-sd*.30f,.28f,0),V3(sd,0,0),V3(0,1,0),.26f,1.6f,.022f,-sd);scroll(o,q+V3(-sd*.14f,-.12f,0),V3(sd,0,0),V3(0,-1,0),.13f,1.5f,.017f,-sd);}
  IT_iron.of("iron_rib",o,s0,false,"none","solid");}
 // 桟（縦）と母屋（横）
 for(int i=0;i<(NR-1)*3;i++){if(i%3==0)continue;size_t s0=o.size();float z=mix(ZB,ZF,i/float((NR-1)*3));bar(o,[=](float s){V3 p=prof(s);p.z=z;return p;},PL,.024f,.034f,V3(0,0,1),.085f,4);IT_iron.of("iron_mullion",o,s0,false,"none","solid");}
 const float ps[]={0.f,.075f,.155f,.235f,.32f,.41f,.5f,.59f,.68f,.765f,.845f,.925f,1.f};for(float s:ps){size_t s0=o.size();V3 q=prof(s);bool big=s==0||s==1||s==.5f||s==.155f||s==.845f;bar(o,[=](float t){return V3(q.x,q.y,mix(ZB,ZF,t));},ZF-ZB,big?.07f:.026f,big?.07f:.034f,V3(0,1,0),.10f,big?8:4);IT_iron.of("iron_purlin",o,s0,false,"none","solid");}
 // 妻壁：放射の扇窓と両開き戸
 for(int e=0;e<2;e++){size_t s0=o.size();float z=e?ZF:ZB;auto IN=[&](float x,float y){return y<SY?std::fabs(x)<HW:sq(x/HW)+sq((y-SY)/TOP)<1;};
  bar(o,[=](float t){return V3(mix(-HW,HW,t),SY,z);},2*HW,.06f,.08f,V3(0,1,0),.04f,8);
  bar(o,[=](float t){return V3(mix(-HW,HW,t),WY,z);},2*HW,.06f,.08f,V3(0,1,0),.04f,8);
  for(int k=1;k<12;k++){float a=PI*k/12;V3 d(std::cos(a)*HW,std::sin(a)*TOP,0);bar(o,[=](float t){return V3(0,SY,z)+d*mix(.24f,1.f,t);},len(d)*.76f,.024f,.034f,V3(0,0,1),.085f,4);}
  for(float r:{.24f,.62f})bar(o,[=](float t){float a=PI*t;return V3(std::cos(a)*HW*r,SY+std::sin(a)*TOP*r,z);},PI*3.f*r,.03f,.04f,V3(0,0,1),.035f,6);
  for(int k=0;k<=10;k++){float x=mix(-HW,HW,k/10.f);float y0=std::fabs(x)<.9f?0.05f:WY;bar(o,[=](float t){return V3(x,mix(y0,SY,t),z);},SY-y0,k==4||k==6?.06f:.026f,k==4||k==6?.08f:.034f,V3(0,0,1),.045f,k==4||k==6?8:4);}
  for(float y:{1.25f,1.8f})bar(o,[=](float t){return V3(mix(-HW,HW,t),y,z);},2*HW,.024f,.034f,V3(0,1,0),.045f,4);
  for(int sd=-1;sd<=1;sd+=2){bar(o,[=](float t){return V3(sd*mix(.06f,.72f,t),.32f,z);},.66f,.05f,.30f,V3(0,1,0),.03f,10);scroll(o,V3(sd*.38f,.80f,z),V3(sd,0,0),V3(0,1,0),.20f,1.7f,.018f,1);scroll(o,V3(sd*.38f,2.05f,z),V3(sd,0,0),V3(0,-1,0),.17f,1.7f,.016f,1);}IT_iron.of("iron_gable",o,s0,false,"none","solid");}
 o.save("iron.gs");IT_iron.save("iron.items");}
// ガラス板の記録（描画器では、膜と水の筋を一枚の面にまとめて描く）
FILE*fPan=nullptr;
// 石の色と凹凸
struct Slab{float x0,x1,z0,z1;int id;};vector<Slab> slabs;
void layout(){float z=ZB+.1f;int id=0;while(z<ZF-.1f){float d=R.u(.44f,.78f);if(z+d>ZF-.35f)d=ZF-.1f-z;float x=-AW;while(x<AW-.01f){float w=R.u(.42f,.98f);if(x+w>AW-.32f)w=AW-x;slabs.push_back({x,x+w,z,z+d,id++});x+=w;}z+=d;}}
float puddle(float x,float z){float n=fbm(V3(x*.85f+2.3f,z*.62f+1.7f,.5f),4,.5f);float r=.07f-.10f*gaus(x-.15f,.8f)*gaus(z-1.35f,1.0f)-.05f*gaus(x+.6f,.5f)*gaus(z-.1f,.9f);return sstep(r,r+.055f,n+.02f*vnoise(V3(x*14,z*14,2)));}
vector<vector<int>> row(400);
void floorTex();
void floorS(){Set o;layout();auto cell=[&](float z){return (int)clampf((z-ZB)*20,0,399);};for(int i=0;i<(int)slabs.size();i++)for(int c=cell(slabs[i].z0);c<=cell(slabs[i].z1);c++)row[c].push_back(i);
 auto put=[&](float z0,float z1,float h){int nx=(int)roundf(2*AW/h),nz=(int)roundf((z1-z0)/h);float hx=2*AW/nx,hz=(z1-z0)/nz;const float k=.56f;vector<G> t(nx*nz);
  #pragma omp parallel for
  for(int j=0;j<nz;j++)for(int i=0;i<nx;i++){float x=-AW+(i+.5f)*hx,z=z0+(j+.5f)*hz;const Slab*s=nullptr;float wx=.006f*fbm(V3(x*9,z*9,1),3),wz=.006f*fbm(V3(x*9,z*9,8),3);for(int q:row[cell(z)]){auto&a=slabs[q];if(x>=a.x0&&x<a.x1&&z>=a.z0&&z<a.z1)s=&a;}if(!s)s=&slabs[0];
   float ed=min(min(x-s->x0,s->x1-x)+wx,min(z-s->z0,s->z1-z)+wz);float r1=h01(s->id,3,1),r2=h01(s->id,5,2),r3=h01(s->id,7,3);
   auto Hf=[&](float X,float Z){return .0024f*fbm(V3(X*11,Z*11,s->id),4)+.0009f*vnoise(V3(X*70,Z*70,3));};
   float H=Hf(x,z)+(r1-.5f)*.005f*(x-s->x0)+(r2-.5f)*.005f*(z-s->z0);float bev=sstep(0,.014f,ed);H-=.007f*(1-bev);
   float joint=1-sstep(.002f,.0075f,ed);float pd=puddle(x,z);float pud=pd*(1-joint*.3f);
   LCH c=lmix({.45f+.13f*(r1-.5f),.020f+.010f*r2,72},{.43f+.12f*(r1-.5f),.030f,262},sstep(.12f,.62f,r3)*.95f);if(r2>.84f)c=lmix(c,{.46f,.036f,38},.50f);float n1=fbm(V3(x*5,z*5,s->id*1.7f),4),n2=fbm(V3(x*42,z*42,s->id),3);c.L+=.055f*n1+.045f*n2;
   float moss=sstep(.05f,.5f,fbm(V3(x*3.1f,z*3.1f,9),4)+.65f*joint+.30f*(1-sstep(0,.05f,ed))+.22f*sstep(AW-.35f,AW,std::fabs(x)));c=lmix(c,{.40f,.065f,125},moss*.50f);c=lmix(c,{.27f,.035f,95},joint*.75f);c.L-=.12f; // 濡れて一段暗く深い色
   c=lmix(c,{c.L*.72f,c.C*1.2f,c.h},pud*.75f);
   float e=.004f;V3 nn=nrm(V3(-(Hf(x+e,z)-Hf(x-e,z))/(2*e),1,-(Hf(x,z+e)-Hf(x,z-e))/(2*e)));nn=nrm(mix(nn,V3(0,1,0),pud));
   float y=mix(H,-.0015f,pud)-.0035f;G g=disc(V3(x,y,z),nn,V3(1,0,0),hx*k,hz*k,.0012f,c.lin(),1/(TAU*k*k));g.mat=WET;float damp=sat(.78f+.35f*n1+.25f*n2-.45f*moss-.5f*joint);g.spec=mix(damp*.80f,1.f,pud);g.rough=mix(.45f+.2f*n2,.04f,pud);g.fl=F_NOSHADOW;t[j*nx+i]=g;}
  for(auto&g:t)o.add(g);};
 for(auto&a:slabs)IT_floor.add("floor_slab",V3((a.x0+a.x1)*.5f,-.004f,(a.z0+a.z1)*.5f),V3(a.x0,-.02f,a.z0),V3(a.x1,0,a.z1),false,"walk","ground");
 floorTex();
 put(-1.6f,3.6f,.0105f);put(3.6f,ZF,.018f);put(-4.6f,-1.6f,.0155f);put(ZB,-4.6f,.024f);o.save("floor.gs",.0f);
 // 光を受け止める（遮る）ための床下地：見えないほど下に、大きな円盤
 Set b;for(float z=ZB;z<ZF;z+=.12f)for(float x=-AW;x<AW;x+=.12f){G g=disc(V3(x+.06f,-.022f,z+.06f),V3(0,1,0),V3(1,0,0),.075f,.075f,.002f,oklch(.44f,.035f,80),.02f);g.fl=0;b.add(g);}b.save("floorbase.gs");IT_floor.save("floor.items");}
// 床の画像：5 mm の格子で、素の色・濡れ・粗さ・傾きを書く（光は焼き込みから別に掛ける）
void floorTex(){const float h=.005f;const int nx=620,nz=3120;auto cell=[&](float z){return (int)clampf((z-ZB)*20,0,399);};vector<uint8_t> A(nx*nz*3),M(nx*nz*4);
 #pragma omp parallel for
 for(int j=0;j<nz;j++)for(int i=0;i<nx;i++){float x=-AW+(i+.5f)*h,z=ZB+(j+.5f)*h;const Slab*s=nullptr;float wx=.006f*fbm(V3(x*9,z*9,1),3),wz=.006f*fbm(V3(x*9,z*9,8),3);for(int q:row[cell(z)]){auto&a=slabs[q];if(x>=a.x0&&x<a.x1&&z>=a.z0&&z<a.z1)s=&a;}if(!s)s=&slabs[0];
  float ed=min(min(x-s->x0,s->x1-x)+wx,min(z-s->z0,s->z1-z)+wz);float r1=h01(s->id,3,1),r2=h01(s->id,5,2),r3=h01(s->id,7,3);auto Hf=[&](float X,float Z){return .0024f*fbm(V3(X*11,Z*11,s->id),4)+.0009f*vnoise(V3(X*70,Z*70,3))+.0004f*vnoise(V3(X*160,Z*160,5));};
  float joint=1-sstep(.002f,.0075f,ed);float pd=puddle(x,z);float pud=pd*(1-joint*.3f);
  LCH c=lmix({.45f+.13f*(r1-.5f),.020f+.010f*r2,72},{.43f+.12f*(r1-.5f),.030f,262},sstep(.12f,.62f,r3)*.95f);if(r2>.84f)c=lmix(c,{.46f,.036f,38},.50f);float n1=fbm(V3(x*5,z*5,s->id*1.7f),4),n2=fbm(V3(x*42,z*42,s->id),4);c.L+=.055f*n1+.055f*n2;
  float moss=sstep(.05f,.5f,fbm(V3(x*3.1f,z*3.1f,9),4)+.65f*joint+.30f*(1-sstep(0,.05f,ed))+.22f*sstep(AW-.35f,AW,std::fabs(x)));c=lmix(c,{.40f,.065f,125},moss*.50f);c=lmix(c,{.27f,.035f,95},joint*.75f);c.L-=.12f;c=lmix(c,{c.L*.72f,c.C*1.2f,c.h},pud*.75f);
  float e=.004f,bv=sstep(0,.014f,ed);V3 nn=nrm(V3(-(Hf(x+e,z)-Hf(x-e,z))/(2*e),1,-(Hf(x,z+e)-Hf(x,z-e))/(2*e)));{float dx=min(x-s->x0,s->x1-x),dz=min(z-s->z0,s->z1-z);float k=(1-bv)*.55f;if(dx<dz)nn.x+=k*(x-s->x0<s->x1-x?-1:1);else nn.z+=k*(z-s->z0<s->z1-z?-1:1);nn=nrm(nn);}nn=nrm(mix(nn,V3(0,1,0),pud));
  float damp=sat(.78f+.35f*n1+.25f*n2-.45f*moss-.5f*joint);float sp=mix(damp*.80f,1.f,pud),ro=mix(.45f+.2f*n2,.04f,pud);V3 l=c.lin();int q=j*nx+i;for(int k=0;k<3;k++)A[q*3+k]=(uint8_t)clampf(std::pow(l[k],1/2.2f)*255+.5f,0,255);M[q*4]=(uint8_t)clampf(nn.x*127+128.f,0,255);M[q*4+1]=(uint8_t)clampf(nn.z*127+128.f,0,255);M[q*4+2]=(uint8_t)clampf(sp*255,0,255);M[q*4+3]=(uint8_t)clampf(ro*255,0,255);}
 FILE*f=fopen("floor.tex","wb");int hd[2]={nx,nz};fwrite(hd,4,2,f);fwrite(A.data(),1,A.size(),f);fwrite(M.data(),1,M.size(),f);fclose(f);}
void curbs(){Set o;for(int sd=-1;sd<=1;sd+=2){ // 花壇の縁石
  float z=ZB+.05f;int id=0;while(z<ZF-.05f){size_t s0=o.size();float L=R.u(.55f,.95f);if(z+L>ZF-.3f)L=ZF-.05f-z;id++;float r1=h01(id,sd+3,9),r2=h01(id,sd+3,4);auto P=[&](float u,float v){ // v:0 下(通路側)→1 奥
     float q=v*.60f;V3 p;if(q<.30f)p=V3(AW,q,0);else if(q<.34f){float a=(q-.30f)/.04f*PI/2;p=V3(AW+.025f*(1-std::cos(a)),.30f+.025f*std::sin(a),0);}else p=V3(AW+.025f+(q-.34f),.325f,0);float e=min(u,1-u)*L;float bv=1-sstep(0,.018f,e);p.x+=bv*.010f*(q<.32f);p.y-=bv*.010f*(q>.30f);V3 w(p.x,p.y,z+u*L);w.x+=.0035f*fbm(w*9.f,2);w.y+=(q>.3f)*.0030f*fbm(w*9.f+V3(4),2);w.x*=sd;return w;};
    bool nr=z>-1.7f&&z<3.4f;surface(o,P,int(L/(nr?.0125f:.021f)),nr?50:30,[&](G&g,float u,float v,Rng&){float n=fbm(g.p*6.f,4),n2=fbm(g.p*40.f,3);LCH c{.58f+.08f*(r1-.5f)+.06f*n+.05f*n2,.032f,70+30*r2};float e=min(u,1-u)*L;float mo=sstep(.1f,.5f,fbm(g.p*4.f+V3(3),4)+.35f*(1-sstep(0,.04f,e))+.25f*sstep(.5f,.9f,v)+.2f*(1-sstep(0,.12f,v)));c=lmix(c,{.46f,.10f,126},mo*.75f);c=lmix(c,{.30f,.035f,95},(1-sstep(.002f,.008f,e))*.8f);c.L-=.05f;g.a=g.b=c.lin();if(sd<0){}if(dot(getR(g).z,V3(-sd,.6f,0))<0){M3 r=getR(g);setQ(g,r.x,-r.y,-r.z);}g.mat=GLOSS;g.spec=.55f*(1-mo*.7f);g.rough=.30f+.2f*n2;return true;},.56f,.0016f,7,id*7+sd);z+=L;IT_curb.of("curb_stone",o,s0,false,"none","solid");}}
 // 低い石壁（ガラスの足元）
 for(int sd=-1;sd<=1;sd+=2){size_t s0=o.size();auto P=[&](float u,float v){return V3(sd*(HW-.05f*0),v*WY,mix(ZB,ZF,u));};surface(o,P,440,20,[&](G&g,float u,float v,Rng&){float z=g.p.z,y=g.p.y;int rw=int(y/.12f);float bz=z/.26f+(rw&1)*.5f;float fz=bz-std::floor(bz),fy=y/.12f-rw;float e=min(min(fz,1-fz)*.26f,min(fy,1-fy)*.12f);float r=h01(int(std::floor(bz)),rw,sd+5);LCH c{.52f+.12f*(r-.5f),.075f,42+18*r};c=lmix(c,{.62f,.03f,75},1-sstep(.004f,.012f,e));c=lmix(c,{.42f,.09f,130},sstep(.1f,.5f,fbm(g.p*3.f,4)+.2f*(1-v))*.7f);g.a=g.b=c.lin();M3 q=getR(g);if(q.z.x*sd>0)setQ(g,q.x,-q.y,-q.z);g.mat=GLOSS;g.spec=.25f;g.rough=.5f;return true;},.56f,.003f,7,77+sd);IT_curb.of("low_wall",o,s0,false,"none","solid");}
 for(int e=0;e<2;e++){size_t s0=o.size();float z=e?ZF:ZB;auto P=[&](float u,float v){return V3(mix(-HW,HW,u),v*WY,z);};surface(o,P,300,26,[&](G&g,float u,float v,Rng&){if(std::fabs(g.p.x)<.78f)return false;float x=g.p.x,y=g.p.y;int rw=int(y/.12f);float bz=x/.26f+(rw&1)*.5f;float r=h01(int(std::floor(bz)),rw,e+15);LCH c{.50f+.12f*(r-.5f),.075f,42+18*r};g.a=g.b=c.lin();M3 q=getR(g);if(q.z.z*(e?1:-1)>0)setQ(g,q.x,-q.y,-q.z);return true;},.56f,.003f,7,79+e);IT_curb.of("low_wall",o,s0,false,"none","solid");}
 // 土
 for(int sd=-1;sd<=1;sd+=2){auto P=[&](float u,float v){float x=mix(AW+.28f,HW,v),z=mix(ZB,ZF,u);return V3(sd*x,.29f+.05f*fbm(V3(x*4,z*4,sd),4)+.05f*v,z);};surface(o,P,440,56,[&](G&g,float,float,Rng&r){LCH c{.30f+.05f*fbm(g.p*20.f,3)+r.u(-.03f,.03f),.045f,58};g.a=g.b=c.lin();M3 q=getR(g);if(q.z.y<0)setQ(g,q.x,-q.y,-q.z);g.mat=GLOSS;g.spec=.2f;g.rough=.45f;g.obj=11+bedOf(g.p.x,g.p.z);g.ph=h01(int(g.p.x*40),int(g.p.z*40),3);return true;},.6f,.006f,7,81+sd);}
 for(int b=0;b<NBED;b++){int s=b/5,i=b%5;float sg=s?1:-1;V3 lo(min(sg*(AW+.28f),sg*HW),.27f,BEDZ[s][i+1]),hi(max(sg*(AW+.28f),sg*HW),.36f,BEDZ[s][i]);IT_curb.add("flower_bed",(lo+hi)*.5f,lo,hi,false,"pour","solid");}
 // 区画の仕切り石：隣の花壇との境
 for(int s=0;s<2;s++)for(int i=1;i<5;i++){size_t s0=o.size();float sg=s?1:-1,zb=BEDZ[s][i];int id=300+s*10+i;const int ns=3;for(int q=0;q<ns;q++){float x0=mix(AW+.32f,HW-.03f,q/float(ns)),x1=mix(AW+.32f,HW-.03f,(q+1)/float(ns))-.006f;float r1=h01(id,q,9),r2=h01(id,q,4);
   auto P=[&](float u,float v){float x=mix(x0,x1,u);const float W=.055f,H=.405f,B=.27f;float L=2*(H-B)+2*W,d=v*L;V3 p;if(d<H-B)p=V3(x,B+d,W);else if(d<H-B+2*W)p=V3(x,H,W-(d-(H-B)));else p=V3(x,H-(d-(H-B)-2*W),-W);float e=min(u,1-u)*(x1-x0);float bv=1-sstep(0,.014f,e);float cr=sstep(H-.022f,H,p.y)*sstep(W-.022f,W,std::fabs(p.z));p.y-=bv*.008f+cr*.009f;p.z*=1-.05f*bv-.10f*cr;p.z+=zb+.0035f*fbm(V3(p.x*9,p.y*9,id),2);p.y+=.0035f*fbm(V3(p.x*8,p.z*8,id+4),2);p.x*=sg;return p;};
   surface(o,P,int((x1-x0)/.0145f),26,[&](G&g,float u,float v,Rng&){float n=fbm(g.p*6.f,4),n2=fbm(g.p*40.f,3);LCH c{.57f+.08f*(r1-.5f)+.06f*n+.05f*n2,.032f,70+30*r2};float e=min(u,1-u)*(x1-x0);float mo=sstep(.1f,.5f,fbm(g.p*4.f+V3(3),4)+.35f*(1-sstep(0,.04f,e))+.3f*(1-sstep(.30f,.37f,g.p.y)));c=lmix(c,{.46f,.10f,126},mo*.75f);c.L-=.05f;g.a=g.b=c.lin();V3 want=v<.35f?V3(0,.2f,1):v>.65f?V3(0,.2f,-1):V3(0,1,0);if(dot(getR(g).z,want)<0){M3 r=getR(g);setQ(g,r.x,-r.y,-r.z);}g.mat=GLOSS;g.spec=.5f*(1-mo*.7f);g.rough=.32f+.2f*n2;return true;},.56f,.0016f,7,id*11+q);}IT_curb.of("bed_divider",o,s0,false,"none","solid");}
 for(auto&g:o.g)g.fl|=F_LOD;o.save("curbs.gs");IT_curb.save("curbs.items");}
// ガラス：一枚ずつ性格の違う板。薄い膜の濃さ・傾き、桟ぎわの緑の厚み、下に溜まる曇りと水、拭った跡、垂れた筋、雨粒
void glass(){Set o;Rng r(5);fPan=fopen("panes.bin","wb");auto put=[&](G g,float sp,float ro){g.mat=GLASS;g.spec=sp;g.rough=ro;g.fl=F_NOSHADOW;o.add(g);return 0;};
 auto drop=[&](V3 p,V3 n,V3 dn,float rad,float el){ // 小さなレンズ：景色が逆さに入るので、上が暗く下が明るい
   V3 q=p-n*.002f;put(disc(q-dn*(rad*.30f),n,dn,rad*.52f*el,rad*.60f,rad*.2f,oklch(.46f,.055f,210)*.55f,.95f),.12f,.2f);put(disc(q+dn*(rad*.48f*el),n,dn,rad*.30f*el,rad*.46f,rad*.2f,oklch(.93f,.035f,190)*.92f,1.0f),.12f,.2f);if(rad>.0055f)put(disc(q-dn*(rad*.42f)+cross(n,dn)*(rad*.22f),n,dn,rad*.10f,rad*.10f,rad*.1f,oklch(.96f,.04f,90)*2.2f,2.f),.1f,.2f);};
 // C(u,v)：v=0 が下の桟、1 が上の桟。su,sv は寸法 (m)
 auto panel=[&](std::function<V3(float,float)> C,V3 nin,float su,float sv,int id,float det){size_t s0=o.size();float h1=h01(id,3,7),h2=h01(id,5,7),h3=h01(id,9,7),h4=h01(id,11,7);
  auto fr=[&](float u,float v,V3&p,V3&n,V3&t){p=C(u,v);V3 a=C(min(u+.01f,1.f),v)-C(max(u-.01f,0.f),v);t=nrm(C(u,min(v+.01f,1.f))-C(u,max(v-.01f,0.f)));n=nrm(cross(a,t));if(dot(n,nin)<0)n=-n;};V3 p,n,t;
  // 板の傾きのばらつき（映り込みの向きが一枚ごとに変わる）
  V3 tilt((h1-.5f)*.16f,(h2-.5f)*.16f,(h3-.5f)*.16f);bool wiped=h4<.22f;float fogK=mix(.25f,1.f,h2*h2)*(h3<.15f?1.5f:1);
  int nu=max(2,(int)ceilf(su/.075f)),nv=max(2,(int)ceilf(sv/.075f));auto film=[&](float u,float v,V3 p,float&den){
    float f=fogK*(std::exp(-v/.30f)*(1+.5f*fbm(V3(u*4+id,v*5,2),3))+.22f*sat(.4f+fbm(p*2.4f+V3(id*.0f),4)));float cor=std::exp(-min(u,1-u)*su/.05f);f+=.35f*fogK*cor*(1-v);
    if(wiped){float d=std::fabs(std::sqrt(sq(u-.35f-.3f*h1)+sq((v-.05f)*sv/su))-.42f);f*=sstep(.04f,.13f,d);}
    LCH c=lmix({.80f,.050f,mix(165.f,235.f,h1)},{.90f,.026f,205},sat(f*1.6f));den=.020f+.055f*h1*h1+.42f*f;return c.lin()*(.80f+.25f*h3);};
  {float rec[4+25*3+3+8*16*4];int at=0;rec[at++]=id;rec[at++]=su;rec[at++]=sv;rec[at++]=det;for(int j=0;j<5;j++)for(int i=0;i<5;i++){V3 q=C(i/4.f,j/4.f);rec[at++]=q.x;rec[at++]=q.y;rec[at++]=q.z;}rec[at++]=tilt.x;rec[at++]=tilt.y;rec[at++]=tilt.z;for(int j=0;j<16;j++)for(int i=0;i<8;i++){float d;V3 c=film((i+.5f)/8,(j+.5f)/16,C((i+.5f)/8,(j+.5f)/16),d);rec[at++]=c.x;rec[at++]=c.y;rec[at++]=c.z;rec[at++]=1-std::exp(-2.41f*d);}fwrite(rec,4,at,fPan);}
  for(int j=0;j<nv;j++)for(int i=0;i<nu;i++){float u=(i+.5f)/nu,v=(j+.5f)/nv,den;fr(u,v,p,n,t);V3 c=film(u,v,p,den);put(disc(p,nrm(n+tilt),t,su/nu*.62f,sv/nv*.62f,.002f,c,den),.9f,.05f);}size_t d0=o.size();
  // 桟ぎわ：ガラスの厚みの緑
  for(int e=0;e<4;e++){float L=e<2?sv:su;int m=max(3,(int)(L/.045f));for(int i=0;i<m;i++){float k=(i+.5f)/m,in=.016f/(e<2?su:sv)+.012f;float u=e==0?in:e==1?1-in:k,v=e==2?in:e==3?1-in:k;fr(u,v,p,n,t);V3 T=e<2?t:cross(n,t);put(disc(p-n*.001f,n,T,L/m*.62f,.0052f,.0008f,oklch(.70f,.085f,168)*.85f,e==2?.75f:.45f),.6f,.1f);}}
  // 下の桟に溜まった水
  {int m=int(su/.022f*det);for(int i=0;i<m;i++){float u=(i+r.f())/m;fr(u,.016f/sv+.008f*r.f(),p,n,t);drop(p,n,-t,r.u(.0035f,.0072f),.75f);}}
  // 垂れた筋：重い粒を先頭に、板の傾斜を下る。片側が暗く片側が明るい水の畝
  int ns=r.f()<.72f*det?1+r.i(3):0;for(int s=0;s<ns;s++){float u=r.u(.08f,.92f),v1=r.u(.45f,1.f),v0=max(.03f,v1-r.u(.18f,.75f));float w=r.u(.0016f,.0034f);int m=max(6,(int)((v1-v0)*sv/.013f));float ph=r.f()*99;for(int k=0;k<m;k++){float q=k/(m-1.f),v=mix(v0,v1,q);float uu=u+(.020f*vnoise(V3(v*sv*7,ph,1))+.008f*vnoise(V3(v*sv*23,ph,4)))/su;fr(uu,v,p,n,t);V3 b=cross(n,t);float ww=w*(1.15f-.75f*q)*(1+.35f*vnoise(V3(v*sv*30,ph,7)));float al=(1-q*q)*.8f+.1f;
     put(disc(p-n*.0015f+b*ww*.6f,n,t,.0095f,ww*.55f,.0005f,oklch(.45f,.055f,215)*.55f,.55f*al),.2f,.1f);put(disc(p-n*.0015f-b*ww*.6f,n,t,.0095f,ww*.50f,.0005f,oklch(.93f,.030f,195)*.95f,.70f*al),.2f,.1f);if(k==0)drop(p,n,-t,w*2.1f,1.35f);}}
  // 雨粒
  bool wall=std::fabs(C(.5f,1).y-C(.5f,0).y)>.93f*sv&&det>.4f;int nd=int(su*sv*mix(18.f,85.f,h4*h4)*det*(wall?2.2f:1.f));for(int i=0;i<nd;i++){float u=r.u(.04f,.96f),v=r.u(.05f,.97f);if(wiped&&r.f()<.6f)continue;fr(u,v,p,n,t);drop(p,n,-t,.0028f+.0078f*std::pow(r.f(),2.6f),1.05f+.35f*r.f());}
  // 空の映り込み：板を斜めに横切る淡い帯（傾きの合った板だけ光る）
  if(h3>.66f){float o0=r.u(.25f,.7f);for(int b=0;b<2;b++){float wd=b?.030f:.085f,of=o0+b*.20f;for(int k=0;k<7;k++){float v=(k+.5f)/7,u=of+(v-.5f)*.55f;if(u<.05f||u>.95f)continue;fr(u,v,p,n,t);V3 T=nrm(C(min(u+.055f,1.f),min(v+.1f,1.f))-C(max(u-.055f,0.f),max(v-.1f,0.f)));put(disc(p+n*.002f,n,T,sv/7*.75f,wd*su,.001f,oklch(.93f,.035f,215)*1.0f,.10f+.09f*h1),.3f,.3f);}}}
  IT_glass.of("glass_pane",o,s0,false,"none","solid");
  {uint32_t r2[2]={(uint32_t)d0,(uint32_t)o.size()};fwrite(r2,4,2,fPan);}};
 const float ps[]={0.f,.075f,.155f,.235f,.32f,.41f,.5f,.59f,.68f,.765f,.845f,.925f,1.f};int id=0;
 for(int k=0;k<12;k++)for(int j=0;j<30;j++){float z0=mix(ZB,ZF,j/30.f),z1=mix(ZB,ZF,(j+1)/30.f);bool L=k<6;float s0=L?ps[k]:ps[k+1],s1=L?ps[k+1]:ps[k];auto C=[=](float u,float v){V3 p=prof(mix(s0,s1,v));p.z=mix(z0,z1,u);return p;};V3 m=C(.5f,.5f);float zc=(z0+z1)*.5f;panel(C,V3(-m.x,SY-.4f-m.y,0),z1-z0,len(C(.5f,1)-C(.5f,0)),++id,zc>-5.5f&&zc<4.f?1.f:.5f);}
 for(int e=0;e<2;e++){float z=e?ZF:ZB;V3 nin(0,0,e?-1:1);float det=e?.4f:.9f;const float ys[]={.72f,1.25f,1.8f,2.35f};
  for(int i=0;i<10;i++)for(int k=-1;k<3;k++){float x0=mix(-HW,HW,i/10.f),x1=mix(-HW,HW,(i+1)/10.f);if(k<0&&std::fabs(x0+x1)*.5f>.78f)continue;float y0=k<0?.48f:ys[k],y1=k<0?.72f:ys[k+1];panel([=](float u,float v){return V3(mix(x0,x1,u),mix(y0,y1,v),z);},nin,x1-x0,y1-y0,++id,det);}
  const float rs[]={.02f,.24f,.62f,1.f};for(int i=0;i<12;i++)for(int k=0;k<3;k++){if(k==0&&i%3)continue;float a0=PI*i/12,a1=PI*(i+(k==0?3:1))/12;float r0=rs[k],r1=rs[k+1];panel([=](float u,float v){float a=mix(a0,a1,u),q=mix(r0,r1,v);return V3(std::cos(a)*HW*q,SY+std::sin(a)*TOP*q,z);},nin,(a1-a0)*3.f*(r0+r1)*.5f,(r1-r0)*3.f,++id,det*.7f);}}
 fclose(fPan);o.save("glass.gs");IT_glass.save("glass.items");}
// 外：芝・生け垣・木立・空。濡れたガラス越しなので大きく柔らかいガウスで足りる
void outside(){Set o;Rng r(21);const float D=46;int n=5200;for(int i=0;i<n;i++){float y=1-(i+.5f)/n*1.16f,a=i*2.399963f,q=std::sqrt(max(0.f,1-y*y));V3 d(q*std::cos(a),y,q*std::sin(a));G g=disc(d*D,-d,perp(d),1.62f,1.62f,.3f,V3(1),3.2f);g.a=g.b=skyRad(d);g.mat=EMIT;g.fl=F_NOSHADOW|F_MIRROR;o.add(g);}IT_out.of("sky",o,0);size_t l0=o.size();
 for(int i=0;i<9000;i++){float a=r.f()*TAU,d=4.3f+std::pow(r.f(),1.6f)*30;V3 p(std::cos(a)*d,-.12f,std::sin(a)*d);if(std::fabs(p.x)<HW+.3f&&p.z>ZB-.3f&&p.z<ZF+.3f)continue;LCH c{.62f+.05f*fbm(p*.6f,3),.115f,128+10*fbm(p*.3f,2)};G g=disc(p,V3(0,1,0),V3(1,0,0),.10f+d*.028f,.10f+d*.028f,.04f,c.lin(),4);o.add(g);}
 IT_out.of("lawn",o,l0);
 auto bush=[&](V3 c,V3 rad,int m,LCH base,float gs){for(int i=0;i<m;i++){V3 d=nrm(V3(r.n(),r.n(),r.n()));float rr=std::pow(r.f(),.35f);V3 lump=c+d*rad*rr*(1+.35f*fbm(d*2.2f+c,3));if(lump.y<-.1f)continue;V3 n=nrm(d+V3(r.n(),r.n()+.4f,r.n())*.55f);LCH q=base;q.L+=.06f*r.n()*.6f+.05f*d.y;q.h+=r.u(-10,10);float dd=len(V3(lump.x,0,lump.z));float mz=sat((dd-5)/22.f);q=lmix(q,{.86f,.045f,150},mz*.72f);G g=disc(lump,n,perp(n),gs*r.u(.7f,1.5f),gs*r.u(.5f,1.f),gs*.18f,q.lin(),2.6f);g.trans=.35f;g.b=lmix(q,{.80f,.13f,116},.5f).lin();o.add(g);}};
 for(int i=0;i<46;i++){size_t s0=o.size();float a=TAU*(i+r.f()*.7f)/46,d=r.u(11,24);V3 p(std::cos(a)*d,0,std::sin(a)*d);float h=r.u(2.6f,6.2f);float az=std::atan2(p.x,-p.z);h*=1-.50f*std::exp(-sq(az/.42f))-.25f*std::exp(-sq((az+1.f)/.5f));LCH b{r.u(.42f,.56f),r.u(.08f,.12f),r.u(118,150)};if(r.f()<.12f)b={.80f,.055f,r.u(350,372)};bush(p+V3(0,h*.62f,0),V3(h*.42f,h*.55f,h*.42f),d<17?1100:520,b,(d<17?.030f:.045f)*h);for(int k=0;k<14;k++){V3 q=p+V3(0,k*h*.05f,0);G g=needle(q,q+V3(0,h*.055f,0),.11f,oklch(.36f,.04f,60),5);o.add(g);}IT_out.of("garden_tree",o,s0);}
 for(int sd=-1;sd<=1;sd+=2)for(float z=-12;z<9;z+=.9f){size_t s0=o.size();bush(V3(sd*(6.2f+r.u(-.4f,.6f)),.35f,z),V3(.75f,.62f,.7f),170,{r.u(.44f,.54f),.10f,r.u(122,145)},.10f);IT_out.of("garden_hedge",o,s0);}
 for(auto&g:o.g)if(g.mat!=EMIT)g.fl=F_MIRROR;o.save("outside.gs");}
void shafts();
// 光の筋：桟のあいだを抜けた日差しが湿った空気に浮かぶ（発光だけ・厚みほぼ 0）
void shafts(){Set o;Rng r(33);for(int i=0;i<120;i++){size_t s0=o.size();float z=r.u(ZB+1.5f,ZF-1.0f),x=r.u(-2.6f,2.9f);if(i<46){x=r.u(-1.5f,1.6f);z=r.u(-3.2f,2.2f);}V3 b(x,.03f,z);float L=(b.x+HW-.15f)/-SUN.x;L=min(L,5.2f);if(b.y+SUN.y*L>4.6f)L=4.6f/SUN.y;float w=r.u(.035f,.12f)*(r.f()<.2f?1.8f:1);int m=6;float k0=r.u(.35f,1.2f);for(int k=0;k<m;k++){V3 a=b+SUN*(L*k/m),e=b+SUN*(L*(k+1.f)/m);float fade=.35f+.65f*(k+.5f)/m;G g=needle(a,e,w,oklch(.93f,.075f,78)*1.0f,.064f*k0*fade,.60f);g.mat=SHAFT;g.fl=F_NOSHADOW;o.add(g);}IT_out.of("light_shaft",o,s0);}
 size_t m0=o.size();
 // 地を這う湯気：大きく薄いガウス。この方式がいちばん得意な質感
 for(int i=0;i<260;i++){float sd=r.f()<.5f?-1:1;V3 p(sd*r.u(.6f,3.2f),r.u(.18f,.95f),r.u(ZB+1,ZF-2.0f));float w=r.u(.16f,.42f);G g=disc(p,V3(r.n()*.2f,1,r.n()*.2f),V3(1,0,r.n()),w*1.5f,w,w*.40f,oklch(.90f,.045f,r.f()<.5f?85:225)*.50f,.030f*r.u(.4f,1.3f));g.mat=SHAFT;g.fl=F_NOSHADOW;g.sway=(SW_LEAF<<5)|31;o.add(g);}
 IT_out.of("ground_mist",o,m0);m0=o.size();
 for(int i=0;i<700;i++){V3 p(r.u(-3.3f,3.3f),r.u(.2f,3.4f),r.u(ZB+.5f,ZF-1.5f));G g=blob(p,r.u(.0010f,.0024f),oklch(.95f,.06f,82)*2.6f,.35f);g.mat=SHAFT;g.fl=F_NOSHADOW;g.sway=(SW_LEAF<<5)|31;o.add(g);}
 IT_out.of("air_motes",o,m0);o.save("shafts.gs");IT_out.save("outside.items");}
int main(int c,char**v){if(c>1&&chdir(v[1])){return 1;}
 #pragma omp parallel sections
 {
 #pragma omp section
 iron();
 #pragma omp section
 {floorS();curbs();}
 #pragma omp section
 glass();
 #pragma omp section
 {outside();shafts();}
 }}
