/* Pictures for the 26 letters. Hand-written SVG (viewBox 0 0 400 400).
   Light comes from the upper-left (the kitchen window). Each picture's main
   group has class "obj" (animated as a whole); a few have animated parts. */
(function () {
  'use strict';
  // shared helpers -----------------------------------------------------------
  const shadow = (p, cx, cy, rx, ry, a) =>
    `<radialGradient id="${p}sh"><stop offset="0" stop-color="#5a3a1a" stop-opacity="${a || 0.32}"/><stop offset="1" stop-color="#5a3a1a" stop-opacity="0"/></radialGradient>` +
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${p}sh)"/>`;
  const shine = (p, id, cx, cy, rx, ry, a, rot) =>
    `<radialGradient id="${p}${id}"><stop offset="0" stop-color="#fff" stop-opacity="${a}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>` +
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${p}${id})" ${rot ? `transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`;
  const rg = (id, cx, cy, r, stops, extra) =>
    `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" ${extra || ''}>` +
    stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] != null ? ` stop-opacity="${s[2]}"` : ''}/>`).join('') + `</radialGradient>`;
  const lg = (id, x1, y1, x2, y2, stops) =>
    `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">` +
    stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] != null ? ` stop-opacity="${s[2]}"` : ''}/>`).join('') + `</linearGradient>`;

  const P = {};

  // A — apple ------------------------------------------------------------------
  P.A = { anim: 'bite', svg: p => `
    ${shadow(p, 205, 352, 120, 20)}
    <g class="obj">
      <defs>
        ${rg(p + 'body', '0.36', '0.32', '0.78', [[0, '#ff8a72'], [0.25, '#f2483a'], [0.7, '#c4211f'], [1, '#7d0f14']])}
        ${rg(p + 'rim', '0.5', '0.5', '0.5', [[0.75, '#000', 0], [1, '#3a0508', 0.35]])}
        ${lg(p + 'leaf', 0, 0, 1, 1, [[0, '#9ad35a'], [0.55, '#4f9a2c'], [1, '#2d6a1c']])}
        ${lg(p + 'stem', 0, 0, 1, 0, [[0, '#8a5a32'], [1, '#4a2c14']])}
      </defs>
      <path d="M200 118 C 150 92, 72 108, 66 200 C 60 280, 120 352, 168 350 C 186 349, 192 342, 200 342 C 208 342, 214 349, 232 350 C 282 352, 340 280, 334 200 C 328 108, 250 92, 200 118 Z" fill="url(#${p}body)"/>
      <path d="M200 118 C 150 92, 72 108, 66 200 C 60 280, 120 352, 168 350 C 186 349, 192 342, 200 342 C 208 342, 214 349, 232 350 C 282 352, 340 280, 334 200 C 328 108, 250 92, 200 118 Z" fill="url(#${p}rim)"/>
      <path d="M176 124 C 186 132, 214 132, 224 124" stroke="#7a1414" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>
      <g opacity=".35" fill="#ffd27a">
        <circle cx="120" cy="230" r="2.2"/><circle cx="140" cy="270" r="1.8"/><circle cx="260" cy="250" r="2"/><circle cx="290" cy="210" r="1.6"/><circle cx="230" cy="300" r="1.8"/><circle cx="170" cy="300" r="1.6"/><circle cx="110" cy="180" r="1.5"/>
      </g>
      ${shine(p, 'hl', 138, 172, 34, 22, 0.85, -35)}
      ${shine(p, 'hl2', 290, 240, 10, 26, 0.25, 10)}
      <path d="M197 128 C 196 104, 200 84, 212 66" stroke="url(#${p}stem)" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M214 92 C 240 60, 290 58, 312 74 C 290 100, 246 110, 214 92 Z" fill="url(#${p}leaf)"/>
      <path d="M218 90 C 250 82, 280 76, 306 75" stroke="#2c5e18" stroke-width="2.5" fill="none" opacity=".7"/>
    </g>` };

  // B — ball -------------------------------------------------------------------
  P.B = { anim: 'bounce', svg: p => `
    ${shadow(p, 200, 356, 110, 18)}
    <g class="obj">
      <defs>
        <clipPath id="${p}c"><circle cx="200" cy="210" r="140"/></clipPath>
        ${rg(p + 'shade', '0.36', '0.3', '0.8', [[0, '#fff', 0.35], [0.45, '#fff', 0], [0.8, '#000', 0.12], [1, '#2a1600', 0.42]])}
      </defs>
      <g clip-path="url(#${p}c)">
        <rect x="40" y="50" width="320" height="320" fill="#fdf8ee"/>
        <path d="M200 210 L 60 40 L 200 20 Z" fill="#ea3b33"/>
        <path d="M200 210 L 200 20 L 360 70 Z" fill="#fdf8ee"/>
        <path d="M200 210 L 360 70 L 380 230 Z" fill="#2f7fe0"/>
        <path d="M200 210 L 380 230 L 300 380 Z" fill="#fdf8ee"/>
        <path d="M200 210 L 300 380 L 120 390 Z" fill="#ffc21c"/>
        <path d="M200 210 L 120 390 L 30 260 Z" fill="#fdf8ee"/>
        <path d="M200 210 L 30 260 L 60 40 Z" fill="#38b24a"/>
        <circle cx="200" cy="210" r="140" fill="url(#${p}shade)"/>
      </g>
      <circle cx="200" cy="210" r="26" fill="#fdf8ee"/>
      <circle cx="200" cy="210" r="26" fill="url(#${p}shade)"/>
      ${shine(p, 'hl', 140, 140, 42, 26, 0.9, -40)}
    </g>` };

  // C — cat ----------------------------------------------------------------------
  P.C = { anim: 'purr', svg: p => `
    ${shadow(p, 200, 362, 130, 18)}
    <g class="obj">
      <defs>
        ${rg(p + 'fur', '0.38', '0.3', '0.8', [[0, '#ffd29a'], [0.45, '#f0a256'], [1, '#b8642a']])}
        ${rg(p + 'head', '0.4', '0.32', '0.75', [[0, '#ffdcaa'], [0.5, '#f2a85c'], [1, '#bf6a2c']])}
        ${rg(p + 'eye', '0.45', '0.4', '0.6', [[0, '#d8f07a'], [0.7, '#8fbf2e'], [1, '#4d7a18']])}
        ${lg(p + 'ear', 0, 0, 0, 1, [[0, '#ffb3a6'], [1, '#e88a7a']])}
      </defs>
      <path class="tail" d="M268 330 C 330 330, 352 300, 340 250 C 334 226, 318 218, 312 232 C 322 262, 318 296, 262 304 Z" fill="url(#${p}fur)"/>
      <path d="M120 350 C 100 300, 112 230, 150 200 L 250 200 C 290 230, 300 300, 280 350 Z" fill="url(#${p}fur)"/>
      <path d="M160 240 C 170 280, 230 280, 240 240 C 240 300, 222 340, 200 340 C 178 340, 160 300, 160 240 Z" fill="#fff4e4" opacity=".92"/>
      <ellipse cx="158" cy="346" rx="30" ry="16" fill="#ffe2bd"/><ellipse cx="242" cy="346" rx="30" ry="16" fill="#ffe2bd"/>
      <path d="M150 346 l0 -8 M160 348 l0 -9 M234 348 l0 -9 M244 346 l0 -8" stroke="#d9a576" stroke-width="2" stroke-linecap="round"/>
      <path d="M112 130 L 120 50 L 178 96 Z" fill="url(#${p}head)"/><path d="M122 118 L 127 70 L 162 100 Z" fill="url(#${p}ear)"/>
      <path d="M288 130 L 280 50 L 222 96 Z" fill="url(#${p}head)"/><path d="M278 118 L 273 70 L 238 100 Z" fill="url(#${p}ear)"/>
      <ellipse cx="200" cy="152" rx="100" ry="84" fill="url(#${p}head)"/>
      <path d="M170 76 C 176 96, 180 106, 186 112 M200 70 L 200 110 M230 76 C 224 96, 220 106, 214 112" stroke="#b5662e" stroke-width="7" stroke-linecap="round" fill="none" opacity=".7"/>
      <path d="M104 150 C 116 148, 126 152, 132 158 M296 150 C 284 148, 274 152, 268 158" stroke="#b5662e" stroke-width="6" stroke-linecap="round" fill="none" opacity=".6"/>
      <ellipse cx="200" cy="196" rx="52" ry="34" fill="#fff4e4"/>
      <g class="eyes">
        <ellipse cx="160" cy="150" rx="21" ry="23" fill="url(#${p}eye)"/><ellipse cx="240" cy="150" rx="21" ry="23" fill="url(#${p}eye)"/>
        <ellipse cx="160" cy="152" rx="7" ry="17" fill="#1d1a12"/><ellipse cx="240" cy="152" rx="7" ry="17" fill="#1d1a12"/>
        <circle cx="153" cy="141" r="5.5" fill="#fff"/><circle cx="233" cy="141" r="5.5" fill="#fff"/>
        <ellipse cx="160" cy="150" rx="21" ry="23" fill="none" stroke="#5a3010" stroke-width="2.5"/><ellipse cx="240" cy="150" rx="21" ry="23" fill="none" stroke="#5a3010" stroke-width="2.5"/>
      </g>
      <path d="M190 182 L 210 182 L 200 194 Z" fill="#f08a8a" stroke="#c86464" stroke-width="2" stroke-linejoin="round"/>
      <path d="M200 194 C 200 204, 192 210, 184 206 M200 194 C 200 204, 208 210, 216 206" stroke="#7a3d1a" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".9">
        <path d="M150 192 L 96 184 M150 200 L 98 204 M250 192 L 304 184 M250 200 L 302 204"/>
      </g>
      ${shine(p, 'hl', 158, 108, 40, 18, 0.35, -15)}
    </g>` };

  // D — dog (shiba-style puppy) -----------------------------------------------------
  P.D = { anim: 'wag', svg: p => `
    ${shadow(p, 200, 362, 130, 18)}
    <g class="obj">
      <defs>
        ${rg(p + 'fur', '0.38', '0.3', '0.8', [[0, '#f5c27e'], [0.5, '#dc9440'], [1, '#9c5a1e']])}
        ${rg(p + 'head', '0.4', '0.3', '0.75', [[0, '#f8cc8e'], [0.55, '#de9848'], [1, '#a2601f']])}
        ${rg(p + 'nose', '0.4', '0.3', '0.7', [[0, '#6a5a52'], [1, '#1c1512']])}
      </defs>
      <path class="tail" d="M262 262 C 312 250, 338 210, 316 186 C 300 170, 274 186, 290 204 C 300 214, 288 236, 254 236 Z" fill="url(#${p}fur)"/>
      <path d="M296 196 C 300 206, 296 216, 286 222" stroke="#fff3e0" stroke-width="9" fill="none" stroke-linecap="round" opacity=".85"/>
      <path d="M124 352 C 104 300, 118 236, 156 208 L 246 208 C 284 236, 298 300, 276 352 Z" fill="url(#${p}fur)"/>
      <path d="M164 230 C 176 270, 224 270, 236 230 C 238 296, 222 344, 200 344 C 178 344, 162 296, 164 230 Z" fill="#fff6e8"/>
      <ellipse cx="160" cy="348" rx="28" ry="15" fill="#fff6e8"/><ellipse cx="240" cy="348" rx="28" ry="15" fill="#fff6e8"/>
      <path d="M118 124 L 128 48 L 182 92 Z" fill="url(#${p}head)"/><path d="M130 110 L 136 66 L 166 94 Z" fill="#f6dcc0"/>
      <path d="M282 124 L 272 48 L 218 92 Z" fill="url(#${p}head)"/><path d="M270 110 L 264 66 L 234 94 Z" fill="#f6dcc0"/>
      <ellipse cx="200" cy="150" rx="102" ry="86" fill="url(#${p}head)"/>
      <path d="M118 176 C 130 224, 168 238, 200 236 C 232 238, 270 224, 282 176 C 262 196, 238 182, 220 170 L 180 170 C 162 182, 138 196, 118 176 Z" fill="#fff6e8"/>
      <ellipse cx="166" cy="116" rx="12" ry="7" fill="#fff3e0" opacity=".9"/><ellipse cx="234" cy="116" rx="12" ry="7" fill="#fff3e0" opacity=".9"/>
      <ellipse cx="164" cy="146" rx="13" ry="15" fill="#2a1d14"/><ellipse cx="236" cy="146" rx="13" ry="15" fill="#2a1d14"/>
      <circle cx="159" cy="140" r="4.6" fill="#fff"/><circle cx="231" cy="140" r="4.6" fill="#fff"/>
      <ellipse cx="200" cy="182" rx="20" ry="14" fill="url(#${p}nose)"/>
      <ellipse cx="194" cy="177" rx="6" ry="3" fill="#fff" opacity=".5"/>
      <path d="M200 196 L 200 206 M200 206 C 194 216, 180 216, 176 208 M200 206 C 206 216, 220 216, 224 208" stroke="#4a2a18" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M190 214 C 192 230, 208 230, 210 214 Z" fill="#f07c84"/>
      ${shine(p, 'hl', 160, 100, 44, 18, 0.3, -12)}
    </g>` };

  // E — egg ----------------------------------------------------------------------
  P.E = { anim: 'wobble', svg: p => `
    ${shadow(p, 200, 352, 110, 18)}
    <g class="obj">
      <defs>
        ${rg(p + 'egg', '0.36', '0.3', '0.8', [[0, '#fffdf8'], [0.45, '#f6ead6'], [0.85, '#dcc4a0'], [1, '#b89a72']])}
        ${rg(p + 'egg2', '0.36', '0.3', '0.8', [[0, '#ffe9cf'], [0.5, '#eec497'], [0.9, '#c8915a'], [1, '#a26c3c']])}
      </defs>
      <ellipse cx="290" cy="300" rx="62" ry="48" fill="url(#${p}egg2)" transform="rotate(-18 290 300)"/>
      ${shine(p, 'hl2', 268, 280, 20, 11, 0.7, -30)}
      <path d="M200 60 C 140 60, 98 170, 98 238 C 98 306, 146 346, 200 346 C 254 346, 302 306, 302 238 C 302 170, 260 60, 200 60 Z" fill="url(#${p}egg)"/>
      ${shine(p, 'hl', 160, 140, 30, 46, 0.95, 18)}
      <g fill="#c9ae86" opacity=".35"><circle cx="240" cy="260" r="2"/><circle cx="220" cy="300" r="1.6"/><circle cx="260" cy="220" r="1.5"/><circle cx="150" cy="290" r="1.4"/></g>
    </g>` };

  // F — fish (goldfish) -----------------------------------------------------------
  P.F = { anim: 'swim', svg: p => `
    <defs>
      ${rg(p + 'water', '0.5', '0.4', '0.7', [[0, '#e9f8ff'], [1, '#bfe6f7']])}
    </defs>
    <circle cx="200" cy="200" r="170" fill="url(#${p}water)" opacity=".75"/>
    <g fill="none" stroke="#fff" stroke-width="3" opacity=".8"><circle cx="300" cy="110" r="9"/><circle cx="318" cy="80" r="6"/><circle cx="306" cy="56" r="4"/></g>
    <g class="obj">
      <defs>
        ${rg(p + 'body', '0.35', '0.3', '0.8', [[0, '#ffd08a'], [0.4, '#ff8a2c'], [0.85, '#e0521a'], [1, '#a83410']])}
        ${lg(p + 'fin', 0, 0, 1, 0, [[0, '#ff9440', 0.95], [1, '#ffcf9a', 0.55]])}
      </defs>
      <path class="tailfin" d="M110 200 C 70 150, 40 130, 28 140 C 46 170, 50 190, 46 200 C 50 210, 46 232, 28 262 C 40 272, 74 250, 110 204 Z" fill="url(#${p}fin)"/>
      <path d="M110 200 C 70 150, 40 130, 28 140 M110 202 C 70 252, 40 272, 28 262 M108 200 L 40 200" stroke="#e86a24" stroke-width="2" fill="none" opacity=".5"/>
      <path d="M200 126 C 220 96, 250 92, 268 108 C 250 112, 236 124, 230 136 Z" fill="url(#${p}fin)"/>
      <ellipse cx="208" cy="204" rx="110" ry="74" fill="url(#${p}body)"/>
      <g fill="none" stroke="#ffd7a8" stroke-width="2" opacity=".55">
        <path d="M170 160 a14 14 0 0 1 0 28 M196 156 a14 14 0 0 1 0 28 M222 158 a14 14 0 0 1 0 28 M170 196 a14 14 0 0 1 0 28 M196 194 a14 14 0 0 1 0 28 M222 196 a14 14 0 0 1 0 28 M248 180 a14 14 0 0 1 0 28"/>
      </g>
      <path d="M200 262 C 214 292, 240 300, 254 290 C 240 282, 232 270, 230 256 Z" fill="url(#${p}fin)"/>
      <path d="M262 214 C 252 236, 236 250, 216 254" stroke="#d24a16" stroke-width="2.5" fill="none" opacity=".45"/>
      <circle cx="276" cy="188" r="16" fill="#fff8ec"/><circle cx="279" cy="189" r="10" fill="#1d1410"/><circle cx="275" cy="184" r="3.6" fill="#fff"/>
      <path d="M312 214 C 306 220, 298 220, 294 216" stroke="#8a2c0c" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${shine(p, 'hl', 196, 162, 60, 18, 0.55, -6)}
    </g>` };

  // G — guitar -------------------------------------------------------------------
  P.G = { anim: 'strum', svg: p => `
    ${shadow(p, 180, 362, 120, 16)}
    <g class="obj" transform="translate(12 4) rotate(-24 200 214) translate(200 214) scale(0.9) translate(-200 -214)">
      <defs>
        ${rg(p + 'wood', '0.36', '0.3', '0.85', [[0, '#ffd59a'], [0.45, '#e5963e'], [0.85, '#b5601c'], [1, '#7a3a10']])}
        ${lg(p + 'neck', 0, 0, 1, 0, [[0, '#6a3a1a'], [0.5, '#8e5428'], [1, '#4e2a12']])}
        ${lg(p + 'side', 0, 0, 0, 1, [[0, '#7a3e14'], [1, '#4a220a']])}
      </defs>
      <rect x="186" y="12" width="28" height="70" rx="8" fill="#4a2a14"/>
      <g fill="#e8e0d0"><circle cx="180" cy="26" r="5"/><circle cx="180" cy="46" r="5"/><circle cx="180" cy="66" r="5"/><circle cx="220" cy="26" r="5"/><circle cx="220" cy="46" r="5"/><circle cx="220" cy="66" r="5"/></g>
      <rect x="188" y="76" width="24" height="170" fill="url(#${p}neck)"/>
      <g stroke="#d8c8a8" stroke-width="2"><path d="M188 100h24M188 124h24M188 146h24M188 166h24M188 184h24M188 200h24"/></g>
      <path d="M200 210 C 150 210, 128 232, 134 262 C 138 282, 116 290, 112 318 C 106 368, 150 392, 200 392 C 250 392, 294 368, 288 318 C 284 290, 262 282, 266 262 C 272 232, 250 210, 200 210 Z" fill="url(#${p}side)" transform="translate(0 6)"/>
      <path d="M200 210 C 150 210, 128 232, 134 262 C 138 282, 116 290, 112 318 C 106 368, 150 392, 200 392 C 250 392, 294 368, 288 318 C 284 290, 262 282, 266 262 C 272 232, 250 210, 200 210 Z" fill="url(#${p}wood)"/>
      <circle cx="200" cy="282" r="30" fill="#2a160a"/><circle cx="200" cy="282" r="36" fill="none" stroke="#5a2e10" stroke-width="5"/>
      <rect x="170" y="340" width="60" height="12" rx="4" fill="#3e200c"/>
      <g class="strings" stroke="#f4ecd8" stroke-width="1.4"><path d="M193 20 V 346 M197.5 20 V 346 M202 20 V 346 M206.5 20 V 346 M191 20 V346 M209 20 V346"/></g>
      ${shine(p, 'hl', 164, 330, 30, 40, 0.4, -10)}
      ${shine(p, 'hl3', 170, 236, 22, 12, 0.45, 0)}
    </g>` };

  // H — hen ----------------------------------------------------------------------
  P.H = { anim: 'peck', svg: p => `
    ${shadow(p, 200, 360, 120, 16)}
    <g class="obj">
      <defs>
        ${rg(p + 'body', '0.38', '0.3', '0.8', [[0, '#ffffff'], [0.55, '#f3ede2'], [0.9, '#d4c6b0'], [1, '#b0a088']])}
        ${rg(p + 'comb', '0.4', '0.3', '0.8', [[0, '#ff7a6a'], [1, '#c41c1c']])}
        ${lg(p + 'beak', 0, 0, 0, 1, [[0, '#ffd75a'], [1, '#e89a14']])}
      </defs>
      <path d="M174 330 L 168 352 M168 352 l-14 6 M168 352 l2 10 M168 352 l14 4 M228 330 L 232 352 M232 352 l-12 6 M232 352 l4 10 M232 352 l14 2" stroke="#e8a422" stroke-width="7" stroke-linecap="round" fill="none"/>
      <path d="M122 222 C 88 214, 62 190, 56 156 C 82 176, 110 190, 138 196 Z" fill="#e2d8c6"/>
      <path d="M126 212 C 92 194, 70 160, 76 116 C 96 144, 118 166, 144 180 Z" fill="#efe7da"/>
      <path d="M132 204 C 106 170, 102 128, 118 96 C 128 132, 142 158, 160 174 Z" fill="#f6f1e8"/>
      <path d="M84 150 C 100 170, 118 184, 136 192 M100 130 C 112 154, 128 170, 146 182" stroke="#cfc3ae" stroke-width="2" fill="none"/>
      <path d="M100 200 C 84 300, 160 344, 218 338 C 300 330, 322 260, 300 196 C 286 156, 256 150, 236 160 C 196 180, 140 160, 100 200 Z" fill="url(#${p}body)"/>
      <path d="M150 230 C 190 222, 236 236, 252 272 C 226 286, 176 282, 150 254 Z" fill="#e8dfd0" opacity=".9"/>
      <path d="M160 246 C 190 244, 220 254, 240 270 M164 260 C 190 262, 214 268, 232 278" stroke="#cbbfa8" stroke-width="2.5" fill="none"/>
      <path d="M236 170 C 230 120, 240 80, 270 72 C 300 66, 318 92, 314 124 C 310 158, 292 176, 288 200 C 270 196, 246 190, 236 170 Z" fill="url(#${p}body)"/>
      <path d="M262 74 C 258 58, 270 50, 278 60 C 280 46, 294 44, 296 58 C 302 48, 316 52, 312 68 C 306 78, 282 80, 262 74 Z" fill="url(#${p}comb)"/>
      <path d="M312 112 L 340 120 L 312 130 Z" fill="url(#${p}beak)"/>
      <path d="M306 134 C 316 140, 318 160, 304 164 C 294 160, 296 142, 306 134 Z" fill="url(#${p}comb)"/>
      <circle cx="292" cy="104" r="7.5" fill="#3a2414"/><circle cx="290" cy="101.5" r="2.6" fill="#fff"/>
      ${shine(p, 'hl', 190, 210, 50, 22, 0.6, -15)}
    </g>` };

  // I — igloo ----------------------------------------------------------------------
  P.I = { anim: 'sparkle', svg: p => `
    <defs>
      ${lg(p + 'sky', 0, 0, 0, 1, [[0, '#cfeeff'], [1, '#f2fbff']])}
      ${rg(p + 'dome', '0.35', '0.25', '0.85', [[0, '#ffffff'], [0.55, '#eaf4fb'], [0.9, '#bcd6e8'], [1, '#9dbfd6']])}
      ${lg(p + 'snow', 0, 0, 0, 1, [[0, '#ffffff'], [1, '#dcecf6']])}
      ${rg(p + 'door', '0.5', '0.2', '0.9', [[0, '#7ea6c8'], [1, '#3f6a92']])}
      <clipPath id="${p}c"><circle cx="200" cy="200" r="172"/></clipPath>
    </defs>
    <g clip-path="url(#${p}c)">
      <rect width="400" height="400" fill="url(#${p}sky)"/>
      <path d="M0 300 C 80 284, 160 292, 220 288 C 300 282, 360 296, 400 292 V 400 H 0 Z" fill="url(#${p}snow)"/>
    </g>
    <g class="obj">
      <path d="M70 310 C 70 160, 150 104, 210 104 C 290 104, 340 180, 340 310 Z" fill="url(#${p}dome)"/>
      <g stroke="#a9c6dc" stroke-width="3" fill="none" opacity=".85">
        <path d="M78 270 H 334 M92 228 H 322 M114 188 H 300 M144 150 H 274"/>
        <path d="M120 310 V 270 M180 310 V 270 M250 310 V 270 M310 310 V 270 M100 270 V 228 M150 270 V 228 M214 270 V 228 M280 270 V 228 M130 228 V 188 M190 228 V 188 M250 228 V 188 M300 228 V 188 M160 188 V 150 M226 188 V 150 M270 188 V 150 M200 150 V 108"/>
      </g>
      <path d="M236 310 C 236 250, 250 232, 284 232 C 318 232, 330 252, 330 310 Z" fill="#eef6fb"/>
      <path d="M252 310 C 252 268, 262 252, 284 252 C 306 252, 314 268, 314 310 Z" fill="url(#${p}door)"/>
      ${shine(p, 'hl', 150, 160, 50, 30, 0.7, -30)}
    </g>
    <g class="twinkle" fill="#fff">
      <path d="M96 92 l4 -14 l4 14 l14 4 l-14 4 l-4 14 l-4 -14 l-14 -4 Z"/>
      <path d="M318 74 l3 -10 l3 10 l10 3 l-10 3 l-3 10 l-3 -10 l-10 -3 Z" opacity=".9"/>
    </g>` };


  // J — jelly (fruit jelly on a plate) ------------------------------------------------
  P.J = { anim: 'jiggle', svg: p => `
    ${shadow(p, 200, 350, 150, 18)}
    <defs>
      ${rg(p + 'plate', '0.4', '0.3', '0.8', [[0, '#ffffff'], [0.8, '#eef0f2'], [1, '#c9ced4']])}
    </defs>
    <ellipse cx="200" cy="320" rx="160" ry="34" fill="url(#${p}plate)"/>
    <ellipse cx="200" cy="316" rx="120" ry="22" fill="#e6e9ec"/>
    <g class="obj">
      <defs>
        ${rg(p + 'jel', '0.35', '0.25', '0.85', [[0, '#ffb3c4', 0.95], [0.35, '#ff5277', 0.92], [0.8, '#d81b4a', 0.95], [1, '#8e0a2c', 0.98]])}
        ${rg(p + 'glow', '0.55', '0.75', '0.5', [[0, '#ffd1dc', 0.8], [1, '#ffd1dc', 0]])}
        ${rg(p + 'cherry', '0.35', '0.3', '0.75', [[0, '#ff8a8a'], [0.5, '#e0162e'], [1, '#7a0010']])}
      </defs>
      <path d="M96 316 C 96 316, 92 230, 118 180 C 140 140, 170 128, 200 128 C 230 128, 260 140, 282 180 C 308 230, 304 316, 304 316 Z" fill="url(#${p}jel)"/>
      <path d="M100 300 C 140 314, 260 314, 300 300" stroke="#a8123a" stroke-width="3" fill="none" opacity=".4"/>
      <ellipse cx="220" cy="270" rx="70" ry="34" fill="url(#${p}glow)"/>
      <path d="M118 188 C 150 176, 250 176, 282 188" stroke="#ffc7d4" stroke-width="3" fill="none" opacity=".6"/>
      ${shine(p, 'hl', 150, 186, 22, 40, 0.85, 20)}
      ${shine(p, 'hl3', 262, 230, 8, 28, 0.5, -10)}
      <path d="M150 124 C 150 104, 170 96, 200 98 C 230 96, 250 104, 250 124 C 250 140, 150 140, 150 124 Z" fill="#fffaf2"/>
      <path d="M160 122 C 170 112, 190 118, 200 110 C 210 118, 232 112, 240 122" stroke="#eadfcd" stroke-width="3" fill="none"/>
      <path d="M204 88 C 208 64, 222 48, 240 40" stroke="#5a7a24" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="200" cy="96" r="22" fill="url(#${p}cherry)"/>
      ${shine(p, 'hl2', 192, 88, 8, 6, 0.9, -30)}
    </g>` };

  // K — key -----------------------------------------------------------------------
  P.K = { anim: 'jingle', svg: p => `
    ${shadow(p, 200, 340, 140, 14)}
    <g class="obj" transform="rotate(-20 200 200)">
      <defs>
        ${lg(p + 'gold', 0, 0, 0, 1, [[0, '#fff1b0'], [0.3, '#f2c94c'], [0.6, '#c99318'], [1, '#8a5c08']])}
        ${lg(p + 'gold2', 0, 0, 1, 1, [[0, '#ffe98a'], [0.5, '#d9a21e'], [1, '#93620a']])}
      </defs>
      <path d="M150 200 m-90 0 a90 90 0 1 0 180 0 a90 90 0 1 0 -180 0 Z M150 200 m-40 0 a40 40 0 1 1 80 0 a40 40 0 1 1 -80 0 Z" fill="url(#${p}gold2)" fill-rule="evenodd"/>
      <circle cx="150" cy="200" r="90" fill="none" stroke="#7a5006" stroke-width="3" opacity=".5"/>
      <circle cx="150" cy="200" r="40" fill="none" stroke="#7a5006" stroke-width="3" opacity=".5"/>
      <rect x="236" y="184" width="130" height="32" rx="6" fill="url(#${p}gold)"/>
      <path d="M310 216 h14 v26 h12 v-14 h12 v24 h12 v-36 Z" fill="url(#${p}gold)"/>
      <rect x="236" y="184" width="130" height="32" rx="6" fill="none" stroke="#7a5006" stroke-width="2.5" opacity=".45"/>
      ${shine(p, 'hl', 110, 150, 34, 14, 0.9, -40)}
      ${shine(p, 'hl2', 300, 190, 60, 5, 0.8, 0)}
    </g>` };

  // L — lemon -----------------------------------------------------------------------
  P.L = { anim: 'squeeze', svg: p => `
    ${shadow(p, 200, 346, 150, 18)}
    <g class="obj">
      <defs>
        ${rg(p + 'peel', '0.36', '0.3', '0.8', [[0, '#fff6a8'], [0.4, '#ffe23a'], [0.85, '#e6b80e'], [1, '#a88206']])}
        ${rg(p + 'flesh', '0.5', '0.5', '0.5', [[0, '#fffbe0'], [0.7, '#ffe96a'], [1, '#f5d52a']])}
        ${lg(p + 'leaf', 0, 0, 1, 1, [[0, '#a6dc64'], [1, '#2f7a24']])}
        <pattern id="${p}dots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.2" fill="#c99a08" opacity=".25"/><circle cx="8" cy="8" r="1" fill="#fff" opacity=".25"/></pattern>
      </defs>
      <path d="M44 212 C 40 206, 46 198, 56 196 C 80 130, 150 104, 196 110 C 250 116, 296 160, 300 212 C 302 230, 300 236, 300 240 C 290 300, 210 322, 150 312 C 96 304, 60 270, 56 232 C 46 230, 40 220, 44 212 Z" fill="url(#${p}peel)"/>
      <path d="M44 212 C 40 206, 46 198, 56 196 C 80 130, 150 104, 196 110 C 250 116, 296 160, 300 212 C 302 230, 300 236, 300 240 C 290 300, 210 322, 150 312 C 96 304, 60 270, 56 232 C 46 230, 40 220, 44 212 Z" fill="url(#${p}dots)"/>
      ${shine(p, 'hl', 140, 158, 48, 20, 0.85, -18)}
      <path d="M190 112 C 206 80, 240 64, 268 70 C 256 96, 224 112, 190 112 Z" fill="url(#${p}leaf)"/>
      <path d="M194 110 C 214 94, 240 80, 262 73" stroke="#2a6a1a" stroke-width="2" fill="none" opacity=".7"/>
      <g transform="translate(286 262) rotate(12)">
        <ellipse cx="0" cy="8" rx="76" ry="70" fill="#d8b10e"/>
        <ellipse cx="0" cy="0" rx="76" ry="70" fill="#fff5c4"/>
        <ellipse cx="0" cy="0" rx="66" ry="60" fill="url(#${p}flesh)"/>
        <g stroke="#fffbe8" stroke-width="5" stroke-linecap="round">
          <path d="M0 0 L 0 -56 M0 0 L 50 -30 M0 0 L 52 28 M0 0 L 0 56 M0 0 L -52 28 M0 0 L -50 -30"/>
        </g>
        <circle r="8" fill="#fffbe8"/>
        ${shine(p, 'hl3', -24, -26, 24, 10, 0.7, -25)}
      </g>
    </g>` };

  // M — maracas -----------------------------------------------------------------------
  P.M = { anim: 'shake', svg: p => `
    ${shadow(p, 200, 356, 140, 16)}
    <defs>
      ${rg(p + 'r', '0.36', '0.3', '0.8', [[0, '#ff9a7a'], [0.5, '#e8402a'], [1, '#8e1a0c']])}
      ${rg(p + 'y', '0.36', '0.3', '0.8', [[0, '#fff2a0'], [0.5, '#f5c21a'], [1, '#a87808']])}
      ${lg(p + 'h', 0, 0, 1, 0, [[0, '#d8a46a'], [0.5, '#b07a3e'], [1, '#6e4420']])}
    </defs>
    <g class="obj">
      <g class="mL" transform="rotate(-24 150 220)">
        <rect x="138" y="200" width="24" height="150" rx="11" fill="url(#${p}h)"/>
        <ellipse cx="150" cy="140" rx="70" ry="84" fill="url(#${p}r)"/>
        <path d="M86 120 C 120 134, 180 134, 214 120 M84 160 C 120 176, 180 176, 216 160" stroke="#ffe066" stroke-width="9" fill="none"/>
        <g fill="#2f8fd8"><circle cx="120" cy="140" r="7"/><circle cx="150" cy="144" r="7"/><circle cx="180" cy="140" r="7"/></g>
        ${shine(p, 'hl', 122, 98, 26, 16, 0.85, -30)}
      </g>
      <g class="mR" transform="rotate(22 250 220)">
        <rect x="238" y="200" width="24" height="150" rx="11" fill="url(#${p}h)"/>
        <ellipse cx="250" cy="140" rx="70" ry="84" fill="url(#${p}y)"/>
        <path d="M186 120 C 220 134, 280 134, 314 120 M184 160 C 220 176, 280 176, 316 160" stroke="#38a84a" stroke-width="9" fill="none"/>
        <g fill="#e8402a"><circle cx="220" cy="140" r="7"/><circle cx="250" cy="144" r="7"/><circle cx="280" cy="140" r="7"/></g>
        ${shine(p, 'hl2', 222, 98, 26, 16, 0.85, -30)}
      </g>
    </g>` };

  // N — noodles (a bowl of ramen) -------------------------------------------------------------
  P.N = { anim: 'steam', svg: p => `
    ${shadow(p, 200, 352, 150, 16)}
    <defs>
      ${lg(p + 'bowl', 0, 0, 0, 1, [[0, '#fbf6ee'], [0.6, '#e8dccb'], [1, '#b9a68c']])}
      ${rg(p + 'soup', '0.4', '0.4', '0.7', [[0, '#f6c77a'], [1, '#c8822e']])}
      ${rg(p + 'yolk', '0.4', '0.35', '0.7', [[0, '#ffcf5a'], [1, '#f09410']])}
      ${lg(p + 'chop', 0, 0, 1, 0, [[0, '#c8935a'], [1, '#8a5a2a']])}
    </defs>
    <g class="steam" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75">
      <path d="M150 140 C 136 116, 164 100, 150 76"/><path d="M200 130 C 186 104, 214 88, 200 60"/><path d="M250 140 C 236 116, 264 100, 250 76"/>
    </g>
    <g class="obj">
      <ellipse cx="200" cy="200" rx="160" ry="44" fill="#9c2a1e"/>
      <ellipse cx="200" cy="204" rx="148" ry="36" fill="url(#${p}soup)"/>
      <g stroke="#ffe7a8" stroke-width="6" fill="none" stroke-linecap="round">
        <path d="M80 206 C 100 192, 120 218, 140 204 C 160 190, 180 216, 200 202 C 220 188, 240 214, 260 200 C 280 188, 300 210, 316 202"/>
        <path d="M90 218 C 110 206, 130 228, 150 216 C 170 204, 190 226, 210 214 C 230 202, 250 224, 270 212 C 290 202, 300 218, 310 214"/>
        <path d="M100 194 C 120 182, 140 202, 160 190 C 180 180, 200 198, 220 188"/>
      </g>
      <ellipse cx="270" cy="194" rx="34" ry="20" fill="#fffaf0"/><ellipse cx="270" cy="194" rx="19" ry="12" fill="url(#${p}yolk)"/>
      <g transform="translate(140 188)"><ellipse rx="28" ry="15" fill="#fff"/><path d="M-12 0 C -6 -8, 6 -8, 6 0 C 6 6, -2 6, -2 0" stroke="#f05a8a" stroke-width="4" fill="none"/></g>
      <g fill="#58b83a"><circle cx="200" cy="196" r="5"/><circle cx="214" cy="202" r="5"/><circle cx="188" cy="206" r="5"/><circle cx="226" cy="190" r="4"/><circle cx="176" cy="196" r="4"/></g>
      <path d="M40 200 C 44 290, 120 340, 200 340 C 280 340, 356 290, 360 200 C 330 236, 270 248, 200 248 C 130 248, 70 236, 40 200 Z" fill="url(#${p}bowl)"/>
      <path d="M60 246 C 100 270, 300 270, 340 246" stroke="#d2402e" stroke-width="7" fill="none"/>
      <path d="M86 262 l10 10 l10 -10 l10 10 l10 -10 l10 10 l10 -10 M266 262 l10 10 l10 -10 l10 10 l10 -10 l10 10 l10 -10" stroke="#d2402e" stroke-width="4" fill="none"/>
      <rect x="150" y="334" width="100" height="14" rx="6" fill="#d8ccbb"/>
      ${shine(p, 'hl', 110, 272, 40, 16, 0.8, 20)}
      <path d="M232 60 L 342 196 M250 52 L 356 186" stroke="url(#${p}chop)" stroke-width="9" stroke-linecap="round"/>
    </g>` };

  // O — octopus ----------------------------------------------------------------------
  P.O = { anim: 'float', svg: p => `
    <defs>
      ${rg(p + 'sea', '0.5', '0.4', '0.7', [[0, '#e6f7ff'], [1, '#bfe4f5']])}
    </defs>
    <circle cx="200" cy="200" r="170" fill="url(#${p}sea)" opacity=".75"/>
    <g fill="none" stroke="#fff" stroke-width="3" opacity=".85"><circle cx="90" cy="110" r="10"/><circle cx="76" cy="80" r="6"/><circle cx="96" cy="58" r="4"/></g>
    <g class="obj">
      <defs>
        ${rg(p + 'skin', '0.36', '0.3', '0.8', [[0, '#ffb0a0'], [0.45, '#f2665a'], [0.9, '#c8322e'], [1, '#962020']])}
        ${lg(p + 'arm', 0, 0, 0, 1, [[0, '#ee5d52'], [1, '#c0302c']])}
      </defs>
      <g fill="url(#${p}arm)">
        <path d="M130 220 C 90 250, 70 300, 96 320 C 110 330, 124 318, 114 306 C 104 294, 118 270, 150 250 Z"/>
        <path d="M160 236 C 140 280, 136 330, 160 346 C 174 354, 186 340, 174 330 C 162 318, 168 290, 182 254 Z"/>
        <path d="M218 254 C 232 290, 238 318, 226 330 C 214 340, 226 354, 240 346 C 264 330, 260 280, 240 236 Z"/>
        <path d="M250 250 C 282 270, 296 294, 286 306 C 276 318, 290 330, 304 320 C 330 300, 310 250, 270 220 Z"/>
        <path d="M120 206 C 70 210, 40 240, 50 262 C 56 276, 72 270, 68 258 C 64 244, 86 230, 124 228 Z"/>
        <path d="M280 206 C 330 210, 360 240, 350 262 C 344 276, 328 270, 332 258 C 336 244, 314 230, 276 228 Z"/>
      </g>
      <g fill="#ffd8cc" opacity=".8"><circle cx="102" cy="300" r="5"/><circle cx="116" cy="282" r="4.5"/><circle cx="166" cy="330" r="5"/><circle cx="168" cy="306" r="4.5"/><circle cx="234" cy="330" r="5"/><circle cx="232" cy="306" r="4.5"/><circle cx="296" cy="304" r="5"/><circle cx="284" cy="284" r="4.5"/><circle cx="60" cy="256" r="4.5"/><circle cx="340" cy="256" r="4.5"/></g>
      <path d="M200 70 C 270 70, 300 130, 296 180 C 292 228, 252 256, 200 256 C 148 256, 108 228, 104 180 C 100 130, 130 70, 200 70 Z" fill="url(#${p}skin)"/>
      <ellipse cx="166" cy="186" rx="17" ry="19" fill="#fffaf2"/><ellipse cx="234" cy="186" rx="17" ry="19" fill="#fffaf2"/>
      <circle cx="168" cy="189" r="10" fill="#2a1612"/><circle cx="236" cy="189" r="10" fill="#2a1612"/>
      <circle cx="164" cy="184" r="3.6" fill="#fff"/><circle cx="232" cy="184" r="3.6" fill="#fff"/>
      <ellipse cx="138" cy="214" rx="14" ry="8" fill="#ff8a8a" opacity=".55"/><ellipse cx="262" cy="214" rx="14" ry="8" fill="#ff8a8a" opacity=".55"/>
      <path d="M188 222 C 194 230, 206 230, 212 222" stroke="#8a1e1a" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${shine(p, 'hl', 162, 112, 44, 24, 0.75, -25)}
    </g>` };

  // P — popcorn ---------------------------------------------------------------------
  P.P = { anim: 'pop', svg: p => `
    ${shadow(p, 200, 362, 120, 16)}
    <g class="obj">
      <defs>
        ${rg(p + 'k', '0.38', '0.32', '0.75', [[0, '#fffdf4'], [0.6, '#fbeecb'], [1, '#e0bf78']])}
        <clipPath id="${p}box"><path d="M112 200 L 288 200 L 268 356 L 132 356 Z"/></clipPath>
        ${lg(p + 'boxs', 0, 0, 1, 0, [[0, '#000', 0], [0.75, '#000', 0], [1, '#000', 0.22]])}
      </defs>
      <g fill="url(#${p}k)" stroke="#e7cf98" stroke-width="2">
        ${[[130,180,30],[170,160,34],[214,150,32],[256,170,30],[280,196,24],[120,204,24],[150,196,28],[196,186,30],[236,194,30],[186,130,26],[226,122,24],[150,140,24],[262,138,22]].map(c => `<g><circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}"/><circle cx="${c[0] + c[2] * .55}" cy="${c[1] - c[2] * .35}" r="${c[2] * .62}"/><circle cx="${c[0] - c[2] * .5}" cy="${c[1] - c[2] * .4}" r="${c[2] * .56}"/></g>`).join('')}
      </g>
      <g fill="#f2c25a" opacity=".55"><circle cx="176" cy="170" r="4"/><circle cx="222" cy="160" r="3.5"/><circle cx="140" cy="190" r="3"/><circle cx="246" cy="182" r="3.5"/><circle cx="196" cy="140" r="3"/></g>
      <g clip-path="url(#${p}box)">
        <rect x="100" y="196" width="200" height="170" fill="#fffaf2"/>
        <g fill="#e2362c"><path d="M110 196 h28 l-6 170 h-22 Z"/><path d="M166 196 h28 l-3 170 h-22 Z"/><path d="M222 196 h28 l2 170 h-22 Z"/><path d="M278 196 h28 l6 170 h-22 Z"/></g>
        <rect x="100" y="196" width="200" height="170" fill="url(#${p}boxs)"/>
      </g>
      <path d="M106 196 L 294 196 L 290 212 L 110 212 Z" fill="#c42820" opacity=".9"/>
      ${shine(p, 'hl', 150, 250, 14, 50, 0.5, 4)}
    </g>
    <g class="popk" fill="url(#${p}k)" stroke="#e7cf98" stroke-width="2"><circle cx="300" cy="96" r="16"/><circle cx="310" cy="88" r="10"/></g>` };

  // Q — queen (a crown) ------------------------------------------------------------------
  P.Q = { anim: 'shine', svg: p => `
    ${shadow(p, 200, 330, 150, 18)}
    <defs>
      ${rg(p + 'velvet', '0.4', '0.3', '0.8', [[0, '#d23a6e'], [1, '#6e0a30']])}
    </defs>
    <ellipse cx="200" cy="300" rx="160" ry="38" fill="url(#${p}velvet)"/>
    <path d="M60 296 l-14 20 M340 296 l14 20" stroke="#f2c94c" stroke-width="6" stroke-linecap="round"/>
    <g class="obj">
      <defs>
        ${lg(p + 'gold', 0, 0, 0, 1, [[0, '#fff3b0'], [0.35, '#f5cd4a'], [0.7, '#d39b18'], [1, '#93620a']])}
        ${lg(p + 'gold2', 0, 0, 1, 0, [[0, '#9a6a0a'], [0.25, '#f8d860'], [0.5, '#fff2b0'], [0.75, '#e0a820'], [1, '#8a5a06']])}
        ${rg(p + 'ruby', '0.35', '0.3', '0.8', [[0, '#ffb0b8'], [0.4, '#ef2840'], [1, '#7a0010']])}
        ${rg(p + 'sap', '0.35', '0.3', '0.8', [[0, '#b8dcff'], [0.4, '#2a7ae8'], [1, '#0a2a7a']])}
        ${rg(p + 'em', '0.35', '0.3', '0.8', [[0, '#b8ffd0'], [0.4, '#1fb85a'], [1, '#06582a']])}
        ${rg(p + 'pearl', '0.35', '0.3', '0.8', [[0, '#ffffff'], [0.7, '#f0e8f0'], [1, '#bfb0c0']])}
      </defs>
      <path d="M86 280 L 72 130 L 136 196 L 200 96 L 264 196 L 328 130 L 314 280 Z" fill="url(#${p}gold)"/>
      <path d="M86 280 L 72 130 L 136 196 L 200 96 L 264 196 L 328 130 L 314 280 Z" fill="none" stroke="#8a5a06" stroke-width="3" stroke-linejoin="round" opacity=".5"/>
      <rect x="80" y="244" width="240" height="44" rx="10" fill="url(#${p}gold2)"/>
      <circle cx="72" cy="124" r="14" fill="url(#${p}pearl)"/><circle cx="200" cy="88" r="16" fill="url(#${p}pearl)"/><circle cx="328" cy="124" r="14" fill="url(#${p}pearl)"/>
      <ellipse cx="200" cy="266" rx="20" ry="15" fill="url(#${p}ruby)"/>
      <ellipse cx="134" cy="266" rx="14" ry="12" fill="url(#${p}sap)"/><ellipse cx="266" cy="266" rx="14" ry="12" fill="url(#${p}sap)"/>
      <circle cx="98" cy="266" r="8" fill="url(#${p}em)"/><circle cx="302" cy="266" r="8" fill="url(#${p}em)"/>
      <path d="M200 150 l14 22 l-14 22 l-14 -22 Z" fill="url(#${p}ruby)"/>
      <circle cx="120" cy="220" r="9" fill="url(#${p}em)"/><circle cx="280" cy="220" r="9" fill="url(#${p}em)"/>
      ${shine(p, 'hl', 140, 170, 14, 40, 0.6, 30)}
      ${shine(p, 'hl2', 160, 254, 50, 6, 0.8, 0)}
    </g>
    <g class="twinkle" fill="#fff"><path d="M300 70 l4 -14 l4 14 l14 4 l-14 4 l-4 14 l-4 -14 l-14 -4 Z"/><path d="M96 74 l3 -10 l3 10 l10 3 l-10 3 l-3 10 l-3 -10 l-10 -3 Z"/></g>` };

  // R — rabbit ----------------------------------------------------------------------
  P.R = { anim: 'hop', svg: p => `
    ${shadow(p, 200, 352, 130, 16)}
    <g class="obj">
      <defs>
        ${rg(p + 'fur', '0.36', '0.3', '0.8', [[0, '#ffffff'], [0.55, '#f1ece6'], [0.9, '#d2c8bc'], [1, '#b2a698']])}
        ${lg(p + 'ear', 0, 0, 0, 1, [[0, '#ffc8c8'], [1, '#f0a0a8']])}
      </defs>
      <circle cx="98" cy="284" r="26" fill="url(#${p}fur)"/>
      <path d="M110 300 C 96 240, 140 190, 200 190 C 262 190, 300 240, 290 300 C 284 336, 250 350, 200 350 C 150 350, 116 336, 110 300 Z" fill="url(#${p}fur)"/>
      <ellipse cx="146" cy="330" rx="46" ry="22" fill="url(#${p}fur)"/>
      <ellipse cx="256" cy="342" rx="22" ry="12" fill="#f4efe8"/>
      <path d="M220 120 C 196 80, 196 30, 214 22 C 234 14, 248 60, 246 118 Z" fill="url(#${p}fur)"/>
      <path d="M222 112 C 206 80, 206 44, 216 38 C 228 34, 238 66, 236 110 Z" fill="url(#${p}ear)"/>
      <path d="M262 124 C 262 76, 282 30, 300 34 C 320 40, 306 90, 282 130 Z" fill="url(#${p}fur)"/>
      <path d="M266 118 C 268 84, 282 50, 294 50 C 304 54, 296 88, 280 120 Z" fill="url(#${p}ear)"/>
      <ellipse cx="254" cy="176" rx="66" ry="58" fill="url(#${p}fur)"/>
      <circle cx="272" cy="166" r="11" fill="#3a1e1e"/><circle cx="268" cy="162" r="4" fill="#fff"/>
      <path d="M312 186 l8 -4 l-2 8 Z" fill="#f08a98"/>
      <path d="M318 192 C 318 200, 312 204, 306 200" stroke="#8a5a5a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <g stroke="#c8bcb0" stroke-width="1.6"><path d="M306 190 L 344 182 M306 194 L 344 196"/></g>
      <ellipse cx="290" cy="196" rx="12" ry="7" fill="#ffb8c0" opacity=".5"/>
      ${shine(p, 'hl', 220, 148, 30, 16, 0.7, -20)}
      ${shine(p, 'hl2', 170, 230, 40, 18, 0.55, -20)}
    </g>` };


  // S — sausages in a pan ------------------------------------------------------------------
  P.S = { anim: 'sizzle', svg: p => `
    ${shadow(p, 200, 334, 160, 16)}
    <defs>
      ${rg(p + 'pan', '0.45', '0.4', '0.7', [[0, '#5a5e66'], [0.85, '#2e3138'], [1, '#1a1c20']])}
      ${lg(p + 'rim', 0, 0, 0, 1, [[0, '#8a9099'], [1, '#3a3e46']])}
      ${lg(p + 'handle', 0, 0, 0, 1, [[0, '#6a4a2a'], [1, '#3a2410']])}
    </defs>
    <rect x="318" y="226" width="80" height="22" rx="10" fill="url(#${p}handle)" transform="rotate(-8 318 236)"/>
    <ellipse cx="190" cy="250" rx="150" ry="76" fill="url(#${p}rim)"/>
    <ellipse cx="190" cy="244" rx="136" ry="64" fill="url(#${p}pan)"/>
    ${shine(p, 'oil', 150, 230, 70, 20, 0.12, -6)}
    <g class="obj">
      <defs>
        ${lg(p + 'sau', 0, 0, 0, 1, [[0, '#ffb08a'], [0.35, '#e06a44'], [0.8, '#a8381e'], [1, '#6e2010']])}
      </defs>
      ${[[120, 214, -12], [200, 236, 8], [260, 208, -4], [150, 262, 4]].map((c, i) => `
        <g transform="translate(${c[0]} ${c[1]}) rotate(${c[2]})">
          <rect x="-58" y="-19" width="116" height="38" rx="19" fill="url(#${p}sau)"/>
          <path d="M-30 -6 l8 -8 M-10 -6 l8 -8 M10 -6 l8 -8" stroke="#7a2412" stroke-width="3" stroke-linecap="round" opacity=".55"/>
          <ellipse cx="-14" cy="-10" rx="30" ry="4" fill="#fff" opacity=".55"/>
        </g>`).join('')}
    </g>
    <g class="steam" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7">
      <path d="M140 150 C 128 128, 152 112, 140 90"/><path d="M230 140 C 218 118, 242 102, 230 80"/>
    </g>` };

  // T — teapot ---------------------------------------------------------------------------
  P.T = { anim: 'pour', svg: p => `
    ${shadow(p, 200, 354, 140, 16)}
    <g class="obj">
      <defs>
        ${rg(p + 'pot', '0.36', '0.3', '0.8', [[0, '#ffffff'], [0.5, '#f2f6fb'], [0.88, '#bccbdc'], [1, '#8ea2ba']])}
        ${lg(p + 'blue', 0, 0, 1, 0, [[0, '#3a74c8'], [1, '#1f4f9a']])}
      </defs>
      <path d="M292 214 C 330 196, 352 150, 372 120 C 378 112, 388 116, 384 126 C 366 170, 352 232, 300 262 Z" fill="url(#${p}pot)"/>
      <path d="M100 196 C 40 190, 30 280, 104 290" stroke="#c9d4e2" stroke-width="20" fill="none" stroke-linecap="round"/>
      <path d="M100 196 C 40 190, 30 280, 104 290" stroke="url(#${p}pot)" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M200 132 C 120 132, 84 196, 92 260 C 98 312, 150 342, 200 342 C 250 342, 302 312, 308 260 C 316 196, 280 132, 200 132 Z" fill="url(#${p}pot)"/>
      <path d="M98 238 C 160 256, 240 256, 302 238" stroke="url(#${p}blue)" stroke-width="9" fill="none"/>
      <g fill="#3a74c8"><circle cx="200" cy="286" r="14"/><circle cx="180" cy="290" r="9"/><circle cx="220" cy="290" r="9"/><circle cx="200" cy="304" r="9"/><circle cx="200" cy="270" r="8"/></g>
      <circle cx="200" cy="288" r="6" fill="#ffd84a"/>
      <g fill="#58a83a"><ellipse cx="160" cy="300" rx="14" ry="6" transform="rotate(-20 160 300)"/><ellipse cx="240" cy="300" rx="14" ry="6" transform="rotate(20 240 300)"/></g>
      <ellipse cx="200" cy="138" rx="72" ry="16" fill="#c9d4e2"/>
      <path d="M140 136 C 150 106, 250 106, 260 136 Z" fill="url(#${p}pot)"/>
      <circle cx="200" cy="104" r="15" fill="url(#${p}blue)"/>
      <circle cx="195" cy="99" r="4.5" fill="#fff" opacity=".7"/>
      ${shine(p, 'hl', 140, 196, 26, 44, 0.9, 25)}
    </g>
    <g class="steam" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"><path d="M380 100 C 368 80, 390 66, 378 46"/></g>` };

  // U — umbrella ---------------------------------------------------------------------------
  P.U = { anim: 'rain', svg: p => `
    ${shadow(p, 200, 362, 110, 12)}
    <g class="drops" fill="#7cc4ff">
      <path d="M60 270 q6 -14 0 -22 q-6 8 0 22 Z" /><path d="M340 280 q6 -14 0 -22 q-6 8 0 22 Z"/><path d="M80 340 q6 -14 0 -22 q-6 8 0 22 Z"/><path d="M320 350 q6 -14 0 -22 q-6 8 0 22 Z"/><path d="M40 90 q6 -14 0 -22 q-6 8 0 22 Z"/><path d="M360 70 q6 -14 0 -22 q-6 8 0 22 Z"/>
    </g>
    <g class="obj">
      <defs>
        ${rg(p + 'shade', '0.3', '0.2', '0.95', [[0, '#fff', 0.35], [0.5, '#fff', 0], [1, '#000', 0.25]])}
        ${lg(p + 'h', 0, 0, 1, 0, [[0, '#8a5a32'], [0.5, '#c08a52'], [1, '#6a3e1a']])}
      </defs>
      <path d="M200 190 L 200 320 C 200 352, 240 352, 240 322" stroke="url(#${p}h)" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M200 60 C 110 60, 40 120, 34 200 C 50 186, 72 184, 90 200 C 108 184, 136 182, 145 200 C 160 184, 186 182, 200 200 C 214 182, 240 184, 255 200 C 264 182, 292 184, 310 200 C 328 184, 350 186, 366 200 C 360 120, 290 60, 200 60 Z" fill="#ef4b3c"/>
      <path d="M200 60 C 160 70, 140 130, 145 200 C 160 184, 186 182, 200 200 C 214 182, 240 184, 255 200 C 260 130, 240 70, 200 60 Z" fill="#ffd23c"/>
      <path d="M200 60 C 110 60, 40 120, 34 200 C 50 186, 72 184, 90 200 C 92 130, 140 74, 200 60 Z" fill="#3a8ee8"/>
      <path d="M200 60 C 290 60, 360 120, 366 200 C 350 186, 328 184, 310 200 C 308 130, 260 74, 200 60 Z" fill="#46b85a"/>
      <path d="M200 60 C 110 60, 40 120, 34 200 C 50 186, 72 184, 90 200 C 108 184, 136 182, 145 200 C 160 184, 186 182, 200 200 C 214 182, 240 184, 255 200 C 264 182, 292 184, 310 200 C 328 184, 350 186, 366 200 C 360 120, 290 60, 200 60 Z" fill="url(#${p}shade)"/>
      <rect x="195" y="40" width="10" height="24" rx="4" fill="#6a3e1a"/>
      ${shine(p, 'hl', 140, 110, 40, 16, 0.6, -30)}
    </g>` };

  // V — violin ---------------------------------------------------------------------------------
  P.V = { anim: 'bow', svg: p => `
    ${shadow(p, 200, 362, 120, 14)}
    <g class="obj" transform="rotate(-24 200 210)">
      <defs>
        ${rg(p + 'wood', '0.36', '0.3', '0.85', [[0, '#ffb870'], [0.4, '#d8702a'], [0.85, '#9a3e0e'], [1, '#5e2006']])}
        ${lg(p + 'neck', 0, 0, 1, 0, [[0, '#2a1a14'], [0.5, '#4a3026'], [1, '#1a100c']])}
      </defs>
      <path d="M200 12 C 186 12, 182 26, 192 32 C 200 36, 206 30, 202 24" stroke="#7a3410" stroke-width="10" fill="none" stroke-linecap="round"/>
      <rect x="190" y="28" width="20" height="40" rx="5" fill="#7a3410"/>
      <g fill="#2a1a14"><rect x="178" y="36" width="12" height="7" rx="3"/><rect x="178" y="52" width="12" height="7" rx="3"/><rect x="210" y="40" width="12" height="7" rx="3"/><rect x="210" y="56" width="12" height="7" rx="3"/></g>
      <rect x="191" y="66" width="18" height="140" rx="5" fill="url(#${p}neck)"/>
      <path d="M200 150 C 160 150, 140 166, 144 196 C 146 214, 162 220, 162 236 C 162 252, 136 258, 136 300 C 136 350, 170 380, 200 380 C 230 380, 264 350, 264 300 C 264 258, 238 252, 238 236 C 238 220, 254 214, 256 196 C 260 166, 240 150, 200 150 Z" fill="url(#${p}wood)"/>
      <path d="M200 150 C 160 150, 140 166, 144 196 C 146 214, 162 220, 162 236 C 162 252, 136 258, 136 300 C 136 350, 170 380, 200 380 C 230 380, 264 350, 264 300 C 264 258, 238 252, 238 236 C 238 220, 254 214, 256 196 C 260 166, 240 150, 200 150 Z" fill="none" stroke="#3e1404" stroke-width="3"/>
      <path d="M172 250 C 164 262, 180 274, 170 290 M228 250 C 236 262, 220 274, 230 290" stroke="#1e0c04" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect x="180" y="300" width="40" height="8" rx="2" fill="#e8d2a8"/>
      <path d="M186 330 L 214 330 L 206 372 L 194 372 Z" fill="#1e120c"/>
      <g class="strings" stroke="#efe6d6" stroke-width="1.3"><path d="M195 40 V 330 M198.5 40 V 330 M201.5 40 V 330 M205 40 V 330"/></g>
      ${shine(p, 'hl', 172, 196, 14, 20, 0.6, 0)}
      ${shine(p, 'hl2', 168, 316, 20, 34, 0.45, 10)}
    </g>
    <g class="bowstick" transform="rotate(32 200 200)">
      <rect x="40" y="196" width="320" height="6" rx="3" fill="#5a2e14"/>
      <rect x="44" y="206" width="300" height="3" fill="#f6efe0"/>
      <rect x="40" y="194" width="26" height="16" rx="3" fill="#2a1a10"/>
    </g>` };

  // W — whale ------------------------------------------------------------------------------
  P.W = { anim: 'spout', svg: p => `
    <defs>
      ${lg(p + 'sea', 0, 0, 0, 1, [[0, '#7fd0f2'], [1, '#2f8fd0']])}
      <clipPath id="${p}c"><circle cx="200" cy="200" r="172"/></clipPath>
    </defs>
    <g clip-path="url(#${p}c)">
      <rect width="400" height="400" fill="#e8f7ff"/>
      <path d="M0 270 C 60 256, 120 276, 200 266 C 280 256, 340 276, 400 264 V 400 H 0 Z" fill="url(#${p}sea)"/>
    </g>
    <g class="spoutw" fill="#c8ecff" stroke="#fff" stroke-width="3">
      <path d="M214 120 C 200 92, 170 80, 150 92 C 172 92, 192 104, 206 124 Z"/>
      <path d="M222 120 C 236 92, 266 80, 286 92 C 264 92, 244 104, 230 124 Z"/>
      <path d="M212 124 C 208 96, 214 70, 220 60 C 226 70, 232 96, 228 124 Z"/>
    </g>
    <g class="obj">
      <defs>
        ${rg(p + 'body', '0.36', '0.25', '0.85', [[0, '#8ab8ff'], [0.5, '#3f78d8'], [0.9, '#2650a0'], [1, '#1a3a7a']])}
        ${lg(p + 'belly', 0, 0, 0, 1, [[0, '#e8f2ff'], [1, '#b8d0f0']])}
      </defs>
      <path d="M332 214 C 350 180, 378 170, 392 176 C 380 196, 372 210, 356 226 C 372 238, 384 254, 388 272 C 368 272, 346 258, 332 238 Z" fill="url(#${p}body)"/>
      <path d="M60 230 C 60 170, 120 126, 210 126 C 290 126, 340 180, 342 228 C 344 270, 300 300, 210 300 C 120 300, 60 280, 60 230 Z" fill="url(#${p}body)"/>
      <path d="M66 246 C 90 286, 150 298, 210 298 C 270 298, 316 286, 336 252 C 300 268, 250 274, 200 272 C 140 272, 96 262, 66 246 Z" fill="url(#${p}belly)"/>
      <g stroke="#9ab4dc" stroke-width="2.5" opacity=".8"><path d="M110 268 C 150 282, 220 284, 280 274 M130 280 C 170 290, 230 290, 270 284"/></g>
      <path d="M170 270 C 176 300, 196 318, 220 318 C 210 300, 204 286, 204 272 Z" fill="#2a58a8"/>
      <circle cx="116" cy="214" r="9" fill="#11224a"/><circle cx="113" cy="211" r="3.2" fill="#fff"/>
      <path d="M72 240 C 90 252, 120 254, 140 246" stroke="#1a3a7a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="98" cy="236" rx="12" ry="6" fill="#ff9ab8" opacity=".45"/>
      ${shine(p, 'hl', 180, 158, 70, 18, 0.55, -6)}
    </g>
    <path d="M30 282 C 60 274, 90 288, 120 280 M280 290 C 310 282, 340 296, 370 288" stroke="#fff" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round"/>` };

  // X — box (a gift box) ---------------------------------------------------------------------------
  P.X = { anim: 'gift', svg: p => `
    ${shadow(p, 200, 354, 150, 16)}
    <g class="obj">
      <defs>
        ${lg(p + 'front', 0, 0, 0, 1, [[0, '#ff8ab4'], [1, '#e2457e']])}
        ${lg(p + 'side', 0, 0, 0, 1, [[0, '#e05a8e'], [1, '#b02a5e']])}
        ${lg(p + 'lid', 0, 0, 0, 1, [[0, '#ffb0cc'], [1, '#f2689a']])}
        ${lg(p + 'rib', 0, 0, 1, 0, [[0, '#f5c21a'], [0.5, '#fff0a0'], [1, '#e0a810']])}
        <pattern id="${p}dots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="4" fill="#fff" opacity=".55"/><circle cx="21" cy="21" r="4" fill="#fff" opacity=".55"/></pattern>
      </defs>
      <path d="M80 190 L 270 190 L 270 344 L 80 344 Z" fill="url(#${p}front)"/>
      <path d="M80 190 L 270 190 L 270 344 L 80 344 Z" fill="url(#${p}dots)"/>
      <path d="M270 190 L 330 160 L 330 306 L 270 344 Z" fill="url(#${p}side)"/>
      <rect x="160" y="190" width="30" height="154" fill="url(#${p}rib)"/>
      <path d="M286 182 L 306 172 L 306 318 L 286 330 Z" fill="#d9a414"/>
      <g class="lid">
        <path d="M70 160 L 280 160 L 280 196 L 70 196 Z" fill="url(#${p}lid)"/>
        <path d="M280 160 L 342 130 L 342 166 L 280 196 Z" fill="url(#${p}side)"/>
        <path d="M70 160 L 132 130 L 342 130 L 280 160 Z" fill="#ffc4da"/>
        <rect x="160" y="160" width="30" height="36" fill="url(#${p}rib)"/>
        <path d="M150 160 L 212 130 L 242 130 L 180 160 Z" fill="#ffe27a"/>
        <path d="M196 146 C 150 100, 110 110, 120 136 C 128 156, 170 152, 196 146 Z" fill="#f5c21a" stroke="#d9a010" stroke-width="3"/>
        <path d="M196 146 C 240 98, 290 104, 282 132 C 276 154, 226 154, 196 146 Z" fill="#f5c21a" stroke="#d9a010" stroke-width="3"/>
        <circle cx="196" cy="146" r="13" fill="#ffdc4a" stroke="#d9a010" stroke-width="3"/>
        ${shine(p, 'hl3', 150, 124, 14, 7, 0.8, -20)}
      </g>
      ${shine(p, 'hl', 120, 230, 24, 40, 0.35, 0)}
    </g>` };

  // Y — yo-yo ---------------------------------------------------------------------------------
  P.Y = { anim: 'yoyo', svg: p => `
    ${shadow(p, 200, 366, 90, 12)}
    <path class="ystring" d="M200 20 L 200 200" stroke="#f4efe4" stroke-width="4" fill="none"/>
    <path d="M200 20 L 200 200" stroke="#c8bca8" stroke-width="1" fill="none"/>
    <g class="obj">
      <defs>
        ${rg(p + 'disc', '0.36', '0.3', '0.8', [[0, '#9ad2ff'], [0.45, '#2f86e8'], [0.9, '#1a4fa8'], [1, '#0e2e6a']])}
        ${rg(p + 'cap', '0.36', '0.3', '0.8', [[0, '#fff2a0'], [0.6, '#f5c21a'], [1, '#b07c08']])}
      </defs>
      <circle cx="200" cy="250" r="96" fill="#123a7a"/>
      <circle cx="194" cy="244" r="96" fill="url(#${p}disc)"/>
      <circle cx="194" cy="244" r="44" fill="url(#${p}cap)"/>
      <path d="M194 216 l7 16 l17 1 l-13 11 l4 17 l-15 -9 l-15 9 l4 -17 l-13 -11 l17 -1 Z" fill="#ef4b3c"/>
      ${shine(p, 'hl', 150, 200, 34, 18, 0.7, -35)}
    </g>
    <circle cx="200" cy="20" r="10" fill="none" stroke="#f4efe4" stroke-width="4"/>` };

  // Z — zebra -------------------------------------------------------------------------------
  P.Z = { anim: 'trot', svg: p => {
    const shape = 'M96 196 C 96 160, 130 146, 170 150 L 262 150 C 270 120, 284 92, 300 70 C 310 46, 346 40, 362 62 C 374 80, 388 106, 386 124 C 384 142, 364 148, 350 138 C 340 132, 332 128, 326 124 C 322 146, 320 170, 320 206 C 318 236, 300 250, 280 252 L 128 252 C 104 250, 96 226, 96 196 Z';
    return `
    ${shadow(p, 200, 352, 150, 16)}
    <g class="obj">
      <defs>
        ${rg(p + 'w', '0.38', '0.3', '0.85', [[0, '#ffffff'], [0.7, '#eeeae4'], [1, '#c8c0b4']])}
        <clipPath id="${p}body"><path d="${shape}"/></clipPath>
      </defs>
      <g fill="url(#${p}w)" stroke="#2a2420" stroke-width="2">
        <path d="M120 244 L 116 334 L 136 334 L 142 248 Z"/><path d="M150 248 L 152 334 L 172 334 L 172 248 Z"/>
        <path d="M250 248 L 252 334 L 272 334 L 272 248 Z"/><path d="M284 240 L 294 334 L 314 334 L 302 236 Z"/>
      </g>
      <g fill="#2a2420"><rect x="114" y="324" width="24" height="12" rx="3"/><rect x="150" y="324" width="24" height="12" rx="3"/><rect x="250" y="324" width="24" height="12" rx="3"/><rect x="292" y="324" width="24" height="12" rx="3"/></g>
      <g stroke="#2a2420" stroke-width="7"><path d="M118 270 h22 M117 296 h22 M151 272 h22 M152 300 h20 M251 272 h22 M252 300 h20 M287 268 h20 M290 296 h20"/></g>
      <path class="ztail" d="M98 186 C 76 196, 72 230, 80 250" stroke="#2a2420" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M80 248 l-6 18 l10 -4 l4 10 l4 -20 Z" fill="#2a2420"/>
      <path d="M258 156 C 266 118, 282 86, 304 58" stroke="#2a2420" stroke-width="16" fill="none" stroke-linecap="round"/>
      <path d="M258 156 C 266 118, 282 86, 304 58" stroke="#f4f0ea" stroke-width="16" fill="none" stroke-dasharray="6 8"/>
      <path d="M306 50 L 300 22 L 322 44 Z" fill="#f4f0ea" stroke="#2a2420" stroke-width="3" stroke-linejoin="round"/>
      <path d="M322 46 L 322 18 L 338 44 Z" fill="#f4f0ea" stroke="#2a2420" stroke-width="3" stroke-linejoin="round"/>
      <g clip-path="url(#${p}body)">
        <rect x="80" y="20" width="320" height="250" fill="url(#${p}w)"/>
        <g stroke="#26201c" stroke-width="12" fill="none" stroke-linecap="round">
          <path d="M120 150 C 112 180, 116 220, 128 254"/><path d="M148 146 C 140 180, 146 220, 156 256"/><path d="M178 146 C 170 182, 176 222, 186 256"/>
          <path d="M208 146 C 200 182, 206 222, 216 256"/><path d="M238 146 C 230 182, 236 222, 246 256"/>
          <path d="M262 160 C 280 170, 300 200, 296 254"/>
          <path d="M262 140 C 284 140, 306 146, 330 150"/><path d="M270 116 C 290 116, 310 122, 330 128"/><path d="M282 92 C 300 92, 318 98, 334 106"/>
          <path d="M296 70 C 312 70, 326 74, 340 82" stroke-width="9"/><path d="M314 52 C 326 54, 338 58, 350 66" stroke-width="8"/>
        </g>
        <ellipse cx="374" cy="126" rx="22" ry="18" fill="#3a3430"/>
      </g>
      <path d="${shape}" fill="none" stroke="#2a2420" stroke-width="2.5" opacity=".6"/>
      <ellipse cx="380" cy="122" rx="3" ry="4.5" fill="#1a1412"/>
      <path d="M362 138 C 368 142, 376 142, 382 138" stroke="#1a1412" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="338" cy="88" rx="8" ry="9" fill="#1a1412"/><circle cx="335" cy="85" r="2.8" fill="#fff"/>
      ${shine(p, 'hl', 190, 166, 60, 12, 0.45, -2)}
    </g>`; } };

  window.PICS = P;
  window.PICS_HELP = { shadow, shine, rg, lg };
})();
