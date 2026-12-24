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
// one closed skin from the tail stock to the beak (section = width, back, belly along the spine); every fin is a lens-shaped blade rooted inside the body
static std::vector<vec2> c1SmoothProf(const std::vector<vec2>&q,int k){std::vector<vec3> z;for(auto&e:q)z.push_back({e.x,e.y,0});std::vector<vec2> o;int N=(q.size()-1)*k;for(int i=0;i<=N;i++){vec3 e=catmull(z,i/float(N));o.push_back({std::max(1e-6f,e.x),e.y});}return o;}
ASSET(c1_dolphin,"h  leaping dolphin on a carved breaking wave: body climbs toward +z, crescent flukes behind, wave plinth below"){
  float h=c.f("h",1.3);Path S;for(vec2 q:std::vector<vec2>{{.405f,-.50f},{.398f,-.42f},{.425f,-.32f},{.495f,-.20f},{.595f,-.07f},{.700f,.06f},{.790f,.18f},{.855f,.29f},{.885f,.385f},{.893f,.47f}}){S.P.push_back(vec3(0,q.x,q.y)*h);S.w.push_back(1);}S.finish();float L=S.len();
  struct K{float t,x,u,d;};static const K k[]={{0,.014f,.020f,.020f},{.06f,.021f,.028f,.028f},{.16f,.036f,.050f,.047f},{.30f,.068f,.080f,.078f},{.45f,.092f,.099f,.100f},{.58f,.101f,.104f,.111f},{.70f,.096f,.096f,.104f},{.79f,.083f,.085f,.084f},{.845f,.066f,.072f,.060f},{.878f,.046f,.052f,.043f},{.902f,.031f,.028f,.031f},{.935f,.026f,.021f,.025f},{.972f,.021f,.016f,.019f},{.992f,.012f,.009f,.011f},{1,.0008f,.0006f,.0007f}};const int nk=15;
  auto val=[&](int i,int m){i=std::clamp(i,0,nk-1);return m==0?k[i].x:m==1?k[i].u:k[i].d;};auto tk=[&](int i){return k[std::clamp(i,0,nk-1)].t;};
  auto rad=[&](float t,int m){int i=0;while(i<nk-2&&t>k[i+1].t)i++;float a=tk(i),b=tk(i+1),u=clampf((t-a)/(b-a),0.f,1.f),w=b-a;auto sl=[&](int q){return q<=0||q>=nk-1?0.f:(val(q+1,m)-val(q-1,m))/(tk(q+1)-tk(q-1));};float u2=u*u,u3=u2*u;return h*std::max(.0004f,(2*u3-3*u2+1)*val(i,m)+(u3-2*u2+u)*w*sl(i)+(3*u2-2*u3)*val(i+1,m)+(u3-u2)*w*sl(i+1));};
  const vec3 X(1,0,0);auto skin=[&](float t,float ang,float out){vec3 p,f;S.at(t*L,p,f);vec3 y=normalize(cross(f,X));float s=std::sin(ang);return p+X*((rad(t,0)+out)*std::cos(ang))+y*((rad(t,s>0?1:2)+out)*s);};
  Mesh m=gridMesh(44,150,[&](float u,float v){return skin(v,u*2*PI,0);});
  auto blade=[&](vec3 root,vec3 span,vec3 chord,float len,float W,float back,float thick){span=normalize(span);chord=normalize(chord-span*dot(chord,span));vec3 n=cross(chord,span);m.append(gridMesh(24,26,[&](float u,float v){float t=-.22f+1.22f*v,q=std::max(t,0.f),a=u*2*PI;float w=W*std::pow(std::max(0.f,1-std::pow(q,1.9f)),.62f)*(1-.30f*q);vec3 o=root+span*(len*t)-chord*(back*len*std::pow(q,1.7f));float x=std::cos(a);return (o+chord*(w*.5f*x)+n*(w*thick*std::sin(a)*(.75f+.25f*x)))*h;}));};
  vec3 e,ed;S.at(.012f*L,e,ed);e=e/h;for(int q=-1;q<=1;q+=2)blade(e+ed*.020f,{(float)q,.03f,0},ed,.195f,.172f,.60f,.075f);            // flukes: one crescent, both halves share the end of the stock
  {vec3 p,f;S.at(.50f*L,p,f);vec3 y=normalize(cross(f,X));blade(p/h+y*.085f,y-f*.25f,f,.125f,.150f,.75f,.070f);}                                   // dorsal
  for(int q=-1;q<=1;q+=2){vec3 p,f;S.at(.685f*L,p,f);vec3 y=normalize(cross(f,X));blade(p/h+X*(q*.068f)-y*.050f,X*(float)q-y*.38f-f*.25f,f*.84f+y*.54f,.185f,.096f,.55f,.085f);}
  m.N.clear();m.UV.clear();crease(m,60);c.add(m,"body","pearl_white");
  Mesh ey,sm;for(int q=0;q<2;q++){float s=q?PI:0,g=q?-1:1;ey.append(sphereMesh(skin(.812f,s+g*.10f,-.0045f*h),.0125f*h,16));std::vector<vec3> l;for(int i=0;i<=16;i++){float t=i/16.f;l.push_back(skin(mix(.982f,.836f,t),s+g*(-.16f-.12f*std::sin(t*PI)+.20f*t*t*t),.0006f*h));}sm.append(tubeAlong(l,[=](float){return .0032f*h;},6,2));}
  c.add(ey,"eye","glass_dark");c.add(sm,"smile","shell_pink");
  // the wave: a twisted, ribbed swell that opens into a scalloped crest under the belly; a running scroll of breakers is carved round its foot
  std::vector<vec2> pr={{.300f,0},{.312f,.020f},{.300f,.042f},{.262f,.075f},{.212f,.125f},{.160f,.195f},{.122f,.275f},{.106f,.350f},{.118f,.415f},{.156f,.468f},{.198f,.500f},{.206f,.512f},{.190f,.516f},{.120f,.480f},{.0005f,.468f}};for(auto&q:pr)q=q*h;
  auto lip=[=](vec3 p){float k=clampf((p.y/h-.34f)/.17f,0,1),b=std::atan2(p.z,p.x);p.y+=k*k*h*.026f*std::sin(3*b+.9f);return p;};Mesh wv=latheRib(c1SmoothProf(pr,4),160,10,.075f,.30f,true);for(auto&p:wv.P)p=lip(p);wv.N.clear();wv.UV.clear();c.add(wv,"wave","c1_aqua");
  auto R=[&](float y){y*=h;for(size_t i=1;i+1<pr.size();i++)if(y<=pr[i].y&&i<11){float u=(y-pr[i-1].y)/std::max(1e-6f,pr[i].y-pr[i-1].y);return mix(pr[i-1].x,pr[i].x,clampf(u,0.f,1.f))/h;}return .2f;};
  Mesh sc,be;const int N=8;static const vec2 V[]={{-.150f,.030f},{-.085f,.034f},{-.030f,.052f},{.014f,.086f},{.030f,.128f},{.012f,.166f},{-.028f,.176f},{-.058f,.152f},{-.056f,.118f},{-.030f,.104f},{-.012f,.120f},{-.020f,.138f}};
  for(int w=0;w<N;w++){float a0=w*2*PI/N;std::vector<vec3> l;vec3 last;for(auto&q:V){float r=R(q.y)*1.055f+.004f,a=a0+q.x/.245f;l.push_back(vec3(std::cos(a)*r,q.y,-std::sin(a)*r)*h);last=l.back();}sc.append(tubeAlong(l,[=](float t){return h*(.0015f+.018f*std::pow(std::sin(PI*std::min(1.f,t*.93f+.02f)),.6f));},10,5));be.append(sphereMesh(last,.0135f*h,14));}
  for(int w=0;w<20;w++){float a=w*2*PI/20;be.append(sphereMesh(lip(vec3(std::cos(a)*.207f,.516f,-std::sin(a)*.207f)*h),(w%2?.0125f:.018f)*h,14));}
  c.add(sc,"scroll","c1_white");c.add(be,"foam","pearl_white");
}
// ---- hanging coral: strands of small cups that fall over the lip of a ledge ----
ASSET(c1_drape,"l w n(strands) var  curtain of hanging coral strands; origin on the lip, falls to -y, front +z"){
  float l=c.f("l",1.6),w=c.f("w",1.1);int n=c.i("n",7);Mesh st,cup;
  for(int s=0;s<n;s++){float x0=w*((s+.5f)/n-.5f)+c.rng.f(-.05f,.05f),L=l*(.45f+.55f*c.rng.f()),ph=c.rng.f(0,6.28f),out=.16f+.16f*c.rng.f();std::vector<vec3> p{{x0*.92f,-.06f,-.06f},{x0*.97f,.03f,.03f}};
    int m=std::max(4,(int)(L/.16f));for(int i=0;i<=m;i++){float t=i/float(m);p.push_back({x0+.05f*std::sin(ph+t*5)*t,.04f-L*t,out*(1-.35f*t)+.03f*std::cos(ph+t*4)});}
    st.append(tubeAlong(p,[=](float t){return .014f*(1.15f-t*.8f);},6,2));
    int q=(int)(L/.085f);for(int i=0;i<q;i++){float t=(i+.5f)/q;float u=1+t*m;int k=std::min((int)p.size()-2,1+(int)u);vec3 a=mix(p[k],p[k+1],u-std::floor(u));float r=.052f*(1.2f-.7f*t)*(.8f+.4f*c.rng.f()),g=ph+i*2.4f;cup.append(ellipsoid(a+vec3(std::cos(g)*r*.9f,0,std::sin(g)*r*.9f),{r,r*.62f,r},9));}}
  c.add(st,"stem","coral_pink");c.add(cup,"cup","coral_pink");}
// ---- sand bar of the river: a heap (2.7 x 1.45 half axes) with a wandering outline that runs out under the water; dry crown, damp shoulder, wet margin
ASSET(c1_bar,"var  low heaped sand bar, water line at y=.30; outline r(a)=1+.15sin(2a+70v)+.09sin(3a+140v+40)+.05sin(5a+33v) in degrees (same formula in cliffs.sg)"){
  float v=(float)c.i("var",0),D=PI/180;auto rim=[=](float a){return 1+.15f*std::sin(2*a+70*v*D)+.09f*std::sin(3*a+(140*v+40)*D)+.05f*std::sin(5*a+33*v*D);};
  auto P=[=](float a,float q){float r=q*rim(a),x=2.7f*r*std::cos(a),z=1.45f*r*std::sin(a);float cx=.16f*std::cos(v*2.1f)*(1-q),h=-.25f+1.02f*std::exp(-std::pow(q/1.05f,2.3f))-6.5f*sqr(std::max(0.f,q-1.12f));h+=(.030f*std::sin(z*15+1.7f*std::sin(x*1.9f+v)+x*2.4f)+.012f*std::sin(z*31+x*5+v))*smooth(.02f,.25f,q)*(1-smooth(.62f,.95f,q))+.035f*std::sin(x*2.7f+v*2)*std::sin(z*3.9f+v)*(1-q*.6f)+.17f*std::exp(-sqr((z-.32f*std::sin(x*1.3f+v*2))/.30f))*std::exp(-sqr(x/1.7f));return vec3(x+cx*2,h,z+cx);};
  auto cut=[=](float a,float q0){return q0+.045f*std::sin(4*a+v)+.030f*std::sin(9*a+2*v)+.018f*std::sin(17*a+v*3);};
  auto band=[&](int nv,auto lo,auto hi,const char*slot,const char*mat){c.add(gridMesh(112,nv,[&](float u,float t){float a=u*2*PI;return P(a,mix(lo(a),hi(a),t));}),slot,mat);};
  const float K[6]={.0005f,.64f,.77f,.99f,1.12f,1.55f};const char*M[5]={"c1_bsand","c1_dsand","c1_wsand","c1_dsand","c1_bsand"};const char*S[5]={"dry","damp","wet","rim","skirt"};
  for(int b=0;b<5;b++)band(b?9:40,[&](float a){return b?cut(a+.35f*b,K[b]):K[0];},[&](float a){return b<4?cut(a+.35f*(b+1),K[b+1]):K[5];},S[b],M[b]); // from the water outward the tones run back to dry, so a bar also melts into the beach
  // hem of pebbles: drifts along the water line, from grit to fist and loaf size, half sunk
  Mesh pb[3];for(int i=0;i<380;i++){float a=c.rng.f(0,2*PI),d=std::sin(3*a+v*1.4f)+.6f*std::sin(7*a+v);if(d<-.35f&&c.rng.f(0,1)<.8f)continue;float q=.97f+.15f*(c.rng.f(-1,1)+c.rng.f(-1,1)),s=.035f+.165f*std::pow(c.rng.f(0,1),2.4f);
    Mesh e=ellipsoid(vec3(0),vec3(s,s*c.rng.f(.45f,.7f),s*c.rng.f(.65f,.95f)),s>.07f?12:8);float w=c.rng.f(0,2*PI),cw=std::cos(w),sw=std::sin(w);pb[i%7<3?0:i%7<6?1:2].append(e,xfBasis(vec3(cw,0,sw),vec3(0,1,0),vec3(-sw,0,cw),P(a,q)+vec3(0,s*.12f,0)));}
  c.add(pb[0],"peb0","rock_rose");c.add(pb[1],"peb1","rock_violet");c.add(pb[2],"peb2","c1_white");
}
