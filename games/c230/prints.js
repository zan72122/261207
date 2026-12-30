'use strict';
// Silk-screen illustrations for the solid tags, seals and name plates.
const vermilion = '#dc3f25',
  indigo = '#235e91',
  ink = '#65342a',
  ivory = '#fff8dc',
  leaf = '#579544';
function tools(c) {
  function paint(fill, line = ink, width = 5) {
    c.lineJoin = c.lineCap = 'round';
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (line) {
      c.strokeStyle = line;
      c.lineWidth = width;
      c.stroke();
    }
  }
  function circle(x, y, r, f, l, w, ry = r) {
    c.beginPath();
    c.ellipse(x, y, r, ry, 0, 0, TAU);
    paint(f, l, w);
  }
  function path(d, f, l, w) {
    const p = new Path2D(d);
    if (f) {
      c.fillStyle = f;
      c.fill(p);
    }
    if (l !== null) {
      c.strokeStyle = l || ink;
      c.lineWidth = w || 5;
      c.lineCap = c.lineJoin = 'round';
      c.stroke(p);
    }
  }
  function at(x, y, r, s, fn) {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    c.scale(s, s);
    fn();
    c.restore();
  }
  function glint(x, y, s, f) {
    at(x, y, 0, s, () => path('M0 -20 Q3 -3 14 0 Q3 4 0 20 Q-3 3 -14 0 Q-3 -3 0 -20', f, null));
  }
  function face(x, y, s, joy = true) {
    at(x, y, 0, s, () => {
      for (let k of [-1, 1]) {
        if (joy) circle(24 * k, -4, 5, ink, null, 0, 7);
        else at(24 * k, -4, -k * 0.36, 1, () => circle(0, 0, 9, ink, null, 0, 3.5));
        circle(35 * k, 10, 10, '#f67e68', null, 0, 5);
      }
      path(joy ? 'M-9 7Q0 21 9 7' : 'M-10 16Q0 4 10 16', null, ink, 5);
    });
  }
  function weather(type, x, y, s) {
    at(x, y, 0, s, () => {
      if (type === 'sun') {
        for (let i = 0; i < 10; i++)
          at(0, 0, (i * PI) / 5, 1, () => path('M0 -60L0 -76', null, '#f8781c', 11));
        circle(0, 0, 47, '#ffce22', '#e35727', 6);
        face(0, 2, 0.92);
      } else if (type === 'rain') {
        for (let k = -1; k <= 1; k++)
          at(k * 41, 46, -0.2, 1, () => {
            path('M0 -12Q-29 23 0 26Q25 24 0 -12', '#319cda', '#175b9b', 4);
            circle(-4, 14, 3, 'white', null);
          });
        path(
          'M-48 19C-94 16 -84 -38 -48 -32C-49 -74 27 -88 37 -41C84 -51 96 16 50 19Z',
          '#72b6db',
          '#255583',
          6
        );
        face(2, -21, 0.85, true);
      } else if (type === 'wind') {
        path(
          'M-69 -23H21C63 -24 40 -73 16 -49M-92 0H59C106 0 81 -57 56 -30M-64 25H22C70 26 43 70 21 56',
          null,
          '#258a9b',
          13
        );
        path('M-51 -44Q-87 -28 -89 -73Q-58 -78 -51 -44', '#8ac543', leaf);
      } else {
        circle(0, 0, 76, '#304883', null);
        path('M9 -52A52 52 0 1 0 54 19Q-17 32 9 -52', '#ffda56', null);
        glint(38, -22, 1.1, '#fff7b0');
        glint(-18, -59, 0.5, ivory);
      }
    });
  }
  function flower(x, y, r, kind = 'red') {
    at(x, y, 0, r, () => {
      path('M0 0V96M0 59Q-38 54 -40 29Q-6 26 0 59M0 78Q39 69 40 42Q2 45 0 78', '#6fb945', '#408338', 5);
      for (let j = 0; j < 10; j++)
        at(0, 0, (j * TAU) / 10, 1, () =>
          circle(0, -29, 14, kind === 'red' ? '#ff7963' : '#ffc517', '#d26b1b', 3, 22)
        );
      circle(0, 0, 23, kind === 'red' ? '#ffdd46' : '#8f4520');
      for (let j = 0; j < 6; j++)
        circle(12 * Math.sin((j * PI) / 3), 12 * Math.cos((j * PI) / 3), 3, '#ffca46', null);
    });
  }
  function kid(x, y, s, style, shirt) {
    at(x, y, 0, s, () => {
      const girl = style === 'girl',
        bride = style === 'bride',
        farmer = style === 'farmer';
      const hair = girl ? '#8c3d23' : '#593731';
      if (girl || bride) for (const side of [-1, 1]) circle(57 * side, 4, 25, hair);
      path('M-39 49Q0 19 39 49L57 129H-57Z', shirt);
      path('M-23 44Q0 78 23 44', ivory);
      for (const side of [-1, 1]) {
        circle(55 * side, 2, 12, '#ffb787');
        circle(43 * side, 79, 14, '#ffcc95');
      }
      circle(0, -17, 65, hair);
      circle(0, -2, 61, '#ffd19b', ink, 5, 53);
      path(
        'M-60 -7 Q-42 -22 -39 -39Q-22 -16 5 -23L-1 -38Q21 -12 34 -18L29 -30Q44 -16 60 -11Q70 -70 -3 -74Q-65 -78 -60 -7',
        hair
      );
      face(0, 9, 1.15);
      if (style === 'coat') {
        path('M-68 7C-93 -127 93 -127 68 7L56 -25Q0 -61 -56 -25Z', '#ffbf19');
        circle(0, 91, 6, ink, null);
      }
      if (bride || girl) {
        if (bride) path('M-74 16Q-93 -86 0 -89Q89 -86 78 16L54 -51Q0 -78 -57 -51Z', 'white');
        for (let k = 0; k < (girl ? 1 : 3); k++) flower(-45 + 37 * k, -50 - 14 * Math.sin(k * 1.4), 0.39);
      }
      if (style === 'bun') circle(7, -79, 32, hair);
      if (farmer) {
        path('M-69 -52Q-54 -102 0 -100Q60 -97 65 -52Z', '#ffcc58');
        path('M-59 -69L58 -69L64 -52H-64Z', '#dc5235');
        circle(0, -49, 90, '#ffda68', ink, 5, 11);
      }
      if (style === 'groom') path('M0 75L-20 64V88L0 75L20 88V64Z', vermilion);
    });
  }
  function rice(x, y, s) {
    at(x, y, -0.17, s, () => {
      for (let j = -1; j <= 1; j++)
        at(0, 0, j * 0.36, 1, () => {
          path('M0 12V-112', null, '#995125', 6);
          for (let i = 0; i < 7; i++)
            at((i % 2 ? 1 : -1) * 9, -52 - 11 * i, (i % 2 ? 1 : -1) * 0.55, 1, () =>
              circle(0, 0, 9, '#ffca25', '#ce7221', 3, 16)
            );
        });
      path('M-26 -17L26 -21V-6L-26 -3Z', vermilion);
    });
  }
  function scene(w) {
    const blue = w.sky === 'rain',
      night = w.sky === 'moon';
    const fieldColor = night ? '#494d73' : blue ? '#71c7b2' : '#afcf58';
    circle(200, 275, 168, night ? '#334678' : blue ? '#bfe2ef' : '#ffedb9', null);
    c.save();
    c.beginPath();
    c.arc(200, 275, 168, 0, TAU);
    c.clip();
    for (let i = 0; i < 10; i++) {
      const x = i * 36 + 45,
        y = 176 + Math.sin(i * 4) * 55;
      if (night) glint(x, y, 0.54, ivory);
      else if (blue) at(x, y, -0.37, 1, () => circle(0, 0, 4, '#348dc5', null, 0, 13));
      else if (i % 4 === 2)
        for (let j = -1; j <= 1; j++) circle(x + 28 * j, y + 10 * Math.abs(j), 28, '#fffcf1', null, 0, 17);
    }
    path('M0 341 Q64 260 190 326 Q300 260 400 318 V461H0Z', fieldColor, null);
    const k = w.id,
      wedding = k === 'vows',
      all = w.stage === 3;
    if (all) {
      for (let i = 0; i < 3; i++)
        at(80 + i * 117, 288 - (i % 2) * 34, (i - 1) * 0.11, 0.7, () => {
          path('M-52 0H52V67H-52Z', ivory);
          path('M-72 6L0 -63L72 6Z', vermilion);
          path('M-14 66V27H14V66Z', '#ffc041');
        });
    }
    if (wedding) {
      kid(241, 303, 1.04, 'groom', navy);
      kid(128, 314, 1.04, 'bride', '#fffefa');
      for (let j = 0; j < 3; j++) flower(136 + j * 23, 398 + 7 * Math.sin(j * 3), 0.45);
      path('M104 186C34 145 76 106 104 136C132 106 174 145 104 186', '#fd5955');
    } else if (k === 'boots') {
      path('M225 290V143', null, ink, 7);
      path(
        'M109 211C120 91 325 91 344 211Q312 191 286 211Q258 191 225 211Q193 191 164 211Q141 191 109 211Z',
        vermilion
      );
      path('M164 211Q159 149 225 121Q281 143 286 211Q249 193 225 211Q203 190 164 211', '#ffda58');
      kid(230, 306, 1.04, 'coat', '#ffc020');
      circle(116, 391, 81, '#52acdb', null, 0, 19);
      path('M63 382Q4 327 75 340V265H128V388Z', '#ed4e31');
      path('M69 275H133V295H69Z', '#ffbe25');
    } else {
      if (all) {
        kid(86, 371, 0.76, 'farmer', '#6fba88');
        kid(307, 380, 0.77, 'girl', vermilion);
        kid(204, 379, 0.87, 'bun', '#42a0bb');
      } else kid(126, 295, 1.17, w.who, w.shirt);
      if (k === 'bloom') {
        flower(267, 265, 1.44, 'sun');
        flower(312, 340, 0.88, 'sun');
        flower(65, 380, 0.72, 'sun');
      } else if (k === 'starfall') {
        path('M226 338Q293 264 345 226M244 372L349 263', null, '#fff5ad', 9);
        at(249, 336, 0.33, 1, () => {
          path('M0 -76L24 -26L78 -20L38 17L47 70L0 44L-47 70L-38 17L-78 -20L-24 -26Z', '#ffe241', '#db7122');
          face(0, 3, 1);
        });
      } else if (['grain', 'reap', 'terraces'].includes(k)) {
        rice(268, 414, 1.42);
        rice(81, 433, 0.81);
      } else if (['pond', 'regatta', 'ferry'].includes(k)) {
        for (let j = 0; j < 3; j++) wave(242, 379 + j * 22, 1.15);
        at(264, 328, 0, 1, () => {
          if (k === 'pond') {
            circle(0, 0, 71, '#ffc827', ink, 5, 38);
            circle(-24, -47, 44, '#ffd337');
            circle(-35, -51, 6, ink, null);
            circle(-66, -34, 22, '#fa7639', ink, 5, 11);
          } else {
            path('M-86 0H82L49 41H-55Z', vermilion);
            path('M-27 -4V-131L64 -11Z', ivory);
            path('M-41 -17V-106L-82 -17Z', '#ffad2d');
          }
        });
      } else if (['carp', 'mill', 'wheel', 'pin'].includes(k)) {
        if (k === 'carp') {
          at(200, 252, 0.24, 1, () => {
            path('M0 -26Q43 -46 120 -17L160 -39L149 0L160 39L120 17Q46 46 0 26Z', '#f64d33');
            circle(23, 0, 22, 'white');
            circle(22, 0, 10, ink);
            path('M59 -10Q82 0 59 10M90 -10Q113 0 90 10', null, ivory);
          });
          path('M197 200V448', null, ink, 7);
        } else {
          path('M263 418V281', null, ink, 12);
          if (k === 'wheel') circle(263, 293, 79, null, beam, 16);
          for (let j = 0; j < 4; j++)
            at(263, 293, (PI / 2) * j + 0.24, 1, () => {
              path('M0 0L-23 -85H35Z', [vermilion, '#35938e', '#ffb717', '#f87074'][j]);
            });
          circle(263, 293, 15, ivory);
          if (k === 'wheel') wave(257, 387, 1);
        }
      } else if (k === 'laundry') {
        path('M133 206L366 256', null, ink, 6);
        path(
          'M178 213L234 227Q250 259 279 236L349 248L355 318L313 309L297 377L190 350L205 284L163 275Z',
          'white'
        );
        glint(272, 304, 1.34, '#ffb200');
      } else if (k === 'well') {
        path('M185 293H336L314 397H203Z', '#b97a41');
        circle(260, 296, 76, '#56cbed', ink, 5, 24);
        path('M195 292C185 170 334 170 322 292', null, ink, 8);
        wave(259, 351, 0.64);
      } else if (k === 'tree') {
        path('M207 365L198 232', null, beam, 25);
        for (let j = 0; j < 5; j++)
          circle(200 + 56 * Math.sin(j * 1.256), 224 + 43 * Math.cos(j * 1.256), 48, '#64b934', leaf);
        for (let j = 0; j < 5; j++)
          circle(200 + 62 * Math.sin(j * 1.256), 224 + 44 * Math.cos(j * 1.256), 13, vermilion);
      } else if (k === 'market') {
        path('M193 297L220 224H321L355 297Z', '#ff664a');
        path('M204 296H339V408H204Z', ivory);
        for (let j = 0; j < 3; j++) circle(236 + j * 37, 341, 21, ['#ff8725', '#9cbc37', vermilion][j]);
        path('M197 364H348V416H197Z', '#c57941');
      } else {
        for (let j = 0; j < 3; j++)
          at(94 + j * 104, 212 + (j % 2) * 27, 0, 0.81, () => {
            if (k === 'fireworks')
              for (let u = 0; u < 12; u++)
                at(0, 0, (u * PI) / 6, 1, () => path('M0 24V57', null, j % 2 ? '#ff7a6a' : '#ffdc50', 8));
            else {
              circle(0, 0, 43, '#ff6940', ink, 5, 57);
              path('M-23 -52H23M-23 52H23', null, ink, 12);
              glint(0, 0, 1.51, '#fff69a');
            }
          });
      }
    }
    c.restore();
    weather(w.sky, k === 'boots' ? 116 : 263, k === 'boots' ? 152 : 148, 0.884);
    glint(57, 211, 0.8, '#f2a330');
    glint(350, 362, 0.76, '#ef9e27');
  }
  function wave(x, y, r) {
    at(x, y, 0, r, () => path('M-90 0Q-58 20 -30 0Q0 20 30 0Q60 20 90 0', null, '#168fca', 11));
  }
  return { circle, path, glint, at, weather, scene, face };
}
function paper(w, side, denied = false) {
  const color = side ? indigo : vermilion;
  return texture(640, 832, (c, W, H) => {
    c.scale(W / 400, H / 520);
    const { path, circle, glint, scene, at } = tools(c);
    const g = c.createLinearGradient(0, 0, 210, 520);
    g.addColorStop(0, '#fff2c8');
    g.addColorStop(0.35, '#fffdf0');
    g.addColorStop(1, '#ffe7ac');
    c.fillStyle = g;
    c.fillRect(0, 0, 400, 520);
    const random = randomStream(35);
    for (let k = 0; k < 5600; k++) {
      c.fillStyle = k % 3 ? '#ba693114' : '#ffffff65';
      c.fillRect(random() * 400, random() * 520, random() * 4, random() * 2);
    }
    path('M15 76L76 15H324L385 76V490Q385 504 371 504H29Q15 504 15 490Z', null, color, 5);
    path('M24 80L80 24H320L376 80V481Q376 494 363 494H37Q24 494 24 481Z', null, '#d6a05a', 2.6);
    scene(w);
    for (let s of [-1, 1]) {
      at(200, 0, 0, 1, () => {
        c.scale(s, 1);
        path('M52 69H134L110 47M79 83H117', null, '#dda053', 5);
        path('M-4 469H90L110 449H167V413M120 462H148V435', null, color, 4.4);
        glint(111, 111, 0.76, '#f1ad3f');
      });
    }
    circle(200, 470, 20, ivory, color, 4);
    glint(200, 470, 0.89, color);
    if (denied) {
      c.fillStyle = '#e0c59456';
      c.fillRect(0, 0, 400, 520);
      at(216, 312, -0.34, 1.29, () => {
        circle(0, 0, 94, '#fff4d6d9', indigo, 12);
        circle(0, 0, 78, null, indigo, 4);
        tools(c).face(0, -9, 1.56, false);
        path('M-51 9Q-76 46 -51 45Q-28 44 -51 9', indigo, null);
      });
    }
  });
}
