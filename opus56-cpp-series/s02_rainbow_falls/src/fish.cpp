// fish.cpp — rainbow fish: lofted body with overlapping scales, multilayer (guanine-like) iridescence, ray-supported veil fins, glossy eyes
#include "world.h"
// thin-film style tint: interference order shifts with the viewing angle; hue runs head (red) -> tail (violet)
static vec3 irid(float hue,float cosT,float C,float L){float sh=(1-cosT)*.30f;float h=hue-sh*300;return oklch(L,C,h);}
static float bodyHue(float t){static const float K[9]={8,28,58,95,150,195,238,282,318};float x=sat(t)*8;int i=std::min(7,(int)x);return mix(K[i],K[i+1],x-i);}
struct FishMat{int body,fin,eye,cornea,pupil;};static FishMat fm;
static float snout(float t){float a=.085f;return t<a?std::sqrt(std::max(0.f,1-sqr(1-t/a))):1;}
static float halfH(float t){static const std::vector<float> k={.066f,.092f,.116f,.135f,.147f,.151f,.147f,.137f,.121f,.101f,.080f,.062f,.050f,.046f};return interp(k,t)*snout(t)+1e-4f;}
static float halfW(float t){static const std::vector<float> k={.054f,.070f,.082f,.089f,.091f,.088f,.081f,.071f,.060f,.048f,.036f,.026f,.014f,.004f};return interp(k,t)*snout(t)+1e-4f;}
// the scales end in a rounded, slightly scalloped line over the root of the tail fin
static float tailTrim(float t,float th){float sn=std::sin(th);return t-smooth(.84f,1.f,t)*(.062f*sn*sn+.012f*std::fabs(std::sin(th*7.f)));}
struct Spine{std::vector<vec3> k;vec3 up;float len;vec3 at(float t)const{return catmull(k,t);}void frame(float t,vec3&p,vec3&T,vec3&U,vec3&R)const{p=at(t);T=normalize(at(std::min(1.f,t+.02f))-at(std::max(0.f,t-.02f)));U=normalize(up-T*dot(up,T));R=cross(T,U);}}; // T towards the tail, U dorsal, R = fish's side
static vec3 surf(const Spine&S,float t,float th,float out=0){vec3 p,T,U,R;S.frame(t,p,T,U,R);float h=halfH(t)*S.len,w=halfW(t)*S.len;float c=std::cos(th),s=std::sin(th);float hh=s>0?h*1.02f:h*.98f;float e=.90f;float cc=std::copysign(std::pow(std::fabs(c),e),c),ss=std::copysign(std::pow(std::fabs(s),e),s);vec3 n=normalize(R*(cc/w)+U*(ss/hh));return p+R*(cc*w)+U*(ss*hh)+n*out;}
static std::vector<std::pair<vec3,vec3>> eyesOf; // corneas of every fish: centre and axis
void addFish(World&w,const Spine&S,uint32_t seed,float hueShift,int q){Scene&Sc=w.s;Rng r(seed);float L=S.len;
  // body
  int NV=q>1?420:(q?200:110),NU=q>1?260:(q?130:72);Mesh b=gridMesh(NU,NV,[&](float u,float v){float th=u*2*PI,t=tailTrim(mix(v*v,v,.45f),th);float relief=0;float s=std::sin(th),c=std::cos(th);
      float gill=.232f+.030f*(1-s*s)-.02f*s;float g=(t-gill);relief+=.0075f*std::exp(-sqr((g+.022f)/.024f))*smooth(.98f,.4f,std::fabs(s))-.0060f*std::exp(-sqr(g/.0065f))*smooth(.95f,.5f,std::fabs(s)); // operculum rim
      float my=halfH(t)*s+.006f+.10f*t;float mk=smooth(.050f,.030f,t)*(t<.012f?1.f:smooth(.02f,.3f,std::fabs(c)));relief+=mk*(.0055f*(std::exp(-sqr((my-.0085f)/.0060f))+.9f*std::exp(-sqr((my+.0085f)/.0060f)))-.0085f*std::exp(-sqr(my/.0036f))); // lips and mouth line
      relief+=.0045f*std::exp(-sqr((t-.125f)/.036f)-sqr((s-.30f)/.24f)); // brow over the eye
      return surf(S,t,th,relief*L);},true);for(auto&uv:b.UV)uv.y=tailTrim(mix(uv.y*uv.y,uv.y,.45f),uv.x*2*PI);Sc.add(b,fm.body);Sc.geos.back()->mesh.A.assign(b.P.size(),vec4(hueShift,L,0,0));
  // eyes
  for(int sd=-1;sd<=1;sd+=2){float th=sd>0?.30f:PI-.30f;vec3 p=surf(S,.125f,th),q0=surf(S,.125f,th,.01f);vec3 n=normalize(q0-p);vec3 P,T,U,R;S.frame(.125f,P,T,U,R);float er=.0275f*L;Frame f(n,T);eyesOf.push_back({p,n});auto cap=[&](float rad,float h0,float bul,int mat){Mesh e=gridMesh(40,18,[&](float u,float v){float a=v*PI*.5f,az=u*2*PI;return p+(f.t*std::cos(az)+f.b*std::sin(az))*(rad*std::sin(a))+n*(h0+bul*std::cos(a));},true);{auto&F0=e.F[e.F.size()/3];vec3 g=cross(e.P[F0[1]]-e.P[F0[0]],e.P[F0[2]]-e.P[F0[0]]);if(dot(g,n)<0){if(getenv("DBGF"))printf("eye cap wound inwards: flipped\n");for(auto&t:e.F)std::swap(t[1],t[2]);e.normals();}}Sc.add(e,mat);};
    cap(er*1.02f,-.12f*er,.36f*er,fm.eye);cap(er*.66f,.085f*er,.19f*er,fm.pupil);cap(er*1.0f,-.02f*er,.62f*er,fm.cornea);
    {std::vector<vec3> ring;for(int i=0;i<40;i++){float az=2*PI*i/40;ring.push_back(p+(f.t*std::cos(az)+f.b*std::sin(az))*(er*1.06f)+n*(.02f*er));}Mesh m=sweep(ring,[=](float,float t){return vec2(er*.13f*std::cos(t),er*.13f*std::sin(t));},80,10,true);for(auto&uv:m.UV)uv={.05f,.10f};m.A.assign(m.P.size(),vec4(hueShift,L,1,0));Sc.add(m,fm.body);}}
  // fins: root curve on the body, rays fanning out, ruffled membrane between them
  auto fin=[&](const std::function<vec3(float)>&root,const std::function<vec3(float)>&dir,const std::function<float(float)>&len,vec3 nrm,float ruff,float droop,float hue0,float hue1,float rays,int nu,int nv,float freq){float sd=r.f(0,50);vec3 dn=normalize(vec3(0,-1,0));
    Mesh m=gridMesh(nu,nv,[&](float u,float v){vec3 p=root(u),d=normalize(dir(u));float l=len(u);vec3 x=p;int n=8;vec3 dd=d;for(int i=0;i<n;i++){float s=(i+.5f)/n*v;(void)s;x+=dd*(l*v/n);dd=normalize(dd+dn*(droop*v/n)+nrm*(ruff*.55f*std::sin(u*freq+sd+v*3.2f)*v/n));}x+=nrm*(ruff*l*v*v*(.16f*std::sin(u*freq*1.7f+sd*2+v*4.f)+.10f*noise({u*9,v*3,sd})));return x;});
    m.A.resize(m.P.size());for(size_t i=0;i<m.P.size();i++)m.A[i]=vec4(hue0+hueShift,hue1+hueShift,rays,0);Sc.add(m,fm.fin);};
  int nu=q>1?220:(q?110:60),nv=q>1?90:(q?44:26);vec3 P,T,U,R;
  auto at=[&](float t,float th,float in=.0f){return surf(S,t,th,-in*L);};static thread_local vec3 fP,fT,fU,fR;auto fr=[&S](float t){S.frame(t,fP,fT,fU,fR);};fr(.6f);const vec3 side0=fR;
  fin([&](float u){return at(mix(.36f,.80f,u),PI/2,.006f);},[&](float u){fr(mix(.36f,.80f,u));return fU*mix(.75f,.35f,u)+fT*mix(.75f,1.25f,u);},[&](float u){return L*(.10f+.19f*std::pow(std::sin(PI*(.12f+.80f*u)),.8f)+.05f*u);},side0,.42f,.10f,70,300,26,nu,nv,17);
  fin([&](float u){return at(mix(.62f,.90f,u),-PI/2,.006f);},[&](float u){fr(mix(.62f,.90f,u));return -fU*mix(.85f,.4f,u)+fT*mix(.6f,1.2f,u);},[&](float u){return L*(.09f+.16f*std::sin(PI*(.15f+.75f*u)));},side0,.40f,.10f,200,330,18,nu*3/4,nv,13);
  for(int lobe=0;lobe<2;lobe++)fin([&](float u){fr(.940f);return fP+fU*(halfH(1)*L*(lobe?-1.f:1.f)*(1-u)*.90f)+fT*(.004f*L)+fR*((lobe?-.0015f:.0015f)*L);},[&](float u){fr(1.f);float a=mix(1.02f,.10f,u)*(lobe?-1.f:1.f);return fT*std::cos(a)+fU*std::sin(a);},[&](float u){return L*(.62f-.20f*u-.10f*std::cos(u*7));},side0,.62f,.22f,285,348,24,nu,nv*4/3,11); // twin veil tail
  for(int sd=-1;sd<=1;sd+=2){auto R1=[&](float t){fr(t);return fR*(float)sd;};
    fin([&](float u){return at(.265f+.010f*u,sd>0?-.30f-.24f*u:PI+.30f+.24f*u,.002f);},[&](float u){vec3 o=R1(.27f);return o*mix(.95f,.75f,u)+fT*mix(.75f,.45f,u)+fU*mix(.25f,-.75f,u);},[&](float u){return L*(.20f-.05f*u);},normalize(cross(fT,R1(.27f)+fU*.2f)),.20f,.05f,40,185,15,nu/2,nv*2/3,7);
    fin([&](float u){return at(.40f+.045f*u,sd>0?-1.18f:PI+1.18f,.003f);},[&](float u){vec3 o=R1(.42f);return o*.45f-fU*mix(.75f,.95f,u)+fT*mix(.95f,.5f,u);},[&](float u){return L*(.21f-.08f*u);},R1(.42f),.30f,.08f,130,280,10,nu/2,nv*2/3,6);}
}
static void fishMats(World&w){Scene&S=w.s;
  Material m;m.name="fishbody";m.eval=[](const Hit&h,Surf&s){float t=h.uv.y,th=h.uv.x*2*PI,L=h.A.y;float cs=std::fabs(dot(h.ns,h.wo));float sn=std::sin(th);
    float girth=.72f;/*approx perimeter in body lengths*/float cell=.0265f;vec2 q(t/cell,(h.uv.x*girth)/(cell*.92f));
    // scales: staggered rows of rounded plates overlapping tailwards
    float best=1e9f,edge=0;vec2 id,loc;for(int o=0;o<2;o++){float cx=std::floor(q.x*.5f+(o?.5f:0))*2+(o?0.f:1.f)-(o?0:0);for(int a=-1;a<=1;a++){float cxx=cx+a*2;float cy=std::floor(q.y+(o?.5f:0))+(o?0.f:.5f);vec2 d(q.x-cxx,q.y-cy);float rr=length(vec2(d.x*.82f,d.y*1.62f));if(d.x>-1.3f&&rr<1.02f&&-cxx<best){best=-cxx;id={cxx,cy};loc=d;edge=rr;}}}
    float head=smooth(.262f,.225f,t+.02f*sn);vec3 rnd=hash3((int)id.x,(int)std::floor(id.y*2),7);float dors=smooth(-.35f,.95f,sn),bel=smooth(-.45f,-.95f,sn);
    float hue=bodyHue(.04f+.94f*t+.05f*sn+.035f*(rnd.x-.5f))+h.A.x;if(h.A.z>.5f)hue=bodyHue(.12f)+h.A.x;
    vec3 base=oklch(mix(.70f,.58f,dors),.155f,hue);base=mix(base,oklch(.93f,.035f,hue+20),bel*.75f);
    vec3 film=irid(hue+18,cs,.14f,.84f);s.base=base;s.metal=.32f*(1-bel*.4f);s.rough=.26f+.10f*rnd.y;s.spec=2.6f;s.specTint=film;s.coat=1;s.coatRough=.045f;s.coatIor=1.36f;s.trans=vec3(0);
    float rim=smooth(.80f,1.0f,edge);vec3 n=h.ns;if(h.A.z<.5f){Frame f(h.ns,h.T);vec3 along=normalize(cross(f.b,h.ns));float k=(1-head)*(h.pix<.0012f?1.f:.4f);vec3 Tn=h.T;vec3 Bn=cross(h.ns,normalize(Tn));(void)along;
      vec3 radial=normalize(Tn)*(loc.y)*1.f;(void)radial;s.n=normalize(n+(Bn*(loc.x*.16f)+normalize(Tn)*(loc.y*.30f))*k);s.base=mix(s.base,s.base*.55f,rim*.75f*(1-head));s.base=mix(s.base,vmin(vec3(.95f),film),(.28f+.25f*rnd.z)*(1-rim)*(1-head)*smooth(1.f,.2f,edge));
      s.base=mix(s.base,base*(1.f+.12f*fbm(h.po*(9.f/L),3)),head);float fr2=smooth(.55f,.75f,noise(vec3(t*150,h.uv.x*110,3)));s.base=mix(s.base,film,.55f*fr2*head);}
    float mouth=smooth(.045f,.010f,t);s.base=mix(s.base,oklch(.80f,.095f,20+h.A.x),mouth*.75f);};fm.body=S.mat(m);
  Material f;f.name="fishfin";f.eval=[](const Hit&h,Surf&s){float u=h.uv.x,v=h.uv.y;float N=h.A.z;float split=v>.45f?2.f:1.f;float x=u*N*(1+0*split);float d=std::fabs(fract(x)-.5f);float d2=std::fabs(fract(x*2)-.5f);float ray=smooth(.10f,.02f,.5f-d);float ray2=smooth(.12f,.03f,.5f-d2)*smooth(.35f,.7f,v);ray=std::max(ray,.8f*ray2);float seg=.75f+.25f*std::sin(v*140);float cs=std::fabs(dot(h.ns,h.wo));
    float hue=mix(h.A.x,h.A.y,sat(v*1.05f+.05f*std::sin(u*9)));vec3 c=oklch(mix(.76f,.86f,v),.135f*(1-.25f*v),hue);vec3 film=irid(hue+40,cs,.13f,.86f);s.base=mix(c*.55f,c*.8f,ray);s.trans=mix(c,vec3(1),.12f)*mix(.62f,.30f,ray);s.rough=.24f;s.spec=2.2f;s.specTint=film;s.coat=.8f;s.coatRough=.07f;s.coatIor=1.33f;
    float edge=smooth(1.f,.90f,v+.05f*noise(vec3(u*N*1.3f,3,1)));float a=mix(mix(.86f,.50f,smooth(.1f,.9f,v)),.97f,ray*seg)*edge;a=1-std::pow(1-a,1/std::max(.35f,cs));s.alpha=sat(a);s.alphaTint=mix(vec3(1),c,.35f);if(v<.10f)s.alpha=1;s.n=h.ns;};f.thin=true;fm.fin=S.mat(f);
  Material e;e.name="fisheye";e.eval=[](const Hit&h,Surf&s){float v=h.uv.y;s.base=mix(oklch(.86f,.115f,86),oklch(.66f,.14f,50),smooth(.45f,1.f,v));s.metal=.15f;s.rough=.22f;s.spec=1;};fm.eye=S.mat(e);
  Material p;p.name="fishpupil";p.eval=[](const Hit&h,Surf&s){s.base=oklch(.15f,.035f,285);s.rough=.10f;s.spec=2.5f;s.coat=1;s.coatRough=.16f;s.coatIor=1.9f;};fm.pupil=S.mat(p);
  Material c;c.name="fishcornea";c.kind=MK::DIELECTRIC;c.medium=w.dDrop;c.glint=envF("FG2",80.f);c.reflP=.35f;c.eval=[](const Hit&h,Surf&s){s.rough=0;};fm.cornea=S.mat(c);
}
Spine& heroSpine(){static Spine s;if(s.k.empty()){auto&H=handCup();vec3 f=H.fw,r=H.rt,u(0,1,0);vec3 side=normalize(r*.96f-f*.28f); // head to her left (camera right), tail flicking up on her right
    float L=envF("FL",.165f);vec3 c=H.c+u*envF("FHY",.026f)-f*.010f;s.len=L;s.up=normalize(u*.86f-f*-.50f);s.k={c+side*(L*.47f)+u*.020f+f*.010f,c+side*(L*.30f)+u*.007f+f*.006f,c+side*(L*.10f)+u*.0f,c-side*(L*.12f)+u*.003f-f*.004f,c-side*(L*.30f)+u*.018f-f*.002f,c-side*(L*.42f)+u*.043f+f*.006f};}return s;}
Spine leapSpine(){Spine S;vec3 b=LEAP;S.len=.36f;S.up=normalize(vec3(-.45f,.8f,.12f));S.k={b+vec3(.250f,.440f,.06f),b+vec3(.196f,.474f,.05f),b+vec3(.122f,.480f,.034f),b+vec3(.050f,.446f,.016f),b+vec3(-.004f,.382f,0),b+vec3(-.034f,.306f,-.010f)};return S;}
void buildFish(World&w){fishMats(w);addFish(w,leapSpine(),77,-25,gDetail<.8f?0:1);
  // catch-light for the leaping fish: a small card mirrored by the cornea into the lens, above the pupil
  if(envF("FC",1)>0){vec3 cam(-.72f,.62f,.55f);auto e=eyesOf[0];for(auto&q:eyesOf)if(dot(q.second,normalize(cam-q.first))>dot(e.second,normalize(cam-e.first)))e=q;vec3 v=normalize(cam-e.first),rt=normalize(cross(vec3(0,1,0),v)),up=cross(v,rt);vec3 n=normalize((e.second+v)*.5f+up*envF("FCU",.34f)+rt*envF("FCX",.02f)),l=normalize(n*(2*dot(n,v))-v),c=e.first+l*.30f;if(getenv("DBGF"))printf("eye %.3f %.3f %.3f axis %.2f %.2f %.2f view %.2f %.2f %.2f l %.2f %.2f %.2f n.v %.2f a.v %.2f\n",e.first.x,e.first.y,e.first.z,e.second.x,e.second.y,e.second.z,v.x,v.y,v.z,l.x,l.y,l.z,dot(n,v),dot(e.second,v));vec3 U=normalize(cross(vec3(0,1,0),l)),V=cross(l,U);w.s.quad(c,U*.075f,V*.095f,lightcol(.020f,215,envF("FC",1)*3.f),false,.25f);auto&q=w.s.quads.back();if(dot(e.first-q.c,q.n)<0){q.n=-q.n;std::swap(q.u,q.v);}q.round=true;}
  addFish(w,heroSpine(),5,0,gDetail<.8f?1:2);
  // companions gliding under the clear water in the lagoon
  struct Sw{vec3 p;float yaw,len,dep,hs,bend;};const Sw sw[]={{{-.70f,0,.95f},25,.22f,-.13f,0,.5f},{{-1.02f,0,.42f},60,.19f,-.17f,40,-.5f},{{-.24f,0,1.17f},-20,.20f,-.13f,-60,.5f},{{.12f,0,1.33f},205,.19f,-.14f,50,-.6f},{{-1.35f,0,-.55f},110,.24f,-.16f,90,.6f},{{1.18f,0,1.25f},160,.20f,-.14f,20,-.4f}};int i=0;
  for(auto&q:sw){float a=q.yaw*PI/180;vec3 d(std::cos(a),0,-std::sin(a)),s(d.z,0,-d.x);Spine S;S.len=q.len;S.up={0,1,0};for(int k=0;k<6;k++){float t=k/5.f;S.k.push_back(vec3(q.p.x,q.dep,q.p.z)+d*(q.len*(.45f-.9f*t))+s*(q.bend*q.len*.22f*std::sin(t*4.2f)*t)+vec3(0,.01f*std::sin(t*3),0));}addFish(w,S,20+i,q.hs,gDetail<.8f?0:1);i++;}
}
