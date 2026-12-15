// Twin Lanterns — five hand-built SVG scenes. Each scene is drawn twice from
// the same function: once plain (left picture) and once with every listed
// difference applied (right picture). Coordinates live in a 600x450 stage.

const R = (x, y, w, h, f, rx = 0, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${extra}/>`;
const C = (x, y, r, f, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${extra}/>`;
const E = (x, y, rx, ry, f, extra = '') =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${extra}/>`;
const P = (pts, f, extra = '') => `<polygon points="${pts}" fill="${f}" ${extra}/>`;
const L = (x1, y1, x2, y2, s, w = 3, extra = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const PATH = (d, f, extra = '') => `<path d="${d}" fill="${f}" ${extra}/>`;
const STROKE = (d, s, w = 3, extra = '') =>
  `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const T = (x, y, str, size, f, anchor = 'middle', weight = 700) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${f}" text-anchor="${anchor}" font-weight="${weight}" font-family="Georgia, serif">${str}</text>`;

// Deterministic scatter so both pictures share every speck of detail.
function scatter(seed, n, fn) {
  let s = seed >>> 0;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  let out = '';
  for (let i = 0; i < n; i++) out += fn(rnd, i);
  return out;
}
const grad = (p, id, stops, vertical = true) =>
  `<linearGradient id="${p}${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">` +
  stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('') +
  '</linearGradient>';
const cloud = (x, y, s, f = '#ffffff', op = 0.92) =>
  `<g opacity="${op}" fill="${f}">${E(x, y, 34 * s, 15 * s, f)}${E(x - 24 * s, y + 5 * s, 24 * s, 11 * s, f)}${E(x + 26 * s, y + 5 * s, 26 * s, 12 * s, f)}${E(x + 2 * s, y - 9 * s, 22 * s, 13 * s, f)}</g>`;
const bird = (x, y, s = 1, c = '#33566b') =>
  STROKE(`M ${x - 13 * s} ${y} Q ${x - 5 * s} ${y - 8 * s} ${x} ${y} Q ${x + 5 * s} ${y - 8 * s} ${x + 13 * s} ${y}`, c, 2.6 * s);
const pine = (x, y, h, dark = '#1e4d3a', lite = '#2c6e4f') => {
  const w = h * 0.42;
  return (
    R(x - 4, y - h * 0.16, 8, h * 0.16, '#5b3a26') +
    P(`${x - w / 2},${y - h * 0.12} ${x + w / 2},${y - h * 0.12} ${x},${y - h * 0.62}`, dark) +
    P(`${x - w * 0.4},${y - h * 0.42} ${x + w * 0.4},${y - h * 0.42} ${x},${y - h * 0.86}`, lite) +
    P(`${x - w * 0.28},${y - h * 0.68} ${x + w * 0.28},${y - h * 0.68} ${x},${y - h}`, dark)
  );
};
const cat = (x, y, s = 1, body = '#3c3a4a', patch = null) =>
  `<g transform="translate(${x} ${y}) scale(${s})">` +
  STROKE('M 16 2 Q 34 -4 30 -24', body, 7) +
  E(0, 0, 20, 13, body) +
  C(-16, -12, 11, body) +
  P('-25,-18 -22,-30 -14,-21', body) +
  P('-13,-21 -6,-30 -4,-18', body) +
  (patch ? E(4, -3, 9, 7, patch) : '') +
  C(-19, -13, 1.8, '#ffd166') + C(-12, -13, 1.8, '#ffd166') +
  R(-14, 8, 6, 9, body, 3) + R(8, 8, 6, 9, body, 3) +
  '</g>';
const lantern = (x, y, lit = true, c = '#ffcf6e') =>
  L(x, y - 16, x, y - 7, '#4a3b2c', 2) +
  R(x - 8, y - 7, 16, 20, lit ? c : '#8d99a6', 5) +
  R(x - 8, y - 7, 16, 4, '#4a3b2c', 2) +
  (lit ? C(x, y + 3, 15, c, 'opacity="0.28"') : '');

/* ------------------------------------------------------------------ */
/* Level 1 — Harbor Dawn                                               */
/* ------------------------------------------------------------------ */
function harbor(alt, p) {
  const sunC = alt ? '#ff7a59' : '#ffc94d';
  const sunR = alt ? 25 : 34;
  const stripe = alt ? '#1f8a8c' : '#e4572e';
  const sail = alt ? '#7c5cbf' : '#fff6e5';
  const flag = alt ? '#2e86de' : '#e4572e';
  const winLit = alt ? '#ffd166' : '#33566b';
  let s = `<defs>${grad(p, 'sky', [[0, '#ffe3b3'], [0.55, '#ffd0a0'], [1, '#ffb59a']])}${grad(p, 'sea', [[0, '#3d9db5'], [1, '#1d6f8e']])}</defs>`;
  s += R(0, 0, 600, 450, `url(#${p}sky)`);
  s += C(492, 78, sunR + 16, sunC, 'opacity="0.25"') + C(492, 78, sunR, sunC) + C(492, 78, sunR * 0.72, alt ? '#ffa07a' : '#ffe29a');
  s += cloud(120, 58, 0.9) + cloud(300, 42, 0.7, '#fff3e0') + cloud(405, 105, 0.55, '#fff3e0', 0.8);
  // gulls — one vanishes in the twin
  s += bird(180, 96, 0.9) + bird(340, 70, 0.7) + (alt ? '' : bird(250, 90, 1.05));
  s += bird(430, 140, 0.6) + bird(90, 130, 0.65);
  // distant hills + headland
  s += PATH('M0 252 Q120 196 250 238 T600 226 V450 H0 Z', '#7fae9b', 'opacity="0.55"');
  s += PATH('M0 268 Q170 224 330 256 T600 248 V450 H0 Z', '#5d947e', 'opacity="0.6"');
  // sea
  s += R(0, 262, 600, 188, `url(#${p}sea)`);
  s += scatter(41, 46, (r) => {
    const x = r() * 590, y = 272 + r() * 160, w = 12 + r() * 30;
    return STROKE(`M ${x} ${y} q ${w / 2} ${-4 - r() * 4} ${w} 0`, '#bfe9f2', 2.2, `opacity="${0.25 + r() * 0.45}"`);
  });
  // sun glitter path
  s += scatter(7, 22, (r) => R(462 + r() * 60, 270 + r() * 150, 8 + r() * 22, 3, '#ffd98a', 2, `opacity="${0.35 + r() * 0.5}"`));
  // lighthouse on rocks
  s += P('38,300 150,300 132,268 58,268', '#6b7c8c') + P('58,268 132,268 118,250 72,250', '#8296a8');
  s += P('76,252 114,252 108,150 82,150', '#fff6e5');
  s += P('79,226 111,226 109,198 81,198', stripe) + P('82,176 108,176 107,152 83,152', stripe);
  s += R(88, 232, 14, 20, '#33566b', 6) + R(89, 186, 12, 14, '#ffd166', 3);
  s += R(78, 138, 34, 14, '#33566b', 3) + R(86, 118, 18, 20, '#ffe9a8', 2) + P('80,118 110,118 95,100', '#e4572e');
  s += PATH('M104 128 L196 104 L196 152 Z', '#ffe9a8', 'opacity="0.35"');
  // cottages along the quay
  const cottage = (x, w, wall, roof) =>
    R(x, 252, w, 52, wall) + P(`${x - 6},252 ${x + w + 6},252 ${x + w / 2},222`, roof) +
    R(x + w / 2 - 8, 276, 16, 28, '#5b3a26', 2) + C(x + w / 2 + 4, 291, 2, '#ffd166');
  s += cottage(168, 62, '#fff1d6', '#c6503c') + cottage(238, 54, '#ffe0c2', '#8c5a3c') + cottage(452, 66, '#e8f3ee', '#2c6e6a');
  s += R(182, 262, 14, 14, '#33566b', 2) + R(206, 262, 14, 14, '#33566b', 2);
  s += R(250, 262, 13, 13, '#33566b', 2) + R(466, 262, 14, 14, '#33566b', 2) + R(492, 262, 14, 14, '#33566b', 2);
  // the cottage window that lights up (diff) + roof flag (diff)
  s += R(145, 294, 15, 16, winLit, 2) + L(152, 294, 152, 310, '#5b3a26', 2);
  s += R(132, 282, 42, 34, '#f7e7c8') + P('126,282 180,282 153,258', '#a34a3a');
  s += R(145, 294, 15, 16, winLit, 2) + L(152, 294, 152, 310, '#5b3a26', 2) + R(145, 294, 15, 16, 'none', 2, 'stroke="#5b3a26" stroke-width="2"');
  s += L(208, 224, 208, 150, '#5b3a26', 3) + P(`208,150 238,158 208,168`, flag);
  s += L(208, 168, 238, 158, '#5b3a26', 1.4);
  // quay + dock
  s += R(0, 304, 600, 26, '#9a7b5f') + scatter(3, 26, (r) => L(r() * 600, 306, r() * 600, 328, '#7d6249', 2, 'opacity="0.5"'));
  s += R(330, 356, 270, 14, '#8a6a4c') + scatter(9, 9, (r, i) => R(344 + i * 30, 370, 10, 42, '#6f543c'));
  s += scatter(11, 12, (r, i) => L(336 + i * 22, 356, 336 + i * 22, 370, '#6f543c', 2));
  // big sailboat (sail colour is a diff)
  s += L(330, 356, 330, 222, '#5b3a26', 5);
  s += P(`336,228 336,330 398,330`, sail) + P(`324,240 324,330 272,330`, alt ? '#ffe9a8' : '#f2e3c6');
  s += STROKE('M336 250 Q366 282 392 322', alt ? '#5a3f9e' : '#e0c9a0', 3);
  s += P('258,332 410,332 386,360 282,360', '#b5502f') + R(258, 332, 152, 8, '#8c3b21');
  s += C(306, 346, 6, '#ffe9a8') + C(334, 346, 6, '#ffe9a8') + C(362, 346, 6, '#ffe9a8');
  s += P('330,222 356,229 330,238', '#ffd166');
  // little rowing boat + buoys
  s += P('150,368 226,368 208,388 168,388', '#2c6e6a') + L(188, 368, 188, 340, '#5b3a26', 3) + P('191,342 191,364 214,364', '#fff6e5');
  s += C(96, 392, 10, '#e4572e') + R(88, 388, 16, 6, '#fff6e5') + C(548, 420, 9, '#ffd166') + R(541, 416, 14, 5, '#e4572e');
  // crates, barrels (middle barrel vanishes), cat, lanterns
  s += R(24, 330, 34, 34, '#b98a5a', 3) + R(30, 302, 28, 28, '#caa06c', 3) + L(24, 347, 58, 347, '#8a6a4c', 3);
  const barrel = (x) => E(x, 338, 15, 5, '#a97c50') + R(x - 15, 338, 30, 34, '#b98a5a') + E(x, 372, 15, 5, '#8a6a4c') + L(x - 15, 350, x + 15, 350, '#6f543c', 3) + L(x - 15, 362, x + 15, 362, '#6f543c', 3);
  s += barrel(486) + (alt ? '' : barrel(520)) + barrel(554);
  s += cat(432, 344, 0.95, '#e08a3c');
  s += lantern(120, 330) + lantern(300, 330) + lantern(585, 330);
  s += scatter(23, 16, (r) => C(20 + r() * 560, 404 + r() * 36, 1.6 + r() * 2, '#dff6fb', `opacity="${0.3 + r() * 0.5}"`));
  return s;
}

/* ------------------------------------------------------------------ */
/* Level 2 — Market Lane                                               */
/* ------------------------------------------------------------------ */
function market(alt, p) {
  const awning = alt ? '#f2994a' : '#1f8a8c';
  const fruit = alt ? '#7fb069' : '#d64541';
  const umbrella = alt ? '#7c5cbf' : '#e4572e';
  const blooms = alt ? '#ffd166' : '#ef7aa8';
  const signC = alt ? '#2c6e6a' : '#b5502f';
  let s = `<defs>${grad(p, 'sky', [[0, '#bfe6f2'], [1, '#eaf7ee']])}${grad(p, 'street', [[0, '#d9c3a3'], [1, '#b99b74']])}</defs>`;
  s += R(0, 0, 600, 450, `url(#${p}sky)`);
  s += cloud(96, 46, 0.75) + cloud(500, 40, 0.65) + bird(180, 66, 0.7, '#5b7d8c') + bird(420, 84, 0.6, '#5b7d8c');
  // clock tower (hands are a diff)
  s += R(272, 58, 56, 196, '#e8d5b5') + P('262,58 338,58 300,14', '#b5502f') + L(300, 14, 300, 2, '#5b3a26', 3) + P('300,2 320,7 300,13', '#ffd166');
  s += C(300, 96, 25, '#fffaf0') + C(300, 96, 25, 'none', 'stroke="#8c5a3c" stroke-width="4"');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    s += C(300 + Math.sin(a) * 19, 96 - Math.cos(a) * 19, 1.8, '#8c5a3c');
  }
  s += alt
    ? L(300, 96, 300, 78, '#33566b', 4) + L(300, 96, 314, 104, '#33566b', 3)
    : L(300, 96, 288, 84, '#33566b', 4) + L(300, 96, 315, 92, '#33566b', 3);
  s += C(300, 96, 3.4, '#b5502f') + R(288, 150, 24, 34, '#33566b', 10) + R(288, 206, 24, 34, '#33566b', 10);
  // buildings
  const building = (x, w, wall, roof, rows) => {
    let b = R(x, 120, w, 196, wall) + P(`${x - 8},120 ${x + w + 8},120 ${x + w / 2},84`, roof);
    for (let rI = 0; rI < rows; rI++)
      for (let cI = 0; cI < Math.floor(w / 42); cI++) {
        const wx = x + 14 + cI * 42, wy = 140 + rI * 52;
        b += R(wx, wy, 24, 32, '#bfe0ea', 3) + L(wx + 12, wy, wx + 12, wy + 32, '#8c5a3c', 2) +
             R(wx - 3, wy + 32, 30, 6, '#8c5a3c', 2) + C(wx + 6, wy + 30, 4, '#ef7aa8') + C(wx + 17, wy + 29, 4, '#ffd166');
      }
    return b;
  };
  s += building(6, 150, '#f7e3c2', '#c6503c', 2) + building(160, 104, '#e3efe0', '#2c6e6a', 2);
  s += building(336, 104, '#fde8d8', '#8c5a3c', 2) + building(446, 148, '#e8ecf7', '#5a6fa8', 2);
  // street
  s += R(0, 316, 600, 134, `url(#${p}street)`);
  s += scatter(31, 60, (r) => E(r() * 600, 326 + r() * 116, 12 + r() * 16, 4 + r() * 4, '#a98a64', `opacity="${0.25 + r() * 0.4}"`));
  s += P('210,450 390,450 340,316 260,316', '#cbb28c', 'opacity="0.7"');
  // hanging sign (colour + glyph is a diff)
  s += L(52, 128, 52, 150, '#4a3b2c', 3) + L(52, 140, 96, 140, '#4a3b2c', 3) + L(88, 140, 88, 150, '#4a3b2c', 2);
  s += R(62, 150, 52, 40, signC, 8) + (alt
    ? PATH('M72 170 Q88 156 104 170 Q88 184 72 170 Z M104 170 L112 160 L112 180 Z', '#fff6e5') + C(82, 167, 2.4, signC)
    : E(88, 172, 15, 9, '#f2c879') + STROKE('M78 166 l5 5 M88 164 l5 5 M98 166 l5 5', '#b5502f', 2.4));
  // lantern strings (one lantern vanishes)
  const string = (x1, y1, x2, y2, n, skip = -1) => {
    let out = STROKE(`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${Math.max(y1, y2) + 34} ${x2} ${y2}`, '#4a3b2c', 2.2);
    for (let i = 0; i < n; i++) {
      if (i === skip) continue;
      const t = (i + 0.5) / n;
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + 34) + t * t * y2;
      out += lantern(x, y + 18, true, ['#ffcf6e', '#ffb3a0', '#a8e0c8', '#ffd9ec'][i % 4]);
    }
    return out;
  };
  s += string(30, 118, 300, 104, 6, alt ? 3 : -1) + string(300, 104, 575, 118, 6);
  // left stall — awning colour + fruit colour are diffs
  const stall = (x, awn, goods) => {
    let out = R(x, 300, 150, 12, '#8a6a4c') + R(x + 6, 312, 10, 66, '#6f543c') + R(x + 134, 312, 10, 66, '#6f543c');
    out += L(x + 10, 300, x + 10, 232, '#6f543c', 5) + L(x + 140, 300, x + 140, 232, '#6f543c', 5);
    for (let i = 0; i < 6; i++) out += P(`${x - 6 + i * 27},238 ${x + 21 + i * 27},238 ${x + 14 + i * 27},212 ${x + i * 27},212`, i % 2 ? '#fff6e5' : awn);
    out += goods;
    return out;
  };
  const crate = (x, y, c1, c2) => {
    let out = R(x, y, 56, 30, '#b98a5a', 3) + L(x, y + 10, x + 56, y + 10, '#8a6a4c', 2.4) + L(x, y + 20, x + 56, y + 20, '#8a6a4c', 2.4);
    for (let i = 0; i < 5; i++) out += C(x + 9 + i * 10, y - 2, 7, i % 2 ? c2 : c1) + L(x + 9 + i * 10, y - 9, x + 11 + i * 10, y - 13, '#2c6e4f', 2);
    for (let i = 0; i < 4; i++) out += C(x + 14 + i * 10, y - 12, 6.4, i % 2 ? c1 : c2);
    return out;
  };
  s += stall(38, awning, crate(52, 300, fruit, alt ? '#a8c686' : '#ef7a6e') + crate(118, 300, '#f2994a', '#ffd166'));
  s += R(66, 344, 44, 34, '#a97c50', 3) + crate(118, 348, '#7fb069', '#a8c686');
  // right stall — umbrella colour + flower colour are diffs
  s += stall(412, '#b5502f', crate(426, 300, '#ffd166', '#f2994a') + crate(492, 300, '#ef7aa8', '#c77bb5'));
  s += L(455, 300, 455, 196, '#6f543c', 4) + PATH('M398 214 Q455 158 512 214 Q484 198 455 214 Q426 198 398 214 Z', umbrella);
  s += STROKE('M455 178 L455 214 M426 192 Q440 204 455 214 M484 192 Q470 204 455 214', '#00000033', 2.4);
  const pot = (x, y, c) => P(`${x - 13},${y} ${x + 13},${y} ${x + 9},${y + 24} ${x - 9},${y + 24}`, '#b5502f') +
    scatter(x, 7, (r) => C(x - 12 + r() * 24, y - 6 - r() * 14, 5, c) + C(x - 12 + r() * 24, y - 4 - r() * 10, 3.4, '#2c6e4f'));
  s += pot(420, 352, blooms) + pot(262, 366, '#ef7aa8') + pot(340, 366, '#ffd166');
  // bicycle, barrels, cat (cat vanishes), shoppers
  s += C(520, 404, 17, 'none', 'stroke="#33566b" stroke-width="3.4"') + C(566, 404, 17, 'none', 'stroke="#33566b" stroke-width="3.4"');
  s += STROKE('M520 404 L540 372 L566 404 L534 404 L546 372 M540 372 L556 368', '#33566b', 3.4) + R(548, 356, 24, 16, '#b98a5a', 3) + C(556, 354, 5, '#ef7aa8') + C(566, 352, 5, '#ffd166');
  s += E(228, 392, 15, 5, '#a97c50') + R(213, 392, 30, 32, '#b98a5a') + L(213, 404, 243, 404, '#6f543c', 3);
  if (!alt) s += cat(470, 404, 1.0, '#3c3a4a');
  const person = (x, y, coat, hat) =>
    C(x, y - 44, 9, '#f2c39b') + PATH(`M ${x - 7} ${y - 52} A 9 9 0 0 1 ${x + 7} ${y - 52} Z`, hat) +
    P(`${x - 11},${y} ${x + 11},${y} ${x + 7},${y - 36} ${x - 7},${y - 36}`, coat) +
    R(x - 9, y, 6, 16, '#4a3b2c', 3) + R(x + 3, y, 6, 16, '#4a3b2c', 3) + R(x + 10, y - 26, 13, 16, '#caa06c', 3);
  s += person(300, 398, '#2c6e6a', '#ffd166') + person(356, 412, '#b5502f', '#33566b');
  s += scatter(53, 24, (r) => C(r() * 600, 330 + r() * 110, 1.8, '#8a6a4c', `opacity="${0.3 + r() * 0.4}"`));
  return s;
}

/* ------------------------------------------------------------------ */
/* Level 3 — Forest Camp                                               */
/* ------------------------------------------------------------------ */
function forest(alt, p) {
  const tentC = alt ? '#2e86de' : '#e08a3c';
  const flame = alt ? '#7c5cbf' : '#f2994a';
  const pack = alt ? '#d64541' : '#2c6e6a';
  let s = `<defs>${grad(p, 'sky', [[0, '#1d2b53'], [0.6, '#3a4a7a'], [1, '#7a6a8c']])}${grad(p, 'ground', [[0, '#2c5a44'], [1, '#173d2c']])}</defs>`;
  s += R(0, 0, 600, 450, `url(#${p}sky)`);
  s += scatter(97, 90, (r) => C(r() * 600, r() * 230, 0.9 + r() * 1.6, '#fff6d8', `opacity="${0.35 + r() * 0.65}"`));
  // moon — crescent becomes full
  s += C(510, 70, 30, '#ffe9a8', 'opacity="0.22"') + C(510, 70, 22, '#ffedb5');
  if (!alt) s += C(522, 62, 19, '#26355e');
  else s += C(502, 64, 4, '#ecd28f') + C(518, 78, 3, '#ecd28f') + C(512, 58, 2.4, '#ecd28f');
  s += cloud(150, 52, 0.7, '#4a5a8c', 0.75) + cloud(360, 84, 0.55, '#4a5a8c', 0.65);
  // far ridge + pine layers
  s += PATH('M0 250 Q140 196 300 232 T600 214 V450 H0 Z', '#274a5e');
  for (let i = 0; i < 9; i++) s += pine(24 + i * 70, 268, 92 + (i % 3) * 22, '#1c4034', '#26543f');
  s += R(0, 262, 600, 188, `url(#${p}ground)`);
  s += PATH('M250 450 Q300 380 292 330 Q330 386 392 450 Z', '#8a7355', 'opacity="0.55"');
  s += scatter(61, 70, (r) => {
    const x = r() * 600, y = 286 + r() * 156;
    return STROKE(`M ${x} ${y} q 2 -8 5 -11 M ${x + 5} ${y} q 0 -9 -3 -13`, '#3f8a5f', 2, `opacity="${0.4 + r() * 0.5}"`);
  });
  s += scatter(67, 26, (r) => C(20 + r() * 560, 280 + r() * 150, 1.8, '#ffe98a', `opacity="${0.35 + r() * 0.6}"`)); // fireflies
  // framing pines
  s += pine(34, 330, 240) + pine(78, 356, 180, '#173d2c', '#20503a') + pine(566, 340, 226) + pine(528, 366, 160, '#173d2c', '#20503a');
  // owl on a branch (vanishes)
  s += STROKE('M18 176 Q76 156 138 168', '#5b3a26', 9) + STROKE('M96 164 Q116 146 138 146', '#5b3a26', 5);
  if (!alt) {
    s += E(118, 140, 17, 21, '#8a6a4c') + E(118, 148, 11, 13, '#e8d5b5');
    s += C(111, 132, 6.4, '#fff6e5') + C(125, 132, 6.4, '#fff6e5') + C(111, 132, 3, '#2b2b3a') + C(125, 132, 3, '#2b2b3a');
    s += P('114,140 122,140 118,146', '#f2994a') + P('103,122 108,112 114,121', '#8a6a4c') + P('122,121 129,112 133,122', '#8a6a4c');
    s += STROKE('M104 138 Q96 154 104 166 M132 138 Q140 154 132 166', '#6f543c', 4);
  }
  // tent (canvas colour is a diff)
  s += P('128,356 302,356 215,238', tentC) + P('215,238 302,356 246,356', alt ? '#1f6fb8' : '#c9732f');
  s += P('186,356 244,356 215,282', '#3a2c22') + P('215,282 244,356 228,356', '#57402e');
  s += L(215, 238, 215, 222, '#5b3a26', 3) + P('215,222 238,228 215,235', '#ffd166');
  s += STROKE('M140 348 L112 372 M292 348 L320 372', '#e8d5b5', 2.4) + C(112, 372, 3, '#e8d5b5') + C(320, 372, 3, '#e8d5b5');
  s += lantern(160, 330) ;
  // campfire (flame colour is a diff)
  s += E(338, 382, 46, 13, '#4a3b2c');
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI; s += E(338 + Math.cos(a) * 42, 380 - Math.sin(a) * 6, 9, 6, '#7d8a96'); }
  s += `<g transform="rotate(-18 338 372)">${R(306, 366, 64, 11, '#6f543c', 5)}</g><g transform="rotate(16 338 372)">${R(306, 366, 64, 11, '#8a6a4c', 5)}</g>`;
  s += PATH(`M338 316 Q362 344 352 368 Q346 380 338 380 Q330 380 324 368 Q314 344 338 316 Z`, flame);
  s += PATH(`M338 338 Q350 354 344 368 Q338 376 332 368 Q326 354 338 338 Z`, alt ? '#b39ddb' : '#ffd166');
  s += C(338, 352, 34, flame, 'opacity="0.18"');
  s += scatter(71, 12, (r) => C(322 + r() * 34, 300 - r() * 44, 1.8, '#ffcf6e', `opacity="${0.4 + r() * 0.6}"`));
  // log seats, mug, guitar
  s += R(258, 392, 74, 18, '#8a6a4c', 8) + E(258, 401, 8, 9, '#caa06c') + R(372, 392, 66, 18, '#8a6a4c', 8) + E(438, 401, 8, 9, '#caa06c');
  s += R(286, 378, 14, 14, '#d64541', 3) + STROKE('M300 382 q10 3 0 8', '#d64541', 3);
  s += `<g transform="rotate(24 420 352)">${E(420, 360, 17, 21, '#c98a4b')}${C(420, 354, 7, '#5b3a26')}${R(415, 312, 9, 34, '#8a6a4c', 3)}</g>`;
  // backpack (colour is a diff)
  s += R(116, 358, 44, 52, pack, 14) + R(126, 380, 24, 22, alt ? '#a83232' : '#1f524c', 8) + STROKE('M128 360 Q138 344 148 360', pack, 5) + R(124, 352, 28, 12, '#ffd166', 6);
  // hanging lantern on a post (goes dark)
  s += L(398, 344, 398, 272, '#5b3a26', 6) + L(398, 272, 424, 272, '#5b3a26', 5);
  s += lantern(418, 296, !alt);
  // mushrooms (the tall red one vanishes)
  const shroom = (x, y, s2, cap) => R(x - 4 * s2, y - 14 * s2, 8 * s2, 14 * s2, '#f2e3c6', 3) +
    PATH(`M ${x - 15 * s2} ${y - 12 * s2} A ${15 * s2} ${13 * s2} 0 0 1 ${x + 15 * s2} ${y - 12 * s2} Z`, cap) +
    C(x - 6 * s2, y - 19 * s2, 2.6 * s2, '#fff6e5') + C(x + 5 * s2, y - 22 * s2, 2 * s2, '#fff6e5');
  if (!alt) s += shroom(458, 404, 1.25, '#d64541');
  s += shroom(428, 412, 0.8, '#e08a3c') + shroom(492, 416, 0.65, '#d64541') + shroom(70, 424, 0.9, '#e08a3c');
  // deer at the treeline (antlers vanish)
  s += E(502, 308, 34, 20, '#9a6a44') + L(478, 292, 462, 262, '#9a6a44', 13) + E(456, 256, 15, 10, '#a97c50');
  s += P('446,248 438,234 452,242', '#9a6a44') + C(450, 254, 2.6, '#2b2b3a') + C(443, 260, 3, '#5b3a26');
  if (!alt) s += STROKE('M458 244 Q450 222 436 214 M448 230 L436 228 M452 222 L444 210 M466 246 Q466 222 478 210 M466 230 L478 226', '#e8d5b5', 3.4);
  s += L(482, 324, 478, 366, '#8a5f3c', 7) + L(496, 326, 496, 366, '#8a5f3c', 7) + L(518, 326, 522, 366, '#8a5f3c', 7) + L(530, 322, 538, 362, '#8a5f3c', 7);
  s += STROKE('M536 296 Q548 306 544 320', '#9a6a44', 6) + C(492, 300, 4, '#e8d5b5', 'opacity="0.7"') + C(512, 312, 3.4, '#e8d5b5', 'opacity="0.7"');
  // bushes + rocks
  s += E(90, 392, 42, 20, '#20503a') + E(560, 404, 46, 22, '#20503a') + E(180, 428, 52, 18, '#1c4632');
  s += scatter(83, 18, (r) => C(50 + r() * 500, 386 + r() * 44, 2.4, ['#ef7aa8', '#ffd166', '#fff6e5'][Math.floor(r() * 3)]));
  return s;
}

/* ------------------------------------------------------------------ */
/* Level 4 — Cozy Kitchen                                              */
/* ------------------------------------------------------------------ */
function kitchen(alt, p) {
  const curtain = alt ? '#2e86de' : '#e4572e';
  const shade = alt ? '#7c5cbf' : '#e08a3c';
  const jarFill = alt ? '#7fb069' : '#d64541';
  const kettleC = alt ? '#2e86de' : '#d64541';
  const blooms = alt ? '#ef7aa8' : '#ffd166';
  let s = `<defs>${grad(p, 'wall', [[0, '#fdeed3'], [1, '#f7ddba']])}${grad(p, 'floor', [[0, '#c99a68'], [1, '#a97c50']])}</defs>`;
  s += R(0, 0, 600, 450, `url(#${p}wall)`);
  s += scatter(13, 8, (r, i) => L(0, 44 + i * 36, 600, 44 + i * 36, '#eed3ac', 2));
  s += R(0, 352, 600, 98, `url(#${p}floor)`);
  s += scatter(17, 10, (r, i) => L(i * 68, 352, i * 68 - 26, 450, '#8a6a4c', 2.4, 'opacity="0.6"'));
  // window with curtains (curtain colour is a diff)
  s += R(66, 62, 168, 162, '#8c5a3c', 6) + R(76, 72, 148, 142, '#bfe6f2');
  s += C(196, 102, 17, '#ffd166') + cloud(118, 104, 0.5) + PATH('M76 214 Q130 168 178 196 T224 188 V214 H76 Z', '#7fb069');
  s += pine(104, 214, 62, '#2c6e4f', '#3f8a5f') + pine(206, 214, 48, '#2c6e4f', '#3f8a5f');
  s += L(150, 72, 150, 214, '#8c5a3c', 6) + L(76, 143, 224, 143, '#8c5a3c', 6);
  s += PATH(`M66 56 Q96 66 92 130 Q88 196 70 232 L52 232 Q60 140 52 56 Z`, curtain);
  s += PATH(`M234 56 Q204 66 208 130 Q212 196 230 232 L248 232 Q240 140 248 56 Z`, curtain);
  s += L(44, 52, 256, 52, '#8c5a3c', 6) + C(44, 52, 6, '#b5502f') + C(256, 52, 6, '#b5502f');
  s += R(58, 224, 184, 10, '#a97c50', 3);
  // pendant lamp (shade colour is a diff)
  s += L(300, 0, 300, 40, '#4a3b2c', 3) + P('272,72 328,72 312,40 288,40', shade) + C(300, 78, 9, '#ffe9a8') + C(300, 82, 26, '#ffe9a8', 'opacity="0.3"');
  // shelves with jars & plates (one jar's contents change colour)
  const shelf = (y) => R(258, y, 172, 9, '#a97c50', 3) + P(`272,${y + 9} 286,${y + 9} 272,${y + 26}`, '#8a6a4c') + P(`402,${y + 9} 416,${y + 9} 416,${y + 26}`, '#8a6a4c');
  const jar = (x, y, fill, h = 34) => R(x, y - h, 24, h, '#eaf4f6', 5) + R(x + 3, y - h + 12, 18, h - 15, fill, 4) + R(x + 2, y - h - 6, 20, 8, '#b5502f', 3);
  s += shelf(150) + jar(268, 150, '#f2994a') + jar(300, 150, '#7fb069', 28) + jar(320, 150, jarFill, 38) + jar(352, 150, '#ffd166', 30);
  s += C(398, 132, 17, '#fffaf0') + C(398, 132, 11, '#f2e3c6') + C(420, 136, 13, '#fffaf0') + C(420, 136, 8, '#f2e3c6');
  s += shelf(216) + jar(270, 216, '#c77bb5', 30) + jar(302, 216, '#f2c879', 36);
  s += R(338, 182, 34, 34, '#2c6e6a', 4) + T(355, 205, 'TEA', 13, '#fff6e5') + R(380, 188, 28, 28, '#b5502f', 4) + T(394, 207, 'JAM', 11, '#fff6e5');
  // wall clock (hands are a diff)
  s += C(472, 92, 30, '#fffaf0') + C(472, 92, 30, 'none', 'stroke="#8c5a3c" stroke-width="6"');
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s += C(472 + Math.sin(a) * 22, 92 - Math.cos(a) * 22, 2, '#8c5a3c'); }
  s += alt ? L(472, 92, 472, 72, '#33566b', 4) + L(472, 92, 488, 100, '#33566b', 3)
           : L(472, 92, 458, 80, '#33566b', 4) + L(472, 92, 490, 88, '#33566b', 3);
  s += C(472, 92, 3.6, '#b5502f');
  // hanging pans
  s += L(258, 238, 430, 238, '#8c5a3c', 4);
  const pan = (x, r, c) => L(x, 238, x, 252, '#4a3b2c', 3) + C(x, 252 + r, r, c) + C(x, 252 + r, r - 6, '#5a6a76');
  s += pan(286, 17, '#8d99a6') + pan(336, 14, '#b5502f') + pan(382, 18, '#8d99a6') + pan(420, 12, '#e08a3c');
  // fridge (a star magnet vanishes)
  s += R(498, 140, 78, 212, '#cfe3e8', 10) + L(498, 208, 576, 208, '#9db8c0', 4) + R(506, 222, 6, 44, '#8d99a6', 3) + R(506, 160, 6, 34, '#8d99a6', 3);
  s += R(522, 156, 38, 44, '#fffaf0', 3) + scatter(19, 4, (r, i) => L(528, 166 + i * 9, 552, 166 + i * 9, '#c9b896', 2.4));
  s += C(518, 216, 6, '#d64541') + C(556, 236, 6, '#2e86de') + C(524, 262, 6, '#7fb069');
  if (!alt) s += PATH('M545 186 l3.4 7 7.6 1 -5.5 5.3 1.3 7.5 -6.8 -3.6 -6.8 3.6 1.3 -7.5 -5.5 -5.3 7.6 -1 Z', '#ffd166');
  // counter, cabinets, stove + kettle (kettle colour is a diff)
  s += R(36, 300, 452, 16, '#8a6a4c', 4) + R(44, 316, 436, 62, '#7fa8a0');
  for (let i = 0; i < 5; i++) s += R(56 + i * 88, 326, 72, 42, '#6b948c', 5) + C(92 + i * 88, 347, 4, '#ffd166');
  s += R(196, 282, 104, 18, '#3c3a4a', 4) + C(222, 291, 11, '#23232f') + C(262, 291, 13, '#23232f') + C(222, 291, 6, '#e4572e', 'opacity="0.8"');
  s += PATH('M226 282 Q224 248 248 246 Q272 248 270 282 Z', kettleC) + STROKE('M232 252 Q248 232 264 252', '#3c3a4a', 5);
  s += PATH('M270 262 L290 248 L294 258 L274 274 Z', kettleC) + C(248, 244, 5, '#3c3a4a');
  // sink + faucet, chopping board, fruit bowl
  s += R(330, 288, 76, 12, '#b9ccd2', 5) + STROKE('M368 288 L368 258 Q368 246 384 248', '#8d99a6', 6);
  s += R(96, 272, 52, 28, '#e8c898', 6) + E(122, 282, 17, 10, '#f2c879') + STROKE('M112 276 l6 7 M124 274 l6 7', '#b5502f', 2.6);
  s += PATH('M404 300 A24 13 0 0 0 452 300 Z', '#b5502f') + C(418, 290, 8, '#f2994a') + C(434, 286, 8, '#d64541');
  // plant on the counter (bloom colour is a diff)
  s += P('448,300 480,300 474,272 454,272', '#2c6e6a') ;
  s += scatter(29, 9, (r) => { const x = 446 + r() * 36, y = 246 + r() * 24; return C(x, y, 6, blooms) + C(x, y, 2.4, '#fff6e5'); });
  s += scatter(37, 8, (r) => E(448 + r() * 32, 258 + r() * 16, 7, 4, '#3f8a5f', `transform="rotate(${r() * 70 - 35} 464 266)"`));
  // table with cake (cherries vanish), teapot, cups
  s += E(300, 416, 150, 20, '#b5502f', 'opacity="0.25"');
  s += R(196, 356, 208, 14, '#a97c50', 5) + R(212, 370, 12, 58, '#8a6a4c') + R(376, 370, 12, 58, '#8a6a4c');
  s += R(188, 344, 224, 14, '#fff6e5', 6) + scatter(43, 10, (r, i) => C(204 + i * 21, 351, 3.4, '#ef7aa8'));
  s += E(368, 344, 44, 9, '#e8eef2') + R(334, 318, 68, 26, '#f7c8d8', 6) + R(342, 296, 52, 24, '#fff1f6', 6);
  s += PATH('M334 324 q8 10 17 0 q8 10 17 0 q8 10 17 0 q8 10 17 0 q8 10 17 0', '#ef7aa8');
  if (!alt) s += C(352, 290, 7, '#d64541') + C(368, 286, 7.6, '#d64541') + C(384, 290, 7, '#d64541') + STROKE('M368 280 q4 -8 10 -10', '#2c6e4f', 2.6);
  s += E(252, 330, 26, 19, '#2c6e6a') + PATH('M276 322 L296 312 L298 322 L278 334 Z', '#2c6e6a') + STROKE('M228 322 Q212 330 228 342', '#2c6e6a', 6) + C(252, 308, 6, '#ffd166');
  s += R(292, 332, 20, 14, '#fffaf0', 4) + STROKE('M312 336 q9 3 0 8', '#c9b896', 3) + E(302, 330, 9, 3, '#8a5a3c');
  // rug + cat (a cream patch appears)
  s += E(130, 414, 96, 26, '#c6503c') + E(130, 414, 74, 18, '#e8a87c') + E(130, 414, 50, 11, '#c6503c');
  s += cat(118, 402, 1.15, '#5a5a6e', alt ? '#f2e3c6' : null);
  s += E(486, 424, 40, 12, '#8a6a4c', 'opacity="0.5"') + R(462, 398, 48, 26, '#b98a5a', 4) + C(474, 396, 8, '#f2994a') + C(492, 394, 8, '#d64541');
  return s;
}

/* ------------------------------------------------------------------ */
/* Level 5 — Night Fair                                                */
/* ------------------------------------------------------------------ */
function fair(alt, p) {
  const cabin = alt ? '#2e86de' : '#e4572e';
  const hub = alt ? '#ef7aa8' : '#ffd166';
  const balloon = alt ? '#7fb069' : '#c77bb5';
  const awning = alt ? '#2c6e6a' : '#b5502f';
  const horse = alt ? '#ffd166' : '#f2f2f7';
  const signC = alt ? '#7c5cbf' : '#e08a3c';
  const flagC = alt ? '#2e86de' : '#ffd166';
  let s = `<defs>${grad(p, 'sky', [[0, '#141b3d'], [0.65, '#2c2a5e'], [1, '#5e3a6e']])}${grad(p, 'ground', [[0, '#3a3260'], [1, '#241f42']])}</defs>`;
  s += R(0, 0, 600, 450, `url(#${p}sky)`);
  s += scatter(101, 110, (r) => C(r() * 600, r() * 260, 0.8 + r() * 1.7, '#fff6d8', `opacity="${0.3 + r() * 0.7}"`));
  if (!alt) s += PATH('M66 52 l3 8 8 1 -6 5.6 1.6 8.4 -6.6 -4 -6.6 4 1.6 -8.4 -6 -5.6 8 -1 Z', '#ffe98a');
  // moon — crescent becomes full
  s += C(545, 54, 24, '#ffe9a8', 'opacity="0.2"') + C(545, 54, 17, '#ffedb5');
  if (!alt) s += C(555, 47, 14.5, '#1a2148');
  s += cloud(420, 66, 0.55, '#3a3a6e', 0.8) + cloud(120, 120, 0.5, '#3a3a6e', 0.6);
  s += PATH('M0 330 Q160 292 330 318 T600 306 V450 H0 Z', `url(#${p}ground)`);
  // ferris wheel (top cabin + hub colours are diffs)
  const cx = 185, cy = 202, rad = 118;
  s += L(cx, cy, cx - 74, 368, '#8d99c9', 9) + L(cx, cy, cx + 74, 368, '#8d99c9', 9) + L(cx - 52, 316, cx + 52, 316, '#8d99c9', 6);
  s += C(cx, cy, rad, 'none', 'stroke="#a8b4e0" stroke-width="5"') + C(cx, cy, rad - 26, 'none', 'stroke="#6e7ab5" stroke-width="3"');
  const cabinCols = ['#ffd166', '#7fb069', '#ef7aa8', '#2e86de', '#f2994a', '#c77bb5', '#2c9e8c', '#e4572e'];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
    s += L(cx, cy, x, y, '#6e7ab5', 3);
    const col = i === 0 ? cabin : cabinCols[i];
    s += L(x, y, x, y + 10, '#a8b4e0', 3) + P(`${x - 17},${y + 24} ${x + 17},${y + 24} ${x},${y + 8}`, col) +
         R(x - 14, y + 24, 28, 20, col, 5) + R(x - 9, y + 28, 18, 11, '#ffe9a8', 3);
  }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    s += C(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, 3.2, ['#ffd166', '#ef7aa8', '#7fe0d4'][i % 3]);
  }
  s += C(cx, cy, 17, hub) + C(cx, cy, 9, '#fff6e5') + PATH(`M${cx} ${cy - 13} l3.4 7 7.6 1 -5.5 5.3 1.3 7.5 -6.8 -3.6 -6.8 3.6 1.3 -7.5 -5.5 -5.3 7.6 -1 Z`, '#b5502f');
  // carousel (lead horse colour is a diff)
  s += P('372,238 572,238 472,168', '#b5502f');
  for (let i = 0; i < 6; i++) s += P(`${372 + i * 33},238 ${405 + i * 33},238 472,168`, i % 2 ? '#fff1d6' : '#b5502f', 'opacity="0.92"');
  s += L(472, 168, 472, 146, '#ffd166', 4) + C(472, 142, 6, '#ffd166');
  s += R(382, 238, 180, 10, '#8c3b21') + scatter(103, 12, (r, i) => C(392 + i * 15, 243, 3.4, ['#ffd166', '#7fe0d4', '#ef7aa8'][i % 3]));
  s += R(464, 248, 16, 104, '#caa06c') + E(472, 356, 108, 16, '#5e3a6e') + E(472, 350, 108, 15, '#7c4a8c');
  const carouselHorse = (x, y, col, mane) =>
    L(x, 248, x, 352, '#ffd166', 4) +
    E(x, y, 30, 15, col) + PATH(`M ${x + 20} ${y - 8} L ${x + 38} ${y - 30} L ${x + 48} ${y - 22} L ${x + 34} ${y + 2} Z`, col) +
    PATH(`M ${x + 22} ${y - 26} Q ${x + 8} ${y - 6} ${x + 16} ${y + 6} L ${x + 28} ${y - 4} Z`, mane) +
    C(x + 40, y - 24, 2.6, '#2b2b3a') +
    STROKE(`M ${x - 28} ${y - 4} Q ${x - 44} ${y + 8} ${x - 38} ${y + 24}`, mane, 6) +
    L(x - 18, y + 12, x - 26, y + 34, col, 7) + L(x + 16, y + 12, x + 26, y + 30, col, 7) +
    R(x - 13, y - 16, 26, 15, mane, 5);
  s += carouselHorse(408, 306, '#f7c8d8', '#b5502f') + carouselHorse(472, 318, horse, '#e4572e') + carouselHorse(532, 306, '#bfe0ea', '#2c6e6a');
  // ticket booth centre (awning + roof flag are diffs)
  s += R(262, 300, 84, 84, '#f7e3c2', 5) + R(282, 326, 44, 40, '#33566b', 5) + R(288, 332, 32, 20, '#bfe6f2', 3);
  for (let i = 0; i < 5; i++) s += P(`${254 + i * 20},302 ${274 + i * 20},302 ${268 + i * 20},278 ${260 + i * 20},278`, i % 2 ? '#fff6e5' : awning);
  s += R(276, 372, 56, 12, '#8a6a4c', 3) + T(304, 320, 'TICKETS', 11, '#b5502f');
  s += L(304, 278, 304, 238, '#8a6a4c', 4) + P(`304,238 334,246 304,255`, flagC);
  // string lights across the top (one bulb vanishes)
  const bulbs = (x1, y1, x2, y2, n, skip = -1) => {
    let out = STROKE(`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${Math.max(y1, y2) + 44} ${x2} ${y2}`, '#0f1430', 2.4);
    for (let i = 0; i < n; i++) {
      if (i === skip) continue;
      const t = (i + 0.5) / n;
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + 44) + t * t * y2;
      const c = ['#ffd166', '#ef7aa8', '#7fe0d4', '#ffb3a0'][i % 4];
      out += C(x, y + 8, 9, c, 'opacity="0.3"') + C(x, y + 8, 4.6, c);
    }
    return out;
  };
  s += bulbs(8, 40, 304, 66, 9) + bulbs(304, 66, 596, 36, 9, alt ? 2 : -1);
  // popcorn cart (sign colour is a diff)
  s += R(44, 368, 96, 52, '#fff1d6', 6) + R(54, 330, 76, 40, '#bfe6f2', 5) + scatter(107, 16, (r) => C(62 + r() * 60, 340 + r() * 24, 6, '#fff6e5') + C(62 + r() * 60, 340 + r() * 24, 3, '#f2c879'));
  s += P('36,332 148,332 132,308 52,308', '#d64541') + R(58, 382, 68, 24, signC, 6) + T(92, 399, 'POPCORN', 12, '#fff6e5');
  s += C(64, 428, 11, '#3c3a4a') + C(122, 428, 11, '#3c3a4a') + C(64, 428, 4, '#ffd166') + C(122, 428, 4, '#ffd166');
  // balloon seller right (big balloon colour is a diff)
  s += C(470, 128, 21, balloon) + P('464,147 476,147 470,156', balloon) + E(462, 120, 6, 9, '#ffffff', 'opacity="0.45"');
  s += C(508, 150, 16, '#e4572e') + C(438, 158, 15, '#2e86de') + C(492, 104, 13, '#ffd166');
  s += STROKE('M470 156 Q466 200 474 244 M508 166 Q500 206 478 244 M438 173 Q452 210 472 244 M492 117 Q488 190 476 244', '#e8d5b5', 1.8);
  s += C(474, 262, 10, '#f2c39b') + P('462,306 486,306 482,272 466,272', '#2c6e6a') + L(478, 278, 474, 246, '#f2c39b', 6) + R(464, 306, 7, 24, '#3c3a4a', 3) + R(478, 306, 7, 24, '#3c3a4a', 3);
  // crowd silhouettes + ground sparkle
  const kid = (x, y, coat) => C(x, y - 34, 8, '#f2c39b') + P(`${x - 10},${y} ${x + 10},${y} ${x + 6},${y - 27} ${x - 6},${y - 27}`, coat) + R(x - 8, y, 6, 14, '#2b2b3a', 3) + R(x + 3, y, 6, 14, '#2b2b3a', 3);
  s += kid(196, 404, '#e4572e') + kid(232, 416, '#2e86de') + kid(384, 412, '#7fb069') + kid(540, 404, '#ef7aa8');
  s += scatter(109, 40, (r) => C(r() * 600, 356 + r() * 88, 1.8, '#ffe98a', `opacity="${0.2 + r() * 0.5}"`));
  return s;
}

export const LEVELS = [
  {
    id: 'harbor', name: 'Harbor Dawn', sub: 'Sailboats, gulls and one sleepy lighthouse',
    time: 150, draw: harbor,
    diffs: [
      { id: 'sun', x: 492, y: 78, r: 44, label: 'The sun shrank and blushed' },
      { id: 'stripe', x: 95, y: 202, r: 38, label: 'Lighthouse stripes turned teal' },
      { id: 'gull', x: 250, y: 90, r: 30, label: 'A gull flew away' },
      { id: 'flag', x: 222, y: 158, r: 30, label: 'The roof flag changed colour' },
      { id: 'sail', x: 366, y: 282, r: 42, label: 'The big sail turned violet' },
      { id: 'window', x: 152, y: 302, r: 28, label: 'A cottage window lit up' },
      { id: 'barrel', x: 520, y: 356, r: 34, label: 'A barrel rolled off the dock' },
    ],
  },
  {
    id: 'market', name: 'Market Lane', sub: 'Fruit stalls under the clock tower',
    time: 165, draw: market,
    diffs: [
      { id: 'clock', x: 300, y: 96, r: 34, label: 'The tower clock jumped ahead' },
      { id: 'lantern', x: 187, y: 148, r: 32, label: 'A lantern went missing' },
      { id: 'sign', x: 88, y: 170, r: 34, label: 'The bakery sign became a fish' },
      { id: 'awning', x: 113, y: 226, r: 42, label: 'The stall awning turned orange' },
      { id: 'umbrella', x: 455, y: 192, r: 44, label: 'The umbrella turned violet' },
      { id: 'fruit', x: 80, y: 292, r: 38, label: 'Apples became green pears' },
      { id: 'blooms', x: 420, y: 344, r: 34, label: 'The pot blooms turned gold' },
      { id: 'cat', x: 470, y: 396, r: 34, label: 'The market cat slipped away' },
    ],
  },
  {
    id: 'forest', name: 'Forest Camp', sub: 'Fireflies, an owl and a very good tent',
    time: 180, draw: forest,
    diffs: [
      { id: 'moon', x: 510, y: 70, r: 38, label: 'The crescent moon filled in' },
      { id: 'owl', x: 118, y: 140, r: 34, label: 'The owl left its branch' },
      { id: 'tent', x: 215, y: 300, r: 48, label: 'The tent canvas turned blue' },
      { id: 'lantern', x: 418, y: 296, r: 32, label: 'The hanging lantern went dark' },
      { id: 'antlers', x: 458, y: 228, r: 36, label: 'The deer lost its antlers' },
      { id: 'pack', x: 138, y: 382, r: 36, label: 'The backpack turned red' },
      { id: 'flame', x: 338, y: 350, r: 40, label: 'The campfire burned violet' },
      { id: 'shroom', x: 458, y: 392, r: 34, label: 'The tall toadstool vanished' },
    ],
  },
  {
    id: 'kitchen', name: 'Cozy Kitchen', sub: 'Tea, cake and a cat on the rug',
    time: 195, draw: kitchen,
    diffs: [
      { id: 'lamp', x: 300, y: 58, r: 36, label: 'The pendant shade turned violet' },
      { id: 'curtain', x: 78, y: 140, r: 40, label: 'The curtains turned blue' },
      { id: 'jar', x: 332, y: 128, r: 32, label: 'The jam jar turned green' },
      { id: 'clock', x: 472, y: 92, r: 38, label: 'The kitchen clock moved' },
      { id: 'magnet', x: 545, y: 196, r: 28, label: 'A star magnet fell off' },
      { id: 'kettle', x: 248, y: 266, r: 38, label: 'The kettle turned blue' },
      { id: 'plant', x: 464, y: 262, r: 36, label: 'The plant blooms turned pink' },
      { id: 'cake', x: 368, y: 312, r: 42, label: 'The cake cherries were eaten' },
      { id: 'cat', x: 122, y: 398, r: 38, label: 'The cat grew a cream patch' },
    ],
  },
  {
    id: 'fair', name: 'Night Fair', sub: 'Ferris lights and carousel horses',
    time: 210, draw: fair,
    diffs: [
      { id: 'star', x: 66, y: 62, r: 30, label: 'A bright star winked out' },
      { id: 'moon', x: 545, y: 54, r: 32, label: 'The fair moon filled in' },
      { id: 'cabin', x: 185, y: 108, r: 36, label: 'The top cabin turned blue' },
      { id: 'bulb', x: 385, y: 89, r: 30, label: 'A string bulb went missing' },
      { id: 'balloon', x: 470, y: 128, r: 34, label: 'The big balloon turned green' },
      { id: 'hub', x: 185, y: 202, r: 32, label: 'The wheel hub turned pink' },
      { id: 'flag', x: 318, y: 246, r: 30, label: 'The booth flag turned blue' },
      { id: 'awning', x: 304, y: 290, r: 40, label: 'The ticket awning turned teal' },
      { id: 'horse', x: 472, y: 312, r: 46, label: 'The lead horse turned gold' },
      { id: 'sign', x: 92, y: 394, r: 38, label: 'The popcorn sign turned violet' },
    ],
  },
];
