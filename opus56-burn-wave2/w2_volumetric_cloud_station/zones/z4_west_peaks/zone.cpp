// Z4 — Ring2 西〜北西の峰々: 山の僧院「天燈寺」と天空の集落・天文台・索道・段々畑・風車・樹林・岩稜
#include "wild.h"
#include <chrono>
using namespace z4;
static double nowS(){return std::chrono::duration<double>(std::chrono::steady_clock::now().time_since_epoch()).count();}
static const Peak* findPeak(const World&W,const char*id){for(auto&p:W.peaks)if(p.id==id)return&p;return nullptr;}
ZONE(4,"z4_west_peaks"){
  double t0=nowS();auto lap=[&](const char*n){fprintf(stderr,"  [z4] %-10s %.2fs insts=%zu\n",n,nowS()-t0,S.insts.size());};
  Relief T(W);Wild G(S,W,T,R.fork(11));lap("meshes");
  struct Job{const char*id;int cliff,forest,bould;float up;};std::vector<Job> jobs={{"peak_kurogane",1500,3600,260,260},{"peak_shirayuki",1700,2600,260,230},{"peak_yuhi",1100,1900,160,230},{"peak_hinata",900,2000,160,250},{"peak_nagi",450,900,80,240},{"peak_tomoshibi",450,900,80,240}};
  std::map<std::string,std::vector<std::vector<V3>>> ridge;for(auto&j:jobs){const Peak*P=findPeak(W,j.id);if(!P)continue;ridge[j.id]=T.ridges(*P,-60);fprintf(stderr,"  %s ridges %zu\n",j.id,ridge[j.id].size());}lap("ridges");
  for(auto&j:jobs){const Peak*P=findPeak(W,j.id);if(!P)continue;G.ridgeCrags(*P,ridge[j.id]);G.cliffs(*P,j.cliff);G.boulders(*P,j.bould);G.forest(*P,j.forest,j.up);int c=0;for(auto&l:ridge[j.id])G.cornice("cornice_"+P->id.substr(5)+"_"+std::to_string(c++),l,T.deck(P->top)+230);lap(j.id);}
  fprintf(stderr,"  [z4] trees %d rocks %d\n",G.nTree,G.nRock);
}
