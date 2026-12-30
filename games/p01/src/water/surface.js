// 水面：高さは「数値の水位＋波」。白泡・屈折・映りこみはシェーダーで描く
import * as THREE from 'three';
import { G, COMMON, shared, defs } from '../gl/shared.js';
export const CUT = { value: [0, 1, 2, 3].map(() => new THREE.Vector3(0, 99, 0)) }; // 浮き貝のまん中（x, z, 半径の2乗）
const NRM = `float rip(vec2 p,float t){return noise(p+vec2(t*.7,t*.3))*.5+noise(p*2.1-vec2(t*.5,-t*.8))*.3+noise(p*4.3+vec2(-t*.9,t*.6))*.14;}
vec2 ripN(vec2 p,float t){const float e=.07;float a=rip(p,t);return vec2(rip(p+vec2(e,0.),t)-a,rip(p+vec2(0.,e),t)-a)/e;}
// 白泡：泡の量を、うねった雑音のしきい値に使う。多いと面、減るとちぎれた島、最後は細い曲線の網になって消える
float rdg(float n){return 1.-abs(n*2.-1.);}
float foamTex(vec2 p,float A,float B,float t){
  vec2 w=p+.22*(vec2(noise(p*2.3+t*.20),noise(p*2.3+19.-t*.16))-.5)+.07*(vec2(noise(p*8.),noise(p*8.+7.))-.5);
  float n1=noise(w*2.6-t*.10),n2=noise(w*6.7+t*.22),n3=noise(w*16.-t*.5),n4=noise(w*39.+t*.9); float n=n1*.34+n2*.30+n3*.22+n4*.14;
  float solid=smoothstep(.0,.26,A*1.15+(n-.5)*1.5-.34); solid*=smoothstep(.02,.34,A+(n4-.5)*.10)*(.82+.18*smoothstep(.25,.6,n3*.5+n4*.5)); /* 泡がほとんど無い所に、紙くずのような破片を残さない */
  float lace=smoothstep(.80,.97,rdg(noise(w*3.4+t*.07))*.55+rdg(noise(w*7.9-t*.05))*.45)*smoothstep(.34,.66,n1*.5+B*.75+(n4-.5)*.5);
  float lace2=smoothstep(.72,.95,rdg(noise(w*13.+t*.1))*.6+n4*.4)*smoothstep(.10,.6,A+B*.4+(n2-.5)*.6);
  return clamp(max(solid,max(lace*smoothstep(.05,.40,B)*.55,lace2*smoothstep(.05,.5,A)*.6)),0.,1.);}`;
export function poolMesh(p, i, uScene) {
  let g; const n = i === 3 ? 72 : 64;
  if (p.shape === 'rect') { g = new THREE.PlaneGeometry(p.x1 - p.x0 + .04, p.z1 - p.z0 + .04, Math.round((p.x1 - p.x0) * 5), Math.round((p.z1 - p.z0) * 5)); g.rotateX(-Math.PI / 2); g.translate(p.cx, 0, p.cz); }
  else { const r0 = p.r0 ?? 0, nr = r0 ? 12 : 26, na = 96, P = [], I = []; for (let a = 0; a <= na; a++) for (let r = 0; r <= nr; r++) { const R = r0 - .02 + (p.r + .04 - r0) * (r / nr), A = a / na * 6.28318530718; P.push(p.cx + Math.cos(A) * R, 0, p.cz + Math.sin(A) * R); } for (let a = 0; a < na; a++) for (let r = 0; r < nr; r++) { const k = a * (nr + 1) + r; I.push(k, k + 1, k + nr + 1, k + 1, k + nr + 2, k + nr + 1); } g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); }
  const u = { uId: { value: i }, uLevel: { value: p.start }, uBottom: { value: p.bottom }, uTurb: { value: 0 }, uAmb: { value: new THREE.Vector3(.5, .8, .85) }, uLampK: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: shared({ ...uScene, ...u, uCut: CUT }), side: THREE.DoubleSide, vertexShader: defs({ PI_: String(i) }) + COMMON + `uniform float uLevel;varying vec3 vW;varying float vH;void main(){vec3 p=position;vec4 s=texture2D(tWave,poolUV(PI_,p.xz));vH=s.r;p.y=uLevel+s.r;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: defs({ PI_: String(i) }) + COMMON + NRM + `uniform sampler2D tScene,tDepth;uniform vec2 uRes,uNF;uniform mat4 uInvPV,projectionMatrix;uniform vec3 uCut[4];uniform float uLevel,uBottom,uTurb,uLampK;uniform vec3 uAmb;varying vec3 vW;varying float vH;
    vec3 wpos(vec2 uv){float z=texture2D(tDepth,uv).r;vec4 h=uInvPV*vec4(uv*2.-1.,z*2.-1.,1.);return h.xyz/h.w;}
    void main(){ for(int i=0;i<4;i++){vec2 q=vW.xz-uCut[i].xy;if(dot(q,q)<uCut[i].z)discard;} /* 浮き貝の皿の内がわには、水面を描かない */ vec3 V=cameraPosition-vW;float dist=length(V);V/=dist; vec2 uv=gl_FragCoord.xy/uRes; vec2 U=poolUV(PI_,vW.xz); vec4 r=uPoolRect[PI_],t=uPoolTile[PI_]; vec2 px=t.zw/(r.zw*2.);const float E=.07;
      vec4 s=texture2D(tWave,U); float dx=texture2D(tWave,U+vec2(E*px.x,0.)).r-texture2D(tWave,U-vec2(E*px.x,0.)).r,dz=texture2D(tWave,U+vec2(0.,E*px.y)).r-texture2D(tWave,U-vec2(0.,E*px.y)).r;
      float fade=1./(1.+dist*.035); vec2 g=vec2(dx,dz)/(2.*E)*1.25+ripN(vW.xz*1.6,uTime*.9)*(.050+.11*uTurb)*fade; vec3 n=normalize(vec3(-g.x,1.,-g.y));
      float A=s.b,B=s.a; float fm=foamTex(vW.xz,A,B,uTime);
      // 屈折：底の絵を面の傾きぶんずらして読む
      vec3 w0=wpos(uv); float th0=max(vW.y-w0.y,0.); vec2 off=(mat3(viewMatrix)*vec3(n.x,0.,n.z)).xy*vec2(1./uAspect,1.)*min(th0,1.5)*.42/max(dist*.42,.8); vec2 u2=clamp(uv+off,.002,.998); vec3 w1=wpos(u2); if(w1.y>vW.y+.02||distance(cameraPosition,w1)<dist-.05){u2=uv;w1=w0;}
      vec3 bg=texture2D(tScene,u2).rgb; float path=distance(w1,vW); float depth=max(vW.y-w1.y,0.);
      vec3 T=exp(-min(path,14.)*vec3(.36,.075,.060)); vec3 sc=(vec3(.010,.115,.125)+vec3(.0,.02,.03)*uAwake)*(uAmb*1.5); vec3 body=bg*T+sc*(1.-exp(-min(path,14.)*.20));
      // 映りこみ：海の空と、まわりの石の大まかな色
      vec3 R=reflect(-V,n);R.y=abs(R.y); float fr=.02+.98*pow(1.-sat(dot(n,V)),5.); vec2 e=vec2(0.);vec3 rc=seaBase(R.y*.95+.05)*1.05;
      { // 画面内の映りこみ：粗い歩幅で8回だけ探す
        vec3 p=vW;float st=.45;vec4 h;for(int i=0;i<9;i++){p+=R*st;st*=1.42;h=projectionMatrix*viewMatrix*vec4(p,1.);if(h.w<=0.)break;vec2 q=h.xy/h.w*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)break;float z=texture2D(tDepth,q).r;float zv=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));if(zv<h.w&&h.w-zv<st*1.5+.3){vec2 b=smoothstep(vec2(0.),vec2(.10),q)*smoothstep(vec2(0.),vec2(.10),1.-q);rc=mix(rc,texture2D(tScene,q).rgb,b.x*b.y);break;}} }
      vec3 c=mix(body,rc,fr); c+=uSunCol*ggx(n,V,uSunDir,.10)*.020*seaCaustic(vW); c+=uSunCol*ggx(normalize(n+vec3(0.,.6,0.)),V,uSunDir,.22)*.015;
      vec3 li=uAmb*(.55+.25*n.y)+uSunCol*.10+uLampCol*uLampK*.25; vec3 wh=vec3(.86,.95,.97)*li*(.74+.26*sat(1.-length(g)*.5))*(.74+.26*noise(vW.xz*9.+uTime*.9)+.18*noise(vW.xz*31.-uTime*1.3)); c=mix(c,wh,fm*.93);
      // 岸ぎわ：浅い所はうすく、縁に細い泡の線
      float sh=smoothstep(.0,.05,depth); float line=smoothstep(.085,.02,depth+.02*noise(vW.xz*9.+uTime))*sh; c=mix(c,wh,line*(.18+.5*uTurb)); c=mix(texture2D(tScene,uv).rgb,c,mix(sh,1.,fm*.5));
      gl_FragColor=vec4(applySea(c,vW,cameraPosition),1.); }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.userData.u = u; return mesh;
}
// 溝・段を流れる水。uHead=水の先頭がどこまで来たか（0..1）
export function ribbon(points, half, uScene, o = {}) {
  const P = points.map(p => new THREE.Vector3(...p)), n = P.length, V = [], U = [], W = [], I = [], F2 = []; let L = 0; const len = [0]; for (let i = 1; i < n; i++) len.push(L += P[i].distanceTo(P[i - 1]));
  const slope = i => { const a = P[Math.max(i - 1, 0)], b = P[Math.min(i + 1, n - 1)]; return Math.min(2, Math.max(0, (a.y - b.y) / Math.max(a.distanceTo(b), 1e-3) * 1.6)); }; const tt = [0]; for (let i = 1; i < n; i++) tt.push(tt[i - 1] + (len[i] - len[i - 1]) / (1 + .45 * (slope(i) + slope(i - 1)))); /* 流れの時間で模様を送る（速い所ほど筋がのびる） */ const nx = 8;
  // 段ごとの水の様子：f=泡の強さ（ふちで0、落ちながら増え、落ちた所で最大、平らな所で静まる）、r=落ちている度合い、k=何段目か
  const D = [], raw = i => { const a = P[Math.max(i - 1, 0)], b = P[i]; return i && (a.y - b.y) > (len[i] - len[i - 1]) * .6; }; { let k = 0, s0 = 0, e0 = -9; const end = []; for (let i = n - 1, e = -1; i >= 0; i--) { if (raw(i) && !raw(i + 1 < n ? i + 1 : i - 1)) e = i; end[i] = e; } let on = false; for (let i = 0; i < n; i++) { if (raw(i) && !on) { on = true; k++; s0 = len[Math.max(i - 1, 0)]; } if (!raw(i) && on) { on = false; e0 = len[i - 1]; } const h = on ? Math.min(1, (len[i] - s0) / Math.max(len[end[i] >= 0 ? end[i] : i] - s0, 1e-3)) : 0; D.push([on ? h * h * .85 : k ? Math.exp(-(len[i] - e0) * 5.5) : 0, on ? 1 : 0, k]); } }
  for (let i = 0; i < n; i++) { const t = P[Math.min(i + 1, n - 1)].clone().sub(P[Math.max(i - 1, 0)]); t.y = 0; t.normalize(); const s = new THREE.Vector3(-t.z, 0, t.x), h = Array.isArray(half) ? half[i] : half; for (let k = 0; k <= nx; k++) { const u = k / nx * 2 - 1; V.push(P[i].x + s.x * u * h, P[i].y, P[i].z + s.z * u * h); U.push(u, len[i]); W.push(slope(i), h, tt[i]); F2.push(...D[i]); } }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < nx; k++) { const a = i * (nx + 1) + k; I.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('st', new THREE.Float32BufferAttribute(W, 3)); g.setAttribute('fz', new THREE.Float32BufferAttribute(F2, 3)); g.setIndex(I);
  const u = { uHead: { value: 0 }, uTail: { value: 0 }, uFlow: { value: 0 }, uSpeed: { value: o.speed ?? 1.6 }, uAmb: { value: new THREE.Vector3(.5, .8, .85) }, uLen: { value: L }, uDeep: { value: o.deep ?? .10 }, uFoam: { value: o.foam ?? .3 }, uIn: { value: o.fade ?? .0001 } };
  const m = new THREE.ShaderMaterial({ uniforms: shared({ ...uScene, ...u }), side: THREE.DoubleSide, transparent: true, depthWrite: false, vertexShader: COMMON + `attribute vec3 st,fz;uniform float uFlow,uDeep;varying vec3 vW,vS,vF;varying vec2 vU;void main(){vU=uv;vS=st;vF=fz;vec3 p=position;p.y+=uDeep*(uFlow-1.)+.012*sin(uv.y*5.-uTime*7.+uv.x*2.)*uFlow;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: COMMON + NRM + `uniform sampler2D tScene,tDepth;uniform vec2 uRes;uniform float uHead,uTail,uFlow,uSpeed,uLen,uFoam,uIn;uniform vec3 uAmb;varying vec3 vW,vS,vF;varying vec2 vU;
    void main(){ float s=vU.y/uLen; float wob=.18*noise(vec2(vU.x*2.5,uTime*2.))/uLen; if(s>uHead-wob||s<uTail)discard; vec3 V=normalize(cameraPosition-vW); vec2 p=vec2(vU.x*vS.y,vS.z); float t=uTime*uSpeed;
      vec2 q1=vec2(p.x*3.,p.y*1.1-t*1.1),q2=vec2(p.x*6.+3.,p.y*2.0-t*2.2); vec2 e=vec2(.05,0.);float a=noise(q1)+.5*noise(q2); vec2 g=vec2(noise(q1+e)+.5*noise(q2+e)-a,noise(q1+e.yx)+.5*noise(q2+e.yx)-a)/.05; g*=.10+.10*vS.x; vec3 n=normalize(vec3(-g.x,1.,-g.y));
      vec2 uv=gl_FragCoord.xy/uRes; vec3 bg=texture2D(tScene,clamp(uv+g*vec2(1./uAspect,1.)*.022,.002,.998)).rgb; vec3 c=bg*vec3(.78,.95,.95)+vec3(.0,.02,.022)*uAmb; vec3 R=reflect(-V,n);float fr=.02+.98*pow(1.-sat(dot(n,V)),5.); c=mix(c,seaBase(abs(R.y)*.9+.1),fr*.85); c+=uSunCol*ggx(n,V,uSunDir,.16)*.018;
      float fl=sat(vS.x*.8); float n1=noise(vec2(p.x*6.,p.y*.8-t*.95)),n2=noise(vec2(p.x*17.+3.,p.y*1.3-t*1.05)),n3=noise(vec2(p.x*43.+9.,p.y*2.6-t*1.15)); float str=n1*.38+n2*.36+n3*.26; float head=smoothstep(uHead-.5/uLen,uHead,s); float ed=smoothstep(.70,1.,abs(vU.x)); float cr=noise(vec2(p.x*11.,p.y*9.-t*4.))*noise(vec2(p.x*23.+5.,p.y*17.-t*5.));
      float F=uFoam*smoothstep(.52,.80,str)*.8+fl*.62*smoothstep(.36,.74,str)+fl*(1.-fl)*3.2*smoothstep(.12,.50,cr)*.55+ed*.30*smoothstep(.30,.65,noise(p*9.-vec2(0.,t*2.)))+head*.8*smoothstep(.2,.6,noise(p*6.-t)); F=clamp(F,0.,.88);
      if(vF.z>.01){ // 段を落ちる水
        float k=floor(vF.z+.5)*3.71; float sx=p.x+k+.05*(noise(vec2(p.x*5.+k,p.y*2.6-t*1.6))-.5)+.02*(noise(vec2(p.x*17.,p.y*6.-t*3.))-.5);
        float w1=noise(vec2(sx*5.5,p.y*.9-t*.9)),w2=noise(vec2(sx*15.,p.y*1.7-t*1.25+k)),w3=noise(vec2(sx*38.,p.y*3.4-t*1.7)); float st2=w1*.42+w2*.34+w3*.24;
        float br=noise(vec2(sx*13.,p.y*8.-t*4.2)),b2=noise(vec2(sx*31.,p.y*17.-t*6.)); float pg=sqrt(clamp(vF.x/.85,0.,1.))*vF.y;
        float fall=vF.y*smoothstep(.70-.34*pg,.92-.20*pg,st2+(br*.6+b2*.4-.5)*(.20+.45*pg));
        float cell=noise(vec2(p.x*10.,p.y*7.-t*2.6)+k)*.55+noise(vec2(p.x*24.+3.,p.y*17.-t*4.4))*.45; float ch=smoothstep(1.02-vF.x*.86,1.30-vF.x*.86,cell+.18*b2+.10);
        float calm=(1.-vF.y)*.30*smoothstep(.60,.80,st2)*(1.-vF.x);
        F=clamp(max(max(fall*.86,ch*.90*max(vF.x,.0)),calm)+ed*.22*smoothstep(.35,.7,cell),0.,.90); n3=mix(n3,b2,.6); n2=br; }
      vec3 li=(uAmb*.82+uSunCol*.10)*(.66+.42*n3+.18*n2); c=mix(c,vec3(.84,.95,.97)*li,F); float al=smoothstep(1.,.90,abs(vU.x))*smoothstep(.0,.35,uFlow)*smoothstep(0.,uIn,vU.y); gl_FragColor=vec4(applySea(c,vW,cameraPosition),al); }` });
  const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 6; mesh.visible = false; mesh.userData = { u, L, speed: o.speed ?? 1.6 }; return mesh;
}
