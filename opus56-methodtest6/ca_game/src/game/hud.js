// 画面のすみの、文字のない印。見つけた物の絵がともる
// 暗いガラスのまるが、まだの数だけ並ぶ。まだ＝ねむりの色の形だけ。見つけた＝色がつき、まるのふちが森の光の色にともる
import ICONS from '../../assets/icons.webp';
const ORDER = ['bell', 'tall', 'wide', 'rabbit', 'squirrel', 'hedgehog', 'frog', 'owl', 'fox', 'bear', 'fawn', 'mouse'];
const GLOW = { bell: '.86 .125 75', tall: '.87 .095 200', wide: '.83 .12 340' };
const CSS = `#h{position:fixed;left:calc(16px + env(safe-area-inset-left));top:calc(14px + env(safe-area-inset-top));display:flex;gap:12px;pointer-events:none;z-index:2;opacity:0;transition:opacity 1.2s}#h.on{opacity:1}
#h div{display:flex;gap:4px;padding:5px;border-radius:99px;background:oklch(.27 .04 195/.42);box-shadow:0 2px 14px oklch(.2 .04 190/.3)}
#h b{position:relative;width:clamp(40px,5.4vh,58px);aspect-ratio:1;border-radius:50%;background:oklch(.22 .035 200/.74);transform-origin:38% 10%}
#h b::before,#h b::after{content:'';position:absolute;inset:0;border-radius:50%;opacity:0}
#h b::before{background:radial-gradient(circle,oklch(var(--g)/.03) 46%,oklch(var(--g)/.34) 72%);box-shadow:inset 0 0 0 2.5px oklch(var(--g)),0 0 9px 1px oklch(var(--g)/.6);transition:opacity .35s}
#h b::after{box-shadow:0 0 0 3px oklch(var(--g)),0 0 14px 5px oklch(var(--g)/.7)}
#h i{position:absolute;inset:4%;background:url(data:image/webp;base64,${ICONS}) 0 0/1200% 200%}
#h b.f::before{opacity:1}#h b.p{z-index:1;animation:hp 1.5s ease-in-out}#h b.p::after{animation:hr 1.1s .12s ease-out}
@keyframes hp{0%{transform:none}16%{transform:scale(1.95) rotate(-9deg)}30%{transform:scale(1.72) rotate(6deg)}44%{transform:scale(1.88)}66%{transform:scale(1.84)}100%{transform:none}}
@keyframes hr{0%{opacity:.95;transform:scale(.9)}100%{opacity:0;transform:scale(2)}}`;
export class Hud { constructor() { const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); this.el = document.createElement('div'); this.el.id = 'h'; document.body.append(this.el); }
  /** 絵は12種×2段。上の段=まだ、下の段=見つけた */
  icon(k, box) { const b = document.createElement('b'), i = document.createElement('i'); i.style.backgroundPosition = `${ORDER.indexOf(k) / 11 * 100}% 0`; b.append(i); box.append(b); return b; }
  setup(L) { this.el.className = ''; this.el.innerHTML = ''; this.m = []; this.a = []; if (L.plaza) return; const A = document.createElement('div'), B = document.createElement('div'); this.type = L.look.shroom; this.el.style.setProperty('--g', GLOW[this.type]); this.m = L.b.big.map(() => this.icon(this.type, A)); this.a = L.beasts.map(q => this.icon(q.kind, B)); this.el.append(A, B); setTimeout(() => this.el.classList.add('on'), 60); }
  pop(b) { if (!b) return; b.firstChild.style.backgroundPositionY = '100%'; b.classList.remove('p'); void b.offsetWidth; b.classList.add('f', 'p'); }
  mushroom(n) { this.pop(this.m[n - 1]); }
  animal(i) { this.pop(this.a[i]); } }
