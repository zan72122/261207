// 段階ごとの描画時間と、描画以外（遊び・動き・並べ替え）の処理時間を測る
// node tools/play.mjs dist tools/scripts/speed.mjs 出力接頭辞 1366x1024 2
export default async({shot,go,ev})=>{await ev(()=>{const P=G.play;P.later=()=>{};for(const B of P.beds)P.wet(B,1,B.s*2.2,B.zc);P.phase='play';});await go(8);
 console.log('# 描画以外：'+await ev(()=>{const a=[];for(let i=0;i<600;i++){const t=performance.now();G.step(1/60);G.play.emit();a.push(performance.now()-t);}a.sort((x,y)=>x-y);return `一枚あたり 中央 ${a[300].toFixed(2)}ms、95% ${a[570].toFixed(2)}ms、最大 ${a[599].toFixed(2)}ms`;}));
 for(let l=0;l<8;l++){await ev(l=>{G.lv=l;},l);const r=await ev(async()=>{const m=[];let q;for(let i=0;i<3;i++){q=await snap();m.push(q.ms);}m.sort((a,b)=>a-b);return{ms:m[1],n:q.n,W:q.W,H:q.H,s:G.sortMs};});console.log(`# 段 ${l}：${r.W}x${r.H} ${r.n} 個 描画 ${(r.ms/1000).toFixed(2)} 秒 並べ替え ${r.s.toFixed(1)}ms`);}}
