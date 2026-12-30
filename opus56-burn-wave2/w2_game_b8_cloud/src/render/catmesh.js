// 駅の猫を描く：骨で動く皮膚の上に、毛の殻を何枚も重ねる（近いほど枚数が多い）
import { gl, Program, tex3D } from '../base/gl.js'; import { COMMON, SKY, LIGHT, VEIL, SHADOW } from './glsl.js'; import { Lady, SKIN } from './lady.js'; import { rng } from '../base/math.js';
const LAMPS = `vec3 lampsAt(vec3 p,vec3 n){vec3 s=vec3(0);for(int i=0;i<8;i++){float l=uLamp[i>>2][i&3];if(l<=0.)continue;vec3 q=uLampP[i].xyz-p;float r2=dot(q,q);float w=max(dot(n,q)/sqrt(r2)*.60+.40,0.)*.86+.15;s+=vec3(1.,.503,.146)*(l*uLampP[i].w*w/(r2+.9));}s*=eK(.42)*.62;return s/(1.+s.r*uHazeC.w*.55);}`;
export class CatMesh extends Lady {
  init() { super.init(); const r = rng(5), D = new Uint8Array(32 * 32 * 32 * 2); for (let i = 0; i < D.length; i++) D[i] = 255 * r(); this.tH = tex3D({ w: 32, h: 32, d: 32, i: gl.RG8, f: gl.RG, y: gl.UNSIGNED_BYTE, data: D, wrap: gl.REPEAT, mips: true }); }
  programs() {
    this.p = new Program('猫', COMMON + SKIN + LAMPS + `uniform vec4 uHair;out vec3 vP,vN,vC,vL,vQ;out vec4 vX;void main(){skin();vec3 q=aP.xyz*uBS.w+uBS.xyz;vQ=q;vec3 n=normalize(wn);float h=0.;vX.w=0.;if(uHair.x>0.){h=(float(gl_InstanceID)+1.)/uHair.x;
      /* 毛並み: 頭から尾へ、脚では下へ流れる */ vec3 cm=normalize(mix(vec3(0.,-1.,-.15),vec3(0.,-.30,-1.),smoothstep(.09,.19,q.y)));if(q.z>.255)cm=normalize(vec3(sign(q.x)*.5,.25,-1.));vec4 a=vec4(0),b=vec4(0),c=vec4(0);for(int i=0;i<4;i++){int j=int(aJ[i]);a+=aW[i]*texelFetch(tPal,ivec2(0,j),0);b+=aW[i]*texelFetch(tPal,ivec2(1,j),0);c+=aW[i]*texelFetch(tPal,ivec2(2,j),0);}vec3 g=vec3(dot(a.xyz,cm),dot(b.xyz,cm),dot(c.xyz,cm));g-=n*dot(g,n);float L=aP.w*uHair.y;wp+=n*L*h*(1.-.30*h)+g*L*h*h*.85-vec3(0,1,0)*L*h*h*.18;vX.w=h;}
      vP=wp;vN=wn;vC=pow(aC.rgb,vec3(2.2));vX.xyz=vec3(aP.w,aS.x,aC.a);vL=lampsAt(wp,n);gl_Position=uVP*vec4(wp,1);}`,
    COMMON + SKY + LIGHT + VEIL + SHADOW + `in vec3 vP,vN,vC,vL,vQ;in vec4 vX;out vec4 o;uniform int uMat;uniform vec4 uSelf,uHair;uniform sampler3D tH;
    void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 d=normalize(vP-uEye.xyz),V=-d,L=uKey.xyz,H=normalize(L+V);float h=vX.w,al=1.;vec3 c=vC;float ao=vX.y;
     if(uMat==0){vec2 k=texture(tH,vQ*vec3(17.,17.,13.)).rg;if(h>0.){float e=k.r*.62+texture(tH,vQ*31.).g*.50-.04;float w=fwidth(e)*.9+.02;al=smoothstep(h-w,h+w,e);if(al<.06||vX.x<.02)discard;}
      c*=(.86+.30*k.g)*mix(.86,1.10,uHair.x>0.?h:.75);ao*=uHair.x>0.?mix(.62,1.05,sqrt(h)):.94;}
     float nl=dot(N,L),nv=max(dot(N,V),.001),sh=uSelf.x*shadowAt(vP,N,gl_FragCoord.xy);vec3 sun=uKeyE.rgb/PI,sky=ambC(N)/PI+vL/PI+uSelf.yzw;float fr=pow(1.-nv,3.);vec3 q;
     if(uMat==1){vec3 R=reflect(d,N);vec3 env=R.y>-.05?skyBase(normalize(vec3(R.x,max(R.y,0.)+.05,R.z))):uDeck.rgb;env=mix(env,ambC(R)/PI,.35)+vL*.5;q=c*(sun*sh*max(nl*.6+.4,0.)*.8+sky*ao*1.25)+c*.05/max(uHazeC.w,.05)+sun*sh*1.6*pow(max(dot(N,H),0.),420.)+env*(.035+.30*fr)*ao;}
     else if(uMat==2)q=c*(sun*sh*.5+sky*.8);
     else{float w=clamp(nl*.72+.28,0.,1.);q=c*(sun*sh*w+sky*ao)+c*sun*sh*.55*pow(max(-dot(V,L),0.),2.)*pow(1.-nv,2.)+c*(sky+sun*sh*.25)*fr*.75*ao;}
     q+=ringGlow(vP)*(c+.05);{vec3 Y=vec3(.2126,.7152,.0722);float E=dot(sun*sh+sky,Y)*uHazeC.w;q*=1./(1.+max(E-.35,0.)*.80);float z=max(dot(q,Y)*uHazeC.w,1e-4),kb=.26,k=z-kb;if(k>0.)q*=(kb+k/(1.+k*2.8))/z;}
     float t=length(vP-uEye.xyz);if(uMisc.z>.5)q=veil(q,t,gl_FragCoord.xy);o=encC(q,gl_FragCoord.xy);o.a=al;}`);
    this.ps = new Program('猫の影', COMMON + SKIN + 'uniform mat4 uSM;void main(){skin();gl_Position=uSM*vec4(wp,1);}', 'out vec4 o;void main(){o=vec4(1);}');
  }
  draw(tex, self, d, k = 1) { if (!this.show) return; const lod = d > 7 ? 1 : 0, u = this.p.use({ ...tex, tPal: this.tPal, tH: this.tH }), G = gl; G.uniform4f(u.uSelf, ...self); const ps = this.meta.lods[lod].parts, one = (p, i, n) => { G.uniform4f(u.uBS, p.bias[0], p.bias[1], p.bias[2], p.scale); G.bindVertexArray(this.vao[lod][i]); if (n) G.drawElementsInstanced(G.TRIANGLES, p.iCount, G.UNSIGNED_SHORT, p.iOff, n); else G.drawElements(G.TRIANGLES, p.iCount, G.UNSIGNED_SHORT, p.iOff); };
    const len = 0.017, N = Math.round((d < 2.2 ? 15 : d < 4 ? 11 : d < 7 ? 7 : d < 12 ? 4 : 0) * k); G.enable(G.CULL_FACE); G.uniform4f(u.uHair, 0, 0, 0, 0); ps.forEach((p, i) => { if (p.mat === 'whisker' && d > 3.6) return; G.uniform1i(u.uMat, p.mat === 'eye' ? 1 : p.mat === 'whisker' ? 2 : 0); one(p, i, 0); }); if (N > 1) { const i = ps.findIndex((p) => p.name === 'fur'); G.uniform1i(u.uMat, 0); G.uniform4f(u.uHair, N, len, 0, 0); G.enable(G.SAMPLE_ALPHA_TO_COVERAGE); one(ps[i], i, N); G.disable(G.SAMPLE_ALPHA_TO_COVERAGE); } G.disable(G.CULL_FACE); }
}
