// assets.cpp — terminals of R1_center: the serpentine viaduct, fan shells of the bubble fountain, boats of the blue channel, statues
#include "grammar/asset.h"
#include "amplify/shapes.h"
// ---- the great bridge: one swept body whose underside is a row of rampant arches ----
struct Br { Path P; float s0,s1,span,pier; int n; };
static Br brPath(AssetCtx&c){ // the same curve is written in bridge.sg (rule BridgePath): keep both in step
  float A=c.f("a",5.6),z0=c.f("z0",-62),z1=c.f("z1",-97),y0=c.f("y0",0),y1=c.f("y1",8.4),hu=c.f("hump",.6);Br b;const int N=90;
  for(int i=0;i<=N;i++){float t=i/float(N);float x=A*std::sin(2*PI*t)*std::sqrt(std::max(0.f,std::sin(PI*t)));float e=mix(t,t*t*(3-2*t),.55f);b.P.P.push_back({x,y0+(y1-y0)*e+hu*std::sin(PI*t),mix(z0,z1,t)});b.P.w.push_back(1);}
  b.P.finish();b.n=c.i("n",6);float ab=c.f("abut",3.2);b.pier=c.f("pier",1.15);b.s0=ab;b.s1=b.P.len()-ab;b.span=(b.s1-b.s0)/b.n;return b; }
static Mesh sweepPlumb(const Path&P,const std::function<Poly(float)>&prof,float step){ // sections stay vertical however steep the path is, so that piers are plumb
  float L=P.len();int n=std::max(2,(int)std::ceil(L/step)+1),k=0;Mesh m;std::vector<Poly> S(n);for(int i=0;i<n;i++){float t=i/float(n-1);vec3 p,d;P.at(t*L,p,d);d.y=0;vec3 x=normalize(cross(vec3(0,1,0),d));S[i]=prof(t);k=S[i].size();float per=0;for(int j=0;j<=k;j++){vec2 u=S[i][j%k];if(j)per+=length(u-S[i][j-1]);m.P.push_back(p+x*u.x+vec3(0,u.y,0));m.UV.push_back({per,t*L});}}
  for(int i=0;i+1<n;i++)for(int j=0;j<k;j++)m.quad(i*(k+1)+j,i*(k+1)+j+1,(i+1)*(k+1)+j+1,(i+1)*(k+1)+j);
  for(int e=0;e<2;e++){int i=e?n-1:0;auto tr=earclip(S[i]);uint32_t o=m.P.size();for(int j=0;j<k;j++){m.P.push_back(m.P[i*(k+1)+j]);m.UV.push_back(S[i][j]);}for(auto&t:tr)if(e)m.F.push_back({o+t[0],o+t[1],o+t[2]});else m.F.push_back({o+t[0],o+t[2],o+t[1]});}
  crease(m,38);return m; }
ASSET(c1_bridge,"a z0 z1 y0 y1 hump n(arches) w abut pier foot(abs. y) depth rise  serpentine arched viaduct in world coordinates"){
  Br b=brPath(c);float w=c.f("w",4.6),foot=c.f("foot",-5.8),D=c.f("depth",3.5),R=c.f("rise",2.55);float L=b.P.len();
  auto yb=[&](float s,float ydeck){if(s<b.s0||s>b.s1)return foot-ydeck;float q=(s-b.s0)/b.span,u=q-std::floor(q);float e=b.pier*.5f/b.span;if(u<e||u>1-e)return foot-ydeck;float v=((u-e)/(1-2*e))*2-1;return -D+R*std::pow(std::max(0.f,1-std::pow(std::fabs(v),2.25f)),1/2.25f);};
  float h=w*.5f;auto sec=[&](float t){vec3 p,d;b.P.at(t*L,p,d);float y=std::min(-.8f,yb(t*L,p.y));return Poly{{-h,y},{h,y},{h,-.78f},{h+.10f,-.70f},{h+.10f,-.50f},{h+.30f,-.34f},{h+.30f,0},{-h-.30f,0},{-h-.30f,-.34f},{-h-.10f,-.50f},{-h-.10f,-.70f},{-h,-.78f}};};
  c.add(sweepPlumb(b.P,sec,.06f),"body","limestone_block");
  Mesh arc,key;for(int i=0;i<b.n;i++)for(int sd=-1;sd<=1;sd+=2){float a=b.s0+i*b.span+b.pier*.5f,e=a+b.span-b.pier;Path Q;vec3 pm,dm;b.P.at((a+e)*.5f,pm,dm);vec3 up=normalize(cross(vec3(0,1,0),dm))*(float)sd;Q.up=up;
      for(int k=0;k<=30;k++){float v=-std::cos(PI*k/30.f);float s=mix(a,e,v*.5f+.5f);vec3 p,d;b.P.at(s,p,d);d.y=0;vec3 x=normalize(cross(vec3(0,1,0),d));float y=-D+R*std::pow(std::max(0.f,1-std::pow(std::fabs(v),2.25f)),1/2.25f);Q.P.push_back(p+x*(sd*(h-.03f))+vec3(0,y,0));Q.w.push_back(1);}
      Q.finish();Poly pr={{-.02f,0},{.02f,0},{.02f,.20f},{.0f,.24f}};float g=sd>0?1:-1;(void)g;Poly q={{-.05f,0},{.42f,0},{.42f,.13f},{.34f,.19f},{.26f,.15f},{.12f,.15f},{.04f,.21f},{-.05f,.21f}};if(sd<0){Poly r;for(auto it=q.rbegin();it!=q.rend();++it)r.push_back({-it->x,it->y});q=r;}
      arc.append(sweepPoly(Q,[&](float){return q;},.16f));}
  c.add(arc,"arch","pearl_white");
}
// ---- fan shell: concave ribbed side toward +z, hinge at the origin, opens to +y ----
ASSET(c1_fan,"r open(half angle deg) ribs cup beads(0/1)  great ribbed fan shell with a gilt, pearl-set rim; hollow side toward +z"){
  float r=c.f("r",3),A=c.f("open",80)*PI/180,cup=c.f("cup",.34);int n=c.i("ribs",13);
  auto f=[=](float u,float v,float th){float a=mix(-A,A,u);float g=std::pow(std::fabs(std::cos(u*PI*n+PI*.5f)),.75f)*2-1;float R=r*v*(.90f+.10f*std::cos(a))*(1+.040f*g*v*v);float z=cup*r*std::pow(v,1.8f)*(.55f+.45f*std::cos(a))-.045f*r*g*v*(1-.35f*v);return vec3(R*std::sin(a),R*std::cos(a),z-th);};
  c.add(gridMesh(n*16,30,[&](float u,float v){return f(u,mix(.02f,1.f,v),0);}),"inner","c1_nacre");
  c.add(gridMesh(n*16,30,[&](float u,float v){return f(1-u,mix(.02f,1.f,v),r*.022f*(1.4f-.6f*v));}),"outer","c1_shell");
  std::vector<vec3> rim;for(int i=0;i<=n*8;i++)rim.push_back(f(i/float(n*8),1,r*.008f));Mesh g=tubeAlong(rim,[=](float){return r*.019f;},8,2);
  for(int s=0;s<2;s++){std::vector<vec3> e;for(int i=0;i<=12;i++)e.push_back(f(s,.03f+.97f*i/12.f,r*.01f));g.append(tubeAlong(e,[=](float){return r*.017f;},8,2));}
  c.add(g,"rim","gold");
  if(c.f("beads",1)>0){Mesh p;for(int k=0;k<n;k++){vec3 q=f((k+.5f)/n,1,0);p.append(sphereMesh(q+normalize(vec3(q.x,q.y,0))*r*.030f,r*(k==n/2?.075f:.043f),20));}c.add(p,"beads","pearl_white");}
  Mesh h=ellipsoid({0,0,-r*.02f},{r*.16f,r*.10f,r*.10f},28);for(int s=-1;s<=1;s+=2)h.append(ellipsoid({s*r*.17f,r*.02f,-r*.02f},{r*.10f,r*.055f,r*.05f},20));c.add(h,"hinge","pearl_gold");
}
// ---- boats ----
ASSET(c1_boat,"l w h style(0 clinker wood,1 shell) hole(0/1)  open boat, bow +z, keel at y=0"){
  float l=c.f("l",3.4),w=c.f("w",1.25),h=c.f("h",.62);int st=c.i("style",0);auto bm=[=](float t){return std::pow(std::max(0.f,1-std::pow(std::fabs(t),st?2.0f:2.6f)),.62f)*(t<0&&!st?.86f+.14f*(1+t):1);};
  auto f=[=](float u,float v,float th){float t=u*2-1;float a=(v*2-1)*1.38f;float b=bm(t)*w*.5f+.006f;float sh=h*(1+.55f*t*t*(t>0?1.25f:.8f));float x=b*std::sin(a)/std::sin(1.38f)*(1+.08f*std::cos(a));float y=sh*(1-std::pow(std::max(0.f,std::cos(a)),.75f))+h*.20f*std::pow(std::fabs(t),4.f);
      if(st)x*=1+.05f*std::fabs(std::sin(t*PI*6)),y+=.015f*l*std::fabs(std::sin(t*PI*6))*std::sin(std::fabs(a));else{float q=std::fabs(v*2-1)*6;x*=1+.035f*(1-(q-std::floor(q)));}
      vec3 n=normalize(vec3(-std::sin(a),std::cos(a)*.8f+.1f,0));return vec3(x,y,t*l*.5f)+n*th;};
  Mesh o=gridMesh(70,48,[&](float u,float v){return f(u,v,0);}),in=gridMesh(70,48,[&](float u,float v){return f(1-u,v,w*.028f);});
  if(c.f("hole",0)>0)for(Mesh*m:{&o,&in}){std::vector<std::array<uint32_t,3>> F;for(auto&t:m->F){vec3 q=(m->P[t[0]]+m->P[t[1]]+m->P[t[2]])/3.f;float d=std::sqrt(sqr((q.z-l*.13f)/.42f)+sqr((q.y-h*.45f)/.26f))+.25f*noise(q*7.f);if(q.x>0&&d<1)continue;F.push_back({t[0],t[1],t[2]});}m->F.assign(F.begin(),F.end());}
  c.add(o,"hull",st?"shell_pink":"wood");c.add(in,"inside",st?"c1_nacre":"wood");
  Mesh g;for(int s=0;s<2;s++){std::vector<vec3> e;for(int i=0;i<=24;i++)e.push_back(f(i/24.f,s,0));g.append(tubeAlong(e,[=](float){return w*.030f;},8,2));}
  {std::vector<vec3> e;for(int i=0;i<=24;i++)e.push_back(f(i/24.f,.5f,-w*.012f));g.append(tubeAlong(e,[=](float){return w*.028f;},8,2));}
  if(st){std::vector<vec3> e;vec3 b=f(1,.5f,0);b.y=h*1.65f;for(int i=0;i<=34;i++){float t=i/34.f,a=-PI*.5f+t*PI*2.6f;float R=h*.62f*(1-t*.80f);e.push_back(b+vec3(0,h*.62f+R*std::sin(a),R*std::cos(a)*1.0f+h*.05f));}std::vector<vec3> k={f(.93f,.5f,0),b+vec3(0,-h*.7f,h*.02f)};k.insert(k.end(),e.begin(),e.end());g.append(tubeAlong(k,[=](float t){return h*.12f*(1.05f-.75f*t);},10,2));}
  c.add(g,"rail",st?"gold":"wood");Mesh t;for(int i=0;i<(st?2:3);i++){float z=(i-(st?.5f:1.f))*l*.24f;float b=bm(z/(l*.5f))*w*.94f;t.append(box(b,.035f,l*.075f,.008f,{0,h*.62f,z}));}c.add(t,"seats",st?"pearl_white":"wood");
  if(!st){Mesh r;for(int i=0;i<9;i++){float u=.14f+.72f*i/8.f;std::vector<vec3> e;for(int k=0;k<=12;k++)e.push_back(f(u,.06f+.88f*k/12.f,w*.040f));r.append(tubeAlong(e,[=](float){return w*.018f;},6,2));}c.add(r,"ribs","wood");}
}
// ---- statues ----
ASSET(c1_dolphin,"h  leaping dolphin balanced on a curl of foam, nose up and toward +z"){
  float h=c.f("h",1.4);std::vector<vec3> s={{0,.93f,.44f},{0,.93f,.36f},{0,.92f,.28f},{0,.88f,.16f},{0,.78f,.02f},{0,.62f,-.09f},{0,.44f,-.12f},{0,.28f,-.06f},{0,.20f,.05f}};for(auto&p:s)p=p*h;std::vector<float> R={.018f,.030f,.040f,.085f,.108f,.105f,.080f,.046f,.022f};
  Mesh m=sweep(s,[&](float t,float a){float r=interp(R,t)*h;return vec2(r*.86f*std::cos(a),r*std::sin(a));},70,22);
  auto fin=[&](vec3 p,vec3 d,vec3 n,float L,float W){vec3 z=normalize(d),x=normalize(cross(n,z)),y=cross(z,x);m.append(ellipsoid(vec3(0),vec3(1),16),xfBasis(x*(W*h),y*(h*.014f),z*(L*h),p*h));};
  fin({0,.70f,-.20f},{0,-.35f,-1},{1,0,0},.100f,.055f);for(int q=-1;q<=1;q+=2){fin({q*.12f,.76f,.10f},{q*1.f,-.5f,-.35f},{0,.5f,1},.105f,.038f);fin({q*.075f,.19f,.11f},{q*1.f,.1f,.45f},{0,1,.2f},.10f,.042f);}
  m.append(ellipsoid({0,.93f*h,.445f*h},{.021f*h,.015f*h,.03f*h},14));m.append(ellipsoid({0,.900f*h,.385f*h},{.026f*h,.013f*h,.075f*h},14));m.append(ellipsoid({0,.935f*h,.245f*h},{.066f*h,.058f*h,.085f*h},20)); /* beak, lower jaw, melon */
  m.N.clear();m.UV.clear();c.add(m,"body","pearl_white");Mesh ey;for(int q=-1;q<=1;q+=2)ey.append(sphereMesh({q*.062f*h,.905f*h,.235f*h},.012f*h,14));c.add(ey,"eye","glass_dark");
  Mesh f;for(int k=0;k<7;k++){float a=k*2*PI/7;vec3 o(std::cos(a),0,std::sin(a));std::vector<vec3> e;for(int i=0;i<=10;i++){float t=i/10.f,b=t*4.3f;e.push_back((o*(.05f+.15f*t+.045f*std::cos(b)*(1-t*.5f))+vec3(0,.02f+.17f*std::sin(t*2.4f)+.03f*std::sin(b),0))*h);}f.append(tubeAlong(e,[=](float t){return h*.030f*(1.1f-t*.7f);},9,2));}c.add(f,"foam","pearl_aqua");
}
// ---- hanging coral: strands of small cups that fall over the lip of a ledge ----
ASSET(c1_drape,"l w n(strands) var  curtain of hanging coral strands; origin on the lip, falls to -y, front +z"){
  float l=c.f("l",1.6),w=c.f("w",1.1);int n=c.i("n",7);Mesh st,cup;
  for(int s=0;s<n;s++){float x0=w*((s+.5f)/n-.5f)+c.rng.f(-.05f,.05f),L=l*(.45f+.55f*c.rng.f()),ph=c.rng.f(0,6.28f),out=.16f+.16f*c.rng.f();std::vector<vec3> p{{x0*.92f,-.06f,-.06f},{x0*.97f,.03f,.03f}};
    int m=std::max(4,(int)(L/.16f));for(int i=0;i<=m;i++){float t=i/float(m);p.push_back({x0+.05f*std::sin(ph+t*5)*t,.04f-L*t,out*(1-.35f*t)+.03f*std::cos(ph+t*4)});}
    st.append(tubeAlong(p,[=](float t){return .014f*(1.15f-t*.8f);},6,2));
    int q=(int)(L/.085f);for(int i=0;i<q;i++){float t=(i+.5f)/q;float u=1+t*m;int k=std::min((int)p.size()-2,1+(int)u);vec3 a=mix(p[k],p[k+1],u-std::floor(u));float r=.052f*(1.2f-.7f*t)*(.8f+.4f*c.rng.f()),g=ph+i*2.4f;cup.append(ellipsoid(a+vec3(std::cos(g)*r*.9f,0,std::sin(g)*r*.9f),{r,r*.62f,r},9));}}
  c.add(st,"stem","coral_pink");c.add(cup,"cup","coral_pink");}
