// ------------------------------------------------------------ 6 水と花
// 花びら1輪: N枚を極座標で繰り返す。C,T=側面から見た曲線の制御点と先端 W=幅 pt=先のとがり
vec3 corolla(vec3 q,float N,float ph,vec2 C,vec2 T,float W,float pt,float th,float seed){
  float a=atan(q.x,q.z)+ph,sc=2.*PI/N,i=floor(a/sc+.5); a-=i*sc; float r=length(q.xz); float hs=h11(mod(i+N,N)*3.3+seed*19.7+ph); vec2 u=vec2(r*cos(a),q.y); float x=r*sin(a);
  vec2 T2=T*(.92+.16*hs); u.y-=x*x/max(W,1e-4)*.35; vec2 z=bez2(u,vec2(.0015,0.),C,T2); float t=z.y; float w=W*pow(max(sin(PI*pow(t,.80+.25*pt)*(.90+.09*pt)+.10),0.),.62);
  float ax=max(abs(x)-w,0.);
  if(pt<.4){ w=W*pow(sat(sin(PI*.60*pow(t,.85))),.70); float ww=max(w,1e-4),xn=abs(x)/ww,e=.42,k=(t-1.+e)/e; if(pt<0.) k+=.20*exp(-9.*xn*xn);   // 丸い花びら。桜草は先に切れ込み
    ax=k>0.?max(pow(pow(xn,2.3)+pow(k,2.3),.435)-1.,0.)*min(ww,e*length(T2)):max(abs(x)-w,0.); }
  float d=length(vec2(ax,max(z.x-th,0.)))-th*.6; return vec3(d,t,x/max(w,1e-4)); }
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
  if(shore>.80||shore<-.14){ f.dO=max(shore-.77,-.11-shore); f.dO=max(f.dO,.03); return f; } if(p.y>.41){ f.dO=p.y-.38; return f; }
  f.dO=.024; const float C=.100;
  for(int k=0;k<18;k++){ int k9=k%9; float ly=float(k/9); vec2 b=floor(p.xz/C+ly*.5)-1.; vec2 id=b+vec2(k9%3,k9/3)-ly*.5+ly*vec2(0,64.); vec2 r=h22(id+3.7),r2=h22(id*1.7+91.3); vec2 c=(id-ly*vec2(0,64.)+.5+.62*(r-.5))*C; vec3 o=vec3(p.x-c.x,p.y,p.z-c.y); float lo=dot(o.xz,o.xz); if(lo>.0150) continue; { vec2 cu=toUni(vec3(c.x,0,c.y)).xz-vec2(-.17,.02); if(max(abs(cu.x)-1.13,abs(cu.y)-.63)<0.||length(c-vec2(.289,-1.164))<.515) continue; } float s=streamD(c); float dens=smoothstep(.010,.040,s)*exp(-max(s-.18,0.)/.24); if(h21(id+.77)>dens||s>.67) continue;
    float gr=smoothstep(.85,.15,s+.25*r2.x); float ice=smoothstep(1.04,.10,length((c-vec2(-.62,-.80))*vec2(.8,1.))+.36*(r2.y-.5));
    float cl=vn2(id*.31+4.)*1.3+.45*(r.x-.5); int ty=cl<-.45?1:(cl<-.28?3:(cl<.18?0:(cl<.42?4:2))); float H=(ty==4?.055:(ty==3?.115:(ty==1?.075:(ty==2?.200:.150))))*(.75+.55*r2.x)*(.55+.45*gr)*(1.15-.40*ly); float R=(ty==0?.032:(ty==1?.0185:(ty==2?.0215:(ty==3?.0150:.0185))))*(.85+.35*r2.y)*(.65+.35*gr)*1.62;
    { float lb=max(sqrt(lo)-.24*H-R*1.3-.004,p.y-H-R*1.9-.004); if(lb>.010){ if(ice>.5) f.dI=min(f.dI,lb); else f.dO=min(f.dO,lb); continue; } } vec3 top=vec3((r.x-.5)*.35*H,H,(r.y-.42)*.40*H); vec3 mid=vec3(-top.x*.25,H*.62,-top.z*.2); float hd=1e3; int part=0; vec3 nn=normalize(vec3((r.x-.5)*.8,1.,.30+.5*(r2.x-.2))); vec3 hx=normalize(cross(nn,vec3(.0,.3,1.))),hz=cross(hx,nn); vec3 stemEnd=top; if(ty==3){ stemEnd=top+vec3(.018,-.006,.004); }
    vec3 h=o-stemEnd; float d; float stem=bez(o,vec3(0,-.01,0),mid,top).x-.0014-.0004; if(ty==3) stem=min(stem,bez(o,top-vec3(.0,.004,0),top+vec3(.012,.012,.002),stemEnd).x-.0009);
    int mid_=LEAF; vec3 mq=vec3(o.y/H,0,r.x); float mm=0.; d=stem;
    if(dot(h,h)<.0085){ vec3 hq=ty==3?h:vec3(dot(h,hx),dot(h,nn),dot(h,hz)); hd=flowerHead(hq,ty,R,r.x*37.+r.y,part)*.85; if(hd<d){ d=hd; mid_=part==1?STAMEN:(part==2?LEAF:PETAL); mq=vec3(gPetX,gPetT,h21(id+5.)); mm=10.+float(ty)+.9*smoothstep(.12,.50,ice); } } else d=min(d,length(h)-.070);
    { vec3 l=corolla(o,3.,r2.x*6.,vec2(.12,.45)*H,vec2(.46,.55+.2*r2.y)*H,ty==4?.011:.0050,.8,.0005,r.y); l.x*=.8; if(l.x<d){ d=l.x; mid_=LEAF; mq=vec3(l.y,l.z,r.y); mm=1.; } }
    if(ice>.5){ f.dI=min(f.dI,d-.0012); } else if(d<f.dO){ f.dO=d; f.id=mid_; f.q=mq; f.m=mm; } }
  // 若草
  float gd=smoothstep(.0,.05,shore)*exp(-max(shore-.05,0.)/.13)*.9; if(p.y<.085&&gd>.02){ const float G=.021; vec2 gg=p.xz/G,bb=floor(gg-.5); for(int k=0;k<4;k++){ vec2 id=bb+vec2(k&1,k>>1); vec2 r=h22(id+11.),r2=h22(id+77.); vec2 c=(id+.5+.8*(r-.5))*G; float s=shore; if(h21(id+.3)>gd) continue; float H=(.022+.050*r2.x*r2.x)*smoothstep(.45,.05,s); vec3 o=vec3(p.x-c.x,p.y,p.z-c.y); vec2 l=(r2-.5)*1.3; vec2 z=bez(o,vec3(0,-.01,0),vec3(l.x*.15*H,H*.7,l.y*.15*H),vec3(l.x*H,H,l.y*H)); float d=(z.x-mix(.0011,.0002,z.y))*.85; if(d<f.dO){ f.dO=d; f.id=LEAF; f.q=vec3(z.y,0,r.x); f.m=2.; } } }
  return f; }
float gWet;
float water(vec3 p,float shore){ float w=max(p.y+.0135,shore-.07); if(p.y>.11) return max(p.y+.0135,shore-.07); vec2 q=p.xz; float r=0.; { float l=length(q-vec2(-.274,-1.248)); r+=.00042*sin(l*120.)*exp(-l*3.); l=length(q-vec2(-.52,-.72)); r+=.00036*sin(l*130.+1.)*exp(-l*5.); l=length(q-vec2(.10,.35)); r+=.00030*sin(l*120.)*exp(-l*5.); }
  r+=.00045*vn2(q*vec2(13.,7.)+3.)+.00010*vn2(q*37.); return max(p.y+.0135-r,shore-.07); }
// 髪飾り: 正面は氷の結晶の宝冠、両脇は三つ編みに咲いた花（氷と春の出会い）
void crown(vec3 q,inout float gD){
  vec3 v=q-vec3(0,.036,-.044); v.yz=v.yz*rot2(-.50); vec2 c=v.xy*vec2(1.02,.98); const float R=.0865; float rr=length(c),a=atan(c.x,c.y),aa=abs(a),h0=rr-R;
  if(h0<-.03||h0>.06||abs(v.z)>.045||aa>2.05){ dressMin(gD,max(max(max(-.022-h0,h0-.045),abs(v.z)-.030),max((aa-1.95)*rr,.004)),GOLD,q,2.); return; }
  if(aa<1.15){ vec3 k=vec3(0,h0-.0040,v.z-.0120); float w=length(k.yz-vec2(.0006*sin(a*90.),0))-.0010; float sc=.0062*abs(sin(PI*a/.140)); w=min(w,length(k.yz-vec2(sc+.0004,0))*.8-.00055); dressMin(gD,max(w,(aa-1.06)*rr),GOLD,k,2.);
    const float P=.140; float i=clamp(floor(a/P+.5),-7.,7.); k.x=(a-i*P)*rr; float hh=mix(.0270,.0085,pow(abs(i)/7.,.85))*(mod(i,2.)<.5?1.:.62),s=.0013+.105*hh; k.y-=.0012; float t=k.y/hh; float an=atan(k.x,k.z); an=abs(mod(an+PI/6.,PI/3.)-PI/6.); float hx=length(k.xz)*cos(an); float wd=s*(t<.38?mix(.30,1.,t/.38):(1.-t)/.62);
    float g=max((hx-wd)*.93,max(-k.y,k.y-hh)); dressMin(gD,g*.95,GEM,k,0.); dressMin(gD,length(k-vec3(0,-.0005,.0018))-.0019,PEARL,k,0.); dressMin(gD,length(vec3((a-(floor(a/P)+.5)*P)*rr,k.y+.0010,k.z-.0006))-.0012,PEARL,k,0.); }
  { const float P=.232; float u=(aa-1.12)/P,j0=clamp(floor(u+.5),0.,3.); for(int s=0;s<2;s++){ float j=j0; if(s==1){ j+=u>j0?1.:-1.; if(j<0.||j>3.) continue; } float hs=h11(j*3.1+(a>0.?1.:8.)),hr=h11(j*5.7+(a>0.?3.:6.)); float RR=mix(.0155,.0105,hr)*(j<.5?.85:1.02); 
      vec3 k=vec3((aa-1.12-j*P)*rr,h0-.0045,v.z-.006-.010*(hs-.5)); vec3 n=normalize(vec3(.35*(hs-.5),.62,.70)),x=normalize(cross(n,vec3(0,-.70,.62))),z=cross(x,n); vec3 l=vec3(dot(k,x),dot(k,n)-.0050-.0042*mod(j,2.),dot(k,z)); int part; int ty=hr<.55?0:4; float d=flowerHead(l,ty,RR,hs*31.+j,part)*.85; if(d<gD){ gD=d; gId=part==1?STAMEN:(part==2?LEAF:PETAL); gQ=vec3(gPetX,gPetT,hs); gM=10.+float(ty); }
      vec3 lf=corolla(l+vec3(0,.0030+.0042*mod(j,2.),0),3.,hr*6.,vec2(.6,.1)*RR,vec2(1.45,.10)*RR,.30*RR,.7,.0004,hs); dressMin(gD,lf.x*.8,LEAF,vec3(lf.y,lf.z,hr),1.); } }
}
