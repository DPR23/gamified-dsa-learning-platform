/* Quack the Code: every picture in the game, as pure functions that return SVG strings.
   One light (upper left). Each form = base colour + shadow plane + light edge, clipped to the form. */
(function (root) {
  const Q = (root.Q = root.Q || {});

  /* ------------------------------------------------------------------ core */
  let ids = 0, D = [];
  const uid = () => 'qa' + (++ids).toString(36);
  const n = (v) => Math.round(v * 10) / 10;
  const A = (o) => Object.keys(o).map((k) => (o[k] == null ? '' : ` ${k}="${o[k]}"`)).join('');
  /* build an svg; gradients and clips made while `body` runs land in its own <defs> */
  const mk = (vb, body, attr) => {
    const keep = D; D = [];
    const b = body(), defs = D.length ? `<defs>${D.join('')}</defs>` : '';
    D = keep;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${attr || 'overflow="visible"'} aria-hidden="true">${defs}${b}</svg>`;
  };
  const lg = (a, b, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => {
    const id = uid();
    D.push(`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`);
    return `url(#${id})`;
  };
  const fade = (c, o1, o2, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => {
    const id = uid();
    D.push(`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop stop-color="${c}" stop-opacity="${o1}"/><stop offset="1" stop-color="${c}" stop-opacity="${o2}"/></linearGradient>`);
    return `url(#${id})`;
  };
  const glow = (c, o1 = 1, o2 = 0) => {
    const id = uid();
    D.push(`<radialGradient id="${id}"><stop stop-color="${c}" stop-opacity="${o1}"/><stop offset="1" stop-color="${c}" stop-opacity="${o2}"/></radialGradient>`);
    return `url(#${id})`;
  };
  /* reusable symbol */
  const def = (g) => { const id = uid(); D.push(`<g id="${id}">${g}</g>`); return id; };
  const use = (id, x, y, s = 1, flip = 0, extra = '') => `<use href="#${id}" transform="translate(${n(x)} ${n(y)}) scale(${flip ? -s : s} ${s})" ${extra}/>`;

  const g = (body, t, extra) => `<g${t ? ` transform="${t}"` : ''}${extra ? ' ' + extra : ''}>${body}</g>`;
  const at = (x, y, body, s = 1, r = 0, flip) => g(body, `translate(${n(x)} ${n(y)})${r ? ` rotate(${n(r)})` : ''}${s !== 1 || flip ? ` scale(${flip ? -s : s} ${s})` : ''}`);
  const cls = (c, body) => `<g class="${c}">${body}</g>`;
  const p = (d, fill, o) => `<path d="${d}" fill="${fill}"${o ? A(o) : ''}/>`;
  const ln = (d, c, w = 3, o) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="${(o && o['stroke-linecap']) || 'round'}" stroke-linejoin="round"${o ? A({ ...o, 'stroke-linecap': null }) : ''}/>`;
  const E = (x, y, rx, ry, fill, o) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry == null ? rx : ry)}" fill="${fill}"${o ? A(o) : ''}/>`;
  const txt = (x, y, s, size, fill, o) => `<text x="${n(x)}" y="${n(y)}" font-size="${size}" fill="${fill}" text-anchor="middle" font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="700"${o ? A(o) : ''}>${String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;

  /* path builders */
  const ell = (x, y, rx, ry = rx) => `M${n(x - rx)} ${n(y)}a${n(rx)} ${n(ry)} 0 1 1 ${n(2 * rx)} 0a${n(rx)} ${n(ry)} 0 1 1 ${n(-2 * rx)} 0Z`;
  const rr = (x, y, w, h, r = 6) => { r = Math.min(r, w / 2, h / 2); return `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}a${n(r)} ${n(r)} 0 0 1 ${n(r)} ${n(r)}v${n(h - 2 * r)}a${n(r)} ${n(r)} 0 0 1 ${n(-r)} ${n(r)}h${n(2 * r - w)}a${n(r)} ${n(r)} 0 0 1 ${n(-r)} ${n(-r)}v${n(2 * r - h)}a${n(r)} ${n(r)} 0 0 1 ${n(r)} ${n(-r)}Z`; };
  const segs = (P, closed, t = 1) => {
    let s = ''; const N = P.length, G = (i) => (closed ? P[(i + N) % N] : P[Math.max(0, Math.min(N - 1, i))]);
    for (let i = 0; i < (closed ? N : N - 1); i++) {
      const a = G(i - 1), b = G(i), c = G(i + 1), d = G(i + 2);
      s += `C${n(b[0] + (c[0] - a[0]) / 6 * t)} ${n(b[1] + (c[1] - a[1]) / 6 * t)} ${n(c[0] - (d[0] - b[0]) / 6 * t)} ${n(c[1] - (d[1] - b[1]) / 6 * t)} ${n(c[0])} ${n(c[1])}`;
    }
    return s;
  };
  const blob = (P, t) => `M${n(P[0][0])} ${n(P[0][1])}${segs(P, true, t)}Z`;
  const curve = (P, t) => `M${n(P[0][0])} ${n(P[0][1])}${segs(P, false, t)}`;
  /* smooth ridge line closed down to y = base */
  const land = (P, base) => `${curve(P)}V${base}H${n(P[0][0])}Z`;
  /* tapered limb through points, width w0 -> w1 */
  const taper = (P, w0, w1) => {
    const L = [], R = [], N = P.length;
    P.forEach((q, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * i / (N - 1)) / 2;
      L.push([q[0] + dy / m * w, q[1] - dx / m * w]); R.push([q[0] - dy / m * w, q[1] + dx / m * w]);
    });
    R.reverse();
    return `M${n(L[0][0])} ${n(L[0][1])}${segs(L)}A${n(w1 / 2)} ${n(w1 / 2)} 0 0 1 ${n(R[0][0])} ${n(R[0][1])}${segs(R)}A${n(w0 / 2)} ${n(w0 / 2)} 0 0 1 ${n(L[0][0])} ${n(L[0][1])}Z`;
  };
  /* k evenly spaced points along a smooth curve through P */
  const resample = (P, k) => {
    const S = [], N = P.length;
    for (let i = 0; i < N - 1; i++) {
      const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(N - 1, i + 2)];
      for (let j = 0; j < 12; j++) { const t = j / 12; S.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); }
    }
    S.push(P[N - 1]);
    const L = [0]; for (let i = 1; i < S.length; i++) L.push(L[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]));
    return Array.from({ length: k }, (_, i) => { const t = L[L.length - 1] * i / (k - 1); let j = 0; while (j < L.length - 2 && L[j + 1] < t) j++; const u = (t - L[j]) / ((L[j + 1] - L[j]) || 1); return [n(S[j][0] + (S[j + 1][0] - S[j][0]) * u), n(S[j][1] + (S[j + 1][1] - S[j][1]) * u)]; });
  };
  const packed = (P, gap) => { const f = resample(P, 40); let L = 0; for (let i = 1; i < 40; i++) L += Math.hypot(f[i][0] - f[i - 1][0], f[i][1] - f[i - 1][1]); return resample(P, Math.max(3, Math.round(L / gap) + 1)); };
  const star = (x, y, r, k = 5, inner = 0.45, rot = -90) => {
    let s = '';
    for (let i = 0; i < k * 2; i++) { const a = (rot + i * 180 / k) * Math.PI / 180, q = i % 2 ? r * inner : r; s += (i ? 'L' : 'M') + n(x + Math.cos(a) * q) + ' ' + n(y + Math.sin(a) * q); }
    return s + 'Z';
  };

  /* colour: shadows drift away from yellow, lights drift toward it */
  const hex = (c) => { c = c.slice(1); if (c.length === 3) c = c.replace(/./g, '$&$&'); return [0, 2, 4].map((i) => parseInt(c.substr(i, 2), 16)); };
  const toHex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { a = hex(a); b = hex(b); return toHex(a.map((v, i) => v + (b[i] - v) * t)); };
  const hsl = (c) => {
    const [r, gg, b] = hex(c).map((v) => v / 255), M = Math.max(r, gg, b), m = Math.min(r, gg, b), l = (M + m) / 2, d = M - m;
    if (!d) return [60, 0, l];
    const h = M === r ? ((gg - b) / d + 6) % 6 : M === gg ? (b - r) / d + 2 : (r - gg) / d + 4;
    return [h * 60, d / (1 - Math.abs(2 * l - 1)), l];
  };
  const unhsl = (h, s, l) => {
    h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l));
    const f = (k) => { const q = (k + h / 30) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(q - 3, 9 - q, 1))); };
    return toHex([f(0), f(8), f(4)]);
  };
  const away = (h, d) => (h >= 60 && h < 240 ? h + d : h - d);
  const dk = (c, k = 1) => { const [h, s, l] = hsl(c); return unhsl(away(h, 11 * k), s * (1 + 0.04 * k), l * (1 - 0.21 * k)); };
  const lt = (c, k = 1) => { const [h, s, l] = hsl(c); return unhsl(away(h, -7 * k), s, l + (1 - l) * Math.min(1, 0.36 * k)); };

  /* the workhorse: a shape with a shadow plane at lower right and a light edge at upper left */
  const ARG = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
  const bounds = (d) => {
    let x = 0, y = 0, c = 'M', i = 0; const b = [1e5, 1e5, -1e5, -1e5], t = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)/g);
    const e = (p1, q1) => { b[0] = Math.min(b[0], p1); b[1] = Math.min(b[1], q1); b[2] = Math.max(b[2], p1); b[3] = Math.max(b[3], q1); };
    while (i < t.length) {
      if (/[a-zA-Z]/.test(t[i])) { c = t[i++]; if (/z/i.test(c)) continue; }
      const U = c.toUpperCase(), r = c !== U, k = ARG[U], v = t.slice(i, i + k).map(Number), ox = r ? x : 0, oy = r ? y : 0; i += k;
      if (U === 'H') x = ox + v[0]; else if (U === 'V') y = oy + v[0];
      else if (U === 'A') { const X = ox + v[5], Y = oy + v[6], mx = (x + X) / 2, my = (y + Y) / 2, q = v[3] && Math.abs(X - x) < 1.9 * v[0] ? 2.1 : 1; e(mx - v[0] * q, my - v[1] * q); e(mx + v[0] * q, my + v[1] * q); x = X; y = Y; }
      else { for (let j = 0; j < k; j += 2) e(ox + v[j], oy + v[j + 1]); x = ox + v[k - 2]; y = oy + v[k - 1]; }
      e(x, y);
    }
    return b;
  };
  const form = (d, c, o = {}) => {
    const id = uid(), b = o.b == null ? 7 : o.b, a = o.a == null ? 2.4 : o.a, sh = o.sh || dk(o.tone || c), hi = o.hi || lt(o.tone || c);
    D.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
    const B = bounds(d), z = Math.ceil(Math.max(Math.abs(b), a)) + 1, frame = `M${Math.floor(B[0]) - z} ${Math.floor(B[1]) - z}H${Math.ceil(B[2]) + z}V${Math.ceil(B[3]) + z}H${Math.floor(B[0]) - z}Z`;
    const out = (dx, dy, col, op) => `<path d="${frame}${d}" fill-rule="evenodd" fill="${col}" transform="translate(${n(dx)} ${n(dy)})"${op ? ` opacity="${op}"` : ''}/>`;
    return p(d, o.fill || c) + `<g clip-path="url(#${id})">${o.in || ''}${b ? out(-b * 0.75, -b, sh, o.so) : ''}${o.rim ? out(-b * 0.2, -b * 0.26, o.rim, 0.55) : ''}${a ? out(a * 0.75, a, hi, o.ho) : ''}${o.over || ''}</g>`;
  };
  const INK = '#14263a';

  /* ------------------------------------------------------------------ duck */
  const COL = {
    yellow: { name: 'Classic Yellow', price: 0, c: '#ffcf2b', sh: '#f7a31b', hi: '#ffec85', wing: '#ffc31c', wsh: '#ee9412' },
    mint: { name: 'Mint', price: 150, c: '#7fe0b4', sh: '#3fb99a', hi: '#c8f7dc', wing: '#6bd6a8', wsh: '#33a78c' },
    coral: { name: 'Coral', price: 220, c: '#ff8a73', sh: '#e65a5a', hi: '#ffc0a6', wing: '#ff7a66', wsh: '#d64c54', beak: '#ffc22e' },
    sky: { name: 'Sky', price: 300, c: '#79c9f2', sh: '#3f9ddb', hi: '#c5ebff', wing: '#64bdee', wsh: '#318cca' },
    tuxedo: { name: 'Tuxedo', price: 520, c: '#2c3a4b', sh: '#1a2433', hi: '#64788e', wing: '#22303f', wsh: '#131c28', cheek: '#ff8f7a' },
    galaxy: { name: 'Galaxy', price: 900, c: '#26527e', sh: '#17305a', hi: '#6fb8c9', wing: '#1f4770', wsh: '#13284d', cheek: '#ff9aa8' },
    ghost: { name: 'Ghost', price: 1300, c: '#eefaf6', sh: '#b5dedb', hi: '#ffffff', wing: '#e0f3ef', wsh: '#a2cfd0', beak: '#ffb26b' },
    golden: { name: 'Solid Gold', price: 2000, c: '#f2b632', sh: '#b8741a', hi: '#fff3b0', wing: '#e8a624', wsh: '#a86413', beak: '#f7dc8a' },
  };
  const duckColors = Object.keys(COL).map((id) => ({ id, name: COL[id].name, price: COL[id].price }));
  const HX = 120, HY = 84; /* head centre; hats are drawn in head space, crown of the head at y = -44 */

  const duckEye = (mood, x, y, rx, ry, far) => {
    const dark = '#1a2636';
    if (mood === 'happy') return ln(`M${x - rx} ${y + 5}Q${x} ${y - ry * 1.05} ${x + rx} ${y + 5}`, dark, 5.5);
    if (mood === 'hurt') return far ? ln(`M${x + rx - 1} ${y - 8}L${x - rx + 2} ${y}L${x + rx - 1} ${y + 8}`, dark, 5) : ln(`M${x - rx + 1} ${y - 10}L${x + rx - 2} ${y}L${x - rx + 1} ${y + 10}`, dark, 5.5);
    if (mood === 'ko') { const k = far ? 7 : 9; return ln(`M${x - k} ${y - k}L${x + k} ${y + k}M${x + k} ${y - k}L${x - k} ${y + k}`, dark, far ? 5 : 6); }
    const lk = mood === 'think' ? [1.5, -5.5] : mood === 'hero' ? [2.6, 0] : [2.2, 1];
    const id = uid(); D.push(`<clipPath id="${id}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/></clipPath>`);
    return E(x, y, rx, ry, '#fff') + `<g clip-path="url(#${id})">${E(x + lk[0], y + lk[1], rx * 0.74, ry * 0.76, dark)}${E(x + lk[0] + 1.5, y + lk[1] + ry * 0.38, rx * 0.42, ry * 0.26, '#3f6f96')}</g>`
      + E(x + lk[0] - rx * 0.22, y + lk[1] - ry * 0.3, rx * 0.3, ry * 0.28, '#fff') + E(x + lk[0] + rx * 0.32, y + lk[1] + ry * 0.24, rx * 0.13, ry * 0.12, '#fff');
  };

  const duck = (o = {}) => {
    const mood = o.mood || 'idle', id = COL[o.color] ? o.color : 'yellow', C = COL[id];
    const bk = C.beak || '#ff8420', bs = dk(bk, 1.05), bh = lt(bk, 1.1);
    return mk('0 0 200 200', () => {
      const bodyD = 'M19 103C12 95 21 88 31 94C46 105 60 113 80 111C102 101 150 100 168 121C186 143 176 172 146 183C118 192 76 192 50 182C24 171 11 141 19 103Z';
      const headD = 'M120 39C148 39 168 58 168 84C168 111 147 129 119 129C92 129 72 110 72 84C72 58 92 39 120 39Z';
      let inB = '', inH = '';
      if (id === 'tuxedo') {
        inB = p('M196 96C150 104 128 124 130 150C132 172 140 186 120 200H200Z', '#fbf7ec') + E(146, 150, 3.4, 3.4, INK) + E(143, 166, 3.4, 3.4, INK);
        inH = p('M180 66C160 52 142 60 134 72C122 58 98 62 97 84C96 106 114 122 150 134L190 120Z', '#fbf7ec');
      }
      if (id === 'galaxy') {
        const s = [[34, 124, 2], [58, 172, 2.4], [96, 176, 1.6], [130, 172, 2], [158, 134, 2.2], [150, 156, 1.4], [44, 146, 1.4], [128, 118, 1.5]].map((q) => E(q[0], q[1], q[2], q[2], '#fff4d0')).join('');
        inB = p('M0 160C50 128 90 176 200 126V160C120 196 70 150 0 190Z', '#3d8f97', { opacity: 0.7 }) + s + p(star(74, 178, 5, 4, 0.3), '#fff4d0');
        inH = p('M60 70C96 50 120 78 176 48V66C130 92 100 62 60 92Z', '#3d8f97', { opacity: 0.7 }) + E(84, 104, 2, 2, '#fff4d0') + E(96, 118, 1.4, 1.4, '#fff4d0') + p(star(112, 50, 5, 4, 0.3), '#fff4d0') + E(140, 48, 1.6, 1.6, '#fff4d0');
      }
      if (id === 'golden') { inB = p('M0 128C60 150 120 120 200 140V152C120 134 60 164 0 142Z', '#ffe07a'); inH = p('M60 96C100 112 140 92 180 100V108C140 102 100 122 60 106Z', '#ffe07a'); }
      const body = form(bodyD, C.c, { sh: C.sh, hi: C.hi, b: 13, a: 3, rim: C.hi, in: inB, over: ln('M35 106C43 113 52 117 62 119', '#fff', 5.5, { opacity: 0.78 }) + E(72, 120.5, 2.8, 2.6, '#fff', { opacity: 0.78 }) });
      /* wing */
      const wt = { idle: '', happy: 'rotate(34 108 138)', hurt: 'rotate(-14 108 138)', think: 'translate(6 0)', ko: 'translate(2 10) rotate(-24 108 138)' }[mood] || '';
      const wing = g(form('M115 138C118 160 98 174 79 171C72 170 70 164 74 160C64 163 53 159 52 152C52 148 55 146 58 146C46 144 38 133 40 123C41 119 46 119 50 122C64 129 78 121 94 121C107 121 114 128 115 138Z', C.wing, { sh: C.wsh, hi: C.hi, b: 7, a: 2.6 }) + ln('M74 160C82 160 89 157 93 152M58 146C68 148 77 146 83 141', C.wsh, 3.2), wt);
      /* head */
      const H = HATS[o.hat];
      const tuft = H ? '' : p('M112 45C102 40 98 29 103 21C105 28 110 32 114 34C113 26 117 18 125 16C122 22 124 29 127 33C131 30 136 29 140 30C135 34 133 41 126 45Z', C.c) + p('M118 45C122 38 124 34 127 33C131 30 136 29 140 30C135 34 133 41 126 45Z', C.sh);
      const cheek = E(103, 104, 9.5, 6.5, C.cheek || (id === 'coral' ? '#e8505e' : '#ff8d4a'), { opacity: 0.62 });
      const gloss = p('M83 66C86 56 95 48 106 46C110 46 110 50 106 52C98 55 92 61 89 69C87 73 82 71 83 66Z', '#fff', { opacity: 0.85 }) + E(84, 79, 3, 4, '#fff', { opacity: 0.8 });
      const open = mood === 'happy' ? 1 : mood === 'hurt' ? 0.6 : 0, hero = mood === 'hero';
      const up = 'M136 95C139 85 151 82 160 87C168 91 177 87 186 90C194 94 188 105 174 107C160 110 146 110 139 106C135 103 134 99 136 95Z';
      const low = open ? `M140 103C148 ${112 + open * 14} 164 ${116 + open * 13} 174 ${108 + open * 8}C178 108 176 104 172 103Z`
        : mood === 'ko' ? 'M142 104C146 118 160 122 172 116C176 112 172 106 168 104Z' : 'M141 103C145 117 163 119 174 108L170 102Z';
      const mouth = open || mood === 'ko' ? p(low, bs) + p(open ? `M145 105C152 ${108 + open * 11} 164 ${110 + open * 10} 171 106Z` : 'M146 105C150 113 160 116 168 112L168 105Z', '#8c2430') + (open ? E(159, 107 + open * 7, 7, 4, '#ff8d94') : '') : p(low, bs);
      const beak = mouth + form(up, bk, { sh: bs, hi: bh, b: 5, a: 2, over: ln('M155 93q4 -3 7 -1', bs, 2.6) + ln('M143 92C145 88 148 87 151 86.6', '#fff', 3, { opacity: 0.7 }) }) + (open || mood === 'ko' ? ln('M139 104C150 108 166 108 180 101', dk(bk, 2), 1.6, { opacity: 0.55 }) : ln('M133 97C133 101 136 104 140 105C152 108 168 107 181 100', dk(bk, 1.9), 2.2, { opacity: 0.8 }));
      const browC = id === 'tuxedo' || id === 'galaxy' ? '#0f1826' : dk(C.sh, 1.2);
      const brow = mood === 'think' ? ln('M104 54Q113 47 123 52', browC, 4.5) + ln('M145 58Q152 58 157 62', browC, 4) : mood === 'hurt' ? ln('M103 60Q110 54 120 57', browC, 4) : hero ? ln('M104 57Q116 53 128 61', browC, 5) + ln('M145 60Q152 55 160 56', browC, 4.4) : '';
      const eyes = cls('d-eye', duckEye(mood, 150, 76, 8.6, 13.5, 1) + duckEye(mood, 118, 77, 13, 16.5, 0) + brow);
      const ht = { idle: '', happy: 'rotate(-7 110 124)', hurt: 'rotate(9 110 124)', think: 'rotate(-9 110 124)', hero: 'rotate(-4 110 124)', ko: 'translate(2 6) rotate(15 110 124)' }[mood] || '';
      const head = (H && H.back ? at(HX, HY, H.back()) : '') + form(headD, C.c, { sh: C.sh, hi: C.hi, b: 12, a: 3, rim: C.hi, in: inH }) + tuft + gloss + cheek + eyes + cls('d-beak', beak) + (H ? at(HX, HY, H.k ? g(H.front(), `translate(0 -30) scale(${H.k}) translate(0 30)`) : H.front(), 1, H.tilt == null ? -5 : H.tilt) : '');
      const extra = mood === 'ko' ? cls('d-stars', at(118, 26, [0, 1, 2].map((i) => p(star(-34 + i * 34, i === 1 ? -8 : 4, 8), '#fff3b0') + p(star(-34 + i * 34, i === 1 ? -8 : 4, 5), '#ffb21a')).join(''))) : mood === 'hurt' ? cls('d-drop', p('M176 52C184 62 187 68 182 73C176 78 169 72 171 65C172 60 175 57 176 52Z', '#8fdcf5') + E(177, 68, 2, 3, '#fff')) : '';
      const shadow = p('M78 128C96 140 142 142 160 126C158 146 96 148 78 128Z', C.sh, { opacity: 0.75 });
      const ghost = id === 'ghost' ? ' opacity=".88"' : '';
      return `<g${ghost}>` + cls('d-body', body + shadow) + (mood === 'happy' || mood === 'think' ? '' : cls('d-wing', wing)) + cls('d-head', g(head, ht)) + (mood === 'happy' || mood === 'think' ? cls('d-wing', wing) : '') + extra + '</g>';
    }, `overflow="visible" class="duck m-${mood}"`);
  };

  /* ------------------------------------------------------------------ hats, in head space (0,0 = head centre, r about 46) */
  const HATS = {
    straw: { name: 'Straw Hat', price: 0, view: [0, -44, 0.86], front: () =>
      form('M-54 -28C-50 -40 -28 -42 0 -42C28 -42 50 -40 54 -28C46 -20 24 -20 0 -21C-24 -20 -46 -20 -54 -28Z', '#f3c766', { sh: '#d6973d', b: 5 })
      + form('M-31 -32C-31 -58 -20 -68 0 -68C20 -68 31 -58 31 -32C16 -26 -16 -26 -31 -32Z', '#f8d57d', { sh: '#dea245', b: 7, over: ln('M-26 -52Q0 -44 27 -52M-22 -60Q0 -53 22 -60', '#dea245', 1.8, { opacity: 0.7 }) + p('M-40 -46Q0 -34 40 -46V-34Q0 -22 -40 -34Z', '#e4483b') + p('M8 -40Q24 -40 40 -46V-34Q24 -28 8 -28Z', '#b92c36') })
      + ln('M-44 -29Q-24 -25 -2 -25M12 -25Q32 -25 44 -29', '#dea245', 1.8, { opacity: 0.7 }) },
    party: { name: 'Party Cone', price: 60, k: 0.86, view: [0, -62, 0.95], tilt: -10, front: () =>
      form('M-27 -33L-3 -92C-2 -96 2 -96 3 -92L27 -33C14 -25 -14 -25 -27 -33Z', '#2bb7b0', { b: 8, in: ln('M-30 -46L20 -20M-24 -64L34 -34M-16 -82L30 -56', '#ffd84d', 7) })
      + form(ell(0, -95, 9), '#ff6f61', { b: 4, a: 2 }) + [-24, -12, 0, 12, 24].map((x) => E(x, -31 + Math.cos(x / 15) * 3, 6.4, 6.4, x > 6 ? '#e9dcc4' : '#fff8e6')).join('') },
    beanie: { name: 'Bobble Beanie', price: 120, view: [0, -50, 1], front: () =>
      form(ell(0, -72, 13, 12), '#fff1dc', { sh: '#e2bfa0', b: 6, over: ln('M-6 -76l4 4M2 -80l1 6M6 -72l-4 3M-4 -68l5 1', '#e2bfa0', 2) })
      + form('M-37 -26C-38 -54 -20 -66 0 -66C20 -66 38 -54 37 -26Z', '#e4573d', { b: 9, in: p('M-50 -48L-38 -42L-26 -48L-14 -42L-2 -48L10 -42L22 -48L34 -42L46 -48V-38L34 -32L22 -38L10 -32L-2 -38L-14 -32L-26 -38L-38 -32L-50 -38Z', '#ffe2b0') })
      + form(rr(-41, -37, 82, 16, 8), '#c93c36', { b: 5, in: ln('M-30 -37v16M-20 -37v16M-10 -37v16M0 -37v16M10 -37v16M20 -37v16M30 -37v16', '#a52c33', 2.4) }) },
    propeller: { name: 'Propeller Cap', price: 180, k: 0.94, view: [0, -50, 0.94], front: () =>
      ln('M0 -62V-76', '#8a5a2b', 4) + form('M0 -76C-14 -86 -34 -86 -42 -78C-34 -70 -14 -70 0 -76Z', '#ff6f61', { b: 4 }) + form('M0 -76C14 -84 34 -82 42 -74C34 -67 14 -70 0 -76Z', '#35b6c4', { b: 4 }) + form(ell(0, -76, 5.5), '#ffd84d', { b: 2.5, a: 1.4 })
      + form('M-36 -28C-37 -54 -18 -64 0 -64C18 -64 37 -54 36 -28Z', '#ffd13b', { b: 9, in: p('M0 -64C-14 -60 -16 -40 -14 -20H14C16 -40 14 -60 0 -64Z', '#e4483b') + p('M0 -64C22 -60 28 -44 28 -20H44V-70Z', '#2f9fd6') + p('M0 -64C-22 -60 -28 -44 -28 -20H-44V-70Z', '#48b97a') })
      + form('M-37 -30C-20 -24 20 -24 38 -31C48 -31 58 -27 59 -22C48 -17 -20 -14 -37 -24Z', '#2f9fd6', { b: 4, a: 2 }) },
    headphones: { name: 'Lo-fi Phones', price: 260, view: [-4, -14, 0.84], tilt: 0, back: () => form(ell(46, -4, 9, 14), '#d2402f', { b: 5 }), front: () =>
      ln('M-30 0C-38 -34 -18 -51 6 -51C30 -51 44 -36 46 -20', '#233446', 9) + ln('M-31 -10C-32 -34 -16 -49 6 -50', '#5d7a92', 3)
      + form(ell(-29, 6, 15, 18), '#e4573d', { b: 6 }) + form(ell(-31, 6, 9, 12), '#fff1dc', { sh: '#e2bfa0', b: 4 }) + ln('M-35 6h2M-31 1v10M-27 4v5', '#e4573d', 2.4) },
    chef: { name: 'Chef Toque', price: 340, k: 0.92, view: [0, -58, 0.92], front: () =>
      form('M-29 -40C-50 -46 -50 -74 -28 -76C-22 -92 -4 -92 2 -84C14 -94 36 -88 34 -72C52 -66 48 -44 30 -40Z', '#fffaf0', { sh: '#d3dfe2', hi: '#fff', b: 10, over: ln('M-14 -46C-18 -56 -16 -62 -12 -68M12 -46C16 -54 16 -62 12 -70', '#c4d3d8', 2.6) })
      + form('M-31 -46C-14 -40 14 -40 31 -46L33 -26C14 -20 -14 -20 -33 -26Z', '#fffdf6', { sh: '#d3dfe2', hi: '#fff', b: 6 }) + ln('M-32 -31C-14 -25 14 -25 32 -31', '#e4483b', 3) },
    cowboy: { name: 'Trail Hat', price: 440, view: [0, -46, 0.76], front: () =>
      form('M-62 -40C-54 -46 -42 -30 -30 -32H30C42 -30 54 -46 62 -40C58 -18 30 -14 0 -16C-30 -14 -58 -18 -62 -40Z', '#a8632f', { b: 6 })
      + form('M-31 -30C-34 -56 -28 -72 -16 -72C-8 -72 -6 -66 0 -66C6 -66 8 -72 16 -72C28 -72 34 -56 31 -30C14 -24 -14 -24 -31 -30Z', '#bf7538', { b: 8, over: p('M-40 -44Q0 -32 40 -44V-34Q0 -22 -40 -34Z', '#5c2f1d') }) + p(star(0, -33, 7), '#ffd84d') },
    explorer: { name: 'Pith Helmet', price: 550, view: [0, -44, 0.86], front: () =>
      form(ell(0, -68, 7, 5), '#d9bf86', { b: 3 }) + form('M-37 -32C-38 -58 -18 -68 0 -68C18 -68 38 -58 37 -32Z', '#ead3a0', { sh: '#c79f63', b: 10, in: ln('M0 -70V-30M-20 -66Q-26 -48 -24 -30M20 -66Q26 -48 24 -30', '#d3b478', 2) + p('M-44 -44Q0 -36 44 -44V-32H-44Z', '#5f7f4e') })
      + form('M-54 -26C-44 -38 -20 -36 0 -36C22 -36 44 -38 56 -25C40 -16 20 -20 0 -20C-20 -20 -40 -16 -54 -26Z', '#ddc18a', { sh: '#b98d52', b: 4 }) + form(ell(12, -44, 9), '#fff6c9', { sh: '#ffc83a', hi: '#fff', b: 4 }) + ln('M12 -53a9 9 0 1 1 -.1 0', '#7c5a34', 2.6) },
    pirate: { name: 'Bug Pirate', price: 680, view: [0, -46, 0.78], front: () =>
      form('M-60 -26C-54 -44 -36 -48 -24 -58C-12 -70 12 -70 24 -58C36 -48 54 -44 60 -26C42 -34 24 -28 0 -28C-24 -28 -42 -34 -60 -26Z', '#2a3440', { sh: '#18202b', hi: '#5c6e80', b: 8, over: ln('M-56 -32C-42 -38 -24 -33 0 -33C24 -33 42 -38 56 -32', '#ffd05a', 3.4) })
      + E(0, -51, 8.5, 8, '#fff8e6') + p(rr(-5, -46, 10, 7, 2.5), '#fff8e6') + E(-3.4, -51, 2.3, 2.6, '#18202b') + E(3.4, -51, 2.3, 2.6, '#18202b') + ln('M-1.5 -42v3M1.5 -42v3', '#18202b', 1.2) },
    grad: { name: 'Mortarboard', price: 820, view: [0, -44, 0.8], front: () =>
      form('M-31 -44V-26C-14 -18 14 -18 31 -26V-44Z', '#27405a', { b: 7 }) + form('M0 -72C2 -72 56 -52 58 -50C58 -48 4 -32 0 -32C-4 -32 -58 -48 -58 -50C-56 -52 -2 -72 0 -72Z', '#33526f', { sh: '#1f3750', b: 4 })
      + ln('M0 -52C-18 -50 -38 -48 -46 -42C-48 -36 -47 -32 -47 -26', '#ffc83a', 3.2) + form('M-52 -26h10l2 16h-14Z', '#ffc83a', { b: 3 }) + E(0, -52, 4, 2.6, '#ffc83a') },
    tophat: { name: 'Top Hat', price: 980, k: 0.86, view: [0, -58, 0.84], tilt: -9, front: () =>
      form('M-28 -34C-26 -56 -30 -74 -34 -92C-14 -100 14 -100 34 -92C30 -74 26 -56 28 -34Z', '#33404e', { sh: '#1c2733', hi: '#6e8296', b: 10, over: p('M-40 -50Q0 -40 40 -50V-34Q0 -24 -40 -34Z', '#c93545') + p('M10 -44Q26 -45 40 -50V-34Q26 -29 10 -28Z', '#962238') })
      + form('M-50 -36C-44 -28 -22 -30 0 -30C22 -30 44 -28 50 -36C54 -24 32 -17 0 -17C-32 -17 -54 -24 -50 -36Z', '#33404e', { sh: '#1c2733', hi: '#6e8296', b: 4 }) },
    viking: { name: 'Viking Helm', price: 1150, view: [0, -46, 0.72], front: () => {
      const horn = 'M30 -36C50 -34 60 -52 56 -78C72 -60 74 -28 38 -20Z';
      return form(horn, '#fff1d0', { sh: '#d9ae78', b: 7 }) + form('M-30 -36C-50 -34 -60 -52 -56 -78C-72 -60 -74 -28 -38 -20Z', '#fff1d0', { sh: '#d9ae78', b: 6 })
        + form('M-37 -26C-38 -54 -18 -66 0 -66C18 -66 38 -54 37 -26Z', '#a9bcc6', { sh: '#6f8795', b: 10 }) + form(rr(-5.5, -66, 11, 42, 4), '#e3a83c', { b: 3 }) + form(rr(-41, -36, 82, 13, 6), '#e3a83c', { b: 4 })
        + [-30, -16, 16, 30].map((x) => E(x, -29.5, 2.6, 2.6, '#fff3b0')).join(''); } },
    wizard: { name: 'Wizard Hat', price: 1400, k: 0.84, view: [2, -64, 0.8], tilt: -4, front: () =>
      form('M-31 -34C-20 -62 -16 -86 -2 -102C10 -114 30 -110 40 -96C28 -98 20 -94 20 -86C22 -66 28 -50 32 -34C14 -26 -14 -26 -31 -34Z', '#2f7f8f', { sh: '#1d5770', b: 9, in: p(star(-6, -66, 8), '#ffe07a') + p(star(14, -52, 5), '#ffe07a') + p('M4 -90a8 8 0 1 0 8 10a7 7 0 1 1 -8 -10Z', '#ffe07a'), over: p('M-40 -46Q0 -36 40 -46V-34Q0 -22 -40 -34Z', '#e0803a') })
      + form('M-56 -30C-44 -40 -22 -33 0 -33C22 -33 44 -40 56 -30C46 -18 24 -19 0 -19C-24 -19 -46 -18 -56 -30Z', '#2f7f8f', { sh: '#1d5770', b: 4 }) + form(rr(-8, -42, 15, 13, 3), '#ffe07a', { b: 3 }) + p(rr(-4, -38.5, 7, 6, 1.5), '#e0803a') },
    crown: { name: 'River Crown', price: 1700, k: 0.95, view: [0, -48, 1.02], front: () =>
      p('M-30 -32C-14 -38 14 -38 30 -32L28 -46H-28Z', '#a8651a') + form('M-34 -26L-39 -62C-39 -65 -36 -66 -34 -64L-20 -48L-3 -72C-1 -75 1 -75 3 -72L20 -48L34 -64C36 -66 39 -65 39 -62L34 -26C16 -18 -16 -18 -34 -26Z', '#ffc931', { sh: '#e8931b', hi: '#fff0a0', b: 7 })
      + ln('M-34 -33C-16 -25 16 -25 34 -33', '#e8931b', 2.6) + [[-38, -65, '#ff6f61'], [0, -76, '#3fc1c9'], [38, -65, '#ff6f61']].map((q) => form(ell(q[0], q[1], 5.4), q[2], { b: 3, a: 1.6 })).join('') + form(ell(0, -40, 6.5, 7.5), '#e4483b', { b: 3, a: 2 }) + form(ell(-20, -41, 4, 5), '#3fc1c9', { b: 2, a: 1.4 }) + form(ell(20, -41, 4, 5), '#3fc1c9', { b: 2, a: 1.4 }) },
    astronaut: { name: 'Deep Space Helm', price: 2100, view: [0, -4, 0.72], tilt: 0, back: () => form(ell(0, -4, 64, 62), '#dfeaf0', { sh: '#aabfcc', b: 9 }) + E(3, -4, 56, 54, '#4d7f98'), front: () =>
      p(ell(3, -4, 56, 54), fade('#c9f3ff', 0.42, 0.06, 0, 0, 1, 1)) + p('M-42 -22C-36 -42 -18 -52 0 -53C6 -53 6 -47 0 -46C-16 -44 -30 -34 -35 -19C-37 -14 -44 -16 -42 -22Z', '#fff', { opacity: 0.9 }) + E(-43, -6, 3, 5, '#fff', { opacity: 0.8 })
      + form('M-54 36C-30 54 34 54 56 34C62 40 60 50 54 54C30 68 -30 68 -54 56C-60 50 -60 42 -54 36Z', '#f4fafc', { sh: '#aabfcc', b: 6 }) + [-34, 0, 34].map((x) => E(x, 55 - Math.abs(x) * 0.12, 3.4, 3.4, '#ff7a1a')).join('') + ln('M-40 -52L-48 -72', '#aabfcc', 4) + form(ell(-49, -75, 6), '#ff6f61', { b: 3, a: 1.6 }) },
    halo: { name: 'Zero Bugs Halo', price: 2500, view: [0, -62, 1.05], tilt: -8, back: () => ln('M-30 -64C-22 -74 22 -74 30 -64', '#e9a21f', 7), front: () =>
      E(0, -64, 48, 22, glow('#fff3b0', 0.8)) + ln('M-30 -64C-22 -74 22 -74 30 -64', '#e9a21f', 7) + ln('M-30 -64C-36 -50 36 -50 30 -64', '#ffd84d', 7.5) + ln('M-27 -60C-20 -54 0 -54 8 -55', '#fff8d6', 2.8) + p(star(44, -80, 6, 4, 0.3), '#fff3b0') + p(star(-44, -50, 4.5, 4, 0.3), '#fff3b0') + p(star(-32, -84, 3.6, 4, 0.3), '#fff3b0') },
  };
  const hats = Object.keys(HATS).map((id) => ({ id, name: HATS[id].name, price: HATS[id].price }));
  const hat = (id) => mk('0 0 100 100', () => { const H = HATS[id]; if (!H) return ''; const v = H.view; return g((H.back ? H.back() : '') + H.front(), `translate(50 50) scale(${v[2]}) translate(${-v[0]} ${-v[1]})`); });

  /* ------------------------------------------------------------------ bug anatomy */
  const eye = (x, y, r, o = {}) => {
    const m = o.m, dark = '#1a2030', lid = o.lid || '#777', s = o.far ? -1 : 1;
    if (m === 'ko') { const k = r * 0.5; return E(x, y, r, r, '#fff') + ln(`M${n(x - k)} ${n(y - k)}L${n(x + k)} ${n(y + k)}M${n(x + k)} ${n(y - k)}L${n(x - k)} ${n(y + k)}`, dark, r * 0.3); }
    if (m === 'hurt') { const k = r * 0.48; return E(x, y, r, r, lt(lid, 0.5)) + ln(`M${n(x + k * s)} ${n(y - k * 1.1)}L${n(x - k * s * 0.8)} ${n(y)}L${n(x + k * s)} ${n(y + k * 1.1)}`, dark, r * 0.32); }
    const lx = x - r * (o.dx == null ? 0.3 : o.dx), ly = y + r * (o.dy == null ? 0.1 : o.dy), id = uid(), t = o.t == null ? -14 : o.t, k = o.k == null ? 0.34 : o.k;
    D.push(`<clipPath id="${id}"><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/></clipPath>`);
    const Rr = r * 1.3;
    return E(x, y, r, r, o.c || '#fff') + `<g clip-path="url(#${id})">${E(x + r * 0.35, y + r * 0.45, r, r, dk(o.c || '#dfeaf2', 0.5), { opacity: 0.35 })}${o.i ? E(lx, ly, r * 0.64, r * 0.64, o.i) : ''}${E(lx, ly, r * (o.i ? 0.42 : 0.55), r * (o.i ? 0.46 : 0.6), dark)}${E(lx - r * 0.16, ly - r * 0.2, r * 0.2, r * 0.2, '#fff')}${k ? `<rect x="${n(x - Rr)}" y="${n(y - r * 1.5)}" width="${n(Rr * 2)}" height="${n(r * 0.5 + 2 * r * k)}" fill="${lid}" transform="rotate(${t} ${n(x)} ${n(y)})"/><rect x="${n(x - Rr)}" y="${n(y - r + 2 * r * k - r * 0.14)}" width="${n(Rr * 2)}" height="${n(r * 0.17)}" fill="${dk(lid, 1.6)}" transform="rotate(${t} ${n(x)} ${n(y)})"/>` : ''}</g>`;
  };
  /* a pair of eyes for a left-facing face: near eye on the right, far eye on the left */
  const LOOK = [[14, 0.34], [3, 0.46], [18, 0.3], [12, 0.2], [-7, 0.27], [15, 0.4], [0, 0.34], [20, 0.36], [9, 0.24]]; let look = LOOK[0];
  const eyes = (x, y, r, o = {}) => { o = Object.assign({ t: look[0], k: look[1] }, o); return cls('b-eye', eye(x - r * (o.gap || 1.55), y - r * 0.06, r * 0.84, Object.assign({}, o, { far: 1, t: o.t })) + eye(x, y, r, Object.assign({}, o, { t: -o.t }))); };
  const mouth = (x, y, w, o = {}) => {
    const m = o.m, c = '#5a1a2c', T = '#fffdf4', k = o.s || 'grin';
    if (m === 'hurt') return p(blob([[x - w * 0.55, y + w * 0.3], [x, y - w * 0.05], [x + w * 0.55, y + w * 0.25], [x + w * 0.3, y + w * 0.75], [x - w * 0.35, y + w * 0.75]]), c) + p(rr(x - w * 0.3, y + w * 0.06, w * 0.56, w * 0.2, 2), T);
    if (m === 'ko') return ln(`M${n(x - w * 0.8)} ${n(y + w * 0.3)}Q${n(x - w * 0.3)} ${n(y - w * 0.1)} ${n(x)} ${n(y + w * 0.25)}T${n(x + w * 0.8)} ${n(y + w * 0.1)}`, c, w * 0.2) + p(`M${n(x - w * 0.1)} ${n(y + w * 0.3)}h${n(w * 0.56)}v${n(w * 0.5)}a${n(w * 0.28)} ${n(w * 0.28)} 0 0 1 ${n(-w * 0.56)} 0Z`, '#ff7f8e');
    const d = `M${n(x - w)} ${n(y + w * 0.1)}Q${n(x)} ${n(y + w * 0.42)} ${n(x + w)} ${n(y - w * 0.3)}Q${n(x + w * 0.85)} ${n(y + w * 0.95)} ${n(x - w * 0.05)} ${n(y + w * 0.98)}Q${n(x - w * 0.85)} ${n(y + w * 0.9)} ${n(x - w)} ${n(y + w * 0.1)}Z`;
    if (k === 'smirk') return ln(`M${n(x - w * 0.8)} ${n(y + w * 0.25)}Q${n(x + w * 0.2)} ${n(y + w * 0.75)} ${n(x + w * 0.9)} ${n(y - w * 0.15)}M${n(x + w * 0.75)} ${n(y - w * 0.3)}q${n(w * 0.25)} 0 ${n(w * 0.32)} ${n(w * 0.3)}`, o.c || c, w * 0.2) + p(`M${n(x - w * 0.35)} ${n(y + w * 0.4)}l${n(w * 0.42)} ${n(w * 0.04)}l${n(-w * 0.2)} ${n(w * 0.44)}Z`, T);
    if (k === 'oh') return E(x, y + w * 0.4, w * 0.42, w * 0.5, c) + E(x, y + w * 0.62, w * 0.25, w * 0.2, '#ff7f8e');
    const id = uid(); D.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
    const teeth = k === 'fang' ? p(`M${n(x - w * 0.72)} ${n(y - w * 0.1)}h${n(w * 0.42)}l${n(-w * 0.2)} ${n(w * 0.8)}ZM${n(x + w * 0.2)} ${n(y - w * 0.1)}h${n(w * 0.42)}l${n(-w * 0.2)} ${n(w * 0.85)}Z`, T)
      : k === 'gap' ? p(rr(x - w * 0.46, y - w * 0.2, w * 0.4, w * 0.8, w * 0.1), T) + p(rr(x + w * 0.18, y - w * 0.3, w * 0.34, w * 0.75, w * 0.1), T)
        : k === 'saw' ? p(`M${n(x - w)} ${n(y - w * 0.3)}h${n(w * 2)}v${n(w * 0.3)}` + [0, 1, 2, 3, 4].map((i) => `L${n(x + w - w * 0.4 * i - w * 0.2)} ${n(y + w * 0.62 + i * w * 0.02)}L${n(x + w - w * 0.4 * (i + 1))} ${n(y + w * (0.2 + i * 0.04))}`).join('') + 'Z', T)
          : p(`M${n(x - w)} ${n(y - w * 0.2)}Q${n(x)} ${n(y + w * 0.75)} ${n(x + w)} ${n(y)}V${n(y - w)}H${n(x - w)}Z`, T) + ln(`M${n(x - w * 0.4)} ${n(y)}v${n(w * 0.6)}M${n(x + w * 0.1)} ${n(y)}v${n(w * 0.6)}M${n(x + w * 0.55)} ${n(y - w * 0.2)}v${n(w * 0.6)}`, '#d9cfc4', w * 0.06);
    return p(d, c) + `<g clip-path="url(#${id})">${E(x + w * 0.05, y + w * 1.02, w * 0.5, w * 0.32, '#ff7f8e')}${teeth}</g>`;
  };
  const leg = (P, c, w = 9, foot = 7) => p(taper(P, w, w * 0.62), c) + (foot ? E(P[P.length - 1][0] - foot * 0.35, P[P.length - 1][1], foot, foot * 0.62, dk(c, 0.6)) : '');
  const ant = (P, c, w = 4, tip = 5, tc) => ln(curve(P), c, w) + (tip ? form(ell(P[P.length - 1][0], P[P.length - 1][1], tip), tc || c, { b: tip * 0.5, a: tip * 0.24 }) : '');
  /* small props the bugs carry, drawn round 0,0 */
  const ACC = {
    pin: (t) => form(ell(0, 0, 12), '#fff6dc', { sh: '#e4c78f', b: 3, a: 1 }) + txt(0, 3.6, t, t.length > 3 ? 7.4 : t.length > 2 ? 9 : 11, '#8a2e2a'),
    tag: (t) => ln('M0 -22Q8 -16 0 -8', '#7a5532', 2) + form('M-13 -4L0 -11L13 -4V15H-13Z', '#f7d58b', { sh: '#d99f4c', b: 3, a: 1.2 }) + E(0, -4.6, 2, 2, '#7a5532') + txt(0, 8.6, t, t.length > 3 ? 8 : 10, '#7a3423'),
    sign: (t) => p(rr(-2.5, 0, 5, 40, 2), '#8a5a2f') + form('M-20 -12L18 -14L20 6L-18 8Z', '#e2b06a', { sh: '#b97d3d', b: 3, a: 1.4, over: ln('M6 -14L2 -7L8 -3L4 8', '#7a4a22', 1.6) }) + txt(-2, 1.4, t, t.length > 3 ? 10 : 12, '#6a341d'),
    flag: (t) => ln('M0 26V-22', '#7a5532', 3.4) + form('M1 -21C10 -26 18 -16 30 -21V-3C18 2 10 -8 1 -3Z', '#ff6f61', { b: 3, a: 1.2 }) + txt(15, -8, t, t.length > 3 ? 7 : 9.5, '#fff8e6'),
    clock: () => form(ell(0, 0, 13), '#e3a83c', { b: 3 }) + E(0, 0, 9.4, 9.4, '#fffaf0') + ln('M0 -6V0L4.5 2.5', '#5a2b25', 2.2) + p(rr(-3, -18, 6, 5, 2), '#c5822b'),
    plaster: () => g(form(rr(-13, -5, 26, 10, 5), '#ffd9b0', { sh: '#e8ac7c', b: 2, a: 1 }) + p(rr(-4.5, -5, 9, 10, 1), '#f3bd90'), 'rotate(-24)'),
    bow: () => form('M0 0C-8 -11 -19 -10 -18 0C-19 10 -8 11 0 0C8 -11 19 -10 18 0C19 10 8 11 0 0Z', '#e4483b', { b: 3, a: 1.4 }) + E(0, 0, 4.5, 5, '#b92c36'),
  };
  const acc = (o, k) => (o ? at(o[1], o[2], ACC[o[0]](k), o[3] || 1, o[4] || 0) : '');
  const TAG = ('[0],i++,n²,O(n),>>,x2,2D,<>,max,,abba,[:],%,#,++,{ },==,a=b,ab*,,+=,{k},><,rw,~~,k=3,[  ],set,012,,pop,(],+-,>,<,1st,min,deq,undo,,next,del,rev,1:2,loop,a+b,n-1,<=>,LRU,,n=0,call,s[1:],2^n,{a},n!,cut,Q,maze,'
    + ',swap,a|b,piv,cnt,a=a,mid,lo,rot,fit,,root,pre,row,<,LCA,h+1,heap,top,trie,,u-v,BFS,DFS,~,1>2,odd,find,min,MST,,me!,101,memo,dp,25c,kg,grid,LCS,LIS,').split(',');

  /* stage: put a whole creature into its mood pose */
  const pose = (m, body, o = {}) => g(body, m === 'ko' ? (o.ko || 'translate(4 12) rotate(12 100 170)') : m === 'hurt' ? 'translate(7 3) rotate(6 100 176)' : '');

  /* --- region 1: dome beetles --------------------------------------- */
  const PAT = {
    spots: (c) => [[92, 76, 9], [124, 70, 11], [150, 92, 10], [108, 104, 12], [138, 122, 13], [82, 116, 9], [104, 138, 8], [166, 128, 8]].map((q) => E(q[0], q[1], q[2], q[2] * 0.9, c)).join(''),
    bands: (c) => ln('M92 40C74 80 76 130 88 170M122 40C116 80 116 130 120 170M150 46C156 80 156 130 152 170', c, 12),
    steps: (c) => ln('M50 146L74 146V126H98V106H122V86H146V66H176', c, 11) + ln('M80 164H112V144H136V124H160V104H190', c, 11),
    rings: (c) => [[96, 98, 17], [142, 92, 20], [122, 136, 15], [170, 134, 13]].map((q) => ln(ell(q[0], q[1], q[2]), c, 7) + E(q[0], q[1], q[2] * 0.3, q[2] * 0.3, c)).join(''),
    zig: (c) => ln('M50 112L70 92L88 112L106 92L124 112L142 92L160 112L178 92L196 112M50 146L70 126L88 146L106 126L124 146L142 126L160 146L178 126L196 146', c, 9),
    grow: (c) => [0, 1, 2, 3].map((i) => p(rr(70 + i * 13 + [0, 6, 16, 32][i], 142 - [10, 20, 38, 66][i], [12, 14, 18, 24][i], [10, 20, 38, 66][i] + 40, 5), c)).join(''),
    check: (c) => { let s = ''; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) s += `M${58 + i * 23} ${46 + j * 21}q11 -5 23 0v21q-11 -5 -23 0Z`; return p(s, c); },
    half: (c) => p('M124 20C108 70 108 120 124 180H220V20Z', c) + ln('M90 96H104M97 89L90 96L97 103M144 96H158M151 89L158 96L151 103', '#fff6dc', 5),
    peaks: (c) => p('M40 170V140L66 112L84 134L112 78L136 122L154 102L200 150V170Z', c),
  };
  const R1 = [
    { c: '#2fb3a8', h: '#23707c', q: '#fff1cf', pat: 'spots', W: 64, H: 82, a: 'pin' },
    { c: '#ff9a3d', h: '#8d3a2a', q: '#7f3426', pat: 'bands', W: 66, H: 74, horn: 'club', s: 'gap', a: 'tag' },
    { c: '#8cc63f', h: '#3f7d3b', q: '#e9f7a4', pat: 'steps', W: 56, H: 100, horn: 'rhino', s: 'fang' },
    { c: '#e2543f', h: '#5b2433', q: '#ffd9a0', pat: 'rings', W: 72, H: 66, horn: 'two', s: 'saw' },
    { c: '#ffcd38', h: '#4a3a34', q: '#5a4036', pat: 'zig', W: 62, H: 84, horn: 'curl', s: 'smirk' },
    { c: '#4aa8dd', h: '#275680', q: '#cdeeff', pat: 'grow', W: 68, H: 88, horn: 'club', s: 'grin' },
    { c: '#f7a9b4', h: '#a13f5a', q: '#fff4ea', pat: 'check', W: 66, H: 80, horn: 'two', s: 'gap' },
    { c: '#3f8f7f', h: '#5c3b2e', q: '#e87d3e', pat: 'half', W: 64, H: 78, horn: 'antler', s: 'fang' },
    { c: '#37506b', h: '#233246', q: '#f5b93c', pat: 'peaks', W: 70, H: 96, horn: 'crown', s: 'saw' },
  ];
  const beetle = (v, m, t) => {
    const o = R1[v], cx = 114, W = o.W, H = o.H, L = cx - W, hx = L + 4, hy = 126, dc = dk(o.h, 0.9);
    const shell = `M${L} 152C${L - 6} ${n(150 - H * 1.3)} ${cx + W + 6} ${n(150 - H * 1.3)} ${cx + W + 1} 144C${cx + W} 156 ${cx + W * 0.6} 160 ${cx} 160C${cx - W * 0.5} 160 ${L + 6} 158 ${L} 152Z`;
    const top = 150 - H * 0.985;
    const far = [0.35, 0.95, 1.5].map((k) => leg([[L + W * k, 146], [L + W * k - 4, 162], [L + W * k - 8, 174]], dk(o.h, 1.5), 9, 6)).join('');
    const near = [0.5, 1.08, 1.68].map((k) => leg([[L + W * k, 148], [L + W * k + 5, 166], [L + W * k - 2, 182]], o.h, 11, 8)).join('');
    const horn = { club: () => ant([[hx - 2, 104], [hx - 10, 82], [hx - 24, 72]], dc, 4, 6, o.c) + ant([[hx + 12, 102], [hx + 12, 78], [hx + 2, 62]], o.h, 4.5, 7, o.c),
      rhino: () => form(`M${hx - 16} 112C${hx - 24} 90 ${hx - 26} 74 ${hx - 14} 54C${hx - 10} 74 ${hx - 2} 86 ${hx + 10} 102Z`, '#fff1cf', { sh: '#dfb676', b: 5 }),
      two: () => form(`M${hx - 14} 106C${hx - 26} 96 ${hx - 26} 84 ${hx - 20} 76C${hx - 14} 86 ${hx - 8} 92 ${hx} 100Z`, '#fff1cf', { sh: '#dfb676', b: 4 }) + form(`M${hx + 4} 102C${hx + 2} 86 ${hx + 8} 74 ${hx + 18} 68C${hx + 16} 82 ${hx + 20} 92 ${hx + 22} 102Z`, '#fff1cf', { sh: '#dfb676', b: 4 }),
      curl: () => ln(`M${hx - 4} 104C${hx - 14} 78 ${hx - 34} 80 ${hx - 32} 92C${hx - 30} 100 ${hx - 20} 96 ${hx - 22} 90`, dc, 4.5) + ln(`M${hx + 10} 102C${hx + 8} 70 ${hx - 14} 66 ${hx - 14} 78C${hx - 13} 87 ${hx - 3} 84 ${hx - 5} 77`, o.h, 5),
      antler: () => p(taper([[hx - 8, 108], [hx - 18, 90], [hx - 14, 72]], 9, 4), dc) + p(taper([[hx - 17, 92], [hx - 30, 82]], 6, 3), dc) + p(taper([[hx + 10, 104], [hx + 6, 82], [hx + 14, 62]], 10, 4), o.h) + p(taper([[hx + 6, 84], [hx - 6, 70]], 7, 3), o.h),
      crown: () => form(`M${hx - 24} 108L${hx - 34} 78L${hx - 16} 90L${hx - 8} 66L${hx + 4} 88L${hx + 20} 70L${hx + 20} 104Z`, '#f5b93c', { b: 5 }) }[o.horn];
    return pose(m, cls('b-leg', far) + cls('b-wing', form(shell, o.c, { b: 13, a: 3, rim: lt(o.c), so: 0.8, in: PAT[o.pat](o.q) + p(`M${L + 14} 152C${L + 6} ${n(top + 16)} ${cx + W - 26} ${n(top - 8)} ${cx + W + 6} 118V20H0V152Z`, '#fff', { opacity: 0.16 }), over: ln(`M${L + 18} 120C${L + 30} ${n(top + 14)} ${cx + W - 34} ${n(top + 2)} ${cx + W - 4} 118`, dk(o.c, 1.8), 3, { opacity: 0.7 }) }) + p(`M${cx - W * 0.42} ${n(top + H * 0.3)}C${cx - W * 0.3} ${n(top + H * 0.2)} ${cx - W * 0.12} ${n(top + H * 0.13)} ${cx} ${n(top + H * 0.13)}`, 'none', { stroke: '#fff', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0.75 }))
      + cls('b-leg', near)
      + cls('b-body', form(`M${L - 2} 96C${L + 26} 88 ${L + 40} 116 ${L + 32} 152C${L + 16} 162 ${L - 4} 158 ${L - 8} 148Z`, lt(o.h, 0.45), { b: 7 }) + (horn ? horn() : '') + form(ell(hx, hy, 29, 28), o.h, { b: 9, a: 2.6 }) + eyes(hx + 1, hy - 9, 14, { m, lid: lt(o.h, 0.35), i: o.c }) + mouth(hx - 9, hy + 8, 12, { m, s: o.s })
        + acc(v === 0 ? ['pin', 100, 128] : v === 1 ? ['tag', 74, 176, 0.9] : v === 3 ? ['sign', 176, 92, 1, 10] : v === 4 ? ['pin', 124, 134] : v === 6 ? ['bow', 58, 160] : v === 7 ? null : v === 8 ? ['pin', 146, 138, 1.1] : null, t)),
    { ko: 'translate(0 204) scale(1 -1) translate(0 -6) rotate(-6 100 150)' });
  };

  /* --- region 2: flies and gnats ------------------------------------ */
  const R2 = [
    { c: '#3fb6a4', e: '#ff7b6b', w: 'round', ab: 'bands', q: '#eafbe6', R: 34, tuft: 1 },
    { c: '#f48fb1', e: '#46c2b3', w: 'point', ab: 'cut', q: '#fff3e0', R: 32, s: 'smirk' },
    { c: '#ffc44d', e: '#5a8fd8', w: 'round', ab: 'dots', q: '#c9572e', R: 40, s: 'gap', a: ['pin', 146, 130] },
    { c: '#d6506e', e: '#ffd35c', w: 'double', ab: 'bands', q: '#7c2342', R: 36, s: 'saw', a: ['plaster', 126, 92] },
    { c: '#7c9a3b', e: '#ff8a5c', w: 'tiny', ab: 'swirl', q: '#eef0a2', R: 46, s: 'grin' },
    { c: '#5a6f86', e: '#8fe0c4', w: 'leaf', ab: 'bands', q: '#c6d6e2', R: 34, s: 'fang', a: ['tag', 118, 150] },
    { c: '#ef7d3c', e: '#7fd4e8', w: 'point', ab: 'twin', q: '#fff1d0', R: 38, s: 'gap' },
    { c: '#8d6ac0', e: '#ffe07a', w: 'heart', ab: 'dots', q: '#e8d6ff', R: 36, s: 'smirk', a: ['bow', 84, 126] },
    { c: '#2f5d6b', e: '#f2596b', w: 'torn', ab: 'chev', q: '#ffcf5a', R: 40, s: 'saw', a: ['flag', 164, 86, 1, 14] },
  ];
  const FW = {
    round: 'M0 0C-10 -34 4 -78 36 -82C68 -84 72 -44 46 -20C32 -6 14 2 0 0Z', point: 'M0 0C6 -40 36 -84 84 -92C86 -58 60 -16 0 0Z', tiny: 'M0 0C-8 -18 -2 -40 16 -42C34 -42 36 -20 22 -8Z',
    leaf: 'M0 0C-6 -44 22 -66 30 -92C52 -70 62 -34 30 -10C18 -2 8 1 0 0Z', heart: 'M0 0C-22 -34 -18 -72 8 -76C22 -78 30 -66 32 -58C42 -72 70 -68 68 -46C66 -22 28 -6 0 0Z',
    torn: 'M0 0C-8 -40 8 -78 32 -84L38 -66L52 -80L56 -58L74 -60L64 -40L76 -30C52 -12 24 0 0 0Z', double: 'M0 0C4 -34 30 -78 72 -90C82 -62 56 -22 0 0Z',
  };
  const fly = (v, m, t) => {
    const o = R2[v], c = o.c, R = o.R, ax = 132, ay = 122, wing = FW[o.w];
    const vein = ln(o.w === 'tiny' ? 'M3 -5C8 -16 12 -24 18 -30' : 'M4 -6C14 -30 24 -48 36 -64M8 -6C24 -22 36 -32 50 -40', '#fff', 2.6, { opacity: 0.8 });
    const W = (x, y, r, s, op) => at(x, y, p(wing, lg(mix('#e6fbff', o.e, 0.14), mix('#a8dfe6', o.e, 0.3)), { opacity: op }) + vein + ln(wing, '#fff', 2.4, { opacity: 0.85 }), s, r);
    const ab = { bands: () => ln('M118 70C106 100 108 140 122 170M144 70C134 100 136 140 146 170M168 80C160 104 160 136 166 160', o.q, 9), cut: () => p('M136 60C122 100 122 140 138 180H210V60Z', o.q), dots: () => [[120, 104, 7], [142, 98, 8], [130, 128, 8], [154, 122, 9], [116, 146, 6], [142, 148, 7], [166, 104, 5]].map((q) => E(q[0], q[1], q[2], q[2], o.q)).join(''),
      swirl: () => ln('M138 124C138 116 150 116 150 126C150 140 128 140 126 124C124 104 150 98 160 116C170 138 150 156 130 152', o.q, 6), twin: () => E(130, 108, 13, 13, o.q) + E(152, 130, 13, 13, o.q) + E(130, 108, 5.5, 5.5, c) + E(152, 130, 5.5, 5.5, c), chev: () => ln('M112 80L130 122L112 164M132 76L152 122L132 168M154 80L172 122L154 164', o.q, 7) }[o.ab]();
    const dgl = (x, y, k, c2) => leg([[x, y], [x - 5, y + 14], [x + 2, y + 26 + k]], c2, 7, 5);
    const ec = o.e, big = 21;
    const E2 = (x, y, r, far) => (m === 'ko' || m === 'hurt' ? E(x, y, r * 0.96, r * 1.1, ec) + eye(x, y, r * 0.8, { m, lid: ec, far }) : form(ell(x, y, r * 0.96, r * 1.12), ec, { b: 5, a: 2, over: [[-0.3, -0.7], [0.2, -0.55], [0.55, -0.1], [0.5, 0.4], [0.1, 0.72], [-0.4, 0.6]].map((q) => E(x + q[0] * r, y + q[1] * r * 1.1, r * 0.13, r * 0.13, lt(ec, 1.3), { opacity: 0.8 })).join('') }) + E(x - r * 0.24, y + r * 0.08, r * 0.46, r * 0.54, '#1a2030') + E(x - r * 0.4, y - r * 0.16, r * 0.17, r * 0.19, '#fff')
      + ln(far ? `M${n(x - r * 0.8)} ${n(y - r * 0.95)}L${n(x + r * 0.8)} ${n(y - r * 0.55)}` : `M${n(x - r * 0.95)} ${n(y - r * 0.5)}L${n(x + r * 0.7)} ${n(y - r * 1.1)}`, dk(c, 2), 5));
    const ws = o.w === 'tiny' ? 1.05 : 0.82;
    return pose(m, cls('b-wing', (o.w === 'double' ? W(112, 94, 44, 0.74, 0.7) : '') + W(110, 90, -18, ws * 0.92, 0.72))
      + cls('b-leg', dgl(94, 126, 0, dk(c, 1.6)) + dgl(114, 134, 4, dk(c, 1.6)))
      + cls('b-body', form(`M${ax - R} ${ay - 8}C${ax - R + 4} ${ay - R * 1.1} ${ax + R * 0.9} ${ay - R} ${ax + R * 1.05} ${ay + 8}C${ax + R * 1.1} ${ay + R * 0.9} ${ax - R * 0.1} ${ay + R * 1.35} ${ax - R * 0.8} ${ay + R * 0.6}Z`, c, { b: 11, a: 2.6, rim: lt(c), so: 0.75, in: ab }) + form(ell(94, 104, 25, 24), lt(c, 0.25), { b: 8 }))
      + cls('b-leg', dgl(86, 124, 4, dk(c, 0.7)) + dgl(104, 130, 8, dk(c, 0.7)) + dgl(124, ay + R * 0.7 - 4, 2, dk(c, 0.7)))
      + cls('b-body', form(ell(62, 98, 30, 29), c, { b: 9 }) + (o.tuft ? ln('M66 70C64 60 70 54 78 52M72 72C74 62 82 60 88 62M60 70C56 62 58 54 62 50', dk(c, 1.4), 4) : ant([[56, 72], [48, 56], [38, 52]], dk(c, 1.4), 3.6, 4.5) + ant([[68, 72], [66, 54], [58, 44]], dk(c, 1), 4, 5))
        + mouth(54, 112, 11, { m, s: o.s || 'grin' }) + cls('b-eye', E2(43, 87, big * 0.8, 1) + E2(71, 89, big, 0)) + acc(o.a, t))
      + cls('b-wing', W(102, 94, 10, ws, 0.9)));
  };

  /* --- region 3: caterpillars and inchworms ------------------------- */
  const R3 = [
    { c: '#7ccb4f', c2: '#a9e36b', P: [[176, 170], [166, 142], [146, 118], [118, 108], [94, 122], [82, 146], [74, 166]], r: 15, hx: 52, hy: 142, pose: 'arch' },
    { c: '#ff9d4a', c2: '#ffd36b', P: [[172, 166], [156, 168], [138, 168], [116, 162], [98, 146], [84, 124]], r: 18, hx: 66, hy: 96, s: 'gap', hair: 1, a: ['tag', 100, 112, 0.9] },
    { c: '#4fb5c9', c2: '#e9f8f4', P: [[178, 138], [176, 162], [156, 172], [134, 162], [126, 140], [112, 122], [92, 116]], r: 16, hx: 62, hy: 108, s: 'smirk', horn: 1 },
    { c: '#e8596a', c2: '#ffb3a3', P: [[178, 160], [164, 132], [146, 158], [122, 132], [98, 156]], r: 17, hx: 66, hy: 134, s: 'fang', a: ['pin', 146, 160] },
    { c: '#3d9a6d', c2: '#8fd694', P: [[184, 170], [168, 134], [146, 100], [116, 84], [92, 100], [84, 132], [76, 160]], r: 14, hx: 50, hy: 146, s: 'saw', spike: 1 },
    { c: '#f3c63f', c2: '#4a4238', P: [[176, 162], [160, 164], [142, 164], [122, 162], [102, 156], [86, 142]], r: 18, hx: 66, hy: 122, s: 'grin', a: ['sign', 160, 108] },
    { c: '#b98ad0', c2: '#f3d3ee', P: [[174, 160], [164, 138], [146, 122], [122, 120], [100, 136], [88, 158]], r: 19, hx: 58, hy: 138, s: 'gap', hair: 1 },
    { c: '#5b7fd1', c2: '#ffcf5a', P: [[160, 100], [178, 122], [170, 150], [146, 162], [120, 156], [104, 136], [88, 118]], r: 16, hx: 64, hy: 96, s: 'fang', horn: 1, a: ['clock', 148, 164] },
    { c: '#e4483b', c3: '#4b8fd6', c2: '#fff4e0', P: [[174, 164], [160, 166], [144, 162], [126, 152], [110, 134], [100, 112]], r: 18, hx: 78, hy: 86, s: 'saw', spike: 1 },
  ];
  const cater = (v, m, t) => {
    const o = R3[v], hc = o.c, G = 178, C = packed(o.P, o.r * 1.42), K = C.length;
    let near = '', body = '';
    C.forEach((q, i) => {
      const r = o.r * (0.78 + 0.26 * i / (K - 1)), col = o.c3 ? [o.c, o.c2, o.c3][i % 3] : i % 2 ? o.c2 : o.c;
      if (q[1] + r > G - 26) near += leg([[q[0] - 3, q[1] + r * 0.5], [q[0] - 5, G - 4]], dk(o.c, 1.3), 9, 6);
      if (o.spike && i % 2 === 0) { const a = Math.atan2(q[1] - 150, q[0] - 118); body += form(`M${n(q[0] + Math.cos(a + 0.7) * r)} ${n(q[1] + Math.sin(a + 0.7) * r)}L${n(q[0] + Math.cos(a) * (r + 13))} ${n(q[1] + Math.sin(a) * (r + 13))}L${n(q[0] + Math.cos(a - 0.7) * r)} ${n(q[1] + Math.sin(a - 0.7) * r)}Z`, '#ffe3a6', { b: 3, a: 1.2 }); }
      if (o.hair) body += ln(`M${n(q[0])} ${n(q[1] - r + 2)}q-3 -9 -9 -12M${n(q[0] + 4)} ${n(q[1] - r + 2)}q3 -9 9 -11`, dk(o.c, 1.5), 3);
      body += form(ell(q[0], q[1], r * 1.04, r), col, { b: 5.5, a: 2, over: o.pose === 'arch' ? E(q[0] + 1, q[1] + 2, 4, 4, dk(col, 1)) : '' });
    });
    const x = o.hx, y = o.hy, hr = 27;
    return pose(m, cls('b-leg', near) + cls('b-body', body)
      + cls('b-body', (o.horn ? form(`M${x - 6} ${y - 20}C${x - 12} ${y - 36} ${x - 8} ${y - 48} ${x + 2} ${y - 54}C${x + 2} ${y - 42} ${x + 8} ${y - 34} ${x + 14} ${y - 22}Z`, '#fff1cf', { b: 4 }) : ant([[x - 6, y - 22], [x - 14, y - 40], [x - 26, y - 44]], dk(hc, 1.4), 4, 5.5, o.c2) + ant([[x + 10, y - 22], [x + 12, y - 42], [x + 4, y - 54]], dk(hc, 1), 4.4, 6.5, o.c2))
        + form(ell(x, y, hr * 1.06, hr), hc, { b: 8.5, a: 2.6, rim: lt(hc) }) + E(x + 14, y + 8, 6, 4, '#ff6f61', { opacity: 0.45 }) + eyes(x + 1, y - 7, 13.5, { m, lid: lt(hc, 0.3), t: v % 3 === 1 ? 4 : 14 }) + mouth(x - 9, y + 8, 11, { m, s: o.s }) + acc(o.a, t)));
  };

  /* --- region 4: snails under stacked shells, and stacked beetles --- */
  const spiral = (x, y, r, c, q) => form(ell(x, y, r, r * 0.94), c, { b: r * 0.24, a: 2.4, rim: lt(c), so: 0.85, in: ln(`M${n(x + r * 0.08)} ${n(y + r * 0.08)}c${n(r * 0.18)} ${n(-r * 0.22)} ${n(-r * 0.3)} ${n(-r * 0.3)} ${n(-r * 0.34)} ${n(r * 0.04)}c0 ${n(r * 0.42)} ${n(r * 0.76)} ${n(r * 0.36)} ${n(r * 0.76)} ${n(-r * 0.14)}c0 ${n(-r * 0.7)} ${n(-r * 1.1)} ${n(-r * 0.66)} ${n(-r * 1.16)} ${n(r * 0.1)}c0 ${n(r * 0.6)} ${n(r * 0.5)} ${n(r * 0.8)} ${n(r * 0.9)} ${n(r * 0.8)}`, q, r * 0.17) });
  const disc = (x, y, w, h, c) => form(rr(x - w / 2, y - h, w, h, h / 2), c, { b: h * 0.3, a: 2 });
  const mini = (x, y, w, c, h, m, s) => { const L = x - w; return [0.5, 1.1, 1.6].map((k) => leg([[L + w * k, y - 6], [L + w * k - 2, y + 5]], h, 6, 4.5)).join('') + form(`M${n(L)} ${n(y)}C${n(L - 2)} ${n(y - w * 1.24)} ${n(x + w + 2)} ${n(y - w * 1.24)} ${n(x + w)} ${n(y)}Q${n(x)} ${n(y + 6)} ${n(L)} ${n(y)}Z`, c, { b: 7, a: 2.2, in: E(x - 2, y - w * 0.66, 6, 5, h) + E(x + w * 0.5, y - w * 0.4, 7, 6, h) + E(x + w * 0.02, y - w * 0.16, 6, 5, h), so: 0.8 }) + form(ell(L + 5, y - w * 0.34, w * 0.42, w * 0.4), h, { b: 4, a: 1.6 }) + eyes(L + 7, y - w * 0.44, w * 0.21, { m, lid: lt(h, 0.4) }) + (s ? mouth(L + 1, y - w * 0.18, w * 0.18, { m, s }) : ''); };
  const R4 = [
    { b: '#ffd59a', sh: () => spiral(122, 112, 44, '#e2653d', '#ffd08a') },
    { b: '#9fd3b4', s: 'smirk', sh: (t) => spiral(128, 122, 36, '#3a9d9a', '#c8f1df') + spiral(120, 66, 25, '#ffc64a', '#c9702a') + acc(['tag', 166, 112], t) },
    { b: '#f0b7a0', s: 'gap', sh: () => spiral(132, 128, 32, '#c94a3b', '#ffd2a8') + spiral(122, 82, 25, '#f2a33c', '#fff0c4') + spiral(128, 46, 17, '#4fae9f', '#e2fbe8') },
    { b: '#c8dd7c', s: 'fang', sh: () => [['#a9432a', 96], ['#f0a04b', 84], ['#3a9d9a', 70], ['#ffd766', 56], ['#d9583f', 40]].map((q, i) => disc(124 + [0, 4, -3, 5, 0][i], 156 - i * 21, q[1], 22, q[0])).join('') },
    { b: '#a9c4d6', s: 'saw', sh: (t) => form(rr(82, 78, 82, 76, 8), '#c98544', { b: 10, over: ln('M82 104H164M82 130H164M108 78V104M136 104V130M112 130V154', '#8a5228', 3.4) + [[90, 86], [156, 86], [90, 146], [156, 146]].map((q) => E(q[0], q[1], 2.6, 2.6, '#ffe0a0')).join('') }) + form('M74 82L88 62H158L172 82Z', '#e0a35c', { b: 5 }) + acc(['pin', 124, 116, 1.1], t) },
    { b: '#ffc7b8', s: 'smirk', sh: () => form('M82 150C86 122 106 84 134 40C142 38 146 42 148 50C158 92 166 122 166 150C146 162 100 162 82 150Z', '#5fb7a6', { b: 12, a: 3, in: ln('M74 138Q124 156 176 126M84 114Q126 130 172 100M98 90Q128 102 166 76M112 66Q134 76 158 54', '#e9fbe0', 8) }) },
    { b: '#e6c36b', s: 'grin', sh: () => spiral(100, 126, 29, '#4b87b8', '#cfeaf7') + spiral(152, 128, 29, '#e2653d', '#ffe0b0') + spiral(126, 80, 24, '#8bbf4d', '#f2f8bd') },
    { b: '#d7a5b6', s: 'fang', sh: (t) => form('M84 96L94 154C110 162 142 162 158 154L168 96Z', '#8f9fae', { b: 9, a: 2.6, in: ln('M86 112Q126 126 166 112M90 136Q126 148 162 136', '#61717f', 5) }) + form(ell(126, 96, 43, 11), '#bfcbd4', { b: 3 }) + E(126, 97, 35, 7.5, '#2f98a2') + ln('M84 94C84 48 168 48 168 94', '#61717f', 5) + acc(['tag', 126, 134], t) },
    { stack: 1 },
  ];
  const snail = (v, m, t) => {
    const o = R4[v];
    if (o.stack) return pose(m, mini(112, 172, 54, '#d9583f', '#4a2130', m, 'saw') + mini(118, 116, 40, '#f5b93c', '#5b3a1f', m, 'smirk') + mini(112, 72, 29, '#3a9d9a', '#1f4a55', m, 'oh'));
    const c = o.b, d = dk(c, 0.9);
    const st = (x, y, x2, y2, r, far) => p(taper([[x, y], [(x + x2) / 2 + 3, (y + y2) / 2], [x2, y2]], 11, 8), far ? d : c) + eye(x2, y2 - 3, r, { m, lid: lt(c, 0.2), far, t: far ? 12 : -14, k: 0.32 });
    return pose(m, cls('b-wing', o.sh(t)) + cls('b-body', st(42, 112, 30, 72, 12, 1)
      + form('M188 178C170 178 160 156 122 154C96 152 90 150 84 128C80 108 66 100 50 102C32 104 24 118 26 134C28 156 34 180 60 180C100 184 150 182 188 178Z', c, { b: 8, a: 2.6, rim: lt(c), over: ln('M58 174H170', dk(c, 0.7), 4, { opacity: 0.6, 'stroke-dasharray': '1 12' }) }))
      + cls('b-eye', st(60, 112, 58, 66, 14.5)) + mouth(44, 128, 12, { m, s: o.s }) + E(66, 134, 6, 4, '#ff6f61', { opacity: 0.45 }));
  };

  /* --- region 5: ants and millipedes joined by rope ----------------- */
  const rope = (x1, y1, x2, y2, sag = 8) => { const d = `M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}`; return ln(d, '#8a5a2f', 8) + ln(d, '#f2cf8d', 5, { 'stroke-dasharray': '3 6' }); };
  const arrow = (x, y, c) => p(`M${x + 9} ${y - 5}H${x}V${y - 11}L${x - 11} ${y}L${x} ${y + 11}V${y + 5}H${x + 9}Z`, c);
  const R5 = [
    { k: 'ant', c: '#d8482f', c2: '#a52c2c', ab: 30, pat: '' },
    { k: 'mil', c: '#f0a03c', c2: '#c9572e', N: 4, s: 'gap' },
    { k: 'ant', c: '#2f8f88', c2: '#ffcf5a', ab: 34, pat: 'band', s: 'fang', a: ['tag', 150, 142, 0.9] },
    { k: 'ant', c: '#6b4a3a', c2: '#d98c4a', ab: 40, pat: 'dot', s: 'smirk', helmet: 1 },
    { k: 'mil', c: '#6fae4a', c2: '#e8f0a0', N: 5, s: 'saw', ring: 1 },
    { k: 'ant', c: '#f2c14a', c2: '#8a4a1f', ab: 30, pat: 'band', s: 'grin', two: 1 },
    { k: 'mil', c: '#4a7fa8', c2: '#ffb48a', N: 4, s: 'fang', box: 1 },
    { k: 'ant', c: '#c2477a', c2: '#ffd7c4', ab: 36, pat: 'dot', s: 'gap', a: ['bow', 74, 142] },
    { k: 'mil', c: '#3b3f54', c2: '#ff8a4a', N: 4, s: 'saw', box: 1, a: ['clock', 130, 126] },
  ];
  const antbug = (v, m, t) => {
    const o = R5[v], c = o.c, d = dk(c, 1.3), x = 52, y = 104;
    const face = (fx, fy) => ant([[fx - 6, fy - 22], [fx - 10, fy - 44], [fx - 30, fy - 46]], d, 4.4, 4.5) + ant([[fx + 10, fy - 22], [fx + 12, fy - 48], [fx - 4, fy - 58]], c, 5, 5.5)
      + form(`M${fx - 28} ${fy - 6}C${fx - 28} ${fy - 30} ${fx + 30} ${fy - 34} ${fx + 32} ${fy - 4}C${fx + 32} ${fy + 20} ${fx + 12} ${fy + 28} ${fx - 6} ${fy + 28}C${fx - 24} ${fy + 28} ${fx - 28} ${fy + 12} ${fx - 28} ${fy - 6}Z`, c, { b: 9, a: 2.6, rim: lt(c) })
      + (o.helmet ? form(`M${fx - 31} ${fy - 12}C${fx - 30} ${fy - 46} ${fx + 32} ${fy - 48} ${fx + 34} ${fy - 12}Q${fx} ${fy - 26} ${fx - 31} ${fy - 12}Z`, '#ffcf3a', { b: 7 }) + form(ell(fx - 4, fy - 30, 7), '#fffbe0', { b: 2 }) : '')
      + eyes(fx + 5, fy - 5, 13, { m, lid: lt(c, 0.35) }) + mouth(fx - 8, fy + 9, 11, { m, s: o.s });
    if (o.k === 'ant') {
      const L = (ax, ay, kx, ky, ex, col, w) => leg([[ax, ay], [kx, ky], [ex, 180]], col, w, 6);
      const ax = 152, ay = 116, R = o.ab;
      const pt = o.pat === 'band' ? ln(`M${ax - 10} 70C${ax - 20} 100 ${ax - 20} 130 ${ax - 10} 160M${ax + 14} 70C${ax + 6} 100 ${ax + 6} 130 ${ax + 14} 160`, o.c2, 9) : o.pat === 'dot' ? E(ax - 10, ay - 12, 8, 8, o.c2) + E(ax + 14, ay - 4, 9, 9, o.c2) + E(ax - 4, ay + 14, 7, 7, o.c2) : '';
      return pose(m, cls('b-leg', L(92, 124, 76, 142, 70, d, 7) + L(102, 124, 104, 150, 112, d, 7) + L(110, 122, 136, 142, 150, d, 7))
        + cls('b-body', rope(110, 116, ax - R + 6, ay + 2, 7) + (o.two ? form(ell(ax + 14, ay + 26, R * 0.7, R * 0.6), o.c2, { b: 6 }) : '') + form(ell(ax, ay, R * 1.08, R * 0.92), c, { b: 10, a: 2.6, rim: lt(c), so: 0.85, in: pt }) + p(`M${n(ax - R * 0.62)} ${n(ay - R * 0.3)}Q${n(ax - R * 0.4)} ${n(ay - R * 0.66)} ${ax} ${n(ay - R * 0.68)}`, 'none', { stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.6 }) + form(ell(100, 116, 18, 16), lt(c, 0.2), { b: 6 }))
        + cls('b-leg', L(90, 126, 62, 146, 50, c, 8.5) + L(100, 128, 92, 154, 92, c, 8.5) + L(110, 126, 128, 150, 134, c, 8.5))
        + cls('b-body', rope(70, 112, 88, 114, 5) + face(x, y) + acc(o.a, t)));
    }
    const N = o.N, X = [], st = 94 / (N - 1);
    for (let i = 0; i < N; i++) X.push([86 + i * st, 138 - Math.sin(i / (N - 1) * Math.PI) * 20 + i * 4]);
    let lg1 = '', body = '';
    X.slice().reverse().forEach((q, j) => {
      const i = N - 1 - j, R = 19 - i * 1.4, col = i % 2 ? o.c2 : c;
      lg1 += leg([[q[0] - 7, q[1] + 8], [q[0] - 13, 164], [q[0] - 12, 180]], dk(c, 1), 7, 5) + leg([[q[0] + 7, q[1] + 8], [q[0] + 9, 164], [q[0] + 6, 180]], dk(c, 1), 7, 5);
      body += (i < N - 1 ? rope(q[0] + 8, q[1], X[i + 1][0] - 6, X[i + 1][1], 0) : ln(`M${n(q[0] + 12)} ${n(q[1])}q14 2 12 16`, '#8a5a2f', 6))
        + form(o.box ? rr(q[0] - R, q[1] - R, R * 2, R * 2, 7) : ell(q[0], q[1], R, R * 1.05), col, { b: 6, a: 2.2, over: o.ring ? ln(ell(q[0], q[1], R * 0.5), dk(col, 0.9), 4) : E(q[0] + R * 0.1, q[1] + 2, R * 0.28, R * 0.28, dk(col, 1.1)) });
    });
    return pose(m, cls('b-leg', lg1) + cls('b-body', rope(66, 118, 82, 134, 2) + body) + cls('b-body', face(54, 104) + acc(o.a, t)));
  };

  /* --- region 6: cave moths ----------------------------------------- */
  /* right-hand wings from a joint at 0,0; the left pair is the same art, flipped and foreshortened */
  const MW = {
    round: ['M0 0C2 -34 26 -66 60 -66C88 -64 88 -28 68 -8C48 8 16 10 0 0Z', 'M0 0C24 0 58 10 60 36C60 58 34 62 20 44C8 30 2 14 0 0Z'],
    luna: ['M0 0C6 -36 34 -70 80 -78C84 -50 70 -20 46 -4C28 6 10 6 0 0Z', 'M0 0C22 -2 48 6 48 28C46 42 40 46 44 62C48 74 40 82 32 74C22 60 6 30 0 0Z'],
    scal: ['M0 0C0 -30 18 -60 50 -68C52 -58 62 -60 66 -52C66 -44 78 -42 78 -32C74 -26 82 -18 76 -10C54 8 18 8 0 0Z', 'M0 0C20 2 56 4 62 18C56 24 62 32 54 38C46 38 46 50 36 50C16 40 4 20 0 0Z'],
    tri: ['M0 0L46 -70C60 -78 72 -70 74 -58L80 -14C80 -2 70 4 60 4Z', 'M0 0L58 6C68 10 66 20 58 26L36 46C26 52 18 46 14 38Z'],
    tiny: ['M0 0C2 -24 22 -46 44 -44C62 -40 58 -16 44 -6C30 4 12 6 0 0Z', 'M0 0C18 0 40 6 40 22C38 36 22 38 12 26C4 18 0 8 0 0Z'],
    leaf: ['M0 0C-2 -40 30 -80 66 -84C70 -58 86 -40 74 -16C52 4 18 10 0 0Z', 'M0 0C26 -4 60 14 54 44C40 52 22 48 10 30C4 20 0 10 0 0Z'],
  };
  const MP = {
    eye: (q, k) => E(48, -38, 15, 15, q) + E(48, -38, 9, 9, k) + E(45, -41, 3, 3, '#fff'), band: (q) => ln('M20 -80C36 -50 40 -20 34 10M50 -84C66 -56 68 -24 62 8', q, 9), moon: (q) => p('M50 -62a24 24 0 1 0 18 34a19 19 0 1 1 -18 -34Z', q), dot: (q) => [[30, -34, 6], [48, -50, 7], [56, -26, 8], [36, -14, 5], [68, -44, 5]].map((a) => E(a[0], a[1], a[2], a[2], q)).join(''),
    ray: (q) => ln('M0 0L40 -90M0 0L66 -76M0 0L90 -46M0 0L90 -14', q, 5), edge: (q) => ln('M10 -90C60 -90 96 -60 84 0', q, 26), two: (q, k) => E(36, -44, 12, 12, q) + E(60, -24, 12, 12, q) + E(36, -44, 5, 5, k) + E(60, -24, 5, 5, k), chev: (q) => ln('M16 -52L46 -36L30 -4M36 -76L72 -46L54 -4', q, 8), ring: (q) => ln(ell(50, -36, 17), q, 6) + ln(ell(50, -36, 7), q, 5),
  };
  const R6 = [
    { c: '#f6e3bd', w: '#f0a68c', q: '#fff4dc', k: '#7c3a4a', sh: 'round', pt: 'eye' },
    { c: '#e7f2df', w: '#6fc9b2', q: '#e9fff2', k: '#1f6d63', sh: 'luna', pt: 'moon', s: 'smirk' },
    { c: '#ffd48a', w: '#e8735a', q: '#ffd98a', k: '#7c2a3a', sh: 'tri', pt: 'chev', s: 'fang' },
    { c: '#cfc4b4', w: '#8c7d74', q: '#e9dccb', k: '#3d3230', sh: 'scal', pt: 'ring', s: 'gap', a: ['tag', 116, 142] },
    { c: '#ffb7c9', w: '#ff7fa8', q: '#ffe6ea', k: '#8f2a55', sh: 'tiny', pt: 'dot', fat: 1.3, s: 'smirk' },
    { c: '#b9e6dc', w: '#3f9fb0', q: '#ffe07a', k: '#17343d', sh: 'round', pt: 'two', s: 'saw', a: ['clock', 98, 140] },
    { c: '#e3b27a', w: '#a8663b', q: '#f7d9a4', k: '#4a2418', sh: 'leaf', pt: 'ray', s: 'gap' },
    { c: '#f7efe2', w: '#3b4a5c', q: '#f2b85c', k: '#1d2733', sh: 'scal', pt: 'edge', s: 'fang', crown: 1 },
    { c: '#d6ee9a', w: '#5fa85a', q: '#eefbc4', k: '#23502f', sh: 'luna', pt: 'band', s: 'grin', a: ['sign', 134, 150] },
  ];
  const mothWings = (o, m) => {
    const [u, l] = MW[o.sh], half = (up) => form(l, mix(o.w, o.c, 0.35), { b: 6, a: 2, in: E(40, 34, 9, 9, o.q) + E(40, 34, 4, 4, o.k) }) + form(u, o.w, { b: 7, a: 2.4, in: MP[o.pt](o.q, o.k), so: 0.75 });
    return cls('b-wing b-wr', at(117, 102, half(), 0.93, m === 'ko' ? 26 : 2)) + cls('b-wing b-wl', g(half(), `translate(82 102) scale(-.86 .93) rotate(${m === 'ko' ? 26 : 2})`));
  };
  const feather = (x, y, x2, y2, c) => { let s = ''; for (let i = 1; i < 7; i++) { const t = i / 7, a = x + (x2 - x) * t, b = y + (y2 - y) * t, w = 9 * Math.sin(t * Math.PI) + 2; s += `M${n(a)} ${n(b)}l${n(-w)} ${n(-w * 0.5)}M${n(a)} ${n(b)}l${n(w)} ${n(-w * 0.7)}`; } return ln(`M${x} ${y}L${x2} ${y2}` + s, c, 3.2); };
  const mothBody = (o, m, t) => {
    const f = o.fat || 1, c = o.c, x = 98;
    return cls('b-leg', leg([[x - 10, 146], [x - 16, 160], [x - 12, 172]], dk(o.k, 0.2), 6, 5) + leg([[x + 12, 148], [x + 16, 162], [x + 20, 174]], dk(o.k, 0.2), 6, 5))
      + cls('b-body', form(`M${n(x - 20 * f)} 104C${n(x - 24 * f)} 134 ${n(x - 14 * f)} 164 ${x + 4} 168C${n(x + 20 * f)} 164 ${n(x + 28 * f)} 134 ${n(x + 24 * f)} 104Z`, mix(c, o.w, 0.45), { b: 7, in: ln(`M${x - 40} 126Q${x} 140 ${x + 40} 126M${x - 40} 142Q${x} 156 ${x + 40} 142`, o.k, 6, { opacity: 0.45 }) })
        + feather(x - 14, 62, x - 36, 28, dk(o.w, 1)) + feather(x + 10, 60, x + 22, 22, o.w)
        + form(blob([[x - 30, 108], [x - 24, 118], [x - 14, 118], [x - 6, 126], [x + 6, 120], [x + 16, 124], [x + 24, 114], [x + 34, 108], [x + 28, 92], [x, 88], [x - 26, 92]]), lt(c, 0.6), { b: 6, a: 2, tone: c })
        + form(ell(x - 4, 82, 29 * (f > 1 ? 1.08 : 1), 27), c, { b: 8, a: 2.6 }) + (o.crown ? form(`M${x - 20} 62L${x - 24} 44L${x - 12} 52L${x - 2} 38L${x + 8} 52L${x + 20} 46L${x + 16} 62Q${x - 2} 54 ${x - 20} 62Z`, '#ffc931', { b: 4 }) : '')
        + eyes(x + 6, 80, 14, { m, lid: mix(c, o.w, 0.6), i: o.w }) + mouth(x - 10, 93, 9.5, { m, s: o.s }) + acc(o.a, t));
  };
  const moth = (v, m, t) => pose(m, mothWings(R6[v], m) + mothBody(R6[v], m, t));

  /* --- region 7: mantises and grasshoppers -------------------------- */
  const R7 = [
    { k: 'hop', c: '#7fb23f', q: '#d7ea86' },
    { k: 'man', c: '#8ccf6a', q: '#e8f7b8', s: 'smirk' },
    { k: 'hop', c: '#d9823b', q: '#ffd58a', s: 'fang', long: 1 },
    { k: 'man', c: '#ef9fae', q: '#fff0e6', s: 'grin', petal: 1, a: ['pin', 106, 122] },
    { k: 'man', c: '#c9a063', q: '#f3e0b4', s: 'gap', leafy: 1 },
    { k: 'hop', c: '#3f9a94', q: '#ffd05a', s: 'smirk', a: ['bow', 74, 128] },
    { k: 'man', c: '#4f9e58', q: '#ffcf4a', s: 'fang', a: ['flag', 146, 104] },
    { k: 'hop', c: '#b8443c', q: '#f3c8a0', s: 'saw', horn: 1 },
    { k: 'man', c: '#3f6f8f', q: '#a8e0e6', s: 'saw', visor: 1 },
  ];
  const mantisHead = (x, y, c, m, o = {}) => ant([[x - 8, y - 14], [x - 20, y - 38], [x - 40, y - 42]], dk(c, 1.5), 3.4, 0) + ant([[x + 8, y - 16], [x + 10, y - 44], [x - 6, y - 58]], dk(c, 1), 3.6, 0)
    + form(blob([[x - 32, y - 14], [x - 4, y - 19], [x + 30, y - 18], [x + 27, y + 2], [x + 2, y + 24], [x - 12, y + 26], [x - 26, y + 6]]), c, { b: 8, a: 2.4, rim: lt(c) })
    + cls('b-eye', eye(x - 26, y - 8, 13, { m, lid: lt(c, 0.3), i: o.i, far: 1, t: 16 }) + eye(x + 20, y - 9, 15.5, { m, lid: lt(c, 0.3), i: o.i, t: -16 })) + mouth(x - 6, y + 9, 9.5, { m, s: o.s });
  const claw = (x, y, c, q, s = 1) => at(x, y, p(taper([[0, 0], [-16, 12], [-34, 0]], 11, 9), dk(c, 0.5)) + form('M-38 6C-46 -8 -40 -34 -20 -48C-12 -52 -10 -46 -14 -40C-24 -26 -26 -12 -26 2C-28 10 -36 12 -38 6Z', c, { b: 4, a: 1.6 }) + p('M-25 -4l8 -2l-7 -5l9 -3l-6 -5l9 -4l-4 -5Z', q), s);
  const mantis = (v, m, t) => {
    const o = R7[v], c = o.c, d = dk(c, 1.2);
    if (o.k === 'man') return pose(m, cls('b-leg', leg([[124, 138], [140, 124], [152, 180]], d, 6, 5) + leg([[112, 142], [92, 142], [88, 180]], d, 6, 5))
      + cls('b-wing', form('M96 118C130 104 176 122 192 158C176 170 128 166 104 146Z', mix(c, o.q, 0.35), { b: 8, a: 2.2, in: ln('M100 124C140 122 170 140 190 160M106 138C140 140 160 150 180 164', o.q, 3.4) + (o.leafy ? E(140, 138, 6, 5, dk(c)) + E(164, 146, 5, 4, dk(c)) : '') }))
      + cls('b-body', form('M108 146C128 160 156 170 182 170C164 182 124 176 104 160Z', dk(c, 0.5), { b: 4, a: 0 }) + p(taper([[112, 148], [92, 118], [78, 88]], 27, 15), c) + p(taper([[117, 148], [97, 118], [83, 90]], 13, 5), dk(c, 0.8)) + (o.petal ? form('M100 120C122 92 150 100 150 112C140 126 118 130 104 130Z', o.q, { b: 5, tone: c }) + form('M94 106C100 80 122 74 128 84C128 100 112 112 100 116Z', o.q, { b: 5, tone: c }) : '') + acc(o.a, t))
      + cls('b-leg', leg([[118, 148], [150, 142], [166, 180]], c, 7, 6) + leg([[106, 148], [108, 162], [100, 181]], c, 7, 6))
      + cls('b-body', cls('b-leg', claw(84, 134, d, o.q, 0.86)) + mantisHead(70, 68, c, m, { s: o.s, i: o.q }) + (o.visor ? form('M40 60C40 40 96 36 100 56L92 58C76 50 56 52 40 60Z', '#ffc928', { b: 3 }) + form('M38 62C50 48 76 48 90 57C70 58 44 66 26 72C24 66 32 64 38 62Z', '#ffdf70', { b: 3 }) : '') + cls('b-leg', claw(104, 144, c, o.q, 0.96))));
    const L = o.long ? 6 : 0;
    return pose(m, cls('b-leg', p(taper([[128, 140], [158, 92], [160, 88]], 14, 8), d) + ln('M160 90L178 178l-12 2', d, 6) + leg([[92, 140], [84, 158], [90, 178]], d, 6, 5))
      + cls('b-body', form(`M66 112C100 98 150 110 ${190 + L} 142C${180 + L} 156 120 162 80 152C62 146 58 122 66 112Z`, c, { b: 8, a: 2.4, in: ln('M86 160Q90 140 82 100M108 164Q112 140 106 96M130 166Q134 140 128 98M152 166Q156 144 150 104', dk(c, 0.9), 3.4, { opacity: 0.6 }) }))
      + cls('b-wing', form(`M82 106C120 92 164 108 ${194 + L} 138C160 140 116 136 88 124Z`, mix(c, o.q, 0.3), { b: 5, a: 2, in: ln('M90 114C130 108 160 118 186 136M100 122C130 120 150 126 170 136', dk(c, 0.6), 2.6) }))
      + cls('b-leg', form('M106 146C112 124 136 88 152 72C162 66 168 76 162 86C152 108 136 140 122 154C112 158 104 154 106 146Z', c, { b: 6, a: 2.2, in: ln('M124 140l16 -4M130 128l16 -4M138 116l14 -4M144 102l14 -4M150 90l12 -4', o.q, 5) }) + ln('M158 80L172 172', dk(c, 0.7), 7.5) + ln('M172 172L154 181', dk(c, 0.7), 8) + leg([[78, 144], [66, 160], [70, 181]], dk(c, 0.7), 7.5, 6) + leg([[98, 150], [102, 164], [96, 181]], dk(c, 0.7), 7.5, 6))
      + cls('b-body', ant([[48, 78], [40, 46], [58, 22]], dk(c, 1.3), 3.6, 0) + ant([[62, 78], [70, 44], [100, 28]], dk(c, 0.8), 3.8, 0) + (o.horn ? form('M44 80C36 64 40 54 48 46C52 60 60 66 66 76Z', '#fff1cf', { b: 4 }) : '')
        + form('M32 92C34 70 78 66 88 88C96 108 92 132 80 142C70 150 58 150 48 146C34 140 28 112 32 92Z', c, { b: 9, a: 2.6, rim: lt(c) }) + (L ? p('M88 88C96 108 92 132 80 142C76 124 78 104 88 88Z', o.q, { opacity: 0.55 }) : '') + eyes(66, 92, 14, { m, lid: lt(c, 0.3), i: o.q }) + mouth(52, 118, 12, { m, s: o.s }) + acc(o.a, t)));
  };

  /* --- region 8: upright stag and longhorn beetles ------------------ */
  const R8 = [
    { c: '#8a4a2b', q: '#f2b45a', h: 'fork', W: 44 },
    { c: '#2f7a5a', q: '#ffcf33', h: 'long', W: 40, s: 'smirk' },
    { c: '#c9582f', q: '#ffe0a0', h: 'saw', W: 50, s: 'saw', a: ['pin', 104, 142] },
    { c: '#3a5f8a', q: '#ffb25a', h: 'split', W: 42, s: 'fang' },
    { c: '#6d3b52', q: '#ffb0a0', h: 'lyre', W: 38, s: 'gap', a: ['bow', 94, 116] },
    { c: '#d99a2e', q: '#6b2f25', h: 'long', W: 52, s: 'grin', stripe: 1 },
    { c: '#a83232', q: '#ffd766', h: 'fork', W: 54, s: 'fang', crown: 1 },
    { c: '#4e6b3a', q: '#e7e29a', h: 'pinch', W: 46, s: 'gap', a: ['flag', 158, 108] },
    { c: '#33444f', q: '#7fd6b8', h: 'tree', W: 48, s: 'saw' },
  ];
  const HORN = {
    fork: (c) => [[[0, 0], [16, -16], [22, -40]], [[20, -26], [32, -34], [38, -46]], 0, [[21, -34], [12, -44], [10, -52]]], split: () => [[[0, 0], [18, -14], [28, -34]], [[26, -30], [44, -34], [54, -48]], [[27, -32], [24, -46], [30, -58]]],
    saw: () => [[[0, 0], [26, -12], [30, -42]], [[26, -14], [16, -20], [12, -28]], [[30, -26], [20, -32], [18, -40]], [[30, -40], [24, -48], [16, -52]]], lyre: () => [[[0, 0], [22, -18], [10, -40], [22, -58]]], pinch: () => [[[0, 0], [30, -10], [34, -36], [14, -46]], [[33, -22], [24, -24], [18, -22]]],
    tree: () => [[[0, 0], [14, -14], [22, -28]], [[22, -28], [12, -38], [10, -50]], [[22, -28], [38, -34], [44, -46]]],
  };
  const stag = (v, m, t) => {
    const o = R8[v], c = o.c, W = o.W, x = 104, d = dk(c, 1.1);
    const horns = (hx, hy, s, col) => (o.h === 'long' ? at(hx, hy, ln('M0 0C4 -30 30 -52 58 -36C76 -24 74 4 62 18', col, 6) + ln('M0 0C4 -30 30 -52 58 -36C76 -24 74 4 62 18', o.q, 6, { 'stroke-dasharray': '7 11', 'stroke-linecap': 'butt' }), 1, 0, 0) : at(hx, hy, HORN[o.h]().filter(Boolean).map((P, i) => p(taper(P, i ? 8 : 12, 4), col)).join('') + (o.h === 'tree' ? [[10, -52], [44, -48], [22, -28]].map((q) => form(ell(q[0], q[1], 6), o.q, { b: 2.4, a: 1.2 })).join('') : '')));
    return pose(m, cls('b-leg', leg([[x - 14, 158], [x - 18, 170], [x - 20, 182]], d, 12, 9) + leg([[x + 18, 158], [x + 22, 170], [x + 20, 182]], c, 12, 9))
      + cls('b-wing', form(`M${x - W + 4} 118C${x - W - 4} 72 ${x + W + 12} 66 ${x + W + 10} 118C${x + W + 10} 154 ${x + 24} 176 ${x + 4} 176C${x - 18} 176 ${x - W + 2} 154 ${x - W + 4} 118Z`, c, { b: 10, a: 2.6, rim: lt(c), in: o.stripe ? ln('M54 96H180M50 122H180M56 148H176', o.q, 9) : '' }))
      + cls('b-body', form(`M${x - W + 6} 112C${x - W + 14} 98 ${x + 10} 98 ${x + 20} 112C${x + 24} 142 ${x + 12} 166 ${x - 6} 168C${x - 24} 164 ${x - W + 2} 140 ${x - W + 6} 112Z`, mix(o.q, c, 0.12), { b: 6, a: 2, in: ln(`M40 124Q${x - 14} 134 140 124M40 140Q${x - 14} 150 140 140M44 155Q${x - 14} 164 140 155`, dk(mix(o.q, c, 0.3), 0.8), 3.4) }))
      + cls('b-leg', leg([[x - W + 8, 116], [x - W - 18, 122], [x - W - 14, 104]], d, 9, 7) + leg([[x + W - 4, 114], [x + W + 22, 130], [x + W + 4, 144]], c, 10, 7))
      + cls('b-body', g(horns(0, 0, 1, d), `translate(${x - 22} 62) scale(-.86 .95)`) + horns(x + 4, 60, 1, dk(c, 0.5)) + form(blob([[x - 42, 78], [x - 30, 56], [x - 6, 50], [x + 20, 56], [x + 28, 80], [x + 14, 102], [x - 10, 108], [x - 34, 100]]), c, { b: 9, a: 2.6, rim: lt(c) }) + (o.crown ? form(`M${x - 26} 58L${x - 32} 38L${x - 18} 46L${x - 8} 32L${x + 2} 46L${x + 16} 38L${x + 12} 58Q${x - 8} 50 ${x - 26} 58Z`, '#ffc931', { b: 4 }) : '')
        + eyes(x + 6, 76, 14, { m, lid: lt(c, 0.35), i: o.q }) + mouth(x - 12, 90, 11, { m, s: o.s }) + acc(o.a, t)));
  };

  /* --- region 9: spiders and water striders ------------------------- */
  const R9 = [
    { k: 'str', c: '#3f8fa8', q: '#f7e2a8' },
    { k: 'spi', c: '#c8504a', q: '#ffd9a0', R: 40, ey: 4, pat: 'dot', s: 'smirk' },
    { k: 'spi', c: '#4a6a4a', q: '#d8e88a', R: 34, ey: 2, pat: 'band', s: 'fang', fur: 1 },
    { k: 'str', c: '#d9793a', q: '#ffe6a8', s: 'gap', a: ['flag', 150, 96] },
    { k: 'spi', c: '#eccb85', q: '#8a4a2a', R: 42, ey: 4, pat: 'arrow', s: 'saw' },
    { k: 'spi', c: '#f2eee2', q: '#33404e', R: 38, ey: 6, pat: 'half', s: 'gap' },
    { k: 'str', c: '#6b4f8a', q: '#ffc9d6', s: 'saw', two: 1 },
    { k: 'spi', c: '#2f5f7a', q: '#ffb45a', R: 44, ey: 4, pat: 'dot', s: 'grin', a: ['clock', 136, 112] },
    { k: 'spi', c: '#8a3048', q: '#ffd34f', R: 40, ey: 6, pat: 'net', s: 'fang', a: ['bow', 74, 150] },
  ];
  const spider = (v, m, t) => {
    const o = R9[v], c = o.c, d = dk(c, 1.2);
    if (o.k === 'str') {
      const rip = (x, y) => ln(`M${x - 13} ${y}a13 4 0 0 0 26 0`, '#fff', 2.6, { opacity: 0.8 });
      const L = (a, b, kx, ky, ex, ey, col, w) => p(taper([[a, b], [kx, ky], [ex, ey]], w, 3), col) + rip(ex, ey);
      return pose(m, cls('b-leg', L(120, 122, 158, 96, 188, 164, d, 6) + L(104, 122, 92, 90, 48, 172, d, 6))
        + cls('b-body', form('M64 104C96 92 150 108 188 134C170 144 110 146 76 138Z', c, { b: 7, a: 2.4, rim: lt(c), in: ln('M94 90Q88 118 98 150M118 92Q112 120 122 150M142 100Q136 124 146 150', o.q, 7) }) + (o.two ? form('M96 104C118 92 150 100 164 112C146 118 118 116 96 104Z', o.q, { b: 4 }) : ''))
        + cls('b-leg', L(124, 130, 168, 122, 160, 178, c, 7.5) + L(96, 132, 126, 106, 104, 182, c, 7.5) + L(76, 134, 54, 126, 22, 178, c, 7.5))
        + cls('b-body', ant([[48, 88], [38, 66], [20, 66]], d, 3.6, 4) + ant([[62, 86], [62, 60], [48, 48]], c, 4, 5) + form(ell(58, 110, 28, 26), c, { b: 8, a: 2.6 }) + eyes(62, 104, 14.5, { m, lid: lt(c, 0.3), i: o.q }) + mouth(48, 119, 11, { m, s: o.s }) + acc(o.a, t)));
    }
    const R = o.R, bx = 126, by = 108;
    const L = (a, b, kx, ky, ex, col, w) => p(taper([[a, b], [kx, ky], [(kx * 0.45 + ex * 0.55), (ky + 180) / 2 - 6], [ex, 180]], w, 4), col) + (o.fur ? E(kx, ky, 6, 6, o.q) : '') + E(ex - 2, 180, 5.5, 3.4, dk(col, 0.5));
    const pt = { dot: () => [[bx - 6, by - 20, 8], [bx + 18, by - 8, 9], [bx - 6, by + 8, 8], [bx + 16, by + 20, 7], [bx + 34, by - 24, 6]].map((q) => E(q[0], q[1], q[2], q[2], o.q)).join(''), band: () => ln(`M${bx - 14} 60Q${bx - 26} 108 ${bx - 14} 160M${bx + 10} 60Q${bx} 108 ${bx + 10} 160M${bx + 32} 66Q${bx + 24} 108 ${bx + 32} 154`, o.q, 8), arrow: () => ln(`M${bx + 16} ${by - 26}L${bx - 8} ${by}L${bx + 16} ${by + 26}M${bx + 38} ${by - 26}L${bx + 14} ${by}L${bx + 38} ${by + 26}`, o.q, 9),
      half: () => p(`M${bx} 40C${bx - 18} 90 ${bx + 18} 120 ${bx} 180H220V40Z`, o.q), net: () => ln(`M${bx - 20} ${by - 20}L${bx + 10} ${by - 26}L${bx + 24} ${by + 2}L${bx - 4} ${by + 16}ZM${bx + 24} ${by + 2}L${bx + 20} ${by + 28}`, o.q, 3.4) + [[-20, -20], [10, -26], [24, 2], [-4, 16], [20, 28]].map((q) => E(bx + q[0], by + q[1], 6, 6, o.q)).join('') }[o.pat]();
    const hx = 66, hy = 122, ex = o.ey, lid = lt(c, 0.35), sm = (x, y, r) => (m === 'idle' ? E(x, y, r, r, '#fff') + E(x - r * 0.25, y + 1, r * 0.55, r * 0.6, '#1a2030') : ln(`M${x - r * 0.7} ${y}h${r * 1.4}`, '#1a2030', 2.6));
    return pose(m, cls('b-leg', L(112, 118, 132, 48, 162, d, 8) + L(104, 116, 112, 62, 124, d, 8) + L(92, 116, 70, 66, 48, d, 8) + L(88, 120, 44, 78, 18, d, 8))
      + cls('b-body', form(ell(bx, by, R * 1.06, R), c, { b: 11, a: 2.8, rim: lt(c), so: 0.85, in: pt }) + p(`M${n(bx - R * 0.66)} ${n(by - R * 0.32)}Q${n(bx - R * 0.42)} ${n(by - R * 0.74)} ${bx} ${n(by - R * 0.76)}`, 'none', { stroke: '#fff', 'stroke-width': 5.5, 'stroke-linecap': 'round', opacity: 0.6 }))
      + cls('b-leg', L(116, 126, 170, 72, 190, c, 9.5) + L(108, 130, 152, 104, 148, c, 9.5) + L(96, 132, 104, 118, 100, c, 9.5) + L(84, 130, 46, 112, 36, c, 9.5))
      + cls('b-body', form(ell(hx, hy, 30, 28), c === '#f2eee2' ? c : lt(c, 0.12), { b: 9, a: 2.6 }) + (ex > 2 ? cls('b-eye', sm(hx - 22, hy - 25, 5.4) + sm(hx + 14, hy - 27, 6.4) + (ex > 4 ? sm(hx - 5, hy - 32, 5.6) + sm(hx + 27, hy - 15, 4.6) : '')) : '') + eyes(hx + 4, hy - 7, 14, { m, lid, i: o.q === '#33404e' ? '#e2653d' : o.q }) + mouth(hx - 8, hy + 8, 12, { m, s: o.s }) + acc(o.a, t)));
  };

  /* --- region 10: glowing isopods and shrimp ------------------------ */
  const R10 = [
    { k: 'iso', c: '#4fb3b8', q: '#d9fff0' },
    { k: 'shr', c: '#ff8a73', q: '#ffe9b0', s: 'smirk' },
    { k: 'iso', c: '#f2c879', q: '#fff6d0', s: 'gap', a: ['tag', 74, 168, 0.8], H: 1.1 },
    { k: 'shr', c: '#6fd0c0', q: '#f4ffd6', s: 'fang' },
    { k: 'iso', c: '#d97a54', q: '#ffe07a', s: 'saw', spike: 1 },
    { k: 'iso', c: '#6f8fb0', q: '#bff4ff', s: 'fang', lure: 1 },
    { k: 'shr', c: '#f4a7bb', q: '#fff', s: 'gap', a: ['bow', 74, 136] },
    { k: 'iso', c: '#8fc46a', q: '#f4ffb0', s: 'grin', H: 0.86, a: ['pin', 128, 128] },
    { k: 'shr', c: '#e8584f', q: '#ffd05a', s: 'saw', lure: 1 },
  ];
  const deep = (v, m, t) => {
    const o = R10[v], c = o.c, d = dk(c, 1.3), hx = 58;
    const spot = (x, y, r) => E(x, y, r * 2.6, r * 2.6, glow(o.q, 0.55)) + E(x, y, r, r, o.q);
    const lure = (x, y) => (o.lure ? ln(curve([[x, y], [x + 8, y - 36], [x + 34, y - 48], [x + 46, y - 34]]), d, 4) + E(x + 47, y - 28, 26, 26, glow(o.q, 0.9)) + form(ell(x + 47, y - 28, 9), o.q, { b: 2.4, a: 1 }) : '');
    if (o.k === 'iso') {
      const H = o.H || 1, plates = [], N = 6, top = (u) => 146 - Math.sin(Math.PI * (0.14 + u * 0.8)) * 84 * H;
      for (let i = N - 1; i >= 0; i--) {
        const x0 = 62 + i * 20, x1 = x0 + 30, a = top(i / N), b = top((i + 1.1) / N), col = i % 2 ? c : lt(c, 0.18);
        plates.push((o.spike ? form(`M${x1 - 18} ${n(b + 10)}L${x1 + 2} ${n(b - 14)}L${x1} ${n(b + 14)}Z`, '#ffe9b8', { b: 3, a: 1 }) : '') + form(`M${x0} ${n(a + 4)}C${x0 + 10} ${n(a - 4)} ${x1 - 8} ${n(b - 2)} ${x1} ${n(b + 6)}C${x1 + 8} 112 ${x1 + 8} 138 ${x1 + 2} ${156 - i}C${x1 - 8} ${166 - i} ${x0 + 8} ${168 - i} ${x0} 160Z`, col, { b: 6, a: 2.4, sh: dk(c, 1.1) }) + spot(x1 - 10, 150 - i * 0.6, 3.4));
      }
      return pose(m, E(114, 118, 98, 84, glow(o.q, 0.2)) + cls('b-leg', [0, 1, 2, 3, 4].map((i) => leg([[78 + i * 22, 154], [74 + i * 23, 168], [66 + i * 24, 180]], i % 2 ? d : dk(c, 0.8), 7.5, 5)).join(''))
        + cls('b-body', p(`M176 132C192 130 200 142 196 156C186 164 172 162 166 156Z`, dk(c, 0.6)) + plates.join('')
          + ant([[hx - 6, 106], [hx - 22, 74], [hx - 44, 70]], d, 4, 3.4, o.q) + ant([[hx + 12, 104], [hx + 6, 60], [hx - 20, 42]], dk(c, 0.7), 4.4, 4, o.q) + lure(hx + 18, 96)
          + form(blob([[hx - 30, 128], [hx - 24, 108], [hx, 100], [hx + 24, 106], [hx + 32, 130], [hx + 20, 154], [hx - 6, 160], [hx - 26, 150]]), lt(c, 0.12), { b: 9, a: 2.6, sh: dk(c, 1.1) }) + eyes(hx + 5, 122, 15, { m, lid: lt(c, 0.4), i: o.q }) + mouth(hx - 8, 138, 11.5, { m, s: o.s }) + acc(o.a, t)));
    }
    const P = [[176, 150], [172, 122], [154, 100], [128, 90], [102, 94], [82, 106]];
    return pose(m, E(110, 118, 98, 84, glow(o.q, 0.22)) + cls('b-leg', [0, 1, 2, 3].map((i) => leg([[82 + i * 18, 118 + i * 3], [84 + i * 17, 144], [74 + i * 18, 162 + i * 4]], i % 2 ? d : dk(c, 0.7), 6, 4)).join(''))
      + cls('b-wing b-tail', form('M176 146C196 142 200 160 194 178C184 176 178 168 174 160Z', dk(c, 0.3), { b: 4 }) + form('M170 150C176 170 166 188 150 190C146 176 154 158 164 148Z', c, { b: 4 }) + form('M172 148C190 160 190 184 176 194C166 184 164 162 168 148Z', lt(c, 0.25), { b: 4, sh: dk(c, 0.8) }))
      + cls('b-body', P.map((q, i) => form(ell(q[0], q[1], 17 + i * 2.6, 17 + i * 2.8), i % 2 ? lt(c, 0.25) : c, { b: 7, a: 2.4, sh: dk(c, 0.9) }) + spot(q[0] + 4 - i, q[1] + 6 + i, 3)).join('')
        + ln(curve([[56, 88], [36, 44], [70, 20], [120, 26]]), dk(c, 0.8), 3.6) + ln(curve([[48, 92], [20, 60], [20, 28]]), d, 3.4) + lure(72, 84)
        + form('M88 92C78 76 44 76 34 96C24 108 14 112 6 112C16 122 26 124 32 124C38 146 66 152 86 142C100 130 100 106 88 92Z', c, { b: 9, a: 2.6, rim: lt(c) }) + eyes(70, 106, 14.5, { m, lid: lt(c, 0.35), i: o.q }) + mouth(56, 124, 11, { m, s: o.s }) + acc(o.a, t))
      + cls('b-leg', form('M66 148C52 142 34 146 28 156C36 158 40 162 38 168C52 172 66 162 66 148Z', lt(c, 0.1), { b: 4 })));
  };

  const FAM = [beetle, fly, cater, snail, antbug, moth, mantis, stag, spider, deep];
  const KIN = ['beetle', 'fly', 'cater', 'snail', 'ant', 'moth', 'hopper', 'stag', 'spider', 'deep'];
  const bug = (num, o = {}) => {
    const r = Math.floor((num - 1) / 10), v = (num - 1) % 10, m = o.mood || 'idle';
    if (v === 9) return boss(r + 1, { mood: m, phase: 1 });
    look = LOOK[(v + r * 2) % 9];
    const s = mk('0 0 200 200', () => FAM[r](v, m, TAG[num - 1] || 'bug'), `overflow="visible" class="bug f-${KIN[r]} m-${m}"`);
    look = LOOK[0];
    return s;
  };

  /* ------------------------------------------------------------------ bosses: 320 x 300, feet near y = 278 */
  const crack = (x, y, s = 1, r = 0, c = '#2a1420') => at(x, y, p('M0 0L7 9L3 17L12 26L8 36L13 34L18 25L10 16L14 8L4 -1ZM10 16L20 13L27 18L19 16ZM12 26L2 30L-4 27L4 28Z', c, { opacity: 0.85 }), s, r);
  const hot = (c, ph) => { if (ph < 2) return c; const [h, q, l] = hsl(c); return h > 70 && h < 290 ? unhsl(away(h, 8 * (ph - 1)), q * (1 - 0.06 * (ph - 1)), l * (1 - 0.1 * (ph - 1))) : mix(c, '#d1202c', ph === 2 ? 0.14 : 0.32); };
  const beye = (x, y, r, o) => eyes(x, y, r, Object.assign({ c: ['#fff', '#fff3d6', '#ffe0a8'][o.ph - 1], t: 13 + o.ph * 4, k: 0.28 + o.ph * 0.03 }, o));
  const puff = (x, y, s) => at(x, y, p(blob([[-14, 4], [-8, -8], [4, -12], [15, -4], [12, 8], [0, 11]]), '#fff', { opacity: 0.85 }), s);
  const bigleg = (P, c, w = 18, f = 13) => leg(P, c, w, f);

  const BOSS = {
    /* 1: every shell plate sits one slot too far to the right, and is labelled from 1 */
    ladybird(m, ph) {
      const red = hot('#ef4b3a', ph), blk = '#2b2f42', cx = 176, W = 106, H = 164, bot = 236;
      const Y = (x) => bot - H * Math.sqrt(Math.max(0, 1 - ((x - cx) / W) ** 2));
      const slice = (a, b, dx, dy) => { const P = []; for (let i = 0; i <= 5; i++) { const x = a + (b - a) * i / 5; P.push([x + dx, Y(x) + dy]); } return `M${n(a + dx)} ${n(bot + dy)}L${n(P[0][0])} ${n(P[0][1])}${segs(P, false)}L${n(b + dx)} ${n(bot + dy)}Q${n((a + b) / 2 + dx)} ${n(bot + dy + 9)} ${n(a + dx)} ${n(bot + dy)}Z`; };
      const cut = [70, 112, 157, 202, 244, 280], gap = 19 + ph * 4;
      let plates = '';
      [4, 3, 2, 1, 0].forEach((i) => {
        const a = cut[i] + 2, b = cut[i + 1] - 2, dx = gap + i * (ph - 1) * 1.2, dy = [-6, 5, -8, 4, -5][i] * (0.7 + ph * 0.3), mid = (a + b) / 2 + dx, d = slice(a, b, dx, dy), ty = [150, 124, 112, 128, 168][i] + dy;
        plates += form(d, i % 2 ? red : lt(red, 0.14), { b: 8, a: 3, sh: dk(red, 1.15), in: E(mid - 8, ty + 62, 15, 17, blk) + E(mid + 12, ty - 36, 12, 13, blk), so: 0.8 })
          + (i < 4 ? form(ell(mid, ty + 14, 17), '#fff6dc', { sh: '#e4c78f', b: 4, a: 1.4 }) + txt(mid, ty + 21, i + 1, 20, '#2b2f42') : '')
          + (ph > 1 && i === 2 ? crack(mid - 6, ty - 34, 1.1) : '') + (ph > 2 && i === 1 ? crack(mid + 4, ty + 34, 1, 40) : '');
      });
      const far = [126, 180, 232].map((x) => bigleg([[x, 230], [x - 6, 252], [x - 14, 270]], '#181b28', 16, 11)).join(''), near = [106, 164, 220].map((x) => bigleg([[x, 232], [x + 8, 256], [x - 4, 279]], blk, 19, 14)).join('');
      return cls('b-leg', far) + cls('b-body', form(slice(72, 280, 0, 0), '#5b3a4e', { b: 10, a: 3, in: ln('M94 60V250M116 60V250', '#472b3e', 5) }) + ln(ell(96, 184, 15), '#a57f92', 3, { 'stroke-dasharray': '6 7' }) + txt(96, 191, '0', 19, '#a57f92'))
        + cls('b-wing', plates) + cls('b-leg', near)
        + cls('b-body', form('M58 120C96 116 112 150 108 232C84 246 56 240 44 226Z', '#3c4158', { b: 8, a: 3 }) + ant([[52, 122], [36, 84], [10, 76]], '#181b28', 7, 9, red) + ant([[82, 118], [82, 72], [56, 48]], blk, 8, 11, red)
          + form(blob([[18, 186], [26, 140], [62, 118], [102, 136], [114, 182], [94, 224], [56, 234], [26, 216]]), blk, { b: 13, a: 3.6, hi: '#5d6480', in: p('M92 120C124 130 130 190 104 214C92 200 90 170 98 156C94 146 88 134 92 120Z', '#fff6dc') + p('M36 116C14 130 4 170 18 196C26 188 26 170 24 160Z', '#fff6dc') })
          + beye(80, 166, 25, { m, ph, lid: '#4a506a', i: red }) + mouth(50, 200, 23, { m, s: ph > 2 ? 'saw' : 'grin' }));
    },
    /* 2: two flies that hashed to the same bucket */
    twohead(m, ph) {
      const A1 = hot('#2fb7a6', ph), B1 = hot('#f2719a', ph);
      const wing = (x, y, r, s, t) => at(x, y, p(FW.round, lg('#f2fffb', mix(t, '#ffffff', 0.45)), { opacity: 0.8 }) + ln('M6 -6C16 -30 26 -48 38 -62M10 -6C26 -22 40 -34 54 -42', '#fff', 2.6) + ln(FW.round, '#fff', 2.6), s, r);
      const head = (x, y, c, ec, s, r, ms) => { const oe = (ex, ey, q, far) => (m !== 'idle' ? E(ex, ey, q, q * 1.1, ec) + eye(ex, ey, q * 0.8, { m, lid: ec, far }) : form(ell(ex, ey, q, q * 1.12), ec, { b: 7, a: 2.6, over: [[-0.3, -0.72], [0.25, -0.6], [0.62, -0.1], [0.52, 0.45], [0.1, 0.75]].map((k) => E(ex + k[0] * q, ey + k[1] * q * 1.1, q * 0.12, q * 0.12, lt(ec, 1.2))).join('') }) + E(ex - q * 0.26, ey + q * 0.1, q * 0.44, q * 0.5, '#1a2030') + E(ex - q * 0.42, ey - q * 0.14, q * 0.16, q * 0.18, '#fff') + ln(far ? `M${n(ex - q * 0.8)} ${n(ey - q)}L${n(ex + q * 0.9)} ${n(ey - q * (0.62 - ph * 0.08))}` : `M${n(ex - q)} ${n(ey - q * (0.5 - ph * 0.08))}L${n(ex + q * 0.8)} ${n(ey - q * 1.14)}`, dk(c, 2.2), 8));
        return at(x, y, ant([[-14, -40], [-24, -66], [-44, -70]], dk(c, 1.6), 5.5, 7, ec) + ant([[10, -42], [10, -70], [-6, -82]], dk(c, 0.9), 6, 8, ec) + form(ell(0, 0, 47, 44), c, { b: 12, a: 3.4, rim: lt(c) }) + mouth(-14, 18, 18, { m, s: ms }) + cls('b-eye', oe(-27, -14, 20, 1) + oe(14, -12, 27, 0)), s, r); };
      const wood = '#c98544', bk = 'M112 174L130 262C160 276 232 276 262 262L282 174Z';
      return cls('b-wing', wing(214, 138, 40, 1.22, B1) + wing(196, 134, 2, 1.42, A1))
        + cls('b-leg', bigleg([[150, 256], [146, 270], [138, 284]], dk(A1, 1.6), 13, 10) + bigleg([[186, 262], [186, 276], [178, 290]], dk(A1, 0.9), 14, 11) + bigleg([[222, 262], [226, 276], [220, 290]], dk(B1, 0.9), 14, 11) + bigleg([[250, 254], [258, 268], [256, 282]], dk(B1, 1.6), 13, 10))
        + cls('b-body', form('M124 186C118 140 160 118 200 120C246 118 280 140 272 188Z', A1, { b: 11, a: 3.4, in: p('M196 90V210H300V90Z', B1) + ln('M196 116V190', dk(B1, 1.4), 3), so: 0.75 })
          + cls('b-h2', p(taper([[172, 160], [140, 132], [126, 108]], 40, 30), dk(B1, 0.4)) + head(130, 82, B1, '#ffd35c', 0.92, 5, ph > 1 ? 'saw' : 'smirk'))
          + cls('b-h1', p(taper([[150, 178], [116, 176], [84, 168]], 40, 32), dk(A1, 0.4)) + head(70, 164, A1, '#ff7b6b', 1.06, -5, ph > 2 ? 'saw' : 'fang')))
        + cls('b-body', E(197, 176, 86, 14, '#7a4a26') + form('M112 176C140 192 254 192 282 176L262 262C232 276 160 276 130 262Z', wood, { b: 12, a: 3.4, in: ln('M146 180L156 272M180 184L184 274M214 184L212 274M248 180L238 272', dk(wood, 0.8), 3.4) + p('M100 200Q196 224 296 200V216Q196 240 100 216ZM104 240Q196 262 290 240V252Q196 274 104 252Z', '#7f8f9c') + p('M100 200Q196 224 296 200V204Q196 228 100 204ZM104 240Q196 262 290 240V244Q196 266 104 244Z', '#b9c6cf'), so: 0.7 })
          + form(rr(168, 206, 58, 36, 8), '#fff1cf', { sh: '#dfb676', b: 4 }) + txt(197, 232, '#7', 24, '#8a3a2a') + (ph > 1 ? crack(236, 188, 1.2) : '') + (ph > 2 ? crack(138, 196, 1.3, 20) + crack(200, 236, 0.9, -20) : ''))
        + (ph > 1 ? at(98, 118, p(star(0, 0, 20 + ph * 3, 8, 0.5), '#fff3b0') + p(star(0, 0, 12 + ph * 2, 8, 0.5), '#ff8a3d')) : '');
    },
    /* 3: an inchworm wearing a sliding window */
    worm(m, ph) {
      const c = hot('#3f9fe0', ph), c2 = '#e9f7ff', K = 11, A0 = [[284, 250], [280, 206], [262, 156], [228, 112], [186, 92], [146, 104], [118, 144], [104, 192], [98, 232]];
      const pts = resample(A0, K), nums = [4, 1, 7, 3, 8, 2, 6, 5, 9, 1, 3];
      let body = '', legs = '';
      pts.forEach((q, i) => { const r = 25 + i * 0.5 + ph, col = i % 2 ? c2 : c; if (q[1] > 215) legs += bigleg([[q[0] - 6, q[1] + 10], [q[0] - 8, 276]], dk(c, 1.2), 15, 11) + bigleg([[q[0] + 12, q[1] + 10], [q[0] + 12, 276]], dk(c, 0.7), 15, 11); body += form(ell(q[0], q[1], r, r * 0.97), col, { b: 8, a: 3, tone: i % 2 ? '#cfe8f8' : c }) + (i > 0 && i < 9 ? txt(q[0] - 2, q[1] + 7, nums[i], 21, i % 2 ? '#2a6f9f' : '#e9f7ff') : ''); });
      const wi = 6 - ph, w0 = pts[wi], w1 = pts[wi + 2], ang = Math.atan2(w0[1] - w1[1], w0[0] - w1[0]) * 180 / Math.PI, mx = (w0[0] + w1[0]) / 2, my = (w0[1] + w1[1]) / 2 + (ph === 2 ? -6 : 0);
      const fw = 142, fh = 78, brass = '#f0a63a';
      const frame = at(mx, my, p(rr(-fw / 2, -fh / 2, fw, fh, 10), '#fff7d0', { opacity: 0.2 }) + p(`M-40 -34L-14 -34L-44 34L-68 34ZM0 -34L10 -34L-20 34L-30 34Z`, '#fff', { opacity: 0.38 })
        + form(`${rr(-fw / 2 - 7, -fh / 2 - 7, fw + 14, fh + 14, 14)}M${-fw / 2 + 6} ${-fh / 2 + 6}V${fh / 2 - 6}H${fw / 2 - 6}V${-fh / 2 + 6}Z`, brass, { b: 4, a: 2.4 }) + form(rr(-fw / 2 - 17, -15, 13, 30, 6), '#e4573d', { b: 3 }) + form(rr(fw / 2 + 4, -15, 13, 30, 6), '#e4573d', { b: 3 }) + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map((s) => E(s[0] * (fw / 2 - 1), s[1] * (fh / 2 - 1), 3.4, 3.4, '#8a4f14')).join(''), 1, ang);
      const x = 66, y = 206;
      return cls('b-leg', legs) + cls('b-body', body) + cls('b-wing', frame + (ph > 1 ? crack(mx - 30, my - 20, 1, ang, '#fffbe8') : '') + (ph > 2 ? crack(mx + 20, my - 4, 1.2, ang + 50, '#fffbe8') : ''))
        + cls('b-body', ant([[x - 14, y - 44], [x - 30, y - 78], [x - 52, y - 80]], dk(c, 1.4), 7, 9, '#ff7a4a') + ant([[x + 18, y - 44], [x + 20, y - 84], [x - 2, y - 100]], dk(c, 0.7), 8, 11, '#ff7a4a')
          + form(ell(x, y, 57, 54), c, { b: 15, a: 4, rim: lt(c) }) + E(x + 34, y + 18, 12, 8, '#ff7a6b', { opacity: 0.5 }) + beye(x + 6, y - 14, 27, { m, ph, lid: lt(c, 0.35), i: '#ff7a4a' }) + mouth(x - 16, y + 16, 25, { m, s: ph > 2 ? 'saw' : 'gap' }));
    },
    /* 4: last in, first to fall */
    tower(m, ph) {
      const lean = [2, 5, 9][ph - 1];
      const bee = (x, y, w, c, h, s, ex, pat) => { const L = -w; return at(x, y, [0.35, 0.95, 1.55].map((k) => leg([[L + w * k, -10], [L + w * k - 3, 8]], dk(h, 1), w * 0.17, w * 0.13)).join('')
        + form(`M${L} 0C${L - 3} ${n(-w * 1.16)} ${w + 4} ${n(-w * 1.16)} ${w} 0Q0 ${n(w * 0.12)} ${L} 0Z`, c, { b: w * 0.13, a: 3, rim: lt(c), so: 0.8, in: pat || '' }) + p(`M${n(-w * 0.3)} ${n(-w * 0.72)}Q0 ${n(-w * 0.82)} ${n(w * 0.32)} ${n(-w * 0.72)}`, 'none', { stroke: '#fff', 'stroke-width': w * 0.06, 'stroke-linecap': 'round', opacity: 0.6 })
        + form(ell(L + w * 0.12, -w * 0.32, w * 0.4, w * 0.37), h, { b: w * 0.1, a: 2.6 }) + beye(L + w * 0.16, -w * 0.42, w * 0.19, { m, ph, lid: lt(h, 0.4), i: c }) + mouth(L + w * 0.02, -w * 0.17, w * 0.17, { m, s }), 1, ex); };
      const sp = (k, q) => q.map((a) => E(a[0], a[1], a[2], a[2] * 0.9, k)).join('');
      const snailB = at(176 - lean, 170, form('M84 0C60 -6 30 -26 -20 -28C-60 -30 -92 -40 -98 -10C-98 8 -70 8 -40 8C10 10 60 8 84 0Z', '#ffd9a8', { b: 6, a: 2.6 }) + spiral(16, -30, 36, hot('#3a9d9a', ph), '#d6fbe9') + p(taper([[-86, -20], [-94, -40], [-98, -50]], 9, 7), '#e9b985') + p(taper([[-70, -22], [-70, -44], [-70, -56]], 10, 8), '#ffd9a8') + beye(-69, -58, 13, { m, ph, lid: '#ffe6c4', gap: 2.1, i: '#e2653d' }) + mouth(-78, -14, 11, { m, s: 'gap' }), 1, lean * 0.6);
      return cls('b-leg', '') + cls('b-body', bee(180, 266, 108, hot('#d8482f', ph), '#4a2130', 'saw', 0, sp('#4a2130', [[-10, -76, 14], [40, -58, 16], [-22, -32, 13], [24, -18, 12], [74, -26, 12]])) + (ph > 1 ? crack(212, 206, 1.2) : '') + (ph > 2 ? crack(154, 216, 1.1, 30) : ''))
        + cls('b-l2', snailB) + cls('b-l3', at(184 - lean * 2.2, 107, bee(0, 0, 47, hot('#f5b93c', ph), '#6b3a1f', 'fang', lean * 1.1, ln('M-14 -60Q-26 -30 -16 8M10 -60Q2 -30 10 8M30 -50Q24 -20 32 8', '#6b3a1f', 7))))
        + cls('b-l4', at(188 - lean * 4, 67, bee(0, 0, 28, '#8cc06a', '#2f5a3a', 'oh', lean * 1.6, sp('#2f5a3a', [[2, -18, 5], [14, -8, 5]])) + at(12, -26, ln('M0 4V-30', '#6b3a1f', 3.4) + form('M1 -30C12 -36 20 -24 34 -30V-12C22 -6 12 -18 1 -12Z', '#ffd21f', { b: 3 }) + txt(17, -16, 'push', 9.5, '#7a2a1a'), 1, lean * 1.6)));
    },
    /* 5: value, pointer, value, pointer ... null */
    centipede(m, ph) {
      const c = hot('#e2622f', ph), c2 = '#ffd58a', N = 5, d = dk(c, 1.2);
      const P = [[112, 150, -6], [132, 208, 4], [202, 232, -3], [266, 200, 5], [276, 138, -5]];
      /* pointer dot -> landing point on the next node */
      const J = [[[128, 152], [146, 172], [138, 184]], [[150, 212], [162, 228], [172, 232]], [[220, 232], [232, 222], [238, 212]], [[284, 200], [292, 180], [284, 162]]];
      let legs = '', nodes = '', ropes = '';
      const foot = (x, y, f, col) => bigleg([[x, y], [x + (f - x) * 0.7 + 4, (y + 278) / 2 - 4], [f, 279]], col, 13, 10);
      legs += leg([[92, 148], [62, 158], [52, 180]], d, 12, 9) + leg([[134, 146], [168, 140], [176, 160]], d, 12, 9) + foot(116, 220, 98, d) + foot(148, 220, 142, dk(c, 0.7)) + foot(188, 244, 176, d) + foot(218, 244, 218, dk(c, 0.7)) + foot(256, 214, 252, d) + foot(282, 212, 292, dk(c, 0.7)) + leg([[254, 134], [234, 142], [228, 162]], d, 12, 9) + leg([[298, 134], [312, 146], [308, 166]], d, 12, 9);
      for (let i = N - 1; i >= 0; i--) {
        const q = P[i], hue = i % 2 ? c2 : c, ink = '#7a2f1c';
        nodes += at(q[0], q[1], form(rr(-33, -24, 66, 48, 14), hue, { b: 9, a: 3, tone: i % 2 ? '#f2b45a' : c }) + form(rr(-25, -16, 30, 32, 7), '#fff3d6', { b: 3, a: 0, sh: '#ecc994' }) + E(17, 0, 9.5, 9.5, ink) + E(17, 0, 5, 5, '#fff3d6') + txt(-10, 8, [7, 3, 9, 4, 1][i], 23, ink) + (ph > 1 && i === 2 ? crack(8, -24, 1.1) : '') + (ph > 2 && i === 3 ? crack(-20, -24, 0.9, 10) : ''), 1, q[2]);
      }
      J.forEach((j, i) => {
        const e = j[2], a = Math.atan2(e[1] - j[1][1], e[0] - j[1][0]) * 180 / Math.PI, k = curve(j);
        if (ph > 2 && i === 2) { ropes += ln(`M${j[0][0]} ${j[0][1]}q12 4 10 18`, '#8a5a2f', 8) + ln(`M${j[0][0]} ${j[0][1]}q12 4 10 18`, '#f2cf8d', 5, { 'stroke-dasharray': '3 6' }); return; }
        ropes += ln(k, '#8a5a2f', 8) + ln(k, '#f2cf8d', 5, { 'stroke-dasharray': '3 6' }) + at(e[0], e[1], p('M9 0L-7 -9L-3 0L-7 9Z', '#7a2f1c', { stroke: '#7a2f1c', 'stroke-width': 3, 'stroke-linejoin': 'round' }), 1.05, a);
      });
      const tl = 'M293 138C312 122 296 104 288 88', tail = ln(tl, '#8a5a2f', 8) + ln(tl, '#f2cf8d', 5, { 'stroke-dasharray': '3 6' }) + at(280, 70, form('M-36 -14L34 -17L36 13L-34 15Z', '#e2b06a', { b: 4, a: 2, over: ln('M24 -17L18 -9L26 -6', '#7a4a22', 2.2) }) + txt(0, 5, 'nullptr', 14.5, '#6a341d'), 1, -8);
      const x = 88, y = 84;
      return cls('b-leg', legs) + cls('b-body', nodes) + cls('b-rope', ropes) + cls('b-tag', tail)
        + cls('b-body', ant([[x - 14, y - 38], [x - 22, y - 62], [x - 56, y - 60]], dk(c, 1.4), 7, 8, c2) + ant([[x + 18, y - 38], [x + 30, y - 68], [x + 66, y - 62]], dk(c, 0.7), 8, 9, c2)
          + form('M44 112C32 124 32 142 48 148C48 136 54 128 64 124Z', '#fff1cf', { b: 4 }) + form('M88 122C80 134 82 148 98 152C96 140 100 134 108 126Z', '#fff1cf', { b: 4 })
          + form(ell(x, y, 53, 48), c, { b: 14, a: 4, rim: lt(c) }) + E(x + 32, y + 16, 11, 8, '#ffd58a', { opacity: 0.5 }) + beye(x + 6, y - 12, 25, { m, ph, lid: lt(c, 0.35), i: '#e8a020' }) + mouth(x - 15, y + 15, 23, { m, s: ph > 2 ? 'saw' : 'fang' }));
    },
    /* 6: a doll in a doll in a doll */
    moth(m, ph) {
      const w = hot('#ff7fa8', ph), t2 = '#3fb8a6', cream = '#ffeccc';
      const WG = 'M0 14C-4 -40 34 -104 104 -112C140 -112 144 -66 126 -34C100 10 40 26 0 14Z', inner = [[0.8, cream], [0.62, w], [0.46, cream], [0.3, t2], [0.15, cream]].map((q) => p(WG, q[1], { transform: `translate(${n(92 * (1 - q[0]))} ${n(-60 * (1 - q[0]))}) scale(${q[0]})` })).join('');
      const half = form('M0 10C20 6 70 14 82 52C86 88 54 108 32 86C14 68 2 40 0 10Z', mix(t2, '#ffffff', 0.1), { b: 9, a: 3, in: E(48, 60, 21, 21, cream) + E(48, 60, 13, 13, t2) + E(48, 60, 6, 6, cream) })
        + form(WG, w, { b: 9, a: 3.6, in: inner, so: 0.75 });
      const wings = cls('b-wing b-wr', at(190, 132, half, 0.96, 6)) + cls('b-wing b-wl', g(half, 'translate(132 132) scale(-.94 .96) rotate(6)'));
      /* one doll: s scale, o how far the lid is off */
      const doll = (x, y, s, col, lift, inner, face, sm) => {
        const up = 'M-50 0C-50 -26 -40 -36 -40 -58C-40 -92 -20 -106 0 -106C20 -106 40 -92 40 -58C40 -36 50 -26 50 0Q0 13 -50 0Z', lo = 'M-50 0C-54 40 -40 70 -26 78C-10 84 10 84 26 78C40 70 54 40 50 0Q0 13 -50 0Z';
        const deco = E(0, 40, 20, 20, cream) + [0, 72, 144, 216, 288].map((a) => at(0, 40, E(0, -10, 6, 9, col), 1, a)).join('') + E(0, 40, 5, 5, '#ffc83a') + ln('M-60 8Q0 24 60 8', '#ffc83a', 5);
        return at(x, y, (lift ? E(0, 1, 49, 9, dk(col, 2.4)) : '') + (inner || '') + (lift ? form('M-50 0C-54 40 -40 70 -26 78C-10 84 10 84 26 78C40 70 54 40 50 0Q0 18 -50 0Z', col, { b: 9, a: 3, in: deco }) : form(lo, col, { b: 9, a: 3, in: deco }))
          + at(lift ? 34 : 0, -lift, form(up, col, { b: 9, a: 3, in: ln('M-60 -8Q0 8 60 -8', '#ffc83a', 5) + (sm ? '' : p(blob([[-36, -58], [-26, -88], [2, -94], [28, -84], [34, -58], [22, -34], [-6, -28], [-30, -36]]), cream)) }) + (face || ''), 1, lift ? 24 : 0), s);
      };
      const face = (q, l, s) => beye(8, -64, 15, { m, ph: q, lid: l, i: t2 }) + mouth(-9, -47, 13, { m, s });
      const col = [w, t2, '#ffb43c'];
      let d;
      const f1 = feather(-16, -100, -52, -138, dk(w, 1)) + feather(14, -100, 34, -146, w);
      if (ph === 1) d = doll(162, 196, 1.02, col[0], 0, '', f1 + face(1, lt(w, 0.4), 'grin'));
      else if (ph === 2) d = doll(162, 206, 0.96, col[0], 74, at(-6, -14, doll(0, 0, 0.72, col[1], 0, '', feather(-14, -100, -46, -130, dk(t2, 1)) + feather(14, -100, 32, -136, t2) + face(2, lt(t2, 0.5), 'fang'))), p('M-24 -66h18M8 -66h18M-14 -46h20', 'none', { stroke: '#5a1a2c', 'stroke-width': 4, 'stroke-linecap': 'round' }));
      else d = doll(162, 214, 0.9, col[0], 98, at(-8, -12, doll(0, 0, 0.78, col[1], 84, at(-6, -12, doll(0, 0, 0.74, col[2], 0, '', feather(-14, -100, -46, -130, '#c9702a') + feather(14, -100, 32, -136, '#ffb43c') + face(3, '#ffe0a0', 'saw'))), ln('M-24 -66h18M8 -66h18M-14 -46h20', '#17343d', 4), 1)), ln('M-24 -66h18M8 -66h18M-14 -46h20', '#5a1a2c', 4), 1);
      return wings + cls('b-leg', bigleg([[142, 262], [134, 274], [128, 286]], '#7c3a4a', 12, 10) + bigleg([[184, 262], [190, 276], [186, 288]], '#7c3a4a', 12, 10)) + cls('b-doll', d);
    },
    /* 7: a card sharp */
    mantis(m, ph) {
      const c = hot('#5fae52', ph), d = dk(c, 1.2), q = '#ffd35c';
      const cc = ['#e4483b', '#ffb52e', '#2fa79b', '#4a8fd0', '#f07fa0', '#8a5a2f'];
      const card = (x, y, r, i, h, k) => `<g class="b-card" style="--i:${k}">` + at(x, y, form(rr(-19, -27, 38, 54, 6), '#fffaf0', { sh: '#d8cdb8', b: 4, a: 1.4 }) + form(rr(-11, 21 - h, 22, h, 3), cc[i % 6], { b: 3, a: 1.6 }), 1, r) + '</g>';
      const hs = ph === 1 ? [10, 18, 26, 34, 42] : ph === 2 ? [26, 10, 42, 18, 34] : [42, 14, 30, 8, 36, 20], N = hs.length;
      const cards = hs.map((h, i) => { const a = Math.PI * (0.97 - (i / (N - 1)) * 0.94); return card(160 + Math.cos(a) * 134, 128 - Math.sin(a) * 96 + (ph > 1 ? (i % 2 ? 10 : -2) : 0), (90 - a * 180 / Math.PI) * 0.55 + (ph > 1 ? (i % 2 ? 16 : -14) * (ph - 1) * 0.7 : 0), ph === 1 ? i : Math.round(h / 8), h, i); }).join(''), sm = (t) => g(t, 'translate(40 58) scale(.8)');
      const arm = (P, x, y, s, r, col) => p(taper(P, 18, 12), col) + at(x, y, form('M-10 8C-20 -14 -18 -46 2 -66C10 -68 12 -60 8 -52C-2 -36 0 -18 8 0C10 12 -4 18 -10 8Z', col, { b: 6, a: 2.4 }) + p('M3 -8l10 -5l-10 -4l8 -7l-9 -3l8 -8l-9 -2Z', q), s, r);
      return sm(cls('b-leg', bigleg([[196, 218], [232, 186], [252, 278]], d, 10, 9) + bigleg([[178, 224], [138, 216], [132, 278]], d, 10, 9))
        + cls('b-wing', form('M150 186C206 160 280 200 308 254C280 276 200 268 164 236Z', mix(c, '#ffe9a0', 0.45), { b: 11, a: 3, tone: mix(c, '#ffe9a0', 0.3), in: ln('M156 194C220 188 270 220 304 258M164 216C220 218 256 236 290 264', dk(c, 0.2), 5) }))
        + cls('b-leg', arm([[168, 168], [214, 158], [236, 122]], 240, 124, 1.05, 22, d))
        + cls('b-body', form('M168 226C200 252 252 272 294 270C262 290 194 282 162 250Z', dk(c, 0.4), { b: 5, a: 0 }) + form('M132 140C166 132 196 160 200 208C202 238 180 254 164 246C148 214 138 176 132 140Z', c, { b: 10, a: 3, rim: lt(c) })
          + form('M134 158C150 152 174 160 184 186C196 214 188 240 166 246C152 218 140 186 134 158Z', '#a63a35', { b: 8, a: 2.6, in: ln('M140 150Q156 200 172 250', '#6f1f28', 4) }) + [[153, 188], [161, 208], [169, 228]].map((a) => E(a[0] + 7, a[1], 4, 4, q)).join('') + (ph > 1 ? crack(180, 168, 1.1) : ''))
        + cls('b-leg', bigleg([[186, 226], [236, 214], [262, 279]], c, 12, 10) + bigleg([[172, 232], [174, 254], [162, 280]], c, 12, 10))
        ) + cls('b-cards', cards)
        + sm(cls('b-body', p(taper([[150, 160], [138, 138], [132, 122]], 32, 24), dk(c, 0.5)) + at(136, 154, ACC.bow(), 1.7, 8)
          + ant([[108, 78], [96, 58], [74, 56]], d, 5, 0) + ant([[144, 74], [152, 54], [172, 50]], c, 5.4, 0)
          + form(blob([[58, 92], [84, 80], [122, 74], [164, 76], [184, 88], [176, 112], [142, 142], [118, 156], [98, 146], [70, 118]]), c, { b: 13, a: 3.6, rim: lt(c) })
          + cls('b-eye', eye(82, 100, 21, { m, lid: lt(c, 0.35), i: q, far: 1, t: 10 + ph * 5, c: '#fffbe8' }) + eye(148, 98, 26, { m, lid: lt(c, 0.35), i: q, t: -10 - ph * 5, c: '#fffbe8' })) + mouth(112, 126, 16, { m, s: ph > 2 ? 'saw' : 'smirk' })
          + form('M60 86C70 50 160 40 178 78C150 72 96 74 60 86Z', '#ffc928', { b: 6, a: 2.6 }) + p('M52 92C78 70 150 62 188 82C190 90 186 92 180 90C140 78 92 84 60 102C52 104 48 98 52 92Z', '#2c8a5a', { opacity: 0.92 }) + ln('M66 88C96 74 146 70 176 80', '#8fe0a8', 3))
        + cls('b-leg', arm([[142, 176], [96, 186], [64, 160]], 60, 158, 1.12, -14, c)));
    },
    /* 8: antlers that branch in twos */
    stag(m, ph) {
      const c = hot('#7a4a2c', ph), d = dk(c, 1.1), gold = '#ffcf33', hornc = dk(c, 0.35), nodes = [];
      const branch = (x, y, x2, y2, w, lv, sgn) => {
        const mxp = (x + x2) / 2 + (lv === 0 ? sgn * 10 : 0), myp = (y + y2) / 2 + (lv === 0 ? 8 : 0);
        let s = p(taper([[x, y], [mxp, myp], [x2, y2]], w, w * 0.62), lv ? c : hornc);
        nodes.push([x2, y2, lv]);
        if (lv < 2) { const sp = [0, 44, 25][lv + 1], up = [0, 42, 34][lv + 1]; s += branch(x2, y2, x2 - sp * (sgn < 0 ? 1.05 : 0.72), y2 - up * (sgn < 0 ? 0.62 : 1), w * 0.68, lv + 1, sgn) + branch(x2, y2, x2 + sp * (sgn < 0 ? 0.72 : 1.05), y2 - up * (sgn < 0 ? 1 : 0.62), w * 0.68, lv + 1, sgn); }
        return s;
      };
      const L = branch(128, 128, 84, 88, 21, 0, -1), nL = nodes.splice(0), Rr = branch(172, 126, 228, 86, 21, 0, 1), nR = nodes.splice(0);
      const val = [[8, 3, 0, 0, 9], [14, 11, 0, 0, 20]], dot = (a, i, k) => { const r = [14, 11.5, 9.5][a[2]], dead = (ph > 1 && k === 0 && i === 5) || (ph > 2 && (i === 2 || i === 6)); return form(ell(a[0], a[1], r), dead ? '#9a8a7a' : ph > 2 ? '#ff7a3c' : gold, { b: 4, a: 1.8 }) + (dead ? crack(a[0] - 5, a[1] - 9, 0.45) : a[2] < 2 ? txt(a[0], a[1] + (a[2] ? 4.6 : 5.6), val[k][i], a[2] ? (k ? 11.5 : 14) : 16, '#6b2f1a') : ''); };
      return cls('b-wing', form('M104 176C60 196 44 250 52 282C90 270 110 284 150 276C196 286 230 270 266 284C274 240 252 190 206 170Z', hot('#b8322f', 1), { b: 12, a: 3.4, in: ln('M88 200Q76 240 84 290M228 194Q240 236 236 290', '#7c1c2a', 6) }))
        + cls('b-leg', bigleg([[130, 254], [126, 268], [118, 282]], d, 22, 16) + bigleg([[182, 254], [188, 268], [182, 283]], c, 22, 16))
        + cls('b-body', form('M82 196C80 150 224 142 230 196C234 244 200 272 160 272C118 272 84 246 82 196Z', c, { b: 14, a: 3.6, rim: lt(c) }) + form('M92 196C100 170 176 168 188 194C196 232 172 262 142 264C112 260 88 232 92 196Z', '#f0b85c', { b: 9, a: 2.8, in: ln('M80 210Q140 228 200 208M84 230Q140 248 196 228M96 250Q140 264 186 248', '#c9792f', 5) }) + (ph > 1 ? crack(150, 196, 1.3) : '') + (ph > 2 ? crack(118, 222, 1.1, 30) : ''))
        + cls('b-leg', bigleg([[92, 190], [54, 204], [46, 176]], d, 17, 13) + form('M42 88h7v110h-7Z', '#a8712f', { b: 2 }) + form(ell(45, 84, 11), gold, { b: 4 }) + bigleg([[222, 188], [260, 206], [234, 232]], c, 18, 13))
        + cls('b-body', form(blob([[98, 184], [112, 170], [140, 178], [170, 170], [202, 180], [216, 172], [212, 194], [184, 200], [150, 208], [116, 202]]), '#fff1d8', { b: 6, a: 2, tone: '#ecd3ae' }))
        + cls('b-horn', L + nL.map((a, i) => dot(a, i, 0)).join('') + Rr + nR.map((a, i) => dot(a, i, 1)).join(''))
        + cls('b-body', form(blob([[90, 150], [100, 118], [134, 104], [176, 108], [206, 132], [204, 164], [178, 190], [142, 196], [108, 182]]), c, { b: 13, a: 3.6, rim: lt(c) }) + form('M112 118L104 78L128 96L146 66L164 94L190 76L184 116Q148 102 112 118Z', gold, { b: 6, a: 2.6 }) + form(ell(146, 98, 7, 8), '#e4483b', { b: 3 }) + form(ell(122, 104, 4.4, 5), '#2fa79b', { b: 2, a: 1 }) + form(ell(170, 102, 4.4, 5), '#2fa79b', { b: 2, a: 1 })
          + beye(164, 142, 22, { m, ph, lid: lt(c, 0.45), i: '#f0a030' }) + mouth(136, 166, 22, { m, s: ph > 2 ? 'saw' : 'fang' }));
    },
    /* 9: every knot in the web is a node */
    spider(m, ph) {
      const c = hot('#b8344a', ph), d = dk(c, 1.2), q = '#ffd9a0', T = '#fffaf0';
      const N = [[34, 54], [96, 22], [176, 14], [252, 34], [302, 92], [306, 172], [268, 246], [196, 284], [104, 280], [26, 232], [14, 142], [92, 96], [226, 88], [238, 200], [74, 196]];
      const Ed = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 0], [0, 11], [1, 11], [2, 12], [3, 12], [4, 12], [5, 13], [6, 13], [7, 13], [8, 14], [9, 14], [10, 14], [11, 12], [12, 13], [13, 14], [14, 11], [10, 11], [2, 11]];
      const cutE = ph === 1 ? [] : ph === 2 ? [4, 16] : [4, 16, 8, 1, 21];
      const web = Ed.map((e, i) => { const a = N[e[0]], b = N[e[1]]; if (cutE.includes(i)) return ln(`M${a[0]} ${a[1]}q${n((b[0] - a[0]) * 0.2)} ${n((b[1] - a[1]) * 0.2 + 14)} ${n((b[0] - a[0]) * 0.1)} 34`, T, 3); const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; return ln(`M${a[0]} ${a[1]}Q${n(mx + (160 - mx) * 0.08)} ${n(my + (150 - my) * 0.08)} ${b[0]} ${b[1]}`, T, 3.4); }).join('');
      const ncol = ['#ffb52e', '#2fa79b', '#f07fa0', '#4a8fd0'];
      const dots = N.map((a, i) => form(ell(a[0], a[1], i > 10 ? 8 : 10), ncol[i % 4], { b: 3, a: 1.6 })).join('');
      const L = (P, w, col) => p(taper(P, w, 5), col) + E(P[P.length - 1][0], P[P.length - 1][1], 7, 6, dk(col, 0.6));
      const bx = 188, by = 150, hx = 112, hy = 176;
      const sm = (x, y, r) => (m === 'idle' ? E(x, y, r, r, '#fff') + E(x - r * 0.25, y + 1, r * 0.55, r * 0.6, ph > 2 ? '#c8242e' : '#1a2030') + E(x - r * 0.4, y - r * 0.3, r * 0.2, r * 0.2, '#fff') : ln(`M${n(x - r * 0.7)} ${y}h${n(r * 1.4)}`, '#1a2030', 3.6));
      return cls('b-wing', web + dots)
        + cls('b-leg', L([[170, 142], [196, 56], [252, 34]], 14, d) + L([[152, 142], [150, 62], [176, 14]], 14, d) + L([[136, 148], [104, 84], [96, 22]], 14, d) + L([[116, 160], [60, 110], [14, 142]], 14, d))
        + cls('b-body', form(ell(bx, by, 74, 68), c, { b: 17, a: 4, rim: lt(c), so: 0.85, in: p(`M${bx} 74L${bx + 34} 112L${bx + 6} 152L${bx + 34} 190L${bx} 230L${bx - 34} 190L${bx - 8} 152L${bx - 34} 112Z`, q) + p(`M${bx} 98L${bx + 14} 114L${bx} 132L${bx - 14} 114ZM${bx} 172L${bx + 14} 190L${bx} 206L${bx - 14} 190Z`, '#8a2038') + E(bx + 52, 118, 10, 10, q) + E(bx + 54, 176, 9, 9, q) + E(bx - 50, 110, 8, 8, q) }) + p('M138 124Q150 96 178 92', 'none', { stroke: '#fff', 'stroke-width': 8, 'stroke-linecap': 'round', opacity: 0.6 }) + (ph > 1 ? crack(212, 96, 1.4) : '') + (ph > 2 ? crack(232, 158, 1.2, 40) : ''))
        + cls('b-leg', L([[176, 170], [264, 116], [306, 172]], 17, c) + L([[166, 182], [246, 176], [268, 246]], 17, c) + L([[150, 192], [196, 222], [196, 284]], 17, c) + L([[126, 200], [120, 236], [104, 280]], 17, c))
        + cls('b-body', form(ell(hx, hy, 58, 53), lt(c, 0.12), { b: 14, a: 4, rim: lt(c) }) + cls('b-eye', sm(hx - 40, hy - 44, 9.5) + sm(hx - 14, hy - 58, 11) + sm(hx + 16, hy - 58, 10.5) + sm(hx + 44, hy - 40, 9)) + E(hx + 36, hy + 16, 12, 8, '#ffb0a0', { opacity: 0.5 })
          + beye(hx + 10, hy - 10, 25, { m, ph, lid: lt(c, 0.45), i: '#ffb52e' }) + mouth(hx - 14, hy + 18, 24, { m, s: 'fang' }) + form('M84 222C92 214 104 218 112 226C120 218 134 214 140 222C142 236 128 238 112 230C98 240 82 236 84 222Z', '#ffcf33', { b: 4 }));
    },
    /* 10: time limit exceeded */
    deathwatch(m, ph) {
      const c = hot('#1f7f8c', ph), d = dk(c, 1.2), br = '#f0b23c', gl = ph > 2 ? '#ff7a5c' : '#8ff0e4', cx = 198, cy = 142, R = 84;
      const tick = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, q = i % 3 ? 7 : 12; return `M${n(cx + Math.sin(a) * (R - 15))} ${n(cy - Math.cos(a) * (R - 15))}L${n(cx + Math.sin(a) * (R - 15 - q))} ${n(cy - Math.cos(a) * (R - 15 - q))}`; }).join('');
      const ma = [-0.9, -0.45, -0.1][ph - 1], ha = [-1.9, -0.8, -0.35][ph - 1], hand = (a, l, w) => p(taper([[cx - Math.sin(a) * 12, cy + Math.cos(a) * 12], [cx + Math.sin(a) * l * 0.5, cy - Math.cos(a) * l * 0.5], [cx + Math.sin(a) * l, cy - Math.cos(a) * l]], w, 3), '#4a2130');
      const bell = (x, y, r) => at(x, y, ln('M0 26V8', '#a8651a', 8) + form('M-34 12C-34 -26 34 -26 34 12Q0 22 -34 12Z', br, { b: 8, a: 3 }) + form(ell(0, -18, 6), '#ff6f61', { b: 2.4 }), 1, r);
      return E(180, 160, 176, 150, glow(gl, 0.32)) + cls('b-leg', [136, 192, 246].map((x) => bigleg([[x, 228], [x - 4, 252], [x - 14, 270]], dk(c, 2), 16, 11)).join(''))
        + cls('b-wing', cls('b-bell', bell(130, 52, -38) + bell(268, 52, 38)) + at(198, 46, ln('M0 14V-8', '#a8651a', 6) + form(ell(0, -12, 9, 8), '#ff6f61', { b: 3 })) + (ph > 1 ? ln('M92 20Q80 30 78 46M78 8Q62 22 60 44M304 18Q314 28 316 42', gl, 5) : ''))
        + cls('b-body', form('M92 232C62 140 116 40 200 42C290 44 318 132 304 214C300 238 286 243 262 245C200 250 130 248 92 232Z', c, { b: 16, a: 4, rim: lt(c), in: ln('M104 244C84 160 120 70 200 50M294 240C312 170 286 80 200 50', dk(c, 0.8), 5) + [[106, 214], [128, 230], [276, 226], [292, 204]].map((q) => E(q[0], q[1], 14, 14, glow(gl, 0.8)) + E(q[0], q[1], 5.4, 5.4, gl)).join('') })
          + form(ell(cx, cy, R), br, { b: 8, a: 3.4 }) + form(ell(cx, cy, R - 9), '#fff6dc', { sh: '#ecd2a0', hi: '#fff', b: -6, a: 0 }) + p(`M${cx} ${cy}L${n(cx + Math.sin(ma) * (R - 9))} ${n(cy - Math.cos(ma) * (R - 9))}A${R - 9} ${R - 9} 0 0 1 ${cx} ${cy - R + 9}Z`, '#ff6f61', { opacity: 0.85 }) + ln(tick, '#4a2130', 5) + hand(ha, 38, 12) + cls('b-min', hand(ma, 58, 9)) + form(ell(cx, cy, 9), '#e4483b', { b: 3, a: 1.6 })
          + p(`M${cx - 50} ${cy - 30}Q${cx - 34} ${cy - 58} ${cx - 6} ${cy - 62}`, 'none', { stroke: '#fff', 'stroke-width': 8, 'stroke-linecap': 'round', opacity: 0.75 }) + (ph > 1 ? crack(cx + 28, cy + 4, 1.5, 0, '#8a5a4a') : '') + (ph > 2 ? crack(cx - 46, cy + 10, 1.5, -30, '#8a5a4a') + crack(270, 80, 1.3) : ''))
        + cls('b-leg', [114, 170, 232].map((x) => bigleg([[x, 230], [x + 8, 256], [x - 4, 280]], d, 19, 14)).join(''))
        + cls('b-body', ant([[52, 150], [34, 108], [4, 104]], dk(c, 1.8), 7, 8, gl) + ant([[84, 146], [86, 98], [56, 78]], d, 8, 10, gl) + form('M66 146C104 142 122 172 114 236C92 250 62 244 50 232Z', lt(c, 0.2), { b: 8, a: 3, sh: dk(c, 0.6) })
          + form(blob([[14, 200], [22, 160], [58, 140], [98, 156], [110, 198], [92, 238], [54, 248], [24, 232]]), dk(c, 0.7), { b: 13, a: 3.6, rim: c }) + beye(76, 184, 25, { m, ph, lid: c, i: '#ffb52e', c: ['#fffbe0', '#ffeeb0', '#ffd68a'][ph - 1] }) + mouth(46, 214, 23, { m, s: ph > 1 ? 'saw' : 'fang' }));
    },
  };
  const boss = (rid, o = {}) => {
    const m = o.mood || 'idle', ph = Math.max(1, Math.min(3, o.phase || 1));
    const kind = ['ladybird', 'twohead', 'worm', 'tower', 'centipede', 'moth', 'mantis', 'stag', 'spider', 'deathwatch'][rid - 1];
    return mk('0 0 320 300', () => g(BOSS[kind](m, ph), m === 'ko' ? 'translate(6 14) rotate(7 170 280)' : m === 'hurt' ? 'translate(10 2) rotate(4 170 280)' : ''), `overflow="visible" class="boss k-${kind} ph-${ph} m-${m}"`);
  };

  /* ------------------------------------------------------------------ scenery kit: every piece stands on 0,0 */
  const rng = (s) => () => { s = (s * 16807 + 11) % 2147483647; return (s % 10000) / 10000; };
  const pal = (r) => (Q.regions ? Q.regions[r - 1].pal : { sky1: '#bfeaf0', sky2: '#fff3c9', water1: '#35b6c4', water2: '#1f93a8', bank1: '#7cc46a', bank2: '#4c9a4f', accent: '#ff7a1a' });
  const trunk = (P, w0, w1, c = '#8a5a3a') => form(taper(P, w0, w1), c, { b: 3, a: 1.2 });
  const puffs = (L, c, o = {}) => { /* foliage: overlapping rounds read as one lit mass */
    let s = ''; L.forEach((q) => { s += E(q[0] + 3, q[1] + 5, q[2], q[2] * 0.92, dk(c, 1)); }); L.forEach((q) => { s += E(q[0], q[1], q[2] * 0.97, q[2] * 0.88, c); });
    L.forEach((q) => { s += E(q[0] - q[2] * 0.28, q[1] - q[2] * 0.3, q[2] * 0.55, q[2] * 0.44, lt(c, 0.7), { opacity: o.lo || 0.75 }); }); return s;
  };
  /* white water: scalloped on top, flat below */
  const foamy = (x, y, w, s = 1) => { let t = `M${-w} 5`; [0.1, 0.16, 0.2, 0.18, 0.16, 0.12, 0.08].forEach((k, i) => { const q = 2 * w * k; t += `q${n(q * 0.3)} ${-9 - (i % 3) * 3} ${n(q)} ${i < 3 ? -1.5 : 1.5}`; }); return at(x, y, p(`M${n(-w * 0.8)} 12Q0 26 ${n(w * 0.9)} 10Q0 17 ${n(-w * 0.8)} 12Z`, '#bfe6fb', { opacity: 0.75 }) + p(`${t}Q0 17 ${-w} 5Z`, '#fff', { opacity: 0.95 }), s); };
  const S = {
    reeds: (c = '#5fae4f', k = 7, tip = '#8a5230', sd = 3) => { const r = rng(sd); let b = '', t = ''; for (let i = 0; i < k; i++) { const x = (i - (k - 1) / 2) * 9 + r() * 5, h = 70 + r() * 46, l = (r() - 0.5) * 26; b += p(taper([[x, 4], [x + l * 0.3, -h * 0.5], [x + l, -h]], 5.4, 2), i % 2 ? c : dk(c, 0.8)); if (tip && i % 2 === 0) t += form(rr(x + l - 4.4, -h - 20, 8.8, 25, 4.4), tip, { b: 3, a: 1.4 }); else b += p(`M${n(x)} 4Q${n(x + l - 12)} ${n(-h * 0.5)} ${n(x + l * 2 - 6)} ${n(-h * 0.72)}Q${n(x + l)} ${n(-h * 0.4)} ${n(x + 6)} 4Z`, lt(c, 0.35)); } return b + t; },
    grass: (c = '#6dbb58') => p('M-26 2Q-30 -14 -38 -20Q-22 -18 -17 -4Q-18 -26 -26 -36Q-8 -28 -7 -5Q-4 -30 4 -42Q8 -22 5 -4Q12 -24 24 -28Q14 -14 16 -2Q24 -12 34 -12Q26 -6 26 2Z', c) + p('M-7 -5Q-4 -30 4 -42Q3 -20 -1 2H-8ZM5 -4Q12 -24 24 -28Q12 -14 11 2H4Z', dk(c, 0.7)),
    rock: (c = '#8fa3a8', v = 0) => form(v ? 'M-46 4C-50 -22 -34 -46 -12 -48C6 -54 22 -40 28 -28C44 -26 52 -10 48 4Q0 12 -46 4Z' : 'M-38 4C-42 -14 -26 -36 -4 -38C20 -40 40 -20 38 4Q0 11 -38 4Z', c, { b: 10, a: 3, over: p('M-22 -20Q-10 -34 6 -34L-2 -24Q-14 -20 -22 -20Z', lt(c, 0.9), { opacity: 0.6 }) }),
    tree: (c = '#5cae5a', t = '#8a5a3a') => trunk([[0, 4], [-2, -26], [2, -52]], 14, 9, t) + trunk([[0, -28], [14, -40], [20, -54]], 7, 4, t) + puffs([[-24, -64, 24], [22, -66, 25], [-2, -90, 30], [2, -60, 22]], c),
    blossom: (c = '#ffb3c6') => form('M-9 4C-4 -14 -10 -30 -4 -46L-20 -66L-14 -70L0 -54C6 -66 16 -74 26 -80L31 -75C18 -64 10 -52 8 -40C6 -24 8 -10 13 4Z', '#8a4f4a', { b: 4, a: 1.6 }) + puffs([[-34, -72, 22], [30, -84, 24], [-10, -102, 28], [18, -112, 20], [-2, -78, 20], [46, -66, 15]], c) + [[-40, -80], [-18, -112], [6, -96], [32, -96], [20, -74], [-26, -66], [44, -70], [-4, -122]].map((q) => E(q[0], q[1], 3.4, 3, '#fff6f2')).join(''),
    pine: (c = '#2f7a5c', t = '#7a4f35', snow) => p(rr(-6, -20, 12, 26, 3), t) + [[52, -8, 44], [43, -38, 40], [33, -66, 36], [22, -92, 32]].map((q) => { const [w, y, h] = q; return form(`M0 ${y - h}C6 ${y - h * 0.5} ${w * 0.7} ${y - 8} ${w} ${y - 2}C${w * 0.8} ${y + 8} ${w * 0.5} ${y - 1} ${w * 0.32} ${y + 5}C${w * 0.1} ${y + 10} ${-w * 0.1} ${y + 2} ${-w * 0.34} ${y + 6}C${-w * 0.6} ${y + 1} ${-w * 0.8} ${y + 8} ${-w} ${y - 2}C${-w * 0.7} ${y - 8} -6 ${y - h * 0.5} 0 ${y - h}Z`, c, { b: 5, a: 2, over: snow && w < 40 ? p(`M-50 ${y - h - 4}H50V${n(y - h * 0.5)}Q30 ${n(y - h * 0.62)} 14 ${n(y - h * 0.42)}Q4 ${n(y - h * 0.2)} -4 ${n(y - h * 0.44)}Q-18 ${n(y - h * 0.3)} -50 ${n(y - h * 0.46)}Z`, '#f2fbfa') : '' }); }).join(''),
    cairn: (c = '#d9683f') => [[0, 0, 88, 26, 0], [4, -23, 68, 24, 0.5], [-5, -44, 54, 22, 0.15], [3, -63, 40, 20, 0.6], [-1, -80, 25, 18, 0.25]].map((q) => form(blob([[q[0] - q[2] / 2, q[1] - q[3] * 0.4], [q[0] - q[2] * 0.3, q[1] - q[3]], [q[0] + q[2] * 0.25, q[1] - q[3] * 0.96], [q[0] + q[2] / 2, q[1] - q[3] * 0.45], [q[0] + q[2] * 0.3, q[1] + 2], [q[0] - q[2] * 0.32, q[1] + 2]]), q[4] ? mix(c, '#ffd9a0', q[4]) : c, { b: 6, a: 2 })).join(''),
    mesa: (c = '#d9683f', h = 150) => form(`M-50 6L-44 ${-h * 0.45}L-50 ${-h * 0.5}L-40 ${-h}Q0 ${-h - 10} 36 ${-h + 4}L42 ${-h * 0.6}L52 ${-h * 0.54}L58 6Z`, c, { b: 14, a: 3, in: ln(`M-70 ${-h * 0.2}Q0 ${-h * 0.14} 70 ${-h * 0.22}M-70 ${-h * 0.78}Q0 ${-h * 0.72} 70 ${-h * 0.8}`, lt(c, 0.55), 7) + ln(`M-70 ${-h * 0.46}Q0 ${-h * 0.4} 70 ${-h * 0.48}`, dk(c, 0.8), 9) }),
    cactus: (c = '#5a9a68') => form('M-9 4V-70C-9 -84 9 -84 9 -70V-34H18V-50C18 -60 32 -60 32 -50V-30C32 -20 26 -18 20 -18H9V4ZM-9 -14H-18C-28 -14 -32 -20 -32 -28V-46C-32 -56 -18 -56 -18 -46V-30H-9Z', c, { b: 4, a: 1.8, in: ln('M-2 0V-74M4 0V-74', dk(c, 0.6), 1.8) }) + E(0, -82, 6, 5, '#ff7f9a'),
    log: (c = '#b0713a') => form(rr(-52, -30, 104, 32, 15), c, { b: 8, a: 2.4, in: ln('M-30 -22H10M-14 -12H34M-34 -4H0', dk(c, 0.8), 2.8) }) + form(ell(44, -14, 13, 16), '#f0cd94', { b: 3 }) + ln(ell(44, -14, 7, 9) + ell(44, -14, 2, 3), '#c98f55', 2.2),
    logs: () => at(-28, 0, S.log('#a5632f'), 0.86) + at(30, 2, S.log('#b97a3f'), 0.9) + at(2, -25, S.log('#c4874a'), 0.88) + at(-30, -46, g(E(0, 0, 7, 4, '#d83a2b') + E(12, 2, 6, 3.4, '#f0a03c'), '')),
    chainlog: (c = '#b0713a') => at(0, 0, S.log(c)) + ln('M-26 -30V2', '#5b6b78', 6) + ln('M-52 -14Q-66 -4 -76 -12', '#5b6b78', 5, { 'stroke-dasharray': '7 6' }) + form(ell(-26, -30, 6), '#8fa0ac', { b: 2 }),
    cabin: (c = '#b0713a', roof = '#c4452f') => form('M-40 4V-44H40V4Z', c, { b: 6, a: 2, in: ln('M-40 -32H40M-40 -20H40M-40 -8H40', dk(c, 0.8), 2.6) }) + form('M-54 -40L0 -88L54 -40L46 -34L0 -74L-46 -34Z', roof, { b: 6 }) + p('M-40 -40L0 -74L40 -40Z', lt(c, 0.2)) + form(rr(-9, -26, 18, 30, 3), '#6a3a24', { b: 3 }) + form(rr(16, -30, 15, 15, 3), '#ffe08a', { b: 2 }) + E(0, -52, 7, 7, '#ffe08a'),
    shroom: (c = '#ff7fa8', h = 70) => E(0, -h * 0.9, 62, 48, glow(c, 0.45)) + form(taper([[0, 4], [-3, -h * 0.4], [2, -h * 0.85]], 21, 13), '#ffe9dc', { b: 5, sh: '#cfa3a8' }) + p(`M-38 ${-h * 0.8}Q0 ${-h * 0.62} 38 ${-h * 0.8}Q0 ${-h * 0.98} -38 ${-h * 0.8}Z`, '#a83f68') + form(`M-42 ${-h * 0.8}C-44 ${-h - 34} 44 ${-h - 34} 42 ${-h * 0.8}Q0 ${-h * 0.98} -42 ${-h * 0.8}Z`, c, { b: 9, a: 3, in: E(-16, -h - 8, 7, 5, '#ffe6ea') + E(8, -h - 14, 9, 6, '#ffe6ea') + E(24, -h + 2, 6, 5, '#ffe6ea') + E(-30, -h + 6, 5, 4, '#ffe6ea') }),
    shrooms: (c) => at(-26, 0, S.shroom(c, 52), 0.62) + at(28, 2, S.shroom(c, 56), 0.72) + at(0, 4, S.shroom(c, 78), 0.92),
    crystal: (c = '#5fe0c8') => E(0, -36, 74, 60, glow(c, 0.4)) + [[-26, -56, 15, -26], [26, -48, 14, 24], [0, -92, 20, 0]].map((q) => at(q[0] * 0.5, 4, p(`M${-q[2]} 0L${-q[2]} ${q[1] + 18}L-2 ${q[1]}L${q[2]} ${q[1] + 16}L${q[2]} 0Z`, c) + p(`M4 0L4 ${q[1] + 22}L-2 ${q[1]}L${q[2]} ${q[1] + 16}L${q[2]} 0Z`, dk(c, 1.2)) + p(`M${-q[2]} 0L${-q[2]} ${q[1] + 18}L-2 ${q[1]}L${-q[2] + 8} ${q[1] + 26}V0Z`, lt(c, 1.2)), 1, q[3])).join(''),
    stalag: (c = '#2b5a60') => form('M-44 6C-26 -10 -18 -60 -8 -96C-4 -104 2 -104 5 -94C12 -60 14 -44 20 -30C24 -40 28 -46 32 -44C38 -30 42 -8 54 6Z', c, { b: 8, a: 2.6 }),
    house: (c = '#b94a3b', h = 96, roof = '#5d4a52', win = '#ffe3a0') => { const cols = h > 110 ? 3 : 2; let w = ''; for (let j = 0; j < cols; j++) for (let i = 0; i < 2; i++) w += p(rr(-21 + i * 25, -h + 14 + j * 29, 16, 20, 7), '#fff1dc') + p(rr(-18.5 + i * 25, -h + 17 + j * 29, 11, 16, 5), (i + j) % 2 ? win : '#4f7f8c'); return form(`M-32 4V${-h}H32V4Z`, c, { b: 9, a: 2.2, in: ln(`M-32 ${-h + 9}h18M4 ${-h + 40}h20M-28 ${-h + 66}h14M6 -16h18M-30 -26h12`, dk(c, 0.7), 2.6) }) + form(`M-36 ${-h + 2}L-30 ${-h - 16}H-20V${-h - 30}H-10V${-h - 42}H10V${-h - 30}H20V${-h - 16}H30L36 ${-h + 2}Z`, dk(c, 0.45), { b: 5, a: 2 }) + E(0, -h - 20, 6, 6, '#fff1dc') + w + form(rr(-9, -24, 18, 28, 8), roof, { b: 3 }); },
    cottage: (c = '#c9694a', h = 80) => form(`M-32 4V${-h}L-24 ${-h - 16}H-14V${-h - 30}H14V${-h - 16}H24L32 ${-h}V4Z`, c, { b: 9, a: 3 }) + [0, 1].map((j) => p(rr(-20, -h + 10 + j * 30, 15, 19, 6) + rr(6, -h + 10 + j * 30, 15, 19, 6), '#fff1dc')).join(''),
    lock: (c = '#7a5032') => { const leaf = form('M-46 4V-66L-4 -58V10Z', c, { b: 5, a: 2, in: ln('M-46 -50L0 -42M-46 -28L0 -20M-46 -6L0 2', dk(c, 1), 5) }) + ln('M-42 0L-8 -52', '#c9925c', 5); return leaf + g(leaf, 'scale(-1 1)') + form(rr(-58, -78, 14, 88, 4), '#c96a55', { b: 4 }) + form(rr(44, -78, 14, 88, 4), '#c96a55', { b: 4 }) + form(rr(-66, -90, 92, 10, 5), '#fff6e2', { b: 3 }) + p(rr(-66, -90, 20, 10, 5), '#33404e') + ln('M-26 -78V-60M-26 -78h10', '#33404e', 4); },
    lamp: (c = '#2f3f4c') => E(0, -100, 34, 34, glow('#ffe08a', 0.7)) + p(rr(-3, -86, 6, 92, 2), c) + p('M-12 6Q0 -14 12 6Z', c) + form('M-10 -112L10 -112L7 -88H-7Z', '#ffe08a', { b: 3 }) + p('M-14 -111Q0 -128 14 -111Z', c) + p(rr(-9, -90, 18, 5, 2), c),
    mangrove: (c = '#2f6b43', t = '#6b4030') => { const L = (P, a, b) => p(taper(P, a, b), dk(t, 0.7)), N = (P, a, b) => p(taper(P, a, b), t); return L([[-2, -50], [-22, -32], [-30, 6]], 9, 5) + L([[4, -50], [24, -30], [34, 6]], 9, 5) + N([[0, -58], [-34, -40], [-52, 6]], 9, 5) + N([[2, -58], [38, -42], [58, 6]], 9, 5) + N([[-24, -46], [-20, -24], [-12, 6]], 6, 4) + N([[26, -46], [16, -24], [12, 6]], 6, 4) + form(taper([[0, -50], [4, -74], [0, -96]], 20, 12), t, { b: 4 }) + N([[2, -84], [-18, -98], [-30, -112]], 9, 5) + N([[2, -86], [22, -98], [34, -110]], 9, 5) + puffs([[-38, -116, 24], [38, -114, 25], [-8, -134, 32], [22, -138, 24], [2, -112, 22]], c); },
    palm: (c = '#5a9a4a', t = '#a8713f') => form(taper([[0, 4], [10, -44], [2, -98]], 15, 8), t, { b: 4, in: ln('M-6 -10l28 4M-4 -28l28 4M-2 -46l28 2M-4 -64l26 0M-6 -82l22 -2', dk(t, 0.9), 3) }) + [[-1, 0.9, 0], [-1, 0.3, 1], [1, 0.95, 0], [1, 0.4, 1], [-1, -0.35, 0], [1, -0.3, 1]].map((q) => { const s = q[0], a = q[1]; return p(`M2 -100C${s * 20} ${-122 + a * 10} ${s * 50} ${-112 + a * 26} ${s * 62} ${-88 + a * 40}C${s * 46} ${-96 + a * 24} ${s * 24} ${-94 + a * 10} 2 -96Z`, q[2] ? lt(c, 0.3) : dk(c, 0.4)); }).join('') + E(-3, -94, 6, 6, '#8a4f2a') + E(8, -92, 6, 6, '#a5632f'),
    sandbar: (c = '#eccb85') => form('M-78 6C-60 -10 -30 -16 0 -14C34 -18 62 -8 80 6Q0 16 -78 6Z', c, { b: 5, a: 2 }),
    isle: () => S.sandbar() + at(-8, -8, S.palm(), 0.86) + at(34, -8, S.grass('#a9b94f'), 0.6),
    buoy: (c = '#c8324a') => form('M-22 0L-12 -52H12L22 0Q0 10 -22 0Z', c, { b: 6, in: p('M-30 -34H30V-18H-30Z', '#fff6e2') }) + ln('M0 -52V-66', '#33404e', 4) + form(ell(0, -72, 8), '#ffcf5a', { b: 3 }),
    coral: (c = '#ff6f61') => { const t = (P, a, b, k) => p(taper(P, a, b), k); const d = dk(c, 0.8); return t([[0, 6], [-22, -30], [-20, -74]], 15, 10, d) + t([[4, 6], [30, -26], [34, -62]], 15, 9, d) + t([[0, 6], [2, -46], [-4, -100]], 18, 11, c) + t([[0, -36], [-20, -56], [-40, -62]], 11, 8, c) + t([[2, -50], [20, -72], [20, -94]], 11, 8, c) + t([[-14, -34], [-38, -40], [-46, -30]], 10, 7, d) + t([[26, -36], [46, -42], [54, -58]], 10, 7, d) + [[-4, -100], [20, -94], [-40, -62], [-20, -74], [34, -62], [54, -58]].map((q) => E(q[0] - 1.5, q[1] - 1, 2.6, 2.6, lt(c, 1.6))).join(''); },
    fan: (c = '#ffb52e') => form('M-4 6C-10 -14 -56 -24 -54 -66C-48 -98 -14 -112 8 -106C44 -104 62 -72 52 -44C42 -20 10 -14 4 6Z', c, { b: 8, a: 2.6, in: ln('M0 0C-10 -30 -36 -50 -44 -76M0 0C-4 -40 -12 -70 -14 -100M0 0C6 -40 18 -70 20 -100M0 0C14 -30 38 -44 48 -66M-60 -60Q0 -20 60 -50M-50 -88Q0 -50 56 -80', dk(c, 0.8), 3) }),
    tubes: (c = '#5fc7c0') => [[-20, 58, 20], [20, 70, 22], [0, 98, 26], [36, 40, 16]].map((q) => form(`M${q[0] - q[2] / 2 + 3} 6L${q[0] - q[2] / 2} ${-q[1]}H${q[0] + q[2] / 2}L${q[0] + q[2] / 2 - 3} 6Z`, c, { b: 5, a: 2 }) + E(q[0], -q[1], q[2] / 2 + 1.5, 5, lt(c, 0.8)) + E(q[0], -q[1], q[2] / 2 - 2, 3, dk(c, 2.2))).join(''),
    kelp: (c = '#2f9a7f', h = 130) => [[-16, 0.8, 1], [14, 0.7, -1], [0, 1, 1]].map((q) => { const y = h * q[1], s = q[2]; let l = ''; for (let i = 1; i < 6; i++) l += p(`M${n(q[0] + Math.sin(i) * 5 * s)} ${n(-y * i / 6)}q${i % 2 ? 22 : -22} -4 ${i % 2 ? 24 : -24} -24q${i % 2 ? -20 : 20} 4 ${i % 2 ? -24 : 24} 24Z`, i % 2 ? c : lt(c, 0.3)); return ln(`M${q[0]} 6C${q[0] + 12 * s} ${-y * 0.3} ${q[0] - 12 * s} ${-y * 0.6} ${q[0] + 6 * s} ${-y}`, dk(c, 0.7), 4.5) + l; }).join(''),
    jelly: (c = '#ff9aa8') => E(0, -78, 62, 58, glow(c, 0.45)) + ln('M-18 -62C-26 -40 -10 -26 -20 -2M-6 -62C-12 -36 2 -24 -6 4M8 -62C14 -40 0 -24 10 0M20 -62C28 -42 14 -30 22 -8', lt(c, 0.5), 4.4, { opacity: 0.85 }) + form('M-34 -64C-36 -118 36 -118 34 -64Q26 -54 17 -62Q8 -54 0 -62Q-9 -54 -17 -62Q-26 -54 -34 -64Z', c, { b: 8, a: 2.6, in: E(-10, -86, 6, 7, lt(c, 1)) + E(10, -90, 7, 8, lt(c, 1)) }),
    lantern: (c = '#a9b2ae') => form('M-22 6L-14 -6H14L22 6Z', c, { b: 3 }) + form(rr(-7, -46, 14, 42, 3), c, { b: 4 }) + form(rr(-19, -76, 38, 30, 4), c, { b: 5 }) + E(0, -61, 24, 22, glow('#ffd98a', 0.8)) + p(rr(-9, -71, 18, 20, 4), '#ffdf8f') + form('M-34 -74C-20 -80 -12 -90 0 -104C12 -90 20 -80 34 -74Q0 -66 -34 -74Z', dk(c, 0.5), { b: 5 }) + E(0, -105, 4.5, 5, c),
    spring: (c = '#f6e6dc', w = '#2cc0b0') => form('M-64 6C-70 -14 -54 -26 -30 -28C0 -36 40 -34 58 -20C72 -10 70 0 62 6Q0 18 -64 6Z', c, { b: 7, a: 2.4, sh: '#d9a9a4' }) + E(0, -18, 47, 11, dk(w, 0.6)) + E(1, -15.6, 45, 9, lt(w, 0.4)) + S.steam(0, -22),
    steam: (x = 0, y = 0, s = 1) => at(x, y, p('M-14 0C-30 -16 -4 -28 -16 -46C-22 -60 -6 -70 -4 -82C6 -66 0 -56 4 -44C10 -28 -2 -20 4 0ZM10 -4C4 -18 22 -28 16 -44C28 -38 32 -22 24 -4Z', '#fff', { opacity: 0.62 }), s),
    lily: (c = '#5fb35a', f = '#ffd0dc') => p('M-34 0A34 12 0 1 1 30 5L4 0L24 9A34 12 0 0 1 -34 0Z', dk(c, 0.7), { transform: 'translate(0 3)' }) + p('M-34 0A34 12 0 1 1 30 5L4 0L24 9A34 12 0 0 1 -34 0Z', c) + (f ? at(-8, -3, [-50, -25, 0, 25, 50].map((a) => p('M0 0C-8 -8 -6 -20 0 -25C6 -20 8 -8 0 0Z', Math.abs(a) > 30 ? dk(f, 0.6) : f, { transform: `rotate(${a})` })).join('') + E(0, -4, 5, 4, '#ffc83a')) : ''),
    daisy: (c = '#fff', h = 34) => ln(`M0 4Q4 ${-h / 2} 0 ${-h}`, '#4c9a4f', 3.4) + p(`M1 -10q14 -10 18 -2q-8 8 -18 2Z`, '#4c9a4f') + [0, 60, 120, 180, 240, 300].map((a) => at(0, -h, E(0, -7, 3.6, 6, c), 1, a)).join('') + E(0, -h, 4.2, 4.2, '#ffc83a'),
    dock: (c = '#b98250') => p(rr(-44, -10, 7, 26, 2), dk(c, 1)) + p(rr(34, -10, 7, 26, 2), dk(c, 1)) + form('M-58 -18H50L60 -6H-48Z', c, { b: 3, in: ln('M-34 -20l10 16M-12 -20l10 16M10 -20l10 16M32 -20l10 16', dk(c, 0.8), 2.4) }) + p(rr(-52, -44, 7, 34, 3), dk(c, 0.5)) + ln('M-48 -30Q-20 -14 8 -28', '#f2dfb8', 3),
    boat: (c = '#c8324a') => p('M-2 -96V-14H4V-96Z', '#7a5032') + form('M6 -92C34 -76 42 -44 40 -22H6Z', '#fff6e2', { b: 6 }) + form('M-6 -84C-26 -64 -32 -40 -32 -22H-6Z', '#ffd98a', { b: 5 }) + form('M-52 -16H56C50 4 36 12 22 12H-26C-42 10 -50 -2 -52 -16Z', c, { b: 6, a: 2.4, in: p('M-60 -16H60V-8H-60Z', '#fff6e2') }),
    barrel: (c = '#b0713a') => form('M-20 2C-28 -16 -28 -34 -20 -52H20C28 -34 28 -16 20 2Q0 10 -20 2Z', c, { b: 6, in: ln('M-8 -52Q-13 -24 -8 4M8 -52Q13 -24 8 4', dk(c, 0.8), 2.4) + ln('M-28 -40Q0 -32 28 -40M-28 -10Q0 -2 28 -10', '#6b7a86', 5) }) + E(0, -52, 20, 6, lt(c, 0.5)),
    bush: (c = '#5aa84e', b = '#ff6f61') => puffs([[-26, -14, 20], [24, -14, 21], [0, -26, 24], [4, -10, 20]], c) + (b ? [[-28, -18], [-8, -34], [14, -28], [30, -14], [2, -10], [-16, -6]].map((q) => E(q[0], q[1], 4, 4, b) + E(q[0] - 1.2, q[1] - 1.4, 1.3, 1.3, '#fff')).join('') : ''),
    fence: (c = '#c98f55') => form(rr(-62, -34, 124, 8, 4), c, { b: 3, a: 1.6 }) + form(rr(-62, -17, 124, 8, 4), c, { b: 3, a: 1.6 }) + [-46, 0, 46].map((x) => form(`M${x - 7} 4V-42Q${x} -52 ${x + 7} -42V4Z`, dk(c, 0.4), { b: 4, a: 1.8 })).join(''),
    fern: (c = '#3f8a55') => [-70, -42, -14, 14, 42, 70].map((a, i) => g(ln('M0 4Q-3 -26 0 -54', dk(c, 0.8), 3.4) + p('M0 -58C-8 -48 -14 -30 -11 -8Q-2 -14 0 -30Q2 -14 11 -8C14 -30 8 -48 0 -58Z', i % 2 ? c : lt(c, 0.3)), `rotate(${a}) scale(${1 - Math.abs(a) / 260})`)).join(''),
    pumpkin: (c = '#f08a2e') => form('M0 -34C10 -42 36 -38 38 -18C40 0 26 8 0 7C-26 8 -40 0 -38 -18C-36 -38 -10 -42 0 -34Z', c, { b: 8, a: 2.6, in: ln('M-14 -40Q-28 -16 -14 10M14 -40Q28 -16 14 10M0 -36V8', dk(c, 0.7), 3) }) + p(taper([[0, -32], [2, -42], [10, -48]], 7, 5), '#6f8a3a'),
    planter: (c = '#6fae6a') => at(0, -20, S.tree(c), 0.8) + form('M-30 -26H30L25 6H-25Z', '#c9694a', { b: 5, a: 2 }) + form(rr(-34, -31, 68, 10, 4), '#f0dcc0', { b: 3, a: 1.4 }),
    hut: () => p(rr(-34, -40, 7, 44, 2), '#8a5a34') + p(rr(27, -40, 7, 44, 2), '#8a5a34') + form(rr(-30, -40, 60, 42, 3), '#f3e0b4', { b: 5, a: 2, in: ln('M-14 -40V4M2 -40V4M18 -40V4', '#d9bd84', 2.6) }) + p(rr(-9, -28, 18, 30, 8), '#7a5032') + form('M-50 -34C-32 -52 -14 -76 0 -88C14 -76 32 -52 50 -34Q38 -40 28 -33Q18 -40 8 -33Q0 -40 -8 -33Q-18 -40 -28 -33Q-38 -40 -50 -34Z', '#d9a24e', { b: 6, a: 2.4, in: ln('M0 -88V-34M-6 -80L-28 -36M6 -80L28 -36', '#b57d33', 3) }),
    parasol: (c = '#e4573d') => ln('M0 4V-70', '#8a5a34', 5) + form('M-50 -58C-44 -96 44 -96 50 -58Q38 -66 25 -58Q12 -66 0 -58Q-12 -66 -25 -58Q-38 -66 -50 -58Z', c, { b: 7, a: 2.4, in: p('M-26 -100C-18 -84 -14 -70 -12 -50H12C14 -70 18 -84 26 -100Z', '#fff3dc') }) + E(0, -88, 4, 4, '#8a5a34') + form('M16 6C16 -4 58 -8 64 2C62 10 22 12 16 6Z', '#5fc7c0', { b: 3, a: 1.4 }),
    starrock: () => S.rock('#4f8f98', 1) + at(-6, -22, form(star(0, 0, 17, 5, 0.5, -80), '#ffb46a', { b: 4, a: 1.6 }) + [0, 72, 144, 216, 288].map((a) => at(0, 0, E(0, -8, 1.6, 1.6, '#fff1d8'), 1, a + 10)).join('')),
    pads: (c = '#5fb84f', f = '#ffd0dc') => at(-20, -8, S.lily(dk(c, 0.3), ''), 0.7) + at(24, -4, S.lily(lt(c, 0.2), ''), 0.6) + at(2, 6, S.lily(c, f), 0.9),
    drift: (c = '#9a7a58') => E(0, 5, 56, 7, '#fff', { opacity: 0.4 }) + form(taper([[-52, 2], [-10, -6], [50, -2]], 15, 9), c, { b: 5, a: 2, in: ln('M-40 0Q-6 -8 40 -3', dk(c, 0.8), 2) }) + p(taper([[4, -8], [16, -22], [14, -32]], 7, 4), dk(c, 0.4)),
    wetrock: (c = '#8fa3a8') => at(0, 0, S.rock(c), 0.9) + foamy(0, -2, 48),
    crate: (c = '#c98f55') => E(0, 5, 36, 6, '#fff', { opacity: 0.45 }) + g(form(rr(-24, -40, 48, 44, 4), c, { b: 6, a: 2, in: ln('M-24 -28H24M-24 -12H24', dk(c, 0.8), 3) + ln('M-22 2L22 -38', dk(c, 0.5), 7) }), 'rotate(-8)'),
    leaves: (cs = ['#e4532f', '#f0963a', '#f2bd45']) => [[-22, -6, 20], [14, -16, -30], [24, 8, 80], [-6, 12, 150]].map((q, i) => at(q[0], q[1], p('M0 -14C10 -8 10 6 0 14C-10 6 -10 -8 0 -14Z', cs[i % cs.length]) + ln('M0 -12V18', dk(cs[i % cs.length], 1.2), 1.6), 1, q[2])).join(''),
    petals: () => S.leaves(['#ffb3c6', '#ffe3e8', '#ff9ab8']),
    rings: (c = '#c9fff0') => ln(ell(0, 0, 40, 14), c, 3, { opacity: 0.5 }) + ln(ell(0, 0, 25, 8.6), c, 3, { opacity: 0.75 }) + E(0, 0, 10, 3.4, c),
    glowpad: (c = '#2f9f92', f = '#ff9ab8') => E(0, 0, 60, 26, glow(f, 0.7)) + S.lily(c, f),
    fishes: (c = '#ffcf5a') => [[-18, -14, 1], [16, -20, 0.8], [6, 4, 1.1]].map((q) => at(q[0], q[1], p('M-16 0C-8 -11 10 -10 18 0C10 10 -8 11 -16 0ZM14 0L28 -9V9Z', c) + p('M-14 3C-6 10 8 9 16 2C8 6 -6 6 -14 3Z', dk(c)) + E(-8, -2, 2, 2, '#0b2f48'), q[2])).join(''),
    bubbles: () => [[-14, 6, 9], [8, -10, 13], [18, 12, 6], [-20, -18, 6], [2, -34, 7]].map((q) => E(q[0], q[1], q[2], q[2], '#c9fbff', { opacity: 0.3 }) + p(ell(q[0], q[1], q[2]), 'none', { stroke: '#d9fdff', 'stroke-width': 2.4 }) + E(q[0] - q[2] * 0.35, q[1] - q[2] * 0.35, q[2] * 0.22, q[2] * 0.22, '#fff')).join(''),
    falls: (c = '#d9683f') => form('M-56 6L-52 -100Q-40 -112 -22 -108V6ZM22 6V-108Q42 -112 52 -98L58 6Z', c, { b: 8, a: 2.6, in: ln('M-60 -70H60M-60 -34H60', lt(c, 0.4), 6) }) + p('M-24 -106Q0 -114 24 -106V4H-24Z', '#7fdcdc') + ln('M-14 -100V0M-2 -104V2M12 -98V0', '#fff', 5, { opacity: 0.8 }) + p(blob([[-36, 4], [-26, -10], [-8, -6], [6, -14], [22, -6], [38, 2], [20, 10], [-16, 11]]), '#fff'),
    arch: (c = '#d9683f') => form('M-66 6C-66 -50 -44 -92 4 -94C50 -94 68 -54 66 6H36C38 -36 28 -58 2 -58C-24 -58 -34 -34 -32 6Z', c, { b: 9, a: 2.8, in: ln('M-80 -26Q0 -16 80 -28M-80 -66Q0 -54 80 -68', lt(c, 0.45), 6) }),
  };
  const sprite = (vb, f) => () => mk(vb, f);
  const LAND = {
    1: [['-55 -145 110 155', () => S.reeds()], ['-60 -130 120 140', () => S.tree()], ['-50 -50 100 60', () => S.rock()], ['-45 -48 90 58', () => S.grass() + at(-14, 2, S.daisy('#fff', 30), 0.8) + at(12, 3, S.daisy('#ffe0a8', 26), 0.8)], ['-55 -56 110 68', () => S.bush()], ['-68 -56 136 66', () => S.fence()]],
    2: [['-65 -140 130 150', () => S.blossom()], ['-75 -115 150 130', () => S.spring()], ['-45 -120 90 130', () => S.lantern()], ['-50 -50 100 60', () => S.rock('#d9b8b8')], ['-55 -56 110 68', () => S.bush('#4fae8e', '#ffd3dd')], ['-65 -140 130 150', () => S.blossom('#ffe3e8')]],
    3: [['-60 -135 120 145', () => S.pine('#1f5f4e', '#6b4530', 1)], ['-90 -135 180 145', () => at(-34, 0, S.pine('#1f5f4e'), 0.8) + at(36, 0, S.pine('#59ab84', '#6b4530', 1), 0.94)], ['-55 -58 110 70', () => S.rock('#8aa6b8', 1)], ['-66 -60 132 70', () => at(14, 2, S.rock('#7793a6'), 1) + at(-26, 5, S.rock('#9cb7c6'), 0.66)], ['-62 -45 124 55', () => S.log('#8f6a4a')], ['-55 -64 110 74', () => S.fern('#6dbd8c')]],
    4: [['-55 -105 110 115', () => S.cairn('#ee9a62')], ['-65 -170 135 180', () => S.mesa('#f0a56c')], ['-45 -95 90 105', () => S.cactus('#4f9a78')], ['-75 -105 150 115', () => S.arch('#f0a56c')], ['-55 -56 110 68', () => S.bush('#a8a04a', '')], ['-50 -50 100 60', () => S.rock('#f2b080')]],
    5: [['-60 -130 120 140', () => S.tree('#f0963a')], ['-60 -130 120 140', () => S.tree('#d8502f')], ['-84 -80 172 92', () => S.logs()], ['-60 -95 120 105', () => S.cabin()], ['-50 -145 100 155', () => S.reeds('#c9a03e', 7, '#8a4a2a', 9)], ['-45 -55 90 68', () => S.pumpkin()]],
    6: [['-70 -130 140 140', () => S.shrooms('#ff7fa8')], ['-70 -110 140 120', () => S.crystal()], ['-55 -110 115 120', () => S.stalag('#3f7a80')], ['-70 -110 140 120', () => S.shroom('#ffb46a', 58)], ['-70 -110 140 120', () => S.crystal('#ff9ab8')], ['-55 -58 110 70', () => S.rock('#4f858a', 1)]],
    7: [['-45 -145 90 155', () => S.house('#d99a5a')], ['-45 -175 90 185', () => S.house('#e0b070', 126, '#3f5f5a')], ['-50 -125 100 135', () => S.planter()], ['-40 -135 80 145', () => S.lamp()], ['-35 -65 70 75', () => S.barrel()], ['-45 -125 90 135', () => S.house('#7f9a98', 74, '#7a3a34')]],
    8: [['-70 -175 140 185', () => S.mangrove('#3f8a55')], ['-70 -175 140 185', () => S.mangrove('#5a9a4a', '#7a4a38')], ['-50 -145 100 155', () => S.reeds('#4a8a4f', 7, '#c9702a', 5)], ['-55 -64 110 74', () => S.fern('#5aa85a')], ['-55 -58 110 70', () => S.rock('#7f6a5e', 1)], ['-55 -56 110 68', () => S.bush('#4f9a55', '#ffcf33')]],
    9: [['-70 -125 140 135', () => S.palm()], ['-90 -125 180 138', () => at(-26, 0, S.palm('#6f9a45'), 0.78) + at(30, 2, S.palm(), 0.95, 0, 1)], ['-55 -95 110 105', () => S.hut()], ['-55 -100 125 115', () => S.parasol()], ['-50 -145 100 155', () => S.reeds('#b98f35', 7, '#a8602f', 7)], ['-50 -50 100 60', () => S.rock('#c99a6a')]],
    10: [['-60 -115 125 125', () => S.coral()], ['-65 -115 130 125', () => S.fan()], ['-40 -115 90 125', () => S.tubes()], ['-50 -140 100 150', () => S.kelp('#5fc794')], ['-60 -115 125 125', () => S.coral('#ffb0a0')], ['-55 -58 110 70', () => S.starrock()]],
  };
  const FLOAT = {
    1: [['-45 -38 90 56', () => S.lily()], ['-50 -26 100 48', () => S.pads('#5fb84f', '#fff2d0')], ['-60 -38 120 52', () => S.drift()]],
    2: [['-45 -38 90 56', () => S.lily('#4fbf95', '#ff9ab8')], ['-45 -40 90 70', () => S.petals()], ['-50 -26 100 48', () => S.pads('#4fbf95', '#ffe3e8')]],
    3: [['-55 -45 110 65', () => S.wetrock('#a4bccb')], ['-60 -20 120 45', () => foamy(0, 0, 52)], ['-60 -38 120 52', () => S.drift('#8f6a4a')]],
    4: [['-55 -45 110 65', () => S.wetrock('#e08a5a')], ['-60 -38 120 52', () => S.drift('#b06a44')], ['-60 -20 120 45', () => foamy(0, 0, 50)]],
    5: [['-85 -45 145 60', () => S.chainlog()], ['-45 -40 90 70', () => S.leaves()], ['-45 -38 90 56', () => S.lily('#c9a23c', '#ff8a5a')]],
    6: [['-60 -40 120 66', () => S.glowpad()], ['-48 -22 96 44', () => S.rings()], ['-60 -40 120 66', () => S.glowpad('#2f9f92', '#ffd98a')]],
    7: [['-60 -110 125 130', () => S.boat('#c94a3b')], ['-44 -60 88 76', () => S.crate()], ['-45 -38 90 56', () => S.lily('#5aa66a', '#ffd35c')]],
    8: [['-45 -38 90 56', () => S.lily('#3f8a55', '#ffcf6a')], ['-60 -38 120 52', () => S.drift('#7a5240')], ['-45 -40 90 70', () => S.leaves(['#5aa85a', '#e0b53a', '#3f8a55'])]],
    9: [['-60 -110 125 130', () => S.boat()], ['-40 -90 80 105', () => S.buoy()], ['-90 -125 180 150', () => S.isle()]],
    10: [['-65 -145 130 155', () => S.jelly()], ['-40 -50 80 80', () => S.bubbles()], ['-50 -45 100 70', () => S.fishes()], ['-65 -145 130 155', () => S.jelly('#8fe6f0')]],
  };
  const props = (r) => LAND[r].map((q) => mk(q[0], q[1]));
  const waterProps = (r) => FLOAT[r].map((q) => mk(q[0], q[1]));

  /* ------------------------------------------------------------------ lily pads */
  const PAD = ['#55ad48', '#35a37c', '#36957a', '#7d9f3c', '#c08a2c', '#e0688f', '#4a9a58', '#378a4c', '#8f9f3a', '#2f9aa0'];
  const PFL = ['#ffd0dc', '#ff9ab8', '#fff2d0', '#ffb04a', '#ff8a5a', '#ff8fb4', '#ffd35c', '#ffb74a', '#ff9a8a', '#ff8f80'];
  const pad = (state, rid = 1) => mk('0 0 100 80', () => {
    const big = state === 'boss' || state === 'bossdone', done = state === 'done' || state === 'bossdone', lock = state === 'locked';
    const base = PAD[rid - 1], c = lock ? mix(base, rid === 6 || rid === 10 ? '#2c5a66' : '#6f8f8d', 0.68) : base, fl = PFL[rid - 1];
    const cx = 50, cy = big ? 43 : 40, rx = big ? 46 : 40, ry = big ? 28 : 24;
    const P = (dx, dy, k) => { const X = cx + dx, Y = cy + dy; return `M${n(X + rx * k * 0.93)} ${n(Y - ry * k * 0.37)}A${n(rx * k)} ${n(ry * k)} 0 1 0 ${n(X + rx * k * 0.99)} ${n(Y + ry * k * 0.1)}Q${n(X + rx * k * 0.6)} ${n(Y - ry * k * 0.02)} ${n(X + rx * k * 0.4)} ${n(Y - ry * k * 0.1)}Q${n(X + rx * k * 0.66)} ${n(Y - ry * k * 0.2)} ${n(X + rx * k * 0.93)} ${n(Y - ry * k * 0.37)}Z`; };
    let v = ''; for (let i = 0; i < 9; i++) { const a = (38 + i * 36) * Math.PI / 180; v += `M${n(cx + Math.cos(a) * rx * 0.46)} ${n(cy + Math.sin(a) * ry * 0.46)}L${n(cx + Math.cos(a) * rx * 0.84)} ${n(cy + Math.sin(a) * ry * 0.84)}`; }
    const petals = (y0, s) => [-58, -34, -12, 12, 34, 58].map((a, i) => at(50, y0, form('M0 0C-11 -10 -10 -26 0 -33C10 -26 11 -10 0 0Z', i === 0 || i === 5 ? dk(fl, 0.6) : fl, { b: 4, a: 1.6 }), s, a)).join('');
    const rim = done ? '#ffd24a' : state === 'open' ? '#fffbe0' : big ? '#ffd24a' : null;
    return E(cx, cy + ry * 0.42 + 3, rx * 1.03, ry * 0.92, '#0b3a48', { opacity: 0.2 })
      + (state === 'open' ? E(cx, cy + 3, rx + 8, ry + 7, '#fff', { opacity: 0.3 }) : '')
      + (big ? petals(24, 0.72) : '')
      + p(P(0, big ? 7 : 5.5, 1), dk(c, 1.9)) + (rim ? p(P(0, big ? 1.5 : 1, 1.0), rim) : '') + form(P(0, 0, rim ? 0.95 : 1), c, { b: 3.4, a: 1.6, sh: dk(c, 0.7), over: ln(v, lt(c, 0.6), 2, { opacity: 0.75 }) })
      + (big ? '' : E(cx - 1, cy, rx * 0.5, ry * 0.54, dk(c, 1), { opacity: 0.4 }))
      + (big ? E(cx, cy, rx * 0.62, ry * 0.62, dk(c, 0.75)) + ln(ell(cx, cy, rx * 0.62, ry * 0.62), '#ffd24a', 2.6) : '')
      + (done ? at(big ? 86 : 82, big ? 61 : 55, form(star(0, 0, big ? 10 : 8.5, 5, 0.52), '#ffcf33', { b: 2.4, a: 1.2 }) + ln(star(0, 0, big ? 10 : 8.5, 5, 0.52), '#b8640f', 1.4)) : '')
      + (state === 'bossdone' ? at(82, 40, ln('M0 6V-34', '#8a5230', 2.8) + form('M1 -34C8 -38 12 -30 20 -34V-20C12 -16 8 -24 1 -20Z', '#e4483b', { b: 2.4, a: 1 }) + p(star(10, -27, 3.6), '#ffe07a')) : '')
      + (state === 'open' ? E(24, 29, 6, 2.4, '#fff', { opacity: 0.6, transform: 'rotate(-24 24 29)' }) : '');
  });

  /* ------------------------------------------------------------------ icons: 24 x 24, currentColor */
  const HEART = 'M12 20.6C5.2 16 2.4 12.4 2.4 8.6C2.4 5.6 4.7 3.4 7.4 3.4C9.3 3.4 11 4.4 12 6.1C13 4.4 14.7 3.4 16.6 3.4C19.3 3.4 21.6 5.6 21.6 8.6C21.6 12.4 18.8 16 12 20.6Z';
  const STAR = 'M12 2.4C12.6 2.4 13.1 2.8 13.4 3.3L15.6 7.9L20.7 8.6C21.9 8.8 22.3 10.1 21.5 11L17.8 14.5L18.7 19.6C18.9 20.8 17.8 21.6 16.7 21.1L12 18.6L7.3 21.1C6.2 21.6 5.1 20.8 5.3 19.6L6.2 14.5L2.5 11C1.7 10.1 2.1 8.8 3.3 8.6L8.4 7.9L10.6 3.3C10.9 2.8 11.4 2.4 12 2.4Z';
  const sk = (d, w = 2.6) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, so = (d, o) => p(d, 'currentColor', o), eo = (d) => so(d, { 'fill-rule': 'evenodd' });
  const DUCKHEAD = 'M10.4 3C14.2 3 17 5.8 17 9.4L21.6 10.4C22.6 10.7 22.6 12 21.6 12.6C20.2 13.4 18.4 13.6 16.8 13.4C16.4 14.6 16.4 15.6 17.6 17C18.8 18.4 19 19.6 18.6 21H3.4C2.6 18.4 3.4 16.6 4.4 15.2C5 14.2 4.6 13.4 4.2 12.4C2.4 7.4 5.6 3 10.4 3ZM12.2 6.8A1.7 1.7 0 1 0 12.2 10.2A1.7 1.7 0 0 0 12.2 6.8Z';
  const ICON = {
    heart: () => so(HEART), heartEmpty: () => sk(HEART, 2), star: () => so(STAR), starEmpty: () => sk(STAR, 1.8),
    feather: () => eo('M20.6 3.2C14.4 2.6 8.4 5.2 6.2 10C5 12.6 5.2 14.8 5.6 16.4L3 20.2C2.6 21.2 3.8 22 4.6 21.2L7.4 17.8C10.8 18.6 14.8 17.8 17.2 14.6L13.6 14.4L18.8 12C20.4 9.4 21.2 6 20.6 3.2ZM8 16.2C10 12 12.6 9.2 16.4 6.8C13.6 9.6 11 12.4 9 16.4Z'),
    crumb: () => eo('M12 2.2A9.8 9.8 0 1 0 12 21.8A9.8 9.8 0 0 0 12 2.2ZM8.4 7.2C10.4 5.8 13.6 5.8 15.6 7.2C17.8 8.2 17.8 10.6 16.4 11.6V15.8C16.4 16.8 15.8 17.4 14.8 17.4H9.2C8.2 17.4 7.6 16.8 7.6 15.8V11.6C6.2 10.6 6.2 8.2 8.4 7.2ZM10 9.6A1.1 1.1 0 1 0 10 11.8A1.1 1.1 0 0 0 10 9.6ZM13.8 11.4A1.1 1.1 0 1 0 13.8 13.6A1.1 1.1 0 0 0 13.8 11.4Z'),
    lock: () => eo('M12 2C8.8 2 6.6 4.4 6.6 7.4V9.6H6C4.8 9.6 4 10.4 4 11.6V19.6C4 20.8 4.8 21.6 6 21.6H18C19.2 21.6 20 20.8 20 19.6V11.6C20 10.4 19.2 9.6 18 9.6H17.4V7.4C17.4 4.4 15.2 2 12 2ZM9.4 9.6V7.4C9.4 5.8 10.4 4.8 12 4.8C13.6 4.8 14.6 5.8 14.6 7.4V9.6ZM12 13A1.9 1.9 0 0 0 11 16.4V18H13V16.4A1.9 1.9 0 0 0 12 13Z'),
    check: () => sk('M4.4 12.8L9.8 18L19.8 6.4', 4), cross: () => sk('M5.8 5.8L18.2 18.2M18.2 5.8L5.8 18.2', 4),
    play: () => so('M7 4.4C7 3 8.4 2.2 9.6 3L20 10.2C21.2 11 21.2 13 20 13.8L9.6 21C8.4 21.8 7 21 7 19.6Z'), pause: () => so(rr(5, 3.4, 5.4, 17.2, 2) + rr(13.6, 3.4, 5.4, 17.2, 2)),
    next: () => sk('M8.4 4.6L16 12L8.4 19.4', 4), back: () => sk('M15.6 4.6L8 12L15.6 19.4', 4),
    shield: () => eo('M12 2A10 10 0 1 0 12 22A10 10 0 0 0 12 2ZM12 4.4A7.6 7.6 0 1 1 12 19.6A7.6 7.6 0 0 1 12 4.4ZM7 11.4C7 8.6 9 6.6 11.4 6.6C12.6 6.6 12.6 8.4 11.4 8.4C10 8.6 9 9.8 8.8 11.4C8.6 12.6 7 12.6 7 11.4ZM15.4 13.6A1.7 1.7 0 1 1 15.4 17A1.7 1.7 0 0 1 15.4 13.6Z'),
    quack: () => so('M1.8 9.2C4.4 8.6 6 7 9.6 4.6C10.6 4 11.8 4.6 11.8 5.8V18.2C11.8 19.4 10.6 20 9.6 19.4C6 17 4.4 15.4 1.8 14.8Z') + sk('M15.4 8.4C17 10.4 17 13.6 15.4 15.6M18.8 5.4C22 9 22 15 18.8 18.6', 2.6),
    swap: () => so('M14.4 2.8L20.8 7.2C21.4 7.6 21.4 8.4 20.8 8.8L14.4 13.2C13.8 13.6 13.2 13.2 13.2 12.6V9.8H4.4C2.6 9.8 2.6 6.2 4.4 6.2H13.2V3.4C13.2 2.8 13.8 2.4 14.4 2.8ZM9.6 10.8C10.2 10.4 10.8 10.8 10.8 11.4V14.2H19.6C21.4 14.2 21.4 17.8 19.6 17.8H10.8V20.6C10.8 21.2 10.2 21.6 9.6 21.2L3.2 16.8C2.6 16.4 2.6 15.6 3.2 15.2Z'),
    book: () => eo('M11 5.4C8.6 3.6 5.6 3.2 2.8 3.8C2.2 4 1.8 4.4 1.8 5V18C1.8 18.8 2.4 19.2 3.2 19C6 18.6 8.8 19 11 20.8ZM13 5.4V20.8C15.2 19 18 18.6 20.8 19C21.6 19.2 22.2 18.8 22.2 18V5C22.2 4.4 21.8 4 21.2 3.8C18.4 3.2 15.4 3.6 13 5.4Z'),
    target: () => eo('M12 1.8A10.2 10.2 0 1 0 12 22.2A10.2 10.2 0 0 0 12 1.8ZM12 4.8A7.2 7.2 0 1 1 12 19.2A7.2 7.2 0 0 1 12 4.8ZM12 7.4A4.6 4.6 0 1 0 12 16.6A4.6 4.6 0 0 0 12 7.4ZM12 10.2A1.8 1.8 0 1 1 12 13.8A1.8 1.8 0 0 1 12 10.2Z'),
    sword: () => so('M21.4 2.6C21.6 5.4 21 7.4 19.4 9L12.2 16.2L7.8 11.8L15 4.6C16.6 3 18.6 2.4 21.4 2.6ZM5.6 11.2C6.2 10.6 7 10.6 7.6 11.2L12.8 16.4C13.4 17 13.4 17.8 12.8 18.4C12.2 19 11.4 19 10.8 18.4L10.2 17.8L7.4 20.6C7.6 21.8 6.4 22.4 5.6 21.6L2.4 18.4C1.6 17.6 2.2 16.4 3.4 16.6L6.2 13.8L5.6 13.2C5 12.6 5 11.8 5.6 11.2Z'),
    code: () => sk('M7.4 3.6C4.6 3.6 5.6 6.4 5.4 8.6C5.300 10.600 4.200 11.600 2.400 12C4.200 12.400 5.300 13.400 5.400 15.400C5.600 17.600 4.600 20.400 7.400 20.400M16.600 3.600C19.400 3.600 18.400 6.400 18.600 8.600C18.700 10.600 19.800 11.600 21.600 12C19.800 12.400 18.700 13.400 18.600 15.400C18.400 17.600 19.400 20.400 16.600 20.400M12 9V9.100M12.200 14.600L11 17.600', 2.8),
    trophy: () => eo('M6 2.6H18V4.4H20.6C21.4 4.4 22 5 22 5.8C22 9.6 20.2 12 17 12.6C16 14.2 14.8 15.2 13.4 15.6V18H15.4C16.8 18 17.4 19 17.4 21.4H6.6C6.6 19 7.2 18 8.6 18H10.6V15.6C9.2 15.2 8 14.2 7 12.6C3.8 12 2 9.6 2 5.8C2 5 2.6 4.4 3.4 4.4H6ZM4.4 6.8C4.6 8.4 5.2 9.4 6.2 9.8C6 8.8 6 7.8 6 6.8ZM19.6 6.8H18C18 7.8 18 8.8 17.8 9.8C18.8 9.4 19.4 8.4 19.6 6.8Z'),
    calendar: () => eo('M7 1.8C7.9 1.8 8.4 2.4 8.4 3.2V4H15.6V3.2C15.6 2.4 16.1 1.8 17 1.8C17.9 1.8 18.4 2.4 18.4 3.2V4H19C20.6 4 21.6 5 21.6 6.6V19C21.6 20.6 20.6 21.6 19 21.6H5C3.4 21.6 2.4 20.6 2.4 19V6.6C2.4 5 3.4 4 5 4H5.6V3.2C5.6 2.4 6.1 1.8 7 1.8ZM5 9.6V18.8H19V9.6ZM7 11.4H10V14.2H7ZM12 11.4H15V14.2H12Z'),
    map: () => eo('M8.6 3L15.4 5.4L20.4 3.4C21.2 3 22 3.6 22 4.4V17.2C22 17.8 21.6 18.2 21.2 18.4L15.4 21L8.6 18.6L3.6 20.6C2.8 21 2 20.4 2 19.6V6.8C2 6.2 2.4 5.8 2.8 5.6ZM9.6 6V16.4L14.4 18V7.6Z'),
    arcade: () => eo('M7.4 6.4H16.6C20 6.4 21.6 9 22.2 13C22.8 17 21.8 19.4 19.6 19.4C17.6 19.4 16.8 16.4 14.8 16.4H9.2C7.2 16.4 6.4 19.4 4.4 19.4C2.2 19.4 1.2 17 1.8 13C2.4 9 4 6.4 7.4 6.4ZM7.4 8.8V10.4H5.8V12.4H7.4V14H9.4V12.4H11V10.4H9.4V8.8ZM15 11.6A1.3 1.3 0 1 0 15 14.2A1.3 1.3 0 0 0 15 11.6ZM17.6 8.6A1.3 1.3 0 1 0 17.6 11.2A1.3 1.3 0 0 0 17.6 8.6Z'),
    bugdex: () => sk('M8.6 4.2L6.6 1.8M15.4 4.2L17.4 1.8M5.4 11H1.8M22.2 11H18.6M6 16.2L3 18.8M18 16.2L21 18.8M6.2 7.6L3.4 5.4M17.8 7.6L20.6 5.4', 2.2) + so('M12 3.4C14.6 3.4 16.2 4.8 16.6 7H7.4C7.8 4.8 9.4 3.4 12 3.4ZM6 8.6H11.1V21.8C7.8 21.2 5.4 18 5.4 13.2C5.4 11.4 5.6 10 6 8.6ZM12.9 8.6H18C18.4 10 18.6 11.4 18.6 13.2C18.6 18 16.2 21.2 12.9 21.8Z'),
    shop: () => eo('M4.6 2.6H19.4L22 8C22 10 20.8 11.2 19.2 11.2C17.8 11.2 16.8 10.4 16.4 9.4C16 10.4 14.8 11.2 13.8 11.2C12.8 11.2 12.4 10.8 12 10.2C11.6 10.8 11.2 11.2 10.2 11.2C9.2 11.2 8 10.4 7.6 9.4C7.2 10.4 6.2 11.2 4.8 11.2C3.2 11.2 2 10 2 8ZM3.6 12.8C4.2 13 5.2 13 6 12.8V18H12V13.4H18C18.6 13.4 19.6 13 20.4 12.8V19.6C20.4 20.8 19.6 21.6 18.4 21.6H5.6C4.4 21.6 3.6 20.8 3.6 19.6ZM13.8 14V21.6H18V14Z'),
    stats: () => so(rr(2.6, 12, 4.8, 9.4, 1.6) + rr(9.6, 7, 4.8, 14.4, 1.6) + rr(16.6, 2.6, 4.8, 18.8, 1.6)),
    settings: () => { let d = ''; const N = 8; for (let i = 0; i < N; i++) { const a = i * 2 * Math.PI / N, q = (r, da) => `${n(12 + Math.cos(a + da) * r)} ${n(12 + Math.sin(a + da) * r)}`; d += `${i ? 'L' : 'M'}${q(7.8, -0.28)}L${q(10.6, -0.17)}L${q(10.6, 0.17)}L${q(7.8, 0.28)}`; } return `<path d="${d}ZM12 8.4A3.6 3.6 0 1 0 12 15.6A3.6 3.6 0 0 0 12 8.4Z" fill="currentColor" fill-rule="evenodd" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/>`; },
    sound: () => so('M3.4 8.6H6.8L11.4 4.4C12.2 3.6 13.2 4 13.2 5.2V18.8C13.2 20 12.2 20.4 11.4 19.6L6.8 15.4H3.4C2.6 15.4 2 14.8 2 14V10C2 9.2 2.6 8.6 3.4 8.6Z') + sk('M16.4 8.8C17.8 10.6 17.8 13.4 16.4 15.2M19 6C22 9.4 22 14.6 19 18', 2.4),
    mute: () => so('M3.4 8.6H6.8L11.4 4.4C12.2 3.6 13.2 4 13.2 5.2V18.8C13.2 20 12.2 20.4 11.4 19.6L6.8 15.4H3.4C2.6 15.4 2 14.8 2 14V10C2 9.2 2.6 8.6 3.4 8.6Z') + sk('M16.6 9.4L21.6 14.6M21.6 9.4L16.6 14.6', 2.6),
    music: () => so('M8 5.6C8 4.8 8.6 4.2 9.4 4L19.4 2.2C20.4 2 21.2 2.6 21.2 3.6V16.4C21.2 18.4 19.6 19.8 17.6 19.8C15.8 19.8 14.4 18.6 14.4 17C14.4 15.2 16 14 17.8 14L18.4 14V7.4L10.8 8.8V18.6C10.8 20.6 9.2 22 7.2 22C5.4 22 4 20.8 4 19.2C4 17.4 5.6 16.2 7.4 16.2H8Z'),
    clock: () => eo('M12 1.8A10.2 10.2 0 1 0 12 22.2A10.2 10.2 0 0 0 12 1.8ZM12 5.4C12.8 5.4 13.4 6 13.4 6.8V11.4L16.4 13.4C17.8 14.6 16.6 16.6 15 15.8L11.3 13.4C10.8 13 10.6 12.6 10.6 12V6.8C10.6 6 11.2 5.4 12 5.4Z'),
    flame: () => eo('M12.8 1.6C13.4 5.6 19.6 8.6 19.6 14.6C19.6 19 16.2 22.4 12 22.4C7.8 22.4 4.4 19 4.4 14.8C4.4 11.6 6 9.4 7.4 8C7.8 9.6 8.4 10.6 9.6 11.2C9.4 7.4 10.4 3.6 12.8 1.6ZM12.2 12.4C11.8 14.8 8.6 15.6 8.6 18C8.6 19.8 10.2 21 12 21C13.8 21 15.4 19.8 15.4 17.8C15.4 15.6 13.4 14.4 12.2 12.4Z'),
    skull: () => eo('M12 2C6.8 2 2.8 5.6 2.8 10.6C2.8 13.6 4.2 15.6 6.2 16.8V19.4C6.2 20.8 7 21.8 8.4 21.8H15.6C17 21.8 17.8 20.8 17.8 19.4V16.8C19.8 15.6 21.2 13.6 21.2 10.6C21.2 5.6 17.2 2 12 2ZM8.2 9A2.4 2.4 0 1 0 8.2 13.8A2.4 2.4 0 0 0 8.2 9ZM15.8 9A2.4 2.4 0 1 0 15.8 13.8A2.4 2.4 0 0 0 15.8 9ZM12 13.6L10.8 16H13.2ZM9.6 18.4V21.8H10.8V18.4ZM13.2 18.4V21.8H14.4V18.4Z'),
    lightning: () => so('M14.6 1.6C15.4 1.6 15.8 2.2 15.6 3L14 9H19.4C20.4 9 20.8 10 20.2 10.8L10.4 21.8C9.6 22.6 8.4 22 8.6 20.8L10 14H5C4 14 3.6 13.2 4 12.4L9.2 2.6C9.6 2 10 1.6 10.8 1.6Z'),
    refresh: () => sk('M19.6 12A7.6 7.6 0 1 1 16.8 6.1', 3) + so('M21.4 2.6V9C21.4 9.6 21 10 20.4 10H14.2C13.2 10 12.8 9 13.4 8.2L19.8 1.9C20.4 1.4 21.4 1.8 21.4 2.6Z'),
    link: () => sk('M10 14C8.4 12.4 8.4 10 10 8.4L13 5.4C14.6 3.8 17.2 3.8 18.6 5.4C20.2 7 20.2 9.4 18.6 11L17 12.6M14 10C15.6 11.6 15.6 14 14 15.6L11 18.6C9.4 20.2 6.8 20.2 5.4 18.6C3.8 17 3.8 14.6 5.4 13L7 11.4', 3),
    bulb: () => so('M12 1.8C7.8 1.8 4.8 4.8 4.8 8.8C4.8 11.4 6 13 7.4 14.4C8.2 15.2 8.4 15.8 8.6 16.8H15.4C15.6 15.8 15.8 15.2 16.6 14.4C18 13 19.2 11.4 19.2 8.8C19.2 4.8 16.2 1.8 12 1.8ZM8.8 18.2H15.2V19C15.2 20.8 14 22.2 12 22.2C10 22.2 8.8 20.8 8.8 19Z'),
    peck: () => so('M2.4 5.6C8 4.4 14 6.2 19.4 10.6C20.4 11.4 20 12.6 18.8 12.6H8.2C4.8 12.6 2.6 10 2.4 5.6Z') + so('M5.2 14.4H16.4C15 17.8 11.8 19.6 8.8 18.8C6.6 18.2 5.2 16.6 5.2 14.4Z') + sk('M20.4 5.4L22 3.4M20 17L21.8 18.8M17.4 4.6V2.4', 2),
    splash: () => so('M12 1.8C14.4 5 16 7.4 16 9.8C16 12.2 14.2 13.8 12 13.8C9.8 13.8 8 12.2 8 9.8C8 7.4 9.6 5 12 1.8ZM4 8.4C5.6 10.6 6.4 11.8 6.4 13C6.4 14.4 5.4 15.2 4 15.2C2.6 15.2 1.6 14.4 1.6 13C1.6 11.8 2.4 10.6 4 8.4ZM20 8.4C21.6 10.6 22.4 11.8 22.4 13C22.4 14.4 21.4 15.2 20 15.2C18.6 15.2 17.6 14.4 17.6 13C17.6 11.8 18.4 10.6 20 8.4ZM1.8 18.4C4 16.8 6 16.8 8 18.2C10.6 20 13.4 20 16 18.2C18 16.8 20 16.8 22.2 18.4V20.4C22.2 21.4 21.4 22.2 20.4 22.2H3.6C2.6 22.2 1.8 21.4 1.8 20.4Z'),
    dive: () => so('M10.4 1.8H13.6C14.2 1.8 14.6 2.2 14.6 2.8V9H18.2C19.2 9 19.6 10 19 10.8L12.8 17.2C12.4 17.6 11.6 17.6 11.2 17.2L5 10.8C4.4 10 4.8 9 5.8 9H9.4V2.8C9.4 2.2 9.8 1.8 10.4 1.8Z') + sk('M2.4 17.6C3.6 20.8 7.4 22 12 22C16.6 22 20.4 20.8 21.6 17.6', 2.8),
    duck: () => eo(DUCKHEAD),
  };
  ICON.bubble = ICON.shield;
  const icon = (name) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" class="ico ico-${name}" aria-hidden="true">${(ICON[name] || ICON.duck)()}</svg>`;

  /* ------------------------------------------------------------------ battle backdrops, 1200 x 520, water from y = 312 */
  const box = (x, y, w, h, f, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${o ? A(o) : ''}/>`;
  const sun = (x, y, r, c, halo) => cls('sc-sun', E(x, y, r * 5, r * 5, glow(halo, 0.75)) + E(x, y, r * 1.75, r * 1.75, halo, { opacity: 0.3 }) + E(x, y, r * 1.35, r * 1.35, halo, { opacity: 0.4 }) + E(x, y, r, r, c));
  const CLOUD = 'M-70 14C-86 14 -88 -6 -68 -8C-66 -28 -36 -34 -26 -18C-16 -42 26 -42 30 -16C44 -28 66 -18 62 -4C84 -4 86 14 70 14Z';
  const cloud = (x, y, s, c = '#fff', o = 0.9) => at(x, y, p(CLOUD, c, { opacity: o }) + p('M-70 14C-60 4 -30 8 -10 2C16 8 50 0 70 14Z', '#9fd0dc', { opacity: 0.25 }), s);
  /* flat lens-shaped glints, longer and thicker toward the viewer */
  const glints = (sd, k, y0, y1, c, o, x0 = 0, x1 = 1200) => { const r = rng(sd); let d = ''; for (let i = 0; i < k; i++) { const t = Math.pow(i / k, 1.3), y = y0 + (y1 - y0) * t + r() * 6, x = x0 + r() * (x1 - x0), w = (14 + r() * 46) * (0.5 + t * 1.6), h = 0.8 + t * 2.4; d += `M${n(x - w)} ${n(y)}Q${n(x)} ${n(y - h * 1.6)} ${n(x + w)} ${n(y)}Q${n(x)} ${n(y + h * 1.6)} ${n(x - w)} ${n(y)}Z`; } return p(d, c, { opacity: o }); };
  const water = (c1, c2, o = {}) => cls('sc-water', box(0, o.y || 310, 1200, 520 - (o.y || 310), lg(c1, c2)) + (o.edge === 0 ? '' : box(0, o.y || 310, 1200, 7, dk(c1, 0.7), { opacity: 0.55 })) + cls('sc-glint', glints(o.sd || 5, 34, (o.y || 310) + 14, 512, o.hi || lt(c1, 1.4), o.o || 0.5)) + glints((o.sd || 5) + 9, 20, (o.y || 310) + 20, 516, dk(c2, 0.7), 0.35));
  const shine = (x, w, c, o = 0.5, y0 = 316) => { let d = ''; for (let i = 0; i < 11; i++) { const y = y0 + i * i * 1.55 + i * 3, q = w * (0.35 + i * 0.075) * (i % 2 ? 1 : 0.72), h = 1.6 + i * 0.5; d += `M${n(x - q)} ${n(y)}Q${n(x)} ${n(y - h * 2)} ${n(x + q)} ${n(y)}Q${n(x)} ${n(y + h * 2)} ${n(x - q)} ${n(y)}Z`; } return p(d, c, { opacity: o }); };
  const hills = (sd, y, amp, k, c, o = {}) => { const r = rng(sd), P = []; for (let i = -1; i <= k + 1; i++) P.push([i * 1200 / k + (r() - 0.5) * 40, y - r() * amp]); const d = land(P, o.base || 330); return o.flat ? p(d, c) : form(d, c, { b: o.b || 9, a: o.a == null ? 3 : o.a, sh: o.sh || dk(c, 0.45), hi: o.hi || lt(c, 0.5), in: o.in || '' }); };
  const pineRow = (sd, y, h, c, step = 30, base = 330) => { const r = rng(sd); let d = `M-20 ${base}V${y}`; for (let x = -20; x < 1230;) { const q = h * (0.55 + r() * 0.6), w = step * (0.8 + r() * 0.5), b = y - r() * 6; d += `L${n(x + w * 0.2)} ${n(b - q * 0.36)}l${n(w * 0.12)} 3L${n(x + w * 0.5)} ${n(b - q)}L${n(x + w * 0.68)} ${n(b - q * 0.36 + 3)}l${n(w * 0.12)} -3L${n(x + w)} ${n(b)}`; x += w; } return p(d + `V${base}Z`, c); };
  const bank = (side, c, h = 96, w = 360, o = {}) => { const d = side < 0 ? `M-10 530V${520 - h}C${w * 0.3} ${520 - h * 1.12} ${w * 0.55} ${520 - h * 0.62} ${w * 0.72} ${520 - h * 0.34}C${w * 0.86} ${520 - h * 0.12} ${w * 0.95} 516 ${w} 530Z` : `M1210 530V${520 - h}C${1200 - w * 0.3} ${520 - h * 1.12} ${1200 - w * 0.55} ${520 - h * 0.62} ${1200 - w * 0.72} ${520 - h * 0.34}C${1200 - w * 0.86} ${520 - h * 0.12} ${1200 - w * 0.95} 516 ${1200 - w} 530Z`; return p(d, '#0b3a48', { opacity: 0.22, transform: `translate(${side * -10} -7)` }) + form(d, c, { b: 10, a: 5, sh: dk(c, 0.7), in: o.in || '' }); };
  const drift = (sd, k, c, s, y1 = 300) => { const r = rng(sd); let b = ''; for (let i = 0; i < k; i++) b += at(r() * 1200, 20 + r() * y1, p('M0 0C3 -6 11 -6 13 0C10 6 3 6 0 0Z', c[i % c.length]), s * (0.6 + r() * 0.8), r() * 360); return cls('sc-drift', b); };
  const place = (id, L) => L.map((q) => use(id, q[0], q[1], q[2], q[3])).join('');

  const SCENE = {
    1(P) {
      const reed = def(S.reeds('#5aa84e')), tree = def(S.tree('#5fb35a')), far = mix(P.bank1, P.sky1, 0.55), row = [];
      for (let i = 0; i < 13; i++) row.push([34 + i * 95, 338, 0.52, i % 2]);
      return box(0, 0, 1200, 330, lg(P.sky1, P.sky2)) + sun(250, 104, 44, '#fffbe6', '#ffe99a') + cls('sc-cloud', cloud(520, 90, 1.1) + cloud(880, 60, 0.8) + cloud(1080, 130, 1.25, '#fff', 0.8) + cloud(60, 190, 0.7, '#fff', 0.7))
        + cls('sc-far', hills(11, 226, 60, 5, far, { a: 2 }) + hills(4, 270, 52, 6, mix(P.bank1, P.sky1, 0.25)))
        + cls('sc-mid', place(tree, [[70, 292, 0.62], [138, 284, 0.8, 1], [214, 294, 0.58], [742, 292, 0.52], [800, 288, 0.66, 1], [1010, 290, 0.78], [1088, 284, 0.95, 1], [1160, 294, 0.7]]) + hills(21, 306, 14, 7, P.bank1, { base: 322, b: 5 }))
        + water(P.water1, P.water2, { sd: 7 }) + shine(250, 90, '#fff8d0', 0.55) + cls('sc-mid', place(reed, row))
        + cls('sc-near', at(300, 474, S.lily('#5fb84f', '#ffd0dc'), 1.15) + at(930, 486, S.lily('#5fb84f', '#fff2d0'), 1.3) + at(392, 500, S.lily('#6cc25a', ''), 0.9) + bank(-1, P.bank1, 84, 330) + bank(1, P.bank1, 104, 340) + place(reed, [[34, 470, 1.9], [128, 494, 1.45, 1], [1166, 470, 2.1, 1], [1072, 498, 1.5]]) + at(214, 508, S.grass('#5aa84e'), 1.2) + at(984, 512, S.grass('#5aa84e'), 1.3) + at(88, 506, S.daisy('#fff'), 1.5) + at(1112, 500, S.daisy('#ffe0a8'), 1.5) + at(1034, 514, S.daisy('#fff'), 1.2));
    },
    2(P) {
      const tree = def(S.blossom()), pale = def(S.blossom('#ffdbe2')), pool = (x, y, w, h) => { let d = `M${x - w} ${y}C${x - w - 6} ${y + h * 0.5} ${x - w + 4} ${y + h} ${x - w + 12} ${y + h}`; const k = Math.round(w / 15); for (let i = 0; i < k; i++) { const a = x - w + 12 + (2 * w - 24) * i / k, b = (2 * w - 24) / k; d += `q${n(b / 2)} ${i % 2 ? 13 : 7} ${n(b)} 0`; } d += `C${x + w - 4} ${y + h} ${x + w + 6} ${y + h * 0.5} ${x + w} ${y}Z`; return form(d, '#fff3ea', { b: 6, a: 2, sh: '#f0c8c0', in: ln([-0.7, -0.35, 0.05, 0.4, 0.75].map((q) => `M${n(x + w * q)} ${y + 8}v${n(h * 0.7)}`).join(''), '#a8e4da', 6) }) + E(x, y, w, w * 0.15, '#fffaf4') + E(x, y + 1, w * 0.93, w * 0.12, '#5fd6c6') + E(x - w * 0.2, y - 1, w * 0.4, w * 0.035, '#d9fff6'); };
      const steam = def(S.steam());
      const branch = (fl) => g(p(taper([[-30, 10], [90, 34], [190, 30], [290, 66]], 26, 5), '#7d4742') + p(taper([[120, 36], [180, 74], [250, 96]], 13, 4), '#7d4742') + p(taper([[40, 24], [90, 80], [120, 110]], 11, 4), '#7d4742') + puffs([[40, 10, 40], [120, 10, 42], [210, 26, 38], [286, 62, 26], [244, 96, 24], [110, 104, 26], [166, 62, 30], [0, 60, 34]], '#ffb3c6') + [[30, 0], [90, 20], [150, -4], [212, 14], [270, 50], [240, 90], [104, 96], [170, 60], [8, 54]].map((q) => at(q[0], q[1], [0, 72, 144, 216, 288].map((a) => at(0, 0, E(0, -5, 3.6, 5, '#fff3f2'), 1, a)).join('') + E(0, 0, 2.6, 2.6, '#e8386d'))).join(''), fl), br = def(branch());
      return box(0, 0, 1200, 330, lg(P.sky1, P.sky2)) + sun(640, 92, 40, '#fffaf0', '#ffdfe0')
        + cls('sc-far', form('M640 320C720 270 780 150 838 112C860 100 884 100 904 112C968 150 1050 270 1140 320Z', '#a9d6d8', { b: 12, a: 3, sh: '#8fc0cc', in: p('M780 176L838 90H904L966 176L930 160L900 182L868 158L836 184L812 164Z', '#fff') }) + hills(8, 262, 46, 6, '#f3c6d0', { a: 2, sh: '#e6abbd' }) + place(steam, [[418, 206, 1.7], [760, 220, 1.3, 1]]))
        + cls('sc-mid', place(pale, [[480, 296, 0.6], [560, 300, 0.74, 1], [690, 298, 0.62]]) + place(tree, [[40, 268, 0.9], [420, 292, 0.8, 1], [1120, 268, 1.02, 1], [790, 294, 0.7]]) + hills(3, 306, 16, 6, '#f0a0b2', { base: 322, b: 5 })
          + pool(232, 206, 84, 34) + pool(170, 244, 112, 34) + pool(270, 280, 146, 38) + pool(1000, 232, 78, 32) + pool(944, 268, 128, 46) + place(steam, [[210, 212, 1.2], [310, 284, 1.5, 1], [130, 250, 1.1], [1000, 236, 1.3], [920, 272, 1.4, 1]]))
        + water(P.water1, P.water2, { sd: 12 }) + shine(640, 80, '#fff', 0.45)
        + cls('sc-near', at(330, 486, S.lily('#5fbf9a', '#ff9ab8'), 1.2) + at(900, 474, S.lily('#5fbf9a', '#ffe3e8'), 1.05) + bank(-1, P.bank1, 74, 300) + bank(1, P.bank1, 92, 320) + at(98, 486, S.lantern(), 1.35) + at(196, 512, S.grass('#4fae8e'), 1.1) + at(1120, 500, S.rock('#e7c4c0', 1), 1.5) + at(1024, 514, S.grass('#4fae8e'), 1.2) + use(br, -10, 0) + use(br, 1214, -6, 1.03, 1))
        + drift(31, 26, ['#ff9ab8', '#ffd3dd', '#fff'], 1, 440);
    },
    3(P) {
      const rockA = def(S.rock('#8aa6b8', 1)), rockB = def(S.rock('#a4bccb')), pine = def(S.pine('#256a52')), foam = foamy;
      const mt = (x, y, w, c) => form(`M${x - w} 320L${x - w * 0.42} ${y + 70}L${x - w * 0.3} ${y + 62}L${x} ${y}L${x + w * 0.3} ${y + 58}L${x + w * 0.44} ${y + 52}L${x + w} 320Z`, c, { b: 18, a: 3, sh: dk(c, 0.4), in: p(`M${x - w} ${y - 10}H${x + w}V${y + 40}L${x + w * 0.26} ${y + 84}L${x + w * 0.13} ${y + 62}L${x} ${y + 92}L${x - w * 0.12} ${y + 66}L${x - w * 0.24} ${y + 96}L${x - w * 0.36} ${y + 66}L${x - w} ${y + 120}Z`, '#fff') });
      return box(0, 0, 1200, 330, lg(P.sky1, P.sky2)) + sun(930, 84, 36, '#fffef2', '#fff3c4') + cls('sc-cloud', cloud(180, 76, 1.2) + cloud(520, 50, 0.85) + cloud(1070, 150, 1))
        + cls('sc-far', mt(330, 66, 250, '#8fb9d8') + mt(760, 92, 230, '#9cc4de') + mt(560, 128, 190, '#a8cde4') + pineRow(5, 268, 58, '#8cc0c4', 24))
        + cls('sc-mid', pineRow(9, 292, 78, '#5fa28e', 32) + p('M556 208C590 200 640 200 664 210C672 246 716 280 766 322H452C510 284 548 250 556 208Z', '#d9f2ff') + ln('M584 212C578 254 540 286 506 318M610 208C606 254 592 284 580 320M636 210C644 254 660 288 690 320', '#8fc9ee', 6) + pineRow(14, 312, 92, '#3b8468', 40).replace('/>', ' clip-path="url(#gapL)"/>'))
        + `<clipPath id="gapL"><path d="M-20 0H470L520 330H-20ZM760 0H1240V330H700Z"/></clipPath>`
        + water(P.water1, P.water2, { sd: 3, hi: '#c9ecff' }) + cls('sc-water', p('M430 318C480 306 740 306 790 320C840 332 780 342 720 336C640 346 560 340 500 338C440 340 400 330 430 318Z', '#fff', { opacity: 0.9 }))
        + cls('sc-mid', place(rockA, [[452, 330, 0.9], [778, 332, 1, 1], [196, 350, 0.9], [1010, 356, 0.95, 1]]) + place(rockB, [[398, 340, 0.6], [838, 344, 0.7], [262, 362, 0.6], [928, 366, 0.55]]) + foam(210, 362, 100) + foam(980, 370, 110) + foam(610, 356, 130) + foam(420, 440, 120, 1.2) + foam(860, 456, 130, 1.25) + foam(640, 500, 150, 1.4))
        + cls('sc-near', bank(-1, '#3a7d5f', 82, 300) + bank(1, '#3a7d5f', 96, 320) + place(rockA, [[262, 516, 1.25], [930, 520, 1.35, 1]]) + place(pine, [[34, 490, 3], [160, 512, 2, 1], [1172, 494, 3.3, 1], [1046, 514, 2.1]]) + foam(280, 512, 80) + foam(920, 516, 90));
    },
    4(P) {
      const c = P.bank1, cairn = def(S.cairn('#e07a4c')), cactus = def(S.cactus()), strata = (a) => ln(`M-20 ${90 + a}Q200 ${104 + a} 460 ${84 + a}M740 ${88 + a}Q960 ${106 + a} 1220 ${90 + a}M-20 ${214 + a}Q200 ${226 + a} 520 ${210 + a}M700 ${212 + a}Q960 ${228 + a} 1220 ${212 + a}`, lt(c, 0.5), 11) + ln(`M-20 ${150 + a}Q240 ${164 + a} 520 ${146 + a}M700 ${148 + a}Q960 ${166 + a} 1220 ${148 + a}M-20 ${268 + a}H1220`, dk(c, 0.7), 14);
      return box(0, 0, 1200, 330, lg(P.sky1, P.sky2)) + sun(420, 70, 42, '#fffbe8', '#ffe9a8') + cls('sc-cloud', cloud(640, 46, 0.8, '#fff3e0') + cloud(820, 96, 0.6, '#fff3e0', 0.7))
        + cls('sc-far', p('M300 330V150L340 142V120H420L432 146L470 152V330ZM690 330V130L722 120V92H800L816 118L860 126V330Z', '#f2a273') + p('M432 146L470 152V330H446ZM816 118L860 126V330H836Z', '#e08a62'))
        + cls('sc-mid', form('M440 330V128Q470 118 498 122L508 106H700L712 124Q742 118 764 132V330Z', '#e88a58', { b: 12, a: 4, in: ln('M430 160Q600 174 780 158M430 260Q600 274 780 258', '#f6b27c', 9) + ln('M430 210Q600 224 780 208', '#cf6b42', 12) })
          + cls('sc-fall', form('M530 104Q606 94 680 104C684 180 696 260 712 326H500C514 260 526 180 530 104Z', '#8fe3e0', { b: 9, a: 3, sh: '#4fbfc6' }) + ln('M556 108C554 190 546 260 534 318M590 102C590 190 586 260 580 318M628 102C630 190 634 260 640 318M660 106C664 190 672 260 684 318', '#fff', 7, { opacity: 0.85 }))
          + form('M-10 330V20H120L136 44H226L240 86H318L330 140H398L412 206H452L470 330Z', c, { b: 16, a: 4, in: strata(0) }) + form('M1210 330V6H1076L1060 36H978L964 92H884L872 158H806L790 220H748L730 330Z', c, { b: 16, a: 4, in: strata(6) }) + place(cactus, [[180, 44, 0.62], [1016, 36, 0.7, 1], [362, 140, 0.4]]))
        + water(P.water1, P.water2, { sd: 18, hi: '#d3fff2' }) + cls('sc-fall', p(blob([[470, 326], [500, 306], [540, 314], [576, 300], [616, 312], [656, 300], [694, 314], [734, 308], [756, 328], [700, 342], [610, 336], [530, 344]]), '#fff') + p(blob([[440, 352], [520, 344], [620, 350], [720, 344], [780, 354], [700, 364], [600, 360], [500, 366]]), '#e6fffa', { opacity: 0.7 }))
        + cls('sc-mid', at(300, 344, S.rock('#d9784e'), 0.9) + at(880, 348, S.rock('#d9784e', 1), 0.9) + place(cairn, [[212, 344, 0.72], [972, 344, 0.86, 1]]))
        + cls('sc-near', bank(-1, '#d06a42', 88, 330) + bank(1, '#d06a42', 104, 350) + place(cairn, [[78, 482, 1.75], [1112, 478, 2, 1]]) + place(cactus, [[196, 500, 1.05], [986, 506, 1.15, 1]]) + at(262, 520, S.rock('#e08a5a'), 0.8) + at(916, 522, S.rock('#e08a5a'), 0.7));
    },
    5(P) {
      const o = def(S.tree('#f0963a')), r = def(S.tree('#d8502f')), y = def(S.tree('#f2bd45')), lg1 = def(S.log('#a9662f')), chain = [];
      for (let i = 0; i < 6; i++) chain.push([110 + i * 196, 352 + Math.sin(i * 1.7) * 7]);
      const maple = 'M0 -20L5 -9L14 -13L11 -3L20 1L10 6L11 14L2 10L0 20L-2 10L-11 14L-10 6L-20 1L-11 -3L-14 -13L-5 -9Z';
      return box(0, 0, 1200, 330, lg(P.sky1, P.sky2)) + sun(830, 118, 52, '#fffbe6', '#ffeeb0') + cls('sc-cloud', cloud(300, 70, 1.1, '#fff8ea') + cloud(560, 110, 0.7, '#fff8ea', 0.8))
        + cls('sc-far', hills(6, 214, 64, 5, '#f3bf86', { a: 2, sh: '#e8aa72' }) + hills(13, 258, 50, 6, '#e8a25a', { sh: '#d98a48' }))
        + cls('sc-mid', place(o, [[36, 296, 0.95], [250, 298, 0.72], [470, 300, 0.6, 1], [700, 300, 0.66], [962, 296, 0.95], [1150, 294, 1.05, 1]]) + place(r, [[120, 292, 1.15], [410, 300, 0.78], [780, 300, 0.76, 1], [1052, 290, 1.2]]) + place(y, [[182, 300, 0.7], [530, 302, 0.55], [884, 300, 0.7], [634, 302, 0.5]]) + at(322, 300, S.cabin(), 0.86) + hills(17, 308, 12, 7, '#c9862f', { base: 322, b: 5 }))
        + water(P.water1, P.water2, { sd: 21, hi: '#ffe9b8', o: 0.42 }) + shine(830, 110, '#ffeeb8', 0.6) + p('M60 322Q120 318 200 324Q160 336 120 332Q80 334 60 322ZM980 322Q1060 316 1130 324Q1090 338 1050 332Q1010 336 980 322Z', '#d8502f', { opacity: 0.35 })
        + cls('sc-mid', chain.map((q, i) => (i < 5 ? ln(`M${q[0] + 40} ${n(q[1] - 8)}Q${q[0] + 98} ${n(q[1] + 16)} ${q[0] + 156} ${n(chain[i + 1][1] - 8)}`, '#7a5a3a', 7) + ln(`M${q[0] + 40} ${n(q[1] - 8)}Q${q[0] + 98} ${n(q[1] + 16)} ${q[0] + 156} ${n(chain[i + 1][1] - 8)}`, '#f0cf90', 4, { 'stroke-dasharray': '4 7' }) : '') + use(lg1, q[0], n(q[1]), 0.88) + E(q[0], n(q[1] + 4), 56, 4, '#fff', { opacity: 0.35 })).join(''))
        + cls('sc-near', at(420, 500, S.lily('#c9a23c', '#ff8a5a'), 1.05) + bank(-1, '#cf8a34', 84, 320) + bank(1, '#cf8a34', 98, 360) + at(1080, 504, S.logs(), 1.75) + at(62, 488, S.reeds('#c9a03e', 7, '#8a4a2a', 9), 1.8) + at(176, 506, S.reeds('#c9a03e', 5, '#8a4a2a', 4), 1.2) + at(250, 516, S.grass('#d9a63c'), 1.1) + at(930, 518, S.grass('#d9a63c'), 1.1)
          + g(p(taper([[-20, 8], [120, 40], [250, 28]], 22, 5), '#7d4a30') + p(taper([[90, 34], [140, 74], [190, 92]], 10, 4), '#7d4a30') + [[40, 40, 1.4, 20, 0], [96, 14, 1.6, -30, 1], [150, 62, 1.5, 50, 0], [204, 22, 1.3, 10, 2], [252, 44, 1.4, 80, 1], [192, 104, 1.5, 15, 0], [120, 100, 1.2, -20, 2], [20, 84, 1.7, 60, 1], [66, 74, 1.2, 120, 2]].map((q) => at(q[0], q[1], p(maple, ['#e4532f', '#f0963a', '#f2bd45'][q[4]]) + ln('M0 -14V24', '#a8432a', 1.6), q[2], q[3])).join(''), ''))
        + drift(8, 16, ['#e4532f', '#f0963a', '#f2bd45'], 1.4, 420);
    },
    6(P) {
      const cx = 610, ring = (rx, ry, sd, y = 312) => { const r = rng(sd), P2 = [[cx - rx - 10, y + 20]]; for (let i = 0; i <= 10; i++) { const a = Math.PI * (1 - i / 10), k = 0.93 + r() * 0.14; P2.push([cx + Math.cos(a) * rx * k, y - Math.sin(a) * ry * k]); } P2.push([cx + rx + 10, y + 20]); return `M-30 -30H1230V340H${n(P2[11][0])}L${P2.slice().reverse().map((q) => n(q[0]) + ' ' + n(q[1])).join(' ')}L-30 340Z`.replace(/L([^LZ]+)L-30 340/, () => { const R2 = P2.slice().reverse(); return `L${n(R2[0][0])} ${n(R2[0][1])}${segs(R2, false)}L-30 340`; }); };
      const col = ['#8fe6d0', '#5cc4b4', '#3a9f98', '#27807f', '#1b6168', '#154b55', '#103a45'], sz = [[150, 128], [236, 190], [326, 246], [424, 296], [530, 340]];
      let cave = box(0, 0, 1200, 330, '#d6fbe9') + E(cx, 300, 260, 190, glow('#ffffff', 0.95)) + hills(5, 290, 30, 8, '#a6ecd6', { flat: 1 }) + pineRow(3, 304, 40, '#7fd9c4', 22);
      sz.forEach((q, i) => { const d = ring(q[0], q[1], 7 + i * 3); cave += form(d, col[i], { b: 0, a: 0, over: '' }) + p(d, 'none', { stroke: lt(col[i], 0.8), 'stroke-width': 5, opacity: 0.75 }); });
      const st = (x, h, w, c) => form(`M${x - w} -10C${x - w * 0.5} ${h * 0.3} ${x - w * 0.3} ${h * 0.7} ${x} ${h}C${x + w * 0.35} ${h * 0.7} ${x + w * 0.5} ${h * 0.3} ${x + w} -10Z`, c, { b: 8, a: 3 });
      const sh = def(S.shroom('#ff7fa8', 70)), so2 = def(S.shroom('#ffb46a', 56)), cr = def(S.crystal('#5fe0c8')), cp = def(S.crystal('#ff9ab8'));
      return cls('sc-far', cave) + cls('sc-mid', [[90, 150, 46], [190, 92, 34], [300, 66, 26], [416, 40, 20], [812, 44, 20], [902, 78, 28], [1010, 110, 36], [1120, 168, 50]].map((q, i) => st(q[0], q[1], q[2], i % 2 ? '#1b5a62' : '#164a55')).join('') + place(sh, [[214, 304, 0.7], [1000, 306, 0.78, 1]]) + place(so2, [[258, 310, 0.5, 1], [946, 312, 0.52]]) + place(cr, [[150, 310, 0.72], [1074, 310, 0.84, 1]]))
        + cls('sc-water', box(0, 310, 1200, 210, lg('#2fb8a6', '#14606b')) + [150, 270, 400, 540].map((w, i) => ln(`M${cx - w} ${324 + i * 30}Q${cx} ${344 + i * 52} ${cx + w} ${324 + i * 30}`, '#c9fff0', 4 + i, { opacity: 0.42 - i * 0.07 })).join('') + shine(cx, 150, '#e6fff6', 0.6, 318) + glints(4, 26, 330, 510, '#8ff5e0', 0.4))
        + cls('sc-near', bank(-1, '#1f5661', 104, 350) + bank(1, '#1f5661', 120, 370) + place(sh, [[70, 474, 1.9], [1134, 470, 2.2, 1]]) + place(so2, [[172, 498, 1.25, 1], [1026, 500, 1.35]]) + place(cp, [[250, 516, 0.85], [946, 520, 0.8, 1]]) + place(cr, [[8, 500, 1.4], [1196, 500, 1.3]]))
        + cls('sc-drift', [[120, 230], [330, 150], [420, 250], [540, 120], [700, 170], [820, 230], [930, 130], [1100, 250], [260, 90], [1040, 60], [610, 60], [470, 400], [760, 420]].map((q, i) => E(q[0], q[1], 15, 15, glow('#fff2b0', 0.8)) + E(q[0], q[1], 2.6 + i % 3, 2.6 + i % 3, '#fffbe0')).join(''));
    },
    7(P) {
      const cs = ['#b94a3b', '#d99a5a', '#c9694a', '#8f5a4a', '#cf7f55', '#a8483f', '#e0b070'], rf = ['#5d4a52', '#3f5f5a', '#6a3a34'], H = [66, 78, 90, 102, 114, 126, 138, 150];
      const hs = H.map((h, i) => def(S.house(cs[i % 7], h, rf[i % 3]))), lamp = def(S.lamp()), wall = (y, h, c) => { let d = ''; for (let j = 0; j < h / 13; j++) for (let i = -1; i < 26; i++) if ((i * 7 + j * 5) % 4 === 0) d += `M${i * 48 + (j % 2) * 24} ${y + j * 13 + 6}h30`; return box(0, y, 1200, h, c) + ln(d, dk(c, 0.7), 4, { opacity: 0.6 }); };
      return box(0, 0, 1200, 330, lg(P.sky1, P.sky2)) + sun(176, 92, 40, '#fffdf0', '#fff0c4') + cls('sc-cloud', cloud(420, 76, 1.15) + cloud(690, 50, 0.8) + cloud(980, 60, 0.9, '#fff', 0.7))
        + cls('sc-far', p('M0 330V236H30V214L46 196L62 214V236H110V222H160V240H210V206H226V160L236 140L246 160V206H262V236H330V220H380V240H430V330ZM720 330V236H770V216H820V240H870V330Z', '#c3d4d2') + puffs([[454, 270, 30], [492, 262, 34], [534, 274, 30], [716, 272, 32], [752, 264, 30]], '#8fbfa0'))
        + cls('sc-mid', hs.map((h, i) => use(h, 40 + i * 57, 296, 0.82) + use(h, 792 + i * 57, 296, 0.82)).join('')
          + wall(292, 24, '#a85a48') + box(0, 288, 1200, 7, '#f0dcc0') + box(500, 270, 214, 50, '#8a5a48') + box(526, 276, 162, 40, '#5fb0a4') + cls('sc-fall', p('M526 296H688V322H526Z', '#c9f2ea') + ln('M546 298v20M572 298v20M598 298v20M624 298v20M650 298v20M672 298v20', '#fff', 5)) + at(607, 318, S.lock(), 1.28) + place(lamp, [[482, 292, 0.7], [736, 292, 0.7]]))
        + water(P.water1, P.water2, { sd: 27, hi: '#d9f5e6' }) + p('M0 318H470V330Q400 336 330 330Q240 340 150 332Q70 338 0 330ZM770 318H1200V332Q1120 338 1040 330Q950 340 870 332Q810 336 770 328Z', '#8a3f35', { opacity: 0.3 })
        + cls('sc-mid', at(286, 350, S.boat('#3f6f8f'), 0.55) + at(930, 352, S.boat('#c94a3b'), 0.6, 0, 1))
        + cls('sc-near', [-1, 1].map((s) => g(form('M-10 530V424H214L250 440V530Z', '#b0503f', { b: 12, a: 0, in: ln('M10 456h40M74 456h50M150 456h44M-10 476h30M40 476h46M110 476h40M176 476h40M14 496h50M90 496h36M150 496h52M-10 514h40M56 514h40M124 514h50', '#8a3328', 5) }) + form('M-10 412H220L262 432V444H-10Z', '#f0dcc0', { b: 6, a: 3 }) + use(lamp, 74, 416, 1.75) + (s < 0 ? at(168, 418, S.barrel(), 1.05) : at(176, 420, S.tree('#6fae6a'), 0.86) + at(176, 422, form(rr(-26, -24, 52, 28, 4), '#c9694a', { b: 5 }))), s < 0 ? '' : 'translate(1200 0) scale(-1 1)')).join(''));
    },
    8(P) {
      const m1 = def(S.mangrove('#3a7a4a', '#6b4030')), m2 = def(S.mangrove('#2b6248', '#5a3a30')), root = (c, w) => { const t = (a, b, q) => p(taper(a, b, q), c); return t([[-40, -230], [30, -190], [110, -110], [150, 10]], w * 1.7, w * 0.8) + t([[60, -166], [50, -90], [70, 10]], w, w * 0.6) + t([[104, -118], [170, -80], [214, 10]], w, w * 0.6) + t([[-30, -210], [-10, -110], [0, 10]], w * 1.2, w * 0.7) + t([[52, -92], [20, -50], [28, 10]], w * 0.7, w * 0.4) + t([[132, -60], [112, -30], [112, 10]], w * 0.6, w * 0.4) + t([[180, -66], [232, -50], [262, 10]], w * 0.6, w * 0.4); };
      const vine = (x, h, s) => ln(`M${x} -10C${x + 10} ${h * 0.3} ${x - 10} ${h * 0.6} ${x + 4} ${h}`, '#1f5a3f', 5) + [0.25, 0.45, 0.65, 0.85, 1].map((t, i) => p('M0 0C10 -8 24 -4 28 6C16 12 4 10 0 0Z', i % 2 ? '#3f8a55' : '#2f6b43', { transform: `translate(${n(x + (i % 2 ? 2 : -2))} ${n(h * t)}) scale(${i % 2 ? s : -s} ${s}) rotate(30)` })).join('');
      return box(0, 0, 1200, 330, lg('#ff8f62', '#ffdf9e')) + cls('sc-sun', E(600, 246, 430, 330, glow('#fff0b0', 0.8)) + E(600, 246, 158, 158, '#ffe9a0', { opacity: 0.45 }) + E(600, 246, 112, 112, '#fff4c4')) + cls('sc-cloud', p('M60 96Q200 76 360 98Q240 110 60 96ZM780 70Q940 50 1120 74Q960 88 780 70ZM250 150Q360 138 470 152Q360 162 250 150ZM720 140Q850 126 1000 144Q860 156 720 140Z', '#ffd0a0', { opacity: 0.75 }))
        + cls('sc-far', hills(15, 292, 40, 9, '#d98a5f', { flat: 1 }) + hills(18, 304, 30, 10, '#a86a54', { flat: 1 }))
        + water('#f0a56a', P.water2, { sd: 33, hi: '#ffe2a0', edge: 0 }) + cls('sc-water', box(0, 310, 1200, 210, fade(P.water1, 0.1, 0.9)) + shine(600, 170, '#fff0b8', 0.75))
        + cls('sc-mid', place(m2, [[396, 336, 0.82], [812, 336, 0.88, 1], [300, 344, 1], [900, 344, 1.04]]) + place(m1, [[186, 358, 1.4, 1], [1024, 360, 1.5], [60, 352, 1.15], [1148, 354, 1.2, 1]]) + p('M100 362Q190 356 280 364Q190 374 100 362ZM930 364Q1024 358 1120 366Q1020 378 930 364ZM230 348Q300 344 370 350Q300 356 230 348ZM830 348Q900 344 972 350Q900 356 830 348Z', '#ffe2a0', { opacity: 0.45 }))
        + cls('sc-near', g(root('#4a2f2a', 20), 'translate(-14 524) scale(1.05)') + g(root('#4a2f2a', 21), 'translate(1214 526) scale(-1.12 1.12)') + ln('M-2 296C60 336 110 400 136 500M1204 270C1130 330 1086 400 1058 500', '#ffb46a', 4, { opacity: 0.5 }) + at(350, 494, S.lily('#3f8a55', '#ffcf6a'), 1.15) + at(850, 484, S.lily('#3f8a55', '#ffb0a0'), 1.05) + p('M-10 -10H420C380 30 330 14 290 40C250 66 200 40 160 62C110 92 60 74 -10 110ZM1210 -10H800C840 26 890 12 930 36C970 60 1020 42 1056 66C1110 98 1150 82 1210 118Z', '#24573d') + p('M-10 -10H360C320 18 280 6 240 26C200 46 160 24 120 44C80 64 40 50 -10 78ZM1210 -10H860C890 14 930 4 966 24C1010 46 1050 28 1086 48C1130 70 1160 56 1210 84Z', '#357a4c') + vine(96, 176, 1.1) + vine(176, 118, 0.9) + vine(286, 84, 0.8) + vine(1096, 180, 1.1) + vine(1010, 116, 0.9) + vine(908, 80, 0.8))
        + cls('sc-drift', [[250, 220], [340, 290], [470, 200], [700, 300], [760, 210], [880, 250], [980, 210], [150, 270], [560, 380], [1080, 300], [420, 420], [800, 430]].map((q, i) => E(q[0], q[1], 14, 14, glow('#fff6b0', 0.9)) + E(q[0], q[1], 2.8, 2.8, '#fffbe0')).join(''));
    },
    9(P) {
      const palm = def(S.palm('#6f9a45')), reed = def(S.reeds('#c9a03e', 7, '#a8602f', 7)), tuft = def(S.grass('#9aa84a')), H0 = 176;
      const bar = (k) => { const d = blob([[-100, 0], [-55 + k * 9, -20], [10, -23 - k * 2], [65 - k * 8, -16], [100, 2], [50, 14], [-20 + k * 14, 16], [-70, 12]]); return def(p(d, '#2f6f92', { opacity: 0.35, transform: 'translate(3 6)' }) + form(d, P.bank1, { b: 7, a: 2.4, sh: P.bank2, hi: '#fff0bd', in: E(-10 + k * 6, -7, 55, 9, '#a9b65a') + E(38 - k * 5, -2, 24, 5, '#a9b65a') })); }, bars = [0, 1, 2].map(bar);
      return box(0, 0, 1200, 200, lg(P.sky1, P.sky2)) + sun(770, 150, 46, '#fffbe4', '#ffe7a0') + cls('sc-cloud', p('M80 60Q240 40 430 62Q280 76 80 60ZM520 34Q660 22 800 38Q660 48 520 34ZM900 78Q1020 62 1160 82Q1030 94 900 78ZM300 112Q400 102 500 114Q400 122 300 112Z', '#fff3da', { opacity: 0.8 }) + ln('M330 90q8 -9 16 0q8 -9 16 0M390 70q7 -8 14 0q7 -8 14 0M600 96q6 -7 12 0q6 -7 12 0M980 40q8 -9 16 0q8 -9 16 0', '#8a5a52', 3))
        + cls('sc-far', hills(12, H0 - 2, 26, 9, '#e8b48a', { flat: 1, base: H0 + 6 }) + p(`M0 ${H0 + 4}V152Q60 142 110 154Q170 148 230 162Q300 168 380 ${H0 + 4}ZM1200 ${H0 + 4}V146Q1130 152 1090 160Q1030 156 980 168Q930 170 890 ${H0 + 4}Z`, '#cf9468'))
        + cls('sc-water', box(0, H0, 1200, 520 - H0, lg('#f3cf9a', '#3f8db3')) + box(0, H0, 1200, 344, fade(P.water1, 0.25, 0.85, 0, 0, 0, 0.5)) + shine(770, 150, '#fff3c0', 0.7, H0 + 6) + glints(9, 40, H0 + 12, 510, '#fff3cf', 0.5))
        + cls('sc-mid', [[90, 190, 80, 5], [270, 188, 66, 4], [430, 194, 74, 5], [600, 188, 50, 3], [930, 190, 80, 5], [1110, 192, 76, 5], [180, 210, 92, 8], [350, 214, 60, 6], [520, 216, 78, 7], [680, 210, 48, 5], [1010, 212, 92, 8], [1180, 216, 70, 7], [60, 236, 86, 10], [250, 242, 84, 11], [430, 246, 72, 10], [900, 242, 66, 9], [1090, 246, 84, 11], [590, 248, 50, 7], [130, 280, 112, 16], [350, 288, 88, 14], [990, 286, 104, 16], [1190, 290, 80, 15], [800, 284, 58, 9]].map((q, i) => `<use href="#${bars[i % 3]}" transform="translate(${q[0]} ${q[1]}) scale(${i % 2 ? -q[2] / 100 : q[2] / 100} ${n(q[3] / 2) / 10})"/>`).join('')
          + place(palm, [[70, 230, 0.34], [236, 236, 0.4, 1], [440, 240, 0.32], [1100, 238, 0.42], [900, 236, 0.3, 1], [110, 270, 0.62], [166, 274, 0.5, 1], [986, 276, 0.6, 1], [356, 280, 0.46], [1184, 280, 0.6]]) + place(tuft, [[330, 282, 0.4], [1030, 280, 0.45], [70, 276, 0.45], [790, 280, 0.32]]) + at(520, 292, S.boat('#c8324a'), 0.34) + at(690, 262, S.boat('#3f6f8f'), 0.24, 0, 1))
        + cls('sc-near', bank(-1, P.bank1, 88, 340, { in: E(60, 450, 130, 22, '#a9b65a') }) + bank(1, P.bank1, 104, 360, { in: E(1140, 436, 130, 24, '#a9b65a') }) + place(palm, [[96, 478, 1.75], [1118, 470, 2, 1]]) + place(reed, [[20, 496, 1.4], [196, 512, 0.95, 1], [1186, 500, 1.5, 1], [1000, 512, 1]]) + place(tuft, [[256, 520, 1], [934, 520, 1.1]]));
    },
    10() {
      const coral = def(S.coral()), pink = def(S.coral('#ffb0a0')), fan = def(S.fan()), tube = def(S.tubes()), kelp = def(S.kelp('#2a8f80', 150)), dark = def(S.kelp('#1b6a78', 150)), jelly = def(S.jelly()), jb = def(S.jelly('#8fe6f0'));
      const ray = (a, b, c, d, o) => p(`M${a} -10H${b}L${d} 470H${c}Z`, fade('#c9fff4', o, 0));
      const fish = (x, y, s, c, f) => at(x, y, p('M-16 0C-8 -11 10 -10 18 0C10 10 -8 11 -16 0ZM14 0L28 -9V9Z', c) + E(-8, -2, 1.8, 1.8, '#0b2f48'), s, 0, f);
      return cls('sc-far', box(0, 0, 1200, 520, lg('#2596a8', '#0b3a5e')) + E(560, -30, 560, 300, glow('#b9fff0', 0.75)) + p('M-10 520V250C80 220 120 270 200 262C260 256 300 300 380 306C520 316 640 290 760 300C860 306 900 250 980 252C1060 254 1120 210 1210 226V520Z', '#1c7489') + place(dark, [[60, 276, 0.9], [130, 280, 1.1, 1], [240, 290, 0.8], [900, 290, 0.8], [1010, 270, 1.15], [1090, 262, 0.95, 1], [1160, 250, 1.1]])
          + at(860, 150, p('M-120 0C-110 -44 -30 -56 40 -36C74 -26 96 -10 112 -22C116 -38 140 -46 156 -44C150 -26 148 -14 136 -6C146 4 154 12 156 26C140 26 122 16 114 2C84 22 20 40 -40 38C-90 36 -122 22 -120 0Z', '#1a6f88') + p('M-116 10C-80 24 -20 30 40 16C0 40 -80 44 -116 10Z', '#2f8fa3') + p('M-30 28C-20 50 0 62 20 62C14 46 4 34 -6 26Z', '#155f78') + E(-88, -6, 3.6, 3.6, '#bff'), 0.9))
        + cls('sc-ray', ray(330, 420, 60, 300, 0.4) + ray(500, 560, 420, 560, 0.34) + ray(620, 720, 700, 900, 0.36) + ray(790, 830, 980, 1090, 0.28))
        + cls('sc-mid', [[300, 180, 0.9], [340, 200, 0.7], [372, 176, 0.8], [330, 226, 0.6], [410, 206, 0.7]].map((q) => fish(q[0], q[1], q[2], '#ffcf5a', 0)).join('') + [[690, 262, 0.7], [724, 246, 0.6], [756, 268, 0.65]].map((q) => fish(q[0], q[1], q[2], '#ff9a8a', 1)).join('') + place(jelly, [[196, 206, 0.9], [1040, 170, 0.7]]) + place(jb, [[1128, 290, 0.8], [470, 120, 0.5]])
          + form('M-10 530V366C120 340 220 380 340 372C480 362 560 392 700 382C840 372 920 392 1030 366C1100 350 1160 356 1210 344V530Z', '#1f8a94', { b: 10, a: 4, sh: '#17707f', hi: '#5fd0c4' }) + place(tube, [[300, 384, 0.62], [880, 392, 0.7]]) + place(pink, [[380, 384, 0.55], [800, 392, 0.6, 1]]) + place(fan, [[230, 380, 0.6], [964, 386, 0.62]]) + place(kelp, [[150, 380, 1], [1060, 374, 1.05, 1]]))
        + cls('sc-near', p('M-10 530V470C160 440 300 478 460 484C620 492 760 480 900 482C1040 480 1120 440 1210 446V530Z', '#125a66') + p('M-10 474C160 444 300 482 460 488C620 496 760 484 900 486C1040 484 1120 444 1210 450', 'none', { stroke: '#2fa09f', 'stroke-width': 5 }) + place(kelp, [[-4, 500, 1.9], [1204, 500, 2, 1]]) + place(coral, [[92, 490, 1.75], [1106, 486, 1.9, 1]]) + place(fan, [[196, 504, 1.15], [990, 508, 1.05]]) + place(tube, [[268, 514, 0.85], [920, 516, 0.8, 1]]))
        + cls('sc-drift', glints(2, 0, 0, 1, '#fff', 1) + [[420, 330], [560, 250], [610, 420], [720, 160], [500, 90], [850, 340], [960, 240], [240, 330], [130, 130], [660, 60], [1080, 90], [380, 450], [800, 450], [560, 350]].map((q, i) => E(q[0], q[1], 13, 13, glow('#bffcff', 0.8)) + E(q[0], q[1], 2 + i % 3, 2 + i % 3, '#f0ffff')).join('') + [[250, 300, 8], [262, 270, 5], [246, 246, 6], [940, 330, 8], [952, 300, 5], [934, 276, 6]].map((q) => p(ell(q[0], q[1], q[2]), 'none', { stroke: '#c9fbff', 'stroke-width': 2, opacity: 0.8 })).join(''));
    },
  };
  const scene = (r) => mk('0 0 1200 520', () => { const s = SCENE[r](pal(r)), k = uid(); return s.replace(/gapL/g, k); }, 'preserveAspectRatio="xMidYMax slice" width="100%" height="100%"');

  /* ------------------------------------------------------------------ title poster, 1200 x 700 */
  const nest = (svg, x, y, w, h, flip) => { const s = svg.replace('<svg ', `<svg x="0" y="0" width="${w}" height="${h || w}" `); return g(s, flip ? `translate(${x + w} ${y}) scale(-1 1)` : `translate(${x} ${y})`); };
  /* cover() is the wide poster; cover({ tall: true }) is the same place framed for a phone, duck in the upper half */
  const cover = ({ tall = false } = {}) => mk(tall ? '0 0 600 1200' : '0 0 1200 700', () => {
    const SX = 1046, SY = 206, H0 = 258;
    let rays = ''; for (let i = 0; i < 18; i++) { const a = i * 20 * Math.PI / 180 + 0.06, b = a + 0.15; rays += `M${SX} ${SY}L${n(SX + Math.cos(a) * 1300)} ${n(SY + Math.sin(a) * 1300)}L${n(SX + Math.cos(b) * 1300)} ${n(SY + Math.sin(b) * 1300)}Z`; }
    const sky = box(0, 0, 1200, 300, lg('#3fb2c4', '#ffeec4')) + E(SX, SY, 620, 420, glow('#fff0b4', 0.95)) + cls('sc-ray', p(rays, '#fffbe0', { opacity: 0.2 })) + cls('sc-sun', E(SX, SY, 146, 146, '#fff3bf', { opacity: 0.5 }) + E(SX, SY, 108, 108, '#fffbe6'));
    const puff = def(form('M-150 30C-178 30 -180 -6 -146 -10C-146 -46 -96 -58 -74 -32C-60 -84 18 -90 34 -36C54 -62 104 -50 104 -16C140 -22 158 28 126 30Z', '#ffffff', { b: 0, a: 0 }) + p('M-150 30C-172 30 -178 6 -160 -4C-150 14 -110 16 -84 6C-52 22 0 22 34 4C70 18 116 14 134 0C146 14 142 30 126 30Z', '#bfe5ea'));
    /* every region is one fold of the valley: hills lift toward both edges, colours fade to mist on the left */
    const fold = (y, c, sd, lift, bump) => { const r = rng(sd), P = []; for (let i = -1; i <= 11; i++) { const x = i * 120, u = (x - 690) / 690; P.push([x, y - lift * u * u - (r() - 0.35) * bump]); } const id = lg(mix(c, '#c6ead9', 0.8), c, 0.12, 0, 0.52, 0); return form(land(P, 720), c, { fill: id, b: 0, a: 3, hi: mix(lt(c, 0.8), '#ffffff', 0.25) }); };
    const riv = [[716, 262, 6], [744, 274, 11], [702, 289, 16], [640, 304, 22], [664, 323, 29], [738, 344, 37], [718, 370, 49], [624, 400, 62], [594, 436, 92], [642, 478, 170], [600, 530, 640]];
    const Lf = riv.map((q) => [q[0] - q[2], q[1]]), Rt = riv.map((q) => [q[0] + q[2], q[1]]).reverse();
    const river = `M${Lf[0][0]} ${Lf[0][1]}${segs(Lf, false)}V720H1300V${Rt[0][1]}${segs(Rt, false)}Z`;
    const T = (f, L) => { const id = def(f); return L.map((q) => use(id, q[0], q[1], q[2], q[3])).join(''); };
    const far = box(0, H0 - 10, 1200, 34, lg('#1f86a2', '#4fb3bd')) + p('M560 253q30 -4 60 0t60 0t60 0M300 258q30 -4 60 0t60 0t60 0', 'none', { stroke: '#fff7d2', 'stroke-width': 2.4, opacity: 0.8 })
      + fold(270, '#eccb85', 3, 10, 3) + T(S.palm('#7fa84f'), [[566, 274, 0.24], [606, 273, 0.19, 1], [796, 272, 0.24], [1150, 262, 0.3, 1], [1186, 262, 0.24]])
      + fold(281, '#4f9a63', 5, 24, 5) + T(S.mangrove('#3f8a55', '#6b4030'), [[538, 284, 0.3], [588, 285, 0.24, 1], [780, 284, 0.24], [1112, 268, 0.34], [1172, 264, 0.4, 1]])
      + fold(294, '#b86a55', 8, 32, 5) + [['#c94f3d', 58], ['#e0a565', 78], ['#a8483f', 98], ['#d9805a', 118]].map((q, i) => T(S.cottage(q[0], q[1]), [[728 + i * 26, 306, 0.42], [i < 3 ? 506 + i * 26 : 1096, i < 3 ? 296 : 276, 0.4]])).join('')
      + fold(309, '#3f7f82', 12, 30, 6) + form(blob([[506, 334], [516, 302], [550, 286], [590, 295], [616, 318], [612, 340], [556, 344]]), '#2f6a6c', { b: 7, a: 2.6 }) + p('M538 338C536 314 554 304 568 308C584 312 590 326 588 338Z', '#0f3a42') + p('M547 338C546 322 556 314 566 317C578 320 581 330 580 338Z', '#5fe0c8') + T(S.shroom('#ff7fa8'), [[526, 341, 0.22], [600, 341, 0.26, 1]])
      + fold(329, '#dd9a3e', 15, 34, 6) + T(S.tree('#f0963a'), [[722, 340, 0.42], [790, 342, 0.46], [1060, 330, 0.56], [486, 338, 0.38]]) + T(S.tree('#d8502f'), [[757, 342, 0.52], [1108, 330, 0.7, 1], [450, 338, 0.46], [1186, 322, 0.6]])
      + fold(351, '#e0764a', 18, 34, 7) + T(S.mesa('#d9683f', 150), [[500, 370, 0.5], [552, 374, 0.4, 1], [1090, 378, 0.66], [1168, 372, 0.98, 1]]) + T(S.cairn('#ee9a62'), [[454, 368, 0.42], [1040, 384, 0.5]])
      + fold(383, '#3f9a72', 21, 36, 9) + T(S.pine('#237058', '#6b4530', 1), [[424, 400, 0.5], [468, 408, 0.66], [512, 408, 0.52, 1], [796, 400, 0.56], [1046, 420, 0.86], [1110, 424, 1.14, 1], [1180, 412, 1]])
      + fold(415, '#f3a9ba', 24, 34, 9) + T(S.blossom(), [[372, 440, 0.56], [436, 452, 0.72, 1], [1056, 470, 0.94], [1160, 476, 1.36, 1]]) + T(S.steam(), [[716, 424, 0.7], [488, 446, 0.6, 1]])
      + fold(456, '#7cc46a', 27, 30, 8);
    const wat = p(river, lg('#46c4ca', '#17809d')) + ln(`M${Lf[0][0]} ${Lf[0][1]}${segs(Lf, false)}`, '#d4faf3', 3, { opacity: 0.8 }) + ln(`M${Rt[0][0]} ${Rt[0][1]}${segs(Rt, false)}`, '#d4faf3', 2.4, { opacity: 0.6 })
      + glints(4, 12, 292, 440, '#e4fff8', 0.7, 610, 740) + cls('sc-glint', glints(11, 40, 510, 694, '#a9f0ea', 0.5)) + glints(17, 22, 530, 700, '#12708e', 0.4);
    const shoreL = form('M-10 476C90 462 210 474 326 492C404 504 440 512 416 522C330 532 120 540 -10 566Z', '#7cc46a', { b: 9, a: 3, sh: '#4c9a4f' });
    const shoreR = form('M1210 470C1150 470 1110 484 1076 504C1120 520 1170 524 1210 528Z', '#7cc46a', { b: 6, a: 3, sh: '#4c9a4f' });
    /* the star of the show, flipped so the low sun lights its back */
    const DX = 672, DY = 164, DW = 528, wl = DY + DW * 0.855;
    const refl = p(blob([[716, wl + 24], [850, wl + 2], [1000, wl + 4], [1160, wl + 20], [1120, wl + 66], [960, wl + 86], [800, wl + 70]]), '#e8a92a', { opacity: 0.42 }) + p(`M700 ${wl + 40}Q900 ${wl + 62} 1180 ${wl + 36}Q960 ${wl + 78} 700 ${wl + 40}ZM760 ${wl + 72}Q930 ${wl + 90} 1110 ${wl + 66}Q950 ${wl + 104} 760 ${wl + 72}Z`, '#ffe48a', { opacity: 0.5 });
    const surf = `M684 ${wl + 6}C760 ${wl - 14} 800 ${wl + 16} 880 ${wl + 12}C960 ${wl + 22} 1040 ${wl + 16} 1096 ${wl + 8}C1136 ${wl - 6} 1166 ${wl - 4} 1196 ${wl + 6}`;
    const collar = p(`${surf}C1206 ${wl + 50} 1100 ${wl + 78} 940 ${wl + 76}C790 ${wl + 76} 684 ${wl + 50} 684 ${wl + 6}Z`, lg('#38b2c0', '#1a86a1'), { opacity: 0.88 }) + ln(surf, '#fff', 8, { opacity: 0.95 }) + ln(`M650 ${wl + 32}C736 ${wl + 66} 860 ${wl + 60} 950 ${wl + 64}M1010 ${wl + 60}C1090 ${wl + 58} 1150 ${wl + 48} 1204 ${wl + 28}M612 ${wl + 48}C650 ${wl + 66} 690 ${wl + 78} 740 ${wl + 84}`, '#dcfbf6', 5, { opacity: 0.75 })
      + [[700, wl - 28, 10], [676, wl - 8, 7], [722, wl - 50, 6], [660, wl - 42, 5], [690, wl - 70, 4]].map((q) => p(`M${q[0]} ${n(q[1] - q[2] * 1.6)}C${n(q[0] + q[2])} ${n(q[1] - q[2] * 0.3)} ${n(q[0] + q[2])} ${n(q[1] + q[2])} ${q[0]} ${n(q[1] + q[2])}C${n(q[0] - q[2])} ${n(q[1] + q[2])} ${n(q[0] - q[2])} ${n(q[1] - q[2] * 0.3)} ${q[0]} ${n(q[1] - q[2] * 1.6)}Z`, '#e9fffb')).join('');
    const hero = refl + cls('c-duck', nest(duck({ mood: 'hero' }), DX, DY, DW, DW, 1)) + collar;
    if (tall) {
      const crawler = at(596, 612, S.lily('#5fb84f', ''), 1.75) + nest(bug(21), 520, 470, 150) + at(646, 622, S.lily('#6cc25a', '#fff2d0'), 1);
      return g(sky, 'translate(-600 0)') + cls('sc-cloud', use(puff, 90, 62, 0.62, 0, 'opacity=".92"') + use(puff, 330, 34, 0.5, 0, 'opacity=".85"') + use(puff, 40, 214, 0.5, 0, 'opacity=".75"')) + g(far + wat, 'translate(-430 0)')
        + box(0, 690, 600, 520, '#17809d') + cls('sc-glint', glints(23, 26, 720, 1190, '#a9f0ea', 0.4, 0, 600))
        + cls('c-fly', nest(bug(13), 34, 66, 138)) + g(hero, 'translate(-178 14) scale(.625)') + g(crawler, 'translate(-452 -84)') + at(520, 560, S.lily('#6cc25a', '#ffd0dc'), 1.1);
    }
    const reeds = def(S.reeds('#4f9e48'));
    const fg = at(246, 636, S.lily('#5fb84f', '#ffd0dc'), 1.6) + at(392, 676, S.lily('#6cc25a', ''), 1.5) + at(596, 612, S.lily('#5fb84f', ''), 1.75) + nest(bug(21), 520, 470, 150) + at(646, 622, S.lily('#6cc25a', '#fff2d0'), 1)
      + nest(bug(7), 34, 520, 172, 172, 1) + use(reeds, 22, 716, 2.1) + use(reeds, 118, 742, 1.6, 1) + form('M-10 720V664C50 650 130 668 190 720Z', '#6dbb58', { b: 8, a: 4 })
      + use(reeds, 1192, 724, 2.1, 1) + form('M1040 720C1080 684 1140 672 1210 676V720Z', '#6dbb58', { b: 8, a: 4 }) + at(1096, 706, S.grass('#4f9e48'), 1.1) + at(1152, 700, S.daisy('#fff'), 1.3);
    return sky + cls('sc-cloud', use(puff, 170, 92, 1, 0, 'opacity=".92"') + use(puff, 520, 66, 0.62, 0, 'opacity=".88"') + use(puff, 440, 188, 0.72, 0, 'opacity=".75"') + use(puff, 1150, 66, 0.5, 0, 'opacity=".85"')) + cls('sc-far', far) + wat + shoreL + shoreR + cls('c-fly', nest(bug(13), 612, 74, 136)) + hero + fg;
  }, 'preserveAspectRatio="xMid' + (tall ? 'YMin' : 'YMid') + ' slice" width="100%" height="100%"');

  /* ------------------------------------------------------------------ the strip of river bank under the quiet stages */
  /* slots: [land prop index, x, y, size, flip]; the middle stays low so a card can stand in front of it */
  const BANK = {
    1: [[1, 96, 196, 1.25], [0, 214, 206, 0.86], [4, 318, 208, 0.72], [3, 560, 208, 0.62], [5, 1010, 206, 0.62], [4, 1262, 208, 0.7, 1], [0, 1362, 206, 0.9, 1], [1, 1492, 198, 1.35, 1]],
    2: [[0, 100, 200, 1.2], [2, 226, 206, 0.74], [3, 330, 208, 0.6], [4, 588, 208, 0.56], [4, 1024, 208, 0.52, 1], [1, 1268, 208, 0.72], [5, 1392, 204, 0.9, 1], [0, 1514, 198, 1.3, 1]],
    3: [[0, 78, 204, 1.35], [1, 220, 206, 0.9], [2, 356, 210, 0.74], [5, 590, 208, 0.56], [3, 1020, 208, 0.6, 1], [4, 1256, 208, 0.66], [1, 1384, 206, 0.96, 1], [0, 1520, 204, 1.45, 1]],
    4: [[1, 84, 206, 1.02], [0, 214, 208, 0.84], [2, 318, 208, 0.7], [5, 576, 210, 0.58], [4, 1026, 208, 0.52], [3, 1256, 208, 0.82], [2, 1378, 208, 0.86, 1], [1, 1512, 206, 1.1, 1]],
    5: [[0, 92, 200, 1.25], [1, 214, 204, 0.94], [2, 346, 208, 0.7], [5, 586, 208, 0.52], [5, 1022, 208, 0.44, 1], [3, 1260, 206, 0.84], [1, 1386, 204, 0.98, 1], [0, 1508, 198, 1.35, 1]],
    6: [[2, 88, 208, 1.35], [0, 214, 208, 0.9], [1, 338, 208, 0.62], [5, 588, 210, 0.56], [3, 1022, 208, 0.5], [4, 1254, 208, 0.72], [0, 1384, 208, 0.96, 1], [2, 1512, 208, 1.45, 1]],
    7: [[1, 70, 206, 1.02], [0, 160, 206, 1.05], [5, 250, 206, 1.1], [3, 352, 206, 0.72], [4, 586, 208, 0.52], [2, 1020, 208, 0.6], [3, 1246, 206, 0.76], [5, 1350, 206, 1.12], [1, 1440, 206, 1.08], [0, 1530, 206, 1.16]],
    8: [[0, 104, 206, 1.02], [3, 238, 208, 0.84], [2, 344, 206, 0.72], [4, 588, 210, 0.52], [5, 1022, 208, 0.56], [2, 1258, 206, 0.76, 1], [3, 1366, 208, 0.9], [1, 1502, 206, 1.1, 1]],
    9: [[0, 92, 202, 1.3], [2, 226, 206, 0.9], [4, 344, 206, 0.6], [5, 588, 210, 0.52], [3, 1018, 208, 0.62], [4, 1256, 206, 0.62, 1], [1, 1380, 206, 0.94], [0, 1512, 200, 1.4, 1]],
    10: [[0, 96, 208, 1.25], [1, 220, 208, 0.9], [2, 332, 208, 0.74], [5, 588, 210, 0.56], [3, 1020, 210, 0.62], [2, 1252, 208, 0.7], [4, 1366, 208, 0.96, 1], [0, 1508, 208, 1.35, 1]],
  };
  const shore = (r) => mk('0 0 1600 260', () => {
    const P = (Q.regions[r - 1] || Q.regions[0]).pal, b1 = P.bank1, b2 = P.bank2;
    const hill = (y, amp, sd, c, a) => { const q = rng(sd), L = []; for (let i = -1; i <= 9; i++) { const x = i * 200, u = Math.abs(x - 800) / 800; L.push([x, y - amp * u * u - q() * 16]); } return a ? form(land(L, 270), c, { b: 0, a, hi: lt(c, 0.7) }) : p(land(L, 270), c); };
    const memo = {}, stamp = (i) => (memo[i] = memo[i] || def(LAND[r][i][1]()));
    return hill(150, 96, r * 17 + 3, mix(b1, '#ffffff', 0.62)) + hill(180, 62, r * 29 + 5, mix(b1, '#ffffff', 0.3))
      + hill(206, 16, r * 41 + 7, b1, 3) + BANK[r].map((q) => use(stamp(q[0]), q[1], q[2], q[3], q[4])).join('')
      + form('M-10 226C220 216 420 232 640 226C860 220 1040 234 1260 226C1400 221 1520 228 1610 224V270H-10Z', r === 10 ? '#d9c08a' : P.water1, { b: 0, a: 3, hi: r === 10 ? '#f2e2b4' : lt(P.water1, 1) })
      + (r === 10 ? '' : glints(r * 7 + 1, 26, 236, 258, lt(P.water1, 1.2), 0.55, 0, 1600))
      + (r === 10 ? at(700, 176, S.jelly(), 0.44) + at(906, 168, S.fishes(), 0.62) : at(706, 246, FLOAT[r][0][1](), 0.5) + at(918, 250, FLOAT[r][FLOAT[r].length - 1][1](), 0.42));
  }, 'preserveAspectRatio="xMidYMax slice" width="100%" height="100%"');

  /* ------------------------------------------------------------------ caught: a bug behind glass */
  const jar = (num) => mk('0 0 220 240', () => {
    const big = num % 10 === 0, r = Math.ceil(num / 10), W = (Q.regions[r - 1] || Q.regions[0]).pal;
    const glass = 'M40 62C24 70 16 84 16 104V196C16 216 28 226 48 226H172C192 226 204 216 204 196V104C204 84 196 70 180 62Z';
    const inside = big ? nest(boss(r, { mood: 'hurt', phase: 1 }), 34, 74, 152, 142.5) : nest(bug(num, { mood: 'idle' }), 34, 66, 152);
    const id = uid(); D.push(`<clipPath id="${id}"><path d="${glass}"/></clipPath>`);
    return E(110, 228, 96, 10, '#0b3a41', { opacity: 0.14 })
      + p(glass, lg('#e9fbf8', mix(W.water1, '#ffffff', 0.5)))
      + `<g clip-path="url(#${id})">${p('M0 206C40 198 80 210 120 204C160 198 190 208 220 202V240H0Z', W.bank1)}${p('M0 218C50 212 90 222 130 216C170 212 196 220 220 216V240H0Z', W.bank2)}${inside}</g>`
      + p(glass, '#ffffff', { opacity: 0.16 }) + ln(glass, '#ffffff', 6, { opacity: 0.9 })
      + ln('M32 106V170', '#ffffff', 9, { opacity: 0.85 }) + ln('M32 188V194', '#ffffff', 9, { opacity: 0.85 }) + ln('M188 100V126', '#ffffff', 6, { opacity: 0.6 })
      + form(rr(42, 46, 136, 20, 9), '#dff5f1', { b: 5, a: 2.4, sh: '#9fd3cd', hi: '#ffffff' })
      + form(rr(54, 12, 112, 38, 10), '#d99a55', { b: 10, a: 3, in: E(80, 26, 3, 2, '#a5672f') + E(112, 36, 3.4, 2.2, '#a5672f') + E(140, 24, 2.6, 1.8, '#a5672f') })
      + g(form(rr(-37, -15, 74, 30, 8), '#ffd21f', { b: 5, a: 2.2, sh: '#e5a800', hi: '#fff0a0' }) + txt(0, num > 99 ? 5.6 : 6.5, 'No. ' + num, num > 99 ? 15.5 : 18, '#0b3a41'), 'translate(110 62) rotate(-4)')
      + (big ? at(176, 34, form(star(0, 0, 25, 5, 0.5), '#ffcf1f', { b: 6, a: 2.6, sh: '#e5a800', hi: '#fff3b0' })) : '');
  });

  /* ------------------------------------------------------------------ the raft: thirteen pieces that arrive as --p goes from 0 to 1 (css: .raftp) */
  const raft = (o = {}) => mk('0 0 480 320', () => {
    const wood = ['#a5632f', '#b8763a', '#c4874a'], me = { hat: o.hat, color: o.color };
    const rlog = (w, c) => form(rr(-w / 2, -13, w, 26, 13), c, { b: 7, a: 2.2, in: ln(`M${-w * 0.36} -5H${-w * 0.08}M${w * 0.06} 2H${w * 0.3}M${-w * 0.2} 6H${w * 0.02}`, dk(c, 0.7), 2.4) }) + form(ell(w / 2 - 7, 0, 10, 12.4), '#f0cd94', { b: 3 }) + ln(ell(w / 2 - 7, 0, 5.4, 6.8), '#c98f55', 2);
    const sky = `<rect width="480" height="320" fill="${lg('#c5ecee', '#fff2cd')}"/>` + E(392, 84, 74, 74, glow('#fff6d0', 0.9)) + E(392, 84, 30, 30, '#fff3bd')
      + cls('sc-cloud', p(ell(60, 54, 15, 15) + ell(82, 44, 19, 19) + ell(106, 54, 15, 15) + rr(48, 52, 72, 17, 8), '#ffffff', { opacity: 0.85 }))
      + p(land([[-10, 176], [70, 156], [170, 172], [270, 160], [380, 174], [490, 158]], 230), '#a9d9a4') + p(land([[-10, 190], [90, 180], [210, 190], [330, 180], [490, 190]], 230), '#7cc47a');
    const sea = `<rect y="196" width="480" height="124" fill="${lg('#3fb9c6', '#1f8ba0')}"/>` + glints(5, 16, 204, 312, '#c9f4f2', 0.6, 0, 480);
    const wave = (y, c) => { let d = `M-20 ${y}`; for (let x = -20; x < 500; x += 40) d += 'q20 -12 40 0'; return p(d + 'V330H-20Z', c); };
    const front = wave(296, '#2a9db1') + wave(310, '#1c8297');
    if (o.wreck) return sky + sea + at(120, 224, rlog(130, wood[1]), 0.9, -14) + at(372, 216, rlog(120, wood[0]), 0.84, 12) + at(420, 262, rlog(110, wood[2]), 0.9, -24)
      + at(312, 236, ln('M0 14L26 -62', '#8a5a34', 9) + form('M2 6C-26 -4 -40 10 -46 26C-26 34 -6 28 10 26Z', '#fff3d3', { b: 5, a: 2, sh: '#ecc98c' }), 1) + at(214, 268, rlog(196, wood[2]), 1, 3)
      + nest(duck({ ...me, mood: 'hurt' }), 144, 128, 136) + ln('M84 262C98 250 112 272 128 258', '#f2cf8d', 5) + at(70, 280, rlog(84, wood[0]), 0.8, 20) + front;
    const rf = (i, body) => `<g class="raftp" style="--i:${i}">${body}</g>`, on = o.mood === 'happy', bad = o.mood === 'hurt';
    /* what it will be, in chalk; then the logs, back to front */
    const ghost = ln(rr(178, 193, 262, 86, 20) + 'M334 192V44M326 58C292 66 268 108 262 162H326Z', '#ffffff', 3.4, { 'stroke-dasharray': '9 9', opacity: 0.85 });
    let b = '';
    for (let i = 0; i < 8; i++) b += rf(i, at(316 - i * 2.2, 206 + i * 9.6, rlog(250 + (i % 3) * 7, wood[(i * 2) % 3])));
    const lash = (x) => ln(`M${x} 194C${x - 7} 220 ${x - 11} 250 ${x - 15} 284`, '#8a5a2f', 13) + ln(`M${x} 194C${x - 7} 220 ${x - 11} 250 ${x - 15} 284`, '#f2cf8d', 9, { 'stroke-dasharray': '5 5' });
    const mast = E(334, 216, 17, 6, '#7a4522', { opacity: 0.5 }) + form(rr(328, 40, 12, 178, 5), '#a5713f', { b: 4, a: 1.8 });
    const sail = form('M326 56C292 64 268 106 260 160C282 170 306 168 326 162Z', '#fff6df', { b: 7, a: 2.4, sh: '#eccf9a', in: p('M318 50C286 74 276 124 280 176H298C292 128 300 82 326 56Z', '#ff8a3a', { opacity: 0.9 }) }) + g(form(rr(-31, -15, 62, 30, 9), '#1f93a8', { b: 5, a: 2 }) + txt(0, 7.5, 'C++', 23, '#ffffff'), 'translate(303 134) rotate(-4)');
    const extra = form('M340 42C356 34 366 48 384 40V60C366 68 356 54 340 62Z', '#ffd21f', { b: 5, a: 2, sh: '#e5a800' }) + at(402, 222, S.barrel(), 0.86);
    return sky + (bad ? p(ell(286, 40, 21, 21) + ell(318, 28, 26, 26) + ell(352, 42, 20, 20) + rr(268, 40, 104, 22, 11), '#7f9aa3') + ln('M292 74L286 90M318 74L312 92M344 74L338 88', '#6fb7cf', 4.4) : '') + sea + (on ? '' : ghost) + b + rf(8, lash(232)) + rf(9, lash(392)) + rf(10, mast) + rf(11, sail) + rf(12, extra)
      + nest(duck({ ...me, mood: o.mood || 'idle' }), on ? 146 : 18, on ? 112 : 148, on ? 116 : 146) + front;
  }, 'preserveAspectRatio="xMidYMax slice" width="100%" height="100%"');

  /* ------------------------------------------------------------------ the daily letter, adrift */
  const bottle = () => mk('0 0 64 64', () => {
    const glass = 'M-25 -5C-25 -10 -22 -12 -17 -12H4C10 -12 12 -5.5 18 -5.5H25V5.5H18C12 5.5 10 12 4 12H-17C-22 12 -25 10 -25 5Z';
    const letter = form(rr(-20, -7, 27, 14, 5), '#fff3d3', { b: 4, a: 1.4, sh: '#ecc98c' }) + ln('M-14 -2.6H-8M-14 1.4H-9M2 -2.6H4.4', '#cfa468', 1.7) + p('M3.4 -7H7C9.6 -5 9.6 5 7 7H3.4C6 5 6 -5 3.4 -7Z', '#ecc98c')
      + p('M-6 -7H-1.6V7H-6Z', '#ef4d3d') + E(-3.8, 0, 4.6, 4.6, '#d2342f') + E(-4.5, -0.9, 2.9, 2.9, '#ff7a62');
    const cork = form(rr(22, -4.6, 11, 9.2, 2.4), '#d99a55', { b: 3, a: 1.3 }) + E(26, 1.4, 0.9, 0.9, '#a5672f') + E(29.4, -0.8, 0.8, 0.8, '#a5672f');
    const body = cork + form(glass, '#a8ecdc', { b: 4.4, a: 1.8, sh: '#5cc2b4', hi: '#effff9', in: p(glass, lg('#d9fbf0', '#8fdfd0', 0, 0, 0, 1)) + letter, over: p('M-19 -8.6H2C5 -8.6 6 -7.4 6 -6.6H-19C-21 -6.6 -21 -8.6 -19 -8.6Z', '#fff', { opacity: 0.95 }) + E(11.4, -5.2, 1.9, 1.2, '#fff', { transform: 'rotate(38 11.4 -5.2)' }) }) + form(rr(18.6, -7, 5, 14, 2.4), '#8fe0d0', { b: 3, a: 1.3, sh: '#4fb5a8', hi: '#effff9' });
    const tilt = 'translate(30 33) rotate(-34) scale(1.02)', id = uid();
    D.push(`<clipPath id="${id}"><path d="M-10 45C6 42 16 47 30 45C42 43 52 46 74 44V80H-10Z"/></clipPath>`);
    /* the sunk end is seen through the water: same bottle, a tint, a foam line where it breaks the surface */
    return E(27, 50, 27, 8.5, '#0d5f78', { opacity: 0.22 }) + g(body, tilt) + `<g clip-path="url(#${id})">${g(p(glass, '#1a86a1', { opacity: 0.62 }), tilt)}</g>`
      + ln('M1 47C6 42.6 12 47.6 18 46C25 44.4 30 47.4 39 44.6', '#fff', 3) + ln('M-2 53C10 59 32 60 46 52M50 48.6C53 48 56 46.8 58 45.4', '#eafffb', 2.2, { opacity: 0.8 })
      + cls('bt-spark', p(star(13, 13, 7.4, 4, 0.3, -90), '#fff6c9') + p(star(5.4, 23, 3.8, 4, 0.3, -90), '#fff6c9'));
  });

  Q.art = { duck, hats, hat, duckColors, bug, boss, props, waterProps, pad, scene, shore, cover, bottle, jar, raft, icon, iconNames: Object.keys(ICON) };
})(typeof window !== 'undefined' ? window : globalThis);
