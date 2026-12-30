// 草花の部品。葉・花びらの曲がりは頂点ごとに計算するので、同じ形の株は1つもない
import * as THREE from 'three';
import { mat } from './shared.js';
import { rng } from '../core/rng.js';

const HASH = /* glsl */ `vec4 h4(float n){ return fract(sin(vec4(n,n+19.19,n+47.7,n+83.3)*vec4(12.9898,78.233,37.719,93.9898))*vec4(4375.85,2756.34,6532.12,3187.97)); }
vec2 gust(vec2 p){ float a=sin(uTime*1.1+p.x*.55+p.y*.35), b=sin(uTime*2.3+p.x*1.3-p.y*.9), c=sin(uTime*.43-p.x*.21+p.y*.17); return vec2(.5+.5*c)*vec2(.09+.07*a+.03*b,.05*b+.04*a); }`;
const inst = (g, name, arr, n, dyn) => { const a = new THREE.InstancedBufferAttribute(arr, n); if (dyn) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); return a; };

// ---- 草の株。list: {x,y,z,s(高さm),r(広がり),n:[傾き],seed,dry(0..1),li}
// blades=葉の枚数, seg=葉の節の数, ears=穂の本数
export function createGrass(list, { blades = 9, seg = 3, ears = 0, width = 1 } = {}) {
  const P = [], I = [];
  const strip = (k, S, type) => { const o = P.length / 4; for (let i = 0; i < S; i++) P.push(k, i / S, -1, type, k, i / S, 1, type); P.push(k, 1, 0, type); for (let i = 0; i < S - 1; i++) { const a = o + i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } I.push(o + S * 2 - 2, o + S * 2 - 1, o + S * 2); };
  for (let k = 0; k < blades; k++) strip(k, seg, 0);
  for (let k = 0; k < ears; k++) strip(k + 40, 8, 1);
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(P), 4)); g.setIndex(I);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((P.length / 4) * 3), 3));
  const a = new Float32Array(list.length * 4), b = new Float32Array(list.length * 4), c = new Float32Array(list.length * 4);
  list.forEach((q, i) => { a.set([q.x, q.y, q.z, q.s], i * 4); b.set([q.seed, q.dry, q.li, q.r], i * 4); c.set([q.n[0], q.n[1], q.n[2], q.ao ?? 1], i * 4); });
  inst(g, 'iP', a, 4); inst(g, 'iA', b, 4); inst(g, 'iN', c, 4); g.instanceCount = list.length;
  const m = mat({
    side: THREE.DoubleSide, uniforms: { uVivid: { value: 0 } },
    vs: `in vec4 aB,iP,iA,iN; uniform float uTime; out vec3 vW,vN; out vec4 vC; out float vE; ${HASH}
    void main(){
      float k=aB.x,t=aB.y; vec4 h=h4(iA.x*57.3+k*3.17), g=h4(iA.x*31.1+k*7.71+5.); bool ear=aB.w>.5;
      float q=ear?.35*h.x:sqrt((k+.5)/${blades.toFixed(1)}), a=(k+h.x*.8)*2.39996+iA.x*6.28, L=iP.w*(ear?1.25+.35*h.z:mix(.5,1.12,h.z)*(1.-.28*q));
      vec2 o=vec2(cos(a),sin(a))*q*iA.w; float b=a+(h.y-.5)*2.; vec3 d=vec3(cos(b),0.,sin(b)), s=vec3(-d.z,0.,d.x);
      float lean=ear?.08+.12*g.x:.08+.42*q+.22*g.x, dr=ear?.12+.3*g.y:.1+.75*g.y*g.y;
      vec2 w=gust(iP.xz+o)*(ear?1.5:1.)*(.7+.6*g.w);
      vec3 base=iP.xyz+vec3(o.x,-(iN.x*o.x+iN.z*o.y)/iN.y-.015,o.y);
      vec3 p=base+d*L*(lean*t+dr*t*t*.75)+vec3(0.,L*(t*(1.-.18*lean)-dr*.42*t*t*t),0.); p.xz+=w*L*t*t*2.2;
      vec3 T=normalize(d*(lean+dr*1.5*t)+vec3(0.,1.-dr*1.26*t*t,0.));
      float tw=(g.z-.5)*2.2*t; vec3 S=normalize(s*cos(tw)+cross(T,s)*sin(tw));
      float dist=length(p-cameraPosition), wd;
      if(ear){ float e=smoothstep(.66,.74,t)*smoothstep(1.02,.86,t); wd=.0021+.0085*e; vE=.25+.75*smoothstep(.66,.7,t); S=normalize(cross(T,cameraPosition-p)); }
      else { wd=(.0058+.0052*g.w)*${width.toFixed(2)}*(1.-pow(t,2.2))*mix(.75,1.,smoothstep(0.,.35,t)); vE=0.; }
      wd=max(wd,dist*.00085*(1.-t*t)); p+=S*aB.z*wd;
      vN=normalize(cross(S,T)+S*aB.z*.45); vW=p; vC=vec4(t,iA.y*.75+(g.x-.5)*.5,iA.z+(h.w-.5)*.35,iN.w);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fs: `in vec3 vW,vN; in vec4 vC; in float vE; uniform float uVivid;
    void main(){ vec3 V=normalize(cameraPosition-vW), n=normalize(vN); if(dot(n,V)<0.) n=-n; float t=vC.x, dry=sat(vC.y+.12-uVivid*.22);
      vec3 lo=mix({oklch(.44,.052,122)},{oklch(.52,.048,92)},dry), hi=mix({oklch(.67,.082,124)},{oklch(.79,.062,94)},dry); hi=mix(hi,{oklch(.70,.095,128)},uVivid*.45*(1.-dry));
      vec3 c=mix(lo,hi,smoothstep(.0,.8,t))*(1.+vC.z*.55); c=mix(c,{oklch(.80,.055,88)},smoothstep(.82,1.,t)*.35*(1.-vE)); c=mix(c,{oklch(.80,.052,82)},vE*.85);
      Surf s; s.alb=c; s.N=normalize(mix(n,vec3(0.,1.,0.),.5)); s.rough=.62; s.f0=.035; s.ao=mix(.3,1.,smoothstep(-.05,.6,t))*mix(aoAt(vW),1.,t*.6)*vC.w; s.wrap=.35; s.trans=c*mix({oklch(.93,.10,112)},vec3(1.),dry*.6)*3.1*smoothstep(.0,.55,t); s.emit=vec3(0.);
      oC=vec4(fogged(shade(s,vW,V,vec3(0.,1.,0.)),vW),1.); }`,
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.userData.tris = (I.length / 3) * list.length; return mesh;
}

// ---- 野の花。list: {x,y,z,s(大きさ),h(茎の高さ),kind(0白 1淡黄 2淡桃 3淡青),seed,b(開き 0..1)}
const PET = 8;
export function createFlowers(list) {
  const P = [], I = [], add = (a, b, c, d) => P.push(a, b, c, d) / 4 - 1; // (番号, u, v, 部位 0茎 1葉 2花びら 3しべ)
  for (let i = 0; i <= 4; i++) { add(0, i / 4, -1, 0); add(0, i / 4, 1, 0); if (i) { const a = i * 2; I.push(a - 2, a - 1, a, a, a - 1, a + 1); } }
  const sheet = (k, R, type) => { const o = P.length / 4; for (let i = 0; i <= R; i++) for (let j = -1; j <= 1; j++) add(k, i / R, j, type); for (let i = 0; i < R; i++) for (let j = 0; j < 2; j++) { const a = o + i * 3 + j; I.push(a, a + 1, a + 3, a + 3, a + 1, a + 4); } };
  for (let k = 0; k < 4; k++) sheet(k, 2, 1);
  for (let k = 0; k < PET; k++) sheet(k, 3, 2);
  { const c = add(0, 0, 0, 3), o = c + 1; for (let r = 1; r <= 2; r++) for (let k = 0; k < 7; k++) add(k / 7, r / 2, 0, 3); for (let k = 0; k < 7; k++) { const j = (k + 1) % 7; I.push(c, o + k, o + j, o + k, o + 7 + k, o + j, o + j, o + 7 + k, o + 7 + j); } }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(P), 4)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((P.length / 4) * 3), 3)); g.setIndex(I);
  const a = new Float32Array(list.length * 4), b = new Float32Array(list.length * 4);
  list.forEach((q, i) => { a.set([q.x, q.y, q.z, q.s], i * 4); b.set([q.kind, q.seed, q.h, q.b], i * 4); });
  inst(g, 'iP', a, 4); const attr = inst(g, 'iK', b, 4, true); g.instanceCount = list.length;
  const m = mat({
    side: THREE.DoubleSide,
    vs: `in vec4 aB,iP,iK; uniform float uTime; out vec3 vW,vN; out vec4 vC; flat out float vK; ${HASH}
    void main(){
      vec4 h=h4(iK.y*41.7+3.), g=h4(iK.y*23.3+11.); float kd=iK.x, bl=iK.w, u=aB.y, v=aB.z, grow=smoothstep(0.,.55,bl), op=clamp((bl-.42)/.58,0.,1.3), S=iP.w, H=iK.z*(.12+.88*grow);
      vec2 w=gust(iP.xz)*.75; vec3 B=vec3((h.x-.5)*.5,0.,(h.y-.5)*.5)*H; // 茎のしなり
      #define STEM(t) (iP.xyz+vec3(B.x*(t)*(t)+w.x*H*(t)*(t),H*(t)-.01,B.z*(t)*(t)+w.y*H*(t)*(t)))
      vec3 top=STEM(1.), p, n; vK=kd;
      if(aB.w<.5){ p=STEM(u*.985); vec3 q=normalize(cross(vec3(0.,1.,0.),cameraPosition-p)); float dist=length(p-cameraPosition); p+=q*v*max(.0026*mix(1.3,.8,u),dist*.0007)*smoothstep(.0,.05,grow+.02); n=normalize(cameraPosition-p+q*v); vC=vec4(0.,u,v,1.); }
      else if(aB.w<1.5){ vec4 e=h4(iK.y*17.+aB.x*9.1); float a=aB.x*2.4+h.z*6.28, L=S*(kd<.5?1.25:kd<1.5?1.05:.95)*(.75+.5*e.x)*(.55+.45*grow), up=.35+.5*e.y; vec3 d=vec3(cos(a),0.,sin(a)), s=vec3(-d.z,0.,d.x); float y0=aB.x>1.5?H*(.12+.25*e.z):0.;
        vec3 o=y0>0.?STEM(y0/max(H,.001)):iP.xyz; p=o+d*L*u+vec3(0.,L*(up*u-(.35+up*.5)*u*u)+.006,0.); float wd=L*(kd>2.5?.09:.2)*sin(3.14*pow(clamp(u*.94+.03,0.,1.),.8)); p+=s*v*wd; p.y+=abs(v)*wd*.45; n=normalize(vec3(0.,1.,0.)-d*(up-.9*u)*.6-s*v*.5); vC=vec4(1.,u,v,e.w); }
      else {
        // 花の向き：ほぼ上向きで、少しだけ手前へ
        vec3 ax=normalize(vec3((g.x-.5)*.9+w.x*2.,1.,(g.y-.35)*.9+w.y)), X=normalize(cross(ax,vec3(0.,0.,1.))), Z=cross(X,ax); float R=S*.5*mix(.35,1.,smoothstep(0.,.5,op))*(1.+.12*sin(min(op,1.)*3.14)*step(.01,op)); if(grow<.2) R*=grow*5.;
        if(aB.w<2.5){
          float N=kd<.5?8.:5., i=aB.x, off=i<N?1.:0.; vec4 e=h4(iK.y*13.7+i*5.3); float a=(i+(e.x-.5)*.22)/N*6.28318+h.w*6.28; vec3 d=X*cos(a)+Z*sin(a), s=-X*sin(a)+Z*cos(a);
          float o0=kd<.5?.12:kd<1.5?.62:kd<2.5?.2:.55, curl=kd<.5?-.55:kd<1.5?.65:kd<2.5?-.35:-.75; o0+=(e.y-.5)*.25; float ta=mix(1.5,o0,min(op,1.)), tb=mix(.5,curl,min(op,1.)); tb=abs(tb)<.02?.02:tb;
          float L=R*(.92+.16*e.z), rr=(sin(ta+tb*u)-sin(ta))/tb, yy=(cos(ta)-cos(ta+tb*u))/tb; float th=ta+tb*u;
          float W=kd<.5?.29*pow(sin(3.14*clamp(.06+.82*pow(u,.8),0.,1.)),.75):kd<1.5?.56*pow(sin(3.14*clamp(.05+.75*pow(u,.75),0.,1.)),.7):kd<2.5?.52*pow(sin(3.14*clamp(.03+.70*pow(u,1.15),0.,1.)),.9):.5*pow(sin(3.14*clamp(.05+.83*pow(u,.9),0.,1.)),.75);
          float notch=(kd>1.5&&kd<2.5)?(abs(v)-.45)*.12*u*u*u:-.09*v*v*u*u; rr+=notch*cos(th); yy+=notch*sin(th);
          p=top+(d*(rr+.07)+ax*yy)*L+s*v*W*L*mix(.35,1.,min(op,1.))+ax*(v*v*W*.32+.03*sin(u*5.+e.w*6.)*v)*L; p=mix(top,p,off);
          vec3 T=d*cos(th)+ax*sin(th); n=normalize(cross(s,T)*-1.-s*v*.45); if(dot(n,ax)<0.) n=-n; vC=vec4(2.,u,v,e.w);
        } else { float a=aB.x*6.28318, r=u*(kd<.5?.24:.13)*R*1.1; p=top+(X*cos(a)+Z*sin(a))*r+ax*R*((kd<.5?.17:.24)*(1.-u*u)+.02)*min(op*1.5,1.); n=normalize(ax*(1.1-u)+(X*cos(a)+Z*sin(a))*u); vC=vec4(3.,u,v,h.x); }
      }
      vW=p; vN=n; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fs: `in vec3 vW,vN; in vec4 vC; flat in float vK;
    void main(){ vec3 V=normalize(cameraPosition-vW), n=normalize(vN); if(dot(n,V)<0.) n=-n; Surf s; s.f0=.035; s.rough=.6; s.emit=vec3(0.); s.wrap=.4; s.ao=aoAt(vW); float u=vC.y; vec3 c;
      if(vC.x<.5){ c=mix({oklch(.50,.06,124)},{oklch(.64,.075,122)},u); s.ao*=mix(.45,1.,u); s.trans=c*1.2; s.N=normalize(n+vec3(0.,.6,0.)); }
      else if(vC.x<1.5){ c=mix({oklch(.48,.06,126)},{oklch(.63,.078,122)},u)*(1.-.22*smoothstep(.22,.0,abs(vC.z)))*(.9+.25*vC.w); s.ao*=mix(.5,1.,u); s.trans=c*2.2; s.N=normalize(n+vec3(0.,.5,0.)); }
      else if(vC.x<2.5){ vec3 a=vK<.5?{oklch(.93,.018,95)}:vK<1.5?{oklch(.90,.075,98)}:vK<2.5?{oklch(.86,.055,8)}:{oklch(.80,.062,262)}; vec3 b=vK<.5?{oklch(.86,.05,112)}:vK<1.5?{oklch(.80,.09,88)}:vK<2.5?{oklch(.92,.03,60)}:{oklch(.93,.02,240)};
        float ve=.5+.5*cos(vC.z*(vK<.5?9.:16.)+sin(u*3.)*.6); c=mix(b,a,smoothstep(.02,.42,u))*(.94+.09*ve*u)*(.95+.08*vC.w); if(vK>1.5) c=mix(c,c*c*1.02,(1.-ve)*.3*smoothstep(.9,.2,u)); s.trans=c*.85; s.N=normalize(n+vec3(0.,.35,0.)); s.rough=.55; s.ao*=mix(.62,1.,smoothstep(0.,.35,u)); }
      else { c=(vK<2.5?{oklch(.80,.10,84)}:{oklch(.90,.06,96)}); vec4 q=texture(tCell,vW*22.); c*=.72+.5*q.g; s.trans=c*.4; s.N=normalize(n+(q.rgb-.5)*.5); s.ao*=mix(1.,.6,u); }
      s.alb=c; oC=vec4(fogged(shade(s,vW,V,vec3(0.,1.,0.)),vW),1.); }`,
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.userData.tris = (I.length / 3) * list.length;
  mesh.setBloom = (i, v) => { attr.array[i * 4 + 3] = v; attr.needsUpdate = true; };
  return mesh;
}

// ---- 舞う綿毛。box=[x,z,高さ]。amount 0..1 で舞う数がふえる
export function createFluff(n, seed, box = [9, 9, 3.2]) {
  const r = rng(seed), g = new THREE.InstancedBufferGeometry(), a = new Float32Array(n * 4), b = new Float32Array(n * 4);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  for (let i = 0; i < n; i++) { a.set([r(), r(), r(), i / n], i * 4); b.set([r(), r(), r(), r()], i * 4); }
  inst(g, 'iP', a, 4); inst(g, 'iA', b, 4); g.instanceCount = n;
  const m = mat({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uAmount: { value: 0.3 }, uGroundY: { value: 0.3 } },
    vs: `in vec4 iP,iA; uniform float uTime,uAmount; out vec2 vP; out vec3 vW; out float vA,vS;
    void main(){ float t=uTime*(.012+.012*iA.x); vec3 q=fract(iP.xyz+vec3(t*1.6,t*.35*(iA.y-.35),t*.9)); vec3 e=smoothstep(vec3(0.),vec3(.08),q)*smoothstep(vec3(1.),vec3(.92),q);
      vec3 w=vec3((q.x-.5)*${(box[0] * 2).toFixed(1)},.35+q.y*${box[2].toFixed(1)},(q.z-.5)*${(box[1] * 2).toFixed(1)}-1.); w+=vec3(sin(uTime*.7+iA.z*40.),sin(uTime*.9+iA.w*40.)*.6,cos(uTime*.6+iA.x*40.))*.16;
      w.y+=.035*w.x*w.x*.5; float on=smoothstep(iP.w,iP.w+.06,uAmount*1.06), s=(.018+.014*iA.w)*on, c=sin(uTime*.5+iA.z*20.)*.5; vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), Up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
      vec2 p=vec2(position.x*cos(c)-position.y*sin(c),position.x*sin(c)+position.y*cos(c)); vP=position.xy; vS=iA.y; vW=w+(R*p.x+Up*p.y)*s; vA=e.x*e.y*e.z*on*smoothstep(.5,1.4,length(w-cameraPosition)); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
    fs: `in vec2 vP; in vec3 vW; in float vA,vS; void main(){ vec2 p=vP-vec2(0.,.25); float r=length(p)/.72, a=atan(p.x,p.y); float fw=fwidth(r); float ray=pow(.5+.5*cos(a*13.+vS*6.),mix(6.,1.2,sat(fw*5.))); float up=smoothstep(-1.,.1,cos(a)+.35);
      float f=smoothstep(1.,.75,r)*(ray*.75*(.45+.55*r)+.18*r)*up+smoothstep(.16,.05,r); float st=smoothstep(.05+fw,.01,abs(vP.x))*step(vP.y,.25)*step(-.85,vP.y); f=max(f,st*.6); f=min(f,1.)*vA; if(f<.01) discard;
      vec3 V=normalize(cameraPosition-vW), c={oklch(.95,.02,90)}; vec3 l=ambient(vec3(0.,1.,0.))*c*.8+sunAt(vW,uSun)*c*(.18+.5*pow(sat(dot(-V,uSun)*.5+.5),3.)); oC=vec4(fogged(l,vW),f*.8); }`,
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 6; mesh.userData.tris = n * 2; return mesh;
}
