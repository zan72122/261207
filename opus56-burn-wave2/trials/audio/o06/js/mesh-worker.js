'use strict';
// 造形を裏側で行い、画面をとめない。
importScripts('util.js', 'shape.js', 'creatures.js', 'world.js');
onmessage = (e) => { for (const k of e.data) { const m = World.makeMesh(k); postMessage({ k, m }, [m.vb, m.ib.buffer]); } };
