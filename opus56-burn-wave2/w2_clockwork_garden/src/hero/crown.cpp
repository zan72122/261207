// crown.cpp — gear tiara: a train of real involute gears standing on a milled band (each meshes with its neighbour), jewelled hubs; and the winding key in her palm
#include "hworld.h"
#include "crown.h"
#include "bodysdf.h"
#include "../mech.h"
const float VINE_TH=50*PI/180; // the raised palm lies below this direction of the ring (front-left of her head)
CrownFrame crownFrame(Human&H){H.solve();Xf hd=H.world*H.B[H.b("head")].G;extern vec3 gHeadShift;Xf L=xfT(vec3(0,7.55f,.36f)-gHeadShift)*xfR({1,0,0},-7*PI/180)*xfS(10.f);CrownFrame c;c.X=hd*L;c.I=xfInv(c.X);return c;}
vec3 vineTipLocal(){float r=.180f;return {r*std::sin(VINE_TH),.02f,r*std::cos(VINE_TH)};}
static Mesh gemDrop(float r,float h){Mesh m;const int n=10;auto P=[&](float R,float y,float i){float a=2*PI*i/n;return vec3(R*std::cos(a),y,R*std::sin(a));};auto tri=[&](vec3 a,vec3 b,vec3 c){vec3 k=cross(b-a,c-a);if(dot(k,(a+b+c))<0){std::swap(b,c);k=-k;}k=normalize(k);uint32_t o=m.P.size();for(vec3 v:{a,b,c}){m.P.push_back(v);m.N.push_back(k);}m.F.push_back({o,o+1,o+2});};for(int i=0;i<n;i++){vec3 t0=P(r*.58f,h*.40f,i),t1=P(r*.58f,h*.40f,i+1),g0=P(r,0,i+.5f),g1=P(r,0,i+1.5f),b(0,-h*.55f,0);tri({0,h*.40f,0},t0,t1);tri(t0,t1,g0);tri(t1,g0,g1);tri(g0,g1,b);}return m;}
void buildCrown(HeroWorld&w){Scene&S=w.s;Human&H=princess().H;CrownFrame cf=crownFrame(H);const VoxSDF&F=bodyField();
  // hair surface seen from the crown axis: radius where the scalp distance reaches the hair thickness
  const int NT=96;std::vector<float> R(NT);const float lift=.0205f;auto surf=[&](float th,float y){float r=.17f;for(int k=0;k<200&&r>.05f;k++){float d=F(cf.X.pt({std::sin(th)*r,y,std::cos(th)*r}))-lift;if(d<.0004f)break;r-=std::max(.0004f,d*.7f);}return r;};
  for(int i=0;i<NT;i++)R[i]=std::max(surf(2*PI*i/NT,0),surf(2*PI*i/NT,-.008f));for(auto&r:R)r=smax(r,.0735f,.012f);for(int it=0;it<6;it++){auto q=R;for(int i=0;i<NT;i++)R[i]=.25f*q[(i+NT-1)%NT]+.5f*q[i]+.25f*q[(i+1)%NT];}
  auto ring=[&](float th){float a=fract(th/(2*PI))*NT;int i=(int)a%NT;return mix(R[i],R[(i+1)%NT],a-(int)a)+.0008f;};auto at=[&](float th,float y,float out=0){float r=ring(th)+out;return cf.X.pt({std::sin(th)*r,y,std::cos(th)*r});};
  int gold=w.M("gold"),pearl=w.M("pearl"),rose=w.M("rose");const vec3 up=normalize(cf.X.vec({0,1,0}));const float sc=length(cf.X.vec({0,1,0}));(void)sc;
  // band: two rails and a coin-edged strip between them
  Mesh g;for(float y:{-.0062f,.0042f}){std::vector<vec3> c;for(int i=0;i<200;i++)c.push_back(at(2*PI*i/200,y,.0010f));g.append(sweep(c,[](float,float a){return vec2(.0013f*std::cos(a),.0013f*std::sin(a));},400,10,true,up));}
  g.append(gridMesh(1400,6,[&](float u,float v){float th=2*PI*u;float mill=.00042f*(.5f+.5f*std::cos(u*2*PI*280));return at(th,mix(-.0058f,.0038f,v),.0004f+mill);},true));
  S.add(g,gold);
  // the gear train: pitch line in the unrolled ring; every gear rests on the band, the crest rises towards the front
  struct T{int z;float th,y,phi;int look;};std::vector<T> tr;const float m=.00092f;const int zs[]={34,20,26,16,20,15,16};double phi0=.0;tr.push_back({zs[0],0,m*(zs[0]*.5f+1)+.0050f,(float)phi0,0});
  for(int sd:{-1,1}){T a=tr[0];float s=0;for(int k=1;k<7;k++){T b;b.z=zs[k];b.look=k&1;b.y=m*(b.z*.5f+1)+.0050f+(k==1?.0062f:k==2?.0008f:0);float C=m*(a.z+b.z)*.5f,dy=b.y-a.y,ds=std::sqrt(std::max(0.f,C*C-dy*dy));float rr=ring(a.th)+.0016f;b.th=a.th+sd*2*std::asin(ds*.5f/rr)*1.0f;s+=ds;/* angles are measured from her left (+s) towards up, seen from outside */double al=std::atan2(dy,sd*ds);double f1=(al-a.phi)*a.z/(2*PI);b.phi=(float)(al+PI-(.5-f1)*2*PI/b.z);tr.push_back(b);a=b;}}
  Mesh gem=gemDrop(.0031f,.0036f),gemB=gemDrop(.0050f,.0062f);int oG=S.object({Scene::G(gem,rose)}),oB=S.object({Scene::G(gemB,rose)});Spheres pr;Mesh st;
  for(auto&t:tr){GearStyle gs;gs.body=t.z>30?3:t.z>19?2:1;gs.arms=t.z>30?8:5;gs.rim=1.7f;gs.lod=1;Mesh q=gearMesh(Tooth(t.z,m),.0030f,gs,1);vec3 o=at(t.th,t.y,.0014f),n=normalize(cf.X.vec({std::sin(t.th),0,std::cos(t.th)})),x=normalize(cross(up,n));/* x: her left */vec3 Y=normalize(cross(n,x));Xf X=xfBasis(x,n,-Y,o)*xfR({0,1,0},t.phi);S.add([&]{Mesh z;z.append(q,X);return z;}(),w.M(t.look?"gearRose":"gearBrass"));S.inst(t.z>30?oB:oG,xfAlign(o+n*.0030f,n,1.f,0));st.append(sweep({at(t.th,-.001f,.0004f),at(t.th,t.y*.5f,.0002f),at(t.th,t.y,.0002f)},[](float,float a){return vec2(.0011f*std::cos(a),.0011f*std::sin(a));},8,8));}
  // pearls along the band; a finial of three pearls and a drop above the centre gear
  for(int i=0;i<64;i++){float th=2*PI*(i+.5f)/64;pr.P.push_back(vec4(at(th,-.0010f,.0016f),i%2?.0013f:.0018f));}{float y=tr[0].y+m*18.5f;for(int k=0;k<3;k++)pr.P.push_back(vec4(at(0,y+.0022f+.0043f*k,.0014f),.0024f-.0005f*k));for(int sd:{-1,1})pr.P.push_back(vec4(at(sd*.047f,y+.0004f,.0014f),.0017f));}
  S.add(st,gold);S.add(pr,pearl);
  // ---- the winding key of the garden (a model of the great one) lying in her open palm
  {vec3 pal=palmPoint();vec3 pn=normalize(vec3(-.10f,.94f,.22f)),fd=normalize(vec3(.30f,.10f,.95f));fd=normalize(fd-pn*dot(fd,pn));vec3 sd=cross(fd,pn);vec3 ax=normalize(sd*.86f+fd*.42f+pn*.10f);vec3 nz=normalize(pn-ax*dot(pn,ax)),bx=cross(nz,ax);Mesh k;auto rod=[&](vec3 a,vec3 b,float r0,float r1){k.append(sweep({a,mix(a,b,.33f),mix(a,b,.67f),b},[=](float u,float an){float r=mix(r0,r1,u);return vec2(r*std::cos(an),r*std::sin(an));},12,20));};
    rod({0,-.040f,0},{0,.012f,0},.0026f,.0026f);rod({0,-.0405f,0},{0,-.030f,0},.0044f,.0044f);for(float y:{-.029f,.004f,.011f})rod({0,y-.0014f,0},{0,y+.0014f,0},.0042f,.0042f);
    GearStyle gs;gs.body=6;gs.rim=1.5f;gs.lod=1;for(int s2:{-1,1}){Mesh b=gearMesh(Tooth(18,.00125),.0034f,gs,1);k.append(b,xfT({s2*.0118f,.0235f,0})*xfR({1,0,0},PI/2));}{Mesh b=gearMesh(Tooth(14,.00105),.0034f,gs,1);k.append(b,xfT({0,.0405f,0})*xfR({1,0,0},PI/2));}k.append(sweep({{-.0020f,.012f,0},{0,.022f,0},{.0f,.034f,0}},[](float,float a){return vec2(.0022f*std::cos(a),.0022f*std::sin(a));},10,12));
    for(auto&v:k.A)v.x=std::max(v.x,.2f);k.A.assign(k.P.size(),vec4(.3f,1,2,1));Xf X=xfBasis(bx,ax,nz,pal+pn*.030f);/* let it sink until it touches the skin */std::vector<vec3> pt;for(size_t i=0;i<k.P.size();i+=7)pt.push_back(X.pt(k.P[i]));float drop=0;for(int it=0;it<60;it++){float d=1e9f;for(auto&p:pt)d=std::min(d,F(p-pn*drop));if(d<.0004f||drop>.05f)break;drop+=std::max(.0003f,d*.6f);}printf("key rests %.1f mm below its start\n",drop*1000);S.add([&]{Mesh z;z.append(k,xfT(pn*-drop)*X);return z;}(),w.M("gearBrass"));S.inst(oB,xfAlign(X.pt({0,.0235f,.0030f})-pn*drop,nz,.62f,0));}
}
