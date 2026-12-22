// chandelier.cpp — the grown crystals as chandeliers: hubs with lamps, silver suspension, bead festoons, ice drops; lanterns; falling snow crystals
#include "world.h"
#include "snowflake.h"
#include <mutex>
void buildFlakes(World&w){Scene&S=w.s;auto&sp=flakeSpecs();std::vector<Mesh> ms(sp.size());std::vector<size_t> todo;auto key=[&](size_t i){return "flk3_"+sp[i].name;};
  for(size_t i=0;i<sp.size();i++){if(i==6)continue;if(!loadCache(key(i),ms[i]))todo.push_back(i);}
  pfor(todo.size(),[&](size_t j){size_t i=todo[j];FlakeField f=growFlake(sp[i]);float cell=(i<11?.0056f:.0085f)/std::max(.45f,gDetail);ms[i]=flakeMesh(f,1.f,.058f,cell);saveCache(key(i),ms[i]);});
  size_t t=0;for(size_t i=0;i<sp.size();i++){if(i==6){w.flakes.push_back(w.flakes[0]);continue;}t+=ms[i].F.size();w.flakes.push_back(S.object({Scene::G(std::move(ms[i]),i<6?w.mRose:w.mFlake)}));}
  printf("crystals: %zu grown (%zu new), %.1fM triangles\n",sp.size()-1,todo.size(),t*1e-6);}
static void flat(Mesh&m,vec3 a,vec3 b,vec3 c,vec3 in){vec3 k=cross(b-a,c-a),g=(a+b+c)/3.f-in;if(dot(k,g)<0)std::swap(b,c);k=normalize(cross(b-a,c-a));uint32_t o=m.P.size();for(vec3 v:{a,b,c}){m.P.push_back(v);m.N.push_back(k);}m.F.push_back({o,o+1,o+2});}
static Mesh hexGem(float r,float h,float table){Mesh m;auto P=[&](float R,float y,float i){float a=PI/3*i;return vec3(R*std::cos(a),R*std::sin(a),y);};for(int s=-1;s<=1;s+=2)for(int i=0;i<6;i++){vec3 t0=P(r*table,s*h,i),t1=P(r*table,s*h,i+1),g0=P(r,s*h*.12f,i+.5f),g1=P(r,s*h*.12f,i+1.5f);flat(m,{0,0,s*h},t0,t1,vec3(0));flat(m,t0,t1,g0,vec3(0));flat(m,t1,g0,g1,vec3(0));if(s>0){vec3 q0=P(r,-h*.12f,i+.5f),q1=P(r,-h*.12f,i+1.5f);flat(m,g0,g1,q0,vec3(0));flat(m,g1,q0,q1,vec3(0));}}return m;}
static Mesh iceDrop(){Mesh m;auto P=[&](float r,float y,float i){float a=PI/4*i;return vec3(r*std::cos(a),y,r*std::sin(a));};vec3 in(0,-.55f,0);float R[]={.055f,.16f,.25f,.19f},Y[]={-.05f,-.34f,-.66f,-.86f};for(int i=0;i<8;i++){flat(m,{0,0,0},P(R[0],Y[0],i),P(R[0],Y[0],i+1),in);for(int k=0;k<3;k++){float o=.5f*(k&1),o2=.5f*((k+1)&1);vec3 a=P(R[k],Y[k],i+o),b=P(R[k],Y[k],i+1+o),c=P(R[k+1],Y[k+1],i+o2+(k&1?1:0)),d=P(R[k+1],Y[k+1],i+1+o2+(k&1?1:0));flat(m,a,b,c,in);flat(m,b,c,d,in);}flat(m,P(R[3],Y[3],i+.5f),P(R[3],Y[3],i+1.5f),{0,-1.05f,0},in);}return m;}
struct Kit{int hub,drop;Spheres beads,silver;Curves wire;};
static void beadLine(Kit&K,vec3 a,vec3 b,float sag,float r,float step){float L=length(b-a)+sag*1.2f;int n=std::max(2,int(L/step));for(int i=0;i<=n;i++){float t=i/float(n);vec3 p=mix(a,b,t)-vec3(0,sag*4*t*(1-t),0);if(i&1)K.silver.P.push_back(vec4(p,r*.42f));else K.beads.P.push_back(vec4(p,r));}}
static void dropAt(World&w,Kit&K,vec3 p,float s,Rng&r){beadLine(K,p,p-vec3(0,s*.55f,0),0,s*.055f,s*.13f);w.s.inst(K.drop,xfT(p-vec3(0,s*.60f,0))*xfR({0,1,0},r.f(0,6.28f))*xfS(s*.62f));}
static void cable(Kit&K,vec3 p,float y1,float rad){std::vector<vec3> c;for(int i=0;i<=8;i++)c.push_back({p.x,mix(p.y,y1,i/8.f),p.z});K.wire.strand(c,[=](float){return rad;},0);}
static float ceilY(vec3 p){vec3 q=p-HALLC;float r=std::min(.98f,length(vec2(q.x,q.z))/HAP);return VSPR+(VAPEX-VSPR)*std::sqrt(1-r*r)+1.f;}
// hang one crystal: X maps unit crystal space -> world
static void hang(World&w,Kit&K,int f,const Xf&X,float R,float lum_,bool cableOn,float seed,Rng&r,bool drops=true){Scene&S=w.s;S.inst(w.flakes[f],X,vec4(seed,0,0,0));S.inst(K.hub,X*xfS(.095f),vec4(seed,0,0,0));vec3 n=normalize(X.c2),c=X.t;
  for(int s=-1;s<=1;s+=2)if(R>.45f||s*n.z>0)S.pts.push_back({c+n*(s*.165f*R),.012f,lightcol(.048f,74,.72f*lum_*(R>.45f?1.f:1.6f)*R*R)});
  if(cableOn){vec3 top(0,-1e9f,0);for(int i=0;i<6;i++){float a=PI/3*i;vec3 t=X.pt({.965f*std::cos(a),.965f*std::sin(a),0});if(t.y>top.y)top=t;}beadLine(K,top,top+vec3(0,.55f*R+.18f,0),0,.011f+.004f*R,.030f+.008f*R);cable(K,top+vec3(0,.5f*R+.15f,0),ceilY(c),.0022f);}
  if(drops)for(int i=0;i<6;i++){float a=PI/3*i;vec3 t=X.pt({.955f*std::cos(a),.955f*std::sin(a),0});if(t.y<c.y-.3f*R)dropAt(w,K,t,(.13f+.10f*R)*r.f(.85f,1.15f),r);}}
void buildChandeliers(World&w){Scene&S=w.s;Kit K;Rng r(11);
  {Mesh g=hexGem(1.f,.95f,.55f);Spheres core;core.P.push_back({0,0,0,.40f});K.hub=S.object({Scene::G(g,w.mCrystal),Scene::G(core,w.mLamp)});K.drop=S.object({Scene::G(iceDrop(),w.mCrystal)});}
  auto E2=[](const char*n,float d){const char*v=getenv(n);return v?(float)atof(v):d;};
  // plate(): crystal hung like a tray, its lower face leaning toward the hall entrance. lean = angle from horizontal
  const vec3 EYE(0,1.1f,6.4f);
  auto plate=[&](vec3 p,float R,float lean,float yaw,float roll,float spin){vec3 t=EYE-p;t.y=0;float az=std::atan2(t.x,t.z);return xfT(p)*xfR({0,1,0},az+yaw*PI/180)*xfR({0,0,1},roll*PI/180)*xfR({1,0,0},(90-lean)*PI/180)*xfR({0,0,1},PI/6+spin*PI/180)*xfS(R);};
  auto tipsOf=[](const Xf&X){std::vector<vec3> t;for(int i=0;i<6;i++){float a=PI/3*i;t.push_back(X.pt({.955f*std::cos(a),.955f*std::sin(a),0}));}return t;};
  auto suspend=[&](const Xf&X,float R){auto t=tipsOf(X);vec3 n=normalize(X.c2);if(n.y<0)n=-n;vec3 k=X.t+vec3(0,1.05f*R+.10f,0);for(int i=0;i<6;i+=R>.8f?1:2)beadLine(K,t[i],k,.05f*R,.0075f+.003f*R,.024f+.006f*R);cable(K,k,ceilY(X.t),.0018f+.0014f*R);(void)n;};
  // ---- the great chandelier under the crown of the vault: three grown tiers, tips joined by bead festoons
  {vec3 c(.35f,4.78f,-2.85f);struct T{int f;float R,y,sp,lean;};T t[3]={{8,2.02f,.0f,0,38},{9,.60f,-1.02f,30,44},{10,.34f,-1.50f,0,50}};std::vector<vec3> tips[3];
   for(int k=0;k<3;k++){Xf X=plate(c+vec3(0,t[k].y,t[k].y*-.30f),t[k].R,t[k].lean,-8,3,t[k].sp);hang(w,K,t[k].f,X,t[k].R,k?1.5f:1.0f,false,k*.3f,r,false);tips[k]=tipsOf(X);if(!k)suspend(X,t[k].R);}
   for(int k=0;k<2;k++)for(int i=0;i<6;i++)for(int j=0;j<6;j++){float d=length(tips[k][i]-tips[k+1][j]);if(j==i&&(d>0))beadLine(K,tips[k][i],tips[k+1][j],k?.05f:.16f,k?.009f:.012f,k?.026f:.036f);}
   for(int k=0;k<3;k++)for(int i=0;i<6;i++){dropAt(w,K,tips[k][i],(k==0?.40f:.30f)*r.f(.9f,1.1f),r);if(k==0)beadLine(K,tips[0][i],tips[0][(i+1)%6],.30f,.0135f,.040f);}}
  // ---- the fall: crystals wind down from the crown to the dancer's palm, each smaller and more upright than the one before
  {extern const vec3 gCrystalAbovePalm;const vec3 P0=gCrystalAbovePalm,ax1(.30f,0,-1.55f);const float turns=E2("TU",1.30f),th0=PI*E2("TH",1.10f);auto Rt=[](float t){return .070f*std::pow(1.20f/.070f,std::pow(t,.72f));};int f=11,n=0;float t=.92f;Rng q(29);
   while(t>.07f&&f<(int)w.flakes.size()){float R=Rt(t);float th=th0-2*PI*turns*(1-t);float rr=.10f+3.55f*std::pow(t,.95f);vec3 c(mix(P0.x,ax1.x,smooth(0,.6f,t)),0,mix(P0.z,ax1.z,smooth(0,.6f,t)));vec3 p=c+vec3(rr*1.12f*std::cos(th),mix(P0.y,5.55f,std::pow(t,.92f)),rr*std::sin(th)*mix(.22f,1.f,smooth(.18f,.62f,t)));
     float lean=mix(74.f,34.f,smooth(.15f,.85f,t))+q.f(-7,7);Xf X=plate(p,R,lean,q.f(-16,16),q.f(-9,9),q.f(-9,9));hang(w,K,f,X,R,mix(2.2f,1.15f,t),false,f*.37f,r,R>.22f);if(R>.12f)suspend(X,R);f++;n++;
     // advance so that neighbours never touch
     float t1=t;while(t1>.05f){t1-=.002f;float R1=Rt(t1);float a1=th0-2*PI*turns*(1-t1);float r1=.10f+3.55f*std::pow(t1,.95f);vec3 c1(mix(P0.x,ax1.x,smooth(0,.6f,t1)),0,mix(P0.z,ax1.z,smooth(0,.6f,t1)));vec3 p1=c1+vec3(r1*1.12f*std::cos(a1),mix(P0.y,5.55f,std::pow(t1,.92f)),r1*std::sin(a1)*mix(.22f,1.f,smooth(.18f,.62f,t1)));if(length(p1-p)>(R+R1)*mix(1.75f,1.20f,smooth(.1f,.7f,t))+.05f)break;}t=t1;}
   printf("fall: %d crystals, cast used up to %d of %zu\n",n,f,w.flakes.size());
   // ---- a few more high under the vault and by the windows, to give the hall its depth
   struct H{vec3 p;float R,lean,yaw,spin;};const H hs[]={{{1.62f,2.86f,-3.3f},.36f,58,-6,6},{{2.42f,3.42f,-4.7f},.40f,52,-8,-8},{{-3.55f,6.75f,-6.2f},1.05f,30,8,4},{{3.95f,6.95f,-6.6f},.98f,28,-10,-6},{{-.55f,7.35f,-7.2f},.80f,32,0,8},{{5.75f,5.35f,-4.9f},.72f,40,-6,3},{{-5.75f,5.25f,-4.4f},.70f,42,10,-5},{{1.75f,4.35f,-7.9f},.46f,48,-4,9},{{-2.15f,4.55f,-7.7f},.44f,50,6,-3},{{4.55f,3.70f,-7.2f},.36f,56,-8,5},{{-4.55f,4.75f,1.55f},.62f,46,6,-6},{{4.75f,4.35f,1.25f},.60f,48,-6,6}};
   for(auto&h:hs){if(f>=(int)w.flakes.size())break;Xf X=plate(h.p,h.R,h.lean,h.yaw,0,h.spin);hang(w,K,f,X,h.R,1.3f,false,f*.37f,r);suspend(X,h.R);f++;}printf("cast used %d of %zu\n",f,w.flakes.size());}
  // ---- lanterns of ice along the walls
  {auto f=[](vec3 p){float hx=std::max(std::max(std::fabs(p.x),std::fabs(p.x*.5f+p.z*.8660254f)),std::fabs(p.x*.5f-p.z*.8660254f));float o=std::max(hx-.165f-.012f*std::sin(p.y*9),std::fabs(p.y-.30f)-.30f);float in=std::max(hx-.115f,.075f-p.y);o=std::max(o,-in);o=std::min(o,std::max(hx-.20f,std::fabs(p.y-.02f)-.04f));return (o+.004f*fbm(p*9.f,3))*.75f;};
   Mesh l=cached("lantern2",[&]{return meshSDF(f,{-.24f,-.05f,-.24f},{.24f,.64f,.24f},.007f);});Mesh wx=lathe({{1e-5f,.07f},{.038f,.07f},{.038f,.215f},{.030f,.225f},{1e-5f,.220f}},32);std::vector<vec2> fp;for(int i=0;i<=20;i++){float t=i/20.f;fp.push_back({std::max(1e-5f,.17f*std::pow(std::sin(PI*std::pow(t,.62f)),1.1f)),t});}Mesh fl=lathe(fp,20);Mesh fm;fm.append(fl);
   int ol=S.object({Scene::G(l,w.mLantern)}),ow=S.object({Scene::G(wx,w.mWax)}),of=S.object({Scene::G(fm,w.mFlame)});for(int k=0;k<6;k++)for(int s=-1;s<=1;s+=2){Xf X=xfT(HALLC)*xfR({0,1,0},PI/3*k)*xfT({s*2.98f,0,-HAP+.62f})*xfR({0,1,0},PI/6+r.f(-.22f,.22f));S.inst(ol,X,vec4(r.f(),0,0,0));S.inst(ow,X);S.inst(of,X*xfT({0,.225f,0})*xfS(.085f));vec3 c=X.pt({0,.29f,0});if(S.pts.size()<118)S.pts.push_back({c,.095f,lightcol(.105f,58,17.f)});}}
  // ---- falling crystals (real meshes, 6-26 mm)
  {Rng q(5);int n=0;for(int t=0;t<4000&&n<620;t++){vec3 p(q.f(-5.5f,5.5f),q.f(.05f,6.2f),q.f(-8.5f,4.7f));vec3 e=p-vec3(.0f,1.55f,.05f);if(length2(vec3(e.x,e.y*.9f,e.z))<sqr(.42f))continue;if(length(vec2(p.x,p.z))<.34f&&p.y<1.8f)continue;if(p.z>.1f&&std::fabs(p.x)<1.6f&&p.y<2.4f)continue;/* nothing drifts between the lens and her */float R=q.f(.0045f,.0105f)*(q.f()<.16f?1.9f:1.f);S.inst(w.flakes[11+q.i(int(w.flakes.size())-11)],xfT(p)*xfR(uniSphere({q.f(),q.f()}),q.f(0,6.28f))*xfS(R),vec4(q.f(),0,0,0));n++;}}
  {extern const vec3 gCrystalAbovePalm;Xf X=xfT(gCrystalAbovePalm)*xfR({0,1,0},.35f)*xfR({1,0,0},-.22f)*xfR({0,0,1},PI/6+.12f)*xfS(.064f);S.inst(w.flakes[7],X,vec4(.5f,0,0,0));S.inst(K.hub,X*xfS(.10f),vec4(.5f,0,0,0));} // the last and smallest lamp of the fall
  printf("hanging point lights %zu, beads %zu\n",S.pts.size(),K.beads.P.size());S.add(K.beads,w.mCrystal);S.add(K.silver,w.mSilver);S.addC(K.wire,w.mSilver,false);}
