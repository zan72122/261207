/* 裏のスレッド：指示書を1つ受けとり、形を計算して返す */
importScripts('three.js', 'sdf.js');
postMessage({ hello: 1 });
onmessage = (e) => { const { i, args } = e.data, r = bakeArrays(...args); postMessage({ i, ...r }, [r.pos.buffer, r.nor.buffer, r.col.buffer, r.idx.buffer]); };
