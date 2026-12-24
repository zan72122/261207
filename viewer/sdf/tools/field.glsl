// 形ごとの距離場。map() の各ブロックを部位ごとに分けて呼ぶ(式そのものは元のまま)
uniform sampler2D tP; uniform int uL;
layout(location=0) out vec4 oD;
float skinAll(vec3 b,vec3 q){ float hb=length(q-vec3(0,.005,-.055));
  float sk=hb>.19?hb-.165:skinHead(q);
  float c=length(b-vec3(0,-.29,-.08))-.21; if(c<.03) c=bust(b); sk=smin(sk,c,.022);
  float ra=min(seg(b,RS,RE).x,seg(b,RE,RW+vec3(-.07,.06,.03)).x)-.10; if(ra<.03){ vec2 r=armR(b); gNail=r.y; ra=r.x; } else gNail=1.;
  float la=min(seg(b,LS,LE).x,seg(b,LE,LW+vec3(-.01,-.08,.05)).x)-.11; if(la<.03){ vec2 l=armL(b); gNail=min(gNail,l.y); la=l.x; }
  return min(smin(sk,min(ra,la),.028),gNail); }
float field(vec3 p){
  vec3 b=toBody(p),q=toHead(b); float hb=length(q-vec3(0,.005,-.055));
  if(uL==0) return skinAll(b,q);
  if(uL==1){ float d=1e3; if(hb<.19){ vec3 e=vec3(abs(q.x),q.yz)-EC; d=length(e)<.045?eyeball(q):length(e)-.04; } return d; }
  if(uL==2){ float d=1e3; if(hb<.19){ vec3 e=vec3(abs(q.x),q.yz)-EC; d=length(e)<.045?lashes(q)-.00009:length(e)-.04; d=min(d,brows(q,skinHead(q))-.00009); } return d; }
  if(uL==3){ float D=1e3; crown(q,D); return D-.00035; }
  if(uL==4){ float D=1e3; dress(b,D); return D-.0011; }
  if(uL==5){ float lb=max(length((b-vec3(.02,-.29,-.09))*vec3(1,.62,1))-.235,0.); float h2=min(hb-.17,lb); if(h2>.05) return h2;
    gH.d=1e3; gH.t=vec3(0,1,0); gH.m=0.; if(hb<.20) hairHead(q); else gH.d=hb-.165; if(lb<.03) hairLong(b); else gH.d=min(gH.d,lb); return gH.d; }
  if(uL==6){ // ユニコーンと台座(手の形の窪みを含む)
    float ra=min(seg(b,RS,RE).x,seg(b,RE,RW+vec3(-.07,.06,.03)).x)-.10; float hand_=1e3; if(ra<.03) hand_=armR(b).x;
    vec3 u=toUni(p); float bb=min(length((u-vec3(-.05,.62,.05))*vec3(.82,.86,1.25))-1.22,box(u-vec3(-.05,-.32,.15),vec3(1.32,.44,.80)));
    if(bb>=.10) return bb*.8;
    gMelt=meltField(u); float d=unicorn(u)*.85; if(hand_<.08) d=smax(d,(.0030-hand_)*.85,.016);
    float pd=pedestal(u); vec2 z=sminM(d,pd,mix(.05,.15,gMelt)); return min(z.x,drops(p)); }
  if(uL==7){ vec3 u=toSwan(p); float bb=length(u-vec3(.05,.35,0))-.62; float d=bb<.08?swan(u):bb;
    vec3 k=p-WO; float pl=box(k-vec3(0,-.29,0),vec3(.27,.25,.22))-.02; if(pl<.1) pl+=.010*vn(k*vec3(9.,3.,9.)); pl=smin(pl,box(k-vec3(0,-.56,0),vec3(.33,.05,.28))-.015,.03); return smin(d,pl,.05); }
  if(uL==8) return columns(p);
  if(uL==9) return icicles(p)-.0018;
  if(uL==10){ float fl,gd; float c=chandelier(p,fl,gd); return min(c-.0012,min(fl,gd-.002)); }
  if(uL==11){ int id; float m; return hallSnow(p,id,m); }
  floorSnow(p); float shore=gShore;
  if(uL==12){ float d=floorSnow(vec3(p.x,0.,p.z)); return d; }
  if(shore>2.) return .1;
  Fl f=flora(p,shore); if(uL==13) return f.dO-.0008; if(uL==14) return f.dI-.0006;
  return 1e3; }
void main(){ vec3 p=texelFetch(tP,ivec2(gl_FragCoord.xy),0).xyz; gShore=1e3; gHand=1e3; oD=vec4(field(p),gShore,0,1); }
