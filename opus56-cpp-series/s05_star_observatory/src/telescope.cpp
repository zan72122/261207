// telescope.cpp — brass refractor on a German equatorial mount: lathe-turned tube, rack focuser, finder, setting circles, worm gear, iron pier
#include "parts.h"
extern const vec3 SCOPE_C(1.42f,1.98f,-.95f);            // where the declination axis meets the tube
extern const vec3 SCOPE_A=normalize(vec3(.60f,.62f,-.62f)); // direction the telescope looks (through the slit)
static std::vector<vec2> knurl(float r,float y0,float y1){return {{r*.8f,y0},{r,y0},{r,y1},{r*.8f,y1}};}
static Mesh knurled(float r,float y0,float y1,int teeth,float dep){int N=teeth*4;Mesh m;const float ys[6]={y0,y0+.0015f,y0+.003f,y1-.003f,y1-.0015f,y1},rs[6]={-.0035f,-.0008f,0,0,-.0008f,-.0035f};for(int i=0;i<6;i++)for(int j=0;j<N;j++){float a=2*PI*j/N;static const float pf[4]={0,1,1,0};float q=r+rs[i]-(i>=2&&i<=3?dep*(1-pf[j%4]):dep*.5f);m.P.push_back({q*std::cos(a),ys[i],-q*std::sin(a)});m.UV.push_back({j/float(N),i/5.f});}for(int i=0;i<5;i++)for(int j=0;j<N;j++){int k=(j+1)%N;m.quad(i*N+j,i*N+k,(i+1)*N+k,(i+1)*N+j);}for(int e=0;e<2;e++){uint32_t c=m.P.size();m.P.push_back({0,e?y1:y0,0});m.UV.push_back({});for(int j=0;j<N;j++){uint32_t a=(e?5*N:0)+j,b=(e?5*N:0)+(j+1)%N;if(e)m.F.push_back({c,a,b});else m.F.push_back({c,b,a});}}return flat(m);}
void buildTelescope(World&w){Scene&s=w.s;Mesh B,D,Sv,Ir,Wd;const float YC=1.42f; // tube station of the declination axis
  Xf T=xfAlign(SCOPE_C-SCOPE_A*YC,SCOPE_A,1,0);
  vec3 dw=normalize(cross(SCOPE_A,vec3(0,1,0)));                     // declination axis, points towards the room
  vec3 dl=normalize(xfInv(T).vec(dw));                                // the same in tube space
  vec3 sl=normalize(cross(vec3(0,1,0),dl));                           // third axis in tube space (up side)
  if(T.vec(sl).y<0)sl=-sl;
  const int SG=std::max(48,int(144*std::min(1.f,gDetail)));
  auto L=[&](Mesh&d,std::vector<vec2> p,float bev=.0012f){Mesh r;r.append(lathe(sharp(p,bev),SG),T);d.append(r);};
  auto ring=[&](float r,float y0,float y1){return std::vector<vec2>{{r-.02f,y0},{r,y0},{r,y1},{r-.02f,y1}};};
  // ocular, draw tubes, knurled collars
  L(D,{{.0095f,.012f},{.0100f,.004f},{.0150f,.000f},{.0215f,.002f},{.0235f,.010f},{.0215f,.020f},{.0170f,.027f},{.0165f,.050f}});
  L(B,{{.0165f,.046f},{.0215f,.046f},{.0215f,.052f},{.0195f,.055f},{.0195f,.110f},{.0225f,.112f},{.0225f,.120f},{.018f,.120f}});
  B.append([&]{Mesh r;r.append(knurled(.0255f,.120f,.140f,60,.0011f),T);return r;}());
  L(Sv,{{.0205f,.138f},{.0205f,.300f}});
  L(B,{{.020f,.292f},{.0290f,.292f},{.0310f,.297f},{.0310f,.306f},{.0290f,.311f},{.0290f,.318f}});B.append([&]{Mesh r;r.append(knurled(.0350f,.318f,.338f,84,.0011f),T);return r;}());
  L(B,{{.0290f,.336f},{.0320f,.338f},{.0320f,.560f}});
  L(B,{{.031f,.548f},{.0445f,.548f},{.0470f,.553f},{.0470f,.566f},{.0445f,.571f},{.0445f,.578f},{.0520f,.584f},{.0520f,.594f},{.0480f,.600f}});
  L(B,{{.0480f,.598f},{.0480f,.800f}});                                // focuser body
  L(B,{{.0480f,.792f},{.0580f,.792f},{.0605f,.797f},{.0605f,.808f},{.0580f,.813f},{.0580f,.822f},{.064f,.832f},{.078f,.850f},{.091f,.880f},{.0975f,.915f},{.0985f,.930f}});
  L(B,{{.0960f,.928f},{.1080f,.928f},{.1115f,.934f},{.1115f,.944f},{.1090f,.950f},{.1090f,.956f},{.1040f,.960f},{.1020f,.962f}});
  L(B,{{.1005f,.955f},{.1035f,2.345f}},.0f);                           // main tube
  for(float y:{1.105f,1.735f,1.990f,2.180f}){L(B,{{.0990f,y-.016f},{.1085f,y-.016f},{.1085f,y-.010f},{.1110f,y-.007f},{.1125f,y},{.1110f,y+.007f},{.1085f,y+.010f},{.1085f,y+.016f},{.0990f,y+.016f}},.0008f);}
  // objective cell and dew cap with a rolled lip
  L(B,{{.1020f,2.330f},{.1150f,2.330f},{.1185f,2.336f},{.1185f,2.350f},{.1150f,2.356f},{.1230f,2.368f},{.1300f,2.384f},{.1300f,2.430f}});B.append([&]{Mesh r;r.append(knurled(.1340f,2.392f,2.420f,150,.0016f),T);return r;}());
  L(B,{{.1300f,2.425f},{.1285f,2.436f},{.1285f,2.690f},{.1350f,2.694f},{.1385f,2.703f},{.1375f,2.713f},{.1325f,2.718f},{.1265f,2.713f},{.1245f,2.700f},{.1240f,2.470f}});
  {Mesh r;r.append(lathe({{.1235f,2.46f},{.1100f,2.458f},{.0980f,2.456f},{.0975f,2.30f}},SG),T);D.append(r);}
  {std::vector<vec2> p;for(int i=0;i<=12;i++){float t=i/12.f;p.push_back({std::max(1e-5f,.1f*t),2.452f+.010f*(1-t*t)});}for(int i=12;i>=0;i--){float t=i/12.f;p.push_back({std::max(1e-5f,.1f*t),2.432f-.006f*(1-t*t)});}Mesh r;r.append(lathe(p,SG),T);s.add(r,w.mCrystal);}
  // relief band with stars and two beaded borders
  {int so=s.object({Scene::G(reliefStar(1,.30f),w.mGold)});for(int i=0;i<16;i++){float a=2*PI*i/16;vec3 n(std::cos(a),0,-std::sin(a));vec3 p=n*.1030f+vec3(0,2.085f+(i&1?.022f:-.022f),0);vec3 X=normalize(cross(vec3(0,1,0),n));s.inst(so,T*xfBasis(X*(i&1?.013f:.019f),vec3(0,1,0)*(i&1?.013f:.019f),n*.019f,p),vec4(.2f,0,0,0));}
   Spheres bd;for(float y:{2.018f,2.152f})for(int i=0;i<110;i++){float a=2*PI*i/110;vec3 p=T.pt({.1036f*std::cos(a),y,-.1036f*std::sin(a)});bd.P.push_back(vec4(p,.0027f));}s.add(bd,w.mBrass);}
  // screws around the collars
  {int o=s.object({Scene::G([]{Mesh m=lathe(sharp({{.0001f,.0026f},{.0032f,.0026f},{.0040f,.0014f},{.0040f,-.001f}},.0004f),20);Mesh sl=boxMesh({0,.0026f,0},{.0034f,.00035f,.0005f},.0001f);(void)sl;return m;}(),w.mBrassDark)});auto scr=[&](float r,float y,int n){for(int i=0;i<n;i++){float a=2*PI*(i+.5f)/n;vec3 nn(std::cos(a),0,-std::sin(a));s.inst(o,T*xfAlign(nn*r+vec3(0,y,0),nn,1,i*1.7f));}};scr(.1085f,.944f-.0f,12);scr(.1150f,2.343f,12);scr(.0470f,.5595f,8);}
  auto Pt=[&](vec3 p){return T.pt(p);};auto Vc=[&](vec3 v){return normalize(T.vec(v));};
  // rack and pinion: toothed bar along the draw tube, axle with two milled heads
  {vec3 r=sl*-1.f;for(int i=0;i<44;i++){vec3 c=vec3(0,.345f+i*.0045f,0)+r*.0335f;Mesh m;m.append(boxMesh({0,0,0},{.0045f,.0012f,.0030f},.0003f),T*xfBasis(normalize(cross(vec3(0,1,0),r)),vec3(0,1,0),r,c));D.append(m);}
   vec3 c=vec3(0,.640f,0)+r*.055f;vec3 ax=dl;B.append([&]{Mesh q;q.append(boxMesh({0,0,0},{.020f,.026f,.012f},.003f),T*xfBasis(ax,vec3(0,1,0),r,c));return q;}());
   for(int e=-1;e<=1;e+=2){B.append(latheOn(sharp({{.0045f,-.02f},{.0045f,.050f}},0),20,Pt(c),Vc(ax*(float)e)));Mesh k=knurled(.0265f,.050f,.064f,54,.0014f),q;q.append(k,xfAlign(Pt(c),Vc(ax*(float)e),1,0));B.append(q);B.append(latheOn(sharp({{.0001f,.0725f},{.006f,.072f},{.010f,.069f},{.013f,.064f},{.013f,.060f}},.0006f),36,Pt(c),Vc(ax*(float)e)));}}
  // finder: slim telescope carried in two rings on the upper side
  {vec3 o=normalize(sl*.80f+dl*.60f);vec3 c=o*.172f;Xf F=T*xfT(c+vec3(0,.70f,0));auto L2=[&](Mesh&d,std::vector<vec2> p){Mesh r;r.append(lathe(sharp(p,.0006f),56),F);d.append(r);};
   L2(D,{{.007f,-.055f},{.012f,-.058f},{.0145f,-.052f},{.012f,-.040f},{.0095f,-.036f},{.0095f,-.02f}});L2(B,{{.0095f,-.028f},{.0125f,-.028f},{.0125f,.060f},{.0170f,.062f},{.0170f,.074f},{.0145f,.078f},{.0145f,.10f},{.021f,.125f},{.0215f,.62f},{.0255f,.624f},{.0255f,.640f},{.0245f,.644f},{.0245f,.735f},{.0275f,.738f},{.0275f,.746f},{.0235f,.746f},{.0230f,.66f}});
   {std::vector<vec2> p;for(int i=0;i<=8;i++){float t=i/8.f;p.push_back({std::max(1e-5f,.0225f*t),.695f+.003f*(1-t*t)});}for(int i=8;i>=0;i--){float t=i/8.f;p.push_back({std::max(1e-5f,.0225f*t),.689f});}Mesh r;r.append(lathe(p,56),F);s.add(r,w.mCrystal);}
   for(float y:{.20f,.55f}){Mesh r;r.append(lathe(sharp({{.0222f,y-.012f},{.0310f,y-.012f},{.0310f,y+.012f},{.0222f,y+.012f},{.0222f,y-.012f}},.001f),56),F);B.append(r);vec3 yc=vec3(0,.70f+y,0);B.append(tube({Pt(yc+o*.098f),Pt(yc+o*.115f),Pt(yc+o*.142f)},.0075f,8,20));Mesh ba;ba.append(boxMesh({0,0,0},{.020f,.016f,.005f},.002f),T*xfBasis(normalize(cross(vec3(0,1,0),o)),vec3(0,1,0),o,yc+o*.107f));B.append(ba);}}
  // two steering rods along the tube with wooden grips and ball ends
  for(int e=-1;e<=1;e+=2){vec3 o=normalize(dl*(.42f)*(float)e-sl*.9f);vec3 c=o*.135f;std::vector<vec3> p={Pt(c+vec3(0,.70f,0)),Pt(c+vec3(0,1.0f,0)),Pt(c+vec3(0,1.40f,0))};B.append(tube(p,.0055f,12,20));Wd.append(latheOn({{.0001f,-.012f},{.010f,-.008f},{.0135f,.012f},{.0105f,.045f},{.0125f,.075f},{.0135f,.100f},{.0085f,.112f},{.0060f,.114f}},36,Pt(c+vec3(0,.60f,0)),Vc({0,1,0})));for(float y:{.98f,1.30f}){B.append(tube({Pt(c+vec3(0,y,0)),Pt(o*.120f+vec3(0,y,0)),Pt(o*.100f+vec3(0,y,0))},.005f,6,14));B.append(latheOn({{.0001f,.011f},{.006f,.0095f},{.0095f,.005f},{.0105f,0},{.0095f,-.005f},{.006f,-.0095f},{.0001f,-.011f}},24,Pt(c+vec3(0,y,0)),Vc({0,1,0})));}}
  // ---- mount ----
  vec3 C=SCOPE_C;auto LD=[&](Mesh&d,std::vector<vec2> p,vec3 b,vec3 up,int n=96,float bev=.0015f){d.append(latheOn(sharp(p,bev),n,b,up));};
  for(float y:{-.115f,.115f}){LD(B,{{.1040f,y-.022f},{.1180f,y-.022f},{.1180f,y+.022f},{.1040f,y+.022f}},C,SCOPE_A,SG);vec3 c=C+SCOPE_A*y;Mesh lug=boxMesh({0,0,0},{.012f,.020f,.022f},.003f);for(int e=-1;e<=1;e+=2){vec3 u=T.vec(sl)*(float)e;Mesh q;q.append(lug,xfBasis(normalize(cross(SCOPE_A,u)),SCOPE_A,u,c+u*.128f));B.append(q);}}
  {Mesh q;q.append(boxMesh({0,0,0},{.055f,.155f,.016f},.005f),xfBasis(normalize(cross(SCOPE_A,dw)),SCOPE_A,dw,C+dw*.132f));D.append(q);} // cradle plate
  LD(B,{{.050f,.145f},{.062f,.145f},{.062f,.156f},{.050f,.162f},{.044f,.175f},{.040f,.20f}},C,dw);
  {Mesh m=lathe(sharp({{.030f,-.006f},{.150f,-.006f},{.152f,-.004f},{.152f,.004f},{.150f,.006f},{.030f,.006f}},.0006f),SG*2);int o=s.object({Scene::G(m,w.mScale)});s.inst(o,xfAlign(C+dw*.200f,dw,1,.3f),vec4(.150f,0,0,0)); // declination circle, graduated
   for(int i=0;i<6;i++){float a=2*PI*i/6;Frame f(dw);vec3 u=f.t*std::cos(a)+f.b*std::sin(a);(void)u;}
   Mesh g=gearWheel(.02f,.168f,.014f,140,.0075f),q;q.append(g,xfAlign(C+dw*.183f,dw,1,0));B.append(q);}
  LD(D,{{.062f,.206f},{.068f,.210f},{.068f,.222f},{.058f,.230f},{.050f,.246f},{.050f,.330f},{.060f,.345f},{.062f,.360f}},C,dw); // declination sleeve
  // vernier microscope arms
  for(int e=0;e<2;e++){Frame f(dw);float a=1.1f+e*PI;vec3 u=f.t*std::cos(a)+f.b*std::sin(a);B.append(tube({C+dw*.225f+u*.05f,C+dw*.232f+u*.10f,C+dw*.222f+u*.140f},.0048f,12,14));B.append(latheOn(sharp({{.0001f,.018f},{.006f,.018f},{.009f,.014f},{.009f,-.008f},{.0065f,-.012f},{.0001f,-.012f}},.0006f),28,C+dw*.220f+u*.140f,dw));}
  vec3 P0=C+dw*.40f;vec3 hz=normalize(cross(dw,vec3(0,1,0)));if(dot(hz,SCOPE_A)<0)hz=-hz;vec3 pol=normalize(vec3(0,1,0)*.80f+hz*.60f);
  LD(Ir,{{.060f,-.052f},{.078f,-.046f},{.086f,-.025f},{.088f,0},{.086f,.025f},{.078f,.046f},{.060f,.052f}},P0,dw);        // axis crossing housing
  LD(B,{{.0001f,.150f},{.018f,.148f},{.034f,.140f},{.046f,.126f},{.054f,.108f},{.062f,.100f},{.062f,.090f},{.052f,.084f}},P0,pol);
  LD(Ir,{{.050f,.086f},{.050f,-.060f},{.058f,-.075f},{.062f,-.300f},{.074f,-.318f},{.074f,-.360f},{.050f,-.372f}},P0,pol); // polar barrel
  {Mesh g=gearWheel(.03f,.178f,.020f,180,.0068f),q;q.append(g,xfAlign(P0-pol*.105f,pol,1,0));B.append(q);Mesh m=lathe(sharp({{.030f,-.005f},{.135f,-.005f},{.137f,-.003f},{.137f,.003f},{.135f,.005f},{.030f,.005f}},.0006f),SG*2);int o=s.object({Scene::G(m,w.mScale)});s.inst(o,xfAlign(P0-pol*.385f,pol,1,0),vec4(.135f,0,0,0));}
  // worm, its bearings and a spoked hand wheel
  {vec3 u=normalize(cross(pol,dw));vec3 wc=P0-pol*.105f+dw*.190f;std::vector<vec3> sp;int turns=16;for(int i=0;i<=turns*14;i++){float a=2*PI*i/14;float x=(i/float(turns*14)-.5f)*.085f;sp.push_back(wc+u*x+(dw*std::cos(a)+pol*std::sin(a))*.0095f);}B.append(tube(sp,.0017f,sp.size(),8));B.append(latheOn({{.0085f,-.050f},{.0085f,.050f}},28,wc,u));B.append(latheOn({{.0050f,-.085f},{.0050f,.240f}},20,wc,u));for(int e=-1;e<=1;e+=2)D.append([&]{Mesh q;q.append(boxMesh({0,0,0},{.007f,.018f,.030f},.003f),xfBasis(u,pol,dw,wc+u*(.058f*e)-dw*.010f));return q;}());
   vec3 h=wc+u*.235f;std::vector<vec3> rim;for(int i=0;i<40;i++){float a=2*PI*i/40;rim.push_back(h+(dw*std::cos(a)+pol*std::sin(a))*.062f);}B.append(tube(rim,.0062f,120,14,true));for(int i=0;i<6;i++){float a=2*PI*i/6;vec3 d=dw*std::cos(a)+pol*std::sin(a);B.append(tube({h+d*.008f,h+d*.035f,h+d*.062f},.0033f,8,10));}B.append(latheOn(sharp({{.0001f,.017f},{.009f,.015f},{.014f,.008f},{.014f,-.010f},{.008f,-.014f},{.005f,-.014f}},.001f),28,h,u));{float a=.6f;vec3 d=dw*std::cos(a)+pol*std::sin(a);Wd.append(latheOn({{.0040f,.0f},{.0060f,.004f},{.0095f,.020f},{.0085f,.036f},{.0050f,.043f},{.0001f,.044f}},24,h+d*.062f,u));}}
  // counterweight shaft: turned cast-iron weight between brass collars, ball finial
  LD(B,{{.0170f,.05f},{.0170f,.420f}},P0,dw,48,0);LD(Ir,{{.0170f,.215f},{.086f,.215f},{.098f,.222f},{.104f,.236f},{.104f,.290f},{.098f,.304f},{.086f,.311f},{.0170f,.311f}},P0,dw,120,.003f);
  LD(B,{{.0170f,.200f},{.030f,.200f},{.033f,.204f},{.033f,.214f},{.017f,.2145f}},P0,dw,60);LD(B,{{.0170f,.3115f},{.030f,.3115f},{.033f,.316f},{.033f,.326f},{.0170f,.330f}},P0,dw,60);LD(B,{{.050f,.3105f},{.078f,.3105f},{.080f,.3125f},{.078f,.3145f},{.050f,.3145f}},P0,dw,96,.0006f);
  {std::vector<vec2> p;for(int i=0;i<=16;i++){float a=PI*i/16;p.push_back({std::max(1e-5f,.030f*std::sin(a)),.440f-.030f*std::cos(a)});}B.append(latheOn(p,48,P0,dw));}
  // iron pier: fork under the polar barrel, fluted column, stepped octagonal base with claw feet
  vec3 pb=P0-pol*.22f;vec3 pc(pb.x,0,pb.z);float top=pb.y-.085f;
  {Mesh q;q.append(boxMesh({0,0,0},{.050f,.080f,.105f},.012f),xfBasis(normalize(cross(vec3(0,1,0),hz)),vec3(0,1,0),hz,{pc.x,top+.020f,pc.z}));Ir.append(q);}
  LD(B,{{.0700f,top-.075f},{.1060f,top-.075f},{.1120f,top-.066f},{.1120f,top-.050f},{.1060f,top-.042f},{.0980f,top-.040f},{.0980f,top-.030f},{.1180f,top-.018f},{.1220f,top-.010f},{.1220f,top+.000f},{.1150f,top+.006f},{.05f,top+.006f}},pc,{0,1,0},SG);
  {int nu=20*12,nv=70;float y0=.33f,y1=top-.070f;Mesh m=gridMesh(nu,nv,[&](float u,float v){float a=2*PI*u;float r=mix(.128f,.090f,v)*(1+.02f*std::sin(PI*v));float ed=smooth(0,.05f,v)*(1-smooth(.95f,1,v));float fl=std::pow(std::fabs(std::sin(a*10)),.75f);r-=.0095f*fl*std::sqrt(ed);return pc+vec3(r*std::cos(a),mix(y0,y1,v),-r*std::sin(a));},true);Ir.append(m);}
  LD(B,{{.10f,.300f},{.158f,.300f},{.166f,.308f},{.166f,.322f},{.158f,.330f},{.146f,.336f},{.140f,.346f},{.128f,.350f}},pc,{0,1,0},SG);
  LD(Ir,{{.146f,.300f},{.152f,.270f},{.176f,.220f},{.214f,.180f},{.236f,.165f},{.236f,.140f},{.262f,.140f},{.262f,.095f},{.285f,.090f},{.285f,.062f},{.0f+.05f,.062f}},pc,{0,1,0},SG,.004f);
  for(int i=0;i<4;i++){float a=PI/4+i*PI/2+.3f;vec3 d(std::cos(a),0,std::sin(a));Ir.append(sweep({pc+d*.20f+vec3(0,.085f,0),pc+d*.29f+vec3(0,.090f,0),pc+d*.345f+vec3(0,.060f,0),pc+d*.385f+vec3(0,.026f,0)},[](float t,float q){float r=mix(.040f,.026f,t);return vec2(r*std::cos(q),r*std::sin(q));},24,20));B.append(latheOn({{.0001f,.034f},{.012f,.0315f},{.024f,.022f},{.0285f,.008f},{.026f,0}},36,pc+d*.385f,{0,1,0}));}
  for(auto*m:{&B,&D,&Sv,&Ir})for(auto&n:m->N)n=normalize(n);setA(Wd,{0,1,0},.4f);
  s.add(B,w.mBrass);s.add(D,w.mBrassDark);s.add(Sv,w.mSilver);s.add(Ir,w.mIron);s.add(Wd,w.mWoodDark);}
