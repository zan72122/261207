// ------------------------------------------------------------ 6 水と花
vec2 bez2(vec2 p,vec2 A,vec2 B,vec2 C){ vec2 a=B-A,b=A-2.*B+C,d=A-p; float t=0.,m=1e9; for(int i=0;i<3;i++){ float s=.15+.35*float(i); vec2 e=d+s*(2.*a+s*b); float q=dot(e,e); if(q<m){m=q;t=s;} }
  for(int i=0;i<2;i++){ vec2 e=d+t*(2.*a+t*b),v=2.*(a+t*b); t=sat(t-dot(e,v)/max(dot(v,v),1e-9)); } return vec2(length(d+t*(2.*a+t*b)),t); }
// 花びら1輪: N枚を極座標で繰り返す。C,T=側面から見た曲線の制御点と先端 W=幅 pt=先のとがり
vec3 corolla(vec3 q,float N,float ph,vec2 C,vec2 T,float W,float pt,float th,float seed){
  float a=atan(q.x,q.z)+ph,sc=2.*PI/N,i=floor(a/sc+.5); a-=i*sc; float r=length(q.xz); float hs=h11(i*3.3+seed*19.7+ph); vec2 u=vec2(r*cos(a),q.y); float x=r*sin(a);
  vec2 T2=T*(.92+.16*hs); u.y-=x*x/max(W,1e-4)*.35; vec2 z=bez2(u,vec2(.0015,0.),C,T2); float t=z.y; float w=W*pow(max(sin(PI*pow(t,.80+.25*pt)*(.90+.09*pt)+.10),0.),.62);
  float d=length(vec2(max(abs(x)-w,0.),max(z.x-th,0.)))-th*.6; return vec3(d,t,x/max(w,1e-4)); }
// 種類 0アネモネ 1クロッカス 2チューリップ 3スノードロップ 4プリムラ
float gPetT,gPetX;
float flowerHead(vec3 q,int ty,float R,float seed,out int part){
  part=0; float d; vec3 a,b; float op=.55+.45*h11(seed*7.1);
  if(ty==0){ a=corolla(q,7.,0.,vec2(.55,.02)*R,vec2(1.,.34-.18*op)*R,.36*R,.2,.00045,seed); b=corolla(q-vec3(0,.05*R,0),7.,.45,vec2(.50,.10)*R,vec2(.84,.46-.18*op)*R,.33*R,.2,.00045,seed+1.); }
  else if(ty==1){ a=corolla(q,3.,0.,vec2(.95,.35)*R,vec2(.62+.35*op,1.75)*R,.46*R,.7,.00045,seed); b=corolla(q-vec3(0,.03*R,0),3.,1.047,vec2(.86,.35)*R,vec2(.50+.3*op,1.68)*R,.44*R,.7,.00045,seed+1.); }
  else if(ty==2){ a=corolla(q,3.,0.,vec2(1.28,.25)*R,vec2(.62+.20*op,1.75)*R,.72*R,.55,.0006,seed); b=corolla(q-vec3(0,.02*R,0),3.,1.047,vec2(1.12,.25)*R,vec2(.52+.2*op,1.72)*R,.68*R,.55,.0006,seed+1.); }
  else if(ty==3){ q.y=-q.y; a=corolla(q,3.,0.,vec2(.65,.5)*R,vec2(.78,1.55)*R,.34*R,.5,.0005,seed); b=corolla(q,3.,1.047,vec2(.34,.35)*R,vec2(.30,.80)*R,.24*R,.2,.0005,seed+1.); float bl=ell(q-vec3(0,-.12*R,0),vec3(.17,.24,.17)*R); if(bl<min(a.x,b.x)){ part=2; gPetT=0.;gPetX=0.; return bl; } }
  else { a=corolla(q,5.,0.,vec2(.55,.10)*R,vec2(1.,.14)*R,.46*R,-.5,.0005,seed); b=a; }
  if(b.x<a.x){ a=b; } d=a.x; gPetT=a.y; gPetX=a.z;
  if(ty!=3){ float an=atan(q.x,q.z),sc=2.*PI/11.; float an2=an-sc*floor(an/sc+.5); float r=length(q.xz); float sh=(ty==0)?.20:(ty==4?.10:.30); vec3 s=vec3(r*sin(an2),q.y-.0,r*cos(an2)); float st=rcone(s,vec3(0),vec3(0,(ty==0||ty==4?.14:.75)*R,sh*R*.75),.0004,.0009+.018*R); float dm=ell(q-vec3(0,.05*R,0),vec3(.14,.10,.14)*R); st=min(st,dm); if(st<d){ d=st; part=1; gPetT=0.; } }
  return d; }
struct Fl{ float dO,dI; int id; vec3 q; float m; };
Fl flora(vec3 p,float shore){
  Fl f; f.dO=1e3; f.dI=1e3; f.id=LEAF; f.q=vec3(0); f.m=0.;
  if(shore>.62||shore<-.10){ f.dO=max(shore-.55,-.03-shore); f.dO=max(f.dO,.03); return f; } if(p.y>.33){ f.dO=p.y-.29; return f; }
  f.dO=.034; const float C=.100; vec2 g=p.xz/C; vec2 b=floor(g-.5);
  for(int k=0;k<4;k++){ vec2 id=b+vec2(k&1,k>>1); vec2 r=h22(id+3.7),r2=h22(id*1.7+91.3); vec2 c=(id+.5+.62*(r-.5))*C; float s=streamD(c); float dens=smoothstep(.015,.05,s)*exp(-max(s-.07,0.)/.17)*.95; if(h21(id+.77)>dens) continue;
    vec3 o=vec3(p.x-c.x,p.y,p.z-c.y); if(dot(o.xz,o.xz)>.0081) continue; float gr=smoothstep(.62,.10,s+.25*r2.x); float ice=smoothstep(.95,.25,length(c-vec2(-.42,-.62))+.45*(r2.y-.5));
    float cl=vn2(id*.31+4.)*1.3+.35*(r.x-.5); int ty=cl<-.42?1:(cl<-.10?3:(cl<.22?0:(cl<.50?4:2))); float H=(ty==4?.055:(ty==3?.115:(ty==1?.075:(ty==2?.200:.150))))*(.65+.5*r2.x)*(.55+.45*gr); float R=(ty==0?.032:(ty==1?.0185:(ty==2?.0215:(ty==3?.0150:.0185))))*(.80+.35*r2.y)*(.6+.4*gr);
    vec3 top=vec3((r.x-.5)*.35*H,H,(r.y-.42)*.40*H); vec3 mid=vec3(-top.x*.25,H*.62,-top.z*.2); float hd=1e3; int part=0; vec3 nn=normalize(vec3((r.x-.5)*.8,1.,.30+.5*(r2.x-.2))); vec3 hx=normalize(cross(nn,vec3(.0,.3,1.))),hz=cross(hx,nn); vec3 stemEnd=top; if(ty==3){ stemEnd=top+vec3(.018,-.006,.004); }
    vec3 h=o-stemEnd; float d; float stem=bez(o,vec3(0,-.01,0),mid,top).x-.0014-.0004; if(ty==3) stem=min(stem,bez(o,top-vec3(.0,.004,0),top+vec3(.012,.012,.002),stemEnd).x-.0009);
    int mid_=LEAF; vec3 mq=vec3(o.y/H,0,r.x); float mm=0.; d=stem;
    if(dot(h,h)<.0060){ vec3 hq=ty==3?h:vec3(dot(h,hx),dot(h,nn),dot(h,hz)); hd=flowerHead(hq,ty,R,r.x*37.+r.y,part)*.85; if(hd<d){ d=hd; mid_=part==1?STAMEN:(part==2?LEAF:PETAL); mq=vec3(gPetX,gPetT,h21(id+5.)); mm=10.+float(ty); } } else d=min(d,length(h)-.055);
    { vec3 l=corolla(o,3.,r2.x*6.,vec2(.10,.62)*H,vec2(.42,.80+.2*r2.y)*H,ty==4?.011:.0055,.8,.0005,r.y); l.x*=.8; if(l.x<d){ d=l.x; mid_=LEAF; mq=vec3(l.y,l.z,r.y); mm=1.; } }
    if(ice>.5){ f.dI=min(f.dI,d-.0012); } else if(d<f.dO){ f.dO=d; f.id=mid_; f.q=mq; f.m=mm; } }
  // 若草
  if(p.y<.085){ const float G=.021; vec2 gg=p.xz/G,bb=floor(gg-.5); for(int k=0;k<4;k++){ vec2 id=bb+vec2(k&1,k>>1); vec2 r=h22(id+11.),r2=h22(id+77.); vec2 c=(id+.5+.8*(r-.5))*G; float s=shore; if(h21(id+.3)>smoothstep(.0,.05,s)*exp(-max(s-.05,0.)/.13)*.9) continue; float H=(.022+.050*r2.x*r2.x)*smoothstep(.45,.05,s); vec3 o=vec3(p.x-c.x,p.y,p.z-c.y); vec2 l=(r2-.5)*1.3; vec2 z=bez(o,vec3(0,-.01,0),vec3(l.x*.15*H,H*.7,l.y*.15*H),vec3(l.x*H,H,l.y*H)); float d=(z.x-mix(.0011,.0002,z.y))*.85; if(d<f.dO){ f.dO=d; f.id=LEAF; f.q=vec3(z.y,0,r.x); f.m=2.; } } }
  return f; }
float gWet;
float water(vec3 p,float shore){ float w=max(p.y+.0135,shore-.07); if(p.y>.03) return max(p.y,shore-.07); vec2 q=p.xz; float r=0.; { float l=length(q-vec2(-.30,-.98)); r+=.0011*sin(l*150.)*exp(-l*4.5); l=length(q-vec2(-.10,-.35)); r+=.0009*sin(l*170.+1.)*exp(-l*6.); l=length(q-vec2(.22,1.9)); r+=.0009*sin(l*150.)*exp(-l*6.); }
  r+=.0007*vn2(q*vec2(16.,9.)+3.)+.0004*vn2(q*41.); return max(p.y+.0135-r,shore-.07); }
