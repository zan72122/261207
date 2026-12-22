// cliff.cpp — columnar basalt amphitheatre: irregular Voronoi prisms with cross joints, hanging columns above the plunge recess, stepped stubs at the foot
#include "world.h"
float cliffFront(float x){float dx=x-FALL_X;float l=std::max(0.f,-dx-2.2f),r=std::max(0.f,dx-2.2f);return -9.35f+.40f*std::pow(l,1.25f)+.40f*std::pow(r,1.28f)+.35f*noise({x*.55f,2.7f,0})+.12f*noise({x*1.7f,5.1f,0});}
static float cliffTop(float x){float dx=x-FALL_X;float h=FALL_TOP+.02f;float l=smooth(1.9f,3.4f,-dx),r=smooth(1.9f,3.2f,dx);h+=l*(.55f+.5f*noise({x*.9f,0,3})-.35f*std::max(0.f,-dx-3.4f))+r*(.30f-.78f*std::max(0.f,dx-2.9f)+.45f*noise({x*.8f,1,7}));return std::max(h,1.55f+.35f*noise({x*.8f,4,7}));}
std::vector<vec4>& ledgePoints(){static std::vector<vec4> v;return v;}
struct Col{std::vector<vec2> poly;vec2 c;float y0,y1;uint32_t seed;};
static std::vector<Col>& cols(){static std::vector<Col> v;return v;}
// Voronoi cell of site i by half-plane clipping
static std::vector<vec2> cell(const std::vector<vec2>&s,size_t i,float R){vec2 c=s[i];std::vector<vec2> p={{c.x-R,c.y-R},{c.x+R,c.y-R},{c.x+R,c.y+R},{c.x-R,c.y+R}};for(size_t j=0;j<s.size();j++){if(j==i)continue;vec2 d=s[j]-c;float l2=dot(d,d);if(l2>4*R*R)continue;float m=l2*.5f;std::vector<vec2> q;for(size_t k=0;k<p.size();k++){vec2 a=p[k],b=p[(k+1)%p.size()];float da=dot(a-c,d)-m,db=dot(b-c,d)-m;if(da<=0)q.push_back(a);if((da<0)!=(db<0)&&da!=db)q.push_back(a+(b-a)*(da/(da-db)));}p.swap(q);if(p.size()<3)return p;}return p;}
static void addColumn(Mesh&M,const Col&c,float gap,float bev,float segLo,float segHi){Rng r(c.seed);int n=c.poly.size();if(n<3)return;float y=c.y0;vec2 cc(0,0);for(auto&p:c.poly)cc=cc+p*(1.f/n);
  // rounded polygon: every corner becomes three points
  std::vector<vec2> pl;for(int k=0;k<n;k++){vec2 a=c.poly[(k+n-1)%n],b=c.poly[k],d=c.poly[(k+1)%n];vec2 u=a-b,v=d-b;float lu=length(u),lv=length(v);if(lu<1e-4f||lv<1e-4f)continue;float t=std::min(.028f,std::min(lu,lv)*.35f);vec2 p0=b+u*(t/lu),p2=b+v*(t/lv);pl.push_back(p0);pl.push_back((p0+b*2+p2)*.25f);pl.push_back(p2);}
  n=pl.size();float Rm=0;for(auto&p:pl)Rm+=length(p-cc)/n;
  float tone=r.f();while(y<c.y1-.02f){float L=std::min(r.f()<.30f?r.f(segLo,segLo*2.f):r.f(segLo*2.f,segHi),c.y1-y);if(c.y1-y-L<segLo*.4f)L=c.y1-y;vec2 off(r.f(-1,1)*.012f,r.f(-1,1)*.012f);float sc=1-r.f(0,.035f),rot=r.f(-.02f,.02f);float tx=r.f(-.03f,.03f),tz=r.f(-.03f,.03f);
    uint32_t o=M.P.size();float ys[6]={y+.004f,y+bev*.35f,y+bev,y+L-bev,y+L-bev*.35f,y+L-.002f};float in[6]={bev*1.1f,bev*.35f,0,0,bev*.35f,bev*1.1f};
    for(int k=0;k<6;k++)for(int j=0;j<n;j++){vec2 d=pl[j]-cc;float l=length(d);float rr=l*sc-gap-in[k];vec2 e=d*(rr/l);vec2 q(e.x*std::cos(rot)-e.y*std::sin(rot),e.x*std::sin(rot)+e.y*std::cos(rot));float yy=ys[k]+(k>=3?(tx*q.x+tz*q.y):0);M.P.push_back({cc.x+off.x+q.x,yy,cc.y+off.y+q.y});M.UV.push_back({k>=4&&y+L>c.y1-.02f?1.f:0.f,tone});}
    for(int k=0;k<5;k++)for(int j=0;j<n;j++){int j1=(j+1)%n;M.quad(o+k*n+j,o+(k+1)*n+j,o+(k+1)*n+j1,o+k*n+j1);}
    for(int e=0;e<2;e++){uint32_t ce=M.P.size();float yy=e?y+L+.004f:y;M.P.push_back({cc.x+off.x,yy,cc.y+off.y});M.UV.push_back({e&&y+L>c.y1-.02f?1.f:0.f,tone});int k=e?5:0;for(int j=0;j<n;j++){int j1=(j+1)%n;if(e)M.F.push_back({ce,o+k*n+j1,o+k*n+j});else M.F.push_back({ce,o+k*n+j,o+k*n+j1});}}
    y+=L;}
  Rng q(c.seed+9);if(c.y1<FALL_TOP+1.8f)for(int k=0;k<(int)(26*Rm*Rm/.04f);k++){vec2 d=uniDisk({q.f(),q.f()})*(Rm*.80f);ledgePoints().push_back({cc.x+d.x,c.y1+.002f,cc.y+d.y,1});}}
float rockTop(float x,float z){float b=-9;for(auto&c:cols()){bool in=true;int n=c.poly.size();for(int k=0;k<n&&in;k++){vec2 a=c.poly[k],d=c.poly[(k+1)%n]-a,e=vec2(x,z)-a;if(d.x*e.y-d.y*e.x<0)in=false;}if(in&&c.y0<.1f)b=std::max(b,c.y1);}return b;}
void buildCliff(World&w){Rng r(71);auto&C=cols();
  auto region=[&](float x0,float x1,float z0,float z1,float pitch,const std::function<bool(vec2,Rng&,Col&)>&f){std::vector<vec2> s;int i=0;for(float z=z0;z<z1;z+=pitch*.87f,i++)for(float x=x0+(i&1?pitch*.5f:0);x<x1;x+=pitch)s.push_back({x+r.f(-.27f,.27f)*pitch,z+r.f(-.27f,.27f)*pitch});for(size_t k=0;k<s.size();k++){Col c;c.c=s[k];c.seed=r.next();if(!f(s[k],r,c))continue;c.poly=cell(s,k,pitch*1.3f);if(c.poly.size()>2)C.push_back(c);}};
  region(-10.5f,10.5f,-11.5f,-1.2f,.335f,[&](vec2 p,Rng&r,Col&c){float x=p.x,z=p.y,u=z-cliffFront(x);if(u<-1.7f||u>1.7f)return false;float dx=x-FALL_X;float inF=1-smooth(FALL_W*.5f-.1f,FALL_W*.5f+.35f,std::fabs(dx));float T=cliffTop(x)+r.f(-.16f,.16f)*(1-inF);c.y0=-1.2f;
      if(u<.0f){c.y1=T;if(inF>.5f&&u>-.95f){c.y0=T-r.f(.7f,1.6f)-1.1f*std::fabs(noise({x*1.6f,z,4}));c.y1=T;}return true;}
      if(inF>.5f&&u<.42f){c.y0=T-r.f(.35f,1.25f);c.y1=T;return true;} // hanging lip
      float hang=noise({x*.7f,9,z*.5f});if(inF<.1f&&u<.45f&&hang>.05f){c.y1=T-r.f(0,.5f);c.y0=r.f(.9f,2.6f);if(c.y1-c.y0<1.1f)c.y0=-1.2f;return true;}
      float k=sat(u/1.5f);float h=(inF>.3f)?r.f(-.25f,.12f)*(1-k):(2.9f*std::pow(1-k,2.6f)*r.f(.45f,1.1f)+.55f*(1-k)*r.f(0,1.f)-.06f);if(h<-.05f)return false;c.y1=h;return true;});
  Mesh M;for(auto&c:C)addColumn(M,c,.006f,.014f,.22f,2.3f);
  // foreground stubs: a small causeway at the left and right edges of the pool
  size_t n0=C.size();region(-3.2f,-1.15f,-.3f,2.6f,.21f,[&](vec2 p,Rng&r,Col&c){float d=length(vec2((p.x+2.30f)*1.0f,(p.y-1.05f)*.72f));float h=.34f*(1-d/.80f)+r.f(-.05f,.05f);if(h<.02f)return false;c.y0=-1.f;c.y1=std::min(h,.42f);return true;});
  region(1.2f,3.6f,-1.9f,1.9f,.23f,[&](vec2 p,Rng&r,Col&c){float d=length(vec2((p.x-2.45f)*1.05f,(p.y+.55f)*.62f));float h=.50f*(1-d/.90f)+r.f(-.07f,.07f);if(h<.02f)return false;c.y0=-1.f;c.y1=std::min(h,.60f);return true;});
  for(size_t i=n0;i<C.size();i++)addColumn(M,C[i],.004f,.013f,.07f,.34f);
  M.normals();
  // flat-ish shading: split normals by crease angle would need duplicated vertices; bevel rings already carry the turn
  Material m;m.name="basalt";m.eval=[](const Hit&h,Surf&s){vec3 p=h.p;float n1=fbm(p*1.3f,4),n2=fbm(p*vec3(9,3.2f,9),4),n3=fbm(p*34.f,3);float wet=std::exp(-sqr(std::max(0.f,std::fabs(p.x-FALL_X)-2.f)/.9f))*smooth(-6.f,-8.f,p.z);wet=std::max(wet,1-smooth(.0f,.16f,p.y+.05f*n2));
      vec3 c=mix(oklch(.40f,.036f,292),oklch(.60f,.040f,268),sat(.45f+.55f*n1+.30f*n2+.18f*n3+.42f*(h.uv.y-.5f)));c=mix(c,oklch(.72f,.050f,62),.38f*smooth(.30f,.62f,fbm(p*2.6f+vec3(31),4)));
      float li=worley(p*8.f+vec3(.6f*n2)).f1;c=mix(c,oklch(.82f,.045f,135),.55f*smooth(.30f,.18f,li+.22f*n3)*smooth(.05f,.35f,fbm(p*1.1f+vec3(9),3)));
      float up=h.ns.y;float n4=fbm(p*3.f+vec3(4),4);float ms=smooth(.25f,.75f,up+.55f*n4+.25f*n3)*sat(h.uv.x*1.4f);float drip=smooth(.10f,.42f,fbm(p*vec3(5.5f,.8f,5.5f)+vec3(17),4)+.25f*n4)*(1-smooth(.2f,.7f,std::fabs(up)));ms=std::max(ms,.62f*drip*smooth(-.25f,.35f,fbm(p*.7f+vec3(3),2)));ms*=smooth(-.02f,.10f,p.y);vec3 mc=mix(oklch(.52f,.115f,132),oklch(.74f,.135f,118),sat(.5f+.9f*fbm(p*14.f,3)));c=mix(c,mc,ms*.92f);
      c=mix(c,c*vec3(.50f,.50f,.56f),wet*.75f*(1-ms));s.base=c;s.rough=mix(mix(.62f,.20f,wet),.9f,ms);s.spec=mix(1.f,.3f,ms);s.coat=.9f*wet*(1-ms);s.coatRough=.09f;s.coatIor=1.33f;
      s.sheen=oklch(.80f,.10f,120)*(.22f*ms);s.n=bump(h.ns,p,std::max(.0012f,h.pix*.7f),[&](vec3 q){float st=fbm(vec3(q.x*2.f,q.y*26.f,q.z*2.f),3);float r=.0045f*st*(1-ms)+.010f*fbm(q*vec3(7,2.4f,7),3)+.0035f*fbm(q*28.f,3);if(h.pix<.004f)r+=.0011f*fbm(q*110.f,2);return r*(1+.7f*ms);});};
  w.mRock=w.s.mat(m);printf("basalt: %zu columns, %zu tris, %zu ledge points\n",C.size(),M.F.size(),ledgePoints().size());w.s.add(M,w.mRock);
}
