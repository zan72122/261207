// 雲海：原典の密度場（3段の格子）を実時間で進む。光は小さな3次元の「光の届き方」に毎コマ少しずつ解き直す
import { gl, Program, tex2D, tex3D, target, fbo, fullscreen, FSQ, HALF, buffer } from '../base/gl.js';
import { COMMON, SKY, LIGHT, FIELD } from './glsl.js';
const VOL = [[96, 26, 112], [80, 22, 80], [80, 22, 80]]; // 光の格子
export class Clouds {
  constructor(meta) { this.meta = meta; this.ready = false; this.w = 0; this.frame = 0; this.sl = [0, 0, 0]; this.lit = null; }
  start(data, bil) { // 雲の場を GPU へ
    const g = this.meta.grids, U = {}; this.T = {}; g.forEach((c, k) => { const n = c.n; this.T['tC' + k] = c.b16 ? tex3D({ w: n[0], h: n[1], d: n[2], i: gl.R16F, f: gl.RED, y: gl.HALF_FLOAT, data: data[k] }) : tex3D({ w: n[0], h: n[1], d: n[2], i: gl.R8, f: gl.RED, y: gl.UNSIGNED_BYTE, data: data[k] }); U[`uC${k}a`] = [c.lo[0] - c.ce[0] / 2, c.lo[1] - c.ce[1] / 2, c.lo[2] - c.ce[2] / 2, c.q]; U[`uC${k}b`] = [1 / (n[0] * c.ce[0]), 1 / (n[1] * c.ce[1]), 1 / (n[2] * c.ce[2]), 0]; }); this.U = U;
    const N = this.meta.bil; this.T.tBil = tex3D({ w: N, h: N, d: N, i: gl.R8, f: gl.RED, y: gl.UNSIGNED_BYTE, data: bil, wrap: gl.REPEAT, mips: true });
    this.vol = VOL.map((v) => tex3D({ w: v[0], h: v[1], d: v[2], i: gl.RGBA8, f: gl.RGBA, y: gl.UNSIGNED_BYTE })); this.vf = gl.createFramebuffer(); this.vol.forEach((v, k) => { this.T['tV' + k] = v; });
    const R = (this.dynR = [-820, -1230, 1440, 1700]); this.dyn = target(256, 304, 1, HALF()); this.T.tDyn = this.dyn.tex[0]; this.U.uDynR = [R[0], R[1], 1 / R[2], 1 / R[3]]; this.dq = new Float32Array(160 * 12); this.db = buffer(this.dq.byteLength, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW); this.dv = gl.createVertexArray(); gl.bindVertexArray(this.dv); gl.bindBuffer(gl.ARRAY_BUFFER, this.db); for (let k = 0; k < 3; k++) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 48, k * 16); gl.vertexAttribDivisor(k, 1); } gl.bindVertexArray(null); this.nd = 0; this.ready = true; this.warm = true;
  }
  programs() {
    // 光の格子の1層: 光の方向へ進み、通り抜けた雲の厚さから「何度も跳ね返って届く光」を見積もる
    this.pV = new Program('雲の光', FSQ, COMMON + FIELD + `in vec2 vU;out vec4 o;uniform vec3 uLo,uSz;uniform float uZ,uCe;void main(){vec3 p=uLo+vec3(vU,uZ)*uSz;float r;float od=0.,s=uCe*.25,pr=0.;vec3 L=uKey.xyz;float L1=1./max(.16,L.y);
      for(int i=0;i<14;i++){float d=fld(p+L*s,r);float ds=s-pr;pr=s;od+=ds*.055*smoothstep(-.35*uCe,.6*uCe,d);s=s*1.32+uCe*.22;}
      float ms=.60*exp(-od*1.1)+.29*exp(-od*.30)+.11*exp(-od*.07);
      float up=0.;for(int i=0;i<6;i++){float a=float(i)*2.399+.4,h=uCe*(.8+float(i)*.9);vec3 q=p+vec3(cos(a)*h*.75,h,sin(a)*h*.75);up+=1.-smoothstep(-.6*h,.45*h,fld(q,r));}up/=6.;
      float d0=fld(p,r);o=vec4(ms,up,sat(.5-d0/(uCe*8.)),1);}`);
    this.pD = new Program('動く地図', `layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;uniform vec4 uR;out vec2 q;out vec4 vb,vc;void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=k;vb=b;vc=c;vec2 d=vec2(cos(a.w),sin(a.w));vec2 l=k*vec2(a.z*max(c.y,1.),a.z);vec2 p=a.xy+d*l.x+vec2(-d.y,d.x)*l.y;gl_Position=vec4(((p-uR.xy)*uR.zw)*2.-1.,0,1);}`, `in vec2 q;in vec4 vb,vc;out vec4 o;void main(){float r=length(q);if(r>1.)discard;float g=exp(-r*r*4.5)*(1.-r*r);if(vc.x>.5){float w=vc.z;float d=(r-vc.w)/w;o=vec4(vb.rgb*exp(-d*d),vb.a*exp(-d*d)*sin(d*2.2+1.57));o*=smoothstep(1.,.85,r);}else o=vec4(vb.rgb*g,vb.a*g);}`);
    this.pC = new Program('雲', FSQ, COMMON + SKY + LIGHT + FIELD + `in vec2 vU;layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;uniform sampler3D tV0,tV1,tV2;uniform vec4 uQ;uniform float uRel;uniform vec2 uJit;uniform float uBox[6];
    vec3 rA(vec3 p){return vec3(p.x*.8+p.z*.6,p.y,-p.x*.6+p.z*.8);}vec3 rB(vec3 p){return vec3(p.x*.36+p.y*.48-p.z*.8,-p.x*.8+p.y*.6,p.x*.48+p.y*.64+p.z*.6);}vec3 rC(vec3 p){return vec3(p.x*.6-p.y*.8,p.x*.64+p.y*.48-p.z*.6,p.x*.48+p.y*.36+p.z*.8);}
    vec4 light(vec3 p){vec3 a=(p-uC0a.xyz)*uC0b.xyz;vec3 e=min(a,1.-a);float k=sat(min(min(e.x,e.z)*12.,e.y*9.));vec4 v;if(k>=1.)return texture(tV0,a);vec3 b=(p-uC1a.xyz)*uC1b.xyz;vec3 g=min(b,1.-b);float q=sat(min(g.x,g.z)*12.);v=q>0.?texture(tV1,b):vec4(0);if(q<1.)v=mix(texture(tV2,(p-uC2a.xyz)*uC2b.xyz),v,q);return k>0.?mix(v,texture(tV0,a),k):v;}
    float det(vec3 p,float fp,vec3 w){float d=0.;float k=1.-smoothstep(2.6,6.,fp);if(k>0.)d+=k*8.6*(textureLod(tBil,rA(rC(p+w))/47.,0.).r-.5);k=1.-smoothstep(.7,1.9,fp);if(k>0.)d+=k*4.2*(textureLod(tBil,rB(p+w*1.6)/12.1,0.).r-.5);return d;}
    float big(vec3 p,float fp,float w){return w*(24.*(textureLod(tBil,rA(rB(p))/283.,0.).r-.5)*(1.-smoothstep(16.,34.,fp))+17.*(textureLod(tBil,rC(p)/168.,0.).r-.5)*(1.-smoothstep(8.,20.,fp)));}
    void main(){vec2 px=gl_FragCoord.xy;vec2 s=(vU+uJit)*2.-1.;vec3 d=normalize(uFwd.xyz+uRight.xyz*s.x*uRight.w+uUp.xyz*s.y*uUp.w);vec3 o=uEye.xyz;float jt=fract(ign(px)+uQ.z);float hiS=smoothstep(14.,40.,uKey.w),dim=1.-.55*hiS; /* 昼: 雲だけ暗めに写し、瘤の陰影を残す */ 
     float top=640.,bot=-215.;float t=0.,tE=26000.;if(o.y>top){if(d.y>=0.){oA=vec4(0,0,0,1);oB=vec4(0);return;}t=(top-o.y)/d.y;}else if(d.y>0.)tE=min(tE,(top-o.y)/d.y);if(d.y<0.)tE=min(tE,(bot-o.y)/d.y);
     vec3 lo=uC2a.xyz,hi=uC2a.xyz+1./uC2b.xyz;vec3 i0=(lo-o)/d,i1=(hi-o)/d;vec3 mx=max(i0,i1);float tb=min(mx.x,mx.z);bool outB=tE>tb;tE=min(tE,tb);
     float cs=dot(d,uKey.xyz);dim*=1.-.42*smoothstep(.25,-.75,cs)*smoothstep(-1.,1.5,uKey.w)*(1.-hiS*.5);float g=.80,h1=(1.-g*g)/pow(1.+g*g-2.*g*cs,1.5),g2=.22,h2=(1.-g2*g2)/pow(1.+g2*g2+2.*g2*cs,1.5);float ph=(.10*h1+.72*h2+.32)/(4.*PI)*PI;
     vec3 L=vec3(0);float T=1.,t0=-1.,wS=0.,tS=0.;float fpA=uFwd.w*uQ.w;vec3 wnd=vec3(uWind.xy*uEye.w*.35,0.).xzy;t+=jt*1.5;int inc=0;float r;
     int N=int(uQ.x);for(int i=0;i<N;i++){if(t>tE||T<.015)break;vec3 p=o+d*t;float D=fld(p,r);vec4 dy=vec4(0);if(r<.99){dy=dyn(p);D+=dy.a*smoothstep(-70.,-6.,p.y)*smoothstep(75.,10.,p.y);}
      float fp=t*fpA,w1=r;float mr=mix(6.4,1.2,smoothstep(1.,5.,fp))+w1*mix(16.,2.,smoothstep(8.,30.,fp));if(D<-mr){t+=max((-D-mr*.75)*uQ.y,(.5+t*.014)*(.7+.6*jt));continue;}
      if(w1>.01)D+=big(p,fp,w1);D+=det(p,fp,wnd);float soft=1.1+t*.0035;if(D<-soft){t+=max((-D-soft*.5)*.6,(.35+t*.0045)*(.6+.8*jt));continue;}
      float dens=.20*smoothstep(-soft,soft*1.4,D);float ds=min(max(1.0,t*.0052)*(1.+float(inc)*.42),60.);inc++;
      if(dens>.001){vec4 V=light(p+uKey.xyz*2.);float h=3.4+t*.007;vec3 p2=p+uKey.xyz*h;float D2=fld(p2,r)+det(p2,fp,wnd);if(w1>.01)D2+=big(p2,fp,w1);float sl=sat(.62-.14*hiS+(D-D2)/h*(.55+.25*hiS));float cr=sat(.5+.5*(1.-smoothstep(0.,16.+t*.01,D)));vec3 pd=p+wnd;float rl=.52*(textureLod(tBil,rC(p)/168.,0.).r-.5)+.74*(textureLod(tBil,rA(rC(pd))/47.,0.).r-.5)*(1.-smoothstep(4.,9.,fp));if(fp<1.6)rl+=.74*(textureLod(tBil,rB(p+wnd*1.6)/12.1,0.).r-.5)*(1.-smoothstep(.8,1.6,fp));rl=exp(clamp(rl*1.55,-1.,1.)*uRel*(1.+hiS*.55));
       float dir=V.r*V.r*1.25*mix(.25,1.30,sl)*mix(.7,1.,cr)*rl;float ao=mix(.30,1.,V.g)*mix(.62,1.05,cr)*rl;vec3 amb=mix(uAmb[3].rgb*.34,uAmb[2].rgb*.62,.35+.65*V.g)+ambC(vec3(-d.x,0.,-d.z)/max(length(d.xz),.001))*.16;
       vec3 S=(uKeyE.rgb*dir*ph*(1.+.9*exp(-D*.35)*sat(cs))/PI*1.55+amb*ao/PI*1.9)*dim*exp(min(dy.rgb,0.)*exp(-max(D,0.)*.05))+max(dy.rgb,0.)*exp(-max(D,0.)*.10);
       float a=1.-exp(-dens*ds);L+=T*S*a;if(t0<0.)t0=t;wS+=T*a;tS+=T*a*(t-t0);T*=1.-a;}
      t+=ds;}
     if(T>.02&&(outB||t<tE)&&d.y<.004){float th=o.y>-60.?(-60.-o.y)/min(d.y,-1e-4):6e4;th=clamp(max(th,t),t,6e4);float f=smoothstep(.004,-.004,d.y);vec3 S=uDeck.rgb*1.05*dim;L+=T*S*f;if(t0<0.)t0=min(th,60000.);T*=1.-f;}
     if(T<.02)T=0.;
     if(t0<0.){oA=vec4(0,0,0,1);oB=vec4(0);return;}
     float mean=wS>0.?tS/wS:5.;float k=1./max(mean,.6+t0*.002);vec3 hz=skyLut(normalize(vec3(d.x,max(d.y*.35,0.)+.035,d.z)))+uHazeC.rgb;float fa=1.-exp(-t0*uDeck.w);{float q=dot(L,vec3(.2126,.7152,.0722))*uHazeC.w/max(1.-T,.02),k=q-.95;if(k>0.)L*=(.95+k/(1.+k*.85))/q;}L=mix(L,hz*(1.-T),fa);oA=vec4(L,T);oB=vec4(vec2(t0,k)*(1.-T),0,1);}`);
    // 時間方向のならし: 前のコマを距離で写し直し、周りの色の範囲に収めて混ぜる
    this.pT = new Program('雲のならし', FSQ, COMMON + `in vec2 vU;layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;uniform sampler2D tA,tB,tHA,tHB;uniform mat4 uPrev;uniform vec3 uPE;uniform float uK;uniform vec2 uJit;void main(){vec2 u=vU-uJit;vec4 a=textureLod(tA,u,0.),b=textureLod(tB,u,0.);vec2 px=1./vec2(textureSize(tA,0));vec4 mn=a,mx=a,m1=a;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){if(x==0&&y==0)continue;vec4 c=textureLod(tA,u+vec2(x,y)*px,0.);mn=min(mn,c);mx=max(mx,c);m1+=c;}m1/=9.;mn=mix(m1,mn,1.1);mx=mix(m1,mx,1.1);
     vec2 s=vU*2.-1.;vec3 d=normalize(uFwd.xyz+uRight.xyz*s.x*uRight.w+uUp.xyz*s.y*uUp.w);float cv=1.-a.a,t=cv>.01?min(b.x/cv,30000.):30000.;vec4 q=uPrev*vec4(uEye.xyz+d*t,1);vec2 h=q.xy/q.w*.5+.5;float k=uK;if(q.w<=0.||any(lessThan(h,vec2(0)))||any(greaterThan(h,vec2(1))))k=0.;vec4 ha=textureLod(tHA,h,0.),hb=textureLod(tHB,h,0.);ha=clamp(ha,mn,mx);oA=mix(a,ha,k);float hc=1.-ha.a,rel=hc>.01&&cv>.01?abs(hb.x/hc-t)/t:1.;float kk=rel<.25?k:0.;oB=vec4(mix(b.xy,hb.xy,k),0,1);if(kk<=0.&&cv>.05)oB.xy=b.xy/cv*(1.-oA.a);}`);
  }
  resize(w, h) { if (w === this.w && h === this.h) return; this.free(); this.w = w; this.h = h; this.cur = target(w, h, 2, { ...HALF(), min: gl.LINEAR }); this.his = [target(w, h, 2, HALF()), target(w, h, 2, HALF())]; this.hist = 0; }
  free() { if (this.cur) { this.cur.free(); this.his.forEach((x) => x.free()); this.cur = null; } this.w = 0; }
  setU(u) { for (const k in this.U) if (u[k]) gl.uniform4fv(u[k], this.U[k]); }
  // 雲の上の光・波紋・航跡。[x,z,半径,向き, r,g,b,盛り上がり, 種類(0ぼかし 1輪),伸び,輪の幅,輪の位置]
  push(...a) { if (this.nd < 160) this.dq.set(a, this.nd++ * 12); }
  drawDyn() { gl.bindFramebuffer(gl.FRAMEBUFFER, this.dyn.f); gl.viewport(0, 0, this.dyn.w, this.dyn.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (this.nd) { gl.bindBuffer(gl.ARRAY_BUFFER, this.db); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.dq.subarray(0, this.nd * 12)); const u = this.pD.use(); gl.uniform4fv(u.uR, this.U.uDynR); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(this.dv); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.nd); gl.disable(gl.BLEND); } this.nd = 0; }
  // 光の格子を数層ずつ。急に時刻が動いたときや最初は全部
  drawVol(budget) { const u = this.pV.use(this.T); this.setU(u); gl.bindFramebuffer(gl.FRAMEBUFFER, this.vf); const full = this.warm; this.warm = false; VOL.forEach((v, k) => { const n = full ? v[2] : [budget, Math.max(1, budget >> 1), 1][k], A = this.U[`uC${k}a`], B = this.U[`uC${k}b`]; gl.viewport(0, 0, v[0], v[1]); gl.uniform3f(u.uLo, A[0], A[1], A[2]); gl.uniform3f(u.uSz, 1 / B[0], 1 / B[1], 1 / B[2]); gl.uniform1f(u.uCe, 1 / B[0] / v[0]); for (let i = 0; i < n; i++) { const z = this.sl[k]; this.sl[k] = (z + 3) % v[2]; gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, this.vol[k].t, 0, full ? i : z); gl.uniform1f(u.uZ, ((full ? i : z) + 0.5) / v[2]); fullscreen(); } }); }
  draw(E, q) { // E: 目と前のコマ, q: 画質
    if (!this.cur) return; this.drawDyn(); this.drawVol(q.vol); this.frame++; const f = this.frame % 8, J = [[0.5, 0.33], [0.25, 0.66], [0.75, 0.11], [0.125, 0.44], [0.625, 0.77], [0.375, 0.22], [0.875, 0.55], [0.0625, 0.88]][f], jx = (J[0] - 0.5) / this.w, jy = (J[1] - 0.5) / this.h;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.cur.f); gl.viewport(0, 0, this.w, this.h); let u = this.pC.use({ ...this.T, ...E.tex }); this.setU(u); gl.uniform4f(u.uQ, q.steps, q.relax, f * 0.618, E.resH / this.h); gl.uniform2f(u.uJit, jx, jy); gl.uniform1f(u.uRel, this.rel ?? 1.7); fullscreen();
    const a = this.his[this.hist], b = this.his[1 - this.hist]; gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); u = this.pT.use({ tA: this.cur.tex[0], tB: this.cur.tex[1], tHA: a.tex[0], tHB: a.tex[1] }); gl.uniformMatrix4fv(u.uPrev, false, E.prevVP); gl.uniform1f(u.uK, E.cut ? 0 : q.keep); gl.uniform2f(u.uJit, jx, jy); fullscreen(); this.hist = 1 - this.hist; this.out = b;
  }
}
