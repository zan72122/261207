import { boot, qs } from './main.js'; boot({ fur: +(qs.get('fur') ?? 1), q: +(qs.get('q') ?? 1) }).then(() => { window.READY = true; });
