// Mio: walks, digs, scoops, pours, cheers. all movement is computed here from a few springs and phases; there are no recorded animations
import * as THREE from 'three'; import {Rig,X,damp,clamp,ss,wrap} from './rig.js';
const V3=THREE.Vector3,Q=THREE.Quaternion;
export class Princess{constructor(E){this.E=E;const R=E.world.rig;this.R=R;const rig=this.rig=new Rig(R.joint,R.parent);this.b=Object.fromEntries(R.names.map((n,i)=>[n,i]));rig.s[this.b.head]=1.13;this.uB={value:rig.u};this.swing=new THREE.Vector4();this.parts=['p_skin','p_eye','p_hairfine','p_silk','p_gold','p_skirt','p_hair','p_hairb','p_pearl','p_gem','p_petal'].filter(n=>E.parts[n]).map(n=>E.spawn(n,{uB:this.uB,uSwing:{value:this.swing}},{noCull:1}));this.jug=E.spawn('jug');this.shovel=E.spawn('shovel');this.jug.visible=this.shovel.visible=false;
  this.pos=new V3();this.yaw=0;this.sp=0;this.ph=0;this.M=new THREE.Matrix4();this.act='idle';this.w={dig:0,scoop:0,pour:0,cheer:0,sit:0,point:0,pet:0,look:0};this.t=0;this.lv=new V3();this.sw=new V3();this.look=null;this.hy=0;this.hp=0;this.scale=.94;
  const j=R.joint,d=(a,b)=>new V3(...j[b]).sub(new V3(...j[a])).normalize();this.el={};for(const s of['L','R']){const a=d(this.b['arm'+s],this.b['fore'+s]),f=d(this.b['fore'+s],this.b['hand'+s]);this.el[s]=new V3().crossVectors(a,f).normalize();}this.blink=2;}
 set(name){if(this.act!==name){this.act=name;this.at=0;}}
 // yaw 0 = facing -y
 update(dt,t){const w=this.w,rig=this.rig,b=this.b;this.t+=dt;this.at=(this.at||0)+dt;for(const k in w)w[k]=damp(w[k],this.act===k?1:0,k==='sit'?5:8,dt);const sp=this.sp,run=clamp(sp/1.9);this.ph+=dt*(3.2+sp*3.1)*(sp>.05?1:0);const ph=this.ph,s=Math.sin(ph),c=Math.cos(ph),A=.50*run,br=Math.sin(t*1.5);
  const up=1-run,dg=w.dig,sc=w.scoop,po=w.pour,ch=w.cheer,si=w.sit,pt=w.point,pe=w.pet,low=Math.max(sc,pe*.9);const lean=.05*run+dg*(.36+.10*Math.sin(t*7))+low*.42+po*.10-ch*.06+si*.02;
  // hips and spine
  rig.off[b.pelvis].set(0,0,-.012+.022*Math.abs(c)*run-.05*dg-.39*low+.03*ch*Math.max(0,Math.sin(t*9)));rig.rot(b.pelvis,lean*.35,0,.10*s*run);rig.rot(b.spine,lean*.45+.01*br*up,.012*Math.sin(t*.8)*up,-.10*s*run);rig.rot(b.chest,lean*.35-.014*br*up,0,-.07*s*run+dg*.12*Math.sin(t*3.5));
  // legs: forward is negative about x
  const lg=(o,sg)=>{const q=Math.sin(ph+o),k=Math.cos(ph+o);let th=-q*A-.02,kn=Math.max(0,k)*A*1.55+.05,ft=(q>0?-.25:.35)*A*Math.abs(q);const cr=low;th=th*(1-cr)-.30*cr;kn=kn*(1-cr)+1.80*cr;ft=ft*(1-cr)+.6*cr;th=th*(1-si)-1.42*si;kn=kn*(1-si)+1.25*si;th-=dg*(sg>0?.32:-.18);kn+=dg*.30;return[th,kn,ft];};
  const L=lg(0,1),Rr=lg(Math.PI,-1);rig.rot(b.legL,L[0]-lean*.35,0,si*.10);rig.rot(b.shinL,L[1]);rig.rot(b.footL,L[2]);rig.rot(b.legR,Rr[0]-lean*.35,0,-si*.10);rig.rot(b.shinR,Rr[1]);rig.rot(b.footR,Rr[2]);
  // skirt: front panels are pushed by the leg in front, back panels by the leg behind, everything lags behind the body
  const lag=clamp(this.lv.y*.10,-.3,.3),F=q=>Math.min(0,q)*.96-.02+lag*.4-lean*.35,Bk=q=>Math.max(0,q)*.70+.02+lag-lean*.35,sit=si*-1.05,kn=low*-.62;const cr=Math.min(L[0],Rr[0])*.25*(1-low)*(1-si);rig.rot(b.skFL,F(L[0]*(1-low)*(1-si))+cr+sit+kn,0,.04*s*run);rig.rot(b.skFR,F(Rr[0]*(1-low)*(1-si))+cr+sit+kn,0,.04*s*run);rig.rot(b.skBL,Bk(L[0]*(1-si))*(1-low)-.10*low+sit*.2,0,-.04*s*run);rig.rot(b.skBR,Bk(Rr[0]*(1-si))*(1-low)-.10*low+sit*.2,0,-.04*s*run);
  // arms: hang a little away from the skirt; swing against the legs
  const arm=(sd,sg)=>{const q=Math.sin(ph+(sg>0?Math.PI:0));let x=-q*.42*run-.06-.03*br*up,y=sg*(.50-.10*run),z=0,e=.10+.30*run+.05*up;const mix=(k,X,Y,Zz,Ee)=>{x=x*(1-k)+X*k;y=y*(1-k)+Y*k;z=z*(1-k)+Zz*k;e=e*(1-k)+Ee*k;};const wv=Math.sin(t*7);
   if(dg>.01)mix(dg,(sg<0?-.78:-1.05)+.16*wv,sg*(sg<0?.42:.50),sg*(sg<0?-.15:-.55),sg<0?.55:.35);if(low>.01)mix(low,-1.05+(sg>0?.1:0),sg*.52,sg*-.30,.35);if(po>.01)mix(po,(sg<0?-1.42:-1.25),sg*.50,sg*(sg<0?-.10:-.42),sg<0?.30:.55);if(ch>.01)mix(ch,-2.55+.25*Math.sin(t*9+sg),sg*.10,sg*.35,.35);if(si>.01)mix(si,-.55,sg*.50,sg*-.30,.75);if(pt>.01&&sg<0)mix(pt,-1.45,sg*.50,0,-.25);
   rig.q[b['arm'+sd]].setFromEuler(new THREE.Euler(x,y,z,'XYZ'));rig.q[b['fore'+sd]].setFromAxisAngle(this.el[sd],e);rig.rot(b['hand'+sd],0,0,0);};arm('L',1);arm('R',-1);
  // head: looks where something happens
  let hy=.16*Math.sin(t*.37)*up,hp=.05+.03*Math.sin(t*.61)*up;if(this.look){const dx=this.look.x-this.pos.x,dy=this.look.y-this.pos.y,dz=this.look.z-(this.pos.z+1.4*this.scale),a=wrap(Math.atan2(dx,-dy)-this.yaw);if(Math.abs(a)<1.9){hy=clamp(a,-1.05,1.05);hp=clamp(-Math.atan2(dz,Math.hypot(dx,dy)),-.5,.75);}}hp-=lean*.55;this.hy=damp(this.hy,hy,5,dt);this.hp=damp(this.hp,hp,5,dt);rig.rot(b.neck,this.hp*.35,0,this.hy*.40);rig.rot(b.head,this.hp*.65,.05*Math.sin(t*.9)*up,this.hy*.60);
  rig.rot(b.hair,clamp(-lean*.6+this.lv.y*.06,-.6,.5),0,-this.hy*.35);
  rig.solve();const M=this.M,k=this.scale;M.makeRotationZ(this.yaw);M.scale(new V3(k,k,k));M.setPosition(this.pos);for(const p of this.parts)p.put(M);
  // velocity in her own frame, smoothed: cloth and hair trail behind it
  const cy=Math.cos(-this.yaw),sy=Math.sin(-this.yaw),vx=(this.vel?.x||0),vy=(this.vel?.y||0),lx=vx*cy-vy*sy,ly=vx*sy+vy*cy;this.lv.x=damp(this.lv.x,lx,4,dt);this.lv.y=damp(this.lv.y,-ly,4,dt);const turn=this.dyaw||0;this.swing.set(clamp(-this.lv.x*.05-turn*.02,-.12,.12),clamp(this.lv.y*.045,-.10,.12),.015*Math.abs(s)*run,.4+run);
  // what she holds
  const held=(o,bone,palm,rx,ry,rz,off)=>{const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz));const p=rig.at(b[bone],palm);m.setPosition(p.x+(off?.[0]||0),p.y+(off?.[1]||0),p.z+(off?.[2]||0));o.put(new THREE.Matrix4().multiplyMatrices(M,m));};
  this.shovel.visible=this.hasShovel=dg>.15;if(dg>.15)held(this.shovel,'handR',this.R.palmR,-.55-.22*Math.sin(t*7),.10,0,[0,0,-.02]);this.jug.visible=(this.carry||sc>.2||po>.2);if(this.jug.visible)held(this.jug,'handR',this.R.palmR,po*-1.75*ss(.25,.7,this.at)*(this.act==='pour'?1:0),0,1.57,[0,-.02,-.10*(1-po)-.05]);
  this.hand=rig.at(b.handR,this.R.palmR).applyMatrix4(M);}
}
