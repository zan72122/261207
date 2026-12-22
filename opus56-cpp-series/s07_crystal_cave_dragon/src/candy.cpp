// candy.cpp — gem candy: the faceted one in her fingers, kohaku-style sugar gems (glassy agar inside, sugar-crystal crust outside) in her palm and beside the boulder
#include "world.h"
#include "human.h"
#include "dragon.h"
#include "bodysdf.h"
static Mesh brilliant(float r,float bevel){ // soft-edged gem: table, crown, girdle, pavilion as face normals + distances
  std::vector<Plane> P;auto add=[&](float az,float el,float d){float a=az*PI/180,e=el*PI/180;P.push_back({vec3(std::cos(a)*std::cos(e),std::sin(e),std::sin(a)*std::cos(e)),d*r});};
  P.push_back({vec3(0,1,0),.46f*r});P.push_back({vec3(0,-1,0),.78f*r});for(int k=0;k<8;k++){add(k*45,42,.800f);add(k*45+22.5f,30,.885f);add(k*45+22.5f,62,.590f);add(k*45,-43,.780f);add(k*45+22.5f,-37,.850f);add(k*45+22.5f,2,.970f);}return convexMesh(P,bevel*r);}
void buildCandy(World&w){Scene&S=w.s;
  struct Col{vec3 a,b;};auto Cc=[](float L,float C,float h){return oklch(L,C,h);};
  std::vector<Col> cols={{Cc(.74f,.16f,8),Cc(.88f,.08f,45)},{Cc(.88f,.12f,88),Cc(.82f,.13f,45)},{Cc(.80f,.11f,210),Cc(.74f,.13f,295)},{Cc(.86f,.12f,150),Cc(.87f,.09f,200)},{Cc(.72f,.15f,312),Cc(.84f,.10f,350)}};
  auto absorb=[](vec3 T,float d){return vec3(-std::log(T.x)/d,-std::log(T.y)/d,-std::log(T.z)/d);};
  std::vector<int> mats,clear;for(size_t i=0;i<cols.size();i++){vec3 A=absorb(cols[i].a,.0175f),B=absorb(cols[i].b,.0175f);Medium m;m.ior=1.49f;m.disp=.012f;m.sigS=220;m.loc=[=](vec3 p,vec4 ia,vec3&sa,float&dn){float t=smooth(-.8f,.8f,p.y+.4f*p.x);sa=mix(A,B,t);dn=.05f+.16f*smooth(.1f,.6f,fbm(p*2.2f+vec3(ia.w*9),3));};int md=S.medium(m);
    Material c;c.name="kohaku";c.kind=MK::DIELECTRIC;c.medium=md;vec3 fr=mix(oklch(.93f,.030f,60),cols[i].b,.35f);c.eval=[=](const Hit&h,Surf&s){ // crust: sugar has crystallised on the skin, thicker on edges
        vec3 q=h.po;float n=fbm(q*3.2f+vec3(h.ia.w*17),3);float cr=smooth(-.35f,.35f,n);if(!s.sh){s.n=bump(h.ns,h.p,std::max(.00012f,h.pix*.7f),[&](vec3 x){Vor v=worley(x*2100.f);return .00020f*cr*(v.id.x*(1-v.f1))+.00010f*fbm(x*500.f,2);});}s.rough=.10f+.25f*cr;s.frost=.42f*cr;if(s.sh)return;s.base=fr;s.trans=fr*.6f;s.spec=1.3f;};mats.push_back(S.mat(c));
    Medium m2;m2.ior=1.50f;m2.disp=.018f;m2.sigA=mix(A,B,.45f)*.24f;m2.sigS=22;m2.g=.4f;int mc=S.medium(m2);Material g;g.name="gemCandy";g.kind=MK::DIELECTRIC;g.medium=mc;g.eval=[](const Hit&h,Surf&s){if(!s.sh)s.n=bump(h.ns,h.po,.02f,[](vec3 q){return .006f*fbm(q*3.f,2);});s.rough=.02f;};clear.push_back(S.mat(g));}
  // ---- the held gem
  Mesh g=brilliant(1,.020f);Medium hm;hm.ior=1.50f;hm.disp=.030f;hm.sigS=26;hm.g=.4f;{vec3 A=absorb(oklch(.86f,.150f,75),.026f),B=absorb(oklch(.70f,.205f,18),.026f);hm.loc=[=](vec3 p,vec4,vec3&sa,float&dn){sa=mix(B,A,smooth(-.55f,.45f,p.y+.25f*p.x));dn=.55f;};} // sunrise sweet: raspberry below, honey above
  Material hg;hg.name="heldCandy";hg.kind=MK::DIELECTRIC;hg.medium=S.medium(hm);hg.eval=[](const Hit&h,Surf&s){if(!s.sh)s.n=bump(h.ns,h.po,.02f,[](vec3 q){return .0018f*fbm(q*3.f,2);});s.rough=.01f;};int hero=S.object({Scene::G(g,S.mat(hg))});vec3 up=normalize(vec3(.10f,1.f,.30f));S.inst(hero,xfAlign(gCandy,up,.0185f,.35f),vec4(1,0,0,.3f));
  {Medium b;b.ior=1.0f;int mb=S.medium(b);Material bm;bm.kind=MK::DIELECTRIC;bm.medium=mb;bm.eval=[](const Hit&,Surf&s){s.rough=0;};int m=S.mat(bm);Spheres sp;Rng r(8);for(int i=0;i<9;i++){vec3 d=uniSphere({r.f(),r.f()})*(.011f*std::cbrt(r.f()));sp.P.push_back(vec4(gCandy+d,r.f(.00022f,.00060f)));}S.add(sp,m);} // tiny air bubbles, as in boiled sweets
  // ---- library of cut sugar gems
  Rng r(31);std::vector<Mesh> lib;for(int k=0;k<7;k++){std::vector<Plane> P;int n=9+r.i(5);for(int i=0;i<n;i++)P.push_back({uniSphere({(i+r.f())/n,fract(i*.618f+.2f*r.f())}),r.f(.62f,.98f)});lib.push_back(convexMesh(P,.075f));}for(int k=0;k<2;k++)lib.push_back(brilliant(1,.07f));
  std::vector<std::vector<int>> ob(mats.size());for(size_t m=0;m<mats.size();m++)for(auto&l:lib)ob[m].push_back(S.object({Scene::G(l,mats[m])}));
  auto drop=[&](vec3 p,float s,int col=-1){int cm=r.i(mats.size());S.inst(ob[col<0?cm:col%mats.size()][r.i(lib.size())],xfT(p)*xfR(uniSphere({r.f(),r.f()}),r.f(0,6.28f))*xfS(s),vec4(1,0,0,r.f()));};
  // ---- palmful in her left hand
  extern vec3 leftPalm(vec3&n);vec3 n,c=leftPalm(n);
  { // settle them by gravity on the real shape of the posed hand (distance field) and on each other, with friction, so every sweet rests on something
    Human&H=princess().H;int body=H.gid["body"];PolyMesh pm;pm.P=H.W;for(auto&q:H.F)if(q.grp==body){vec3 m(0);for(auto v:q.v)m+=H.W[v]/float(q.v.size());if(length(m-c)<.15f)pm.F.push_back(q.v);}pm=catmullClark(catmullClark(catmullClark(pm)));Mesh hm2=triangulate(pm);
    std::vector<vec3> HP,HN;std::vector<char> used(hm2.P.size(),0);for(auto&t:hm2.F)for(int k=0;k<3;k++)used[t[k]]=1;for(size_t v=0;v<used.size();v++)if(used[v]&&length(hm2.P[v]-c)<.135f){HP.push_back(hm2.P[v]);HN.push_back(hm2.N[v]);}
    VoxSDF F;F.build(HP,HN,c-vec3(.085f),c+vec3(.085f),.0016f);std::vector<vec4> pl;const int NC=13;std::vector<float> sz;
    for(int k=0;k<NC;k++){float sc=r.f(.0086f,.0118f);vec2 d=uniDisk({r.f(),r.f()})*.016f;vec3 p0=c+vec3(d.x+.004f,.050f,d.y-.004f);pl.push_back(vec4(p0,sc*.80f));sz.push_back(sc);int m=pl.size();
      for(int it=0;it<900;it++){for(int a=0;a<m;a++){vec3 p=pl[a].xyz(),q=p-vec3(0,.00022f,0);float R=pl[a].w;bool hit=false;for(int s2=0;s2<3;s2++){float D=F(q);if(D<R){q+=F.grad(q)*(R-D);hit=true;}for(int b=0;b<m;b++)if(b!=a){vec3 e=q-pl[b].xyz();float l=length(e),w=R+pl[b].w;if(l<w&&l>1e-6f){float push=(w-l)*(b<a?.7f:.35f);q+=e*(push/l);if(b!=a)pl[b]=vec4(pl[b].xyz()-e*((w-l)*.15f/l),pl[b].w);hit=true;}}}
          vec3 mv=q-p;if(hit&&length(mv)<.00016f)mv=vec3(0);/* friction */pl[a]=vec4(p+mv,R);}}}
    int kept=0;for(int a=0;a<NC;a++){vec3 p=pl[a].xyz();if(p.y<c.y-.030f||length(p-c)>.046f)continue;drop(p,sz[a],kept++);}printf("sweets resting in the palm: %d of %d\n",kept,NC);}
  // ---- a few that rolled onto the sand
  for(vec2 q:{vec2(-.02f,.62f),vec2(.05f,.66f),vec2(.115f,.60f),vec2(.02f,.70f),vec2(.52f,.44f),vec2(.58f,.40f)}){float s=r.f(.010f,.013f);drop({q.x,floorHeight(q.x,q.y)+s*.72f,q.y},s);}
}
