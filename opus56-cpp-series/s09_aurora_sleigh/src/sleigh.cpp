// sleigh.cpp — rococo swell-body cutter: lacquered hull, carved gilt scrolls, scroll runners, tufted velvet, pierced lantern on a crook
#include "sleigh.h"
using namespace sleigh;
static Mesh tube(const std::vector<vec3>&p,const std::function<float(float)>&r,int nu,int nv=12,float flat=1){return sweep(p,[=](float t,float th){float R=r(t);return vec2(R*std::cos(th),R*flat*std::sin(th));},nu,nv);}
// acanthus leaf: curled, lobed, with a raised midrib. local: x along, y up (off the surface), z across
static Mesh leaf(float lobes,float curl){return gridMesh(10,22,[=](float u,float v){float x=u*2-1;float w=.30f*std::pow(std::sin(PI*std::pow(mix(.04f,.985f,v),.70f)),.8f)*(1+.22f*std::sin(v*lobes*2*PI)*(1-v));float side=x*w;float up=.10f*std::sin(PI*v)*(1-.55f*x*x)+.030f*std::cos(x*PI*3)*(1-v)+.02f;float cx=v,cy=up;float a=curl*v*v;return vec3(cx*std::cos(a*.5f),cy+cx*std::sin(a)*.35f,side+.10f*std::sin(v*2.2f)*v);});}
struct Filigree{ Mesh gold; float sx; Mesh lf[2];
  vec3 S(float z,float y,float o){return sideP(sx,z,y,o);}
  void leafAt(vec2 p,float ang,float sc,float side,int k){if(sc<.012f)return;vec3 P=S(p.x,p.y,.0015f),X=normalize(S(p.x+std::cos(ang)*.004f,p.y+std::sin(ang)*.004f,.0015f)-P),N=sideN(sx,p.x,p.y);X=normalize(X-N*dot(X,N));vec3 Z=cross(X,N)*side;gold.append(lf[k],xfBasis(X*sc,N*sc,Z*sc,P));}
  bool inside(vec2 p,float m){float th=0;(void)th;if(p.y<Y0+.055f+m)return false;float a=p.x>ZC?haf(p.y):hab(p.y);float s=sat(std::pow(std::fabs((p.x-ZC)/a),EXP/2));if(s>.90f)return false;float t=topY(std::asin(p.x>ZC?s:-s));return p.y<t-.040f-m;}
  void scroll(vec2 p,float ang,float turn,float R,float r0,int depth){ // spiral: radius shrinks from R to ~.16R over 1.6 turns, throwing leaves outward
    std::vector<vec3> path;std::vector<vec2> q;std::vector<float> an;float s=0,L=0;float rad=R;const float ds=.004f;float tot=0;while(tot<2*PI*1.55f&&s<1.2f){rad=R*std::pow(.115f,tot/(2*PI*1.55f));q.push_back(p);an.push_back(ang);p=p+vec2(std::cos(ang),std::sin(ang))*ds;ang+=turn*ds/rad;tot+=ds/rad;s+=ds;}L=s;for(size_t i=0;i<q.size();i+=2)path.push_back(S(q[i].x,q[i].y,r0*.55f));if(path.size()<4)return;gold.append(tube(path,[=](float t){return r0*(1-.45f*t)*(.55f+.45f*smooth(0,.10f,t));},path.size()*2,10,.85f));
    {vec3 e=path.back();Mesh b=lathe({{1e-4f,-1},{.7f,-.7f},{1,0},{.7f,.7f},{1e-4f,1}},14);vec3 n=sideN(sx,q.back().x,q.back().y);gold.append(b,xfAlign(e+n*r0*.4f,n,r0*1.9f,0));}
    int N=q.size();int nl=6;for(int k=0;k<nl;k++){int i=N*(.10f+.70f*k/float(nl));float loc=R*std::pow(.115f,(k/float(nl))*.7f+.06f);leafAt(q[i],an[i]-turn*.55f,loc*.78f,-turn,k&1);}
    if(depth>0){int i=N*.16f;scroll(q[i],an[i]-turn*.35f,-turn,R*.62f,r0*.8f,depth-1);i=N*.42f;if(depth>1)scroll(q[i],an[i]-turn*.5f,-turn,R*.42f,r0*.68f,depth-2);}}
};
void buildSleigh(World&w){Scene&S=w.s;
  // ---- lacquer: aubergine-blue base, fine metallic flake, mirror clearcoat, painted gold lines that follow the sheer
  Material lac;lac.name="lacquer";lac.eval=[](const Hit&h,Surf&s){float y=h.A.x,dt=h.A.y;vec3 c=mix(oklch(.43f,.150f,304),oklch(.33f,.130f,288),smooth(.35f,.95f,y));c*=1+.10f*fbm(h.po*7.f,3);s.base=c;s.rough=.42f;s.spec=1;s.coat=1;s.coatRough=.045f;s.coatIor=1.62f;
    if(h.pix<.003f){vec3 q=h.po*2100.f;vec3 id=hash3((int)std::floor(q.x),(int)std::floor(q.y),(int)std::floor(q.z));if(id.x<.10f){s.base=mix(s.base,oklch(.62f,.13f,290),.55f);}}
    float ln=1e9f;ln=std::min(std::fabs(dt-.036f)-.0016f,std::fabs(dt-.0435f)-.0006f);float ln2=std::min(std::fabs(y-(Y0+.040f))-.0016f,std::fabs(y-(Y0+.048f))-.0006f);ln=std::min(ln,ln2);float g=smooth(h.pix*.6f+.0002f,-h.pix*.3f,ln);if(g>.02f){s.base=mix(s.base,oklch(.80f,.115f,82),g);s.metal=.9f*g;s.rough=mix(s.rough,.3f,g);}
    // gold-leaf stars inlaid under the lacquer: many small ones, a few large, thinning out towards the scrollwork
    if(h.A.y<5){float best=0;for(int L=0;L<3;L++){float cs=L==0?.135f:(L==1?.062f:.031f);vec2 q(h.A.z/cs+L*7.3f,y/cs+L*3.1f);int cx=(int)std::floor(q.x),cy=(int)std::floor(q.y);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 id=hash3(cx+i,cy+j,L*17+5);float dens=(L==0?.42f:L==1?.40f:.46f)*smooth(.30f,.62f,y);if(id.z>dens)continue;vec2 c(cx+i+.2f+.6f*id.x,cy+j+.2f+.6f*id.y);vec2 d=(q-c)*cs;float R=(L==0?.0175f:L==1?.0078f:.0030f)*(.75f+.5f*id.x);float r=length(d);if(r>R*1.2f)continue;float k=2*PI/(L==0?8:5),a=std::atan2(d.y,d.x)+id.y*6.28f*(L>0)+PI/2;float ti=std::round(a/k);a=std::fabs(a-k*ti);float RR=(L==0&&(((int)ti)&1))?R*.58f:R;float in=.34f*R;vec2 z(r*std::cos(a),r*std::sin(a)),T(RR,0),V(in*std::cos(k/2),in*std::sin(k/2));vec2 e=V-T,w=z-T;float s_=(e.y*w.x-e.x*w.y)/length(e);best=std::max(best,smooth(h.pix*.6f+.0001f,-h.pix*.4f-.0001f,L==2?r-R:s_));}}
      best*=smooth(.045f,.060f,dt);if(best>.01f){s.base=mix(s.base,oklch(.88f,.105f,86),best);s.metal=std::max(s.metal,.35f*best);s.rough=mix(s.rough,.40f,best);}}
    // hoarfrost creeping up from the keel
    float fz=smooth(.02f,.30f,.62f*smooth(.56f,.30f,y)+.55f*fbm(h.po*9.f,4)-.42f);if(fz>.01f){fz*=.85f;s.base=mix(s.base,oklch(.86f,.022f,240),fz);s.rough=mix(s.rough,.8f,fz);s.coat*=1-fz;s.metal*=1-fz;s.n=bump(h.ns,h.po,std::max(.0008f,h.pix),[](vec3 q){return .0011f*fbm(q*260.f,2);});}
    };int mLac=S.mat(lac);
  Material vel;vel.name="velvetSeat";vel.eval=[](const Hit&h,Surf&s){s.base=oklch(.46f,.150f,8)*(1+.12f*fbm(h.po*40.f,2));s.rough=.85f;s.spec=.15f;s.sheen=oklch(.80f,.11f,5)*.85f;s.sheenRough=.28f;s.n=bump(h.ns,h.po,.0015f,[](vec3 q){return .00022f*fbm(q*160.f,2);});};int mVel=S.mat(vel);
  Material stl;stl.name="steel";stl.eval=[](const Hit&h,Surf&s){s.base=oklch(.78f,.020f,250);s.metal=1;s.rough=.20f+.08f*fbm(h.po*vec3(90,90,6),2);float f=smooth(.1f,.6f,h.ns.y+.9f*fbm(h.po*22.f,3))*.8f;s.base=mix(s.base,oklch(.90f,.018f,240),f);s.metal=1-f;s.rough=mix(s.rough,.7f,f);};int mStl=S.mat(stl);
  // ---- hull, outer and inner skin
  // arc length round the shell, so the diamond tufting keeps its size through the tight curve of the back
  std::vector<float> al(721,0.f);for(int i=1;i<=720;i++)al[i]=al[i-1]+length(hull(PI*i/360-PI/2,SEAT+.25f)-hull(PI*(i-1)/360-PI/2,SEAT+.25f));auto arc=[&](float th){float t=(th+PI/2)/(2*PI);t-=std::floor(t);float s=std::min(t,1-t)*720;int i=std::min(719,(int)s);float r=mix(al[i],al[i+1],s-i);return t<.5f?r:-r;};
  for(int in=0;in<2;in++){const int NT=in?1800:720,NV=in?260:90;Mesh m;for(int j=0;j<=NV;j++)for(int i=0;i<NT;i++){float th=2*PI*i/NT;float v=j/float(NV);float ty=topY(th);float y=mix(Y0,ty,v);vec3 p=hull(th,y),n=hullN(th,y);if(in){float tuft=0;if(y>SEAT){float a=arc(th)*21.f,b=(y-SEAT)*19.f;float d=std::fabs(std::sin(a+b))*std::fabs(std::sin(a-b));tuft=.030f*std::sqrt(std::max(0.f,std::sqrt(d*d+.0025f)-.05f)/.9512f)*smooth(0,.05f,ty-y)*smooth(SEAT,SEAT+.03f,y);}p-=n*(.020f+tuft);}m.P.push_back(p);m.UV.push_back({th/(2*PI),v});m.A.push_back({y,ty-y,arc(th),0});}
    for(int j=0;j<NV;j++)for(int i=0;i<NT;i++){int i1=(i+1)%NT;m.quad(j*NT+i,j*NT+i1,(j+1)*NT+i1,(j+1)*NT+i);}
    if(!in){uint32_t o=m.P.size();const int R=8;for(int j=1;j<=R;j++)for(int i=0;i<NT;i++){float k=1-j/float(R);vec3 p=hull(2*PI*i/NT,Y0);p=vec3(p.x*k,Y0-.035f*(1-k*k),ZC+(p.z-ZC)*k);m.P.push_back(p);m.UV.push_back({0,0});m.A.push_back({Y0,9,0,0});}for(int j=0;j<R;j++)for(int i=0;i<NT;i++){int i1=(i+1)%NT;uint32_t a=j?o+(j-1)*NT:0,b=o+j*NT;m.quad(a+i,b+i,b+i1,a+i1);}}
    m.normals();S.add(m,in?mVel:mLac);}
  Mesh G; // everything gilt goes in one mesh
  {std::vector<vec3> rim,r2;for(int i=0;i<360;i++){float th=2*PI*i/360,y=topY(th);vec3 n=hullN(th,y-.004f);rim.push_back(hull(th,y)-n*.010f);r2.push_back(hull(th,y-.020f)+n*.003f);}G.append(sweep(rim,[](float,float th){return vec2(.0165f*std::cos(th),.0145f*std::sin(th));},900,16,true));G.append(sweep(r2,[](float t,float th){float R=.0062f*(1+.28f*std::sin(t*2*PI*230));return vec2(R*std::cos(th),R*std::sin(th));},2800,10,true));
   std::vector<vec3> b;for(int i=0;i<240;i++){float th=2*PI*i/240;b.push_back(hull(th,Y0+.010f)+hullN(th,Y0+.02f)*.004f);}G.append(sweep(b,[](float t,float th){float R=.0100f*(1+.20f*std::sin(t*2*PI*150));return vec2(R*std::cos(th),R*std::sin(th));},2000,10,true));}
  for(int sg=-1;sg<=1;sg+=2){Filigree F;F.sx=sg;F.lf[0]=leaf(3,.9f);F.lf[1]=leaf(2,1.5f);
    F.scroll({.02f,.375f},.62f,1,.120f,.0072f,2);F.scroll({-.02f,.375f},PI-.62f,-1,.120f,.0072f,2);          // paired scrolls springing from the middle
    F.scroll({.34f,.44f},.55f,-1,.105f,.0082f,2);F.scroll({.50f,.66f},1.15f,1,.115f,.0085f,2);F.scroll({.46f,.60f},2.35f,-1,.080f,.0070f,1);F.scroll({.60f,.90f},1.75f,1,.060f,.0062f,1);F.scroll({-.46f,.45f},PI-.70f,1,.125f,.0068f,2);            // front and rear quarters
    F.scroll({.64f,.60f},1.05f,1,.080f,.0055f,1);F.scroll({-.70f,.70f},PI-1.25f,-1,.095f,.0058f,1);
    for(int k=-1;k<=1;k++)F.leafAt({k*.030f,.385f},PI/2-k*.55f,.115f-.02f*std::abs(k),k<0?-1:1,0);
    G.append(F.gold);}
  // front mascot: gilt shell on the dash, rolled volutes at both corners
  {float th=PI/2;for(int k=-4;k<=4;k++){float a=th+k*.075f,y=topY(a)-.055f;vec3 p=hull(a,y),n=hullN(a,y);vec3 up=normalize(vec3(-std::sin(k*.22f),1,0));vec3 X=normalize(up-n*dot(up,n));Mesh l=leaf(1,1.8f);float s=.150f*(1-.05f*std::abs(k));vec3 c=hull(th+k*.018f,y-.10f);G.append(l,xfBasis(X*s,n*s,cross(X,n)*s*.55f,c+n*.004f));}}
  // ---- runners: long, thin, ending in a big volute under the lantern; stanchions with C-scrolls
  Mesh St;for(int sg=-1;sg<=1;sg+=2){float x=sg*.355f;std::vector<vec3> p;p.push_back({x,.115f,-1.33f});p.push_back({x,.050f,-1.22f});p.push_back({x,.021f,-1.08f});for(int i=0;i<=9;i++)p.push_back({x,.0145f,-.95f+i*.20f});float cz=1.02f,cy=.36f;for(int i=1;i<=30;i++){float t=i/30.f;float a=-PI/2+t*2*PI*1.18f;float R=.345f*std::pow(.24f,std::max(0.f,(t-.20f)/.80f));float k=smooth(.20f,.9f,t);p.push_back({x,mix(cy,cy+.10f,k)+R*std::sin(a),mix(cz,cz+.13f,k)+R*std::cos(a)});}
    St.append(sweep(p,[](float t,float th){float r=1-.35f*smooth(.72f,1.f,t);float c=std::cos(th),s=std::sin(th);return vec2(.0105f*r*std::copysign(std::pow(std::fabs(c),.55f),c),.0145f*r*std::copysign(std::pow(std::fabs(s),.55f),s));},700,16));
    std::vector<vec3> g2;for(size_t i=1;i<p.size();i++){vec3 a=p[i-1],b=p[i];vec3 d=normalize(b-a);vec3 n=normalize(cross(vec3(1,0,0),d));if(i<13&&n.y<0)n=-n;g2.push_back((a+b)*.5f+n*.019f*(i<13?1.f:(dot(n,vec3(0,cy+.05f,cz+.05f)-(a+b)*.5f)>0?1.f:-1.f))+vec3(0,0,0));}G.append(tube(g2,[](float t){return .0062f*(1-.3f*t);},600,10));
    for(float z:{-.62f,-.04f,.52f}){float bx=sg*(.21f),by=Y0+.012f;std::vector<vec3> c={{x,.030f,z-.03f},{x+sg*.030f,.10f,z-.015f},{x+sg*.018f,.18f,z},{sg*.30f,.25f,z},{bx,by,z}};G.append(tube(c,[](float t){return .0125f*(1+.35f*std::exp(-sqr((t-.45f)/.10f)))*(1-.15f*t);},60,14));
      for(int e=-1;e<=1;e+=2){std::vector<vec3> s;for(int i=0;i<=26;i++){float t=i/26.f;float a=(e>0?0:PI)+e*(-.6f+t*2*PI*.95f);float R=.075f*std::pow(.28f,t);s.push_back({mix(x,sg*.31f,t*.6f),.155f+.045f*t+R*std::sin(a),z+e*(.095f+.0f)-(e)*.02f*t+R*std::cos(a)});}G.append(tube(s,[](float t){return .0072f*(1-.4f*t);},70,10));}}
    }
  for(float z:{-.62f,-.04f,.52f}){G.append(tube({{-.36f,.105f,z},{-.18f,.135f,z},{0,.145f,z},{.18f,.135f,z},{.36f,.105f,z}},[](float){return .0095f;},60,12));}
  S.add(St,mStl);
  // seat cushion
  {Mesh c=gridMesh(70,60,[](float u,float v){float x=(u*2-1),z=(v*2-1);float ed=std::pow(std::max(0.f,1-std::pow(std::fabs(x),6.f)),.35f)*std::pow(std::max(0.f,1-std::pow(std::fabs(z),6.f)),.35f);float tf=std::pow(std::fabs(std::sin(u*PI*5)*std::sin(v*PI*4)),.4f);float zb=ZC-hab(SEAT)*.955f,Z=mix(zb,-.06f,.5f*(z+1)),X=x*std::max(.004f,sideX(Z,SEAT)-.030f);return vec3(X,SEAT-.09f+ed*(.085f+.022f*tf),Z);});c.normals();if(c.N[c.N.size()/2].y<0){for(auto&f:c.F)std::swap(f[1],f[2]);c.normals();}S.add(c,mVel);}
  // ---- crook + lantern
  {vec3 L=LANTERN;std::vector<vec3> c={{-.30f,.86f,.80f},{-.315f,1.10f,.93f},{-.32f,1.38f,.955f},{-.31f,1.62f,.965f},{-.285f,1.79f,1.01f},{-.245f,1.865f,1.09f},{-.205f,1.85f,1.175f},{-.19f,1.79f,1.21f},{-.20f,1.745f,1.205f}};G.append(tube(c,[](float t){return .0125f*(1-.45f*t);},220,14));
   std::vector<vec3> c2;for(int i=0;i<=34;i++){float t=i/34.f;float a=PI*.95f-t*2*PI*1.15f;float R=.088f*std::pow(.22f,t);c2.push_back(vec3(-.312f+.03f*t,1.60f+.05f*t+R*std::sin(a),1.055f-.01f*t+R*std::cos(a)));}G.append(tube(c2,[](float t){return .0075f*(1-.45f*t);},120,10));
   for(int k=0;k<5;k++){vec3 q=catmull(c,.12f+.09f*k);Mesh l=leaf(2,1.6f);vec3 t=normalize(catmull(c,.14f+.09f*k)-q);Frame f(t);float a=k*2.4f;vec3 X=normalize(t*.75f+f.t*std::cos(a)*.6f+f.b*std::sin(a)*.6f),N=normalize(cross(X,cross(t,X)));if(dot(N,f.t*std::cos(a)+f.b*std::sin(a))<0)N=-N;float s=.075f;G.append(l,xfBasis(X*s,N*s,cross(X,N)*s,q));}
   // chain
   for(int k=0;k<4;k++){std::vector<vec3> r;for(int i=0;i<20;i++){float a=2*PI*i/20;vec3 d=(k&1)?vec3(std::cos(a)*.0075f,std::sin(a)*.011f,0):vec3(0,std::sin(a)*.011f,std::cos(a)*.0075f);r.push_back(L+vec3(0,.180f+k*.0175f,0)+d);}G.append(sweep(r,[](float,float th){return vec2(.0021f*std::cos(th),.0021f*std::sin(th));},30,8,true));}
   // body: roof, base, finial (solid gilt lathes)
   auto turned=[](std::vector<vec2> p){std::vector<vec3> q;for(auto&v:p)q.push_back({v.x,v.y,0});std::vector<vec2> o;int n=p.size()*7;for(int i=0;i<=n;i++){vec3 v=catmull(q,i/float(n));o.push_back({std::max(.0008f,v.x),v.y});}return o;}; // smooth turned profile
   Mesh roof=lathe(turned({{.001f,.172f},{.010f,.168f},{.012f,.160f},{.006f,.153f},{.010f,.146f},{.030f,.138f},{.034f,.130f},{.030f,.126f}}),72);G.append(roof,xfT(L));
   Mesh ring1=lathe(turned({{.070f,.072f},{.088f,.074f},{.092f,.068f},{.086f,.062f},{.070f,.064f},{.070f,.072f}}),96),ring2=lathe(turned({{.060f,-.070f},{.082f,-.068f},{.088f,-.076f},{.080f,-.086f},{.050f,-.098f},{.020f,-.108f},{.016f,-.120f},{.022f,-.130f},{.014f,-.142f},{.001f,-.150f}}),96);G.append(ring1,xfT(L));G.append(ring2,xfT(L));
   {Spheres be;for(int k=0;k<44;k++){float a=2*PI*k/44;be.P.push_back(vec4(L+vec3(std::cos(a)*.0885f,-.0685f,std::sin(a)*.0885f),.0036f));be.P.push_back(vec4(L+vec3(std::cos(a)*.0915f,.0755f,std::sin(a)*.0915f),.0032f));}S.add(be,w.mGold);} // beaded rims
   for(int k=0;k<8;k++){float a=2*PI*(k+.5f)/8;vec3 d(std::cos(a)*.080f,0,std::sin(a)*.080f);G.append(tube({L+d+vec3(0,-.070f,0),L+d*1.03f,L+d+vec3(0,.066f,0)},[](float){return .0032f;},20,10));}
   // pierced shell: stars and dots cut through gilt sheet; the pane facing the princess is clear glass
   Material pr;pr.name="pierced";pr.thin=true;pr.eval=[](const Hit&h,Surf&s){float u=h.uv.x,v=h.uv.y;int part=int(h.A.x+.5f);bool hole=false;
     auto star=[](vec2 p,float R){float a=std::atan2(p.y,p.x),r=length(p);float k=PI/5;a=std::fabs(std::fmod(a+PI/2+20*k,2*k)-k);/* 5-point */float rr=R*.42f*std::sin(k)/std::max(1e-4f,std::sin(k-a)+.42f*std::sin(a));(void)rr;float ct=std::cos(a),st=std::sin(a);vec2 q(r*ct,r*st);/* tip at angle k */vec2 A(R*std::cos(k),R*std::sin(k)),B(R*.42f,0);vec2 e=A-B,w=q-B;return e.x*w.y-e.y*w.x>0&&true?false:true;};(void)star;
     if(part==0){ // side wall, 8 panels
       float pu=fract(u*8)-.5f;vec2 p(pu*.0628f,(v-.5f)*.134f);float an=2*PI*u;float open=std::cos(an-1.5f*PI); /* -Z side */ if(open>.60f){hole=std::fabs(pu)<.455f&&std::fabs(v-.5f)<.465f;}
       else{auto st5=[](vec2 q,float R){float r=length(q),a=std::atan2(q.x,q.y);float k=2*PI/5;a=std::fabs(a-k*std::round(a/k));vec2 z(r*std::cos(a),r*std::sin(a));vec2 T(R,0),V(R*.45f*std::cos(k/2),R*.45f*std::sin(k/2));vec2 e=V-T,w=z-T;return e.x*w.y-e.y*w.x>0;};
         hole=st5(p,.0215f);for(int k=0;k<10&&!hole;k++){float a=2*PI*k/10;hole=length(p-vec2(std::cos(a),std::sin(a))*.0262f)<.0021f;}for(int sy=-1;sy<=1&&!hole;sy+=2){hole=st5(p-vec2(0,sy*.045f),.0115f)||length(p-vec2(.019f,sy*.047f))<.0032f||length(p-vec2(-.019f,sy*.047f))<.0032f||length(p-vec2(.0205f,sy*.034f))<.0018f||length(p-vec2(-.0205f,sy*.034f))<.0018f;}}}
     else{float n=v<.33f?24:(v<.66f?16:10);float row=v*3;float fy=fract(row)-.5f,fx=(fract(u*n+.5f*(int(row)&1))-.5f);float R=mix(.088f,.032f,v);vec2 p(fx*2*PI*R/n,fy*.024f);hole=length(p)<(int(row)==1?.0052f:.0036f);}
     s.alpha=hole?0:1;s.base=oklch(.80f,.115f,80);s.metal=1;s.rough=.28f;};int mp=S.mat(pr);
   Mesh wall;{const int n=128;for(int j=0;j<=1;j++)for(int i=0;i<=n;i++){float a=2*PI*i/n;wall.P.push_back(L+vec3(.078f*std::cos(a),-.067f+.134f*j,.078f*std::sin(a)));wall.UV.push_back({i/float(n),(float)j});wall.A.push_back({0,0,0,0});}for(int i=0;i<n;i++)wall.quad(i,i+1,n+1+i+1,n+1+i);wall.normals();}S.add(wall,mp);
   Mesh dome=gridMesh(128,16,[&](float u,float v){float a=2*PI*u;float r=mix(.088f,.032f,v)+.012f*std::sin(PI*v);return L+vec3(r*std::cos(a),.070f+.062f*v,r*std::sin(a));});dome.A.assign(dome.P.size(),vec4(1,0,0,0));S.add(dome,mp);
   // candle + flame
   Material wax;wax.name="wax";wax.eval=[](const Hit&,Surf&s){s.base=oklch(.93f,.04f,85);s.trans=oklch(.88f,.09f,70)*.5f;s.rough=.4f;};S.add(lathe({{.001f,-.028f},{.0165f,-.030f},{.0175f,-.036f},{.0175f,-.072f},{.001f,-.072f}},28),S.mat(wax));for(auto&p:S.geos.back()->mesh.P)p+=L;
   Material fl;fl.name="flame";fl.eval=[](const Hit&h,Surf&s){float y=h.uv.y;s.base=oklch(.8f,.1f,70);s.emit=mix(lightcol(.130f,58,14.f),lightcol(.070f,80,42.f),smooth(.05f,.55f,y))*(1-.35f*smooth(.7f,1.f,y));s.nee=true;s.spec=0;};S.add(lathe({{.0002f,-.021f},{.0040f,-.016f},{.0062f,-.008f},{.0058f,.002f},{.0038f,.012f},{.0016f,.021f},{.0002f,.027f}},24),S.mat(fl));for(auto&p:S.geos.back()->mesh.P)p+=L;
   PointLight pl;pl.p=L;pl.r=.0060f;pl.I=lightcol(env01("LC",.062f),72,env01("LI",4.8f));S.pts.push_back(pl);
   // the clear pane towards the princess glows as a small soft window: gentler shadows and a catch-light in her eyes
   {float A=4*.036f*.055f;S.quad(L+vec3(0,0,-.0795f),{-.036f,0,0},{0,.055f,0},lightcol(env01("LC",.062f),72,env01("LQ",2.9f)/A),false);}}
  S.add(G,w.mGold);
}
