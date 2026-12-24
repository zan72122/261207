// c1.h — C1 歯車花壇（パルテール）：幹線の花壇歯車に噛み合う花壇を接ぎ木し、間を縁石・砂利・生垣・刈り込みで埋める
#pragma once
#include "common.h"
namespace z3 {
struct C1 {std::map<std::string,int> g;std::vector<Bed> beds;Plan plan;int rillN=-1,rillW=-1,rillX=-1,rillE=-1;};
static C1 gC1;
static void c1Water(World&W){ // 揚水ポンプの吐き口から北の花壇列へ。幹線の水路とは別の根（ポンプが水を上げ始めた時刻は最初の桶がこぼれた時刻と同じとみなす）
  Water&H=*W.H;auto add=[&](const char*n,std::vector<vec3> p,float w,int f,double s){int i=H.add(n,p,w,f,s);return i;};
  gC1.rillN=add("pumphouse.rill",{{19.5f,-2.700f,-23.0f},{18.0f,-2.710f,-25.0f},{15.0f,-2.720f,-26.45f},{12.2f,-2.735f,-25.4f},{9.6f,-2.742f,-24.3f},{5.6f,-2.755f,-24.55f},{2.9f,-2.765f,-23.6f}},.40f,-1,.36);
  gC1.rillW=add("parterre.west-rill",{{2.9f,-2.765f,-23.6f},{.8f,-2.772f,-22.7f},{-1.2f,-2.780f,-20.95f},{-5.0f,-2.792f,-20.9f},{-7.0f,-2.80f,-22.9f}},.32f,gC1.rillN,.52);
  gC1.rillX=add("parterre.north-rill",{{2.9f,-2.765f,-23.6f},{1.35f,-2.775f,-26.9f},{-.4f,-2.785f,-28.6f},{-1.3f,-2.80f,-32.6f},{-1.6f,-2.815f,-37.0f},{-2.3f,-2.83f,-41.5f}},.32f,gC1.rillN,.48);
  gC1.rillE=add("eastgarden.rill",{{21.0f,-2.700f,-23.0f},{23.6f,-2.705f,-21.6f},{28.f,-2.72f,-20.6f},{31.5f,-2.73f,-17.2f},{34.2f,-2.74f,-13.4f},{40.3f,-2.76f,-11.9f}},.40f,-1,.30);H.solve(W.M.T);}
static void c1Gears(World&W,const std::vector<LRow>&L,Rng&r){keepLandings(gC1.plan,1);Mech&M=W.M;Plan&P=gC1.plan;double y=GARDEN_Y+.27;std::vector<int> net=gTrunk.beds;int bi=0;for(int g:gTrunk.beds){gC1.g[M.G[g].name]=g;gC1.beds.push_back(bedOf(W,g));bi++;}for(int g:gTrunk.plazaChain){dvec3 c=M.centre(g);if(c.z<-8.5){net.push_back(g);gC1.g[M.G[g].name]=g;gC1.beds.push_back(bedOf(W,g));}}
  auto ok=[&](vec2 p,float ra){float cn=Terrain::canal(p.x,p.y);if(cn<CANAL_W*.5f+1.35f+ra)return false;if(p.y+ra>-12.2f)return false;if(p.x-ra<-14.6f||p.x+ra>17.7f)return false;if(p.x-ra<SPRING_X+7.0f&&p.y-ra<-23.7f)return false;
    /* 水路の開いた所を塞がない（1割まで重なってよい） */for(int k:{gRills.parterre,gC1.rillN}){const Reach&q=W.H->R[k];for(size_t i=0;i<q.c.size();i+=2){float d=length(xz(q.c[i])-p);if(d<ra-(k==gRills.parterre?.55f:.95f))return false;}}return true;};
  std::map<std::string,int> pal;for(auto&l:L)if(l.k=="bed"){bool pl=l[0]>0;GearStyle st=pl?bedStyle(r.f()<.3f?2:4):armStyle(1+(int)(net.size()%3),net.size()%4==1?2:0);st.look=pl?((int)net.size()%3==0?0:4):st.look;int g=attach(W,y,.16,{l[1],l[2]},(int)l[3],(int)l[4],st,(pl?"parterre.bed.":"parterre.wheel.")+l.s,ok,net);if(g<0)continue;net.push_back(g);gC1.g[l.s]=g;pal[l.s]=(int)l[5];gC1.beds.push_back(bedOf(W,g));}
  for(auto&b:gC1.beds)P.disc(b.c,b.ra,0);
  // 花を植える：幹線の皿形と新しい花壇
  int k=0;for(auto&kv:gC1.g){const Gear&G=M.G[kv.second];if(G.st.body!=4)continue;Bed b=bedOf(W,kv.second);double w=wetRim(W,b.c,b.ra,b.y);int pl=pal.count(kv.first)?pal[kv.first]:(kv.first=="parterre.gear.1"?0:kv.first=="parterre.gear.2"?2:1);plantBed(W,kv.second,31+7*k++,1,w<0?w:w*1.9,pl);}
  // 段の花壇：同じ軸の上に小さな皿をもう一段。軸を伸ばすだけなので同じ速さで回る
  for(auto&l:L)if(l.k=="tier"&&gC1.g.count(l.s)){int g0=gC1.g[l.s];int s=M.G[g0].shaft;GearStyle st=bedStyle(0);st.width=.26f;int g=M.gear(s,.15,(int)l[0],l[1]-M.S[s].p.y,st,EXT,"parterre.tier."+l.s.substr(l.s.rfind('.')+1));Bed b=bedOf(W,g0);double w=wetRim(W,b.c,b.ra,b.y);plantBed(W,g,91+k++,1,w<0?w:w*1.9,(int)l[2]);M.S[s].r=.12f;}}
static void c1Rows(World&W,const std::vector<LRow>&L,Rng&r){for(auto&l:L)if(l.k=="row"){auto sp=l.s.find(' ');std::string g=l.s.substr(0,sp),id=l.s.substr(sp+1);if(!gC1.g.count(g))continue;RowOpt o;o.n=(int)l[2];o.h=l[3];o.sp=l[4];o.pal=(int)l[5];o.lod=0;camRow(W,gC1.plan,id,gC1.g[g],{l[0],l[1]},o,r,[&](vec2 p){return (float)W.H->wetFor(v3(p,GARDEN_Y),W.M.T,5.f);});}}
static float c1Region(vec2 p){ // C1 の外形。西は大ゼンマイの前庭（Z2）、北は運河、南は台地の階段（Z1）に譲る
  float n=canalSide(p)-(CANAL_W*.5f+1.15f);float w=p.y>-20.2f?p.x+13.6f:std::max(p.x+7.0f,std::min(p.x+13.6f,p.y+20.2f));if(p.y<-20.2f&&p.x<-7.f&&length(p-vec2(-7.9f,-23.6f))<2.6f)w=std::max(w,2.6f-length(p-vec2(-7.9f,-23.6f)));float s=-13.6f-p.y;if(std::fabs(p.x-1.f)<3.4f)s=std::max(s,-11.6f-p.y);return std::min(std::min(n,w),std::min(std::min(s,18.6f-p.x),p.y+55.f));}
static void c1Ground(World&W,Rng&r){Plan&P=gC1.plan;P.region=c1Region;Water&H=*W.H;float gy=GARDEN_Y;std::vector<int> rl={gRills.parterre,gC1.rillN,gC1.rillW,gC1.rillX};for(int i:rl)P.line(H.R[i].path.size()?H.R[i].c:H.R[i].path,.12f,1);
  auto dR=[&](vec2 p){return P.d(p,2)+.12f;};// 水路の中心線からの距離
  for(int i:rl){std::vector<vec3> t;for(size_t k=0;k<H.R[i].c.size();k+=3)t.push_back(H.R[i].c[k]+vec3(0,-.45f,0));t.push_back(H.R[i].c.back()+vec3(0,-.45f,0));W.T.trench(t,.95f,0,.9f);}
  const float x0=-15,z0=-56,x1=19,z1=-11;auto wetAt=[&](vec2 p){return (float)W.H->wetFor(v3(p,gy),W.M.T,5.f);};
  maskSet(W,x0,z0,x1,z1,[&](vec2 p,float*w)->int{float g=c1Region(p);if(g<-.4f)return -1;*w=sat(g+.6f);float d=std::min(P.d(p,15),g+1.1f);if(P.d(p,1)<.2f)return 0;if(d<1.40f)return 0;if(d<2.3f)return 1;return p.y<-31?3:1;});
  // 濡れた縁：先端まで
  for(int i:rl){const Reach&q=H.R[i];std::vector<vec3> t;for(size_t k=0;k<q.c.size()&&q.s[k]<q.front;k+=4)t.push_back(q.c[k]);if(t.size()>1)W.T.paint(t,.75f,2,.55f,.7f);}
  auto ripple=[=](vec2 p){return gy+.012f+.012f*noise(vec3(p.x*1.9f,1,p.y*1.9f))+.006f*noise(vec3(p.x*7.f,2,p.y*7.f))-.05f*smooth(-.55f,-1.15f,c1Region(p));/* 縁は元の地面へ潜らせて継ぎ目を消す */};
  groundSkin(W,x0,z0,x1,z1,.15f,[&](vec2 p){return c1Region(p)>-1.2f&&dR(p)>.30f&&P.d(p,8)>-.1f;},ripple);
  Bin fl;discFloor(fl,W.K.cobble({.70f,.034f,72},.19f),[&](vec2 p){return P.d(p,1)<.26f&&dR(p)>.30f&&p.y<-13.0f;},x0,z0,x1,z1,.16f,gy+.026f);W.addStatic(std::move(fl)); // 歯車の座：小さな丸石を敷いた浅い座
  {SemScope sc(W,"parterre.kerbs","wall");kerbs(W,P,x0,z0,x1,z1,gy,.33f,r,[&](vec2 p){return dR(p)<.62f||p.y>-13.4f||P.d(p,12)<-.05f;});}
  Parterre o;o.topi=1.45f;o.dh=1.02f;compartments(W,P,x0,z0,x1,z1,o,r,"parterre",wetAt);
  // 水路。滝壺と受け盤の中は描かない
  const Lch sc0{.82f,.030f,80};{SemScope sc(W,"parterre.rill","water");sc.s.react="splash";buildReach(W,trimReach(H.R[gRills.parterre],1.55f,1e9f),W.M.T,sc0);}
  {SemScope sc(W,"pumphouse.rill","water");sc.s.react="splash";buildReach(W,trimReach(H.R[gC1.rillN],.55f,1e9f),W.M.T,sc0);}
  for(auto&k:{std::make_pair("parterre.west-rill",gC1.rillW),std::make_pair("parterre.north-rill",gC1.rillX)}){SemScope sc(W,k.first,"water");sc.s.react="splash";buildReach(W,trimReach(H.R[k.second],.28f,1e9f),W.M.T,sc0,true);}
  {/* 分かれ目の円い枡 */Bin b;vec3 c=H.R[gC1.rillN].c.back();b.add(W.K.marble(IV),lathe({{.30f,-.10f},{.30f,.36f},{.34f,.385f},{.42f,.385f},{.45f,.35f},{.45f,-.2f}},36),xfT(c));b.add(W.K.stoneWet(sc0),tagm(cyl({0,-.1f,0},{0,.0f,0},.30f,.30f,24),0,1),xfT(c));Mesh w=cyl({0,.0f,0},{0,.055f,0},.296f,.296f,28);w.UV.clear();w.A.assign(w.P.size(),vec4(.08f,.4f,0,0));b.add(W.K.water(),w,xfT(c));W.addStatic(std::move(b));}}
static void c1Props(World&W,const std::vector<LRow>&L,Rng&r){Plan&P=gC1.plan;float gy=GARDEN_Y+.012f;auto free=[&](vec2 p,float q){return c1Region(p)>.3f&&P.d(p,15)>q;};
  // 灯柱・腰掛け・壺：道の縁（距離 .95 の線）に沿って間隔を空けて置く
  std::vector<vec2> used;auto far=[&](vec2 p,float d){for(auto&q:used)if(length(p-q)<d)return false;return true;};int n=0;{SemScope sc(W,"parterre.furniture","prop");for(auto&l:contour([&](vec2 p){return std::min(P.d(p,15),c1Region(p)+.35f)-.66f;},-15,-56,19,-11,.2f)){auto q=resampleLine(l,.5f,3);for(size_t i=1;i+1<q.size();i++){vec2 p=q[i];if(c1Region(p)<.5f||!far(p,2.7f))continue;float a=faceIn(P,p);if(r.f()<.35f)continue;used.push_back(p);vec3 v=v3(p,gy);switch(n++%7){case 0:W.place(lampO(W,2.15f,1),yaw(v,r.f(0,6.f)));break;case 5:case 6:case 1:planter(W,v,.26f,.62f,r.i(6),.9f,r,1);break;case 2:W.place(benchO(W,1),yaw(v,a));break;case 3:planter(W,v,.30f,.72f,r.i(6),1,r,1);break;case 4:W.place(topiO(W,3,1.5f,2,1),yaw(v,0));break;}}}}
  // 落ち葉と花びら：縁石の陰と乾いた水路の周り
  {SemScope sc(W,"parterre.litter","prop");auto pts=poisson(-14,-55,18,-12,.75f,[&](float x,float z){vec2 p(x,z);float d=P.d(p,1);if(c1Region(p)<.2f||P.d(p,2)<.35f)return 0.f;float near=smooth(.9f,.35f,d);float dry=x<-6?.8f:.18f;return std::max(near*.55f,dry);},9);for(auto&p:pts){Pal pl=palette(r.i(6));bool pet=r.f()<.5f;W.place(leafLitter(W,r.i(3),pet?pl.c[0]:Lch{.66f,.11f,r.f()<.5f?70.f:52.f},.42f,16),yaw(v3(p,gy+.02f),r.f(0,6.f)));}}
  // 庭仕事の道具
  struct T{const char*k;float x,z,a;};int cans[3];for(int i=0;i<3;i++)cans[i]=W.proto("z3_can_"+std::to_string(i),[&]{return wateringCan(W,i==0?Lch{.70f,.09f,200}:i==1?Lch{.74f,.10f,40}:Lch{.80f,.09f,95});});int bar=W.proto("z3_barrow",[&]{return barrow(W);}),pt[3],bk=W.proto("z3_basket",[&]{return basket(W);}),bm=W.proto("z3_broom",[&]{return broom(W);}),rk=W.proto("z3_rake",[&]{return rake(W);}),ld=W.proto("z3_ladder",[&]{return ladder(W,1.9f);});for(int i=0;i<3;i++)pt[i]=W.proto("z3_pot_"+std::to_string(i),[&]{return pot(W,i==0?Lch{.66f,.10f,42}:i==1?Lch{.74f,.07f,190}:Lch{.80f,.07f,85});});
  {SemScope sc(W,"parterre.garden-tools","prop");int made=0;for(int t=0;t<4000&&made<26;t++){vec2 p(r.f(-13,18),r.f(-54,-13));float d=P.d(p,15);if(!free(p,.42f)||d>1.15f||!far(p,1.5f))continue;used.push_back(p);vec3 v=v3(p,gy);float a=r.f(0,6.28f);switch(made++%7){case 0:W.place(cans[r.i(3)],yaw(v,a));break;case 1:W.place(bar,yaw(v,a));break;case 2:for(int i=0;i<4;i++){vec3 q=v+vec3(r.f(-.35f,.35f),0,r.f(-.35f,.35f));W.place(pt[r.i(3)],yaw(q,a));flowersAt(W,q+vec3(0,.20f,0),(FlowerKind)r.i(3),palette(r.i(6)).c[r.i(4)],.30f,1,r,1,.45f);}break;case 3:W.place(bk,yaw(v,a));flowersAt(W,v+vec3(0,.10f,0),POPPY,palette(r.i(6)).c[0],.30f,1,r,1,.55f);break;case 4:W.place(cans[r.i(3)],yaw(v,a));W.place(pt[r.i(3)],yaw(v+vec3(.3f,0,.1f),a));break;case 5:W.place(bk,yaw(v,a));W.place(rk,yaw(v+vec3(.3f,0,0),a)*xfR({0,0,1},PI/2-.02f));break;case 6:W.place(bm,yaw(v+vec3(0,.10f,0),a)*xfR({0,0,1},PI/2-.03f));break;}}(void)ld;}
  // 物語：水の先端。木の小舟が先頭の波に乗り、庭師の子が前にしゃがみ、奥の母親が手を振る
  const Reach&q=W.H->R[gRills.parterre];if(q.front>2){Path pp(q.c,1);vec3 f=pp.at((float)q.front-.42f),d=pp.dir((float)q.front-.42f);vec3 rt=normalize(vec3(-d.z,0,d.x));{SemScope sc(W,"parterre.story.toy-boat","boat");sc.s.react="splash";W.place(W.proto("z3_toyboat",[&]{return toyBoat(W);}),xfBasis(d,{0,1,0},cross(d,vec3(0,1,0)),f+vec3(0,(float)q.depth*.85f-.015f,0)));}
    vec3 k=pp.at((float)q.front+.9f)+rt*-.95f;k.y=gy;vec3 to=f-k;villager(W,k,std::atan2(to.x,to.z),3,3,false,{.74f,.11f,220},{.86f,.10f,92},1.16f);vec3 m=pp.at((float)q.front+2.2f)-rt*1.25f;m.y=gy;to=f-m;villager(W,m,std::atan2(to.x,to.z),8,4,true,{.80f,.09f,20},{.92f,.04f,90},1.62f);W.place(cans[1],yaw(v3(xz(k+rt*-.5f),gy),.7f));W.place(bk,yaw(v3(xz(m-rt*.55f),gy),.2f));/* 掃き寄せた落ち葉の山と箒 */vec3 h=pp.at((float)q.front+3.6f)+rt*1.1f;h.y=gy;for(int i=0;i<9;i++)W.place(leafLitter(W,i%3,{.66f,.11f,i%2?70.f:52.f},.42f,16),xfT(h+vec3(r.f(-.15f,.15f),.02f*i,r.f(-.15f,.15f)))*xfR({0,1,0},r.f(0,6.f))*xfS(1-.07f*i));W.place(bm,yaw(h+vec3(.45f,.10f,.2f),.4f)*xfR({0,0,1},PI/2-.03f));}
  // 花壇の間を歩く庭師
  villager(W,{-1.0f,gy,-19.9f},2.2f,11,1,true,{.78f,.09f,330},{.90f,.06f,95});villager(W,{12.7f,gy,-19.3f+.0f},-.6f,12,2,false,{.70f,.09f,150},{.84f,.08f,70});}
}
