(() => {
  'use strict';

  // =========================================================================
  // 1. Constants & Season Metadata
  // =========================================================================
  const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
  const SEASON_META = {
    spring: {
      icon: '🌸',
      label: 'はるの そら',
      shortLabel: 'はる',
      accent: '#ffd89a',
      accentRgb: '255, 216, 154',
      lineRgb: '188, 224, 255',
      surfaceRgb: '130, 186, 255',
      bgTop: '#070b22',
      bgMid: '#121d46',
      bgBot: '#1c2857',
    },
    summer: {
      icon: '🌻',
      label: 'なつの そら',
      shortLabel: 'なつ',
      accent: '#9ee6ff',
      accentRgb: '158, 230, 255',
      lineRgb: '166, 234, 255',
      surfaceRgb: '98, 198, 255',
      bgTop: '#04091b',
      bgMid: '#0b1c42',
      bgBot: '#132d5e',
    },
    autumn: {
      icon: '🍁',
      label: 'あきの そら',
      shortLabel: 'あき',
      accent: '#ffd093',
      accentRgb: '255, 208, 147',
      lineRgb: '214, 204, 255',
      surfaceRgb: '170, 156, 255',
      bgTop: '#08091e',
      bgMid: '#161842',
      bgBot: '#252154',
    },
    winter: {
      icon: '❄️',
      label: 'ふゆの そら',
      shortLabel: 'ふゆ',
      accent: '#c2ecff',
      accentRgb: '194, 236, 255',
      lineRgb: '198, 238, 255',
      surfaceRgb: '130, 206, 255',
      bgTop: '#030716',
      bgMid: '#091536',
      bgBot: '#102552',
    },
  };

  // Built-in fallback dataset (used ONLY if lanes/data.js is missing or empty)
  const FALLBACK_CONSTELLATIONS = [
    // --- Spring ---
    {
      id: 'ursa_major',
      name: 'おおぐま座',
      hiragana: 'おおぐまざ',
      season: 'spring',
      stars: [
        [0.08, 0.28, 1.86],
        [0.24, 0.24, 2.27],
        [0.39, 0.35, 1.77],
        [0.54, 0.45, 3.31],
        [0.58, 0.72, 2.44],
        [0.84, 0.68, 2.37],
        [0.88, 0.38, 1.79],
      ],
      lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
      center: [0.34, 0.27],
      scale: 0.25,
      fact: 'ななつの ほしが ひしゃくの かたちに ならぶよ',
      factVoice: 'おおぐまざ。ななつの ほしが ひしゃくの かたちに ならぶよ。',
      feature: 5,
    },
    {
      id: 'leo',
      name: 'しし座',
      hiragana: 'ししざ',
      season: 'spring',
      stars: [
        [0.22, 0.16, 2.98],
        [0.14, 0.30, 3.44],
        [0.22, 0.44, 2.08],
        [0.34, 0.48, 3.52],
        [0.26, 0.74, 1.35],
        [0.64, 0.44, 2.56],
        [0.68, 0.70, 3.33],
        [0.88, 0.56, 2.14],
      ],
      lines: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 7], [7, 6], [6, 4]],
      center: [0.28, 0.66],
      scale: 0.24,
      fact: 'いちばん あかるい ほしは れぐるす だよ',
      factVoice: 'ししざ。いちばん あかるい ほしは れぐるす だよ。',
      feature: 5,
    },
    {
      id: 'bootes',
      name: 'うしかい座',
      hiragana: 'うしかいざ',
      season: 'spring',
      stars: [
        [0.52, 0.12, 3.49],
        [0.30, 0.32, 3.03],
        [0.72, 0.34, 3.83],
        [0.34, 0.58, 2.68],
        [0.66, 0.60, 2.37],
        [0.50, 0.84, -0.05],
      ],
      lines: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 5]],
      center: [0.70, 0.34],
      scale: 0.22,
      fact: 'あーくつーるすは オレンジいろに ひかるよ',
      factVoice: 'うしかいざ。あーくつーるすは オレンジいろに ひかるよ。',
      feature: 4,
    },
    {
      id: 'virgo',
      name: 'おとめ座',
      hiragana: 'おとめざ',
      season: 'spring',
      stars: [
        [0.14, 0.36, 3.61],
        [0.34, 0.46, 2.74],
        [0.44, 0.22, 2.83],
        [0.60, 0.50, 3.38],
        [0.58, 0.80, 0.97],
        [0.84, 0.42, 3.37],
      ],
      lines: [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5]],
      center: [0.68, 0.72],
      scale: 0.24,
      fact: 'すぴかは しろく あかるく かがやく ほしだよ',
      factVoice: 'おとめざ。すぴかは しろく あかるく かがやく ほしだよ。',
      feature: 3,
    },
    // --- Summer ---
    {
      id: 'cygnus',
      name: 'はくちょう座',
      hiragana: 'はくちょうざ',
      season: 'summer',
      stars: [
        [0.50, 0.12, 1.25],
        [0.50, 0.44, 2.23],
        [0.50, 0.88, 3.05],
        [0.14, 0.38, 2.87],
        [0.86, 0.48, 2.48],
      ],
      lines: [[0, 1], [1, 2], [3, 1], [1, 4]],
      center: [0.34, 0.30],
      scale: 0.25,
      fact: 'おおきな じゅうじの かたちに ほしが ならぶよ',
      factVoice: 'はくちょうざ。おおきな じゅうじの かたちに ほしが ならぶよ。',
      feature: 5,
    },
    {
      id: 'scorpius',
      name: 'さそり座',
      hiragana: 'さそりざ',
      season: 'summer',
      stars: [
        [0.16, 0.16, 2.62],
        [0.24, 0.30, 2.32],
        [0.18, 0.44, 2.89],
        [0.36, 0.38, 0.96],
        [0.48, 0.56, 2.29],
        [0.58, 0.78, 1.87],
        [0.74, 0.84, 2.41],
        [0.84, 0.68, 1.62],
      ],
      lines: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7]],
      center: [0.28, 0.70],
      scale: 0.25,
      fact: 'あんたれすは あかく ひかる おおきな ほしだよ',
      factVoice: 'さそりざ。あんたれすは あかく ひかる おおきな ほしだよ。',
      feature: 5,
    },
    {
      id: 'lyra',
      name: 'こと座',
      hiragana: 'ことざ',
      season: 'summer',
      stars: [
        [0.24, 0.20, 0.03],
        [0.44, 0.36, 4.30],
        [0.40, 0.66, 3.52],
        [0.72, 0.76, 3.25],
        [0.74, 0.44, 4.34],
      ],
      lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1]],
      center: [0.68, 0.28],
      scale: 0.19,
      fact: 'べがは なつの そらで いちばん あかるい ほしだよ',
      factVoice: 'ことざ。べがは なつの そらで いちばん あかるい ほしだよ。',
      feature: 4,
    },
    {
      id: 'aquila',
      name: 'わし座',
      hiragana: 'わしざ',
      season: 'summer',
      stars: [
        [0.50, 0.16, 2.72],
        [0.50, 0.40, 0.76],
        [0.50, 0.64, 3.71],
        [0.16, 0.54, 3.36],
        [0.84, 0.56, 2.99],
        [0.50, 0.86, 3.43],
      ],
      lines: [[0, 1], [1, 2], [2, 5], [3, 1], [1, 4]],
      center: [0.72, 0.68],
      scale: 0.22,
      fact: 'あるたいるは とても はやく くるくる まわる ほしだよ',
      factVoice: 'わしざ。あるたいるは とても はやく くるくる まわる ほしだよ。',
      feature: 4,
    },
    // --- Autumn ---
    {
      id: 'cassiopeia',
      name: 'カシオペヤ座',
      hiragana: 'かしおぺやざ',
      season: 'autumn',
      stars: [
        [0.10, 0.28, 2.27],
        [0.30, 0.72, 2.23],
        [0.50, 0.44, 2.47],
        [0.70, 0.76, 2.68],
        [0.90, 0.26, 3.38],
      ],
      lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
      center: [0.30, 0.26],
      scale: 0.22,
      fact: 'だぶりゅーの かたちに いつつの ほしが ならぶよ',
      factVoice: 'かしおぺやざ。だぶりゅーの かたちに いつつの ほしが ならぶよ。',
      feature: 5,
    },
    {
      id: 'pegasus',
      name: 'ペガスス座',
      hiragana: 'ぺがすすざ',
      season: 'autumn',
      stars: [
        [0.24, 0.24, 2.42],
        [0.74, 0.24, 2.06],
        [0.74, 0.74, 2.83],
        [0.24, 0.74, 2.49],
        [0.08, 0.86, 2.39],
      ],
      lines: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4]],
      center: [0.68, 0.34],
      scale: 0.24,
      fact: 'おおきな しかくい ほしの ならびが めじるし だよ',
      factVoice: 'ぺがすすざ。おおきな しかくい ほしの ならびが めじるし だよ。',
      feature: 5,
    },
    {
      id: 'andromeda',
      name: 'アンドロメダ座',
      hiragana: 'あんどろめだざ',
      season: 'autumn',
      stars: [
        [0.12, 0.56, 2.06],
        [0.38, 0.48, 3.27],
        [0.62, 0.44, 2.05],
        [0.88, 0.34, 2.10],
        [0.54, 0.20, 3.87],
      ],
      lines: [[0, 1], [1, 2], [2, 3], [2, 4]],
      center: [0.32, 0.68],
      scale: 0.24,
      fact: 'とおくの ぎんがが みえる ばしょが あるよ',
      factVoice: 'あんどろめだざ。とおくの ぎんがが みえる ばしょが あるよ。',
      feature: 4,
    },
    {
      id: 'pisces',
      name: 'うお座',
      hiragana: 'うおざ',
      season: 'autumn',
      stars: [
        [0.14, 0.34, 3.62],
        [0.34, 0.56, 4.28],
        [0.54, 0.78, 3.82],
        [0.74, 0.52, 4.26],
        [0.86, 0.24, 4.13],
      ],
      lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
      center: [0.70, 0.70],
      scale: 0.22,
      fact: 'ぶいの じの かたちに ほしが つながるよ',
      factVoice: 'うおざ。ぶいの じの かたちに ほしが つながるよ。',
      feature: 3,
    },
    // --- Winter ---
    {
      id: 'orion',
      name: 'オリオン座',
      hiragana: 'おりおんざ',
      season: 'winter',
      stars: [
        [0.24, 0.14, 0.50],
        [0.76, 0.18, 1.64],
        [0.36, 0.50, 2.23],
        [0.50, 0.48, 1.69],
        [0.64, 0.46, 1.77],
        [0.26, 0.84, 2.06],
        [0.78, 0.82, 0.13],
      ],
      lines: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [5, 6]],
      center: [0.36, 0.44],
      scale: 0.26,
      fact: 'まんなかに みっつの ほしが まっすぐ ならぶよ',
      factVoice: 'おりおんざ。まんなかに みっつの ほしが まっすぐ ならぶよ。',
      feature: 5,
    },
    {
      id: 'canis_major',
      name: 'おおいぬ座',
      hiragana: 'おおいぬざ',
      season: 'winter',
      stars: [
        [0.44, 0.18, -1.46],
        [0.24, 0.34, 1.98],
        [0.60, 0.44, 1.84],
        [0.52, 0.72, 1.50],
        [0.78, 0.76, 2.45],
        [0.30, 0.78, 3.02],
      ],
      lines: [[0, 1], [0, 2], [2, 3], [3, 4], [3, 5]],
      center: [0.68, 0.70],
      scale: 0.22,
      fact: 'しりうすは よぞらで いちばん あかるい ほしだよ',
      factVoice: 'おおいぬざ。しりうすは よぞらで いちばん あかるい ほしだよ。',
      feature: 5,
    },
    {
      id: 'gemini',
      name: 'ふたご座',
      hiragana: 'ふたござ',
      season: 'winter',
      stars: [
        [0.26, 0.16, 1.58],
        [0.64, 0.20, 1.14],
        [0.22, 0.50, 2.98],
        [0.68, 0.52, 3.53],
        [0.24, 0.84, 2.88],
        [0.74, 0.82, 1.93],
      ],
      lines: [[0, 1], [0, 2], [2, 4], [1, 3], [3, 5]],
      center: [0.68, 0.26],
      scale: 0.22,
      fact: 'かすとると ぽるっくすが なかよく ならんでいるよ',
      factVoice: 'ふたござ。かすとると ぽるっくすが なかよく ならんでいるよ。',
      feature: 4,
    },
    {
      id: 'taurus',
      name: 'おうし座',
      hiragana: 'おうしざ',
      season: 'winter',
      stars: [
        [0.14, 0.20, 1.65],
        [0.42, 0.48, 0.85],
        [0.56, 0.64, 3.40],
        [0.72, 0.50, 3.53],
        [0.86, 0.28, 3.00],
        [0.22, 0.78, 3.47],
      ],
      lines: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]],
      center: [0.22, 0.72],
      scale: 0.22,
      fact: 'あるでばらんは あかい いろで ひかる ほしだよ',
      factVoice: 'おうしざ。あるでばらんは あかい いろで ひかる ほしだよ。',
      feature: 4,
    },
  ];

  // =========================================================================
  // 2. Fallback Night Sky Renderer (only active if window.Sky is unavailable)
  // =========================================================================
  function createFallbackSky() {
    let canvas = null;
    let ctx = null;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let season = 'spring';
    let bgStars = [];
    let meteors = [];
    let bursts = [];
    let rafId = 0;
    let showerUntil = 0;
    let nextRandomMeteor = 0;

    function seedStars() {
      bgStars = [];
      const count = 170;
      for (let i = 0; i < count; i++) {
        bgStars.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.6 + Math.random() * 1.9,
          phase: Math.random() * Math.PI * 2,
          speed: 0.8 + Math.random() * 2.2,
          tint: i % 5 === 0 ? '#ffe7b8' : i % 4 === 0 ? '#c4e6ff' : '#ffffff',
        });
      }
    }

    function resize() {
      if (!canvas) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnMeteor(isShower) {
      const startX = Math.random() * w * 1.15;
      const startY = Math.random() * h * (isShower ? 0.55 : 0.35);
      const speed = (isShower ? 620 : 480) + Math.random() * 340;
      const angle = (Math.PI * 0.68) + (Math.random() - 0.5) * 0.22;
      meteors.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: (isShower ? 95 : 75) + Math.random() * 75,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.45,
        color: isShower && Math.random() > 0.45 ? '#fff1b0' : '#d8f1ff',
      });
    }

    function draw(now) {
      rafId = requestAnimationFrame(draw);
      if (!ctx || w === 0 || h === 0) return;
      const t = now * 0.001;
      const meta = SEASON_META[season] || SEASON_META.spring;

      // Sky vertical gradient
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, meta.bgTop);
      grad.addColorStop(0.55, meta.bgMid);
      grad.addColorStop(1, meta.bgBot);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle Milky Way diagonal glow
      ctx.save();
      ctx.translate(w * 0.52, h * 0.44);
      ctx.rotate(-0.42);
      const mw = ctx.createLinearGradient(0, -h * 0.24, 0, h * 0.24);
      mw.addColorStop(0, 'rgba(130, 170, 255, 0)');
      mw.addColorStop(0.5, season === 'summer' ? 'rgba(155, 200, 255, 0.14)' : 'rgba(145, 185, 255, 0.085)');
      mw.addColorStop(1, 'rgba(130, 170, 255, 0)');
      ctx.fillStyle = mw;
      ctx.fillRect(-w, -h * 0.24, w * 2, h * 0.48);
      ctx.restore();

      // Soft glowing moon in upper right-ish area
      const mx = w * 0.87;
      const my = h * 0.17;
      const moonHalo = ctx.createRadialGradient(mx, my, 8, mx, my, 76);
      moonHalo.addColorStop(0, 'rgba(255, 246, 204, 0.36)');
      moonHalo.addColorStop(0.45, 'rgba(255, 238, 185, 0.10)');
      moonHalo.addColorStop(1, 'rgba(255, 238, 185, 0)');
      ctx.fillStyle = moonHalo;
      ctx.beginPath();
      ctx.arc(mx, my, 76, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(mx, my, 22, 0, Math.PI * 2);
      ctx.fillStyle = '#fff5cf';
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.arc(mx + 9, my - 5, 19, 0, Math.PI * 2);
      ctx.fillStyle = meta.bgTop;
      ctx.fill();
      ctx.restore();

      // Background twinkling stars
      for (let i = 0; i < bgStars.length; i++) {
        const s = bgStars[i];
        const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Occasional or shower meteors
      if (now < showerUntil && Math.random() < 0.26) {
        spawnMeteor(true);
      } else if (now > nextRandomMeteor) {
        spawnMeteor(false);
        nextRandomMeteor = now + 3500 + Math.random() * 5500;
      }

      const dt = 0.016;
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.life += dt;
        if (m.life >= m.maxLife) {
          meteors.splice(i, 1);
          continue;
        }
        const p = m.life / m.maxLife;
        const alpha = Math.sin(p * Math.PI);
        const speed = Math.hypot(m.vx, m.vy) || 1;
        const tx = m.x - (m.vx / speed) * m.len;
        const ty = m.y - (m.vy / speed) * m.len;
        const lg = ctx.createLinearGradient(m.x, m.y, tx, ty);
        lg.addColorStop(0, `rgba(255, 252, 232, ${alpha})`);
        lg.addColorStop(1, 'rgba(190, 230, 255, 0)');
        ctx.strokeStyle = lg;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }

      // Celebrate bursts
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vx *= 0.96;
        b.vy *= 0.96;
        b.life += dt;
        if (b.life >= b.maxLife) {
          bursts.splice(i, 1);
          continue;
        }
        const alpha = 1 - b.life / b.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    return {
      init(c) {
        canvas = c;
        ctx = canvas.getContext('2d');
        seedStars();
        resize();
        window.addEventListener('resize', resize);
        nextRandomMeteor = performance.now() + 2600;
        if (!rafId) rafId = requestAnimationFrame(draw);
      },
      setSeason(s) {
        if (SEASON_META[s]) season = s;
      },
      celebrate(x, y) {
        for (let i = 0; i < 22; i++) {
          const a = (Math.PI * 2 * i) / 22 + Math.random() * 0.25;
          const sp = 55 + Math.random() * 145;
          bursts.push({
            x,
            y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            r: 2 + Math.random() * 2.5,
            life: 0,
            maxLife: 0.7 + Math.random() * 0.4,
            color: i % 2 === 0 ? '#ffe58f' : '#bdeaff',
          });
        }
      },
      shower() {
        showerUntil = performance.now() + 6500;
        for (let i = 0; i < 10; i++) spawnMeteor(true);
      },
    };
  }

  // =========================================================================
  // 3. Sky Bridge (wraps window.Sky safely with fallback)
  // =========================================================================
  const fallbackSky = createFallbackSky();
  let usedFallbackSky = false;

  const skyBridge = {
    init(canvas) {
      if (window.Sky && typeof window.Sky.init === 'function') {
        try {
          window.Sky.init(canvas);
          usedFallbackSky = false;
          return;
        } catch (err) {
          console.warn('[game] Sky.init failed, using fallback sky:', err);
        }
      }
      usedFallbackSky = true;
      fallbackSky.init(canvas);
    },
    setSeason(season) {
      if (!usedFallbackSky && window.Sky && typeof window.Sky.setSeason === 'function') {
        try {
          window.Sky.setSeason(season);
          return;
        } catch (err) {
          console.warn('[game] Sky.setSeason failed:', err);
        }
      }
      if (usedFallbackSky) fallbackSky.setSeason(season);
    },
    celebrate(x, y) {
      if (!usedFallbackSky && window.Sky && typeof window.Sky.celebrate === 'function') {
        try {
          window.Sky.celebrate(x, y);
          return;
        } catch (err) {
          console.warn('[game] Sky.celebrate failed:', err);
        }
      }
      if (usedFallbackSky) fallbackSky.celebrate(x, y);
    },
    shower() {
      if (!usedFallbackSky && window.Sky && typeof window.Sky.shower === 'function') {
        try {
          window.Sky.shower();
          return;
        } catch (err) {
          console.warn('[game] Sky.shower failed:', err);
        }
      }
      if (usedFallbackSky) fallbackSky.shower();
    },
  };

  // =========================================================================
  // 4. Data Normalization & Stage Builder
  // =========================================================================
  let usedFallbackData = false;

  function loadConstellations() {
    const raw = window.CONSTELLATIONS;
    if (Array.isArray(raw) && raw.length > 0) {
      const cleaned = raw
        .filter((c) => c && c.id && Array.isArray(c.stars) && c.stars.length > 0)
        .map((c, idx) => ({
          id: String(c.id),
          name: String(c.name || c.hiragana || c.id),
          hiragana: String(c.hiragana || c.name || c.id),
          season: SEASONS.includes(c.season) ? c.season : SEASONS[idx % 4],
          stars: c.stars.map((s) => [
            Number.isFinite(s[0]) ? s[0] : 0.5,
            Number.isFinite(s[1]) ? s[1] : 0.5,
            Number.isFinite(s[2]) ? s[2] : 2.5,
          ]),
          lines: Array.isArray(c.lines)
            ? c.lines.filter(
                (l) =>
                  Array.isArray(l) &&
                  l.length >= 2 &&
                  l[0] >= 0 &&
                  l[0] < c.stars.length &&
                  l[1] >= 0 &&
                  l[1] < c.stars.length
              )
            : [],
          center:
            Array.isArray(c.center) && c.center.length >= 2
              ? [Number(c.center[0]) || 0.5, Number(c.center[1]) || 0.5]
              : [0.5, 0.5],
          scale: Number.isFinite(Number(c.scale)) && Number(c.scale) > 0 ? Number(c.scale) : 0.22,
          fact: String(c.fact || ''),
          factVoice: String(c.factVoice || c.fact || ''),
          feature: Number.isFinite(Number(c.feature)) ? Number(c.feature) : 3,
        }));
      if (cleaned.length > 0) {
        usedFallbackData = false;
        return cleaned;
      }
    }
    usedFallbackData = true;
    return FALLBACK_CONSTELLATIONS;
  }

  function buildStages(allConstellations) {
    const availableSeasons = SEASONS.filter((s) =>
      allConstellations.some((c) => c.season === s)
    );
    const seasonsList = availableSeasons.length > 0 ? availableSeasons : ['spring'];
    const stages = [];

    // Round 1 (L1..L4): Translucent surface + gradually fading hints
    const round1Hint = [1.0, 0.78, 0.58, 0.42];
    const round1Surface = [0.34, 0.26, 0.18, 0.12];
    const round1AutoSec = [9, 11, 13, 15];

    seasonsList.forEach((season, idx) => {
      stages.push({
        level: stages.length + 1,
        round: 1,
        season,
        hasSurface: true,
        surfaceAlpha: round1Surface[idx % round1Surface.length],
        hintStrength: round1Hint[idx % round1Hint.length],
        autoHintSec: round1AutoSec[idx % round1AutoSec.length],
      });
    });

    // Round 2 (L5..L8): Lines & stars ONLY (no translucent surface) + faint hints
    const round2Hint = [0.28, 0.20, 0.14, 0.09];
    const round2AutoSec = [17, 19, 21, 23];

    seasonsList.forEach((season, idx) => {
      stages.push({
        level: stages.length + 1,
        round: 2,
        season,
        hasSurface: false,
        surfaceAlpha: 0,
        hintStrength: round2Hint[idx % round2Hint.length],
        autoHintSec: round2AutoSec[idx % round2AutoSec.length],
      });
    });

    return stages;
  }

  // =========================================================================
  // 5. Audio Engine (assets/snap.mp3 + assets/voice/<id>.mp3 + WebAudio/TTS fallbacks)
  // =========================================================================
  const AudioEngine = (() => {
    let audioCtx = null;
    let snapAudio = null;
    let snapState = 'loading'; // 'loading' | 'ready' | 'missing'
    const voiceCache = new Map(); // id -> { audio, state: 'loading'|'ready'|'missing' }
    let activeVoiceAudio = null;
    let voiceTimer = null;

    function ensureContext() {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) {
        try {
          audioCtx = new Ctx();
        } catch (_) {
          return null;
        }
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    }

    function preloadSnap() {
      try {
        const a = new Audio();
        a.preload = 'auto';
        a.addEventListener('canplaythrough', () => {
          snapState = 'ready';
        }, { once: true });
        a.addEventListener('loadeddata', () => {
          if (snapState === 'loading') snapState = 'ready';
        }, { once: true });
        a.addEventListener('error', () => {
          snapState = 'missing';
        }, { once: true });
        a.src = 'assets/snap.mp3';
        snapAudio = a;
      } catch (_) {
        snapState = 'missing';
      }
    }

    function preloadVoices(constellations) {
      constellations.forEach((c) => {
        if (voiceCache.has(c.id)) return;
        const entry = { audio: null, state: 'loading' };
        voiceCache.set(c.id, entry);
        try {
          const a = new Audio();
          a.preload = 'auto';
          a.addEventListener('canplaythrough', () => {
            entry.state = 'ready';
          }, { once: true });
          a.addEventListener('loadeddata', () => {
            if (entry.state === 'loading') entry.state = 'ready';
          }, { once: true });
          a.addEventListener('error', () => {
            entry.state = 'missing';
          }, { once: true });
          a.src = `assets/voice/${encodeURIComponent(c.id)}.mp3`;
          entry.audio = a;
        } catch (_) {
          entry.state = 'missing';
        }
      });
    }

    function playSynthSnap() {
      const ctx = ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Crisp organic wooden-click transient
      const clickOsc = ctx.createOscillator();
      const clickGain = ctx.createGain();
      clickOsc.type = 'triangle';
      clickOsc.frequency.setValueAtTime(520, now);
      clickOsc.frequency.exponentialRampToValueAtTime(165, now + 0.055);
      clickGain.gain.setValueAtTime(0.32, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      clickOsc.connect(clickGain).connect(ctx.destination);
      clickOsc.start(now);
      clickOsc.stop(now + 0.07);

      // Gentle sparkling crystal harmonic bell
      const notes = [880, 1318.5, 1760];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.032);
        gain.gain.setValueAtTime(0.0001, now + i * 0.032);
        gain.gain.linearRampToValueAtTime(0.11 / (i + 1), now + i * 0.032 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.032 + 0.42);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + i * 0.032);
        osc.stop(now + i * 0.032 + 0.45);
      });
    }

    function playSnap() {
      ensureContext();
      if (snapState === 'ready' && snapAudio) {
        try {
          const clone = snapAudio.cloneNode();
          clone.volume = 0.9;
          const p = clone.play();
          if (p && typeof p.catch === 'function') {
            p.catch(() => playSynthSnap());
          }
          return;
        } catch (_) {
          // fall through to synth
        }
      }
      playSynthSnap();
    }

    function playClearChime() {
      const ctx = ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + idx * 0.08;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.11, start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.9);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.95);
      });
    }

    function playModeChime(enabled) {
      const ctx = ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const freqs = enabled ? [587.33, 880] : [783.99, 523.25];
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const t = now + i * 0.08;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.1, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(g).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    }

    function stopVoice() {
      if (voiceTimer) {
        clearTimeout(voiceTimer);
        voiceTimer = null;
      }
      if (activeVoiceAudio) {
        try {
          activeVoiceAudio.pause();
          activeVoiceAudio.currentTime = 0;
        } catch (_) {}
        activeVoiceAudio = null;
      }
      if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
        try {
          window.speechSynthesis.cancel();
        } catch (_) {}
      }
    }

    function speakFallbackTTS(constellation) {
      if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance === 'undefined') {
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const title = constellation.hiragana || constellation.name || '';
        const factRaw = constellation.factVoice || constellation.fact || '';
        // Avoid duplicating the constellation name if factVoice already begins with it
        const text =
          factRaw && (factRaw.startsWith(title) || factRaw.startsWith(constellation.name || '\0'))
            ? factRaw
            : factRaw
            ? `${title}。${factRaw}`
            : title;

        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'ja-JP';
        utter.rate = 0.94;
        utter.pitch = 1.08;
        utter.volume = 1.0;

        const voices = window.speechSynthesis.getVoices
          ? window.speechSynthesis.getVoices()
          : [];
        const jaVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ja'));
        if (jaVoice) utter.voice = jaVoice;

        window.speechSynthesis.speak(utter);
      } catch (_) {}
    }

    function playVoice(constellation) {
      stopVoice();
      const entry = voiceCache.get(constellation.id);

      // If MP3 is confirmed ready, play right away after brief beat so snap click shines
      if (entry && entry.state === 'ready' && entry.audio) {
        const audioEl = entry.audio;
        voiceTimer = setTimeout(() => {
          voiceTimer = null;
          try {
            audioEl.currentTime = 0;
            activeVoiceAudio = audioEl;
            const p = audioEl.play();
            if (p && typeof p.catch === 'function') {
              p.catch(() => speakFallbackTTS(constellation));
            }
          } catch (_) {
            speakFallbackTTS(constellation);
          }
        }, 160);
        return;
      }

      // If MP3 is already known missing, invoke speechSynthesis directly (keeps Safari gesture intact)
      if (entry && entry.state === 'missing') {
        speakFallbackTTS(constellation);
        return;
      }

      // Still loading: try MP3 once with error fallback to TTS
      try {
        const a = new Audio(`assets/voice/${encodeURIComponent(constellation.id)}.mp3`);
        let fellBack = false;
        const fallbackOnce = () => {
          if (fellBack) return;
          fellBack = true;
          if (entry) entry.state = 'missing';
          speakFallbackTTS(constellation);
        };
        a.addEventListener('error', fallbackOnce, { once: true });
        activeVoiceAudio = a;
        const p = a.play();
        if (p && typeof p.catch === 'function') {
          p.catch(fallbackOnce);
        }
      } catch (_) {
        speakFallbackTTS(constellation);
      }
    }

    return {
      unlock: ensureContext,
      preloadSnap,
      preloadVoices,
      playSnap,
      playVoice,
      stopVoice,
      playClearChime,
      playModeChime,
    };
  })();

  // =========================================================================
  // 6. Geometry & Drawing Helpers (Stars, Convex Hull Surface, Sparkles)
  // =========================================================================
  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function starBrightness(mag) {
    // Astronomical magnitude: smaller = brighter (-1.5 .. 5.0)
    return clamp(1 - (mag + 0.5) / 5.5, 0.22, 1.0);
  }

  function computeConvexHull(pts) {
    if (pts.length <= 2) return pts.slice();
    const sorted = pts
      .slice()
      .sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x));

    const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

    const lower = [];
    for (let i = 0; i < sorted.length; i++) {
      while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], sorted[i]) <= 0) {
        lower.pop();
      }
      lower.push(sorted[i]);
    }

    const upper = [];
    for (let i = sorted.length - 1; i >= 0; i--) {
      while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], sorted[i]) <= 0) {
        upper.pop();
      }
      upper.push(sorted[i]);
    }

    upper.pop();
    lower.pop();
    return lower.concat(upper);
  }

  function drawTranslucentSurface(ctx, pts, alpha, rgb, pad) {
    if (!pts.length || alpha <= 0.005) return;

    ctx.save();
    if (pts.length === 1) {
      const p = pts[0];
      const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, pad * 1.4);
      g.addColorStop(0, `rgba(${rgb}, ${alpha * 1.1})`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, pad * 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    const hull = computeConvexHull(pts);
    // Check if collinear or very thin (2 hull points)
    if (hull.length <= 2) {
      const a = hull[0];
      const b = hull[hull.length - 1];
      ctx.lineCap = 'round';
      ctx.lineWidth = pad * 2;
      ctx.strokeStyle = `rgba(${rgb}, ${alpha * 0.85})`;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Expand hull points outward from centroid for a cushioned silhouette
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < hull.length; i++) {
      cx += hull[i].x;
      cy += hull[i].y;
    }
    cx /= hull.length;
    cy /= hull.length;

    const expanded = hull.map((p) => {
      const dx = p.x - cx;
      const dy = p.y - cy;
      const dist = Math.hypot(dx, dy) || 1;
      return {
        x: p.x + (dx / dist) * pad,
        y: p.y + (dy / dist) * pad,
      };
    });

    // Smooth closed quadratic curve through edge midpoints
    ctx.beginPath();
    const n = expanded.length;
    const firstMidX = (expanded[n - 1].x + expanded[0].x) * 0.5;
    const firstMidY = (expanded[n - 1].y + expanded[0].y) * 0.5;
    ctx.moveTo(firstMidX, firstMidY);
    for (let i = 0; i < n; i++) {
      const curr = expanded[i];
      const next = expanded[(i + 1) % n];
      const midX = (curr.x + next.x) * 0.5;
      const midY = (curr.y + next.y) * 0.5;
      ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
    }
    ctx.closePath();

    // Soft radial fill + delicate starlight rim
    let maxR = pad;
    for (let i = 0; i < expanded.length; i++) {
      const d = Math.hypot(expanded[i].x - cx, expanded[i].y - cy);
      if (d > maxR) maxR = d;
    }
    const grad = ctx.createRadialGradient(cx, cy, maxR * 0.1, cx, cy, maxR * 1.05);
    grad.addColorStop(0, `rgba(${rgb}, ${Math.min(0.65, alpha * 1.15)})`);
    grad.addColorStop(1, `rgba(${rgb}, ${alpha * 0.62})`);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.lineWidth = 1.6;
    ctx.strokeStyle = `rgba(220, 240, 255, ${Math.min(0.7, alpha * 1.45)})`;
    ctx.stroke();
    ctx.restore();
  }

  function drawStar(ctx, x, y, mag, options) {
    const {
      scale = 1,
      alpha = 1,
      glowBoost = 1,
      tint = '#ffffff',
      haloRgb = '255, 240, 195',
      twinkle = 1,
      spike = true,
    } = options;

    const bright = starBrightness(mag);
    const coreR = (2.2 + bright * 4.2) * scale * (0.9 + 0.14 * twinkle);
    const haloR = coreR * (3.2 + bright * 2.4) * glowBoost;

    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);

    // Soft radial halo
    const g = ctx.createRadialGradient(x, y, coreR * 0.2, x, y, haloR);
    g.addColorStop(0, `rgba(255, 255, 255, ${0.88 * clamp(alpha, 0, 1)})`);
    g.addColorStop(0.32, `rgba(${haloRgb}, ${0.46 * glowBoost})`);
    g.addColorStop(1, `rgba(${haloRgb}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, haloR, 0, Math.PI * 2);
    ctx.fill();

    // 4-point diffraction spikes for bright stars
    if (spike && bright > 0.52) {
      const spikeLen = coreR * (2.6 + bright * 2.8) * (0.85 + 0.25 * twinkle) * Math.min(1.6, glowBoost);
      ctx.strokeStyle = `rgba(255, 252, 238, ${0.62 * bright * clamp(alpha, 0, 1)})`;
      ctx.lineWidth = Math.max(0.9, coreR * 0.28);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - spikeLen, y);
      ctx.lineTo(x + spikeLen, y);
      ctx.moveTo(x, y - spikeLen);
      ctx.lineTo(x, y + spikeLen);
      ctx.stroke();
    }

    // Crisp bright star core
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.arc(x, y, coreR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function starTintFromMag(mag, idx) {
    if (mag <= 0.1) return '#fff8e2';
    if (mag <= 1.2 && idx % 2 === 0) return '#d8f0ff';
    if (mag <= 1.2) return '#ffe6bd';
    return '#f4f8ff';
  }

  // =========================================================================
  // 7. Main Game State & DOM References
  // =========================================================================
  const skyCanvas = document.getElementById('sky-canvas');
  const gameCanvas = document.getElementById('game-canvas');
  const ctx = gameCanvas.getContext('2d');

  const seasonPill = document.getElementById('season-pill');
  const seasonIconEl = document.getElementById('season-icon');
  const seasonLabelEl = document.getElementById('season-label');
  const stageBadgeEl = document.getElementById('stage-badge');
  const progressStarsEl = document.getElementById('progress-stars');
  const stagePopoverEl = document.getElementById('stage-popover');

  const easyBtn = document.getElementById('easy-btn');
  const easyHoldBar = document.getElementById('easy-hold-bar');
  const easyIconEl = document.getElementById('easy-icon');
  const easyLabelEl = document.getElementById('easy-label');

  const nameBannerEl = document.getElementById('name-banner');
  const nameHiraganaEl = document.getElementById('name-hiragana');
  const nameFactEl = document.getElementById('name-fact');

  const trayEl = document.getElementById('tray');
  const clearBarEl = document.getElementById('clear-bar');
  const nextStageBtn = document.getElementById('next-stage-btn');
  const nextSeasonIconEl = document.getElementById('next-season-icon');
  const replayStageBtn = document.getElementById('replay-stage-btn');
  const toastEl = document.getElementById('toast');

  const allConstellations = loadConstellations();
  const stages = buildStages(allConstellations);

  // Determine how `scale` in data.js is parameterized (fraction of sky vs multiplier)
  const maxDeclaredScale = allConstellations.reduce(
    (m, c) => Math.max(m, c.scale || 0.22),
    0.22
  );

  const state = {
    stageIndex: 0,
    easyMode: false,
    viewportW: window.innerWidth,
    viewportH: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    trayTop: window.innerHeight - 160,
    stageConstellations: [], // sorted by feature desc
    targets: new Map(), // id -> { c, cx, cy, size, pts: [{x,y,mag}] }
    placedIds: new Set(),
    snapAnims: new Map(), // id -> { startTime }
    selectedId: null,
    selectedUntil: 0,
    autoHintId: null,
    lastActivityTime: performance.now(),
    isCleared: false,
    clearTime: 0,
    drag: null, // { id, pointerId, x, y, startX, startY, startTime, moved, traySize, easyHoldStart }
    returning: null, // { id, fromX, fromY, toX, toY, fromSize, toSize, startTime, duration }
    particles: [],
    bannerTimer: null,
    toastTimer: null,
    clearBarTimer: null,
  };

  // Load persisted Easy Mode preference safely
  try {
    state.easyMode = window.localStorage.getItem('constellation_easy_mode') === '1';
  } catch (_) {}

  // =========================================================================
  // 8. Geometry & Layout Calculations
  // =========================================================================
  function currentStage() {
    return stages[state.stageIndex] || stages[0];
  }

  function getNormalSnapRadius() {
    // SPEC: 通常で画面幅の約6% (forgiving minimum of 48px)
    return Math.max(48, Math.min(state.viewportW, 1440) * 0.06);
  }

  function getSnapRadius() {
    const base = getNormalSnapRadius();
    return state.easyMode ? base * 2.5 : base;
  }

  function getProximityRadius() {
    const snap = getSnapRadius();
    return state.easyMode
      ? Math.max(snap * 2.1, state.viewportW * 0.36)
      : Math.max(snap * 3.4, state.viewportW * 0.24);
  }

  function getEffectiveHintStrength() {
    const stage = currentStage();
    return state.easyMode ? Math.max(stage.hintStrength, 0.86) : stage.hintStrength;
  }

  function getEffectiveSurfaceAlpha() {
    const stage = currentStage();
    if (state.easyMode) return Math.max(stage.surfaceAlpha, 0.26);
    return stage.hasSurface ? stage.surfaceAlpha : 0;
  }

  function getEffectiveAutoHintSec() {
    const stage = currentStage();
    return state.easyMode ? 6 : stage.autoHintSec;
  }

  function computeTargetSizePx(rawScale, skyW, skyH) {
    const baseDim = Math.min(skyW * 0.72, skyH * 1.06);
    let px;
    if (maxDeclaredScale <= 0.65) {
      // Normalized fraction of sky (e.g. 0.16..0.32)
      px = rawScale * baseDim * 1.08;
    } else if (maxDeclaredScale <= 3.0) {
      // Relative multiplier around 1.0
      px = rawScale * baseDim * 0.24;
    } else {
      // Pixel-ish value
      px = rawScale;
    }
    return clamp(px, Math.min(108, skyH * 0.24), Math.min(265, skyH * 0.44));
  }

  function computeLayout() {
    state.viewportW = window.innerWidth;
    state.viewportH = window.innerHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);

    gameCanvas.width = Math.max(1, Math.floor(state.viewportW * state.dpr));
    gameCanvas.height = Math.max(1, Math.floor(state.viewportH * state.dpr));
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    const trayRect = trayEl.getBoundingClientRect();
    state.trayTop = trayRect.height > 40 ? trayRect.top : state.viewportH - 160;

    // Playable sky rectangle (clear of top HUD and bottom tray)
    const padX = Math.max(52, state.viewportW * 0.065);
    const skyLeft = padX;
    const skyRight = state.viewportW - padX;
    const skyTop = Math.max(74, state.viewportH * 0.105);
    const skyBottom = Math.max(skyTop + 180, state.trayTop - 22);
    const skyW = Math.max(220, skyRight - skyLeft);
    const skyH = Math.max(180, skyBottom - skyTop);

    state.targets.clear();

    state.stageConstellations.forEach((c) => {
      const size = computeTargetSizePx(c.scale, skyW, skyH);
      let cx = skyLeft + clamp(c.center[0], 0.06, 0.94) * skyW;
      let cy = skyTop + clamp(c.center[1], 0.08, 0.92) * skyH;

      // Compute raw star positions and gently clamp inside visible sky bounds
      let pts = c.stars.map(([sx, sy, mag]) => ({
        x: cx + (sx - 0.5) * size,
        y: cy + (sy - 0.5) * size,
        mag,
      }));

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      pts.forEach((p) => {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      });

      const marginX = 24;
      const safeTop = 64;
      const safeBottom = state.trayTop - 20;
      let shiftX = 0;
      let shiftY = 0;
      if (minX < marginX) shiftX = marginX - minX;
      else if (maxX > state.viewportW - marginX) shiftX = state.viewportW - marginX - maxX;

      if (minY < safeTop) shiftY = safeTop - minY;
      else if (maxY > safeBottom) shiftY = safeBottom - maxY;

      if (shiftX !== 0 || shiftY !== 0) {
        cx += shiftX;
        cy += shiftY;
        pts = pts.map((p) => ({ x: p.x + shiftX, y: p.y + shiftY, mag: p.mag }));
      }

      // Compute centroid of stars for accurate snap center
      let sumX = 0;
      let sumY = 0;
      pts.forEach((p) => {
        sumX += p.x;
        sumY += p.y;
      });
      const starCx = pts.length ? sumX / pts.length : cx;
      const starCy = pts.length ? sumY / pts.length : cy;

      state.targets.set(c.id, {
        c,
        cx: starCx,
        cy: starCy,
        boxCx: cx,
        boxCy: cy,
        size,
        pts,
      });
    });
  }

  // =========================================================================
  // 9. Tray Rendering (Feature-Sorted, Exact Orientation, Hybrid Surface)
  // =========================================================================
  function renderTrayPieceCanvas(canvas, constellation) {
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(88, rect.width || 140);
    const cssH = Math.max(88, rect.height || 120);
    const dpr = state.dpr;
    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(cssH * dpr);
    const tctx = canvas.getContext('2d');
    tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tctx.clearRect(0, 0, cssW, cssH);

    // Fit constellation stars cleanly inside the card preserving 1:1 aspect ratio
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    constellation.stars.forEach(([x, y]) => {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    });

    const spanX = Math.max(0.18, maxX - minX);
    const spanY = Math.max(0.18, maxY - minY);
    const pad = 22;
    const scale = Math.min((cssW - pad * 2) / spanX, (cssH - pad * 2) / spanY);
    const midX = (minX + maxX) * 0.5;
    const midY = (minY + maxY) * 0.5;

    const pts = constellation.stars.map(([x, y, mag]) => ({
      x: cssW * 0.5 + (x - midX) * scale,
      y: cssH * 0.5 + (y - midY) * scale,
      mag,
    }));

    const meta = SEASON_META[constellation.season] || SEASON_META.spring;
    const surfAlpha = getEffectiveSurfaceAlpha();

    // Hybrid piece: translucent surface in early stages, lines+stars only in late stages
    if (surfAlpha > 0) {
      drawTranslucentSurface(tctx, pts, Math.min(0.42, surfAlpha * 1.15), meta.surfaceRgb, 13);
    }

    // Constellation lines
    tctx.save();
    tctx.strokeStyle = `rgba(${meta.lineRgb}, 0.88)`;
    tctx.lineWidth = 2.4;
    tctx.lineCap = 'round';
    tctx.shadowColor = `rgba(${meta.accentRgb}, 0.7)`;
    tctx.shadowBlur = 8;
    constellation.lines.forEach(([i, j]) => {
      const a = pts[i];
      const b = pts[j];
      if (!a || !b) return;
      tctx.beginPath();
      tctx.moveTo(a.x, a.y);
      tctx.lineTo(b.x, b.y);
      tctx.stroke();
    });
    tctx.restore();

    // Stars (sized by magnitude)
    pts.forEach((p, idx) => {
      drawStar(tctx, p.x, p.y, p.mag, {
        scale: 0.82,
        alpha: 0.98,
        glowBoost: 1.0,
        tint: starTintFromMag(p.mag, idx),
        haloRgb: meta.accentRgb,
        twinkle: 1,
        spike: true,
      });
    });
  }

  function renderTray() {
    trayEl.innerHTML = '';
    const remaining = state.stageConstellations.filter((c) => !state.placedIds.has(c.id));

    if (remaining.length === 0) {
      trayEl.classList.add('hidden');
      return;
    }

    trayEl.classList.remove('hidden');

    remaining.forEach((c) => {
      const card = document.createElement('div');
      card.className = 'tray-piece';
      card.dataset.constellationId = c.id;
      card.dataset.feature = String(c.feature);
      card.dataset.placed = 'false';
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', c.hiragana || c.name);

      if (state.selectedId === c.id) card.classList.add('selected');
      if (state.autoHintId === c.id) card.classList.add('auto-hint');
      if (state.drag && state.drag.id === c.id) card.classList.add('dragging');

      const miniCanvas = document.createElement('canvas');
      card.appendChild(miniCanvas);

      card.addEventListener('pointerdown', (ev) => onTrayPiecePointerDown(ev, c, card));
      trayEl.appendChild(card);

      // Draw thumbnail on next frame / immediately after layout
      requestAnimationFrame(() => renderTrayPieceCanvas(miniCanvas, c));
    });
  }

  function syncTrayClasses() {
    const cards = trayEl.querySelectorAll('.tray-piece');
    cards.forEach((card) => {
      const id = card.dataset.constellationId;
      card.classList.toggle('selected', state.selectedId === id);
      card.classList.toggle('auto-hint', state.autoHintId === id);
      card.classList.toggle('dragging', Boolean(state.drag && state.drag.id === id));
    });
  }

  function redrawTrayCanvases() {
    const cards = trayEl.querySelectorAll('.tray-piece');
    cards.forEach((card) => {
      const id = card.dataset.constellationId;
      const c = state.stageConstellations.find((item) => item.id === id);
      const mini = card.querySelector('canvas');
      if (c && mini) renderTrayPieceCanvas(mini, c);
    });
  }

  // =========================================================================
  // 10. HUD, Name Banner, Toast & Stage Popover
  // =========================================================================
  function updateHUD() {
    const stage = currentStage();
    const meta = SEASON_META[stage.season] || SEASON_META.spring;

    seasonIconEl.textContent = meta.icon;
    seasonLabelEl.textContent = meta.label;
    stageBadgeEl.textContent = stage.round > 1 ? `L${stage.level} ★` : `L${stage.level}`;

    // Progress stars
    progressStarsEl.innerHTML = '';
    const total = state.stageConstellations.length;
    const placedCount = state.placedIds.size;
    for (let i = 0; i < total; i++) {
      const done = i < placedCount;
      const span = document.createElement('span');
      span.className = `prog-star${done ? ' done' : ''}`;
      span.innerHTML = done
        ? '<svg viewBox="0 0 24 24"><path fill="#ffd866" d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>'
        : '<svg viewBox="0 0 24 24"><path fill="none" stroke="rgba(210,230,255,0.48)" stroke-width="2" d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/></svg>';
      progressStarsEl.appendChild(span);
    }

    // Easy mode pill
    easyBtn.classList.toggle('active', state.easyMode);
    easyBtn.setAttribute('aria-pressed', state.easyMode ? 'true' : 'false');
    easyIconEl.textContent = state.easyMode ? '🌟' : '⭐';
    easyLabelEl.textContent = state.easyMode ? 'やさしい' : 'ふつう';
  }

  function renderStagePopover() {
    stagePopoverEl.innerHTML = '';
    stages.forEach((st, idx) => {
      const meta = SEASON_META[st.season] || SEASON_META.spring;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `stage-pick-btn${idx === state.stageIndex ? ' current' : ''}`;
      btn.innerHTML = `
        <span class="stage-pick-icon">${meta.icon}</span>
        <span>L${st.level} ${meta.shortLabel}</span>
        <span class="stage-pick-sub">${st.hasSurface ? 'めんあり' : 'せんだけ'}</span>
      `;
      btn.addEventListener('click', () => {
        stagePopoverEl.hidden = true;
        loadStage(idx);
      });
      stagePopoverEl.appendChild(btn);
    });
  }

  function showNameBanner(constellation) {
    if (state.bannerTimer) clearTimeout(state.bannerTimer);
    nameHiraganaEl.textContent = constellation.hiragana || constellation.name;
    nameFactEl.textContent = constellation.fact || '';
    nameFactEl.style.display = constellation.fact ? 'block' : 'none';
    nameBannerEl.classList.add('visible');

    state.bannerTimer = setTimeout(() => {
      nameBannerEl.classList.remove('visible');
      state.bannerTimer = null;
    }, 4200);
  }

  function hideNameBanner() {
    if (state.bannerTimer) {
      clearTimeout(state.bannerTimer);
      state.bannerTimer = null;
    }
    nameBannerEl.classList.remove('visible');
  }

  function showToast(message, durationMs = 2000) {
    if (state.toastTimer) clearTimeout(state.toastTimer);
    toastEl.textContent = message;
    toastEl.classList.add('visible');
    state.toastTimer = setTimeout(() => {
      toastEl.classList.remove('visible');
      state.toastTimer = null;
    }, durationMs);
  }

  // =========================================================================
  // 11. Stage Loading & Completion
  // =========================================================================
  function loadStage(index) {
    const safeIdx = ((index % stages.length) + stages.length) % stages.length;
    state.stageIndex = safeIdx;
    const stage = currentStage();

    AudioEngine.stopVoice();
    hideNameBanner();
    if (state.clearBarTimer) {
      clearTimeout(state.clearBarTimer);
      state.clearBarTimer = null;
    }
    clearBarEl.classList.remove('visible');

    // Select constellations for this season & sort by feature descending (most distinctive first)
    const seasonal = allConstellations
      .filter((c) => c.season === stage.season)
      .slice()
      .sort((a, b) => (b.feature || 0) - (a.feature || 0));

    state.stageConstellations = seasonal.length > 0 ? seasonal : allConstellations.slice(0, 4);
    state.placedIds.clear();
    state.snapAnims.clear();
    state.selectedId = null;
    state.selectedUntil = 0;
    state.autoHintId = null;
    state.drag = null;
    state.returning = null;
    state.isCleared = false;
    state.clearTime = 0;
    state.lastActivityTime = performance.now();

    skyBridge.setSeason(stage.season);
    AudioEngine.preloadVoices(state.stageConstellations);

    renderTray();
    computeLayout();
    updateHUD();
    renderStagePopover();
  }

  function handleStageComplete() {
    state.isCleared = true;
    state.clearTime = performance.now();
    state.selectedId = null;
    state.autoHintId = null;

    // Trigger Lane B meteor shower!
    skyBridge.shower();

    const nextIdx = (state.stageIndex + 1) % stages.length;
    const nextMeta = SEASON_META[stages[nextIdx].season] || SEASON_META.spring;
    nextSeasonIconEl.textContent = nextMeta.icon;

    state.clearBarTimer = setTimeout(() => {
      AudioEngine.playClearChime();
      clearBarEl.classList.add('visible');
      state.clearBarTimer = null;
    }, 1500);
  }

  // =========================================================================
  // 12. Snap Particles & Celebration
  // =========================================================================
  function spawnSnapParticles(target, meta) {
    // Burst around each star + center
    target.pts.forEach((pt) => {
      for (let i = 0; i < 6; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 35 + Math.random() * 115;
        state.particles.push({
          x: pt.x,
          y: pt.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2.2 + Math.random() * 3.2,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.45,
          color: i % 2 === 0 ? '#fff2b0' : meta.accent,
        });
      }
    });
  }

  function snapConstellation(id) {
    if (state.placedIds.has(id)) return;
    const target = state.targets.get(id);
    if (!target) return;

    const c = target.c;
    const meta = SEASON_META[c.season] || SEASON_META.spring;

    state.placedIds.add(id);
    state.snapAnims.set(id, { startTime: performance.now() });
    state.drag = null;
    state.returning = null;
    state.selectedId = null;
    state.autoHintId = null;
    state.lastActivityTime = performance.now();

    spawnSnapParticles(target, meta);
    skyBridge.celebrate(target.cx, target.cy);
    AudioEngine.playSnap();
    showNameBanner(c);
    AudioEngine.playVoice(c);

    renderTray();
    updateHUD();

    if (state.placedIds.size >= state.stageConstellations.length) {
      handleStageComplete();
    }
  }

  // =========================================================================
  // 13. Pointer Events Drag & Drop (Zero Rotation, Forgiving Snap)
  // =========================================================================
  function onTrayPiecePointerDown(ev, constellation, card) {
    if (state.isCleared || state.placedIds.has(constellation.id)) return;
    if (state.drag && state.drag.pointerId !== ev.pointerId) return;

    ev.preventDefault();
    AudioEngine.unlock();
    stagePopoverEl.hidden = true;

    const now = performance.now();
    state.lastActivityTime = now;
    state.returning = null;
    state.autoHintId = null;
    state.selectedId = constellation.id;
    state.selectedUntil = now + 7000;

    const cardRect = card.getBoundingClientRect();
    const traySize = Math.min(cardRect.width, cardRect.height) * 0.72;

    state.drag = {
      id: constellation.id,
      pointerId: ev.pointerId,
      x: ev.clientX,
      y: ev.clientY,
      startX: ev.clientX,
      startY: ev.clientY,
      startTime: now,
      moved: false,
      traySize,
      easyHoldStart: 0,
    };

    syncTrayClasses();
  }

  function onGlobalPointerMove(ev) {
    if (!state.drag || ev.pointerId !== state.drag.pointerId) return;
    ev.preventDefault();

    state.drag.x = ev.clientX;
    state.drag.y = ev.clientY;
    state.lastActivityTime = performance.now();

    if (!state.drag.moved) {
      const distMoved = Math.hypot(
        state.drag.x - state.drag.startX,
        state.drag.y - state.drag.startY
      );
      if (distMoved > 10) {
        state.drag.moved = true;
      }
    }

    // In Easy Mode (2yo), auto-snap if held very close over target for 220ms
    if (state.easyMode && state.drag.moved) {
      const target = state.targets.get(state.drag.id);
      if (target) {
        const d = Math.hypot(state.drag.x - target.cx, state.drag.y - target.cy);
        const autoSnapDist = getNormalSnapRadius() * 0.65;
        if (d <= autoSnapDist) {
          const now = performance.now();
          if (!state.drag.easyHoldStart) {
            state.drag.easyHoldStart = now;
          } else if (now - state.drag.easyHoldStart >= 220) {
            snapConstellation(state.drag.id);
          }
        } else {
          state.drag.easyHoldStart = 0;
        }
      }
    }
  }

  function onGlobalPointerUpOrCancel(ev) {
    if (!state.drag || ev.pointerId !== state.drag.pointerId) return;
    const drag = state.drag;
    state.drag = null;
    state.lastActivityTime = performance.now();

    const target = state.targets.get(drag.id);
    if (target && drag.moved) {
      const dist = Math.hypot(drag.x - target.cx, drag.y - target.cy);
      if (dist <= getSnapRadius()) {
        snapConstellation(drag.id);
        return;
      }
    }

    // If it was a short tap without dragging: keep selected so target twinkles!
    if (!drag.moved) {
      state.selectedId = drag.id;
      state.selectedUntil = performance.now() + 7000;
      syncTrayClasses();
      return;
    }

    // Released outside snap radius: smoothly glide back to tray card
    const escId = window.CSS && typeof window.CSS.escape === 'function' ? window.CSS.escape(drag.id) : drag.id;
    const card = trayEl.querySelector(`.tray-piece[data-constellation-id="${escId}"]`);
    if (card && target) {
      const rect = card.getBoundingClientRect();
      state.returning = {
        id: drag.id,
        fromX: drag.x,
        fromY: drag.y,
        toX: rect.left + rect.width * 0.5,
        toY: rect.top + rect.height * 0.5,
        fromSize: target.size,
        toSize: drag.traySize,
        startTime: performance.now(),
        duration: 260,
      };
    }

    // Keep piece selected briefly so its target stays twinkling to guide the child
    state.selectedId = drag.id;
    state.selectedUntil = performance.now() + 6500;
    syncTrayClasses();
  }

  window.addEventListener('pointermove', onGlobalPointerMove, { passive: false });
  window.addEventListener('pointerup', onGlobalPointerUpOrCancel);
  window.addEventListener('pointercancel', onGlobalPointerUpOrCancel);

  // Close stage popover when tapping outside
  window.addEventListener('pointerdown', (ev) => {
    AudioEngine.unlock();
    if (
      !stagePopoverEl.hidden &&
      !stagePopoverEl.contains(ev.target) &&
      !seasonPill.contains(ev.target)
    ) {
      stagePopoverEl.hidden = true;
    }
  });

  // =========================================================================
  // 14. Long-Press Easy Mode Switch (2yo Mode)
  // =========================================================================
  const EASY_HOLD_MS = 800;
  let easyHoldTimer = null;
  let easyHoldStart = 0;
  let easyHoldRaf = 0;
  let easyHoldTriggered = false;

  function setEasyMode(enabled, notify = true) {
    state.easyMode = Boolean(enabled);
    try {
      window.localStorage.setItem('constellation_easy_mode', state.easyMode ? '1' : '0');
    } catch (_) {}
    updateHUD();
    redrawTrayCanvases();
    if (notify) {
      AudioEngine.playModeChime(state.easyMode);
      showToast(state.easyMode ? '🌟 やさしいモード ON' : '⭐ ふつうモード', 2200);
    }
  }

  function cancelEasyHold(wasTap) {
    if (easyHoldTimer) {
      clearTimeout(easyHoldTimer);
      easyHoldTimer = null;
    }
    if (easyHoldRaf) {
      cancelAnimationFrame(easyHoldRaf);
      easyHoldRaf = 0;
    }
    easyBtn.classList.remove('holding');
    easyHoldBar.style.width = '0%';
    if (wasTap && !easyHoldTriggered) {
      showToast('ながおし で きりかえ だよ', 1800);
    }
    easyHoldTriggered = false;
  }

  function updateEasyHoldVisual() {
    if (!easyHoldTimer) return;
    const elapsed = performance.now() - easyHoldStart;
    const pct = clamp((elapsed / EASY_HOLD_MS) * 100, 0, 100);
    easyHoldBar.style.width = `${pct}%`;
    if (pct < 100) {
      easyHoldRaf = requestAnimationFrame(updateEasyHoldVisual);
    }
  }

  easyBtn.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    AudioEngine.unlock();
    easyHoldTriggered = false;
    easyHoldStart = performance.now();
    easyBtn.classList.add('holding');
    easyHoldBar.style.width = '0%';

    easyHoldTimer = setTimeout(() => {
      easyHoldTriggered = true;
      easyHoldTimer = null;
      if (easyHoldRaf) {
        cancelAnimationFrame(easyHoldRaf);
        easyHoldRaf = 0;
      }
      easyBtn.classList.remove('holding');
      easyHoldBar.style.width = '0%';
      setEasyMode(!state.easyMode, true);
    }, EASY_HOLD_MS);

    easyHoldRaf = requestAnimationFrame(updateEasyHoldVisual);
  });

  easyBtn.addEventListener('pointerup', () => cancelEasyHold(true));
  easyBtn.addEventListener('pointerleave', () => cancelEasyHold(false));
  easyBtn.addEventListener('pointercancel', () => cancelEasyHold(false));

  // HUD & Clear-Bar buttons
  seasonPill.addEventListener('click', () => {
    stagePopoverEl.hidden = !stagePopoverEl.hidden;
    if (!stagePopoverEl.hidden) renderStagePopover();
  });

  nextStageBtn.addEventListener('click', () => {
    loadStage(state.stageIndex + 1);
  });

  replayStageBtn.addEventListener('click', () => {
    loadStage(state.stageIndex);
  });

  // =========================================================================
  // 15. Neighbor Constellation Hint Resolver
  // =========================================================================
  function findNearestPlacedNeighbors(targetId) {
    if (state.placedIds.size === 0) return [];
    const target = state.targets.get(targetId);
    if (!target) return [];

    const scored = [];
    state.placedIds.forEach((pid) => {
      const pt = state.targets.get(pid);
      if (!pt) return;
      const d = Math.hypot(pt.cx - target.cx, pt.cy - target.cy);
      scored.push({ id: pid, target: pt, dist: d });
    });
    scored.sort((a, b) => a.dist - b.dist);
    return scored.slice(0, 1);
  }

  // =========================================================================
  // 16. Main Render Loop (Hints, Placed Constellations, Dragged Piece, Effects)
  // =========================================================================
  function getDraggedPiecePoints(target, centerX, centerY, size) {
    const scaleRatio = size / (target.size || 1);
    return target.pts.map((p) => ({
      x: centerX + (p.x - target.cx) * scaleRatio,
      y: centerY + (p.y - target.cy) * scaleRatio,
      mag: p.mag,
    }));
  }

  function drawPieceGeometry(c, pts, options) {
    const {
      meta,
      surfaceAlpha = 0,
      lineAlpha = 0.9,
      lineWidth = 2.6,
      starScale = 1.0,
      starAlpha = 1.0,
      glowBoost = 1.0,
      t = 0,
    } = options;

    if (surfaceAlpha > 0.005) {
      drawTranslucentSurface(ctx, pts, surfaceAlpha, meta.surfaceRgb, 18);
    }

    ctx.save();
    ctx.strokeStyle = `rgba(${meta.lineRgb}, ${clamp(lineAlpha, 0, 1)})`;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.shadowColor = `rgba(${meta.accentRgb}, ${0.75 * lineAlpha})`;
    ctx.shadowBlur = 10 * glowBoost;
    c.lines.forEach(([i, j]) => {
      const a = pts[i];
      const b = pts[j];
      if (!a || !b) return;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    });
    ctx.restore();

    pts.forEach((p, idx) => {
      const tw = 0.88 + 0.16 * Math.sin(t * 3.2 + idx * 1.4);
      drawStar(ctx, p.x, p.y, p.mag, {
        scale: starScale,
        alpha: starAlpha,
        glowBoost,
        tint: starTintFromMag(p.mag, idx),
        haloRgb: meta.accentRgb,
        twinkle: tw,
        spike: true,
      });
    });
  }

  function drawTargetHint(target, now, t, activeId, proximityRatio, isAutoHint) {
    const c = target.c;
    const meta = SEASON_META[c.season] || SEASON_META.spring;
    const baseHint = getEffectiveHintStrength();
    const isActive = activeId === c.id;
    const isSnappable =
      state.drag &&
      state.drag.id === c.id &&
      state.drag.moved &&
      Math.hypot(state.drag.x - target.cx, state.drag.y - target.cy) <= getSnapRadius();

    // 1) Always-on faint trace (gradually fades across stages)
    let lineAlpha = 0.08 + baseHint * 0.28;
    let starAlpha = 0.16 + baseHint * 0.42;
    let glowBoost = 0.65 + baseHint * 0.4;
    let twinkleFreq = 2.0;

    // 2) Selection twinkle boost
    if (isActive) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 5.2);
      const selScale = 0.45 + baseHint * 0.55;
      lineAlpha += (0.22 + 0.24 * pulse) * selScale;
      starAlpha += (0.30 + 0.30 * pulse) * selScale;
      glowBoost += (0.45 + 0.45 * pulse) * selScale;
      twinkleFreq = 5.4;
    }

    // 3) Proximity strong twinkle & Easy-mode target illumination
    if (proximityRatio > 0) {
      const pCurve = Math.pow(proximityRatio, state.easyMode ? 0.85 : 1.3);
      const fastPulse = 0.5 + 0.5 * Math.sin(t * (7 + pCurve * 9));
      const easyBoost = state.easyMode ? 1.35 : 1.0;
      lineAlpha += pCurve * (0.42 + 0.3 * fastPulse) * easyBoost;
      starAlpha += pCurve * (0.45 + 0.35 * fastPulse) * easyBoost;
      glowBoost += pCurve * (1.0 + 0.85 * fastPulse) * easyBoost;
      twinkleFreq = 9.0;
    }

    // 4) Auto-hint beacon pulse
    if (isAutoHint) {
      const beacon = 0.5 + 0.5 * Math.sin(t * 4.4);
      lineAlpha += 0.24 + 0.26 * beacon;
      starAlpha += 0.32 + 0.34 * beacon;
      glowBoost += 0.65 + 0.6 * beacon;
    }

    // Easy-mode / proximity / auto-hint glowing aura around target
    if ((state.easyMode && proximityRatio > 0.08) || isSnappable || isAutoHint) {
      const auraStrength = isSnappable
        ? 0.46
        : state.easyMode && proximityRatio > 0.08
        ? 0.14 + proximityRatio * 0.34
        : 0.18 + 0.12 * Math.sin(t * 4.4);
      drawTranslucentSurface(
        ctx,
        target.pts,
        auraStrength,
        isSnappable ? '255, 232, 140' : meta.accentRgb,
        isSnappable ? 24 : 20
      );
    }

    // Concentric lock-on / auto-hint ripple ring at target center
    if (isSnappable || isAutoHint) {
      const ripple = (t * (isSnappable ? 1.5 : 0.85)) % 1;
      const ringR = target.size * (0.28 + ripple * 0.36);
      ctx.save();
      ctx.strokeStyle = isSnappable
        ? `rgba(255, 234, 140, ${(1 - ripple) * 0.78})`
        : `rgba(155, 232, 255, ${(1 - ripple) * 0.58})`;
      ctx.lineWidth = isSnappable ? 3.2 : 2.2;
      ctx.beginPath();
      ctx.arc(target.cx, target.cy, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Faint dashed constellation trace lines
    ctx.save();
    ctx.setLineDash(isSnappable ? [] : [6, 7]);
    ctx.lineDashOffset = isActive || isAutoHint ? -t * 14 : 0;
    ctx.strokeStyle = isSnappable
      ? `rgba(255, 236, 155, ${clamp(lineAlpha + 0.2, 0, 0.95)})`
      : `rgba(${meta.lineRgb}, ${clamp(lineAlpha, 0.04, 0.92)})`;
    ctx.lineWidth = isSnappable ? 3.0 : isActive || proximityRatio > 0.2 ? 2.2 : 1.5;
    ctx.lineCap = 'round';
    if (isActive || proximityRatio > 0.15 || isAutoHint) {
      ctx.shadowColor = `rgba(${meta.accentRgb}, ${clamp(lineAlpha, 0, 0.85)})`;
      ctx.shadowBlur = 10 * Math.min(2, glowBoost);
    }
    c.lines.forEach(([i, j]) => {
      const a = target.pts[i];
      const b = target.pts[j];
      if (!a || !b) return;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    });
    ctx.restore();

    // Target hint star dots (twinkling!)
    target.pts.forEach((p, idx) => {
      const tw = 0.65 + 0.55 * (0.5 + 0.5 * Math.sin(t * twinkleFreq + idx * 1.35));
      drawStar(ctx, p.x, p.y, p.mag, {
        scale: isSnappable ? 1.08 : 0.74 + 0.24 * Math.min(1, proximityRatio + (isActive ? 0.4 : 0)),
        alpha: clamp(starAlpha * (0.7 + 0.35 * tw), 0.08, 1),
        glowBoost: glowBoost * (0.85 + 0.3 * tw),
        tint: isSnappable ? '#fff9d6' : starTintFromMag(p.mag, idx),
        haloRgb: isSnappable ? '255, 230, 128' : meta.accentRgb,
        twinkle: tw,
        spike: isActive || proximityRatio > 0.2 || isAutoHint || baseHint > 0.5,
      });
    });
  }

  function drawPlacedConstellation(target, now, t, isNeighborGuide) {
    const c = target.c;
    const meta = SEASON_META[c.season] || SEASON_META.spring;
    const anim = state.snapAnims.get(c.id);
    const snapElapsed = anim ? (now - anim.startTime) / 1000 : 99;
    const snapProg = clamp(snapElapsed / 0.68, 0, 1);
    const isSnapping = snapProg < 1;

    // Celebratory shimmer when entire sky is cleared
    const clearShimmer = state.isCleared ? 0.5 + 0.5 * Math.sin(t * 4.0 + target.cx * 0.02) : 0;

    // Neighbor constellation guide glow
    if (isNeighborGuide) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 4.8);
      const guideStrength = (0.14 + 0.14 * pulse) * (0.35 + getEffectiveHintStrength() * 0.65);
      drawTranslucentSurface(ctx, target.pts, guideStrength, '255, 224, 130', 22);
    }

    // Subtle glowing starlight lines (with sequential draw-in flash on snap!)
    const lineCount = c.lines.length;
    c.lines.forEach(([i, j], idx) => {
      const a = target.pts[i];
      const b = target.pts[j];
      if (!a || !b) return;

      let segProg = 1;
      let flash = 0;
      if (isSnapping && lineCount > 0) {
        const segStart = (idx / lineCount) * 0.55;
        const segDur = 0.45;
        segProg = clamp((snapProg - segStart) / segDur, 0, 1);
        flash = segProg > 0 && segProg < 1 ? Math.sin(segProg * Math.PI) : 1 - snapProg;
      }
      if (segProg <= 0) return;

      const ex = a.x + (b.x - a.x) * segProg;
      const ey = a.y + (b.y - a.y) * segProg;

      ctx.save();
      const baseAlpha = 0.72 + clearShimmer * 0.22 + (isNeighborGuide ? 0.2 : 0);
      ctx.strokeStyle =
        flash > 0.12
          ? `rgba(255, 248, 200, ${clamp(0.85 + flash * 0.15, 0, 1)})`
          : isNeighborGuide
          ? `rgba(255, 226, 135, ${clamp(baseAlpha, 0, 1)})`
          : `rgba(${meta.lineRgb}, ${clamp(baseAlpha, 0, 0.96)})`;
      ctx.lineWidth = 2.4 + flash * 2.8 + (isNeighborGuide ? 0.9 : 0);
      ctx.lineCap = 'round';
      ctx.shadowColor =
        flash > 0.12 || isNeighborGuide
          ? 'rgba(255, 224, 120, 0.95)'
          : `rgba(${meta.accentRgb}, 0.72)`;
      ctx.shadowBlur = 10 + flash * 16 + clearShimmer * 8;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // Travelling bright spark at tip of connecting line
      if (isSnapping && segProg > 0 && segProg < 1) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex, ey, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // Placed stars with rich sparkle
    const flare = isSnapping ? Math.sin(snapProg * Math.PI) * 0.85 : 0;
    const neighborPulse = isNeighborGuide ? 0.45 + 0.35 * Math.sin(t * 4.8) : 0;

    target.pts.forEach((p, idx) => {
      const tw = 0.85 + 0.22 * Math.sin(t * 2.6 + idx * 1.7 + target.cx * 0.01);
      drawStar(ctx, p.x, p.y, p.mag, {
        scale: 1.02 + flare * 0.28 + neighborPulse * 0.12,
        alpha: 1,
        glowBoost: 1.15 + flare + clearShimmer * 0.45 + neighborPulse * 0.65,
        tint: starTintFromMag(p.mag, idx),
        haloRgb: isNeighborGuide ? '255, 224, 120' : meta.accentRgb,
        twinkle: tw,
        spike: true,
      });
    });

    // Subtle warm hiragana label below placed constellation
    let maxY = -Infinity;
    target.pts.forEach((p) => {
      if (p.y > maxY) maxY = p.y;
    });
    const labelY = Math.min(state.trayTop - 10, maxY + 22);
    ctx.save();
    ctx.font = '700 15px "Hiragino Maru Gothic ProN", "Yu Maru Gothic", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isNeighborGuide
      ? 'rgba(255, 240, 175, 0.95)'
      : `rgba(240, 246, 255, ${0.68 + clearShimmer * 0.25})`;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 6;
    ctx.fillText(c.hiragana || c.name, target.cx, labelY);
    ctx.restore();
  }

  function drawNeighborBridge(fromTarget, toTarget, t) {
    const hintStr = getEffectiveHintStrength();
    const alpha = (0.14 + 0.16 * (0.5 + 0.5 * Math.sin(t * 4.2))) * (0.35 + hintStr * 0.65);
    if (alpha <= 0.02) return;

    ctx.save();
    ctx.setLineDash([4, 10]);
    ctx.lineDashOffset = -t * 26;
    ctx.strokeStyle = `rgba(255, 228, 138, ${alpha})`;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(fromTarget.cx, fromTarget.cy);
    ctx.lineTo(toTarget.cx, toTarget.cy);
    ctx.stroke();
    ctx.restore();
  }

  function renderFrame(now) {
    requestAnimationFrame(renderFrame);

    const t = now * 0.001;
    ctx.clearRect(0, 0, state.viewportW, state.viewportH);

    // Clear expired selection highlight
    if (state.selectedId && !state.drag && now > state.selectedUntil) {
      state.selectedId = null;
      syncTrayClasses();
    }

    // Auto-hint idle check
    if (
      !state.isCleared &&
      !state.drag &&
      !state.autoHintId &&
      state.placedIds.size < state.stageConstellations.length
    ) {
      const idleSec = (now - state.lastActivityTime) / 1000;
      if (idleSec >= getEffectiveAutoHintSec()) {
        const nextUnplaced = state.stageConstellations.find((c) => !state.placedIds.has(c.id));
        if (nextUnplaced) {
          state.autoHintId = nextUnplaced.id;
          syncTrayClasses();
        }
      }
    }

    // Determine currently active target & neighbor hint
    const activeId = state.drag ? state.drag.id : state.selectedId || state.autoHintId;
    const activeTarget = activeId ? state.targets.get(activeId) : null;
    const neighborEntries =
      activeId && !state.placedIds.has(activeId)
        ? findNearestPlacedNeighbors(activeId)
        : [];
    const neighborIds = new Set(neighborEntries.map((n) => n.id));

    // Proximity ratio for currently dragged piece
    let dragProximity = 0;
    if (state.drag && state.drag.moved && activeTarget) {
      const d = Math.hypot(state.drag.x - activeTarget.cx, state.drag.y - activeTarget.cy);
      dragProximity = clamp(1 - d / getProximityRadius(), 0, 1);

      // Easy mode: auto-snap if held close over target for 220ms even while finger is still
      if (state.easyMode && state.drag.easyHoldStart && d <= getNormalSnapRadius() * 0.65) {
        if (now - state.drag.easyHoldStart >= 220) {
          snapConstellation(state.drag.id);
        }
      }
    }

    // 1. Draw neighbor guiding bridge (behind constellations)
    if (activeTarget && neighborEntries.length > 0) {
      neighborEntries.forEach((n) => drawNeighborBridge(n.target, activeTarget, t));
    }

    // 2. Draw all unplaced target hints
    state.targets.forEach((target) => {
      if (state.placedIds.has(target.c.id)) return;
      const prox = state.drag && state.drag.id === target.c.id ? dragProximity : 0;
      const isAuto = state.autoHintId === target.c.id;
      drawTargetHint(target, now, t, activeId, prox, isAuto);
    });

    // 3. Draw all placed constellations
    state.targets.forEach((target) => {
      if (!state.placedIds.has(target.c.id)) return;
      drawPlacedConstellation(target, now, t, neighborIds.has(target.c.id));
    });

    // 4. Draw returning piece animation (if released outside snap radius)
    if (state.returning) {
      const r = state.returning;
      const p = clamp((now - r.startTime) / r.duration, 0, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      const target = state.targets.get(r.id);
      if (target && p < 1) {
        const cx = r.fromX + (r.toX - r.fromX) * ease;
        const cy = r.fromY + (r.toY - r.fromY) * ease;
        const size = r.fromSize + (r.toSize - r.fromSize) * ease;
        const pts = getDraggedPiecePoints(target, cx, cy, size);
        const meta = SEASON_META[target.c.season] || SEASON_META.spring;
        drawPieceGeometry(target.c, pts, {
          meta,
          surfaceAlpha: getEffectiveSurfaceAlpha(),
          lineAlpha: 0.85,
          starScale: 0.92,
          glowBoost: 1.0,
          t,
        });
      } else {
        state.returning = null;
      }
    }

    // 5. Draw actively dragged piece on top
    if (state.drag && state.drag.moved) {
      const d = state.drag;
      const target = state.targets.get(d.id);
      if (target) {
        const growP = clamp((now - d.startTime) / 140, 0, 1);
        const easeGrow = 1 - Math.pow(1 - growP, 3);
        const curSize = d.traySize + (target.size - d.traySize) * easeGrow;

        // Gentle visual magnetism when inside snap radius
        const dist = Math.hypot(d.x - target.cx, d.y - target.cy);
        const snapR = getSnapRadius();
        let drawX = d.x;
        let drawY = d.y;
        const isLocked = dist <= snapR;
        if (isLocked) {
          const pull = 0.38 * (1 - dist / snapR) + 0.18;
          drawX = d.x + (target.cx - d.x) * pull;
          drawY = d.y + (target.cy - d.y) * pull;
        }

        const pts = getDraggedPiecePoints(target, drawX, drawY, curSize);
        const meta = SEASON_META[target.c.season] || SEASON_META.spring;

        drawPieceGeometry(target.c, pts, {
          meta,
          surfaceAlpha: getEffectiveSurfaceAlpha(),
          lineAlpha: isLocked ? 1.0 : 0.94,
          lineWidth: isLocked ? 3.2 : 2.6,
          starScale: isLocked ? 1.12 : 1.04,
          glowBoost: isLocked ? 1.65 : 1.25,
          t,
        });
      }
    }

    // 6. Update & draw celebration particles
    const dt = 0.016;
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.95;
      pt.vy *= 0.95;
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        state.particles.splice(i, 1);
        continue;
      }
      const alpha = 1 - pt.life / pt.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.shadowColor = pt.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * (0.35 + 0.65 * alpha), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // =========================================================================
  // 17. Resize & Initialization
  // =========================================================================
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      computeLayout();
      redrawTrayCanvases();
    }, 60);
  });

  // Expose lightweight API for inspection & automated verification (lanes/verify)
  window.Game = {
    getState() {
      const st = currentStage();
      return {
        stageIndex: state.stageIndex,
        stageCount: stages.length,
        level: st.level,
        round: st.round,
        season: st.season,
        easyMode: state.easyMode,
        hintStrength: getEffectiveHintStrength(),
        hasSurface: getEffectiveSurfaceAlpha() > 0,
        snapRadius: getSnapRadius(),
        placedIds: Array.from(state.placedIds),
        remainingIds: state.stageConstellations
          .filter((c) => !state.placedIds.has(c.id))
          .map((c) => c.id),
        selectedId: state.selectedId,
        autoHintId: state.autoHintId,
        isCleared: state.isCleared,
        usedFallbackData,
        usedFallbackSky,
      };
    },
    getTargets() {
      return Array.from(state.targets.values()).map((t) => ({
        id: t.c.id,
        name: t.c.name,
        hiragana: t.c.hiragana,
        cx: t.cx,
        cy: t.cy,
        size: t.size,
        placed: state.placedIds.has(t.c.id),
      }));
    },
    setStage(index) {
      loadStage(Number(index) || 0);
    },
    setEasyMode(enabled) {
      setEasyMode(Boolean(enabled), true);
    },
    triggerAutoHint() {
      const next = state.stageConstellations.find((c) => !state.placedIds.has(c.id));
      if (next) {
        state.autoHintId = next.id;
        syncTrayClasses();
      }
    },
  };

  // Boot!
  AudioEngine.preloadSnap();
  skyBridge.init(skyCanvas);
  loadStage(0);
  requestAnimationFrame(renderFrame);
})();
