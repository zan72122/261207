import * as THREE from 'three'; import { partGeo } from './load.js'; import { mat, U } from './gfx.js'; import { Body } from './skin.js'; import { BONES, BI, J, bindMatrices, DeerPose, V } from './core/rig.js'; import { okv } from './oklch.js';
const eyeMat = () => mat({ rimK: 0, vp: 'varying vec3 vB;', v0: 'vB=p;', fp: 'varying vec3 vB;uniform float uHappy;', uniforms: { uHappy: { value: 0 } }, fs: `
 vec3 e=vec3(${J.eye[0]},${J.eye[1]},${J.eye[2]}); float sd=sign(vB.z); vec3 q=(vec3(vB.xy,abs(vB.z))-e)/.056; vec3 ax=normalize(vec3(.70,.05,.71)),rt=normalize(vec3(-ax.z,0.,ax.x)),up=cross(ax,rt)*-1.; if(up.y<0.)up=-up; vec2 g=vec2(dot(q,rt),dot(q,up)); float r=length(g);
 vec3 dk=vec3(${okv(.17, .035, 30).toArray().map(v => v.toFixed(4))}),br=vec3(${okv(.40, .085, 48).toArray().map(v => v.toFixed(4))}),am=vec3(${okv(.62, .12, 62).toArray().map(v => v.toFixed(4))}); alb=mix(br,am,smoothstep(.15,-.75,g.y)*.8); alb*=.85+.15*sin(atan(g.y,g.x)*38.); alb=mix(dk*.5,alb,smoothstep(.46,.60,length(g*vec2(1.,.96)+vec2(0.,-.02)))); alb=mix(alb,dk*.6,smoothstep(.74,.86,r)); 
 vec2 h1=g-vec2(.24,.34),h2=g-vec2(-.24,-.34); float hl=smoothstep(.235,.20,length(h1*vec2(1.,.88)))+.55*smoothstep(.115,.085,length(h2)); emis=OK(0.989,0.005,258)*hl*(.55+.2*length(uSunCol))*.75+br*.25*smoothstep(.2,-.8,g.y)*smoothstep(.9,.6,r); rough=.12; f0=.05; wrap=.8; ao=mix(.55,1.,smoothstep(.75,.1,g.y)); rim=0.;` });
export class Deer {
  constructor(bin, sh, { S = 1, HS = 1, antler = true, fur = 46000, seed = 0 } = {}) {
    this.pose = new DeerPose({ S, HS, seed }); const B = this.body = new Body(BONES, bindMatrices()); this.group = B.group; this.bin = bin; this.antlerOn = antler; const uw = { fs: 'wrap=.45;rim=1.2;' };
    const geo = n => (bin.g ||= {})[n] ||= partGeo(bin, n); const M = bin.mats ||= { body: mat(uw), head: mat({ fp: 'varying float vL;', vp: 'varying float vL;', v0: 'vL=col.a;', fs: 'wrap=.45;float wet=smoothstep(.02,.0,vL)*step(dot(alb,vec3(1.)),.16);rough=mix(.85,.28,wet);rim=1.2-wet;' }), ear: mat({ side: THREE.DoubleSide, fs: 'wrap=.45;trans=.55;tcol=OK(0.868,0.074,42,1.3);' }), antler: mat({ fs: 'rough=.7;wrap=.4;alb*=.86+.24*n3(vW*90.);' }), hoof: mat({ fs: 'rough=.42;f0=.05;' }), eye: eyeMat(), lid: mat({ side: THREE.DoubleSide, fs: 'wrap=.45;' }) };
    for (const n of Object.keys(bin.meta.parts)) { if (n === 'antler' && !antler) continue; const m = B.add(n, geo(n), M[n]); if (n !== 'eye' && n !== 'lid') sh.add(m, 1); }
    B.fur({ body: fur * .70 | 0, head: fur * .26 | 0, ear: fur * .04 | 0, lid: fur * .022 | 0 }, 7 + seed, { w: S < 1 ? .006 : .0042 });
  }
  sync() { this.body.apply(this.pose.M); }
  // 角の花が咲く点（世界座標と向き）
  socket(i, p, n) { const s = this.bin.meta.sockets[i], M = this.pose.M[BI.head], B = J.head; p.set(s[0] - B[0], s[1] - B[1], s[2] - B[2]).applyMatrix4(M); n.set(s[3], s[4], s[5]).transformDirection(M); return p; }
}
