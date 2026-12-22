// workshop.cpp — room shell, windows, shelves, brick glass furnace with volumetric flames, stool
#include "world.h"
static vec4 rid(Rng&r){return {r.f(),r.f(),r.f(),r.f()};}
static Rng gR(2024);
// a timber member: grain runs along local x
static void plank(World&w,const Xf&x,vec3 half,float bevel,int mat){int o=w.s.object({Scene::G(boxMesh({0,0,0},half,bevel),mat)});w.s.inst(o,x,rid(gR));}
static void beamAB(World&w,vec3 a,vec3 b,float hy,float hz,int mat,float bevel=.006f,vec3 up=vec3(0,1,0)){vec3 d=normalize(b-a);if(std::fabs(dot(d,up))>.95f)up=vec3(0,0,1);vec3 z=normalize(cross(d,up)),y=cross(z,d);plank(w,xfBasis(d,y,z,(a+b)*.5f),{length(b-a)*.5f,hy,hz},bevel,mat);}
static float archSD(float u,float v,float hw,float y0,float ys){ // 2D arch opening: half width hw, sill y0, springing line ys (semicircle above)
  float q=v>ys?length(vec2(u,v-ys))-hw:std::max(std::fabs(u)-hw,y0-v);return q;}
struct Win{vec3 c;/*centre on the inner wall face, floor level*/ vec3 u;/*along the wall*/ vec3 n;/*into the room*/ float hw,y0,ys;};
static const Win WA{{ROOM_L,0,-.10f},{0,0,1},{1,0,0},.85f,.80f,2.45f}, WB{{-1.02f,0,ROOM_ZB},{1,0,0},{0,0,1},.84f,.90f,1.98f};
static void walls(World&w){Scene&S=w.s;
  auto wall=[&](const char*key,vec3 o,vec3 u,vec3 n,float len,const Win*W){ // slab with rough trowelled face, reveal opening, soft arrises; thickness .42 m outward
    Mesh m=cached(key,[&]{return meshSDF([&](vec3 p){float a=p.x,y=p.y,t=p.z;float d=std::max(std::max(std::fabs(a)-len,std::fabs(y-1.72f)-1.80f),std::max(t,-t-.42f));if(W){float c=dot(W->c-o,u);float s=archSD(a-c,y,W->hw+.06f*sat(t*2.4f+1.f)*.9f,W->y0,W->ys);d=smax(d,-s,.045f);}return d+.012f*fbm(vec3(a*1.9f,y*1.9f,t*2)+o,3)+.004f*fbm(vec3(a*8,y*8,t*8)+o,2);},vec3(-len-.05f,-.12f,-.47f),vec3(len+.05f,3.56f,.05f),.022f,2.f);});
    Mesh q;q.append(m,xfBasis(u,{0,1,0},n,o));S.add(q,w.mPlaster);};
  float zc=.5f*(ROOM_ZB+ROOM_ZF),zl=.5f*(ROOM_ZF-ROOM_ZB),xc=.5f*(ROOM_L+ROOM_R),xl=.5f*(ROOM_R-ROOM_L);
  wall("wallL3",{ROOM_L,0,zc},{0,0,-1},{1,0,0},zl,&WA);wall("wallB",{xc,0,ROOM_ZB},{1,0,0},{0,0,1},xl,&WB);wall("wallR",{ROOM_R,0,zc},{0,0,1},{-1,0,0},zl,nullptr);wall("wallF",{xc,0,ROOM_ZF},{-1,0,0},{0,0,-1},xl,nullptr);
  // ceiling: boards on heavy beams
  for(int i=0;i<30;i++){float x=ROOM_L+.11f+i*.226f;if(x>ROOM_R)break;beamAB(w,{x,ROOM_H+.02f+.003f*gR.f(),ROOM_ZB},{x,ROOM_H+.02f,ROOM_ZF},.016f,.110f,w.mBeam,.005f);}
  for(float z:{-2.45f,-1.15f,.15f,1.45f,2.9f,4.4f})beamAB(w,{ROOM_L,ROOM_H-.10f,z},{ROOM_R,ROOM_H-.10f,z},.105f,.085f,w.mBeam,.012f);
  // oak posts in the four corners
  for(float x:{ROOM_L+.05f,ROOM_R-.05f})for(float z:{ROOM_ZB+.05f,ROOM_ZF-.05f})beamAB(w,{x,0,z},{x,ROOM_H,z},.085f,.085f,w.mBeam,.012f,{0,0,1});
  // skirting stones
  for(float x=ROOM_L+.2f;x<ROOM_R;x+=.47f)plank(w,xfT({x,.085f,ROOM_ZB+.045f}),{.225f,.085f,.050f},.012f,w.mStone);for(float z=ROOM_ZB+.3f;z<ROOM_ZF;z+=.47f)plank(w,xfT({ROOM_L+.045f,.085f,z})*xfR({0,1,0},PI/2),{.225f,.085f,.050f},.012f,w.mStone);}
static void windowFrame(World&w,const Win&W,int cols,std::vector<float> rows,float depth){ // oak frame + muntins, set back in the reveal
  vec3 o=W.c-W.n*depth;auto P=[&](float a,float y){return o+W.u*a+vec3(0,y,0);};float hw=W.hw+.01f;auto bar=[&](vec3 a,vec3 b,float r,float d){beamAB(w,a,b,d,r,w.mWoodDark,.004f,W.n);};
  bar(P(-hw,W.y0),P(-hw,W.ys),.034f,.038f);bar(P(hw,W.y0),P(hw,W.ys),.034f,.038f);bar(P(-hw,W.y0+.03f),P(hw,W.y0+.03f),.034f,.045f);bar(P(-hw,W.ys),P(hw,W.ys),.024f,.034f);
  std::vector<vec3> ar;for(int i=0;i<=40;i++){float a=PI*i/40;ar.push_back(P(hw*std::cos(a),W.ys+hw*std::sin(a)));}w.s.add(sweep(ar,[&](float,float t){float c=std::cos(t),s=std::sin(t);auto q=[](float v){return std::copysign(std::pow(std::fabs(v),.35f),v);};return vec2(.036f*q(c),.036f*q(s));},120,24,false,W.n),w.mWoodDark);
  for(int i=1;i<cols;i++){float a=-hw+2*hw*i/cols;bar(P(a,W.y0),P(a,W.ys),.0125f,.020f);}
  for(float y:rows)bar(P(-hw,y),P(hw,y),.0115f,.018f);
  for(int i=1;i<5;i++){float a=PI*i/5;bar(P(.30f*hw*std::cos(a),W.ys+.30f*hw*std::sin(a)),P(hw*std::cos(a),W.ys+hw*std::sin(a)),.0115f,.018f);}
  std::vector<vec3> in;for(int i=0;i<=24;i++){float a=PI*i/24;in.push_back(P(.30f*hw*std::cos(a),W.ys+.30f*hw*std::sin(a)));}w.s.add(sweep(in,[&](float,float t){return vec2(.013f*std::cos(t),.013f*std::sin(t));},60,12,false,W.n),w.mWoodDark);
  // stone sill
  vec3 sc=W.c+vec3(0,W.y0-.03f,0)-W.n*(.17f-.03f);vec3 x=W.u,z=W.n;plank(w,xfBasis(x,{0,1,0},cross(x,vec3(0,1,0)),sc),{W.hw+.10f,.034f,.235f},.010f,w.mStone);(void)z;}
// ---- furnace -----------------------------------------------------------------------------------------------------
const vec3 FC(1.92f,0,-1.72f); const vec3 FF=normalize(vec3(-.46f,0,.89f)); const vec3 FS=normalize(cross(vec3(0,1,0),FF)); // centre, facing, side
static float furnaceR(float y){static const std::vector<vec2> k={{0,.92f},{.12f,.90f},{1.05f,.86f},{1.32f,.82f},{1.55f,.72f},{1.75f,.56f},{1.90f,.38f},{2.02f,.29f},{2.3f,.265f},{3.4f,.25f}};for(size_t i=0;i+1<k.size();i++)if(y<=k[i+1].x){float t=(y-k[i].x)/(k[i+1].x-k[i].x);return mix(k[i].y,k[i+1].y,t);}return k.back().y;}
struct Mouth{float hw,y0,ys;};static const Mouth MU{.205f,.98f,1.16f}, FB{.235f,.20f,.40f}; // glory hole, fire box
static void furnace(World&w){Scene&S=w.s;
  auto L=[&](vec3 p){vec3 q=p-FC;return vec3(dot(q,FS),p.y,dot(q,FF));};
  Mesh core=cached("furnace",[&]{return meshSDF([&](vec3 q){float r=length(vec2(q.x,q.z));float d=(r-(furnaceR(q.y)-.052f))*.9f;float ch=sdEll(q,{0,1.12f,-.05f},{.50f,.44f,.50f});ch=std::max(ch,.86f-q.y);float t1=std::max(archSD(q.x,q.y,MU.hw,MU.y0,MU.ys),-q.z);float fb=sdEll(q,{0,.36f,.05f},{.46f,.34f,.52f});fb=std::max(fb,.14f-q.y);float t2=std::max(archSD(q.x,q.y,FB.hw,FB.y0,FB.ys),-q.z);d=smax(d,-std::min(std::min(ch,t1),std::min(fb,t2)),.02f);return d+.004f*fbm(q*9.f,3);},{-1.f,-.02f,-1.f},{1.f,3.40f,1.f},.017f,2.f);});
  Mesh wc;wc.append(core,xfBasis(FS,{0,1,0},FF,FC));
  Material m;m.name="furnaceCore";auto mor=S.mats[w.mClay].eval;auto cham=S.mats[w.mChamber].eval;m.eval=[=](const Hit&h,Surf&s){vec3 q=L(h.p);float r=length(vec2(q.x,q.z));float in=smooth(furnaceR(h.p.y)-.10f,furnaceR(h.p.y)-.34f,r);mor(h,s);if(in>0){Surf e=s;cham(h,e);s.emit=e.emit*(in*in*(h.p.y<.80f?.40f:1.f));s.nee=true;s.base=mix(s.base,e.base,in);}};S.add(wc,S.mat(m));
  // brick courses laid over the core; openings get radial voussoirs
  int oB=S.object({Scene::G(boxMesh({0,0,0},{.108f,.0325f,.052f},.0065f),w.mBrick)}),oF=S.object({Scene::G(boxMesh({0,0,0},{.052f,.0315f,.075f},.006f),w.mFireBrick)});Rng r(71);
  for(int j=0;j<40;j++){float y=.040f+j*.0765f;if(y>ROOM_H-.02f)break;float R=furnaceR(y)-.052f;int n=std::max(5,(int)std::round(2*PI*(R+.05f)/.228f));float dy=(furnaceR(y+.03f)-furnaceR(y-.03f))/.06f;for(int i=0;i<n;i++){float a=2*PI*(i+.5f*(j&1)+r.f(-.03f,.03f))/n;vec3 rd=FS*std::sin(a)+FF*std::cos(a);vec3 ta=cross(vec3(0,1,0),rd);vec3 up=normalize(vec3(0,1,0)+rd*dy);vec3 nn=cross(ta,up);vec3 p=FC+rd*(R+.006f)+vec3(0,y+r.f(-.003f,.003f),0);
      vec3 q=L(p);auto gap=[&](vec3 k){return std::min(archSD(k.x,k.y,MU.hw+.105f,MU.y0-.035f,MU.ys),archSD(k.x,k.y,FB.hw+.105f,FB.y0-.02f,FB.ys));};
      if(q.z>0&&gap(q)<.092f){ // the mason cuts bricks to meet the arch: thirds of a brick wherever they still fit
        float s3=std::min(1.f,2*PI*(R+.05f)/n/.232f);for(int e=-1;e<=1;e++){vec3 c=p+ta*(e*.0755f*s3);if(gap(L(c))<.020f)continue;S.inst(oB,xfBasis(ta*(s3*.315f),up,nn,c+nn*r.f(-.003f,.004f)),{r.f(),r.f(),smooth(.5f,2.4f,y)*.5f,0});}continue;}
      float sc=std::min(1.f,2*PI*(R+.05f)/n/.232f);Xf x=xfBasis(ta*sc,up,nn,p+nn*r.f(-.004f,.006f));S.inst(oB,x*xfR({r.n(),r.n(),r.n()},.012f),{r.f(),r.f(),smooth(.5f,2.4f,y)*.5f,0});}}
  for(auto&M:{MU,FB}){auto put=[&](float x,float y,float ang){vec3 q0=FS*x+vec3(0,y,0);float R=furnaceR(y);float z=std::sqrt(std::max(0.f,R*R-x*x));vec3 X=FS*std::cos(ang)+vec3(0,1,0)*std::sin(ang);vec3 Z=normalize(FF+FS*(x/R*.5f));vec3 Y=normalize(cross(Z,X));X=cross(Y,Z);S.inst(oF,xfBasis(X,Y,Z,FC+q0+FF*(z-.030f+r.f(-.004f,.005f))),{r.f(),r.f(),-.1f,0});};
      for(float y=M.y0+.03f;y<M.ys-.02f;y+=.0665f)for(float s:{-1.f,1.f})put(s*(M.hw+.055f),y,0);int n=(int)std::round(PI*(M.hw+.055f)/.0745f);for(int i=0;i<=n;i++){float a=PI*i/n;put((M.hw+.055f)*std::cos(a),M.ys+(M.hw+.055f)*std::sin(a),a);}}
  // iron: sill plate, door rail, bands, damper
  auto LW=[&](float x,float y,float z){return FC+FS*x+vec3(0,y,0)+FF*z;};auto ibox=[&](vec3 a,vec3 b,float hy,float hz,int mt){beamAB(w,a,b,hy,hz,mt,.003f);};
  ibox(LW(-.33f,MU.y0-.022f,.90f),LW(.33f,MU.y0-.022f,.90f),.014f,.115f,w.mIron);ibox(LW(-.36f,FB.y0-.022f,.94f),LW(.36f,FB.y0-.022f,.94f),.014f,.10f,w.mIron);
  for(float y:{.72f,1.62f}){std::vector<vec3> c;for(int i=0;i<64;i++){float a=2*PI*i/64;float R=furnaceR(y)+.014f;c.push_back(FC+(FS*std::sin(a)+FF*std::cos(a))*R+vec3(0,y,0));}S.add(sweep(c,[](float,float t){auto q=[](float v){return std::copysign(std::pow(std::fabs(v),.3f),v);};return vec2(.006f*q(std::cos(t)),.026f*q(std::sin(t)));},160,20,true),w.mIron);}
  // embers and logs in the fire box
  int oC=S.object({Scene::G(meshSDF([](vec3 p){return sdBox(p,{.034f,.026f,.030f},.012f)+.006f*noise(p*40.f);},vec3(-.05f),vec3(.05f),.004f),w.mCoal)});for(int i=0;i<150;i++){float x=r.f(-.30f,.30f),z=r.f(.05f,.86f);float hgt=.16f+.06f*(1-sqr(x/.32f))*r.f();if(z>.62f&&std::fabs(x)>.20f)continue;S.inst(oC,xfT(LW(x,hgt+.03f,z))*xfR({r.n(),r.n(),r.n()},r.f(0,3))*xfS(r.f(.6f,1.25f)),{r.f(),r.f(),0,0});}
  for(int i=0;i<4;i++){vec3 a=LW(-.17f+.08f*i,.27f+.03f*(i&1),.84f-.05f*i),b=LW(.12f-.07f*i,.30f+.05f*(i>1),.35f);std::vector<vec3> pt;for(int k=0;k<6;k++)pt.push_back(mix(a,b,k/5.f)+vec3(r.n(),r.n(),r.n())*.006f);S.add(sweep(pt,[=](float t,float th){float R=.030f*(1+.10f*noise({th*2,t*9,(float)i}));return vec2(R*std::cos(th),R*std::sin(th));},50,20,false),w.mCoal);}
  // ---- flames: emissive volumes of thin, rising, twisting sheets ----
  auto flame=[=](vec3 p,vec3 base,float wd,float dp,float hg,float seed,float lean){vec3 d=p-base;vec3 q(dot(d,FS),d.y,dot(d,FF));float v=q.y/hg;if(v<0||v>1)return vec3(0);
      q.z-=lean*v*v;float tw=.24f*v+.03f;q.x+=tw*wd*1.6f*noise({q.x*5+seed,q.y*3.2f,q.z*5});q.z+=tw*dp*1.4f*noise({q.x*5,q.y*3.4f+seed,q.z*5+7});
      float ton=.60f+.75f*noise({q.x*8.f/std::max(.6f,wd*4)+seed*3,0,q.z*5});float top=clampf(.45f+.9f*ton,.25f,1.f);float vv=v/top;if(vv>1)return vec3(0);
      float rr=length(vec2(q.x/wd,q.z/dp));float env=smooth(1.f,.45f,rr/(std::pow(1-vv,.55f)+.02f))*smooth(1.f,.72f,vv)*smooth(0,.05f,v);if(env<=0)return vec3(0);
      float n=noise({q.x*15+seed,q.y*5.2f,q.z*15}),n2=noise({q.x*31,q.y*10.f+seed,q.z*31});float sheet=std::exp(-std::fabs(n+.35f*n2)*9.f);float body=.10f*smooth(.7f,.0f,vv);float dn=env*(sheet+body);
      float heat=sat(1.15f-.95f*vv+.25f*n);return lightcol(mix(.175f,.125f,heat),mix(38.f,72.f,heat),1.f)*(dn*mix(16.f,95.f,heat*heat));};
  {Flame f;f.lo=FC+vec3(-1.15f,.15f,-1.15f);f.hi=FC+vec3(1.15f,.80f,1.15f);vec3 b0=LW(0,.20f,.60f);f.lo=vmin(LW(-.30f,.18f,.25f),LW(.30f,.18f,.98f));f.hi=vmax(LW(-.30f,.80f,.25f),LW(.30f,.80f,.98f));f.lo.x-=.12f;f.hi.x+=.12f;f.lo.z-=.12f;f.hi.z+=.12f;f.step=.012f;f.e=[=](vec3 p){return flame(p,b0,.25f,.24f,.42f,1.7f,.10f)+flame(p,b0+FS*.07f+FF*.10f,.13f,.12f,.30f,5.1f,.05f);};S.flames.push_back(f);}
  {Flame f;vec3 b1=LW(0,.90f,.40f);f.lo=vmin(LW(-.34f,.88f,.0f),LW(.34f,.88f,1.12f));f.hi=vmax(LW(-.34f,1.62f,.0f),LW(.34f,1.62f,1.12f));f.lo.x-=.12f;f.hi.x+=.12f;f.step=.014f;f.e=[=](vec3 p){return flame(p,b1,.30f,.34f,.50f,3.3f,.34f)*.8f+flame(p,b1+FF*.36f-FS*.05f,.12f,.12f,.46f,8.1f,.16f)*.7f;};S.flames.push_back(f);}
}
// ---- display shelves across window B ------------------------------------------------------------------------------
std::vector<vec4> gShelf; // x0,x1,y,z of shoe shelves
static void shelves(World&w){float x0=WB.c.x-WB.hw-.02f,x1=WB.c.x+WB.hw+.02f,z=ROOM_ZB+.02f;
  for(float y:{1.30f,1.70f,2.10f}){beamAB(w,{x0-.10f,y,z+.02f},{x1+.10f,y,z+.02f},.0125f,.115f,w.mWood,.004f);gShelf.push_back({x0+.10f,x1-.10f,y+.0125f,z+.02f});for(float x:{x0-.05f,x1+.05f}){std::vector<vec3> b={{x,y-.012f,z+.10f},{x,y-.055f,z+.075f},{x,y-.11f,z+.02f},{x,y-.13f,z-.02f}};w.s.add(sweep(b,[](float,float t){return vec2(.008f*std::cos(t),.012f*std::sin(t));},20,12,false),w.mIron);}}
  gShelf.push_back({x0+.10f,x1-.10f,WB.y0+.004f,ROOM_ZB-.05f});
  // second shelf unit on plain wall, between window and furnace
  for(float y:{1.18f,1.58f,1.98f}){beamAB(w,{.10f,y,ROOM_ZB+.12f},{.98f,y,ROOM_ZB+.12f},.0135f,.12f,w.mWood,.004f);gShelf.push_back({.18f,.90f,y+.0135f,ROOM_ZB+.12f});}
  for(float x:{.10f,.98f})beamAB(w,{x,1.02f,ROOM_ZB+.12f},{x,2.14f,ROOM_ZB+.12f},.016f,.115f,w.mWood,.004f,{1,0,0});}
static void plinth(World&w){std::vector<vec2> pr={{0,PLH}};auto arc=[&](float cx,float cy,float r,float a0,float a1){for(int i=0;i<=14;i++){float a=mix(a0,a1,i/14.f);pr.push_back({cx+r*std::cos(a),cy+r*std::sin(a)});}};pr.push_back({PLR*.6f,PLH});arc(PLR-.009f,PLH-.009f,.009f,PI/2,0);/* guard rows: keep the wall's normals level, or the light edge steps */pr.push_back({PLR,PLH-.0094f});pr.push_back({PLR,PLH-.0216f});pr.push_back({PLR,PLH-.022f});arc(PLR+.002f,PLH-.030f,.008f,PI/2,-PI/2);pr.push_back({PLR-.004f,PLH-.0384f});pr.push_back({PLR-.004f,PLH-.0416f});pr.push_back({PLR-.004f,PLH-.042f});arc(PLR+.010f,.010f,.010f,PI/2,-PI/2);pr.push_back({0,0});Mesh m=lathe(pr,900);Mesh q;q.append(m,xfT({PLX,.0005f,PLZ}));w.s.add(q,w.mPlinth);}
static void stool(World&w){Scene&S=w.s;const vec3 c(.02f,0,-.06f);
  Mesh m=cached("tuffet",[&]{return meshSDF([&](vec3 p){float r=length(vec2(p.x,p.z)),a=std::atan2(p.z,p.x);vec3 q(r,p.y-.295f,0);float d=length(vec2(std::max(r-.185f,0.f),std::max(std::fabs(p.y-.295f)-.022f,0.f)))-.066f;float t=std::fabs(std::sin(a*9))*.010f*smooth(.10f,.24f,r);d+=.010f*std::exp(-sqr((p.y-.268f)/.012f))*smooth(.2f,.25f,r)-.0f+t*.5f;float b=1e9f;for(int k=0;k<9;k++){float an=2*PI*k/9;b=std::min(b,length(p-vec3(.13f*std::cos(an),.38f,.13f*std::sin(an))));}b=std::min(b,length(p-vec3(0,.385f,0)));d+=.018f*std::exp(-sqr(b/.022f));return d;},{-.27f,.19f,-.27f},{.27f,.40f,.27f},.0045f,1.6f);});Mesh q;q.append(m,xfT(c));S.add(q,w.mVelvet);
  Mesh leg=lathe({{0,0},{.012f,0},{.016f,.010f},{.016f,.022f},{.010f,.034f},{.013f,.060f},{.021f,.110f},{.024f,.150f},{.016f,.172f},{.022f,.180f},{.022f,.215f},{0,.215f}},32);int o=S.object({Scene::G(leg,w.mWoodDark)});for(int k=0;k<4;k++){float a=PI/4+k*PI/2+.3f;S.inst(o,xfT(c+vec3(.165f*std::cos(a),0,.165f*std::sin(a)))*xfR({std::sin(a),0,-std::cos(a)},-.10f),rid(gR));}
  std::vector<vec3> co;for(int i=0;i<60;i++){float a=2*PI*i/60;co.push_back(c+vec3(.252f*std::cos(a),.262f,.252f*std::sin(a)));}S.add(sweep(co,[](float u,float t){float r=.0055f*(1+.22f*std::sin(t*3+u*900));return vec2(r*std::cos(t),r*std::sin(t));},900,14,true),w.mCord);}
void buildWorkshop(World&w){
  w.s.add(cached("floorN",[]{return gridMesh(gDetail<.8f?700:1400,gDetail<.8f?640:1280,[](float u,float v){float x=mix(-2.1f,2.1f,u),z=mix(3.4f,-.44f,v);return vec3(x,floorHeight(x,z),z);});}),w.mFloor);
  auto patch=[&](const char*k,float x0,float x1,float z0,float z1){w.s.add(cached(k,[=]{int nx=(x1-x0)/.009f,nz=(z1-z0)/.009f;return gridMesh(nx,nz,[=](float u,float v){float x=mix(x0,x1,u),z=mix(z1,z0,v);return vec3(x,floorHeight(x,z),z);});}),w.mFloor);};
  patch("floorB",ROOM_L,ROOM_R,ROOM_ZB-.4f,-.44f);patch("floorL",ROOM_L,-2.1f,-.44f,3.4f);patch("floorR",2.1f,ROOM_R,-.44f,3.4f);patch("floorF",ROOM_L,ROOM_R,3.4f,ROOM_ZF);
  walls(w);windowFrame(w,WA,3,{1.42f,1.92f},.20f);windowFrame(w,WB,4,{},.30f);furnace(w);shelves(w);stool(w);plinth(w);}
