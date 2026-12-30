// 比較用①：全面シェーダーのみ。状態を持たず、時刻と出来事の一覧だけから全部を画素ごとに計算する
import * as THREE from 'three';
import { U, GLSL } from './gfx.js';
const q = +(new URLSearchParams(location.search).get('ring') || 40);
export const RING = q, FLY = Math.max(3, Math.round(q * 1.8 / 3) * 3); // 同時に持てる着水の輪と、空中の粒の数
export function makeShaderSea(src) {
  const u = { ...U, uT: { value: 0 }, uWave: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, -99, 0)) }, uRing: { value: Array.from({ length: RING }, () => new THREE.Vector4(0, 0, -99, 0)) }, uFill: { value: 0 } };
  const FN = /* glsl */`uniform float uT; uniform vec4 uWave[4]; uniform vec4 uRing[${RING}];
    float front(float x){ float s=fract(uT/4.6+.08*sin(x*.7)), r=-.15+.9*4.*s*(1.-s)+.16*sin(x*2.3+uT*.4)+.10*sin(x*5.1); for(int i=0;i<4;i++){ float a=(uT-uWave[i].z-1.1)/3.6; if(a>0.&&a<1.) r+=uWave[i].w*4.*a*(1.-a)*exp(-pow((x-uWave[i].x)/3.4,2.)); } return r; }
    float crest(vec2 p){ float e=swellH(p); for(int i=0;i<4;i++){ float a=uT-uWave[i].z; if(a>0.&&a<2.2){ float zc=uWave[i].y+a*2.4; e+=.17*uWave[i].w*exp(-pow((p.y-zc)/.55,2.))*exp(-pow((p.x-uWave[i].x)/3.2,4.))*smoothstep(0.,.3,a)*smoothstep(2.2,1.5,a); } } return e; }
    float depthA(vec2 p){ float s=p.y+coast(p.x), f=front(p.x); if(s<0.) return -seabed(p)+crest(p)+.05*smoothstep(-1.4,0.,s)*max(f,0.); return .10*pow(max(0.,1.-s/max(f,.001)),.65)*step(s,f)*step(0.,f); }
    float etaA(vec2 p){ return depthA(p)+seabed(p); }
    vec2 rings(vec2 p){ vec2 g=vec2(0.); for(int i=0;i<${RING};i++){ vec4 r=uRing[i]; float a=uT-r.z; if(a<0.||a>2.4) continue; vec2 d=p-r.xy; float l=length(d)+1e-4, k=l-1.5*a; g+=d/l*cos(k*19.)*exp(-k*k*13.)*r.w*exp(-a*1.9)/(1.+l*.9); } return g; }`;
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: `uniform float uTime; varying vec3 vW; varying float vD; ${GLSL.COMMON} ${FN} void main(){ vec3 p=position; float m=domMask(p.xz); p.y=mix(swellH(p.xz),etaA(p.xz),m); vW=p; vec4 q=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; vD=gl_Position.w; }`,
    fragmentShader: /* glsl */`varying vec3 vW; varying float vD; ${GLSL.SKY} ${GLSL.COMMON} ${GLSL.SHADE} ${FN}
    float lace(vec2 p,float r){ float v=texture2D(uTile,p*.105).r*.78+texture2D(uTile,p*.23+.37).g*.22; float th=mix(.80,.335,pow(clamp(r,0.,1.),.8)); return smoothstep(th-.035,th+.085,v); }
    void main(){ vec2 P=vW.xz; float h=depthA(P); float cov=smoothstep(.0045,.0135,h+(texture2D(uTile,P*.31).b-.5)*.02*smoothstep(.10,.02,h)); if(cov<.01) discard; float e=.12; vec2 g=vec2(etaA(P+vec2(e,0.))-etaA(P-vec2(e,0.)),etaA(P+vec2(0.,e))-etaA(P-vec2(0.,e)))/(2.*e)*step(.12,h)+rings(P)*smoothstep(.01,.08,h);
      float s=P.y+coast(P.x), f0=front(P.x), dist=length(cameraPosition-vW), dk=smoothstep(0.,.35,h); vec2 dr=vec2(.02,.055)*uTime; g+=((texture2D(uWaveN,P*.17+dr).xy*2.-1.)*.13+(texture2D(uWaveN,P*.052-dr*.35).xy*2.-1.)*.11+(texture2D(uWaveN,P*.42+dr.yx*2.1).zw*2.-1.)*.075*smoothstep(26.,7.,dist))*dk*mix(1.,.42,smoothstep(14.,70.,dist)); g*=1.25; vec3 N=normalize(vec3(-g.x,1.,-g.y)), V=normalize(cameraPosition-vW);
      vec2 suv=gl_FragCoord.xy/uRes, off=vec2(N.x,-N.z)*min(h,.55)*vec2(.85,.75)/max(dist,3.)*1.15; float sd=texture2D(uScene,suv).a-vD, tv=h/max(V.y,.22), T=h<.16? tv : min(tv,max(sd,0.)*1.05+.02); T=mix(T,max(T,tv),smoothstep(14.,24.,dist));
      vec2 q=P-vec2(0.,f0*.8); float big=texture2D(uTile,q*.045+.13).b; float rho=smoothstep(1.5,.0,f0-s)*step(-1.2,s)*step(s,f0)*.75*(.5+.85*smoothstep(.34,.66,big)); for(int i=0;i<4;i++){ float a=uT-uWave[i].z; if(a>0.&&a<2.2) rho+=.8*exp(-pow((P.y-uWave[i].y-a*2.4)/.5,2.))*exp(-pow((P.x-uWave[i].x)/2.8,4.)); } rho=max(rho,smoothstep(.30,.02,sd)*smoothstep(.10,.3,h)*step(-.02,sd)*.6); float f=rho>.03? lace(q,min(rho,1.)) : 0.;
      float vis; vec3 c=shadeWater(vW,N,T,f,smoothstep(.12,0.,h),suv,off,vD,smoothstep(30.,330.,dist)*.86,smoothstep(-.02,.36,vW.y-g.y*.3)*smoothstep(.12,.45,h)*.9,vis); c=mix(c,foamCol(N,f),f*.92); gl_FragColor=vec4(c,cov*vis); }` });
  const mesh = new THREE.Mesh(src.geometry, m); mesh.frustumCulled = false; mesh.renderOrder = 1; mesh.userData.u = u;
  // 空中の水：全画面の1枚で、粒ごとの放物線と投影を画素ごとに解く
  const fu = { ...U, uT: u.uT, uFly: { value: Array.from({ length: 3 }, () => new THREE.Vector4(0, 0, -99, 0)) }, uVP: { value: new THREE.Matrix4() }, uAsp: { value: 1 }, uFoc: { value: 1 } };
  const fly = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: fu, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: /* glsl */`${GLSL.SKY} ${GLSL.COMMON} uniform float uT,uAsp,uFoc; uniform vec4 uFly[3]; uniform mat4 uVP; float hs(float n){ return fract(sin(n*91.7)*43758.5); }
    void main(){ vec2 s=gl_FragCoord.xy/uRes; vec2 p=s*2.-1.; float zb=texture2D(uScene,s).a; vec4 o=vec4(0.); float bz=1e9; for(int e=0;e<3;e++){ float a=uT-uFly[e].z; if(a<0.||a>1.6) continue; for(int i=0;i<${FLY / 3};i++){ float n=float(i)+float(e)*37., an=hs(n)*6.283, r=.4+hs(n+.3)*1.5; vec3 v=vec3(cos(an)*r+.4,3.2+hs(n+.7)*2.6,sin(an)*r+.5); vec3 q=vec3(uFly[e].x,.1,uFly[e].y)+v*a-vec3(0.,4.1*a*a,0.); if(q.y<0.) continue; vec4 c=uVP*vec4(q,1.); float rr=.03+hs(n+.9)*.06; vec2 d=(p-c.xy/c.w)*vec2(uAsp,1.)*c.w/uFoc/rr; float l=dot(d,d); if(l<1.&&c.w<zb&&c.w<bz){ bz=c.w; float z=sqrt(1.-l); vec3 N=vec3(d,z); vec3 bg=texture2D(uScene,clamp(s-N.xy*.03,0.,1.)).rgb; vec3 k=mix(bg*vec3(.8,.97,1.)+uShal*.1,uSkyMid*1.05+.08,pow(1.-z,2.2)*.85)+uSunCol*smoothstep(.9,1.,dot(N,normalize(vec3(.42,.62,.66))))*.95; o=vec4(k,smoothstep(1.,.8,l)*.9); } } } if(o.a<.01) discard; gl_FragColor=o; }` }));
  fly.frustumCulled = false; fly.renderOrder = 6; fly.userData.u = fu; return { mesh, fly };
}
