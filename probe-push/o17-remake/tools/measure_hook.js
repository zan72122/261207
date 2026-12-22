/* 仕上げ用の計測。common_ops.js から MEAS=1 で読み込む。遊びの進み方・乱数には触れず、1step ごとに画面上の重なりを数えるだけ
 雲出=雲が見えている時間の割合 / 体重なり=見えている間に 雲の楕円へ入る 体の点(頭・耳・胴・腰)の割合の平均 / 顔重なり=目鼻が雲に入った秒数
 額重なり=額の中心が雲に入った割合 / 飛び重なり=飛んでいる間の体重なり / 顔切れ=あごが画面下より下の秒数 / 尾抜け=しっぽの節が箱・丸いすの中にある秒数（猫の体が裏に無い時も含む） */
module.exports=g=>g.ev(()=>{const R=window.__m={n:0,play:0,vis:0,body:0,face:0,fr:0,air:0,airn:0,chin:0,tail:0,tailMax:0,big:0,small:0,off:0,sz:0,szMax:0,pops:[]};
 const b0=burst;burst=function(p,k){if(k===undefined||k>=1)R.big++;else R.small++;R.pops.push([+now.toFixed(1),k??1,ST]);return b0(p,k)};
 const s0=simulate;simulate=function(dt){s0(dt);const M=MIND,H=camS.H,W=camS.W;R.n++;if(FE.down)R.play++;if(!rig)return;
  const V=(m,q)=>mp(m,q),pt=[];const h=rig.hm;
  const face=[[.09,.02,.2],[-.09,.02,.2],[0,-.1,.28]].map(q=>project(mp(h,q)));
  for(const q of[[0,0,0],[.18,.0,.05],[-.18,.0,.05],[0,.17,.05],[.16,.27,0],[-.16,.27,0],[0,-.14,.15]])pt.push(project(mp(h,q)));
  for(const i of[0,1,2]){const F=rig.F[i],o=[F[12],F[13],F[14]];pt.push(project(add(o,[0,.17,0])),project(add(o,[.16,0,0])),project(add(o,[-.16,0,0])),project(o))}
  const chin=project(mp(h,[0,-.19,.16]));if(chin[1]>H)R.chin+=dt;if(M.a.x<.1)R.cis=0;
  let tin=0;for(let i=0;i<TN;i++){const F=rig.F[8+i],p=[F[12],F[13],F[14]];for(const o of[0,1]){const l=objL(o,p),q=OBJ[o];if(abs(l[0])<q.w-.02&&abs(l[2])<q.d-.02&&p[1]<q.h-.02)tin++}}if(tin>1)R.tail+=dt;R.tailMax=max(R.tailMax,tin);
  if(M.p&&M.a.x>.25&&M.mode!=='none'&&!(M.mode==='hit'&&M.t>.45)){const c=project(M.p),rx=M.hw*M.a.x*H*.5/Math.tan(camS.f/2)/c[2]*1.02,ry=rx*.70,inn=q=>hypot((q[0]-c[0])/rx,(q[1]-c[1])/ry)<1;R.vis++;if(R.ci!==undefined&&R.cis&&R.ci!==M.ci)R.mv=(R.mv||0)+1;R.ci=M.ci;R.cis=1;R.sz+=rx*2/W;R.szMax=max(R.szMax,rx*2/W);const k=pt.filter(inn).length/pt.length;R.body+=k;if(k>0){const w=ST+':'+M.mode;(R.by=R.by||{})[w]=+((R.by[w]||0)+k*dt).toFixed(3)}if(face.some(inn))R.face+=dt;for(const f of FR){if(inn(project([f.x,f.y,WZ])))R.fr++;for(const[a,b]of[[-.3,-.22],[.3,-.22],[-.3,.22],[.3,.22]])if(inn(project([f.x+a,f.y+b,WZ])))R.fc=(R.fc||0)+1/12}if(cat.air&&ST==='pounce'){R.air+=k;R.airn++}if(c[0]-rx<-2||c[0]+rx>W+2||c[1]-ry<-2)R.off++}}});
module.exports.read=g=>g.ev(()=>{const m=__m,p=(a,b)=>+(100*a/Math.max(1,b)).toFixed(1);return{'雲出%':p(m.vis,m.n),'雲の幅(画面比)%':p(m.sz,m.vis),'最大幅%':p(m.szMax,1),'体重なり%':p(m.body,m.vis),'飛び重なり%':p(m.air,m.airn),'顔重なり秒':+m.face.toFixed(2),'額重なり%':p(m.fr,m.vis),'額の角の重なり%':p(m.fc||0,m.vis),'はみ出し%':p(m.off,m.vis),'雲の引っ越し':m.mv||0,'顔切れ秒':+m.chin.toFixed(2),'尾抜け秒':+m.tail.toFixed(2),'大はじけ':m.big,'小はじけ':m.small,はじけ:m.pops.map(a=>a.join('/')).join(' '),全秒:+(m.n/60).toFixed(0),'重なりの内訳(割合×秒)':m.by||{}}});
