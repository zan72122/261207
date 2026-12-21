// WASM（C++）への薄い橋渡し: 溶け・水・布
import wasm from './sim.wasm';
export async function loadSim() {
  const { instance: { exports: E } } = await WebAssembly.instantiate(wasm, {}); const views = [];
  const S = { E, f: (p, n) => ({ p, n, get a() { if (!this._a || this._a.buffer !== E.memory.buffer) this._a = new Float32Array(E.memory.buffer, p, n); return this._a; } }), u: (p, n) => ({ p, n, get a() { if (!this._a || this._a.buffer !== E.memory.buffer) this._a = new Uint32Array(E.memory.buffer, p, n); return this._a; } }), h: (p, n) => ({ p, n, get a() { if (!this._a || this._a.buffer !== E.memory.buffer) this._a = new Uint16Array(E.memory.buffer, p, n); return this._a; } }) };
  S.alloc = n => S.f(E.alloc(n * 4), n); return S;
}
