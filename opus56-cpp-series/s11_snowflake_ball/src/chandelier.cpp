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
  for(int s=-1;s<=1;s+=2)S.pts.push_back({c+n*(s*.165f*R),.012f,lightcol(.062f,70,lum_*R*R)});
  if(cableOn){vec3 top(0,-1e9f,0);for(int i=0;i<6;i++){float a=PI/3*i;vec3 t=X.pt({.965f*std::cos(a),.965f*std::sin(a),0});if(t.y>top.y)top=t;}beadLine(K,top,top+vec3(0,.55f*R+.18f,0),0,.011f+.004f*R,.030f+.008f*R);cable(K,top+vec3(0,.5f*R+.15f,0),ceilY(c),.0022f);}
  if(drops)for(int i=0;i<6;i++){float a=PI/3*i;vec3 t=X.pt({.955f*std::cos(a),.955f*std::sin(a),0});if(t.y<c.y-.3f*R)dropAt(w,K,t,(.13f+.10f*R)*r.f(.85f,1.15f),r);}}
void buildChandeliers(World&w){Scene&S=w.s;Kit K;Rng r(11);
  {Mesh g=hexGem(1.f,.95f,.55f);Spheres core;core.P.push_back({0,0,0,.40f});K.hub=S.object({Scene::G(g,w.mCrystal),Scene::G(core,w.mLamp)});K.drop=S.object({Scene::G(iceDrop(),w.mCrystal)});}
  auto up=[&](vec3 p,float R,float yaw,float tilt,float spin){return xfT(p)*xfR({0,1,0},yaw*PI/180)*xfR({1,0,0},tilt*PI/180)*xfR({0,0,1},PI/6+spin*PI/180)*xfS(R);};
  // ---- the great chandelier: three grown tiers on a tilted axis, tips joined by bead festoons
  {vec3 c(1.55f,4.18f,-1.30f);float tl=64;struct T{int f;float R,y,sp;};T t[3]={{8,1.32f,.0f,0},{9,.92f,-.62f,30},{10,.58f,-1.12f,0}};Xf B=xfT(c)*xfR({0,1,0},-10*PI/180)*xfR({1,0,0},(90-tl)*PI/180);std::vector<vec3> tips[3];
   for(int k=0;k<3;k++){Xf X=B*xfT({0,t[k].y,0})*xfR({1,0,0},-PI/2)*xfR({0,0,1},t[k].sp*PI/180)*xfS(t[k].R);hang(w,K,t[k].f,X,t[k].R,k?1.5f:1.2f,false,k*.3f,r,false);for(int i=0;i<6;i++){float a=PI/3*i;tips[k].push_back(X.pt({.955f*std::cos(a),.955f*std::sin(a),0}));}}
   for(int k=0;k<2;k++)for(int i=0;i<6;i++){for(int j=0;j<6;j++){float d=length(tips[k][i]-tips[k+1][j]);if(d<t[k].R*.98f)beadLine(K,tips[k][i],tips[k+1][j],.16f*t[k].R,.0125f,.036f);}}
   for(int k=0;k<3;k++)for(int i=0;i<6;i++){dropAt(w,K,tips[k][i],.26f*r.f(.9f,1.1f)*(k?1.f:1.15f),r);if(k==0)beadLine(K,tips[0][i],tips[0][(i+1)%6],.20f,.0125f,.036f);}
   vec3 top=B.pt({0,1.35f,0});for(int i=0;i<6;i++)beadLine(K,tips[0][i],top,.10f,.011f,.033f);cable(K,top,ceilY(c),.006f);cable(K,B.pt({0,-1.12f,0}),top.y,.005f);dropAt(w,K,B.pt({0,-1.2f,0}),.40f,r);}
  // ---- single crystals, each a different growth history: composed by hand, large and near -> small and far
  struct H{int f;vec3 p;float R,yaw,tilt,spin;};const H hs[]={
    {11,{-2.45f,3.72f,-.60f},.86f,24,-9,4},{12,{-3.75f,4.90f,-3.6f},.95f,20,-6,-6},{13,{4.35f,3.65f,-2.9f},.82f,-26,-8,5},{14,{-1.02f,4.92f,-4.1f},.74f,8,-12,0},{15,{3.35f,5.60f,-5.2f},.82f,-14,-8,8},
    {16,{-4.95f,3.55f,-6.0f},.62f,30,-4,3},{17,{.15f,6.35f,-5.9f},.78f,-4,-14,0},{18,{-2.60f,6.45f,-6.6f},.72f,14,-10,7},{19,{5.55f,4.95f,-6.2f},.70f,-32,-6,-4},{20,{-2.52f,2.62f,2.35f},.40f,30,-6,-8},
    {21,{2.62f,2.52f,2.05f},.43f,-28,-5,6},{22,{3.05f,2.62f,-4.6f},.42f,-18,-4,-5},{23,{-3.35f,2.55f,-3.9f},.40f,22,-6,9},{24,{-1.55f,2.98f,-7.3f},.40f,10,-4,2},{25,{1.05f,2.72f,-6.4f},.34f,-8,-5,-6},
    {26,{5.10f,2.75f,-1.2f},.46f,-38,-5,4},{27,{-5.05f,5.35f,-2.2f},.58f,34,-8,0},{28,{2.15f,7.05f,-7.3f},.66f,-10,-12,3},{29,{-.95f,3.42f,-1.9f},.30f,16,-7,-4},{30,{.72f,5.30f,-3.2f},.46f,-6,-12,8},{31,{-4.2f,6.6f,-5.0f},.60f,22,-10,3},{32,{4.6f,6.5f,-4.2f},.64f,-22,-11,-3}};
  for(auto&h:hs)hang(w,K,h.f,up(h.p,h.R,h.yaw,h.tilt,h.spin),h.R,1.3f,true,h.f*.37f,r);
  // ---- lanterns of ice along the walls
  {auto f=[](vec3 p){float hx=std::max(std::max(std::fabs(p.x),std::fabs(p.x*.5f+p.z*.8660254f)),std::fabs(p.x*.5f-p.z*.8660254f));float o=std::max(hx-.165f-.012f*std::sin(p.y*9),std::fabs(p.y-.30f)-.30f);float in=std::max(hx-.115f,.075f-p.y);o=std::max(o,-in);o=std::min(o,std::max(hx-.20f,std::fabs(p.y-.02f)-.04f));return (o+.004f*fbm(p*9.f,3))*.75f;};
   Mesh l=cached("lantern2",[&]{return meshSDF(f,{-.24f,-.05f,-.24f},{.24f,.64f,.24f},.007f);});Mesh wx=lathe({{1e-5f,.07f},{.038f,.07f},{.038f,.215f},{.030f,.225f},{1e-5f,.220f}},32);std::vector<vec2> fp;for(int i=0;i<=20;i++){float t=i/20.f;fp.push_back({std::max(1e-5f,.17f*std::pow(std::sin(PI*std::pow(t,.62f)),1.1f)),t});}Mesh fl=lathe(fp,20);Mesh fm;fm.append(fl);
   int ol=S.object({Scene::G(l,w.mFrostIce)}),ow=S.object({Scene::G(wx,w.mWax)}),of=S.object({Scene::G(fm,w.mFlame)});for(int k=0;k<6;k++)for(int s=-1;s<=1;s+=2){Xf X=xfT(HALLC)*xfR({0,1,0},PI/3*k)*xfT({s*3.42f,0,-HAP+.62f})*xfR({0,1,0},r.f(0,6));S.inst(ol,X,vec4(r.f(),0,0,0));S.inst(ow,X);S.inst(of,X*xfT({0,.225f,0})*xfS(.085f));vec3 c=X.pt({0,.29f,0});if(S.pts.size()<64)S.pts.push_back({c,.012f,lightcol(.075f,68,.85f)});}}
  // ---- falling crystals (real meshes, 6-26 mm)
  {Rng q(5);int n=0;for(int t=0;t<4000&&n<620;t++){vec3 p(q.f(-5.5f,5.5f),q.f(.05f,6.2f),q.f(-8.5f,4.7f));vec3 e=p-vec3(.0f,1.55f,.05f);if(length2(vec3(e.x,e.y*.9f,e.z))<sqr(.42f))continue;if(length(vec2(p.x,p.z))<.34f&&p.y<1.8f)continue;float R=q.f(.0045f,.0105f)*(q.f()<.16f?1.9f:1.f);S.inst(w.flakes[11+q.i(int(w.flakes.size())-11)],xfT(p)*xfR(uniSphere({q.f(),q.f()}),q.f(0,6.28f))*xfS(R),vec4(q.f(),0,0,0));n++;}}
  {extern const vec3 gCrystalAbovePalm;S.inst(w.flakes[7],xfT(gCrystalAbovePalm)*xfR({0,1,0},.35f)*xfR({1,0,0},-.22f)*xfR({0,0,1},PI/6+.12f)*xfS(.058f),vec4(.5f,0,0,0));}
  printf("hanging point lights %zu, beads %zu\n",S.pts.size(),K.beads.P.size());S.add(K.beads,w.mCrystal);S.add(K.silver,w.mSilver);S.addC(K.wire,w.mSilver,false);}
