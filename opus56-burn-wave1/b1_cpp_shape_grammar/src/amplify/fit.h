// fit.h — plants are set by many separate scatters that cannot see each other, or a balcony above them. On the finished world every plant that grows from the ground is measured once:
// rays run from its foot to the top and the edges of its crown; where one meets a building or a plate coral on the way, the plant is made as small as the room it has (below 28 % it goes).
#pragma once
#include "plates.h"
namespace fit {
inline bool plant(const std::string&n){static const char*k[]={"staghorn|","fan|","tubes|","seagrass|","kelp|","brain|","lettuce|","softtree|","anemone|"};for(auto s:k)if(n.rfind(s,0)==0)return true;return false;}
inline bool natural(const std::string&n){static const char*k[]={"staghorn|","fan|","tubes|","seagrass|","kelp|","brain|","lettuce|","softtree|","anemone|","rock|","pebble|","conch|","clam|","starfish|","ball|","plume"};for(auto s:k)if(n.rfind(s,0)==0)return true;return n.find("Bommie")!=std::string::npos||n.find("Crag")!=std::string::npos;}
struct Box{vec3 lo{1e9f},hi{-1e9f};bool ok=false;};
inline std::vector<vec3> tips(const Object&O){ // the points of a plant that reach furthest in 18 directions, and ten more spread over it
  std::vector<vec3> v;for(auto&g:O.g){for(auto&p:g->mesh.P)v.push_back(p);for(auto&q:g->cur.P)v.push_back({q.x,q.y,q.z});}std::vector<vec3> r;if(v.empty())return r;
  for(int k=0;k<18;k++){float y=k/17.f,w=k*2.39996f,c=std::sqrt(1-y*y*.999f);vec3 d(c*std::cos(w),y,c*std::sin(w));size_t b=0;float m=-1e9f;for(size_t i=0;i<v.size();i++){float q=dot(v[i],d);if(q>m){m=q;b=i;}}r.push_back(v[b]);}
  for(int k=0;k<10;k++)r.push_back(v[(size_t)((k*.61803f-std::floor(k*.61803f))*(v.size()-1))]);return r;}
struct Count{size_t seen=0,smaller=0,gone=0;};
template<class HF> Count plants(Scene&S,HF&&H){
  size_t nO=S.objs.size();std::vector<char> isP(nO),keep(nO);std::vector<Box> bx(nO);
  for(size_t i=0;i<nO;i++){auto&O=S.objs[i];isP[i]=plant(O.name);bool pl=O.name.rfind("table|",0)==0;keep[i]=pl||O.plX.size()||!natural(O.name);if(isP[i]||pl)for(auto&g:O.g){for(auto&p:g->mesh.P){bx[i].lo=vmin(bx[i].lo,p);bx[i].hi=vmax(bx[i].hi,p);bx[i].ok=true;}for(auto&q:g->cur.P){vec3 p(q.x,q.y,q.z);bx[i].lo=vmin(bx[i].lo,p);bx[i].hi=vmax(bx[i].hi,p);bx[i].ok=true;}}}
  std::vector<std::vector<vec3>> tip(nO);for(size_t i=0;i<nO;i++)if(isP[i])tip[i]=tips(S.objs[i]);
  std::vector<Instance> all;all.swap(S.insts);for(auto&I:all)if(keep[I.obj])S.insts.push_back(I); // the rays see buildings and plate corals only
  std::vector<char> dead(all.size(),0);Count C;{RayCaster rc(S);
    // first solid thing between a and b (as a share of the way); knolls count only where one of their plates is met
    auto meet=[&](vec3 a,vec3 b,bool plates_)->float{vec3 d=b-a;float L=length(d),left=L;if(L<1e-4f)return 1;d=d/L;vec3 o=a;for(int s=0;s<24&&left>0;s++){auto g=rc.cast(o,d,left);if(!g.ok)return 1;bool stop=false;if(g.obj>=0){auto&O=S.objs[g.obj];if(O.plX.size()||O.name.rfind("table|",0)==0)stop=plates_;else stop=true;}if(stop)return (L-left+g.t)/L;o=g.p+d*.003f;left-=g.t+.003f;}return 1;};
    size_t n=0,m=0,q=0;
#pragma omp parallel for schedule(dynamic,256) reduction(+:n,m,q)
    for(int64_t i=0;i<(int64_t)all.size();i++){auto&I=all[i];auto&B=bx[I.obj];if(!B.ok)continue;vec3 f=I.x.pt(vec3(0));if(std::fabs(f.x)<80&&f.z>-100&&f.z<10)continue; /* the gardens near the palace are laid out by hand rules */ if(std::fabs(f.y-H(f.x,f.z))>1.1f)continue;
      {auto g=rc.cast(f+vec3(0,.35f,0),{0,-1,0},1.2f);if(g.ok&&g.obj>=0&&!S.objs[g.obj].plX.size()&&S.objs[g.obj].name.rfind("table|",0)!=0)continue;} /* it stands on masonry: placed there on purpose */
      n++;bool P=isP[I.obj];vec3 l=B.lo,h=B.hi,c((l.x+h.x)*.5f,0,(l.z+h.z)*.5f);float t=1,y0=h.y*.10f;vec3 a=I.x.pt(vec3(0,y0,0));
      auto go=[&](float x,float y,float z){vec3 b=I.x.pt(vec3(c.x+(h.x-l.x)*.5f*x,h.y*y,c.z+(h.z-l.z)*.5f*z));t=std::min(t,meet(a,b,P));};
      if(P){for(auto&q:tip[I.obj])if(q.y>h.y*.05f)t=std::min(t,meet(a,I.x.pt(q),P));}else{vec3 a0=a;a=I.x.pt(vec3(0,h.y*.8f,0));go(0,.8f,0);for(int k=0;k<8;k++){float w=k*.7854f;go(.92f*std::cos(w),.95f,.92f*std::sin(w));}a=a0;}
      if(t>=1)continue;float s=t*.90f;if(s<.28f){dead[i]=1;q++;}else{m++;I.x.c0=I.x.c0*s;I.x.c1=I.x.c1*s;I.x.c2=I.x.c2*s;}}
    C.seen=n;C.smaller=m;C.gone=q;}
  size_t w=0;for(size_t i=0;i<all.size();i++)if(!dead[i])all[w++]=all[i];all.resize(w);S.insts.swap(all);return C;}

// The living things against each other. Four rules, each checked for every free-standing growth outside the gardens laid out by hand:
//  float  – something must be under the foot;   rock – the upper half of a sponge, lettuce, soft coral or plate must not end inside a rock;
//  pierce – nothing may stand through a plate;   swallow – of two solid bodies that grow into one another the smaller one goes.
struct Bodies{size_t seen=0,floating=0,sunk=0,crossed=0,rock=0,pierced=0,smaller=0,swallowed=0,twins=0;};
template<class HF> Bodies bodies(Scene&S,const std::vector<int>&twin,HF&&H){
  size_t nO=S.objs.size();enum{NO,TABLE,TUBES,LETTUCE,SOFT,ANEM,BRAIN,FAN,STAG};static const std::pair<const char*,int> K[]={{"table|",TABLE},{"tubes|",TUBES},{"lettuce|",LETTUCE},{"softtree|",SOFT},{"anemone|",ANEM},{"brain|",BRAIN},{"fan|",FAN},{"staghorn|",STAG}};
  std::vector<int> kind(nO,NO);std::vector<Box> bx(nO);std::vector<std::vector<vec3>> tip(nO);std::vector<char> rockMat(S.mats.size());for(size_t i=0;i<S.mats.size();i++)rockMat[i]=S.mats[i].name.find("rock")!=std::string::npos;
  for(size_t i=0;i<nO;i++){auto&O=S.objs[i];for(auto&k:K)if(O.name.rfind(k.first,0)==0)kind[i]=k.second;if(!kind[i])continue;tip[i]=tips(O);for(auto&g:O.g){for(auto&p:g->mesh.P){bx[i].lo=vmin(bx[i].lo,p);bx[i].hi=vmax(bx[i].hi,p);bx[i].ok=true;}for(auto&q:g->cur.P){vec3 p(q.x,q.y,q.z);bx[i].lo=vmin(bx[i].lo,p);bx[i].hi=vmax(bx[i].hi,p);bx[i].ok=true;}}}
  std::vector<float> foot(nO,0);for(size_t i=0;i<nO;i++)if(kind[i]&&bx[i].ok){float h=bx[i].hi.y,r=0;auto see=[&](vec3 p){if(p.y<.06f*h)r=std::max(r,std::sqrt(p.x*p.x+p.z*p.z));};for(auto&g:S.objs[i].g){for(auto&p:g->mesh.P)see(p);for(auto&q:g->cur.P)see(vec3(q.x,q.y,q.z));}int k=kind[i];foot[i]=k==TABLE||k==TUBES?r*.9f:k==BRAIN?r*.6f:std::min(r*(k==LETTUCE||k==ANEM?.3f:.8f),.15f*h);}
  auto garden=[](vec3 f){return std::fabs(f.x)<80&&f.z>-100&&f.z<10;};Bodies C;sortInstances(S);std::vector<char> dead(S.insts.size(),0),sw(S.insts.size(),0);std::vector<float> size(S.insts.size(),1.f);std::vector<vec3> down(S.insts.size(),vec3(0)); // the rays read the instances while they run: sizes are noted here and applied afterwards, so that the result does not depend on the order of the threads
  Scene rk;{std::vector<char> hr(nO,0);for(size_t i=0;i<nO;i++)for(auto&g:S.objs[i].g)if(g->mat>=0&&g->mat<(int)rockMat.size()&&rockMat[g->mat])hr[i]=1;for(auto&I:S.insts)if(hr[I.obj]){objectScene(S,I.obj);rk.insts.push_back(I);}rk.mats=S.mats;rk.objs=S.objs;}/* the shapes are entered in S first, so that both share them; a copy made earlier would keep a second set of trees alive */ // rocks alone, for the winding count
  size_t goneBy[9]={},floatBy[9]={};bool logF=getenv("FITLOG")!=nullptr;
  {RayCaster rc(S),rr(rk);
    struct Drop{float t;int on;};auto drop=[&](vec3 o,vec3 d,float L,bool any,int own){float t=0;for(int s=0;s<24&&t<L;s++){auto g=rc.cast(o,d,L-t);if(!g.ok)break;int k=g.obj<0?0:kind[g.obj];if(!k||(g.obj!=own&&(k==BRAIN||k==TABLE||any)))return Drop{g.back?0.f:t+g.t,g.obj<0||(!k&&g.geo>=0&&g.geo<(int)S.objs[g.obj].g.size()&&rockMat[S.objs[g.obj].g[g.geo]->mat])?0:k?1:2};o=g.p+d*.002f;t+=g.t+.002f;}return Drop{1e9f,0};}; // how far to the next thing that can carry a plant (0 inside a solid), and what it is: 0 ground or rock, 1 growth, 2 a building
    auto inRock=[&](vec3 o){vec3 d(0,1,0);float left=14;int in=0;for(int s=0;s<48&&left>0;s++){auto g=rr.cast(o,d,left);if(!g.ok)break;if(g.obj>=0&&g.geo>=0&&g.geo<(int)S.objs[g.obj].g.size()&&rockMat[S.objs[g.obj].g[g.geo]->mat])in+=g.back?1:-1;o=g.p+d*.002f;left-=g.t+.002f;}return in>0;};
    // how far out a plate is free: eight rays run just over its face from the middle to the rim; other plates of the same colony may overlap it
    auto freeOf=[&](const Xf&x,float r,float h,int own,bool baked){float t=1;for(int k=0;k<8;k++){float w=k*.7854f+.2f;vec3 c(std::cos(w),0,std::sin(w)),a=x.pt(vec3(0,h+.035f*r,0)+c*(.04f*r)),b=x.pt(c*(.90f*r)+vec3(0,h+.12f*r,0)),d=b-a;float L=length(d),left=L;d=d/std::max(L,1e-5f);vec3 o=a;for(int s=0;s<10&&left>0;s++){auto g=rc.cast(o,d,left);if(!g.ok)break;bool same=g.obj==own||(!baked&&g.obj>=0&&kind[g.obj]==TABLE);if(!same&&g.obj>=0){t=std::min(t,(L-left+g.t)/L);break;}o=g.p+d*.002f;left-=g.t+.002f;}}
      // and round it: two rings of twelve chords, so that nothing slips between the eight rays near the rim
      for(float q:{.62f,.96f}){if(q>t)break;for(int k=0;k<12;k++){auto at=[&](int j){float w=j*.5236f;return x.pt(vec3(std::cos(w)*q*r,h+(.03f+.095f*q)*r,std::sin(w)*q*r));};vec3 a=at(k),d=at(k+1)-a;float L=length(d),left=L;d=d/std::max(L,1e-5f);vec3 o=a;bool hit=false;for(int s=0;s<8&&left>0;s++){auto g=rc.cast(o,d,left);if(!g.ok)break;if(g.obj>=0&&g.obj!=own&&(baked||kind[g.obj]!=TABLE)){hit=true;break;}o=g.p+d*.002f;left-=g.t+.002f;}if(hit){t=q*.94f;break;}}}
      return t;};
    size_t n=0,fl=0,sk=0,ea=0,ro=0,pi=0,sm=0,tw=0;
#pragma omp parallel for schedule(dynamic,128) reduction(+:n,fl,sk,ea,ro,pi,sm,tw)
    for(int64_t i=0;i<(int64_t)S.insts.size();i++){Instance I=S.insts[i];int k=kind[I.obj];vec3 f=I.x.pt(vec3(0));if(garden(f))continue;
      if(!k){auto&O=S.objs[I.obj];if(O.plX.size()&&twin[I.obj]>=0)for(size_t q=0;q<O.plX.size();q++)if(freeOf(I.x*O.plX[q],O.plRH[q].x,O.plRH[q].y,I.obj,true)<.93f){sw[i]=1;tw++;break;}continue;}
      auto&B=bx[I.obj];if(!B.ok)continue;n++;vec3 up=I.x.c1;float sc=length(up),Hh=B.hi.y*sc;up=up/std::max(sc,1e-6f);float a=.12f*Hh+.02f,L=a+.25f+.08f*Hh;vec3 o=f+up*a;
      {vec3 dn=up.y>.6f?vec3(0,-1,0):-up;float reach=.30f*Hh+.05f,most=0;int lost=0;bool gone=false; // the foot and eight points round it must stand on ground, rock or a building; tall things may not stand on fans, tubes or branches
        for(int q=0;q<9&&!gone;q++){float w=q*.7854f;vec3 p=I.x.pt(q?vec3(std::cos(w)*foot[I.obj],0,std::sin(w)*foot[I.obj]):vec3(0));if(p.y<=H(p.x,p.z)+.02f)continue;Drop u=drop(p-dn*a,dn,reach+a,Hh<.7f,I.obj);float d=u.t-a;if(d>reach&&inRock(p))d=0; /* sunk in a rock deeper than the ray is long */if(d>reach){if(!q||++lost>2)gone=true;}else most=std::max(most,d);if(!q&&k==TABLE&&u.on==2&&up.y<.975f&&f.y>H(f.x,f.z)+1.5f){gone=true;ea++;} /* a plate that leans out from an eave or a cornice */}
        if(gone){dead[i]=1;fl++;
#pragma omp atomic
        floatBy[k]++;
        if(logF&&fl%97==0){
#pragma omp critical
          printf("float %s at %.1f %.1f %.1f, ground %.1f, height %.2f\n",S.objs[I.obj].name.c_str(),f.x,f.y,f.z,H(f.x,f.z),Hh);}
        continue;}
        if(most>.03f){down[i]=dn*(most+.01f*Hh);f=f+down[i];I.x.t=I.x.t+down[i];sk++;}}
      auto shrink=[&](float s){size[i]*=s;I.x.c0=I.x.c0*s;I.x.c1=I.x.c1*s;I.x.c2=I.x.c2*s;};
      if(k==TABLE){float r,h;plates::dims(S.objs[I.obj].name,r,h);float t=freeOf(I.x,r,h,I.obj,false);if(t<.97f){if(t<.42f){dead[i]=1;pi++;continue;}shrink(t*.92f);sm++;}
        int bad=0;for(int step=0;step<4;step++){bad=0;for(int q=0;q<14;q++)bad+=inRock(I.x.pt(plates::local(r,h,q,14)+vec3(0,.02f,0)));if(!bad)break;if(step<3)shrink(.80f);}if(bad){dead[i]=1;ro++;
#pragma omp atomic
          goneBy[k]++;
        }}
      else if(k==TUBES||k==LETTUCE||k==SOFT||k==ANEM){int m=0,bad=0;for(int step=0;step<3;step++){m=bad=0;for(auto&q:tip[I.obj])if(q.y>B.hi.y*.45f){m++;bad+=inRock(I.x.pt(q));}if(bad*8<=m)break;if(step<2)shrink(.72f);}if(k==TUBES?bad*8>m:bad*5>m*2){dead[i]=1;ro++; /* a tube shows its cut mouth; soft and leafy growth may lean into a rock */
#pragma omp atomic
          goneBy[k]++;
        }}}
    for(size_t i=0;i<down.size();i++)S.insts[i].x.t=S.insts[i].x.t+down[i];for(size_t i=0;i<size.size();i++)if(size[i]<1){auto&x=S.insts[i].x;x.c0=x.c0*size[i];x.c1=x.c1*size[i];x.c2=x.c2*size[i];}
    if(logF)printf("fit plates on eaves %zu\n",ea);if(logF)for(int k=1;k<9;k++)printf("fit %s float %zu rock %zu\n",K[k-1].first,floatBy[k],goneBy[k]);
    C.seen=n;C.floating=fl;C.sunk=sk;C.rock=ro;C.pierced=pi;C.smaller=sm;C.twins=tw;}
  // plates that were let down or made smaller now lie at other heights than their neighbours: compare all of them once more, with room for the thickness of a rim
  {std::vector<plates::P> pl;for(size_t i=0;i<S.insts.size();i++){auto&I=S.insts[i];if(dead[i]||garden(I.x.pt(vec3(0))))continue;auto&O=S.objs[I.obj];if(kind[I.obj]==TABLE){float r,h;plates::dims(O.name,r,h);pl.push_back(plates::make((int)i,-1,I.x,r,h));}else if(O.plX.size()&&twin[I.obj]>=0&&!sw[i])for(size_t k=0;k<O.plX.size();k++)pl.push_back(plates::make((int)k,(int)i,I.x*O.plX[k],O.plRH[k].x,O.plRH[k].y));}
    C.crossed=plates::cross(pl,[&](const plates::P&a){if(a.own<0)dead[a.i]=1;else sw[a.own]=1;},[&](const plates::P&a){return a.own<0?dead[a.i]!=0:sw[a.own]!=0;},.035f);}
  // swallow: solid bodies are entered in a grid by size, the large ones first
  struct E{int i;vec3 c;Xf inv;vec3 r;float R;bool solid;};std::vector<E> v;for(size_t i=0;i<S.insts.size();i++){auto&I=S.insts[i];int k=kind[I.obj];if(!k||dead[i]||!bx[I.obj].ok)continue;vec3 f=I.x.pt(vec3(0));if(garden(f))continue;auto&B=bx[I.obj];vec3 m=(B.lo+B.hi)*.5f,r=(B.hi-B.lo)*.5f;v.push_back({(int)i,I.x.pt(m),xfInv(I.x),r,std::max(r.x*length(I.x.c0),std::max(r.y*length(I.x.c1),r.z*length(I.x.c2))),k==TUBES||k==BRAIN||k==LETTUCE||k==SOFT});}
  std::sort(v.begin(),v.end(),[](const E&a,const E&b){return a.R!=b.R?a.R>b.R:a.i<b.i;});const float G=2.f;std::unordered_map<int64_t,std::vector<int>> grid;auto key=[](int x,int y,int z){return ((int64_t)(x+100000)<<42)^((int64_t)(y+100000)<<21)^(int64_t)(z+100000);};
  for(size_t a=0;a<v.size();a++){auto&e=v[a];auto&I=S.insts[e.i];auto it=grid.find(key((int)std::floor(e.c.x/G),(int)std::floor(e.c.y/G),(int)std::floor(e.c.z/G)));bool bad=false;if(it!=grid.end())for(int j:it->second){auto&b=v[j];if(length(b.c-e.c)>b.R+e.R)continue;auto&B=bx[S.insts[b.i].obj];vec3 m=(B.lo+B.hi)*.5f;if(e.solid&&kind[S.insts[b.i].obj]!=SOFT){vec3 l=b.inv.pt(e.c)-m;l=vec3(l.x/b.r.x,l.y/b.r.y,l.z/b.r.z);if(dot(l,l)<.55f*.55f){bad=true;break;}} /* two solid bodies in the same place */int in=0,tot=0;for(auto&q:tip[I.obj]){if(q.y<bx[I.obj].hi.y*.25f)continue;tot++;vec3 l=b.inv.pt(I.x.pt(q))-m;l=vec3(l.x/(b.r.x*.88f),l.y/(b.r.y*.94f),l.z/(b.r.z*.88f));in+=dot(l,l)<1;}if(in*5>=tot&&tot){bad=true;break;}}
    if(bad){dead[e.i]=1;C.swallowed++;continue;}
    if(e.solid){int lo[3],hi[3];const float c[3]={e.c.x,e.c.y,e.c.z};for(int q=0;q<3;q++){lo[q]=(int)std::floor((c[q]-e.R*1.3f)/G);hi[q]=(int)std::floor((c[q]+e.R*1.3f)/G);}for(int x=lo[0];x<=hi[0];x++)for(int y=lo[1];y<=hi[1];y++)for(int z=lo[2];z<=hi[2];z++)grid[key(x,y,z)].push_back((int)a);}}
  size_t w=0;for(size_t i=0;i<S.insts.size();i++){if(sw[i])S.insts[i].obj=twin[S.insts[i].obj];if(!dead[i])S.insts[w++]=S.insts[i];}S.insts.resize(w);return C;}
}
