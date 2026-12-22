// hall.cpp — vaulted snow hall, ice columns, tracery arches, backlit ice-block wall
#include "world.h"
// pointed-barrel vault profile: s in [0,1] from floor-left over apex to floor-right
static vec2 vaultProfile(float s){float side=s<.5f?-1.f:1.f;float t=s<.5f?s*2:(1-s)*2; // 0 floor ->1 apex
  float y,x;const float yS=2.7f,yA=7.9f;float lw=yS,la=6.9f;float d=t*(lw+la);if(d<lw){y=d;x=HALL_X;}else{float a=(d-lw)/la;/*arc centred beyond the axis => pointed*/float R=(HALL_X*HALL_X+(yA-yS)*(yA-yS))/(2*HALL_X);float cx=HALL_X-R;float amax=std::atan2(yA-yS,-cx);float an=a*amax;x=cx+R*std::cos(an);y=yS+R*std::sin(an);}
  return {side*x,y};}
struct Win{float z,hw,ys,h;}; static const Win WN[]={{-5.6f,.85f,1.0f,2.6f},{-2.6f,.85f,1.0f,2.6f},{.4f,.85f,1.0f,2.6f},{3.4f,.85f,1.0f,2.6f}};
// pointed-arch signed distance in (u,v) with springing at v=0, half width a (equilateral-ish)
static float archSD(float u,float v,float a,float k=1.25f){float R=a*k*1.6f;float cx=R-a;u=std::fabs(u);if(v<0)return u-a;return length(vec2(u+cx,v))-R;}
static float brush(vec3 p){ // scalloped, hand-raked snow (ref: benchmark_hall wall): overlapping short curved strokes
  vec3 q=p*vec3(1);float w=fbm(q*.8f,2);float a=std::sin((q.y*34+q.z*9+6*w+2.2f*fbm(q*2.2f+vec3(4),2)*3));float m=smooth(-.5f,.6f,fbm(q*.7f+vec3(9),2));return .0085f*a*std::sqrt(std::fabs(a)+.02f)*m*(.55f+.45f*noise(q*vec3(5,9,5)))+.004f*ridged(q*vec3(6,14,6),2)+.018f*fbm(q*1.6f,3);}
void buildHall(World&w){Scene&S=w.s;float D=gDetail;
  // vault + walls (left wall has real window openings)
  Mesh v=cached("vault4",[&]{int nu=1500*D,nz=1500*D;Mesh m=gridMesh(nu,nz,[&](float s,float t){vec2 p=vaultProfile(s);float z=mix(HALL_ZB-.3f,HALL_ZF,t);vec2 q=vaultProfile(std::min(1.f,s+.002f)),r=vaultProfile(std::max(0.f,s-.002f));vec2 d=q-r;float l=length(d);vec3 n(-d.y/l,d.x/l,0);if(p.y>7.8f&&std::fabs(p.x)<.05f)n=vec3(0,-1,0);if(n.x*p.x>0)n=-n;vec3 P(p.x,p.y,z);
        float rib=0;for(float rz=-7.4f;rz<9;rz+=3.0f){float dz=std::fabs(z-rz);rib=std::max(rib,(1-smooth(.20f,.30f,dz))*.13f+(1-smooth(.09f,.13f,dz))*.07f);}
        float skirt=.35f*std::exp(-p.y*3.2f);return P+n*(brush(P)+rib*smooth(2.2f,2.9f,p.y)+skirt);});
      std::vector<std::array<uint32_t,3>> F;for(auto&f:m.F){vec3 c=(m.P[f[0]]+m.P[f[1]]+m.P[f[2]])/3.f;bool cut=false;if(c.x<-3.5f)for(auto&k:WN)if(c.y>k.ys&&std::max(archSD(c.z-k.z,c.y-(k.ys+k.h-.9f),k.hw),k.ys-c.y)<0)cut=true;if(!cut)F.push_back(f);}m.F=F;return m;});
  S.add(v,w.mSnowWall);
  // window reveals (thick snow tunnels) + frame mouldings
  Mesh rev=cached("reveal3",[&]{Mesh a;for(auto&k:WN){auto ring=[&](float t,float off){ // closed outline of arch opening, param t
          float yt=k.ys+k.h-.9f;float R=(k.hw+off)*2.f;float cx=R-(k.hw+off);float am=std::acos(cx/R);float L1=yt-k.ys+off,L2=R*am;float tot=2*(L1+L2)+2*(k.hw+off);float d=t*tot;float W=k.hw+off;
          if(d<L1)return vec2(W,k.ys-off+d);d-=L1;if(d<L2){float an=d/R;return vec2(R*std::cos(an)-cx,yt+R*std::sin(an));}d-=L2;if(d<L2){float an=am-d/R;return vec2(-(R*std::cos(an)-cx),yt+R*std::sin(an));}d-=L2;if(d<L1)return vec2(-W,yt-d);d-=L1;return vec2(-W+d,k.ys-off);};
        int nu=400*D;static const float pr[][2]={{-1.1f,.0f},{-.02f,.0f},{.05f,.03f},{.10f,.03f},{.10f,.09f},{.055f,.13f},{.055f,.17f},{.085f,.20f},{.03f,.25f},{-.15f,.26f}};int np=10;
        Mesh m=gridMesh(nu,90,[&](float u,float vv){float x=vv*(np-1);int i=std::min(np-2,(int)x);float f=x-i;float dep=mix(pr[i][0],pr[i+1][0],f),off=mix(pr[i][1],pr[i+1][1],f);vec2 q=ring(u,off);vec3 P(-HALL_X+.02f+dep,q.y,k.z+q.x);return P+vec3(1,.3f,.3f)*(.006f*fbm(P*6.f,3));},true);a.append(m);}return a;});
  S.add(rev,w.mSnowWall);
  // back wall : snow wall with a big pointed opening + ice block infill
  const float ow=3.25f,oy=2.1f; // opening half width, springing
  Mesh bw=cached("backwall4",[&]{int nu=900*D,nv=700*D;Mesh m=gridMesh(nu,nv,[&](float s,float t){vec3 P(mix(-5.6f,5.6f,s),mix(-.1f,8.2f,t),HALL_ZB);float d=archSD(P.x,P.y-oy,ow,1.12f);float mold=.12f*(1-smooth(.42f,.50f,d))+.10f*(1-smooth(.18f,.26f,d));P.z+=brush(P)+mold+.3f*std::exp(-P.y*3);return P;});
      std::vector<std::array<uint32_t,3>> F;for(auto&f:m.F){vec3 c=(m.P[f[0]]+m.P[f[1]]+m.P[f[2]])/3.f;if(archSD(c.x,c.y-oy,ow,1.12f)>-.01f)F.push_back(f);}m.F=F;return m;});
  S.add(bw,w.mSnowWall);
  {Mesh r=cached("backreveal3",[&]{float R=ow*1.12f*1.6f,cx=R-ow,am=std::acos(cx/R),L1=oy+.1f,L2=R*am,tot=2*(L1+L2);return gridMesh(700*D,60,[&](float u,float v2){float d=u*tot;vec2 q;if(d<L1)q={ow,-.1f+d};else if(d<L1+L2){float a=(d-L1)/R;q={R*std::cos(a)-cx,oy+R*std::sin(a)};}else if(d<L1+2*L2){float a=am-(d-L1-L2)/R;q={-(R*std::cos(a)-cx),oy+R*std::sin(a)};}else q={-ow,oy-(d-L1-2*L2)};vec3 P(q.x,q.y,HALL_ZB+.25f-v2*1.4f);return P+vec3(1,1,0)*(.012f*fbm(P*4.f,3));});});S.add(r,w.mSnowWall);}
  // backlit ice blocks (each its own bevelled block, running bond)
  {std::vector<int> ob;for(int k=0;k<6;k++){Mesh b=cached("blk3_"+std::to_string(k),[&]{Rng r(k+77);float hx=.40f+.05f*k*.4f;vec3 hh(hx,.148f,.16f);vec3 o(r.f()*50,r.f()*50,r.f()*50);return meshSDF([=](vec3 p){return (sdBox(p,hh,.02f)+.006f*fbm((p+o)*4.f,3)+.0022f*fbm((p+o)*17.f,2))*.8f;},-hh-vec3(.03f),hh+vec3(.03f),.012f/std::max(.5f,D));});ob.push_back(S.object({Scene::G(b,w.mIceBlock)}));}
   Rng r(5);int row=0;for(float y=.1f;y<8;y+=.302f,row++){float x=-3.9f-(row&1)*.41f-r.f()*.1f;while(x<3.9f){int k=r.i(6);float hx=.40f+.05f*k*.4f;x+=hx+.004f;float dd=std::min(archSD(x-hx*.7f,y-oy,ow,1.12f),archSD(x+hx*.7f,y-oy,ow,1.12f));if(dd<.05f)S.inst(ob[k],xfT({x,y,HALL_ZB-.45f+r.f(-.02f,.02f)})*xfR({0,1,0},(r.i(2)?PI:0)+r.f(-.01f,.01f)),vec4(r.f(),r.f(),0,0));x+=hx+.004f;}}}
  // --- column : plinth, clustered shaft with block joints, dentil + egg capital -------------------------------------------------
  auto colSDF=[](vec3 p){float y=p.y;float r=std::sqrt(p.x*p.x+p.z*p.z),a=std::atan2(p.z,p.x);auto sq=[&](float hw,float y0,float y1,float bev){return sdBox(p-vec3(0,(y0+y1)*.5f,0),vec3(hw,(y1-y0)*.5f,hw),bev);};
    float d=sq(.36f,-.05f,.22f,.025f);d=std::min(d,sq(.315f,.20f,.30f,.03f));
    auto tor=[&](float R,float yy,float rr){return length(vec2(r-R,y-yy))-rr;};d=smin(d,tor(.235f,.335f,.045f),.02f);d=smin(d,std::max(r-.225f,std::fabs(y-.36f)-.08f),.03f);d=smin(d,tor(.215f,.43f,.028f),.015f);
    float tw=a+y*.0f;float lob=std::fabs(std::sin(tw*4));float sh=r-(.165f+.030f*std::pow(lob,.7f));float joint=0;for(float yj:{1.02f,1.63f,2.21f})joint=std::max(joint,gauss(y-yj,.006f));sh+=.007f*joint;sh=std::max(sh,std::fabs(y-1.6f)-1.25f);d=smin(d,sh,.03f);
    d=smin(d,tor(.205f,2.78f,.026f),.012f);float bell=r-(.19f+.11f*smooth(2.80f,3.06f,y));float leaf=.018f*std::pow(std::fabs(std::sin(a*4)),.6f)*smooth(2.82f,2.95f,y)*(1-smooth(3.0f,3.06f,y));bell-=leaf;bell=std::max(bell,std::fabs(y-2.93f)-.14f);d=smin(d,bell,.02f);
    float ax=std::max(std::fabs(p.x),std::fabs(p.z)),t=std::fabs(p.x)>std::fabs(p.z)?p.z:p.x;d=std::min(d,sq(.315f,3.05f,3.12f,.012f));float den=sq(.335f,3.115f,3.185f,.008f);den=std::max(den,-(std::max(std::fabs(std::fmod(t+10.f,.056f)-.028f)-.011f,.318f-ax)));d=std::min(d,den);d=std::min(d,sq(.37f,3.18f,3.27f,.018f));
    // hand-carved, slightly melted
    vec3 q=p;return d+.0035f*fbm(q*7.f,3)-.0012f*std::max(0.f,fbm(vec3(q.x*26,q.y*3,q.z*26),2));};
  Mesh col=cached("column4",[&]{return meshSDF([&](vec3 p){return colSDF(p)*.75f;},{-.42f,-.08f,-.42f},{.42f,3.32f,.42f},.0065f/D);});int oc=S.object({Scene::G(col,w.mIce)});
  // tracery arch panel between two columns (along local x, half span a): moulded pointed ring + interlaced strapwork like the reference niche
  auto strap=[&](const std::vector<vec3>&path,float hw,float hd,int nu){return sweep(path,[=](float,float th){float c=std::cos(th),s=std::sin(th);float k=std::pow(std::pow(std::fabs(c),5.f)+std::pow(std::fabs(s),5.f),-.2f);float x=hw*c*k,y=hd*s*k;if(std::fabs(y)>hd*.8f)y*=1-.18f*gauss(x,hw*.35f);return vec2(x,y);},nu,40,false,vec3(0,0,1));};
  const float sp=1.5f-.0f;Mesh tr=cached("tracery5",[&]{Mesh m;float a=1.5f-.36f,y0=3.0f;auto arc=[&](float hw,float k,float z){std::vector<vec3> p;float R=hw*k,cx=R-hw,am=std::acos(cx/R);for(int i=0;i<=24;i++){float an=am*i/24;p.push_back({R*std::cos(an)-cx,R*std::sin(an),z});}for(int i=23;i>=0;i--){float an=am*i/24;p.push_back({-(R*std::cos(an)-cx),R*std::sin(an),z});}return p;};
      m.append(strap(arc(a+.20f,1.75f,0),.105f,.17f,220*D),xfT({0,y0+.27f,0}));m.append(strap(arc(a+.05f,1.75f,.0f),.05f,.11f,220*D),xfT({0,y0+.27f,0}));
      // interlace: two mirrored ribbons that cross, loop and meet in a central ring, alternating over/under
      for(int sgn=-1;sgn<=1;sgn+=2){auto P=[&](std::vector<vec2> q){std::vector<vec3> r;int n=q.size();for(int i=0;i<n;i++)r.push_back({q[i].x*sgn,q[i].y,.045f*std::cos(i*PI/2.f+(sgn>0?0:PI))});return r;};
        m.append(strap(P({{a+.02f,.25f},{a-.10f,.62f},{a-.38f,.98f},{.36f,1.22f},{-.02f,1.18f},{-.26f,.98f},{-.24f,.70f},{0,.56f},{.24f,.70f},{.27f,.98f},{.02f,1.30f},{-.22f,1.52f},{-.10f,1.78f}}),.042f,.036f,260*D),xfT({0,y0+.27f,0}));
        m.append(strap(P({{a+.03f,.02f},{a-.18f,.30f},{a-.45f,.38f},{a-.62f,.20f},{a-.48f,.02f},{a-.28f,.10f},{a-.24f,.40f},{a-.36f,.72f},{.26f,.86f}}),.030f,.028f,200*D),xfT({0,y0+.27f,0}));}
      for(auto&p:m.P){vec3 n(fbm(p*5.f,2),fbm(p*5.f+vec3(9),2),fbm(p*5.f+vec3(4,8,1),2));p+=n*.006f;}m.normals();return m;});int ot=S.object({Scene::G(tr,w.mIce)});
  for(int side=-1;side<=1;side+=2){float X=3.35f*side;Rng r(side+9);for(int i=0;i<5;i++){float z=-7.4f+3.0f*i;S.inst(oc,xfT({X,0,z})*xfR({0,1,0},PI/2*r.i(4)),vec4(r.f(),0,0,0));if(i<4)S.inst(ot,xfT({X,0,z+1.5f})*xfR({0,1,0},PI/2),vec4(r.f(),0,0,0));}}
  // icicles under the arches
  {std::vector<int> ic;for(int k=0;k<5;k++){Mesh m=cached("icicle"+std::to_string(k),[&]{Rng q(k+5);float ph=q.f()*9;std::vector<vec2> pr;int n=46;for(int i=0;i<=n;i++){float t=i/float(n);float r=.115f*std::pow(1-t,.85f)*(1+.16f*std::sin(t*26+ph)*(1-t)+.10f*std::sin(t*47+ph*2))+.012f*(1-t)+(t>.93f?.012f*std::sin((t-.93f)/.07f*PI):0);pr.push_back({std::max(1e-5f,r),-t});}std::reverse(pr.begin(),pr.end());Mesh o=lathe(pr,26);for(auto&p:o.P){float w=1+.18f*noise(vec3(p.x*9,p.y*5,p.z*9)+vec3(ph));p.x*=w;p.z*=w;p.x+=.05f*std::sin(p.y*4+ph)*p.y;}o.normals();return o;});ic.push_back(S.object({Scene::G(m,w.mIceMelt)}));}
   Rng q(91);float hw=1.5f-.36f+.05f,R=hw*1.75f,cx=R-hw;for(int side=-1;side<=1;side+=2)for(int i=0;i<4;i++)for(int k=0;k<34;k++){float u=q.f(-1,1)*hw*.97f;float cl=smooth(-.1f,.4f,noise(vec3(u*3.1f,i*7.f,side*3.f)));if(q.f()>cl*.9f+.05f)continue;float y=3.27f+std::sqrt(std::max(0.f,R*R-sqr(std::fabs(u)+cx)))-.045f;float L=q.f(.05f,.13f)+.22f*cl*q.f()*q.f();S.inst(ic[q.i(5)],xfT({3.35f*side+q.f(-.06f,.06f),y,-7.4f+3.f*i+1.5f+u})*xfR({0,1,0},q.f(0,6.28f))*xfS(vec3(L*.75f+.02f,L,L*.75f+.02f)));}}
  // internal fracture sheets and air bubbles that give the columns depth
  {Mesh cr=gridMesh(18,18,[](float u,float v){float x=u-.5f,y=v-.5f;return vec3(x,y,.10f*fbm(vec3(x*2.3f,y*2.3f,1),2));});int ocr=S.object({Scene::G(cr,w.mCrack)});Rng q(17);for(int side=-1;side<=1;side+=2)for(int i=0;i<5;i++)for(int k=0;k<6;k++){float y=q.f(.6f,2.6f);S.inst(ocr,xfT({3.35f*side+q.f(-.03f,.03f),y,-7.4f+3.f*i+q.f(-.03f,.03f)})*xfR({0,1,0},q.f(0,6.28f))*xfR({1,0,0},q.f(-.7f,.7f))*xfS(vec3(q.f(.10f,.20f),q.f(.10f,.34f),.16f)),vec4(q.f(),0,0,0));}
   Spheres bb;for(int side=-1;side<=1;side+=2)for(int i=0;i<5;i++)for(int st=0;st<9;st++){float a=q.f(0,6.28f),r0=.13f*std::sqrt(q.f()),y=q.f(.5f,2.4f);int n=4+q.i(9);for(int k=0;k<n;k++){y+=q.f(.008f,.035f);if(y>2.7f)break;bb.P.push_back(vec4(3.35f*side+r0*std::cos(a)+q.n()*.004f,y,-7.4f+3.f*i+r0*std::sin(a)+q.n()*.004f,q.f(.0009f,.0032f)));}}S.add(bb,w.mBubble);}
  // wall niches (blind arches in snow, right side) with strapwork — from the reference
  Mesh ni=cached("niche5",[&]{Mesh m;auto arc=[&](float hw,float k,float z,float leg){std::vector<vec3> p;float R=hw*k,cx=R-hw,am=std::acos(cx/R);for(int i=0;i<8;i++)p.push_back({hw,-leg+leg*i/8,z});for(int i=0;i<=24;i++){float an=am*i/24;p.push_back({R*std::cos(an)-cx,R*std::sin(an),z});}for(int i=23;i>=0;i--){float an=am*i/24;p.push_back({-(R*std::cos(an)-cx),R*std::sin(an),z});}for(int i=7;i>=0;i--)p.push_back({-hw,-leg+leg*i/8,z});return p;};
      m.append(strap(arc(.95f,1.7f,0,1.5f),.13f,.12f,260*D));m.append(strap(arc(.74f,1.7f,.0f,1.5f),.05f,.08f,240*D));
      for(int sgn=-1;sgn<=1;sgn+=2){std::vector<vec2> q={{.72f,-.1f},{.62f,.35f},{.36f,.72f},{0,.86f},{-.22f,1.06f},{0,1.26f},{.22f,1.06f},{.0f,.80f},{-.34f,.42f},{-.42f,.0f},{-.2f,-.36f}};std::vector<vec3> r;for(size_t i=0;i<q.size();i++)r.push_back({q[i].x*sgn,q[i].y,.04f*std::cos(i*PI/2.f+(sgn>0?0:PI))});m.append(strap(r,.055f,.05f,260*D));}
      for(int sgn=-1;sgn<=1;sgn+=2){m.append(boxMesh({.95f*sgn,.02f,.03f},{.19f,.075f,.16f},.015f));m.append(boxMesh({.95f*sgn,.12f,.03f},{.22f,.035f,.19f},.012f));for(int k=0;k<11;k++)m.append(boxMesh({.95f*sgn-.165f+.033f*k,.03f,.195f},{.010f,.045f,.014f},.005f));}
      return m;});int on=S.object({Scene::G(ni,w.mSnowWall)});for(float z:{-5.9f,-2.9f,.1f,3.1f})S.inst(on,xfT({HALL_X-.10f,1.75f,z})*xfR({0,1,0},-PI/2));
  // floor : raked snow (chevron comb marks), melts to slush around the puddle
  Mesh fl=cached("floor8",[&]{Mesh m;auto add=[&](float x0,float x1,float z0,float z1,int nx,int nz){m.append(gridMesh(nx,nz,[&](float u,float v){float x=mix(x0,x1,u),z=mix(z1,z0,v);return vec3(x,floorHeight(x,z),z);}));};add(-2.6f,2.6f,-2.2f,3.4f,1900*D,2000*D);add(-5.6f,-2.6f,-9.5f,9.5f,420*D,1500*D);add(2.6f,5.6f,-9.5f,9.5f,420*D,1500*D);add(-2.6f,2.6f,-9.5f,-2.2f,800*D,700*D);add(-2.6f,2.6f,3.4f,9.5f,900*D,1000*D);return m;});
  S.add(fl,w.mSnowFloor);
}
std::vector<std::pair<vec3,float>> gPuddles={{{-.26f,0,.50f},.46f},{{.04f,0,.80f},.36f},{{-.62f,0,.66f},.30f},{{.36f,0,1.02f},.22f},{{-.18f,0,1.14f},.26f},{{-.10f,0,.28f},.26f},{{-.95f,0,.84f},.15f},{{.60f,0,1.24f},.12f}};
float puddleField(float x,float z){float s=0;for(auto&b:gPuddles){float d=length(vec2(x-b.first.x,z-b.first.z))/b.second;s+=std::exp(-1.6f*d*d);}float v=(s-.42f)*.30f;v+=.035f*fbm({x*3.1f,2,z*3.1f},3);return clampf(v,-.5f,.25f);}
float floorHeight(float x,float z){float wet=puddleField(x,z);float dry=1-smooth(-.13f,.0f,wet);float far=smooth(1.2f,2.0f,length(vec2(x+.1f,z-.3f)));
  // comb pattern: bands of fine parallel ridges alternating direction, softly worn
  float band=std::sin(x*1.15f+.6f*fbm({x*.5f,0,z*.5f},2))*1.f;float dir=smooth(-.15f,.15f,band)*2-1;float ph=(z*2*PI/.046f)+dir*x*2*PI/.066f*.55f+2.2f*fbm({x*1.3f,5,z*1.3f},2);float worn=smooth(-.35f,.45f,fbm({x*.9f+3,1,z*.9f},3));float comb=(.5f+.5f*std::sin(ph));comb=.0082f*comb*std::sqrt(comb)*(.25f+.75f*worn)*dry*mix(.5f,1.f,far)*(.8f+.4f*noise({x*9,2,z*9}));
  float h=comb+.012f*fbm({x*1.7f,3,z*1.7f},3)*mix(.4f,1.f,dry)+.0016f*fbm({x*23,8,z*23},3)*dry;
  h+=.010f*gauss(wet+.05f,.035f)*dry; // refrozen rim
  if(std::fabs(x)>2.5f){float cz=std::round((z+7.4f)/3.f)*3.f-7.4f;vec2 q(std::fabs(std::fabs(x)-3.35f)-.36f,std::fabs(z-cz)-.36f);float d=length(vec2(std::max(q.x,0.f),std::max(q.y,0.f)));float n=fbm({x*3.f,9,z*3.f},3);h+=(.075f+.06f*n)*std::exp(-d/(.085f+.04f*n))+.006f*fbm({x*17,4,z*17},3)*std::exp(-d/.2f);} // snow swept against the column plinths
  if(z<-7.4f){float n=fbm({x*1.6f,14,z*1.6f},3);h+=(.16f+.16f*n)*std::exp((-9.15f-z)/(.24f+.12f*n));}
  if(std::fabs(x)>4.2f){float n=fbm({x*1.6f,19,z*1.3f},3);h+=(.10f+.12f*n)*std::exp((std::fabs(x)-5.15f)/(.16f+.1f*n));}
  h-=.040f*smooth(-.05f,.10f,wet); return h+.012f;}
