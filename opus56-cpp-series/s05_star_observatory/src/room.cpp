// room.cpp — round observatory: inlaid floor, panelled wall with curved shelves, midnight-blue ribbed dome with an open slit, night sky
#include "parts.h"
static const vec3 sA(std::sin(SLIT_AZ),0,-std::cos(SLIT_AZ)),sB(std::cos(SLIT_AZ),0,std::sin(SLIT_AZ)); // slit direction, slit normal
static bool inSlit(vec3 d,float hw){ // d: point on the dome relative to its centre
  return std::fabs(dot(d,sB))<hw&&dot(d,sA)>-.55f&&d.y>.16f;}
static vec3 dome(float az,float el,float r){return vec3(0,WALL_H,0)+vec3(std::sin(az)*std::cos(el),std::sin(el),-std::cos(az)*std::cos(el))*r;}
const int NBAY=8;static float bayPhi(int i){return (-72+18*i)*PI/180;}
void shelfLayout(std::vector<ShelfRow>&rows){static const float ys[4]={.945f,1.325f,1.685f,2.045f};for(int b=0;b<NBAY;b++)for(int k=0;k<4;k++){ShelfRow r;r.bay=b;r.lev=k;r.p0=bayPhi(b)+.030f;r.p1=bayPhi(b+1)-.030f;r.y=ys[k];r.r0=ROOM_R-(k?.30f:.42f);r.r1=ROOM_R-.03f;r.h=k<3?ys[k+1]-ys[k]-.035f:.34f;rows.push_back(r);}}
static void floorAndWalls(World&w){Scene&s=w.s;
  // floor: one slab, boards and brass inlay are laid out by the material (flush, with a real step in the bump)
  {Mesh m=gridMesh(96,24,[](float u,float v){float a=2*PI*u,r=5.4f*v+.0001f;return vec3(r*std::cos(a),0,r*std::sin(a));},true);for(auto&f:m.F)std::swap(f[1],f[2]);m.normals();if(m.N[200].y<0){for(auto&f:m.F)std::swap(f[1],f[2]);m.normals();}s.add(m,w.mFloor);}
  // structural wall behind everything (closes the room, also behind the camera)
  {Mesh m=gridMesh(180,4,[](float u,float v){return cyl(2*PI*u,ROOM_R,WALL_H*v);},true);for(auto&n:m.N)if(dot(n,vec3(m.P[0].x,0,m.P[0].z))>0){}s.add(m,w.mPlaster);}
  Mesh wood,dark,blue,brass;Rng r(11);float D=ROOM_R;
  auto rect=[](float r0,float r1,float y0,float y1){float b=.0025f;return std::vector<vec2>{{r0+b,y0},{r1-b,y0},{r1,y0+b},{r1,y1-b},{r1-b,y1},{r0+b,y1},{r0,y1-b},{r0,y0+b}};};
  auto rectR=[&](float r0,float r1,float y0,float y1){auto p=rect(r0,r1,y0,y1);std::reverse(p.begin(),p.end());return p;};(void)rectR;
  for(int b=0;b<NBAY;b++){float p0=bayPhi(b),p1=bayPhi(b+1),m0=p0+.026f,m1=p1-.026f;int n=14;
    // painted back boards
    for(int k=0;k<9;k++)put(blue,arcSweep(rect(D-.028f,D-.012f,.93f,2.44f),mix(m0,m1,k/9.f)+.0006f,mix(m0,m1,(k+1)/9.f)-.0006f,2,b*3.1f+k*1.7f));
    // shelves with a rounded nose
    static const float ys[3]={1.325f,1.685f,2.045f};for(int k=0;k<3;k++){float y=ys[k],t=.026f,R0=D-.30f;std::vector<vec2> pf={{D-.03f,y-t},{D-.03f,y},{R0+.010f,y}};for(int i=1;i<6;i++){float a=PI*i/6;pf.push_back({R0+.010f-.013f*std::sin(a),y-t/2+t/2*std::cos(a)});}pf.push_back({R0+.010f,y-t});put(wood,arcSweep(pf,m0,m1,n,r.f()));}
    // counter, base cabinet, plinth
    {float y=.945f,t=.045f,R0=D-.46f;std::vector<vec2> pf={{D-.02f,y-t},{D-.02f,y},{R0+.012f,y}};for(int i=1;i<7;i++){float a=PI*i/7;pf.push_back({R0+.012f-.020f*std::sin(a),y-t/2+t/2*std::cos(a)});}pf.push_back({R0+.012f,y-t});put(wood,arcSweep(pf,p0-.004f,p1+.004f,n,r.f()));}
    put(dark,arcSweep(rect(D-.40f,D-.02f,.0f,.10f),p0,p1,n,r.f()));put(wood,arcSweep(rect(D-.41f,D-.40f+.001f,.10f,.90f),m0,m1,n,r.f()));
    for(int k=0;k<2;k++){float q0=mix(m0,m1,k*.5f)+.004f,q1=mix(m0,m1,(k+1)*.5f)-.004f;float R1=D-.425f; // two doors per bay: frame + raised field
      put(wood,arcSweep(rect(R1,R1+.016f,.125f,.205f),q0,q1,8,r.f()));put(wood,arcSweep(rect(R1,R1+.016f,.80f,.88f),q0,q1,8,r.f()));
      for(int e=0;e<2;e++){float a=e?q1-.018f:q0;Mesh st=arcSweep(rect(R1,R1+.016f,.2055f,.7995f),a,a+.018f,2,0);setA(st,vec3(0,1,0),r.f());put(wood,st);}
      Mesh fld=arcSweep({{R1+.014f,.215f},{R1+.014f,.79f},{R1+.012f,.79f},{R1+.004f,.755f},{R1+.004f,.25f},{R1+.012f,.215f}},q0+.020f,q1-.020f,8,0);setA(fld,vec3(0,1,0),r.f());put(dark,fld);
      vec3 kp=cyl(k?q0+.009f:q1-.009f,R1-.0f,.53f),kn=-cyl(k?q0+.009f:q1-.009f,1,0);put(brass,latheOn({{.0001f,.026f},{.007f,.0255f},{.0115f,.021f},{.0125f,.016f},{.010f,.011f},{.006f,.007f},{.006f,.003f},{.012f,.0015f},{.0125f,-.001f}},28,kp,kn));}
  }
  Mesh gilt;std::vector<float> capStar;
  for(int b=0;b<=NBAY;b++){float p=bayPhi(b),hw=.022f; // fluted pilasters with gilded base and capital
    {std::vector<vec2> pf;Mesh m=gridMesh(33,1,[&](float u,float v){float a=mix(-hw,hw,u);float fl=std::fabs(std::sin(u*5*PI));float d=(u<.04f||u>.96f)?0:.007f*std::pow(fl,.7f);return cyl(p+a,D-.335f+d,mix(.95f,2.44f,v));});m.normals();if(dot(m.N[20],cyl(p,1,0))>0){for(auto&f:m.F)std::swap(f[1],f[2]);m.normals();}setA(m,{0,1,0},r.f());put(wood,m);}
    Mesh sd=arcSweep(rect(D-.333f,D-.02f,.94f,2.44f),p-hw,p+hw,2,0);setA(sd,{0,1,0},r.f());put(wood,sd);Mesh sl=arcSweep(rect(D-.44f,D-.02f,.0f,.90f),p-hw-.003f,p+hw+.003f,2,0);setA(sl,{0,1,0},r.f());put(wood,sl);
    // moulded capital with a star on its neck, and an attic base
    const float F=D-.335f,W=D-.30f;auto arc=[&](std::vector<vec2> q,float e){put(gilt,arcSweep(q,p-hw-e,p+hw+e,6,0));};
    arc({{W,2.292f},{F-.006f,2.292f},{F-.012f,2.296f},{F-.015f,2.303f},{F-.012f,2.310f},{F-.006f,2.314f},{W,2.314f}},.003f);
    arc({{W,2.314f},{F-.004f,2.314f},{F-.004f,2.372f},{W,2.372f}},.0014f);
    arc({{W,2.372f},{F-.007f,2.372f},{F-.009f,2.380f},{F-.014f,2.389f},{F-.022f,2.397f},{F-.031f,2.402f},{F-.033f,2.409f},{W,2.409f}},.0055f);
    arc({{W,2.409f},{F-.040f,2.409f},{F-.043f,2.412f},{F-.043f,2.426f},{F-.048f,2.429f},{F-.048f,2.441f},{W,2.441f}},.0095f);
    arc({{W,.900f},{F-.046f,.900f},{F-.048f,.902f},{F-.048f,.922f},{F-.046f,.924f},{W,.924f}},.0095f);
    arc({{W,.924f},{F-.034f,.924f},{F-.041f,.929f},{F-.043f,.936f},{F-.041f,.943f},{F-.034f,.948f},{F-.024f,.950f},{F-.018f,.956f},{F-.016f,.963f},{F-.022f,.967f},{F-.023f,.973f},{F-.018f,.978f},{F-.006f,.980f},{W,.980f}},.0050f);
    capStar.push_back(p);}
  // cornice and dome ring all the way round
  {std::vector<vec2> c={{D+.0f,2.44f},{D-.31f,2.44f},{D-.325f,2.452f},{D-.330f,2.468f},{D-.325f,2.480f},{D-.335f,2.488f},{D-.352f,2.505f},{D-.378f,2.524f},{D-.405f,2.533f},{D-.415f,2.540f},{D-.415f,2.560f},{D+.0f,2.560f}};put(wood,arcSweep(c,-PI,PI,240,.37f));
   std::vector<vec2> r2={{D-.10f,2.560f},{D-.250f,2.560f},{D-.256f,2.566f},{D-.256f,2.634f},{D-.250f,2.640f},{D-.10f,2.640f}};put(brass,arcSweep(r2,-PI,PI,240,0));}
  s.add(wood,w.mWood);s.add(dark,w.mWoodDark);s.add(blue,w.mDome);s.add(brass,w.mBrass);
  s.add(gilt,w.mGold);{int o=s.object({Scene::G(reliefStar(1,.30f),w.mGold)});for(float p:capStar)s.inst(o,onWall(cyl(p,D-.3395f,2.343f),-cyl(p,1,0),.024f,0),vec4(.5f,0,0,0));}
  // rack teeth of the dome drive + small rivets, instanced
  {Mesh t=prism({{-.011f,0},{.011f,0},{.006f,.024f},{-.006f,.024f}},xfT({0,0,0}),.048f);int o=s.object({Scene::G(t,w.mBrassDark)});int N=560;for(int i=0;i<N;i++){float p=2*PI*i/N;vec3 in=-cyl(p,1,0),T(std::cos(p),0,std::sin(p));s.inst(o,xfBasis(T,in,vec3(0,1,0),cyl(p,D-.256f,2.576f)));}}
}
static void domeShell(World&w){Scene&s=w.s;float R=ROOM_R+.06f;Mesh sh;const int G=48; // gores
  Mesh ribs,hoops,frame;Rng r(5);
  int sub=std::max(4,int(12*std::min(1.f,gDetail)));for(int g=0;g<G;g++){float a0=2*PI*g/G,a1=2*PI*(g+1)/G;int nv=150;Mesh m;float seed=r.f();for(int j=0;j<=nv;j++)for(int i=0;i<=sub;i++){float a=mix(a0,a1,i/float(sub)),e=mix(.008f,PI/2-.03f,j/float(nv));m.P.push_back(dome(a,e,R));m.N.push_back(-normalize(m.P.back()-vec3(0,WALL_H,0)));vec3 el(-std::sin(a)*std::sin(e),std::cos(e),std::cos(a)*std::sin(e));m.A.push_back(vec4(el,seed));}
    for(int j=0;j<nv;j++)for(int i=0;i<sub;i++){uint32_t k=j*(sub+1)+i;vec3 c=(m.P[k]+m.P[k+sub+2])*.5f-vec3(0,WALL_H,0);if(inSlit(c,SLIT_HW-.01f))continue;m.quad(k,k+sub+1,k+sub+2,k+1);}sh.append(m);}
  s.add(sh,w.mDome);
  // meridian ribs (walnut, brass bead), interrupted by the slit
  auto run=[&](const std::function<vec3(float)>&f,const std::function<vec3(float)>&nrm,int n,float hw,float dep,Mesh&out,float bead){ // box section along a curve with inward normal
    std::vector<int> ok(n+1);for(int i=0;i<=n;i++)ok[i]=!inSlit(f(i/float(n))-vec3(0,WALL_H,0),SLIT_HW+.02f);int i=0;while(i<=n){if(!ok[i]){i++;continue;}int j=i;while(j<n&&ok[j+1])j++;if(j-i>2){Mesh m;static const float px[10]={-1,-1,-.86f,-.5f,-.42f,.42f,.5f,.86f,1,1},pd[10]={0,.62f,.70f,.74f,1,1,.74f,.70f,.62f,0};float sd=r.f();for(int k=i;k<=j;k++){float t=k/float(n);vec3 p=f(t),N=nrm(t),T=normalize(f(std::min(1.f,t+.002f))-f(std::max(0.f,t-.002f))),X=normalize(cross(N,T));for(int q=0;q<10;q++){m.P.push_back(p+X*(px[q]*hw)+N*(pd[q]*dep));m.A.push_back(vec4(T,sd));m.UV.push_back({t,q/9.f});}}for(int k=0;k<j-i;k++)for(int q=0;q<9;q++)m.quad(k*10+q,k*10+q+1,(k+1)*10+q+1,(k+1)*10+q);m.normals();vec3 g=m.N[14];if(dot(g,nrm(i/float(n)))<0){for(auto&fc:m.F)std::swap(fc[1],fc[2]);m.normals();}Mesh fm=flat(m);out.append(fm);
        if(bead>0){std::vector<vec3> c;for(int k=i;k<=j;k+=2){float t=k/float(n);c.push_back(f(t)+nrm(t)*(dep+bead*.3f));}hoops.append(tube(c,bead,c.size()*2,10));}}i=j+1;}};
  for(int g=0;g<24;g++){float a=2*PI*g/24;run([&](float t){return dome(a,mix(.0f,PI/2-.10f,t),R-.004f);},[&](float t){return normalize(vec3(0,WALL_H,0)-dome(a,mix(.0f,PI/2-.10f,t),1));},120,.040f,.060f,ribs,.0065f);}
  static const float els[4]={.34f,.70f,1.06f,1.34f};for(float el:els)run([&](float t){return dome(2*PI*t,el,R-.004f);},[&](float t){return normalize(vec3(0,WALL_H,0)-dome(2*PI*t,el,1));},480,.030f,.075f,ribs,.006f);
  // slit girders: two heavy arches along the opening with a brass rail, plus the sill and the top beam
  for(int sg=-1;sg<=1;sg+=2){float l=sg*(SLIT_HW+.005f);float rr=std::sqrt(R*R-l*l);auto C=[&](float t){float th=mix(.02f,PI/2+.14f,t);return vec3(0,WALL_H,0)+sB*l+(sA*std::cos(th)+vec3(0,1,0)*std::sin(th))*rr;};
    Mesh m;int n=120;float sd=r.f();static const float q0[8]={-.07f,.07f,.07f,.045f,.045f,-.045f,-.045f,-.07f},q1[8]={.10f,.10f,-.035f,-.05f,-.15f,-.15f,-.05f,-.035f};for(int k=0;k<=n;k++){float t=k/float(n);vec3 p=C(t),N=normalize(p-vec3(0,WALL_H,0)-sB*l),T=normalize(C(std::min(1.f,t+.01f))-C(std::max(0.f,t-.01f)));for(int i=0;i<8;i++){m.P.push_back(p+sB*q0[i]+N*q1[i]);m.A.push_back(vec4(T,sd));}}for(int k=0;k<n;k++)for(int i=0;i<8;i++){int j=(i+1)%8;m.quad(k*8+i,k*8+j,(k+1)*8+j,(k+1)*8+i);}Mesh f=flat(m);{vec3 c=C(.5f/n)+normalize(C(0)-vec3(0,WALL_H,0))*0.f;(void)c;}
    frame.append(f);std::vector<vec3> rl;for(int k=0;k<=60;k++){float t=k/60.f;vec3 p=C(t),N=normalize(p-vec3(0,WALL_H,0)-sB*l);rl.push_back(p-N*.168f);}hoops.append(tube(rl,.013f,200,12));}
  {float th=PI/2+.12f;vec3 c=vec3(0,WALL_H,0)+(sA*std::cos(th)+vec3(0,1,0)*std::sin(th))*(R-.02f);put(frame,boxMesh({0,0,0},{SLIT_HW+.06f,.07f,.08f},.01f),xfBasis(sB,normalize(c-vec3(0,WALL_H,0)),normalize(cross(sB,normalize(c-vec3(0,WALL_H,0)))),c),sB,.3f);}
  for(auto&n:ribs.N)n=normalize(n);s.add(ribs,w.mWood);s.add(frame,w.mWoodDark);s.add(hoops,w.mBrass);
  // gilded relief stars: loose field + a few real constellation figures joined by thin brass rods
  int so=s.object({Scene::G(reliefStar(1,.30f),w.mGold)});auto place=[&](float az,float el,float sz){vec3 p=dome(az,el,R-.002f);vec3 n=normalize(vec3(0,WALL_H,0)-p);if(inSlit(p-vec3(0,WALL_H,0),SLIT_HW+.10f))return;s.inst(so,onWall(p,n,sz,r.f(-.4f,.4f)),vec4(r.f(),0,0,0));};
  std::vector<vec3> done;for(int i=0;i<2600&&done.size()<520;i++){float az=2*PI*r.f(),el=std::asin(r.f(.03f,.995f));vec3 p=dome(az,el,1);float sz=.022f+.062f*std::pow(r.f(),3.4f);bool bad=false;for(auto&q:done)if(length(q-p)<.042f)bad=true;float gu=fract(az/(2*PI)*24+.5f);if(std::fabs(gu-.5f)*(2*PI/24)*R*std::cos(el)<.055f+sz)bad=true;for(float e:els)if(std::fabs(el-e)*R<.05f+sz)bad=true;if(bad)continue;done.push_back(p);place(az,el,sz);}
  // constellations (from J2000 positions of the bright stars, gnomonic-ish placement): Cassiopeia, Cygnus, Lyra, Ursa Major
  struct Con{float az,el,sc,rot;std::vector<vec2> p;std::vector<std::array<int,2>> l;};
  std::vector<Con> cs={{-.26f,.52f,.40f,.25f,{{-.62f,.05f},{-.30f,-.28f},{.02f,.02f},{.28f,-.30f},{.62f,.12f}},{{0,1},{1,2},{2,3},{3,4}}},
    {-.80f,.53f,.46f,-.3f,{{0,.70f},{0,.25f},{0,-.25f},{0,-.78f},{-.52f,.36f},{.52f,.10f}},{{0,1},{1,2},{2,3},{4,1},{1,5}}},
    {.235f,.50f,.36f,.0f,{{-.75f,.30f},{-.45f,.32f},{-.18f,.18f},{.08f,.05f},{.12f,-.28f},{.58f,-.32f},{.62f,.08f}},{{0,1},{1,2},{2,3},{3,4},{4,5},{5,6},{6,3}}}};
  Mesh rods;for(auto&c:cs){std::vector<vec3> P;for(auto&q:c.p){float x=(q.x*std::cos(c.rot)-q.y*std::sin(c.rot))*c.sc,y=(q.x*std::sin(c.rot)+q.y*std::cos(c.rot))*c.sc;float az=c.az+x/std::cos(c.el+y),el=c.el+y;vec3 p=dome(az,el,R-.09f);P.push_back(p);s.inst(so,onWall(p,normalize(vec3(0,WALL_H,0)-p),.062f,.1f),vec4(.5f,0,0,0));}for(auto&l:c.l)rods.append(tube({P[l[0]],(P[l[0]]+P[l[1]])*.5f,P[l[1]]},.0045f,6,8));}
  s.add(rods,w.mBrass);
}
// the Milky Way crosses the open slit diagonally, as seen from the camera of the full view
static void skyBand(vec3&d0,vec3&ax){d0=normalize(dome(SLIT_AZ+.02f,.60f,ROOM_R)-vec3(.16f,1.40f,4.25f));vec3 sd=normalize(cross(d0,vec3(0,1,0))),up=cross(sd,d0);ax=normalize(up*.62f+sd*.78f);}
static void sky(World&w){Scene&s=w.s;Rng r(77);Spheres st;vec3 d0,ax;skyBand(d0,ax);for(int i=0;i<15000;i++){vec3 d=sA*r.f(.05f,1)+sB*r.f(-.55f,.55f)+vec3(0,r.f(-.05f,1.1f),0);d=normalize(d);float bd=std::exp(-sqr(dot(d,ax)/.15f));if(r.f()>.22f+.78f*bd)continue;float m=std::pow(r.f(),9.f);st.P.push_back(vec4(d*(60.f+r.f()),.0085f+.010f*r.f()+.046f*m));}s.add(st,w.mSky);
  s.env=[ax](vec3 d){vec3 dd=normalize(d);float up=sat(dd.y);vec3 a=mix(oklch(.36f,.095f,262),oklch(.20f,.080f,280),smooth(.05f,.70f,up));float b=dot(dd,ax);float n=fbm(dd*7.f+vec3(2,7,1),6),dk=fbm(dd*13.f+vec3(11,3,5),5);b+=.035f*n;float band=std::exp(-sqr(b/.095f))+.22f*std::exp(-sqr(b/.21f));float mw=band*sqr(sat(.55f+.85f*n))*(1-.85f*smooth(.0f,.32f,dk+.10f)*std::exp(-sqr((b-.01f)/.045f)));return (a*a*1.0f+mix(oklch(.62f,.07f,300),oklch(.74f,.05f,60),sat(.4f+n))*(1.15f*mw))*.30f;};}
void buildRoom(World&w){floorAndWalls(w);domeShell(w);sky(w);}
