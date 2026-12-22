// ballroom.cpp — hexagonal ice ballroom: snow-ice walls with pointed windows, clustered ice columns, star vault, mirror floor, twilight mountains
#include "world.h"
#include "snowflake.h"
static float archSD(float u,float v,float a,float k){float R=a*k,cx=R-a;u=std::fabs(u);if(v<0)return u-a;return length(vec2(u+cx,v))-R;} // two-centred pointed arch, springing at v=0
static constexpr float WA=2.62f,WK=1.42f,WS=3.55f,WB=.92f; // window half width, arch factor, springing, sill
static Xf wallX(int k){float a=PI/3*k;return xfT(HALLC)*xfR({0,1,0},a)*xfT({0,0,-HAP});} // k=0 back wall; local x along wall, z into the room
static std::vector<vec3> archPath(float a,float k,float ys,float yb,float z,int n=26){std::vector<vec3> p;float R=a*k,cx=R-a,am=std::acos(cx/R);for(int i=0;i<10;i++)p.push_back({a,yb+(ys-yb)*i/10,z});for(int i=0;i<=n;i++){float an=am*i/n;p.push_back({R*std::cos(an)-cx,ys+R*std::sin(an),z});}for(int i=n-1;i>=0;i--){float an=am*i/n;p.push_back({-(R*std::cos(an)-cx),ys+R*std::sin(an),z});}for(int i=9;i>=0;i--)p.push_back({-a,yb+(ys-yb)*i/10,z});return p;}
static float vaultY(float u,float r){float rib=VSPR+(VAPEX-VSPR)*std::sqrt(std::max(0.f,1-r*r));float au=std::fabs(u);float R=1.35f,cx=R-1;float arch=std::sqrt(std::max(0.f,R*R-sqr(au+cx)))/std::sqrt(R*R-cx*cx);return rib+4.1f*std::pow(r,1.35f)*arch;} // u:-1..1 across a sector, r:0 apex..1 wall
void buildHall(World&w){Scene&S=w.s;float D=std::max(.5f,gDetail);
  // ---- wall panel (one mesh, six instances): stepped reveal mouldings around a tall pointed opening, dado with blind hexagon coffers
  Mesh wall=cached("wall2",[&]{auto f=[&](vec3 p){float hw=HRC*.5f+.05f;float arch=archSD(p.x,p.y-WS,WA,WK);arch=std::max(arch,WB-p.y);float d=std::fabs(p.z+.42f)-.42f; // slab z in [-.84,0]
        // mouldings: raised rolls round the opening
        float z=0;z+=.10f*(1-smooth(.52f,.60f,arch));z+=.085f*(1-smooth(.24f,.31f,arch));z-=.06f*gauss(arch-.42f,.035f);
        // dado: string course, coffers
        z+=.07f*(1-smooth(.02f,.05f,std::fabs(p.y-.80f)))+.10f*(1-smooth(.26f,.32f,p.y));{float cx=(std::fmod(p.x+40.45f,.9f)-.45f),cy=p.y-.55f;float hx=std::max(std::fabs(cx)*.8660254f+std::fabs(cy)*.5f,std::fabs(cy))-.155f;z-=.045f*(1-smooth(-.02f,.01f,hx))*(p.y<.78f?1:0);z+=.02f*gauss(hx,.012f)*(p.y<.78f?1:0);}
        // spandrel hexagon studs either side of the arch
        for(int s=-1;s<=1;s+=2){vec2 q(p.x-s*3.35f,p.y-6.35f);float hx=std::max(std::fabs(q.x)*.8660254f+std::fabs(q.y)*.5f,std::fabs(q.y));z+=.07f*(1-smooth(.46f,.50f,hx))-.09f*(1-smooth(.36f,.40f,hx))+.10f*(1-smooth(.12f,.17f,hx));}
        d=std::max(p.z-z,-.84f-p.z);d=std::max(d,-arch);d=std::max(d,std::fabs(p.x)-hw);return (d+.012f*fbm(p*2.6f,3)+.004f*fbm(p*13.f,2))*.62f;};
      return meshSDF(f,{-HRC*.5f-.1f,-.05f,-.95f},{HRC*.5f+.1f,9.7f,.30f},.024f/D,1.3f);});
  int ow=S.object({Scene::G(wall,w.mSnowWall)});for(int k=0;k<6;k++)S.inst(ow,wallX(k),vec4(k*.17f,0,0,0));
  // ---- ice lining of the window: moulded outer order, mullions, and a grown crystal as the rose
  auto rod=[](float rx,float rz){return [=](float,float th){float c=std::cos(th),s=std::sin(th);float k=std::pow(std::pow(std::fabs(c),3.f)+std::pow(std::fabs(s),3.f),-1/3.f);return vec2(rx*c*k,rz*s*k);};};
  Mesh fr=cached("winframe2",[&]{Mesh m;m.append(sweep(archPath(WA-.02f,WK,WS,WB,-.30f),rod(.085f,.15f),int(420*D),22,false,{0,0,1}));m.append(sweep(archPath(WA-.20f,WK,WS,WB,-.30f),rod(.035f,.07f),int(420*D),16,false,{0,0,1}));
      m.append(boxMesh({0,WB+.03f,-.26f},{WA+.05f,.07f,.24f},.02f));
      // four lancets: three mullions and pointed heads
      float l=(WA-.2f)/2;for(int i=-1;i<=1;i++)m.append(sweep({{i*l,WB,-.3f},{i*l,2.f,-.3f},{i*l,WS-.35f,-.3f}},rod(.038f,.075f),40,16,false,{0,0,1}));
      for(int i=0;i<4;i++){float cx=(-1.5f+i)*l;Mesh a=sweep(archPath(l*.5f-.02f,1.3f,WS-.62f,WS-.72f,-.3f,14),rod(.026f,.055f),90,14,false,{0,0,1});for(auto&p:a.P)p.x+=cx;m.append(a);}
      for(auto&p:m.P){p+=vec3(fbm(p*4.f,2),fbm(p*4.f+vec3(9),2),fbm(p*4.f+vec3(4,8,1),2))*.006f;}m.normals();return m;});
  int of=S.object({Scene::G(fr,w.mFrostIce)});for(int k=0;k<6;k++)S.inst(of,wallX(k),vec4(k*.31f,0,0,0));
  {static const int rose[6]={0,1,2,3,4,5};float R=2.02f;for(int k=0;k<6;k++)if((int)w.flakes.size()>rose[k])S.inst(w.flakes[rose[k]],wallX(k)*xfT({0,WS+1.42f,-.30f})*xfR({0,0,1},PI/6)*xfS(vec3(R,R,R*1.15f)),vec4(k,1,0,0));}
  // ---- clustered columns at the six corners
  auto colSDF=[](vec3 p){float y=p.y,r=std::sqrt(p.x*p.x+p.z*p.z),a=std::atan2(p.z,p.x);auto hexp=[&](float R){float s=1e9f;for(int i=0;i<3;i++){float t=PI/3*i;s=i?std::max(s,std::fabs(p.x*std::cos(t)+p.z*std::sin(t))):std::fabs(p.x*std::cos(t)+p.z*std::sin(t));}return s-R;};auto slab=[&](float R,float y0,float y1){return std::max(hexp(R),std::fabs(y-(y0+y1)*.5f)-(y1-y0)*.5f);};
    float d=slab(.52f,-.05f,.30f);d=std::min(d,slab(.45f,.28f,.42f));auto tor=[&](float R,float yy,float rr){return length(vec2(r-R,y-yy))-rr;};d=smin(d,tor(.36f,.46f,.055f),.03f);
    float lob=std::fabs(std::cos(a*3));float sh=r-(.235f+.075f*std::pow(lob,.55f));sh=std::max(sh,std::fabs(y-2.6f)-2.1f);float jt=0;for(float yj:{1.35f,2.3f,3.25f})jt=std::max(jt,gauss(y-yj,.010f));sh+=.010f*jt;d=smin(d,sh,.04f);d=smin(d,tor(.31f,4.52f,.045f),.02f);
    float bell=r-(.29f+.26f*std::pow(smooth(4.5f,5.02f,y),1.4f)+.035f*std::pow(std::fabs(std::cos(a*3)),.6f)*smooth(4.55f,4.8f,y));bell=std::max(bell,std::fabs(y-4.78f)-.25f);d=smin(d,bell,.03f);d=std::min(d,slab(.54f,5.0f,5.10f));d=std::min(d,slab(.59f,5.09f,5.22f));return d+.005f*fbm(p*5.f,3)-.0018f*std::max(0.f,fbm(vec3(p.x*18,p.y*2.2f,p.z*18),2));};
  Mesh col=cached("column6",[&]{return meshSDF([&](vec3 p){return colSDF(p)*.72f;},{-.72f,-.08f,-.72f},{.72f,5.26f,.72f},.012f/D);});int oc=S.object({Scene::G(col,w.mIce)});
  for(int k=0;k<6;k++){float a=PI/3*k+PI/6;vec3 p=HALLC+vec3(std::sin(a),0,-std::cos(a))*(HRC-.62f);S.inst(oc,xfT(p)*xfR({0,1,0},-a+PI/2),vec4(k,0,0,0));}
  // internal fractures give the columns depth
  {Mesh cr=gridMesh(18,18,[](float u,float v){float x=u-.5f,y=v-.5f;return vec3(x,y,.10f*fbm(vec3(x*2.3f,y*2.3f,1),2));});int ocr=S.object({Scene::G(cr,w.mCrack)});Rng q(17);for(int k=0;k<6;k++){float a=PI/3*k+PI/6;vec3 c=HALLC+vec3(std::sin(a),0,-std::cos(a))*(HRC-.62f);for(int i=0;i<8;i++)S.inst(ocr,xfT(c+vec3(q.f(-.05f,.05f),q.f(.7f,4.2f),q.f(-.05f,.05f)))*xfR({0,1,0},q.f(0,6.28f))*xfR({1,0,0},q.f(-.7f,.7f))*xfS(vec3(q.f(.16f,.32f),q.f(.2f,.6f),.3f)),vec4(q.f(),0,0,0));}}
  // ---- umbrella vault: one web sector + ribs, six instances
  Mesh web=cached("vault3",[&]{Mesh m=gridMesh(int(260*D),int(300*D),[&](float a,float b){float u=a*2-1,r=mix(.02f,1.0f,b);float y=vaultY(u,r);float half=r*HRC*.5f;vec3 p(u*half,y,-r*HAP);float brush=.010f*std::sin(p.x*22+3*fbm(p*1.3f,2)*4)*smooth(-.2f,.5f,fbm(p*.9f,2));return p+vec3(0,brush+.03f*fbm(p*1.2f,3),0);});for(auto&f:m.F)std::swap(f[1],f[2]);m.normals();return m;});
  Mesh ribs=cached("ribs5",[&]{Mesh m;auto surf=[](float u,float r){return vec3(u*r*HRC*.5f,vaultY(u,r),-r*HAP);};
      // every rib rides on the inner face of the web, offset along its true normal (the web turns vertical at the wall)
      auto path=[&](float u0,float u1,float r0,float r1){std::vector<vec3> p;for(int i=0;i<=60;i++){float t=i/60.f,r=std::sin(mix(std::asin(r0),std::asin(r1),t)),u=mix(u0,u1,t);float e=.004f,ue=std::fabs(u)>.99f?(u>0?-e:e):e;vec3 q=surf(u,r),du=surf(u+ue,r)-q,dr=surf(u,r-e)-q;vec3 n=normalize(cross(du,dr));vec3 in=vec3(0,VSPR+1.5f,0)-q;if(dot(n,in)<0)n=-n;if(std::fabs(u)<.01f){vec3 f=surf(0,r-e)-q;n=normalize(cross(f,vec3(1,0,0)));if(dot(n,in)<0)n=-n;}p.push_back(q+n*.045f);}return p;};auto prof=[](float s){return [=](float,float th){float c=std::cos(th),sn=std::sin(th);float k=1+.22f*std::cos(3*th);return vec2(.085f*s*c*k,.12f*s*sn*k);};};
      m.append(sweep(path(-1,-1,.05f,1.f),prof(1.25f),int(200*D),20));m.append(sweep(path(0,0,.05f,.9995f),prof(.8f),int(160*D),18));for(int s=-1;s<=1;s+=2){m.append(sweep(path(s*1.f,0,.985f,.48f),prof(.7f),int(140*D),16));m.append(sweep(path(s*1.f,s*.0f,.60f,.30f),prof(.6f),int(100*D),16));}
      {std::vector<vec3> a;const float R=1.35f,cx=R-1,am=std::acos(cx/R),k=4.1f/std::sqrt(R*R-cx*cx);for(int s=1;s>=-1;s-=2)for(int i=0;i<=40;i++){int j=s>0?i:40-i;if(s<0&&i==0)continue;float an=am*j/40;a.push_back({s*(R*std::cos(an)-cx)*(HRC*.5f-.03f),VSPR+k*R*std::sin(an)-.05f,-HAP+.05f});}
       m.append(sweep(a,prof(1.7f),int(420*D),22,false,{0,0,1}));} // wall rib: follows the exact seam between wall and web
      return m;});
  int ov=S.object({Scene::G(web,w.mVault)}),orb=S.object({Scene::G(ribs,w.mFrostIce)});for(int k=0;k<6;k++){Xf x=xfT(HALLC)*xfR({0,1,0},PI/3*k);S.inst(ov,x,vec4(k,0,0,0));S.inst(orb,x,vec4(k,0,0,0));}
  // ---- floor
  {Mesh f;float s=HRC+1.2f;f.P={HALLC+vec3(-s,0,-s),HALLC+vec3(s,0,-s),HALLC+vec3(s,0,s),HALLC+vec3(-s,0,s)};f.F={{0,2,1},{0,3,2}};S.add(f,w.mFloor);}
  // ---- outside: snowfield and a ridge line under the afterglow
  Mesh mt=cached("mount5",[&]{Mesh m=gridMesh(int(1900*D),int(950*D),[&](float a,float b){float th=mix(-1.75f,1.75f,a),r=22*std::pow(30.f,b);float x=std::sin(th)*r,z=-std::cos(th)*r;vec3 q(x*.0060f+z*.0045f,.37f,z*.0060f-x*.0045f);q+=vec3(noise(q*2.1f+vec3(5,.3f,2)),0,noise(q*2.1f+vec3(1,.7f,9)))*.16f;float up=smooth(70,330,r);float gully=ridged(vec3(q.x*7.3f+q.z*3.1f,3.41f,q.z*7.3f-q.x*3.1f)+vec3(2,.2f,6),6),crag=ridged(vec3(q.x*31+q.z*17,1.57f,q.z*31-q.x*17),4);float big=std::pow(sat(.24f+.72f*ridged(q*vec3(1.0f,1,1.0f)+vec3(3,1.03f,7),4)),2.1f)*(.80f+.55f*noise(vec3(x*.004f,2.3f,.4f)));float steep=smooth(.12f,.55f,big);float h=-3.5f+up*(118*big+steep*(10.f*(gully-.55f)+1.7f*(crag-.5f)))+.9f*fbm(vec3(x*.047f+z*.037f,1.4f,z*.047f-x*.037f),4)*(1-up);return vec3(x,h,z);});for(auto&f:m.F)std::swap(f[1],f[2]);m.normals();return m;});
  S.add(mt,w.mMountain);
}
