// 場面で共通に使う観測。画面に出ている粒・雲・地面の量を数える（改修版でも同じ名前の変数が残っている前提。無ければ null）
const T = f => { try { return f() } catch (_) { return null } };
exports.probe = `()=>{const T=f=>{try{return f()}catch(_){return null}};const sum=a=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i];return +s.toFixed(1)};
return{fall:T(()=>pt.filter(p=>p.land).length),parts:T(()=>pt.length),emit:T(()=>+clouds.reduce((a,c)=>a+c.emit,0).toFixed(2)),m:T(()=>+clouds.reduce((a,c)=>a+c.m,0).toFixed(2)),n:T(()=>clouds.length),wet:T(()=>sum(W)),snow:T(()=>sum(S)),bloom:T(()=>sum(B)),star:T(()=>sum(T_())),green:T(()=>sum(GR)),up:T(()=>upgrades),res:T(()=>Object.values(res).reduce((a,b)=>a+b,0)),bow:T(()=>+bowS.a.toFixed(2)),umb:T(()=>folks.filter(f=>f.um>.5).length)}}`.replace('sum(T_())', "sum((0,eval)('T'))").replace("const T=f=>", "const Q=f=>").replace(/:T\(\(\)=>/g, ':Q(()=>');
exports.mark = (g, m) => (g.marks = g.marks || []).push({ t: +g.t.toFixed(2), f: g.n, m });
