// w2_world.cpp — saves the finished B1 world (shapes, copies, lamps) and loads it again, so that a new export or a reference picture does not have to grow the world anew
#include "world.h"
#include "materials.h"
#include <unordered_map>
#include <chrono>
static double sec(){static auto t0=std::chrono::steady_clock::now();return std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count();}
template<class T> static void wv(FILE*f,const std::vector<T>&v){uint64_t n=v.size();fwrite(&n,8,1,f);if(n)fwrite(v.data(),sizeof(T),n,f);}
template<class T> static void rv(FILE*f,std::vector<T>&v){uint64_t n;if(fread(&n,8,1,f)!=1)abort();v.resize(n);if(n&&fread(v.data(),sizeof(T),n,f)!=n)abort();}
static void ws(FILE*f,const std::string&s){uint32_t n=s.size();fwrite(&n,4,1,f);fwrite(s.data(),1,n,f);}
static std::string rs(FILE*f){uint32_t n;if(fread(&n,4,1,f)!=1)abort();std::string s(n,0);if(n&&fread(s.data(),1,n,f)!=n)abort();return s;}
static void wgeo(FILE*f,const Geo&g){int h[3]={g.type,g.mat,g.ribbon};fwrite(h,4,3,f);fwrite(&g.tint,16,1,f);if(g.type==0){wv(f,g.mesh.P);wv(f,g.mesh.N);wv(f,g.mesh.UV);wv(f,g.mesh.A);wv(f,g.mesh.F);}else if(g.type==1){wv(f,g.cur.P);wv(f,g.cur.I);wv(f,g.cur.A);}else wv(f,g.sph.P);}
static std::shared_ptr<Geo> rgeo(FILE*f){auto g=std::make_shared<Geo>();int h[3];if(fread(h,4,3,f)!=3||fread(&g->tint,16,1,f)!=1)abort();g->type=h[0];g->mat=h[1];g->ribbon=h[2];if(g->type==0){rv(f,g->mesh.P);rv(f,g->mesh.N);rv(f,g->mesh.UV);rv(f,g->mesh.A);rv(f,g->mesh.F);}else if(g->type==1){rv(f,g->cur.P);rv(f,g->cur.I);rv(f,g->cur.A);}else rv(f,g->sph.P);return g;}
void w2dump(Scene&S,const char*fn){FILE*f=fopen(fn,"wb");if(!f){printf("cannot write %s\n",fn);exit(1);}setvbuf(f,nullptr,_IOFBF,1<<22);uint32_t n=S.mats.size();fwrite(&n,4,1,f);for(auto&m:S.mats)ws(f,m.name);
  std::unordered_map<Geo*,int> id;std::vector<Geo*> gs;for(auto&o:S.objs)for(auto&g:o.g)if(id.emplace(g.get(),(int)gs.size()).second)gs.push_back(g.get());n=gs.size();fwrite(&n,4,1,f);for(auto*g:gs)wgeo(f,*g);
  n=S.objs.size();fwrite(&n,4,1,f);for(auto&o:S.objs){ws(f,o.name);int c=o.cast;fwrite(&c,4,1,f);std::vector<int> k;for(auto&g:o.g)k.push_back(id[g.get()]);wv(f,k);}n=S.geos.size();fwrite(&n,4,1,f);for(auto&g:S.geos)wgeo(f,*g);wv(f,S.insts);wv(f,S.pts);fclose(f);printf("%6.1fs world saved: %zu shapes, %zu copies\n",sec(),gs.size(),S.insts.size());}
void w2load(Scene&S,const char*fn){sec();FILE*f=fopen(fn,"rb");if(!f){printf("cannot read %s\n",fn);exit(1);}setvbuf(f,nullptr,_IOFBF,1<<22);uint32_t n;if(fread(&n,4,1,f)!=1)abort();std::vector<int> M(n);
  for(auto&m:M){std::string s=rs(f);float C,H,G;if(sscanf(s.c_str(),"lamp:%f:%f:%f",&C,&H,&G)==3&&!matKnown(s))registerMatFn(s,[=](Scene&q){Material m;m.name=s;vec3 e=lightcol(C,H,G),b=oklch(.92f,.04f,H);m.eval=[=](const Hit&h,Surf&z){float k=.55f+.45f*std::fabs(dot(h.ns,h.wo));z.base=b;z.emit=e*k;z.nee=true;z.rough=.3f;};return q.mat(m);});m=materialId(S,s);}
  if(getenv("W2_MATSONLY")){fclose(f);printf("materials only: %zu\n",M.size());return;}
  if(fread(&n,4,1,f)!=1)abort();std::vector<std::shared_ptr<Geo>> gs(n);for(auto&g:gs){g=rgeo(f);if(g->mat>=0)g->mat=M[g->mat];}if(fread(&n,4,1,f)!=1)abort();S.objs.resize(n);for(auto&o:S.objs){o.name=rs(f);int c;if(fread(&c,4,1,f)!=1)abort();o.cast=c;std::vector<int> k;rv(f,k);for(int i:k)o.g.push_back(gs[i]);}
  if(fread(&n,4,1,f)!=1)abort();for(uint32_t i=0;i<n;i++){auto g=rgeo(f);if(g->mat>=0)g->mat=M[g->mat];S.geos.push_back(g);}rv(f,S.insts);rv(f,S.pts);fclose(f);printf("%6.1fs world loaded: %zu shapes, %zu copies, %zu lamps\n",sec(),gs.size(),S.insts.size(),S.pts.size());}
