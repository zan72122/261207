// small Japanese control bar: views, water mode (solver / stand-in / raw particles), pause
export function buildUI({S,setWater,orbit}){
  const bar=document.createElement('div');bar.id='ui';document.body.appendChild(bar);const group=c=>{const g=document.createElement('div');g.className='g '+(c||'');bar.appendChild(g);return g;};
  const btn=(g,t,f,a)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-label',a||t);b.addEventListener('click',()=>f(b));g.appendChild(b);return b;};
  const v=group(),vs={};for(const[k,t]of[['wide','ぜんけい'],['side','よこ'],['princess','プリンセス'],['fall','たき'],['wheel','すいしゃ'],['water','みず']])vs[k]=btn(v,t,()=>{orbit.preset(k);on(vs,k);});
  const w=group('w'),ws={};for(const[k,t]of[['sph','計算した水'],['particles','粒子を見る'],['fake','代用の水']])ws[k]=btn(w,t,async b=>{b.disabled=true;await setWater(k);b.disabled=false;on(ws,k);});
  const p=group('p');const pb=btn(p,'❚❚',()=>{S.play=!S.play;pb.textContent=S.play?'❚❚':'▶';},'とめる・うごかす');
  const on=(o,k)=>{for(const q in o)o[q].setAttribute('aria-pressed',q===k);};on(vs,'wide');on(ws,S.water);
  addEventListener('pointerdown',e=>{if(e.target.id==='c')on(vs,'');});let h;const wake=()=>{bar.classList.remove('dim');clearTimeout(h);h=setTimeout(()=>bar.classList.add('dim'),6000);};addEventListener('pointerdown',wake);addEventListener('pointermove',wake);wake();}
