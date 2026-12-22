// room.cpp — the fitting salon: four mirror walls with gilded arcades, inlaid floor, starred ceiling, crystal chandelier
#include "world.h"
float envF(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;}
float floorHeight(float,float){return 0;}
const RoomFrame& room(){static RoomFrame r=[]{RoomFrame q;float a=(45+1.5f)*PI/180;q.K=vec3(.03f,0,-1.92f);q.A=vec3(std::cos(a),0,std::sin(a));q.B=vec3(-std::sin(a),0,std::cos(a));return q;}();return r;}
static std::vector<vec2> smoothProf(std::vector<vec2> k,int n){std::vector<vec3> q;for(auto&a:k)q.push_back({a.x,a.y,0});std::vector<vec2> r;for(int i=0;i<n;i++){vec3 v=catmull(q,i/float(n-1));r.push_back({std::max(1e-5f,v.x),v.y});}return r;}
constexpr int BAYS=3; constexpr float SPRING=2.30f, SK=.075f, CORN=3.24f; // arch springing, skirting height, cornice underside
// wall-local coordinates: u along the wall, y up, d = distance into the room
struct WallFrame{ vec3 o,u,n; vec3 at(float x,float y,float d)const{return o+u*x+n*d+vec3(0,y,0);} };
static std::array<WallFrame,4> wallFrames(){auto&R=room();float S=ROOM_S;return {WallFrame{R.K,R.B,R.A},WallFrame{R.K,R.A,R.B},WallFrame{R.at(S,0,0),R.B,-R.A},WallFrame{R.at(0,S,0),R.A,-R.B}};}
static Mesh orient(Mesh m,vec3 want){ // make face windings / normals face `want`
  if(m.F.empty())return m;vec3 n(0);for(auto&f:m.F)n+=cross(m.P[f[1]]-m.P[f[0]],m.P[f[2]]-m.P[f[0]]);if(dot(n,want)<0){for(auto&f:m.F)std::swap(f[1],f[2]);}m.normals();return m;}
void buildRoom(World&w){Scene&S=w.s;auto&R=room();float L=ROOM_S,H=ROOM_H;auto WF=wallFrames();
  // ---- mirrors: silvered low-iron glass. a, a' walls advance the gown by one turn, b, b' walls by two
  for(int i=0;i<4;i++){Wall W;W.c=WF[i].o;W.n=WF[i].n;W.adv=(i%2)?2:1;W.R=oklch(.975f,.006f,165);S.walls.push_back(W);
    Material m;m.name="mirror"+std::to_string(i);m.kind=MK::MIRROR;m.wall=i;WallFrame F=WF[i];
    m.eval=[=](const Hit&h,Surf&s){vec3 p=h.p;float x=dot(p-F.o,F.u);int bay=(int)std::floor(x/(L/BAYS));vec3 j=hash3(bay,i,77)*2-1; // each sheet hangs a hair out of true, and old glass undulates very slightly
      vec3 q(x*1.1f,p.y*.9f,i*7.f+bay*3.f);float e=.05f;auto f=[&](vec3 a){return .00016f*noise(a)+.00005f*noise(a*2.7f);};float gx=(f(q+vec3(e*1.1f,0,0))-f(q))/e,gy=(f(q+vec3(0,e*.9f,0))-f(q))/e;
      s.n=normalize(F.n-F.u*(gx+.00035f*j.x)-vec3(0,1,0)*(gy+.00025f*j.y));};
    int id=S.mat(m);Mesh q;q.P={F.at(0,0,0),F.at(L,0,0),F.at(L,H,0),F.at(0,H,0)};q.F={{0,1,2},{0,2,3}};S.add(orient(q,F.n),id);}
  // ---- plaster / spandrel lacquer, cornice
  Material sp;sp.name="spandrel";sp.eval=[=](const Hit&h,Surf&s){float n=fbm(h.p*5.f,3);s.base=mix(oklch(.40f,.070f,300),oklch(.47f,.075f,312),sat(.5f+.6f*n));s.rough=.38f;s.spec=1;s.coat=.7f;s.coatRough=.12f;s.flagged=true;};int mSp=S.mat(sp);
  float bw=L/BAYS,post=.017f,ar=bw*.5f-.028f;
  for(int i=0;i<4;i++){auto&F=WF[i];
    // spandrels: wall plate above the springing line with arched openings
    Mesh pl;int n=64;for(int b=0;b<BAYS;b++){float cx=(b+.5f)*bw;for(int k=0;k<=n;k++){float a=PI*k/n;float ax=cx-ar*std::cos(a),ay=SPRING+ar*1.04f*std::sin(a);float ox=cx-bw*.5f*clampf(std::cos(a)*1.5f,-1,1);float oy=std::fabs(std::cos(a))*1.5f>1?SPRING+(CORN-SPRING)*clampf(std::sin(a)*1.34f,0,1):CORN;pl.P.push_back(F.at(ax,ay,.012f));pl.P.push_back(F.at(ox,oy,.012f));}
      uint32_t o=pl.P.size()-2*(n+1);for(int k=0;k<n;k++)pl.quad(o+2*k,o+2*k+2,o+2*k+3,o+2*k+1);}
    S.add(orient(pl,F.n),mSp);
    // gilded archivolts, colonnettes, capitals, skirting, cornice
    for(int b=0;b<BAYS;b++){float cx=(b+.5f)*bw;std::vector<vec3> p;for(int k=0;k<=40;k++){float a=PI*k/40;p.push_back(F.at(cx-ar*std::cos(a),SPRING+ar*1.04f*std::sin(a),.020f));}
      S.add(sweep(p,[](float t,float th){float r=.0135f*(1+.16f*std::cos(th*5+t*150));return vec2(r*std::cos(th),r*std::sin(th));},420,20,false,F.n),w.mGold);std::vector<vec3> p2;for(int k=0;k<=40;k++){float a=PI*k/40;p2.push_back(F.at(cx-(ar+.040f)*std::cos(a),SPRING+(ar+.040f)*1.04f*std::sin(a),.018f));}S.add(sweep(p2,[](float,float th){return vec2(.0055f*std::cos(th),.0055f*std::sin(th));},160,10,false,F.n),w.mGold);
      Spheres bd;for(int k=1;k<44;k++){float a=PI*k/44;bd.P.push_back(vec4(F.at(cx-(ar+.021f)*std::cos(a),SPRING+(ar+.021f)*1.04f*std::sin(a),.020f),.0062f));}S.add(bd,w.mGold);}
    for(int b=0;b<=BAYS;b++){float x=b*bw;bool corner=b==0||b==BAYS;float r=corner?.009f:post;if(corner&&i>=2)continue;vec3 c=F.at(x,0,corner?0:.016f);if(corner)c+=(b==0?F.u:-F.u)*.0f;
      Mesh col;int N=36;std::vector<std::pair<float,float>> pr={{0,1.9f},{.05f,1.9f},{.07f,1.5f},{.085f,1.7f},{.10f,1.15f},{.12f,1},{SPRING-.13f,.92f},{SPRING-.115f,1.3f},{SPRING-.10f,.95f},{SPRING-.06f,1.25f},{SPRING-.02f,1.9f},{SPRING+.0f,2.0f},{SPRING+.012f,1.6f}};
      for(size_t k=0;k<pr.size();k++)for(int j=0;j<N;j++){float a=2*PI*j/N;float fl=(pr[k].first>.11f&&pr[k].first<SPRING-.12f)?1-.10f*std::pow(std::fabs(std::sin(a*4)),.6f):1;float q=r*pr[k].second*fl;col.P.push_back(c+vec3(q*std::cos(a),pr[k].first,q*std::sin(a)));}
      for(size_t k=0;k+1<pr.size();k++)for(int j=0;j<N;j++)col.quad(k*N+j,(k+1)*N+j,(k+1)*N+(j+1)%N,k*N+(j+1)%N);col.normals();S.add(col,w.mGold);
      if(corner)S.add(sweep({F.at(x,SPRING,0),F.at(x,CORN,0)},[](float,float th){return vec2(.009f*std::cos(th),.009f*std::sin(th));},8,16),w.mGold);}
    auto mould=[&](std::vector<vec2> pr,int m){Mesh g;for(auto&q:pr){g.P.push_back(F.at(0,q.y,q.x));g.P.push_back(F.at(L,q.y,q.x));}for(size_t k=0;k+1<pr.size();k++)g.quad(2*k,2*k+1,2*k+3,2*k+2);g=orient(g,F.n);// flat-ish facets: split normals
      Mesh h2;for(auto&f:g.F){uint32_t o=h2.P.size();for(int k=0;k<3;k++)h2.P.push_back(g.P[f[k]]);h2.F.push_back({o,o+1,o+2});}h2.normals();S.add(h2,m);};
    auto arcP=[](std::vector<vec2>&p,vec2 c,float r,float a0,float a1,int n){for(int k=0;k<=n;k++){float a=mix(a0,a1,k/float(n));p.push_back({c.x+r*std::cos(a),c.y+r*std::sin(a)});}};
    {std::vector<vec2> p={{.040f,0},{.040f,.030f}};arcP(p,{.028f,.036f},.012f,0,PI*.5f,6);p.push_back({.022f,.050f});arcP(p,{.014f,.060f},.008f,-PI*.5f,PI*.5f,8);p.push_back({.0f,SK});mould(p,w.mGold);}
    {std::vector<vec2> p={{.0f,CORN-.02f},{.014f,CORN-.012f}};arcP(p,{.014f,CORN},.012f,-PI*.5f,PI*.5f,8);p.push_back({.020f,CORN+.016f});for(int k=0;k<=10;k++){float a=PI*.5f*k/10;p.push_back({.020f+.10f*(1-std::cos(a)),CORN+.02f+.09f*std::sin(a)});}arcP(p,{.128f,CORN+.125f},.012f,-PI*.5f,PI*.5f,8);p.push_back({.135f,CORN+.15f});p.push_back({.0f,CORN+.15f});mould(p,w.mGold);}
  }
  // ---- floor: polished stone, a sunburst rosette under the princess, brass fillets
  {Material m;m.name="floor";vec3 C0(gStand.x,0,gStand.z);RoomFrame rf=R;m.eval=[=](const Hit&h,Surf&s){vec3 p=h.p;vec2 q(p.x-C0.x,p.z-C0.z);float r=length(q),a=std::atan2(q.y,q.x);vec2 ab=rf.inv(p);
      float vein=ridged(p*1.7f+vec3(3,0,8)+vec3(fbm(p*2.3f,3))*.6f,4);float cl=fbm(p*.9f+vec3(4,2,1),4);
      vec3 ivory=mix(oklch(.80f,.030f,60),oklch(.88f,.022f,75),sat(.5f+.7f*cl));ivory=mix(ivory,oklch(.70f,.045f,45),.55f*smooth(.58f,.86f,vein));
      vec3 rose=mix(oklch(.62f,.085f,12),oklch(.70f,.075f,18),sat(.5f+.7f*cl));rose=mix(rose,oklch(.82f,.040f,30),.5f*smooth(.60f,.88f,vein));
      vec3 night=mix(oklch(.33f,.075f,290),oklch(.41f,.080f,282),sat(.5f+.8f*cl));night=mix(night,oklch(.66f,.060f,290),.5f*smooth(.64f,.9f,vein));
      vec3 c=ivory;float brass=0;float fw=std::max(h.pix*.7f,.0006f);auto line=[&](float d,float wd){brass=std::max(brass,1-smooth(wd,wd+fw,std::fabs(d)));};
      auto star=[&](float R0,float R1,int n,float ph,vec3 cc){float t=fract((a+ph)/(2*PI)*n)-.5f;float k=std::fabs(t)*2;float ang=k*PI/n;float x=r*std::cos(ang),y=r*std::sin(ang);/* edge from (R1,0) to (R0*cos,R0*sin) */vec2 e0(R1,0),e1(R0*std::cos(PI/n),R0*std::sin(PI/n));vec2 d=e1-e0;float ln=length(d);float sd=((x-e0.x)*d.y-(y-e0.y)*d.x)/ln;if(sd<0&&r<R1){c=cc;}line(sd,.0026f);if(r<R1&&k<fw/(r*PI/n+1e-4f)+.004f/(r*PI/n+1e-4f)&&sd<0)brass=std::max(brass,.0f);return sd;};
      if(r<1.42f){c=rose;if(r<1.30f){c=ivory;star(.62f,1.24f,16,.0f,rose);star(.46f,1.05f,8,.0f,night);if(r<.42f){c=ivory;star(.17f,.36f,8,PI/8,rose);}line(r-.42f,.004f);}line(r-1.30f,.0045f);line(r-1.42f,.0045f);float sc=fract(a/(2*PI)*48)-.5f;if(r>1.30f&&r<1.42f){float d=length(vec2(sc*(2*PI*1.36f/48),r-1.36f));if(d<.021f)c=night;line(d-.021f,.0022f);}}
      else{ // lozenge field following the room
        vec2 g=ab*(1/.65f);vec2 u(fract(g.x)-.5f,fract(g.y)-.5f);float dd=std::fabs(u.x)+std::fabs(u.y);if(dd<.17f)c=night;line((dd-.17f)*.65f*.7071f,.0024f);float gx=.5f-std::fabs(u.x),gy=.5f-std::fabs(u.y);if(dd>=.17f)line(std::min(gx,gy)*.65f,.0011f);
        float m=std::min(std::min(ab.x,ab.y),std::min(ROOM_S-ab.x,ROOM_S-ab.y));if(m<.22f){c=m<.17f?night:rose;brass=0;}line(m-.22f,.004f);line(m-.17f,.0025f);}
      s.flagged=true;s.base=mix(c,oklch(.80f,.115f,82),brass);s.metal=brass;s.rough=mix(.30f,.22f,brass);s.spec=1;s.coat=.95f;s.coatRough=.085f+.03f*sat(fbm(p*6.f,3)+.3f);s.coatIor=1.52f;
      if(h.pix<.004f)s.n=bump(h.ns,p,.004f,[](vec3 q){return .00003f*fbm(q*9.f,2);});};int mf=S.mat(m);
   Mesh q;q.P={R.at(0,0,0),R.at(L,0,0),R.at(L,L,0),R.at(0,L,0)};q.F={{0,1,2},{0,2,3}};S.add(orient(q,{0,1,0}),mf);}
  // ---- ceiling: midnight vault with gilt ribs and little lamps for stars
  {vec3 Cc=R.at(L*.5f,L*.5f,0);Material m;m.name="ceiling";RoomFrame rf=R;m.eval=[=](const Hit&h,Surf&s){vec3 p=h.p;vec2 q=rf.inv(p);q=q-vec2(L*.5f,L*.5f);float r=length(q);float n=fbm(p*1.4f+vec3(0,0,5),4);s.base=mix(oklch(.27f,.085f,288),oklch(.40f,.095f,305),sat(.35f+.5f*n+.25f*smooth(2.6f,.4f,r)));s.rough=.6f;s.spec=.6f;};int mc=S.mat(m);
   auto hC=[=](float a,float b){float x=a/L*2-1,y=b/L*2-1;float r=std::sqrt(x*x+y*y);return H-.155f+.55f*std::pow(std::max(0.f,1-std::min(1.f,r*r/1.02f)),.8f);};
   Mesh g=gridMesh(120,120,[&](float u,float v){return R.at(u*L,v*L,hC(u*L,v*L));});S.add(orient(g,{0,-1,0}),mc);
   for(int k=0;k<16;k++){float a=2*PI*(k+.5f)/16;std::vector<vec3> p;for(int i=0;i<=30;i++){float r=mix(.32f,L*.505f*std::min(1.42f,1/std::max(std::fabs(std::cos(a)),std::fabs(std::sin(a)))),i/30.f);float x=L*.5f+r*std::cos(a)*.985f,y=L*.5f+r*std::sin(a)*.985f;p.push_back(R.at(x,y,hC(x,y)-.004f));}S.add(sweep(p,[](float,float th){return vec2(.010f*std::cos(th),.014f*std::sin(th));},120,10),w.mGold);}
   for(float r0:{.32f,1.18f,2.05f}){std::vector<vec3> p;for(int i=0;i<64;i++){float a=2*PI*i/64;float x=L*.5f+r0*std::cos(a),y=L*.5f+r0*std::sin(a);p.push_back(R.at(x,y,hC(x,y)-.006f));}S.add(sweep(p,[](float,float th){return vec2(.013f*std::cos(th),.013f*std::sin(th));},300,12,true),w.mGold);}
   Material st;st.name="ceilingStar";st.eval=[](const Hit&h,Surf&s){float k=hash3((int)h.uv.x,3,9).x;s.base=oklch(.9f,.05f,90);s.emit=lightcol(.07f,mix(60,95,k),mix(5.f,22.f,k*k));s.nee=true;};int ms=S.mat(st);Spheres sp2;Rng rr(12);for(int i=0;i<620;i++){float a=rr.f(.1f,L-.1f),b=rr.f(.1f,L-.1f);sp2.P.push_back(vec4(R.at(a,b,hC(a,b)-.001f),mix(.0022f,.0058f,std::pow(rr.f(),3.f))));}S.add(sp2,ms);(void)Cc;}
}
static Mesh prism(int n,float r,float h,float bev){Mesh m;auto P=[&](float R,float y,int i){float a=2*PI*i/n;return vec3(R*std::cos(a),y,R*std::sin(a));};auto tri=[&](vec3 a,vec3 b,vec3 c){vec3 k=cross(b-a,c-a),g=(a+b+c)/3.f+vec3(0,h*.5f,0);if(dot(k,g)<0)std::swap(b,c);k=normalize(cross(b-a,c-a));uint32_t o=m.P.size();for(vec3 v:{a,b,c}){m.P.push_back(v);m.N.push_back(k);}m.F.push_back({o,o+1,o+2});}; // drop: hangs from origin down to -h
  for(int i=0;i<n;i++){vec3 t(0,0,0),a=P(r*.55f,-bev*.6f,i),b=P(r*.55f,-bev*.6f,i+1),c=P(r,-h*.62f,i),d=P(r,-h*.62f,i+1),z(0,-h,0);tri(t,a,b);tri(a,b,c);tri(b,c,d);tri(c,d,z);}return m;}
void buildChandelier(World&w){Scene&S=w.s;auto&R=room();vec3 O=R.at(ROOM_S*.5f,ROOM_S*.5f,2.47f);Xf X=xfT(O)*xfR({0,1,0},.2f);
  Mesh st=lathe(smoothProf({{.000f,-.10f},{.012f,-.085f},{.040f,-.040f},{.050f,.0f},{.022f,.045f},{.060f,.080f},{.095f,.135f},{.082f,.195f},{.030f,.235f},{.026f,.300f},{.052f,.345f},{.040f,.400f},{.022f,.470f},{.022f,.58f},{.060f,.635f},{.070f,.685f},{.028f,.745f},{.020f,.86f},{.040f,.92f},{.026f,.975f},{.0f,.99f}},220),140);S.inst(S.object({Scene::G(st,w.mGold)}),X);
  auto arm=[&](float Ra,float drop,float rr){std::vector<vec3> k={{.04f,.02f,0},{Ra*.30f,-drop*.75f,0},{Ra*.62f,-drop,0},{Ra*.88f,-drop*.45f,0},{Ra*1.0f,.02f,0}};Mesh a=sweep(k,[=](float t,float th){float q=rr*(1.15f-.45f*t)*(1+.16f*std::cos(th*6+t*26));return vec2(q*std::cos(th),q*std::sin(th));},110,24);
    std::vector<vec3> c;for(int i=0;i<=40;i++){float t=i/40.f,an=t*3.4f*PI,q=.075f*(1-t*.86f);c.push_back({Ra*.47f+q*std::cos(an+2.4f)-.02f,-drop*.62f+.085f+q*std::sin(an+2.4f),0});}a.append(sweep(c,[=](float t,float th){float q=rr*.62f*(1-.55f*t);return vec2(q*std::cos(th),q*std::sin(th));},120,12));return a;};
  Mesh cup=lathe(smoothProf({{.0f,-.018f},{.014f,-.016f},{.020f,-.004f},{.052f,.010f},{.060f,.022f},{.054f,.020f},{.024f,.012f},{.020f,.030f},{.018f,.034f},{.0f,.034f}},60),40);
  Mesh candle=lathe(smoothProf({{.0105f,.030f},{.0107f,.06f},{.0104f,.115f},{.0108f,.125f},{.0085f,.129f},{.0f,.1255f}},40),24);
  Mesh flame=lathe(smoothProf({{.0f,.131f},{.0035f,.134f},{.0060f,.142f},{.0052f,.152f},{.0025f,.164f},{.0f,.174f}},40),20);
  Mesh p1=prism(8,.0105f,.070f,.012f),p2=prism(6,.0075f,.046f,.008f),bead=prism(8,.0078f,.0135f,.006f);int oP1=S.object({Scene::G(p1,w.mCrystal)}),oP2=S.object({Scene::G(p2,w.mCrystal)}),oB=S.object({Scene::G(bead,w.mCrystal)});
  Rng r(8);std::vector<vec3> tips[2];
  auto tier=[&](int id,int n,float Ra,float y,float drop,float rr,float off){int oa=S.object({Scene::G(arm(Ra,drop,rr),w.mGold)});int oc=S.object({Scene::G(cup,w.mGold),Scene::G(candle,w.mWick),Scene::G(flame,w.mCandle)});
    for(int i=0;i<n;i++){float an=2*PI*(i+off)/n;Xf A=X*xfT({0,y,0})*xfR({0,1,0},an);S.inst(oa,A);vec3 tp=A.pt({Ra,.038f,0});S.inst(oc,xfT(tp));tips[id].push_back(tp);
      for(int k=0;k<6;k++){float b=2*PI*k/6;vec3 q=tp+vec3(.055f*std::cos(b),.010f,.055f*std::sin(b));S.inst(k%2?oP2:oP1,xfT(q-vec3(0,.004f,0))*xfR({0,1,0},r.f(0,3)));}}
    for(int i=0;i<n;i++){vec3 a0=tips[id][i],b0=tips[id][(i+1)%n];int nb=int(length(b0-a0)*1.15f/.0165f);for(int k=1;k<nb;k++){float t=k/float(nb);vec3 q=mix(a0,b0,t);q.y-=.115f*4*t*(1-t)*(id?0.8f:1.f);S.inst(oB,xfT(q)*xfR({r.f(),r.f(),r.f()},r.f(-.5f,.5f)));if(k==nb/2)S.inst(oP1,xfT(q-vec3(0,.010f,0))*xfS(1.25f));}
      vec3 top=O+vec3(0,id?.90f:.62f,0);vec3 tq=top+normalize(vec3(a0.x-O.x,0,a0.z-O.z))*.055f;int n2=int(length(tq-a0)*1.06f/.0170f);for(int k=1;k<n2;k++){float t=k/float(n2);vec3 q=mix(a0,tq,t);q.y-=.10f*4*t*(1-t);S.inst(oB,xfT(q)*xfR({r.f(),r.f(),r.f()},r.f(-.5f,.5f)));}}};
  tier(0,10,.66f,.10f,.17f,.016f,.0f);tier(1,6,.38f,.52f,.13f,.013f,.5f);
  for(int k=0;k<18;k++){float b=2*PI*k/18;S.inst(oP1,xfT(O+vec3(.088f*std::cos(b),.128f,.088f*std::sin(b)))*xfS(1.1f));}S.inst(oP1,xfT(O+vec3(0,-.098f,0))*xfS(2.0f));
  // light proxies: the 16 flames are visible emitters; six points carry their light to the scene
  float I=envF("CHI",.52f);for(int k=0;k<5;k++){float b=2*PI*k/5+.3f;S.pts.push_back({O+vec3(.60f*std::cos(b),.30f,.60f*std::sin(b)),.02f,lightcol(.075f,72,I)});}S.pts.push_back({O+vec3(0,.80f,0),.02f,lightcol(.075f,72,I*1.2f)});
}
