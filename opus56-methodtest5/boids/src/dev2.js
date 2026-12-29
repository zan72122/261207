import{build}from'./scene.js';const cv=document.querySelector('canvas');const Q=new URLSearchParams(location.search);const w=+(Q.get('w')||960),h=+(Q.get('h')||540);cv.style.width=w+'px';cv.style.height=h+'px';
build(cv,{msaa:+(Q.get('aa')||4)}).then(S=>{S.eng.resize(w,h,1);S.ready=true;window.S=S}).catch(e=>{console.error(e.stack);window.S={fail:1}});
