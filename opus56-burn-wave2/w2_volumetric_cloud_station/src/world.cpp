#include "kit.h"
#include <cstdio>
#include <cstring>
static float bil(const std::vector<float>&h,int n,float fx,float fz){fx=clampf(fx,0,n-1.001f);fz=clampf(fz,0,n-1.001f);int X=(int)fx,Z=(int)fz;float u=fx-X,v=fz-Z;const float*p=&h[(size_t)Z*n+X];return (p[0]*(1-u)+p[1]*u)*(1-v)+(p[n]*(1-u)+p[n+1]*u)*v;}
float HField::at(float x,float z)const{return bil(h,n,(x-x0)/cell,(z-z0)/cell);} 
float HField::shadeAt(float x,float z)const{return shade.empty()?0:bil(shade,n,(x-x0)/cell,(z-z0)/cell);} 
float HField::flowAt(float x,float z)const{return flow.empty()?0:bil(flow,n,(x-x0)/cell,(z-z0)/cell);} 
float World::terrainH(float x,float z)const{ if(near.in(x,z)){float m=std::min(std::min(x-near.x0,near.x0+near.cell*(near.n-1)-x),std::min(z-near.z0,near.z0+near.cell*(near.n-1)-z));float w=sat(m/600);float a=near.at(x,z);return w>=1?a:lerp(far.at(x,z),a,w);} return far.at(x,z);} 
V3 World::terrainN(float x,float z,float e)const{return norm(V3(terrainH(x-e,z)-terrainH(x+e,z),2*e,terrainH(x,z-e)-terrainH(x,z+e)));}
float World::shadeT(float x,float z)const{return near.in(x,z,50)?near.shadeAt(x,z):far.shadeAt(x,z);} 
float World::flowAt(float x,float z)const{return near.in(x,z,50)?near.flowAt(x,z):far.flowAt(x,z);} 
// ---- 地形の原形 ----
static float peakShape(const Peak&p,float x,float z,int seed){float dx=x-p.c.x,dz=z-p.c.y;float d=sqrtf(dx*dx+dz*dz);if(d>p.r*1.7f)return 0;float a=atan2f(dz,dx);
  float wa=a+.35f*gnoise2(dx*2.2f/p.r,dz*2.2f/p.r,seed+31)*sat(d/p.r*3);float sp=1-std::fabs(sinf(p.spurs*.5f*wa+p.phase));sp=powf(sp,1.4f);float R=p.r*(.70f+.55f*sp*sat(d/p.r*4));float t=sat(1-d/R);return powf(t,1.28f);} 
static void erode(HField&F,int drops,uint32_t seed,float strength){ // 粒子水流浸食（堆積つき）
  int n=F.n;auto&h=F.h;F.flow.assign(h.size(),0);std::vector<int> hdrop(1);
  int nb=64; // 分割並列: 粒子の開始点を帯で分け、競合は許容（結果は概ね安定）
  parFor(nb,[&](int b){Rng r(hash2(seed,b));for(int k=0;k<drops/nb;k++){float x=r.r(2,n-3),z=r.r(2,n-3);float dx=0,dz=0,sp=1,w=1,sed=0;for(int s=0;s<72;s++){int X=(int)x,Z=(int)z;float u=x-X,v=z-Z;size_t i=(size_t)Z*n+X;float a=h[i],bb=h[i+1],c=h[i+n],d=h[i+n+1];float gx=(bb-a)*(1-v)+(d-c)*v,gz=(c-a)*(1-u)+(d-bb)*u;float hh=(a*(1-u)+bb*u)*(1-v)+(c*(1-u)+d*u)*v;dx=dx*.12f-gx*.88f;dz=dz*.12f-gz*.88f;float l=sqrtf(dx*dx+dz*dz);if(l<1e-5f)break;dx/=l;dz/=l;float nx=x+dx,nz=z+dz;if(nx<2||nz<2||nx>n-3||nz>n-3)break;int X2=(int)nx,Z2=(int)nz;float u2=nx-X2,v2=nz-Z2;size_t j=(size_t)Z2*n+X2;float h2=(h[j]*(1-u2)+h[j+1]*u2)*(1-v2)+(h[j+n]*(1-u2)+h[j+n+1]*u2)*v2;float dh=h2-hh;float cap=std::max(-dh/F.cell,.012f)*sp*w*5.f*strength*F.cell*.12f;F.flow[i]+=w*.2f;
      if(sed>cap||dh>0){float dep=dh>0?std::min(dh,sed):(sed-cap)*.25f;sed-=dep;h[i]+=dep*(1-u)*(1-v);h[i+1]+=dep*u*(1-v);h[i+n]+=dep*(1-u)*v;h[i+n+1]+=dep*u*v;}
      else{float er=std::min((cap-sed)*.35f,-dh*.9f);for(int jz=-1;jz<=1;jz++)for(int jx=-1;jx<=1;jx++){float ww=(jx==0&&jz==0)?.28f:((jx==0||jz==0)?.11f:.07f);h[i+jz*n+jx]-=er*ww;}sed+=er;}
      sp=sqrtf(std::max(0.f,sp*sp*.92f+std::max(-dh,0.f)/F.cell*.7f));w*=.978f;x=nx;z=nz;}}});}
static void thermal(HField&F,int it,float talus){int n=F.n;std::vector<float> o;for(int k=0;k<it;k++){o=F.h;parFor(n-2,[&](int zz){int z=zz+1;for(int x=1;x<n-1;x++){size_t i=(size_t)z*n+x;float c=o[i],s=0;const int nb[4]={-1,1,-n,n};for(int q:nb){float d=o[i+q]-c;float t=talus*F.cell;if(d>t)s+=(d-t)*.12f;else if(d<-t)s+=(d+t)*.12f;}F.h[i]=c+s;}},16);}}
static bool loadF(const std::string&f,std::vector<float>&v,size_t n){FILE*p=fopen(f.c_str(),"rb");if(!p)return false;v.resize(n);bool ok=fread(v.data(),4,n,p)==n;fclose(p);return ok;}
static void saveF(const std::string&f,const std::vector<float>&v){FILE*p=fopen(f.c_str(),"wb");if(!p)return;fwrite(v.data(),4,v.size(),p);fclose(p);} 
static float ellipse(float x,float z,V2 c,float azDeg,float rl,float rw){float a=radians(azDeg);float ux=sinf(a),uz=-cosf(a);float dx=x-c.x,dz=z-c.y;float l=dx*ux+dz*uz,w=dx*uz-dz*ux;return sqrtf(sqr(l/rl)+sqr(w/rw));}
// ---- 雲海の巨視形 ----
float World::deckTopFar(float x,float z)const{ // 広域: うねり＋対流細胞＋重力波
  float wx=x+140*gnoise2(x/700,z/700,seed+5),wz=z+140*gnoise2(x/700,z/700,seed+6);float f1,f2;uint32_t id;worley2(wx/980,wz/980,seed+11,f1,f2,id);float c1=(1-sat(f1*1.15f)*sat(f1*1.15f))*(0.55f+.9f*h2f(id));worley2(wx/360+3.1f,wz/360,seed+12,f1,f2,id);float c2=(1-sat(f1*1.2f)*sat(f1*1.2f))*(.45f+1.1f*h2f(id));
  float wave=sinf((x*.62f+z*.78f)/88.f+2.2f*gnoise2(x/1500,z/1500,seed+7));float big=gnoise2(x/4200,z/4200,seed+8);
  float heap=ridged2(wx/1250+5.2f,wz/1250,3,seed+41);heap*=heap; /*500m級の雲の背と谷: 低い太陽の長い影を受ける*/return -118+66*c1+30*c2+58*heap+7*wave*sat(.5f+gnoise2(x/2600,z/2600,seed+9))+34*big; }
float World::calm(float x,float z,float*cap)const{ // 0..1: 眺めの回廊（塔への見通し・遠景の高架）。cap に雲頂の上限を返す
  float c=1e9f,k=0;float d0=sqrtf(x*x+z*z);float D=sqrtf(tower.x*tower.x+tower.z*tower.z);float az=atan2f(x,-z),ta=atan2f(tower.x,-tower.z);float da=std::fabs(remainderf(az-ta,TAU))*180/PI;
  if(d0>700&&d0<D+400){float a=(1-smooth(4.5f,11.f,da))*smooth(700,1000,d0)*(1-smooth(D+60,D+400,d0));if(a>0){k=a;c=9.2f-49.f*d0/D-15;}}
  float dt=sqrtf(sqr(x-tower.x)+sqr(z-tower.z));if(dt<2300)for(int i=0;i<2;i++){float dist;float s=farTracks[i]->nearest({x,-40,z},&dist);float y=farTracks[i]->at(s).y;float a=1-smooth(55,190,dist);if(a>0){float cc=y-15;if(a>k)k=a;c=std::min(c,lerp(cc,std::min(c,cc+40),1-a));}}
  if(dt<420){float a=1-smooth(180,420,dt);k=std::max(k,a);c=std::min(c,-58.f+40*(1-a));}
  if(cap)*cap=c;return k;}
float World::deckTop(float x,float z)const{ float t=deckTopFar(x,z);float d0=sqrtf(x*x+z*z);{float cap;float k=calm(x,z,&cap);if(k>0&&t>cap)t=lerp(t,cap+5*gnoise2(x/170,z/170,seed+33),k);}
  t-=26*(1-smooth(120,620,d0));
  if(d0<4500){ float dist;float s=track->nearest({x,0,z},&dist);V3 q=track->at(s);
    float along=s-sStation; // 西(塔)方向が正
    float nz=.5f+.5f*gnoise2(s/60,3.3f,seed+21);
    if(along>34){t=std::min(t,lerp(q.y-10.f-8.f*nz,t,smooth(45,260,dist))); // 線路の両側は雲頂を軌道より下げ、橋が見えるようにする
      float ridge=smooth(92,150,along+16*nz)*(1-smooth(560,720,along));float bank=smooth(283,325,along)*(1-smooth(560,720,along)); /*通過後の雲の層: 線路を覆い、列車が切り裂いた溝が後ろで閉じる*/float tl=trainHead-sStation+112,wv=trainHead>0?smooth(tl+4,tl+24,along)*(1-smooth(tl+92,tl+150,along)):0; /*尾の後ろ約90m: 雲が線路より高く寄せ返し、溝が V 字に狭まって閉じる*/bank=std::max(bank,wv);float half=lerp(13,20,nz);V3 tg=track->tan(s);bool rs=dot(V3(x-q.x,0,z-q.z),norm(cross(tg,V3(0,1,0))))>0; // 右(裂け目側)は急に落として眺めを空ける
      float rf=rs?lerp(.42f,.62f,smooth(283,325,along)):1.f;
      float up=q.y-17+13.6f*ridge+1.8f*nz-.9f;if(rs)up-=11.f*ridge*(1-bank)*smooth(-2.f,13.f,dist);up-=3.f*bank;up+=(10.6f+2.2f*nz)*wv;up=lerp(up,-30.f,smooth(1500,2600,along)*.8f);up=lerp(-34.f,up,smooth(34,74,along));
      float fall=lerp(9.f,rs?lerp(40.f,26.f,bank):30.f,ridge)*powf(smooth(half,lerp(90.f,190.f*rf,ridge),dist),.8f);up-=fall;float k=1-smooth(lerp(40.f,150.f*rf,ridge),lerp(90.f,240.f*rf,ridge),dist);t=lerp(t,std::max(t,up),k);}
    else if(along<-60){float up=q.y-15+7*nz;float w=20+14*nz;float k=1-smooth(w*.4f,w*3.f,dist);t=lerp(t,std::max(t,up),k*(smooth(60,160,-along)));}
    float ds=sqrtf(sqr((x-1)/1.5f)+sqr(z+2));float k=1-smooth(7,30,ds);t=lerp(t,std::max(t,-19.f),k); }
  float th=terrainH(x,z);if(th>-420){t+=38*smooth(-320,-60,th-0.f)*(.6f+.8f*sat(.5f+gnoise2(x/500,z/500,seed+23)));}
  if(d0>700){float cap;float k=calm(x,z,&cap);if(k>0&&t>cap)t=lerp(t,cap+4*gnoise2(x/90,z/90,seed+34),k);} /*山裾で盛り上がる雲も高架は隠さない*/
  return t; }
float World::deckThick(float x,float z)const{ float th=112+52*gnoise2(x/1700,z/1700,seed+14);th*=1-.45f*(1-smooth(500,1500,sqrtf(sqr(x+250)+sqr(z+620))));
  // 切れ間: 主裂け目（駅の北北西）＋規則的に散る窓
  float wx=x+70*gnoise2(x/210,z/210,seed+15)+30*gnoise2(x/80,z/80,seed+16),wz=z+70*gnoise2(x/210,z/210,seed+17)+30*gnoise2(x/80,z/80,seed+18);
  float e=ellipse(wx,wz,{-228,-548},-23,500,215);float g=1-smooth(.62f,1.12f,e);
  e=ellipse(wx,wz,{250,-420},20,170,80);g=std::max(g,.8f*(1-smooth(.6f,1.15f,e)));
  e=ellipse(wx,wz,{-330,190},60,200,90);g=std::max(g,1-smooth(.6f,1.15f,e));
  e=ellipse(wx,wz,{280,350},-50,210,105);g=std::max(g,1-smooth(.6f,1.15f,e));
  float f1,f2;uint32_t id;worley2(wx/1500+.4f,wz/1500,seed+19,f1,f2,id);float open=h2f(hash32(id+5));if(open<.62f){float R=.17f+.16f*h2f(id);float gg=1-smooth(R*.7f,R*1.35f,f1);g=std::max(g,gg);} 
  float cov=gnoise2(wx/2400,wz/2400,seed+20);g=std::max(g,smooth(.34f,.52f,cov));
  if(g>.01f&&sqr(x+228)+sqr(z+548)>sqr(760)&&sqr(x-60)+sqr(z-100)>sqr(620)){float tm=terrainH(x,z);for(int k=0;k<6;k++)tm=std::max(tm,terrainH(x+230*cosf(k*TAU/6),z+230*sinf(k*TAU/6)));g*=1-smooth(-790,-640,tm);} /*散らばる窓は谷の上だけに開け、山裾の急斜面の上では雲で閉じる*/
  float dist=1e9;if(x*x+z*z<sqr(4500)){float s=track->nearest({x,0,z},&dist);float along=s-sStation;if(along>20){float w=lerp(23,28,smooth(300,900,along));g*=smooth(w*.7f,w*1.9f,dist);} float ds=sqrtf(x*x+sqr(z+3));g*=smooth(18,44,ds);} 
  float hT=terrainH(x,z);g*=1-smooth(-330,-120,hT);
  return lerp(th,-90.f,g); }
void World::build(uint32_t sd,const std::string&cache){ seed=sd;Rng R(sd*7919+13);
  float a=radians(sunAzDeg),e=radians(sunElevDeg);sunDir=norm(V3(sinf(a)*cosf(e),sinf(e),-cosf(a)*cosf(e)));
  auto j=[&](float s){return sd==1?0.f:R.r(-s,s);};
  tower=dirAz(-20+j(5),3200+j(300),-60);
  struct Q{const char*id;float az,d,H,r;};
  std::vector<Q> q={{"peak_asagi",4,2700,620,1900},{"peak_kurogane",-45,4300,640,2000},{"peak_shirayuki",-33,6800,1320,2900},{"peak_ohmine",-10.5f,8200,1650,3300},{"peak_yuhi",-61.5f,6100,700,2400},{"peak_midori",17,4600,1050,2350},{"peak_tenjiku",-24.5f,11800,2100,4300},{"peak_hinata",-73,3300,470,1750},
    {"peak_aoba",41,3700,860,2000},{"peak_komorebi",74,5000,1150,2500},{"peak_suzu",108,3200,560,1750},{"peak_hoshi",149,4700,980,2300},{"peak_kasumi",189,3900,690,1950},{"peak_tomoshibi",228,5200,1080,2500},{"peak_nagi",263,3700,520,1800}};
  for(auto&k:q){Peak p;p.id=k.id;V3 c=dirAz(k.az+j(6),k.d*(1+j(.1f)),0);p.c={c.x,c.z};p.H=k.H*(1+j(.2f));p.r=k.r;p.phase=R.r(0,TAU);p.spurs=5+R.i(3);p.ring=2;peaks.push_back(p);} 
  for(int i=0;i<22;i++){Peak p;p.id="far_peak_"+std::to_string(i);float az=i*360.f/22+R.r(-7,7);V3 c=dirAz(az,R.r(14500,23500),0);p.c={c.x,c.z};p.H=R.r(1000,2500);p.r=R.r(3800,6200);p.phase=R.r(0,TAU);p.spurs=5+R.i(4);p.ring=3;peaks.push_back(p);} 
  // 線路（本線）
  std::vector<V3> tp={{290,-34,-2010},{330,-32,-1600},{300,-29,-1250},{252,-26,-900},{272,-20,-600},{287,-15,-340},{268,-10,-200},{228,-6,-92},{160,-3,-22},{90,-1.3f,2.6f},{30,-.95f,4.2f},{0,-.95f,4.2f},{-20,-.95f,4.2f},{-44,-1.f,3.6f},{-72,-1.6f,-5},{-97,-2.6f,-30},{-111,-3.6f,-70},{-119,-4.6f,-115},{-134,-5.8f,-165},{-166,-7.5f,-226},{-228,-10,-300},{-322,-14,-392},{-430,-18,-525},{-502,-22,-705},{-522,-26,-950},{-486,-30,-1250},{-522,-33,-1600},{-700,-36,-2050},{-900,-38,-2500}};
  if(sd!=1)for(size_t i=0;i<tp.size();i++){float w=(i>=8&&i<=15)?0:1;tp[i].x+=w*R.r(-40,40);tp[i].z+=w*R.r(-40,40);} 
  V3 toT=norm(V3(-900-tower.x,0,-2500-tower.z));tp.push_back({tower.x+toT.x*150,-39,tower.z+toT.z*150});
  track=std::make_shared<Spline>(tp);sStation=track->nearest({-12.5f,-.95f,4.2f});trainHead=track->nearest({-115.5f,-4.2f,-93});
  auto pk=[&](int i,float az,float up){V3 c(peaks[i].c.x,up,peaks[i].c.y);return c+dirAz(az,1,0)*(peaks[i].r*.40f);} ;
  auto inn=[&](int i,float az,float up){V3 e=pk(i,az,up);return V3(lerp(e.x,peaks[i].c.x,.42f),up,lerp(e.z,peaks[i].c.y,.42f));}; // 峰の中まで延ばす（坑口は地形との交点に置かれる）
  farTracks.clear();V3 tw(tower.x,-40,tower.z);
  farTracks.push_back(std::make_shared<Spline>(std::vector<V3>{tw+V3(-150,0,30),tw+V3(-430,2,-12),tw+V3(-780,4,-60),pk(1,80,-36),inn(1,80,-34)}));
  farTracks.push_back(std::make_shared<Spline>(std::vector<V3>{tw+V3(150,0,-20),tw+V3(420,-3,-180),tw+V3(800,0,-420),tw+V3(1140,4,-690),pk(5,-110,-32),inn(5,-110,-30)}));
  farTracks.push_back(std::make_shared<Spline>(std::vector<V3>{pk(2,75,-38),V3(-2250,-38,-6480),V3(-2130,-40,-7060),pk(3,-95,-36)}));
  // 地形
  near.n=2048;near.cell=7;near.x0=near.z0=-7*2047*.5f;far.n=2048;far.cell=27.5f;far.x0=far.z0=-27.5f*2047*.5f;
  std::string key=cache+"/terr_v6_s"+std::to_string(sd)+"_";
  auto h0=[&](float x,float z,bool fine){float fl=-1000+26*fbm2(x/1500,z/1500,4,sd+40)+9*fbm2(x/260,z/260,3,sd+44);float m=0;float wx=x+110*gnoise2(x/620,z/620,sd+41)+(fine?34*gnoise2(x/170,z/170,sd+43):0),wz=z+110*gnoise2(x/620,z/620,sd+42)+(fine?34*gnoise2(x/170,z/170,sd+45):0);float best=0;for(auto&p:peaks){float s=peakShape(p,wx,wz,sd);if(s<=0)continue;float H=(p.H+1000)*s;best=smax(best,H,160);m=std::max(m,s);} 
    float rd=ridged2(x/760,z/760,6,sd+50,.52f)-.42f;float rd2=ridged2(x/210,z/210,4,sd+60,.55f)-.4f;float amp=smooth(0,.25f,m);float dc=sqrtf(x*x+z*z);float hills=ridged2(x/2600,z/2600,5,sd+70)*smooth(9000,16000,dc)*420;
    return fl+best+amp*(1-.55f*smooth(.75f,1,m))*(rd*330+rd2*70)+hills;};
  bool ok=loadF(key+"fh",far.h,(size_t)far.n*far.n)&&loadF(key+"ff",far.flow,(size_t)far.n*far.n)&&loadF(key+"nh",near.h,(size_t)near.n*near.n)&&loadF(key+"nf",near.flow,(size_t)near.n*near.n);
  if(!ok){ for(HField*F:{&far,&near}){F->h.resize((size_t)F->n*F->n);parFor(F->n,[&](int z){for(int x=0;x<F->n;x++){float X=F->x0+x*F->cell,Z=F->z0+z*F->cell;F->h[(size_t)z*F->n+x]=h0(X,Z,F==&near);}},8);
      erode(*F,F==&near?3400000:1600000,sd+(F==&near),F==&near?1.f:1.2f);thermal(*F,F==&near?10:5,F==&near?1.15f:.95f);} 
    saveF(key+"fh",far.h);saveF(key+"ff",far.flow);saveF(key+"nh",near.h);saveF(key+"nf",near.flow);} 
  for(auto&p:peaks){float b=-1e9;V3 bp;float st=p.ring==2?14.f:50.f;for(float dz=-p.r*.35f;dz<=p.r*.35f;dz+=st)for(float dx=-p.r*.35f;dx<=p.r*.35f;dx+=st){float h=terrainH(p.c.x+dx,p.c.y+dz);if(h>b){b=h;bp={p.c.x+dx,h,p.c.y+dz};}}p.top=bp;} 
  // 積雲の塔（雲塊）: 位置は規則＋乱数、形は volume 側の「上昇気塊の再帰」で作る
  auto cu=[&](float az,float d,float h,float r){V3 c=dirAz(az+j(8),d,0);cumuli.push_back({{c.x,c.z},-110,h,r,R.next()});if(h<390)return;Rng Q((uint32_t)((az+400)*97)*2654435761u+seed*7919u); /*他の雲の乱数列は動かさない*/ /*大きな積雲は一枚の壁にせず、高さの違う塔(対流の泡)を周りに従える*/int n=7+Q.i(4);for(int i=0;i<n;i++){float a=TAU*(i+Q.r(-.35f,.35f))/n,q=r*Q.r(.55f,1.02f),hh=h*(i%3==0?Q.r(.62f,.86f):Q.r(.26f,.55f)),rr=std::max(r*Q.r(.26f,.44f)*(.7f+.4f*hh/h),hh*.36f);cumuli.push_back({{c.x+cosf(a)*q,c.z+sinf(a)*q},-110,hh,rr,Q.next()});}};
  cu(-62,5000,820,560);cu(-55.5f,7400,430,520);cu(-39.5f,9300,1250,1000);cu(-28,9800,760,900);cu(-3.5f,9000,560,520);cu(-7.5f,7600,330,380);cu(10,7200,820,700);cu(24,8500,1200,900);cu(-50,2350,150,210);cu(-31,2500,120,190);cu(-9,1900,95,150);cu(-13,5200,300,380);cu(-26,5600,240,330);
  cu(60,6500,900,700);cu(95,8200,1300,1000);cu(135,7000,800,700);cu(170,8800,1200,950);cu(205,6600,700,600);cu(240,8600,1300,1000);cu(275,6000,600,500);
  auto farD=[&](V3 c){float m=1e9f,q;for(int i=0;i<2;i++){farTracks[i]->nearest({c.x,-40,c.z},&q);m=std::min(m,q);}return m;}; /*遠景の高架を雲塊で埋めない*/
  for(int i=0;i<60;i++){float az=R.r(-180,180),d=700*powf(12.f,R.u());V3 c=dirAz(az,d,0);float h=R.r(45,150)*(1+d/7000);bool bad=terrainH(c.x,c.z)>-300||deckThick(c.x,c.z)<30;float dd;track->nearest(c,&dd);if(dd<h*1.5f+45||farD(c)<h*1.5f+70||bad||(d<1300&&az>-60&&az<12&&h>70))continue;cumuli.push_back({{c.x,c.z},-110,h,h*R.r(1.0f,1.7f),R.next()});} 
  // 中くらいの雲塊の群れ: 雲原に背・谷・影を作る（塔と列車への眺めは遮らない高さに抑える）
  {Rng Q(sd*331+17);for(int g=0;g<150;g++){float az=Q.r(-180,180),d=330*powf(26.f,powf(Q.u(),.85f));V3 g0=dirAz(az,d,0);float gs=lerp(60.f,230.f,smooth(400,3000,d));int n=2+Q.i(4);for(int k=0;k<n;k++){float a=Q.u()*TAU,q=gs*sqrtf(Q.u())*1.6f;V3 c=g0+V3(cosf(a)*q,0,sinf(a)*q*.6f);float dc=sqrtf(c.x*c.x+c.z*c.z),ac=atan2f(c.x,-c.z)*180/PI;float cap;float cm=calm(c.x,c.z,&cap);float dd;track->nearest(c,&dd);if(dd<95||dc<240||cm>.25f||terrainH(c.x,c.z)>-300||deckThick(c.x,c.z)<30)continue;float top=deckTopFar(c.x,c.z)+gs*Q.r(.18f,.62f);bool look=ac>-72&&ac<16;float lim=look?(dc<900?-34.f:lerp(-26.f,34.f,smooth(900,4200,dc))):lerp(-20.f,70.f,smooth(300,1200,dc));top=std::min(top,lim);float h=top+110;if(h<34)continue;float cr=h*Q.r(.75f,1.35f);uint32_t cs=Q.next();if(farD(c)<cr+60||(dc<900&&dd<cr*.75f+45))continue;cumuli.push_back({{c.x,c.z},-110,h,cr,cs});}}} 
  // 影の履歴: 太陽高度 24°→現在 を16段。各段で陰った格子に最初の段番号を残す
  std::string sk=key+"shade4_"+std::to_string((int)(sunElevDeg*10))+"_"+std::to_string((int)(sunAzDeg*10))+"_";
  if(!(loadF(sk+"f",far.shade,far.h.size())&&loadF(sk+"n",near.shade,near.h.size()))){
    for(HField*F:{&far,&near}){F->shade.assign(F->h.size(),0);const int K=16;parFor(F->n,[&](int zi){for(int xi=0;xi<F->n;xi++){size_t i=(size_t)zi*F->n+xi;float X=F->x0+xi*F->cell,Z=F->z0+zi*F->cell,Y=F->h[i]+2;float mt=-1e9; // 太陽方位の地平線仰角（現在の方位で近似）
          V3 h=norm(V3(sunDir.x,0,sunDir.z));float d=F->cell*1.2f;while(d<26000){float hh=terrainH(X+h.x*d,Z+h.z*d);mt=std::max(mt,(hh-Y)/d);if(Y+d*.125f>3400)break;d*=1.055f;d+=F->cell*.4f;} 
          float hor=atanf(mt)*180/PI;float tt=0;for(int k=0;k<K;k++){float el=lerp(24.f,sunElevDeg,k/(K-1.f));if(hor>el){tt=1-k/(float)K;break;}}F->shade[i]=tt;}},8);} 
    saveF(sk+"f",far.shade);saveF(sk+"n",near.shade);} 
}
