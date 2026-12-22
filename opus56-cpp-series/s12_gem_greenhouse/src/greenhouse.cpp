// greenhouse.cpp — curvilinear iron-and-glass nave: ribs, glazing bars, wavy panes, lantern with open vents, end wall, tiled path, stone beds, garden outside
#include "world.h"
static vec3 rib(float s,float side,float z,float inset=0){ // s: arc length from the plinth (0) to the lantern (1)
  const float y0=.55f,Lv=EAVE_Y-y0,rx=NAVE_W-.75f,ry=2.60f,La=4.045f,L=Lv+La;float d=s*L;if(d<Lv)return {side*(NAVE_W-inset),y0+d,z};float a=(d-Lv)/La*PI*.5f;return {side*(.75f+(rx-inset)*std::cos(a)),EAVE_Y+(ry-inset)*std::sin(a),z};}
static const float RIBLEN=1.60f+4.045f;
static std::vector<vec3> ribPath(float side,float z,float inset,float s0=0,float s1=1,int n=48){std::vector<vec3> p;for(int i=0;i<=n;i++)p.push_back(rib(mix(s0,s1,i/float(n)),side,z,inset));return p;}
static auto rect(float hx,float hy,float pw=5){return [=](float,float th){float c=std::cos(th),s=std::sin(th);float r=1/std::pow(std::pow(std::fabs(c)/hx,pw)+std::pow(std::fabs(s)/hy,pw),1/pw);return vec2(r*c,r*s);};}
static auto round_(float r){return [=](float,float th){return vec2(r*std::cos(th),r*std::sin(th));};}
static void bar(Mesh&m,vec3 a,vec3 b,float hx,float hy,vec3 up){std::vector<vec3> p={a,mix(a,b,.33f),mix(a,b,.67f),b};m.append(sweep(p,rect(hx,hy),4,12,false,up));}
static Mesh scroll(float R,float turns,float r0){std::vector<vec3> p;int n=60;for(int i=0;i<=n;i++){float t=i/float(n);float a=t*turns*2*PI,r=R*std::pow(1-t*.86f,1.15f);p.push_back({r*std::cos(a),r*std::sin(a),0});}return sweep(p,[=](float t,float th){float k=mix(1.f,.62f,t);return vec2(r0*k*std::cos(th),r0*1.35f*k*std::sin(th));},120,10,false,{0,0,1});}
static float roofTop(float x){float ax=std::fabs(x);if(ax<.75f)return EAVE_Y+2.6f+.42f+.30f*(1-ax/.75f);float c=(ax-.75f)/(NAVE_W-.75f);return EAVE_Y+2.6f*std::sqrt(std::max(0.f,1-c*c));}
void buildGreenhouse(World&w){Scene&S=w.s;Mesh iron,gold,stone;
  // ---- main ribs (every 1.5 m) and glazing bars (every 0.30 m)
  int nb=(int)std::round((NAVE_ZF-NAVE_ZB)/.30f);
  for(int k=0;k<=nb;k++){float z=NAVE_ZB+k*.30f;bool mainR=k%5==0;for(int sg=-1;sg<=1;sg+=2){
      if(mainR){iron.append(sweep(ribPath(sg,z,.055f),rect(.060f,.026f),64,14,false,{0,0,1}));iron.append(sweep(ribPath(sg,z,.118f),rect(.011f,.042f),64,12,false,{0,0,1}));
        // cast scroll bracket under the eave + rosette
        Mesh sc=scroll(.155f,1.65f,.010f);iron.append(sc,xfBasis({(float)-sg,0,0},{0,1,0},{0,0,(float)-sg},{sg*(NAVE_W-.30f),EAVE_Y+.10f,z}));iron.append(scroll(.095f,1.5f,.008f),xfBasis({(float)sg,0,0},{0,-1,0},{0,0,(float)-sg},{sg*(NAVE_W-.235f),EAVE_Y-.165f,z}));
        std::vector<vec3> br;for(int i=0;i<=16;i++){float t=i/16.f;br.push_back({sg*(NAVE_W-.12f-.62f*std::pow(t,1.6f)),EAVE_Y-.42f+1.02f*t-.12f*t*t,z});}iron.append(sweep(br,rect(.010f,.016f),50,10,false,{0,0,1}));
        Mesh ro=lathe({{1e-5f,.020f},{.012f,.017f},{.018f,.008f},{.030f,.012f},{.036f,.004f},{.036f,-.004f}},24);for(auto&v:ro.P){float a=std::atan2(v.z,v.x);float r=length(vec2(v.x,v.z));if(r>.02f)v.y+=.004f*std::cos(8*a);}ro.normals();for(float dz:{.030f,-.030f})gold.append(ro,xfBasis({1,0,0},{0,0,dz>0?1.f:-1.f},{0,1,0},{sg*(NAVE_W-.30f),EAVE_Y+.10f,z+dz*.55f}));}
      else iron.append(sweep(ribPath(sg,z,.018f),rect(.020f,.009f),56,10,false,{0,0,1}));}}
  // ---- longitudinals: eave beam with gutter, purlins, lantern sill
  float zl=NAVE_ZF-NAVE_ZB,zc=.5f*(NAVE_ZF+NAVE_ZB);auto longi=[&](vec3 p,float hx,float hy){bar(iron,{p.x,p.y,NAVE_ZB},{p.x,p.y,NAVE_ZF},hx,hy,{0,1,0});};(void)zl;(void)zc;
  for(int sg=-1;sg<=1;sg+=2){longi(rib(1.60f/RIBLEN,sg,0,.05f),.050f,.045f);longi(rib(1.60f/RIBLEN,sg,0,-.05f),.045f,.012f);longi(rib(.02f,sg,0,.02f),.05f,.03f);longi(rib((1.60f+1.55f)/RIBLEN,sg,0,.03f),.022f,.018f);longi(rib((1.60f+2.90f)/RIBLEN,sg,0,.03f),.022f,.018f);longi({sg*.75f,EAVE_Y+2.6f,0},.055f,.045f);
    // lantern: posts, head beam, open sashes
    longi({sg*.75f,EAVE_Y+3.02f,0},.03f,.03f);for(int k=0;k<=nb;k+=5){float z=NAVE_ZB+k*.30f;bar(iron,{sg*.75f,EAVE_Y+2.6f,z},{sg*.75f,EAVE_Y+3.02f,z},.024f,.024f,{0,0,1});bar(iron,{sg*.75f,EAVE_Y+3.02f,z},{0,EAVE_Y+3.32f,z},.026f,.018f,{0,0,1});}
    for(int k=0;k<nb;k+=5){float z0=NAVE_ZB+k*.30f+.04f,z1=z0+1.42f;vec3 a(sg*.75f,EAVE_Y+3.02f,z0),d=normalize(vec3(sg*.86f,-.30f,0))*.42f;for(float t:{0.f,1.f})bar(iron,a+vec3(0,0,t*(z1-z0)),a+vec3(0,0,t*(z1-z0))+d,.012f,.010f,{0,1,0});bar(iron,a+d,a+d+vec3(0,0,z1-z0),.012f,.010f,{0,1,0});bar(iron,a+d*.5f,a+d*.5f+vec3(0,0,z1-z0),.007f,.007f,{0,1,0});Mesh g=gridMesh(1,1,[=](float u,float v){return a+vec3(0,0,u*(z1-z0))+d*v;});for(auto&q:g.UV)q={q.x*1.42f,q.y*.42f};S.add(g,w.mPane);}}
  bar(iron,{0,EAVE_Y+3.32f,NAVE_ZB},{0,EAVE_Y+3.32f,NAVE_ZF},.035f,.03f,{0,1,0});
  // ---- glazing
  for(int sg=-1;sg<=1;sg+=2){Mesh g=gridMesh((int)(zl/.10f),90,[=](float u,float v){return rib(v,sg,mix(NAVE_ZB,NAVE_ZF,u),-.002f);});for(auto&q:g.UV)q={q.x*zl,q.y*RIBLEN};S.add(g,w.mPane);}
  // closed part of the lantern roof (behind and in front of the opening)
  for(auto zz:{std::array<float,2>{NAVE_ZB,-4.5f},std::array<float,2>{3.f,NAVE_ZF}})for(int sg=-1;sg<=1;sg+=2){float a=zz[0],b=zz[1];Mesh g=gridMesh(2,2,[=](float u,float v){return vec3(sg*mix(.75f,0.f,v),EAVE_Y+3.02f+.30f*v,mix(a,b,u));});for(auto&q:g.UV)q={q.x*(b-a),q.y*.8f};S.add(g,w.mPane);}
  // ---- end wall: mullions up to the rib curve, transoms, arched door with fanlight
  {float z=NAVE_ZB;const float DW=.86f,DH=2.15f,FR=1.32f;auto inFan=[&](float x,float y){return length(vec2(x,y-DH))<FR&&y>=DH;};
   for(int i=-7;i<=7;i++){float x=i*.44f;float top=roofTop(x)-.03f;float y0=std::fabs(x)<DW?DH+std::sqrt(std::max(0.f,FR*FR-x*x)):.55f;if(std::fabs(x)>=DW&&std::fabs(x)<FR){bar(iron,{x,.55f,z},{x,DH,z},.012f,.022f,{0,0,1});y0=DH+std::sqrt(FR*FR-x*x);}if(top>y0)bar(iron,{x,y0,z},{x,top,z},.012f,.022f,{0,0,1});}
   for(float y:{1.35f,2.15f,2.95f,3.75f,4.45f}){float c=y<EAVE_Y?NAVE_W:.75f+2.55f*std::sqrt(std::max(0.f,1-sqr((y-EAVE_Y)/2.6f)));float x0=y<=DH?(y==DH?0.f:DW):(y-DH<FR?std::sqrt(FR*FR-sqr(y-DH)):0.f);for(int sg=-1;sg<=1;sg+=2)bar(iron,{sg*x0,y,z},{sg*c,y,z},y==2.15f?.035f:.012f,.024f,{0,1,0});}
   for(float r:{FR,.78f,.30f}){std::vector<vec3> p;for(int i=0;i<=40;i++){float a=PI*i/40;p.push_back({r*std::cos(a),DH+r*std::sin(a),z});}iron.append(sweep(p,rect(r==FR?.034f:.012f,.026f),70,12,false,{0,0,1}));}
   for(int i=1;i<10;i++){float a=PI*i/10;vec3 d(std::cos(a),std::sin(a),0);bar(iron,vec3(0,DH,z)+d*.30f,vec3(0,DH,z)+d*FR,.010f,.018f,{0,0,1});}
   for(int i=0;i<10;i++){float a=PI*(i+.5f)/10;Mesh sc=scroll(.075f,1.4f,.0055f);vec3 c=vec3(0,DH,z+.01f)+vec3(std::cos(a),std::sin(a),0)*1.16f;gold.append(sc,xfT(c)*xfR({0,0,1},a+PI));}
   for(int sg=-1;sg<=1;sg+=2){bar(iron,{sg*(DW+.02f),0,z},{sg*(DW+.02f),DH,z},.045f,.040f,{0,0,1}); // door leaves standing open towards the garden
     vec3 hinge(sg*DW,0,z);float an=sg*68*PI/180;auto L=[&](float u,float y){return hinge+vec3(-sg*u*std::cos(an),y,-u*std::fabs(std::sin(an)));};for(float u:{.03f,.42f,.80f})bar(iron,L(u,.05f),L(u,DH-.04f),u==.42f?.010f:.028f,.018f,{0,0,1});for(float y:{.08f,.62f,1.12f,1.62f,2.08f})bar(iron,L(.03f,y),L(.80f,y),y==.08f||y>2?.04f:.012f,.016f,{0,1,0});Mesh g=gridMesh(4,4,[&](float u,float v){return L(.03f+.77f*u,.62f+v*(DH-.66f));});for(auto&q:g.UV)q={q.x*.8f,q.y*1.5f};S.add(g,w.mPane);Mesh pn=gridMesh(1,1,[&](float u,float v){return L(.03f+.77f*u,.08f+v*.54f);});S.add(pn,w.mIron);}
   Mesh g;int N=96;for(int j=0;j<=N;j++)for(int i=0;i<=N;i++){float x=mix(-NAVE_W,NAVE_W,i/float(N)),y=mix(.55f,EAVE_Y+3.3f,j/float(N));g.P.push_back({x,y,z});g.UV.push_back({x+20,y});}for(int j=0;j<N;j++)for(int i=0;i<N;i++){float x=mix(-NAVE_W,NAVE_W,(i+.5f)/N),y=mix(.55f,EAVE_Y+3.3f,(j+.5f)/N);if(y>roofTop(x)||(std::fabs(x)<DW&&y<DH))continue;uint32_t a=j*(N+1)+i;g.quad(a,a+1,a+N+2,a+N+1);}g.normals();S.add(g,w.mPane);(void)inFan;}
  S.add(iron,w.mIron);S.add(gold,w.mGold);
  // ---- plinth, beds, path
  auto rbox=[&](vec3 lo,vec3 hi,float b){stone.append(boxMesh((lo+hi)*.5f,(hi-lo)*.5f,b));};
  for(int sg=-1;sg<=1;sg+=2){auto X=[&](float a,float b){return sg>0?std::array<float,2>{a,b}:std::array<float,2>{-b,-a};};
    auto p=X(NAVE_W-.10f,NAVE_W+.16f);rbox({p[0],-.05f,NAVE_ZB},{p[1],.50f,NAVE_ZF},.02f);auto q=X(NAVE_W-.14f,NAVE_W+.20f);rbox({q[0],.48f,NAVE_ZB},{q[1],.555f,NAVE_ZF},.022f);
    // bed kerb: blocks with joints
    float z=NAVE_ZB+.1f;Rng r(sg+9);while(z<NAVE_ZF){float L=r.f(.62f,.86f);auto a=X(PATH_W+.04f,PATH_W+.19f);rbox({a[0],-.02f,z},{a[1],BED_H-.045f,z+L-.004f},.010f);auto c=X(PATH_W+.015f,PATH_W+.215f);rbox({c[0],BED_H-.05f,z},{c[1],BED_H+.015f,z+L-.004f},.018f);z+=L;}
    auto b=X(PATH_W+.15f,NAVE_W-.05f);Mesh so=gridMesh(60,300,[=](float u,float v){float x=mix(b[0],b[1],u),zz=mix(NAVE_ZF,NAVE_ZB,v);return vec3(x,BED_H-.045f+.05f*fbm({x*2.2f,3,zz*2.2f},3),zz);});if(dot(so.N[0],vec3(0,1,0))<0){for(auto&f:so.F)std::swap(f[1],f[2]);so.normals();}S.add(so,w.mSoil);w.solid.push_back(so);}
  {auto p=std::array<float,2>{NAVE_ZB-.10f,NAVE_ZB+.12f};for(int sg=-1;sg<=1;sg+=2)rbox({sg>0?.90f:-NAVE_W,-.05f,p[0]},{sg>0?NAVE_W:-.90f,.55f,p[1]},.02f);}
  S.add(stone,w.mStone);w.solid.push_back(stone);
  Mesh fl=gridMesh(2,2,[](float u,float v){return vec3(mix(-PATH_W-.10f,PATH_W+.10f,u),0,mix(NAVE_ZF,NAVE_ZB,v));});S.add(fl,w.mTile);w.solid.push_back(fl);}
// garden outside: lawn, gravel walk, hedges and trees made of real leaves
void buildGarden(World&w){Scene&S=w.s;Mesh lawn=gridMesh(80,80,[](float u,float v){float x=mix(-60.f,60.f,u),z=mix(30.f,-90.f,v);return vec3(x,-.12f+.5f*smooth(14,50,length(vec2(x,z+6)))*(1+fbm({x*.06f,0,z*.06f},2)),z);});S.add(lawn,w.mLawn);
  // wooded hills on the horizon: rows of rounded crowns, cooled by distance
  for(int k=0;k<3;k++){float z0=-62.f-22.f*k,h0=3.2f+3.4f*k;Mesh hill=gridMesh(420,40,[=](float u,float v){float x=mix(-110.f,110.f,u),z=z0-26.f*v;float r=std::sin(v*PI*.5f);float crowns=std::fabs(noise({x*.55f,k*7.f,z*.55f}))*1.0f+.22f*std::fabs(noise({x*1.3f,k*9.f,z*1.3f}));return vec3(x,-1+r*(h0*(1+.55f*fbm({x*.035f+k*5,2.f*k,0},3)))+crowns*smooth(.05f,.4f,v)*(1+.3f*k),z);});S.add(hill,w.mLawn);}
  Mesh lf=gridMesh(2,3,[](float u,float v){float x=u*2-1;float wd=.055f*std::pow(std::sin(PI*mix(.05f,.97f,v)),.8f);return vec3(x*wd,.02f*x*x-.03f*v*v,.17f*v);});
  auto tree=[&](uint32_t seed,vec3 rad,float trunk,int n){Rng r(seed);std::vector<vec4> bl;for(int i=0;i<16;i++){vec3 d=uniSphere({r.f(),r.f()});bl.push_back(vec4(vec3(d.x*rad.x*.62f,trunk+rad.y+d.y*rad.y*.62f,d.z*rad.z*.62f),r.f(.30f,.48f)*rad.x));}Mesh m;for(int i=0;i<n;i++){auto&b=bl[r.i(16)];vec3 d=uniSphere({r.f(),r.f()});if(d.y<-.4f)d.y=-d.y;vec3 p=b.xyz()+d*b.w*r.f(.82f,1.05f);m.append(lf,xfAlign(p,normalize(d+vec3(r.n(),r.n()+.5f,r.n())*.5f),r.f(.9f,1.8f),r.f(0,6.28f)));}Mesh t=sweep({{0,-.2f,0},{.05f,trunk*.5f,.03f},{0,trunk+rad.y*.6f,0}},[=](float t,float th){float q=.16f*(1.2f-.7f*t)*(rad.y/2.4f);return vec2(q*std::cos(th),q*std::sin(th));},12,12);return S.object({Scene::G(m,w.mTreeLeaf),Scene::G(t,w.mBark)});};
  int nL=gDetail<.8f?5000:14000;int T[3]={tree(3,{2.0f,2.2f,2.0f},1.8f,nL),tree(8,{1.5f,2.9f,1.5f},1.1f,nL),tree(5,{2.5f,1.9f,2.5f},2.2f,nL)};Rng r(12);
  for(int i=0;i<34;i++){float x=r.f(-24,24),z=r.f(-34,-15);if(std::fabs(x)<1.6f)x+=x<0?-2.5f:2.5f;S.inst(T[r.i(3)],xfT({x,-.1f,z})*xfR({0,1,0},r.f(0,6.28f))*xfS(r.f(.9f,1.6f)),vec4(0,r.f(),0,0));}
  for(int i=0;i<26;i++){int sg=i&1?1:-1;float x=sg*r.f(7.f,15),z=r.f(-14,8);S.inst(T[r.i(3)],xfT({x,-.1f,z})*xfR({0,1,0},r.f(0,6.28f))*xfS(r.f(.8f,1.3f)),vec4(0,r.f(),0,0));}
  int B=tree(77,{.55f,.5f,.55f},-.1f,nL/2);for(int i=0;i<9;i++)for(int sg=-1;sg<=1;sg+=2)S.inst(B,xfT({sg*(1.9f+.05f*i),-.1f,-10.6f-1.15f*i})*xfR({0,1,0},r.f(0,6.28f)),vec4(0,r.f(),0,0));
}
