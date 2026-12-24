#include "render/render.h"
#include <cstdio>
#include <cstring>
#include <chrono>
#include <sys/stat.h>
std::vector<Camera> cameras(const World&W);
void buildCore(Scene&S,World&W,CloudField&C,bool noPrincess); // ring0
static const char* arg(int c,char**v,const char*k,const char*d=nullptr){for(int i=1;i+1<c;i++)if(!strcmp(v[i],k))return v[i+1];return d;}
static bool flag(int c,char**v,const char*k){for(int i=1;i<c;i++)if(!strcmp(v[i],k))return true;return false;}
static V3 parse3(const char*s){V3 r;sscanf(s,"%f,%f,%f",&r.x,&r.y,&r.z);return r;}
int main(int c,char**v){auto T0=std::chrono::steady_clock::now();auto el=[&]{return std::chrono::duration<double>(std::chrono::steady_clock::now()-T0).count();};
  g_threads=atoi(arg(c,v,"--threads","4"));std::string root=arg(c,v,"--root","."),cache=arg(c,v,"--cache",(root+"/cache").c_str());mkdir(cache.c_str(),0755);uint32_t seed=atoi(arg(c,v,"--seed","1"));
  World W;W.sunElevDeg=atof(arg(c,v,"--sunel","8.4"));W.sunAzDeg=atof(arg(c,v,"--sunaz","-52"));W.build(seed,cache);fprintf(stderr,"[world] %.1fs\n",el());
  Sky sky;sky.build(W.sunDir,seed);bool nocloud=flag(c,v,"--nocloud");CloudField C;C.build(W,sky,cache,nocloud);
  if(const char*rg=arg(c,v,"--regrade")){ // 描画済みHDR(.f.raw)だけを現像し直す: --regrade a.f.raw --out b.png
    Image f;if(!readRaw(rg,f))return 2;GradeOpts g;g.expo=atof(arg(c,v,"--expo","1"))*.5f;g.local=atof(arg(c,v,"--local",".5"));if(flag(c,v,"--audit"))g.bloom=0;GradeStats st;auto px=grade(f,g,st);writePNG(arg(c,v,"--out","regrade.png"),f.w,f.h,px);printf("%s white=%zu black=%zu gray=%zu (gray_fixed=%zu) of %zu\n",arg(c,v,"--out","regrade.png"),st.white,st.black,st.gray,st.fixedGray,st.n);return 0;}
  Scene S;S.mat("terrain",Mat(V3(.5f),.9f,Pat::Terrain));bool noP=flag(c,v,"--noprincess");buildCore(S,W,C,false);
  std::string zs=arg(c,v,"--zones","all");for(int n=1;n<=9;n++)for(ZoneReg*z=ZoneReg::head;z;z=z->next)if(z->n==n&&(zs=="all"||zs.find('0'+n)!=std::string::npos)){Rng R(seed*1000003ull+n*7717);S.curZone=n;size_t i0=S.insts.size(),s0=S.st.size();double t=el();z->fn(S,W,R);fprintf(stderr,"[zone] %s: %zu structures, %zu insts, %.1fs\n",z->name,S.st.size()-s0,S.insts.size()-i0,el()-t);}
  if(const char*p=arg(c,v,"--semantics")){S.writeSemantics(p);FILE*f=fopen((std::string(p)+".ids.txt").c_str(),"w");std::vector<int> cnt(S.st.size(),0);for(auto&i:S.insts)cnt[i.sid]++;for(auto&l:S.lights)if(l.sid>=0)cnt[l.sid]+=1000000;for(size_t i=0;i<S.st.size();i++)fprintf(f,"%s\t%d\n",S.st[i].id.c_str(),cnt[i]);fclose(f);fprintf(stderr,"[semantics] %zu entries\n",S.st.size());}
  if(flag(c,v,"--stats")){std::map<int,std::map<std::string,int>> q;for(auto&s:S.st)q[s.zone][s.role]++;for(auto&a:q){printf("zone %d:",a.first);for(auto&b:a.second)printf(" %s=%d",b.first.c_str(),b.second);printf("\n");}printf("structures %zu meshes %zu insts %zu lights %zu tris_unique %.2fM tris_inst %.2fM\n",S.st.size(),S.meshes.size(),S.insts.size(),S.lights.size(),S.triCount(false)*1e-6,S.triCount(true)*1e-6);}
  const char*cn=arg(c,v,"--cam");if(!cn)return 0;
  C.mistOn=!flag(c,v,"--audit")&&!nocloud&&!flag(c,v,"--nomist");C.hazeOn=flag(c,v,"--haze");C.hazeB*=atof(arg(c,v,"--hazek","1"));
  Renderer R;if(noP||!strcmp(cn,"02_wide_noprincess")){R.hideSid.assign(S.st.size(),0);for(size_t i=0;i<S.st.size();i++)if(S.st[i].id.rfind("princess",0)==0)R.hideSid[i]=1;}
  R.init(S,W,C,sky,!flag(c,v,"--noterrain"));fprintf(stderr,"[init] %.1fs\n",el());
  if(!nocloud)C.solveLight(flag(c,v,"--nolampgrid")?std::vector<Light>():S.lights,cache);else{C.lfar.init(4,4,4,{-1e5f,-1e4f,-1e5f},{1e5f,1e4f,1e5f});V3 a=sky.rad({0,1,0});for(auto&h:C.lfar.d)h=v2h({a.x,a.y,a.z,0});C.lnear.init(4,4,4,{1e8f,0,0},{1,1,1});}
  R.buildProbes(nocloud?2:4);
  std::vector<Camera> cams=cameras(W);std::string list=cn;std::vector<Camera> sel;if(list=="custom"){Camera k;k.name=arg(c,v,"--name","custom");k.eye=parse3(arg(c,v,"--eye","0,5,20"));k.at=parse3(arg(c,v,"--at","0,0,0"));k.hfov=atof(arg(c,v,"--fov","50"));k.w=960;k.h=540;sel.push_back(k);}else for(auto&k:cams)if(list=="all"||(list.find(k.name)!=std::string::npos))sel.push_back(k);
  RenderOpts op;op.spp=atoi(arg(c,v,"--spp","8"));op.timeLimit=atof(arg(c,v,"--time","0"));op.bounces=atoi(arg(c,v,"--bounces","3"));op.events=atoi(arg(c,v,"--events","2"));op.relief=atof(arg(c,v,"--relief","1.35"));op.sss=!flag(c,v,"--nosss");op.noVol=flag(c,v,"--novol");if(const char*r=arg(c,v,"--crop"))sscanf(r,"%d,%d,%d,%d",&op.x0,&op.y0,&op.x1,&op.y1);float scale=atof(arg(c,v,"--scale","1"));std::string out=arg(c,v,"--out","out");mkdir(out.c_str(),0755);std::string suf=arg(c,v,"--suffix","");float expo=atof(arg(c,v,"--expo","1"));bool dn=!flag(c,v,"--nodn");float dnb=atof(arg(c,v,"--dnblend","1"));
  for(auto k:sel){k.w=(int)lrintf(k.w*scale);k.h=(int)lrintf(k.h*scale);Image col,alb,nrm;std::vector<float> dep;std::vector<int> sid;int done;R.render(k,op,col,alb,nrm,dep,sid,done);std::string b=out+"/"+k.name+suf;Image fin=col;if(dn){writeRaw(b+".c.raw",col);writeRaw(b+".a.raw",alb);writeRaw(b+".n.raw",nrm);std::string cmd="timeout 200 /opt/oidn/bin/denoise "+b+".c.raw "+b+".a.raw "+b+".n.raw "+b+".o.raw";if(system(cmd.c_str())==0&&readRaw(b+".o.raw",fin)){if(dnb<1)for(size_t i=0;i<fin.d.size();i++)fin.d[i]=lerp(col.d[i],fin.d[i],dnb);writeRaw(b+".f.raw",fin);}else fprintf(stderr,"denoise failed\n");remove((b+".c.raw").c_str());remove((b+".a.raw").c_str());remove((b+".n.raw").c_str());remove((b+".o.raw").c_str());}
    GradeOpts g;g.expo=expo*k.expo*.5f;if(flag(c,v,"--audit"))g.bloom=0;GradeStats st;auto px=grade(fin,g,st);writePNG(b+".png",k.w,k.h,px);float ang=2*tanf(radians(k.hfov)*.5f)/k.w;std::vector<float> ds;for(float d:dep)if(d>0)ds.push_back(d);std::sort(ds.begin(),ds.end());auto q=[&](float f){return ds.empty()?0:ds[(size_t)(f*(ds.size()-1))]*ang;};printf("%s %dx%d spp=%d  m/px: at_target=%.5f p5=%.4f p50=%.4f p95=%.4f  white=%zu black=%zu gray=%zu (gray_fixed=%zu) of %zu  t=%.1fs\n",(k.name+suf).c_str(),k.w,k.h,done,len(k.at-k.eye)*ang,q(.05f),q(.5f),q(.95f),st.white,st.black,st.gray,st.fixedGray,st.n,el());fflush(stdout);} 
  return 0;}
