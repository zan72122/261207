// props.cpp — swan sculptures, chandelier
#include "world.h"
void buildSwan(World&w){Scene&S=w.s;
  struct F{vec3 a,b;float r;vec3 n;};std::vector<F> fe; // feathers: flattened capsules
  Rng r(3);auto feather=[&](vec3 a,vec3 b,float rad,vec3 n){fe.push_back({a,b,rad,normalize(n)});};
  // raised wing, one side (z>0), three overlapping rows fanning from shoulder to tail
  auto wing=[&](float open){for(int row=0;row<3;row++){int n=row==0?12:(row==1?11:9);for(int k=0;k<n;k++){float t=k/float(n-1);vec3 root=mix(vec3(.150f,.205f,.085f),vec3(-.215f,.190f,.100f),t);root+=vec3(0,.045f*std::sin(t*PI),.010f*(2-row)*0+.011f*row);float ang=mix(1.78f,2.78f,std::pow(t,1.15f));float Lp=std::pow(std::sin(PI*mix(.16f,.80f,t)),.8f);float L=(row==0?.47f:(row==1?.315f:.185f))*Lp*r.f(.97f,1.03f);float lat=(.30f+.10f*open)*(1-.45f*t);
        vec3 d0=normalize(vec3(std::cos(ang-.22f),std::sin(ang-.22f),lat)),d1=normalize(vec3(std::cos(ang+.16f),std::sin(ang+.16f),-.10f));vec3 mid=root+d0*(L*.52f);vec3 tip=mid+d1*(L*.52f);vec3 N=normalize(vec3(.10f,-.05f,1));float R=(row==0?.036f:(row==1?.033f:.029f));vec3 sh=vec3(0,0,.0045f*((k&1)?1:-1));feather(root+sh,mid+sh,R,N);feather(mid-(mid-root)*.25f+sh,tip+sh,R*.94f,N);}}};wing(1);
  std::vector<vec3> nk={{.20f,.16f,0},{.285f,.205f,0},{.330f,.300f,0},{.300f,.405f,0},{.245f,.500f,0},{.250f,.600f,0},{.315f,.650f,0},{.372f,.632f,0}};std::vector<float> nr={.080f,.060f,.044f,.036f,.031f,.030f,.034f,.030f};
  std::vector<vec4> nc;for(int i=0;i<30;i++){float t=i/29.f;nc.push_back(vec4(catmull(nk,t),interp(nr,t)));}
  auto f=[=](vec3 p){vec3 m(p.x,p.y,std::fabs(p.z));float d=sdEllO(p,{.0f,.125f,0},{.265f,.118f,.150f},Frame(vec3(0,0,1),vec3(1,.10f,0)));d=smin(d,sdEll(p,{.16f,.14f,0},{.13f,.115f,.115f}),.05f);d=smin(d,sdEllO(p,{-.27f,.185f,0},{.13f,.035f,.075f},Frame(vec3(0,0,1),vec3(1,-.45f,0))),.05f);
    float n=1e9f;for(size_t i=0;i+1<nc.size();i++)n=std::min(n,sdCap(p,nc[i].xyz(),nc[i+1].xyz(),nc[i].w,nc[i+1].w));d=smin(d,n,.045f);
    d=smin(d,sdEllO(p,{.385f,.632f,0},{.052f,.034f,.031f},Frame(vec3(0,0,1),vec3(1,-.28f,0))),.015f);d=smin(d,sdCap(p,{.415f,.620f,0},{.497f,.583f,0},.019f,.0085f),.012f);d=smin(d,sdSphere(p,{.424f,.640f,0},.0125f),.008f);d=smax(d,-sdCap(m,{.500f,.583f,.0f},{.420f,.609f,.021f},.0022f,.0022f),.003f);d=smin(d,sdSphere(m,{.396f,.644f,.0275f},.0068f),.002f);d=smax(d,-(length(vec2(length(vec2(m.x-.396f,m.y-.644f))-.0095f,m.z-.030f))-.002f),.003f);
    float wd=1e9f;for(auto&q:fe){vec3 ab=q.b-q.a;float t=sat(dot(m-q.a,ab)/dot(ab,ab));vec3 c=m-(q.a+ab*t);float l=length(c);if(l>.12f){wd=std::min(wd,l-.05f);continue;}vec3 T=normalize(ab),N=normalize(q.n-T*dot(q.n,T)),B=cross(T,N);float rr=q.r*std::pow(std::sin(PI*mix(.30f,.94f,t)),.5f);float u=dot(c,B)/rr,v=dot(c,N)/(.0085f),e=dot(c,T)/rr;float k0=std::sqrt(u*u+v*v+e*e);float g=.0010f*std::sin((std::fabs(dot(c,B))*1.4f-t*length(ab))*2*PI/.0085f)*smooth(1.f,.4f,std::fabs(u));float qd=(k0-1)*std::min(.0085f,rr)*.95f+g;qd=std::max(qd,l-.05f>0?l-.05f:qd);qd-=.0016f*gauss(dot(c,B),.0022f);wd=smin(wd,qd,.0035f);}
    d=smin(d,wd,.014f);
    // breast plumage in shallow scallops
    vec3 s=p;float sc=.0022f*std::sin(s.x*150+3*std::sin(s.z*70+s.y*30))*std::sin(s.y*120+s.z*60);d+=sc*smooth(.10f,.0f,std::fabs(d))*smooth(.62f,.45f,p.y);
    // base wave
    float ba=sdEll(p,{-.02f,-.005f,0},{.36f,.045f,.235f})+.007f*std::sin(p.x*46+4*p.z)*std::cos(p.z*38);d=smin(d,ba,.03f);d=std::max(d,-(p.y+.02f));return d+.0010f*fbm(p*26.f,2);};
  Mesh m=cached("swan3",[&]{return meshSDF([&](vec3 p){return f(p)*.7f;},{-.52f,-.03f,-.40f},{.54f,.76f,.40f},.0034f/gDetail);});
  int o=S.object({Scene::G(m,w.mIceUni)});
  // pedestal: turned ice drum with rope moulding
  auto pf=[](vec3 p){float R=length(vec2(p.x,p.z)),a=std::atan2(p.z,p.x),y=p.y;auto tor=[&](float r0,float yy,float rr){return length(vec2(R-r0,y-yy))-rr;};float d=std::max(R-.34f,std::fabs(y-.05f)-.06f)-.012f;d=smin(d,tor(.29f,.145f,.032f),.02f);float sh=R-(.205f+.045f*std::pow(std::fabs(y-.42f)/.30f,2.f)+.012f*std::fabs(std::cos(a*8)));sh=std::max(sh,std::fabs(y-.43f)-.32f);d=smin(d,sh,.03f);float rope=length(vec2(R-.262f,y-.745f))-(.026f+.006f*std::sin(a*22+std::atan2(y-.745f,R-.262f)));d=smin(d,rope,.012f);d=smin(d,std::max(R-.36f,std::fabs(y-.815f)-.032f)-.010f,.012f);return d+.003f*fbm(p*8.f,3);};
  Mesh pm=cached("pedestal2",[&]{return meshSDF([&](vec3 p){return pf(p)*.8f;},{-.42f,-.05f,-.42f},{.42f,.90f,.42f},.0062f/gDetail);});int op=S.object({Scene::G(pm,w.mIce)});
  auto put=[&](vec3 c,float yaw,float sc){S.inst(op,xfT(c));S.inst(o,xfT(c+vec3(0,.862f,0))*xfR({0,1,0},yaw)*xfS(sc));};put({2.35f,0,-1.55f},PI-.45f,1.18f);put({-2.55f,0,-4.2f},.35f,1.18f);put({2.45f,0,-4.6f},PI+.1f,1.1f);
}
static Mesh prism(int n,float r,float L,float top){ // faceted drop with flat shading
  Mesh m;auto tri=[&](vec3 a,vec3 b,vec3 c){uint32_t o=m.P.size();m.P.push_back(a);m.P.push_back(b);m.P.push_back(c);vec3 k=normalize(cross(b-a,c-a));for(int i=0;i<3;i++)m.N.push_back(k);m.F.push_back({o,o+1,o+2});};
  auto ring=[&](float R,float y,float o){std::vector<vec3> q;for(int i=0;i<n;i++){float a=2*PI*(i+o)/n;q.push_back({R*std::cos(a),y,-R*std::sin(a)});}return q;};auto R0=ring(r*.35f,0,0),R1=ring(r*.85f,-top*.5f,.5f),R2=ring(r,-top,0),R3=ring(r*.62f,-L*.72f,.5f);vec3 T(0,.002f,0),B(0,-L,0);
  auto band=[&](std::vector<vec3>&u,std::vector<vec3>&d,bool s){for(int i=0;i<n;i++){int j=(i+1)%n;if(!s){tri(u[i],d[i],u[j]);tri(u[j],d[i],d[j]);}else{tri(u[i],d[(i+n-1)%n],d[i]);tri(u[i],d[i],u[j]);}}};
  for(int i=0;i<n;i++)tri(T,R0[i],R0[(i+1)%n]);band(R0,R1,false);band(R1,R2,true);band(R2,R3,false);for(int i=0;i<n;i++)tri(R3[i],B,R3[(i+1)%n]);
  // enforce outward winding
  vec3 c(0,-L*.4f,0);for(auto&f:m.F){vec3 g=(m.P[f[0]]+m.P[f[1]]+m.P[f[2]])/3.f;vec3 k=cross(m.P[f[1]]-m.P[f[0]],m.P[f[2]]-m.P[f[0]]);vec3 ax=g-vec3(0,g.y*.6f+c.y*.4f,0);if(dot(k,ax)<0){std::swap(f[1],f[2]);}vec3 n2=normalize(cross(m.P[f[1]]-m.P[f[0]],m.P[f[2]]-m.P[f[0]]));for(int i=0;i<3;i++)m.N[f[i]]=n2;}return m;}
void buildChandelier(World&w){Scene&S=w.s;vec3 O(.18f,2.62f,-1.55f);Xf X=xfT(O);
  // central baluster
  auto sm=[](std::vector<vec2> k,int n){std::vector<vec3> q;for(auto&a:k)q.push_back({a.x,a.y,0});std::vector<vec2> r;for(int i=0;i<n;i++){vec3 v=catmull(q,i/float(n-1));r.push_back({std::max(1e-5f,v.x),v.y});}return r;};
  Mesh st=lathe(sm({{.000f,-.10f},{.012f,-.085f},{.040f,-.040f},{.050f,.0f},{.022f,.045f},{.060f,.080f},{.095f,.135f},{.082f,.195f},{.030f,.235f},{.026f,.300f},{.052f,.345f},{.040f,.400f},{.022f,.470f},{.022f,.58f},{.060f,.635f},{.070f,.685f},{.028f,.745f},{.020f,.86f},{.040f,.92f},{.026f,.975f},{.0f,.99f}},220),140);
  for(size_t i=0;i<st.P.size();i++){vec3&p=st.P[i];float a=std::atan2(p.z,p.x);float k=1+.055f*std::cos(a*12)*smooth(.03f,.08f,length(vec2(p.x,p.z)));p.x*=k;p.z*=k;}st.normals();S.inst(S.object({Scene::G(st,w.mIce)}),X);
  // S-scroll arm (local: outward +x)
  auto arm=[&](float R,float drop,float rr){std::vector<vec3> k={{.04f,.02f,0},{R*.30f,-drop*.75f,0},{R*.62f,-drop,0},{R*.88f,-drop*.45f,0},{R*1.0f,.02f,0}};Mesh a=sweep(k,[=](float t,float th){float q=rr*(1.15f-.45f*t)*(1+.16f*std::cos(th*6+t*26));return vec2(q*std::cos(th),q*std::sin(th));},110,30);
    std::vector<vec3> c;for(int i=0;i<=40;i++){float t=i/40.f,an=t*3.4f*PI,q=.075f*(1-t*.86f);c.push_back({R*.47f+q*std::cos(an+2.4f)-.02f,-drop*.62f+.085f+q*std::sin(an+2.4f),0});}a.append(sweep(c,[=](float t,float th){float q=rr*.62f*(1-.55f*t);return vec2(q*std::cos(th),q*std::sin(th));},120,14));return a;};
  Mesh cup=lathe(sm({{.0f,-.018f},{.014f,-.016f},{.020f,-.004f},{.052f,.010f},{.060f,.022f},{.054f,.020f},{.024f,.012f},{.020f,.030f},{.018f,.034f},{.0f,.034f}},80),60);for(auto&p:cup.P){float a=std::atan2(p.z,p.x),R=length(vec2(p.x,p.z));p.y+=.008f*std::cos(a*8)*smooth(.03f,.06f,R);}cup.normals();
  Mesh candle=lathe(sm({{.0105f,.030f},{.0107f,.06f},{.0104f,.115f},{.0108f,.125f},{.0085f,.129f},{.0f,.1255f}},40),30);for(auto&p:candle.P){float a=std::atan2(p.z,p.x);p.x*=1+.07f*std::max(0.f,std::cos(a*3))*smooth(.05f,.125f,p.y);}candle.normals();
  Mesh flame=lathe(sm({{.0f,.131f},{.0035f,.134f},{.0060f,.142f},{.0052f,.152f},{.0025f,.164f},{.0f,.174f}},40),24);
  Mesh p1=prism(8,.0085f,.062f,.012f),p2=prism(6,.0060f,.040f,.008f),bead=prism(8,.0068f,.0125f,.006f);int oP1=S.object({Scene::G(p1,w.mCrystal)}),oP2=S.object({Scene::G(p2,w.mCrystal)}),oB=S.object({Scene::G(bead,w.mCrystal)});
  Spheres jn;Rng r(8);std::vector<vec3> tips[2];
  auto tier=[&](int id,int n,float R,float y,float drop,float rr,float off){Mesh a=arm(R,drop,rr);int oa=S.object({Scene::G(a,w.mIce),});Mesh c2=cup;int oc=S.object({Scene::G(c2,w.mIce),Scene::G(candle,w.mWick),Scene::G(flame,w.mCandle)});
    for(int i=0;i<n;i++){float an=2*PI*(i+off)/n;Xf A=X*xfT({0,y,0})*xfR({0,1,0},an);S.inst(oa,A);vec3 tp=A.pt({R,.038f,0});S.inst(oc,xfT(tp));tips[id].push_back(tp);S.pts.push_back({tp+vec3(0,.152f,0),.006f,lightcol(.105f,70,.030f)});
      for(int k=0;k<7;k++){float b=2*PI*k/7;vec3 q=tp+vec3(.055f*std::cos(b),.010f,.055f*std::sin(b));S.inst(k%2?oP2:oP1,xfT(q-vec3(0,.004f,0))*xfR({0,1,0},r.f(0,3)));jn.P.push_back(vec4(q,.0022f));}}
    // swags of beads between neighbouring arms and up to the stem
    for(int i=0;i<n;i++){vec3 a0=tips[id][i],b0=tips[id][(i+1)%n];int nb=int(length(b0-a0)*1.15f/.0135f);for(int k=1;k<nb;k++){float t=k/float(nb);vec3 q=mix(a0,b0,t);q.y-=.115f*4*t*(1-t)*(id?0.8f:1.f);S.inst(oB,xfT(q)*xfR({r.f(),r.f(),r.f()},r.f(-.5f,.5f)));if(k==nb/2){S.inst(oP1,xfT(q-vec3(0,.010f,0))*xfS(1.25f));}}
      vec3 top=O+vec3(0,id?.90f:.62f,0);vec3 tq=top+normalize(vec3(a0.x-O.x,0,a0.z-O.z))*.055f;int n2=int(length(tq-a0)*1.06f/.0140f);for(int k=1;k<n2;k++){float t=k/float(n2);vec3 q=mix(a0+vec3(0,.0f,0),tq,t);q.y-=.10f*4*t*(1-t);S.inst(oB,xfT(q)*xfR({r.f(),r.f(),r.f()},r.f(-.5f,.5f)));}}};
  tier(0,10,.68f,.10f,.17f,.021f,.0f);tier(1,6,.40f,.60f,.13f,.017f,.5f);
  for(int k=0;k<18;k++){float b=2*PI*k/18;S.inst(oP1,xfT(O+vec3(.088f*std::cos(b),.128f,.088f*std::sin(b)))*xfS(1.1f));}for(int k=0;k<12;k++){float b=2*PI*k/12;S.inst(oP2,xfT(O+vec3(.045f*std::cos(b),-.004f,.045f*std::sin(b))));}S.inst(oP1,xfT(O+vec3(0,-.098f,0))*xfS(2.0f));
  // chain
  Mesh link;{std::vector<vec3> p;for(int i=0;i<24;i++){float a=2*PI*i/24;p.push_back({.014f*std::cos(a),.024f*std::sin(a),0});}link=sweep(p,[](float,float th){return vec2(.0036f*std::cos(th),.0036f*std::sin(th));},48,12,true);}int ol=S.object({Scene::G(link,w.mSilver)});for(int k=0;k<120;k++){float y=O.y+1.005f+k*.0395f;if(y>7.7f)break;S.inst(ol,xfT({O.x,y,O.z})*xfR({0,1,0},k%2?PI/2:0));}
  S.add(jn,w.mSilver);
}
