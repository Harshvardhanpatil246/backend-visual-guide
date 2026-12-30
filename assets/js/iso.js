/*
 * Backend Visual Guide: isometric stage engine.
 *
 * A lesson step describes a scene: entities on an isometric floor (servers, databases,
 * caches, queues, laptops, cards...), wires between them, and looping "flows" (labelled
 * packets that travel along the wires). The stage draws the scene and animates the change
 * from one step to the next. See notes/00_RULES.md section 5 for the authoring guide.
 *
 * Coordinates: every entity has a screen position `pos: [sx, sy]` (where its base sits on
 * the floor; +sx right, +sy down). The engine turns it into world coordinates and draws
 * the 3D shapes in isometric projection. One unit = one pixel at scale 1.
 */
(function (global) {
  'use strict';

  const C = Math.cos(Math.PI / 6), S = 0.5, R2 = Math.SQRT2;
  const iso = (x, y, z = 0) => [(x - y) * C, (x + y) * S - z];
  const fromScreen = (sx, sy) => [sy + sx / (2 * C), sy - sx / (2 * C)];
  const r2 = n => Math.round(n * 100) / 100;
  const P = (x, y, z) => { const p = iso(x, y, z); return r2(p[0]) + ',' + r2(p[1]); };
  const poly = (cls, list) => `<polygon class="${cls}" points="${list.map(q => P(q[0], q[1], q[2])).join(' ')}"/>`;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TOP = (x, y, z) => { const p = iso(x, y, z); return `matrix(${r2(C)},${S},${r2(-C)},${S},${r2(p[0])},${r2(p[1])})`; };
  const BACK = (x, y, z) => { const p = iso(x, y, z); return `matrix(${r2(C)},${-S},${r2(C)},${S},${r2(p[0])},${r2(p[1])})`; }; // top face, reads up-right along -y
  const backText = (text, x, y, z, size, cls) => text ? `<text class="${cls}" font-size="${size}" text-anchor="start" dominant-baseline="auto" transform="${BACK(x, y, z)}">${esc(text)}</text>` : '';
  const FRONT_Y = (x, y, z) => { const p = iso(x, y, z); return `matrix(${r2(C)},${S},0,1,${r2(p[0])},${r2(p[1])})`; };

  /* ---------- palette: top / left / right / stroke, plus text colour on the faces ---------- */
  const PALETTE = {
    sand:   ['#f4ebe2', '#e4d6c9', '#d3c2b3', '#b9a594', '#4a3b30'],
    white:  ['#fbf8f5', '#ebe5df', '#d9d1c9', '#b8ada3', '#3b3129'],
    accent: ['#f7b98f', '#ee9a68', '#db7c4d', '#b65f37', '#4a2210'],
    blue:   ['#b3cff7', '#86afec', '#6592da', '#4770b2', '#12284d'],
    green:  ['#b1e3c0', '#83cc9c', '#61b37f', '#418e5f', '#123d22'],
    red:    ['#f6b0a9', '#e9867d', '#d1655e', '#a8463f', '#4d1310'],
    purple: ['#d3c1f4', '#b09ae6', '#9279d1', '#6f58aa', '#2b1855'],
    teal:   ['#a7e3dc', '#76cbc1', '#55aea4', '#3a8880', '#0c3a35'],
    yellow: ['#f8df98', '#f0c865', '#dbac42', '#b1882c', '#4a3608'],
    pink:   ['#f6bed9', '#ea96c0', '#d274a4', '#aa5581', '#4d1131'],
    slate:  ['#c1c6cd', '#9ea5af', '#838a95', '#646b75', '#1d2128'],
    ink:    ['#545a66', '#3c414b', '#2f333b', '#1e2026', '#f2ede8'],
  };
  const COLORS = Object.keys(PALETTE);
  const KIND = { // flow packet colours
    req: '#5b8def', res: '#e0784a', data: '#e0784a', ok: '#3fa66a', fail: '#d9534f', event: '#8c6bd6',
    token: '#d8a531', sql: '#2f9e94', msg: '#d0679b', job: '#6b7686', auth: '#b9822f',
  };

  let styleDone = false;
  function injectStyle() {
    if (styleDone) return; styleDone = true;
    const css = COLORS.map(c => { const [t, l, r, s, ink] = PALETTE[c];
      return `.c-${c}{--t:${t};--l:${l};--r:${r};--s:${s};--fi:${ink}}`; }).join('\n');
    const el = document.createElement('style'); el.textContent = css; document.head.appendChild(el);
  }

  /* ---------- icons (24 x 24, stroked) ---------- */
  const ICONS = {
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21c0-4 3.6-6 8-6s8 2 8 6',
    users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5 M16 4.3a3.5 3.5 0 0 1 0 6.4 M18 14.7c2.2.6 3.5 2.4 3.5 5.3',
    lock: 'M6 11h12v10H6z M8.5 11V7.5a3.5 3.5 0 0 1 7 0V11',
    key: 'M8 19a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M11 12l9-9 M16.5 6.5l3 3 M14 9l2 2',
    bolt: 'M13 2L4.5 13.5H11L10 22l8.5-11.5H12z',
    gear: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M12 2.5v3 M12 18.5v3 M2.5 12h3 M18.5 12h3 M5.3 5.3l2.1 2.1 M16.6 16.6l2.1 2.1 M5.3 18.7l2.1-2.1 M16.6 7.4l2.1-2.1',
    globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M3 12h18 M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3.5 2',
    check: 'M4.5 12.5l5 5 10-11',
    x: 'M6 6l12 12 M18 6L6 18',
    shield: 'M12 3l8 3v6c0 4.8-3.4 8-8 9-4.6-1-8-4.2-8-9V6z',
    sparkle: 'M12 2.5l2.2 6.3 6.3 2.2-6.3 2.2L12 19.5l-2.2-6.3L3.5 11l6.3-2.2z M19 17l.8 2.2 2.2.8-2.2.8L19 23l-.8-2.2-2.2-.8 2.2-.8z',
    file: 'M6 2.5h8.5L19 7v14.5H6z M14 2.5V7h5 M9 12h7 M9 16h7',
    search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z M20.5 20.5l-5.4-5.4',
    mail: 'M3 6h18v13H3z M3 7l9 6.5L21 7',
    bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z M10 20.5a2 2 0 0 0 4 0',
    db: 'M12 9c3.9 0 7-1.3 7-3s-3.1-3-7-3-7 1.3-7 3 3.1 3 7 3z M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6 M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3',
    server: 'M4 4h16v7H4z M4 13h16v7H4z M8 7.5h.01 M8 16.5h.01',
    code: 'M8.5 7l-5 5 5 5 M15.5 7l5 5-5 5',
    list: 'M4 6.5h16 M4 12h16 M4 17.5h16',
    cloud: 'M7 19h10.5a4.5 4.5 0 0 0 .6-9 6.5 6.5 0 0 0-12.6 1.6A3.8 3.8 0 0 0 7 19z',
    chart: 'M4 20V11 M10 20V4 M16 20v-7 M2 20h20',
    phone: 'M7.5 2.5h9v19h-9z M11 18.5h2',
    arrow: 'M4 12h15 M13 6l6 6-6 6',
    refresh: 'M20 11.5a8 8 0 1 0-2.3 5.7 M20 4.5v7h-7',
    box: 'M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3z M3.5 7.3L12 12l8.5-4.7 M12 12v9.5',
    warn: 'M12 3l10 18H2z M12 10v4.5 M12 17.6v.4',
    eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    coin: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z',
    terminal: 'M3 4h18v16H3z M7 9l3 3-3 3 M12.5 15H17',
    layers: 'M12 3l9.5 5L12 13 2.5 8z M2.5 12.5L12 17.5l9.5-5 M2.5 16.5L12 21.5l9.5-5',
    filter: 'M3 4.5h18l-7 8.2V19l-4 1.5v-7.8z',
    play: 'M7 4.5v15l12.5-7.5z',
    pause: 'M7 4.5h3.5v15H7z M13.5 4.5H17v15h-3.5z',
    pipe: 'M3 9h7v6H3z M14 9h7v6h-7z M10 12h4',
    brain: 'M9.5 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2.5 4.7A3 3 0 0 0 12 18V5.5A2.8 2.8 0 0 0 9.5 4z M14.5 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2.5 4.7A3 3 0 0 1 12 18',
    tag: 'M3 3h8.5L21 12.5 12.5 21 3 11.5z M7.5 7.5h.01',
    hash: 'M5 9h15 M4 15h15 M10 3.5L8 20.5 M16 3.5l-2 17',
    plug: 'M9 2.5v5 M15 2.5v5 M6 7.5h12v3a6 6 0 0 1-12 0z M12 16.5v5',
    sun: 'M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4',
    moon: 'M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z',
  };
  const icon = (name, size = 20, extra = '') => ICONS[name]
    ? `<g class="ico" ${extra}><g transform="scale(${r2(size / 24)}) translate(-12 -12)"><path d="${ICONS[name]}"/></g></g>` : '';

  /* ---------- shape helpers (relative to the entity's base centre) ---------- */
  function prism(w, d, h, z0 = 0, cls = '') {
    const a = w / 2, b = d / 2, z1 = z0 + h;
    return `<g class="prism ${cls}">` +
      poly('f-l', [[-a, b, z0], [a, b, z0], [a, b, z1], [-a, b, z1]]) +
      poly('f-r', [[a, -b, z0], [a, b, z0], [a, b, z1], [a, -b, z1]]) +
      poly('f-t', [[-a, -b, z1], [a, -b, z1], [a, b, z1], [-a, b, z1]]) +
      `<polyline class="f-edge" points="${P(-a, b, z1)} ${P(a, b, z1)} ${P(a, -b, z1)}"/>` +
      '</g>';
  }
  const prismBox = (w, d, h, z0 = 0) => { const a = w / 2, b = d / 2;
    return [iso(-a, b, 0)[0], iso(-a, -b, z0 + h)[1], iso(a, -b, 0)[0], iso(a, b, z0)[1]]; };
  function cylinder(r, h, z0 = 0, rings = 0) {
    const rx = r * C * R2, ry = r * S * R2, t = -(z0 + h), b = -z0;
    let s = `<path class="f-l" d="M${r2(-rx)} ${r2(t)}V${r2(b)}A${r2(rx)} ${r2(ry)} 0 0 0 ${r2(rx)} ${r2(b)}V${r2(t)}Z"/>` +
      `<path class="f-r" opacity=".75" d="M0 ${r2(t + ry)}V${r2(b + ry)}A${r2(rx)} ${r2(ry)} 0 0 0 ${r2(rx)} ${r2(b)}V${r2(t)}A${r2(rx)} ${r2(ry)} 0 0 1 0 ${r2(t + ry)}Z"/>`;
    for (let i = 1; i <= rings; i++) { const y = b - (h * i) / (rings + 1);
      s += `<path class="f-ring" d="M${r2(-rx)} ${r2(y)}A${r2(rx)} ${r2(ry)} 0 0 0 ${r2(rx)} ${r2(y)}"/>`; }
    s += `<ellipse class="f-t" cx="0" cy="${r2(t)}" rx="${r2(rx)}" ry="${r2(ry)}"/>`;
    s += `<path class="f-edge" d="M${r2(-rx)} ${r2(t)}A${r2(rx)} ${r2(ry)} 0 0 0 ${r2(rx)} ${r2(t)}"/>`;
    return { svg: s, box: [-rx, t - ry, rx, b + ry], topY: t };
  }
  const topText = (text, x, y, z, size, cls = 'face-text', anchor = 'middle') => text
    ? `<text class="${cls}" font-size="${size}" text-anchor="${anchor}" dominant-baseline="central" transform="${TOP(x, y, z)}">${esc(text)}</text>` : '';
  const topIcon = (name, x, y, z, size) => name ? icon(name, size, `transform="${TOP(x, y, z)}"`) : '';
  const fitText = (text, room, max, min = 9) => Math.max(min, Math.min(max, room / Math.max(1, String(text).length * 0.62)));

  /* ---------- entity types ---------- */
  // Each returns { svg, box: [minX, minY, maxX, maxY] relative to the anchor, top: y of the highest point, floor?: bool }
  const T = {};

  T.pad = e => { // a floor slab that groups things ("Client side", "Backend", "Data layer")
    const [w, d, h] = e.size || [240, 160, 12];
    const s = prism(w, d, h);
    const fs = e.fs || 14;
    const label = (e.label ? backText(e.label, -w / 2 + 8 + fs * 0.8, d / 2 - 12, h, fs, 'pad-label') : '') + (e.sub ? backText(e.sub, -w / 2 + 12 + fs * 0.8 + 13, d / 2 - 12, h, 11, 'pad-sub') : '');
    return { svg: s, label, box: prismBox(w, d, h), top: iso(0, 0, h)[1], floor: true, h };
  };
  T.zone = e => { // dashed outline on the floor ("Private network", "Region A")
    const [w, d] = e.size || [300, 200]; const a = w / 2, b = d / 2;
    const s = `<polygon class="zone-area" points="${P(-a, -b, 0)} ${P(a, -b, 0)} ${P(a, b, 0)} ${P(-a, b, 0)}"/>`;
    const label = e.label ? backText(e.label, -a + 8 + (e.fs || 13) * 0.8, b - 12, 0, e.fs || 13, 'zone-label') : '';
    return { svg: s, label, box: prismBox(w, d, 0), top: 0, floor: true, h: 0 };
  };
  T.box = e => { // a block: API server, service, worker, load balancer, gateway
    const [w, d, h] = e.size || [76, 76, 44];
    let s = prism(w, d, h);
    if (e.icon) s += topIcon(e.icon, 0, e.top ? -d * 0.17 : 0, h, Math.min(w, d) * 0.42);
    if (e.top) s += topText(e.top, 0, e.icon ? d * 0.2 : 0, h, e.fs || fitText(e.top, w * 0.8, 17), 'face-text');
    return { svg: s, box: prismBox(w, d, h), top: iso(0, 0, h)[1] };
  };
  T.server = e => { // a rack server: stacked units with status lights
    const [w, d] = e.size || [70, 70]; const n = e.units || 3, uh = 15, gap = 3;
    let s = '';
    for (let i = 0; i < n; i++) {
      const z0 = i * (uh + gap);
      s += prism(w, d, uh, z0);
      for (let k = 0; k < 3; k++) { const p = iso(-w / 2 + 10 + k * 7, d / 2, z0 + uh / 2);
        s += `<circle class="led led-${k}" cx="${r2(p[0])}" cy="${r2(p[1])}" r="1.9"/>`; }
      const a = iso(w / 2 - 26, d / 2, z0 + uh / 2), b = iso(w / 2 - 8, d / 2, z0 + uh / 2);
      s += `<line class="slot" x1="${r2(a[0])}" y1="${r2(a[1])}" x2="${r2(b[0])}" y2="${r2(b[1])}"/>`;
    }
    const H = n * uh + (n - 1) * gap;
    if (e.top) s += topText(e.top, 0, 0, H, e.fs || fitText(e.top, w * 0.8, 15), 'face-text');
    else if (e.icon) s += topIcon(e.icon, 0, 0, H, Math.min(w, d) * 0.4);
    return { svg: s, box: prismBox(w, d, H), top: iso(0, 0, H)[1] };
  };
  T.db = e => { // database cylinder
    const r = e.r || 32, h = e.h || 54; const c = cylinder(r, h, 0, 2);
    let s = c.svg;
    if (e.top) s += topText(e.top, 0, 0, h, e.fs || fitText(e.top, r * 1.5, 14), 'face-text');
    else s += topIcon(e.icon || null, 0, 0, h, r * 0.7);
    return { svg: s, box: c.box, top: c.topY - r * S * R2 };
  };
  T.cache = e => { // in-memory cache: short stacked pucks with a bolt
    const r = e.r || 30; let s = ''; let top = 0, box;
    for (let i = 0; i < 2; i++) { const c = cylinder(r, 13, i * 16, 0); s += c.svg; top = c.topY; box = c.box; }
    s += e.top ? topText(e.top, 0, 0, 29, e.fs || fitText(e.top, r * 1.5, 13), 'face-text') : topIcon(e.icon || 'bolt', 0, 0, 29, r * 0.75);
    return { svg: s, box: [box[0], top - r * S * R2, box[2], r * S * R2], top: top - r * S * R2 };
  };
  T.queue = e => { // a message queue / buffer: a tray holding item cubes
    const items = (e.items || ['', '', '']).map(it => typeof it === 'object' ? it : { t: it });
    const cap = Math.max(items.length, e.slots || 0, 1), cw = e.cell || 24, gap = 6;
    const L = cap * (cw + gap) + 14, D = cw + 16;
    let s = prism(L, D, 8);
    items.forEach((it, i) => { const x = L / 2 - 7 - cw / 2 - gap / 2 - i * (cw + gap);
      s += `<g class="c-${it.color || e.itemColor || 'white'} q-item" transform="translate(${r2(iso(x, 0, 0)[0])} ${r2(iso(x, 0, 0)[1])})">${prism(cw, cw, cw * 0.82, 8)}${topText(it.t, 0, 0, 8 + cw * 0.82, Math.min(11, cw * 0.48), 'face-text')}</g>`; });
    const b = prismBox(L, D, 8 + cw * 0.82);
    return { svg: s, box: b, top: b[1] };
  };
  T.chip = e => { // a chip: CPU, GPU, "LLM"
    const [w, d] = e.size || [72, 72]; const h = 9;
    let s = '';
    for (let i = 0; i < 5; i++) { const t = -w / 2 + (w * (i + 1)) / 6;
      const a = iso(t, d / 2, 3), b = iso(t, d / 2 + 7, 1), c2 = iso(w / 2, t, 3), d2 = iso(w / 2 + 7, t, 1);
      s += `<line class="pin" x1="${r2(a[0])}" y1="${r2(a[1])}" x2="${r2(b[0])}" y2="${r2(b[1])}"/><line class="pin" x1="${r2(c2[0])}" y1="${r2(c2[1])}" x2="${r2(d2[0])}" y2="${r2(d2[1])}"/>`; }
    s += prism(w, d, h) + prism(w * 0.62, d * 0.62, 3, h, 'chip-core');
    s += e.top ? topText(e.top, 0, 0, h + 3, e.fs || fitText(e.top, w * 0.55, 15), 'face-text') : topIcon(e.icon || 'sparkle', 0, 0, h + 3, w * 0.34);
    return { svg: s, box: prismBox(w + 14, d + 14, h + 3), top: iso(0, 0, h + 3)[1] };
  };
  T.stack = e => { // a stack of files / batches / pages
    const [w, d] = e.size || [62, 46]; const n = e.n || 3, th = 6, gap = 4;
    let s = ''; for (let i = 0; i < n; i++) s += prism(w, d, th, i * (th + gap));
    const H = n * th + (n - 1) * gap;
    if (e.top) s += topText(e.top, 0, 0, H, e.fs || fitText(e.top, w * 0.8, 12), 'face-text');
    return { svg: s, box: prismBox(w, d, H), top: iso(0, 0, H)[1] };
  };
  T.laptop = e => { // a client device
    const w = 70, d = 48, bh = 5, sh = 44;
    let s = prism(w, d, bh, 0, 'lap-base');
    const q = [[-w / 2 + 3, -d / 2 + 2, bh], [w / 2 - 3, -d / 2 + 2, bh], [w / 2 - 3, -d / 2 + 2, bh + sh], [-w / 2 + 3, -d / 2 + 2, bh + sh]];
    s += poly('lap-screen', q);
    s += poly('lap-glass', [[-w / 2 + 7, -d / 2 + 2, bh + 4], [w / 2 - 7, -d / 2 + 2, bh + 4], [w / 2 - 7, -d / 2 + 2, bh + sh - 4], [-w / 2 + 7, -d / 2 + 2, bh + sh - 4]]);
    if (e.top) s += `<text class="lap-text" font-size="${e.fs || 10}" text-anchor="middle" dominant-baseline="central" transform="${FRONT_Y(0, -d / 2 + 2, bh + sh / 2)}">${esc(e.top)}</text>`;
    else if (e.icon) s += icon(e.icon, 15, `transform="${FRONT_Y(0, -d / 2 + 2, bh + sh / 2)}"`);
    const b = prismBox(w, d, bh); return { svg: s, box: [b[0], iso(-w / 2, -d / 2, bh + sh)[1], b[2], b[3]], top: iso(0, -d / 2, bh + sh)[1] };
  };
  T.phone = e => {
    const w = 26, h = 46; let s = `<ellipse class="shadow" cx="0" cy="0" rx="18" ry="6"/><rect class="phone-body" x="${-w / 2}" y="${-h - 2}" width="${w}" height="${h}" rx="5"/><rect class="phone-glass" x="${-w / 2 + 3}" y="${-h + 3}" width="${w - 6}" height="${h - 11}" rx="2"/>`;
    if (e.icon) s += icon(e.icon, 12, `transform="translate(0 ${-h / 2 - 3})"`);
    return { svg: s, box: [-18, -h - 2, 18, 6], top: -h - 2 };
  };
  T.user = e => { // a person
    let s = `<ellipse class="shadow" cx="0" cy="0" rx="17" ry="6"/><path class="user-body" d="M-15 -2c0-13 6-19 15-19s15 6 15 19z"/><circle class="user-head" cx="0" cy="-30" r="9.5"/>`;
    return { svg: s, box: [-17, -40, 17, 6], top: -40 };
  };
  T.card = e => { // an upright card: a request, a JSON body, a token, a table, a prompt
    const lines = e.lines || [];
    const w = e.w || Math.max(110, Math.min(300, Math.max(String(e.title || '').length * 8.4 + 38, ...lines.map(l => String(l).length * (e.mono === false ? 7 : 7.6) + 22))));
    const head = e.title ? 27 : 6, h = e.h || head + lines.length * 17 + 9;
    const x = -w / 2, y = -h - 8;
    let s = `<ellipse class="shadow" cx="0" cy="-1" rx="${r2(w * 0.42)}" ry="7"/><rect class="card-body${e.paper ? ' is-paper' : ''}" x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" rx="8"/>`;
    if (e.title) {
      s += `<path class="card-head" d="M${r2(x)} ${r2(y + 8)}a8 8 0 0 1 8-8h${r2(w - 16)}a8 8 0 0 1 8 8v${head - 8}h${r2(-w)}z"/>`;
      if (e.icon) s += icon(e.icon, 14, `class="card-ico" transform="translate(${r2(x + 14)} ${r2(y + 13.5)})"`);
      s += `<text class="card-title" x="${r2(x + (e.icon ? 26 : 10))}" y="${r2(y + 14)}" dominant-baseline="central">${esc(e.title)}</text>`;
    }
    lines.forEach((l, i) => { s += `<text class="card-line${e.mono === false ? '' : ' is-mono'}" x="${r2(x + 11)}" y="${r2(y + head + 11 + i * 17)}" dominant-baseline="central">${esc(l)}</text>`; });
    return { svg: s, box: [x, y, x + w, 7], top: y, flat: true };
  };
  T.cloud = e => {
    const w = e.w || 150, k = w / 150;
    let s = `<ellipse class="shadow" cx="0" cy="0" rx="${r2(60 * k)}" ry="${r2(9 * k)}"/><path class="cloud-body" transform="scale(${r2(k)})" d="M-52 -12a20 20 0 0 1 4-39 28 28 0 0 1 52-12 24 24 0 0 1 42 14 20 20 0 0 1 4 37z"/>`;
    if (e.top) s += `<text class="cloud-text" x="0" y="${r2(-34 * k)}" text-anchor="middle" dominant-baseline="central">${esc(e.top)}</text>`;
    return { svg: s, box: [-60 * k, -80 * k, 62 * k, 9 * k], top: -80 * k, flat: true };
  };
  T.meter = e => { // a flat bar with a fill level (0..1): bucket of tokens, CPU %, budget
    const w = e.w || 120, v = Math.max(0, Math.min(1, e.value ?? 0.5));
    const s = `<rect class="meter-bg" x="${-w / 2}" y="-14" width="${w}" height="12" rx="6"/><rect class="meter-fill" x="${-w / 2}" y="-14" width="${r2(w * v)}" height="12" rx="6"/>` +
      (e.top ? `<text class="meter-text" x="0" y="-24" text-anchor="middle">${esc(e.top)}</text>` : '');
    return { svg: s, box: [-w / 2, e.top ? -36 : -16, w / 2, 0], top: -36, flat: true };
  };
  T.note = e => { // free text on the stage (screen-flat): a caption, a formula, a big number
    const lines = Array.isArray(e.text) ? e.text : [e.text || ''];
    const fs = e.size === 'big' ? 30 : e.size === 'small' ? 11.5 : 14, lh = fs * 1.35;
    let s = lines.map((l, i) => `<text class="note-text${e.tone ? ' tone-' + e.tone : ''}${e.size === 'big' ? ' is-big' : ''}" x="0" y="${r2(i * lh)}" text-anchor="${e.align || 'middle'}" font-size="${fs}" dominant-baseline="central">${esc(l)}</text>`).join('');
    const w = Math.max(...lines.map(l => String(l).length)) * fs * 0.56;
    const x0 = e.align === 'start' ? 0 : e.align === 'end' ? -w : -w / 2;
    return { svg: s, box: [x0, -fs * 0.7, x0 + w, (lines.length - 1) * lh + fs * 0.7], top: -fs, flat: true, overlay: true };
  };
  T.tag = e => ({ svg: '', box: [0, 0, 0, 0], top: 0, flat: true, overlay: true }); // drawn in the tag layer

  const TYPES = Object.keys(T);

  /* ---------- scene resolution (merge each step onto the previous one) ---------- */
  const STEP_LOCAL = ['state', 'badge'];
  function resolveScenes(steps) {
    let prev = { ents: {}, links: {} };
    return steps.map((st, i) => {
      const sc = st.scene || {};
      const base = sc.reset ? { ents: {}, links: {} } : prev;
      const ents = {};
      for (const [id, d] of Object.entries(base.ents)) { const c = { ...d }; STEP_LOCAL.forEach(k => delete c[k]); ents[id] = c; }
      for (const [id, d] of Object.entries(sc.ents || {})) {
        if (d === null) { delete ents[id]; continue; }
        ents[id] = ents[id] && (!d.type || d.type === ents[id].type) ? { ...ents[id], ...d } : { ...d };
      }
      const links = { ...base.links };
      for (const [id, d] of Object.entries(sc.links || {})) {
        if (d === null) delete links[id]; else links[id] = links[id] ? { ...links[id], ...d } : { ...d };
      }
      for (const [id, l] of Object.entries(links)) if (!ents[l.from] || !ents[l.to]) delete links[id];   // wires go with their ends
      for (const [id, e] of Object.entries(ents)) if (e.type === 'tag' && !ents[e.of]) delete ents[id];   // tags go with their target
      const out = { ents, links, flows: sc.flows || [], step: i };
      prev = out;
      return out;
    });
  }

  function validate(scene, where) {
    const errs = [];
    for (const [id, e] of Object.entries(scene.ents)) {
      if (!e.type) errs.push(`${where}: entity "${id}" has no type`);
      else if (!T[e.type]) errs.push(`${where}: entity "${id}" has unknown type "${e.type}" (use ${TYPES.join(', ')})`);
      if (e.on && !scene.ents[e.on]) errs.push(`${where}: entity "${id}" is on "${e.on}", which is not in the scene`);
      if (e.type === 'tag' && !scene.ents[e.of]) errs.push(`${where}: tag "${id}" points at "${e.of}", which is not in the scene`);
      if (e.color && !PALETTE[e.color]) errs.push(`${where}: entity "${id}" has unknown color "${e.color}" (use ${COLORS.join(', ')})`);
    }
    for (const [id, l] of Object.entries(scene.links)) {
      if (!scene.ents[l.from]) errs.push(`${where}: link "${id}" starts at "${l.from}", which is not in the scene`);
      if (!scene.ents[l.to]) errs.push(`${where}: link "${id}" ends at "${l.to}", which is not in the scene`);
    }
    (scene.flows || []).forEach((f, k) => {
      if (!Array.isArray(f.path) || f.path.length < 2) errs.push(`${where}: flow ${k + 1} needs a path of at least 2 entity ids`);
      else f.path.forEach(id => { if (!scene.ents[id]) errs.push(`${where}: flow ${k + 1} goes through "${id}", which is not in the scene`); });
      if (f.kind && !KIND[f.kind]) errs.push(`${where}: flow ${k + 1} has unknown kind "${f.kind}" (use ${Object.keys(KIND).join(', ')})`);
    });
    return errs;
  }

  /* ---------- geometry of a resolved scene ---------- */
  function layout(scene) {
    const G = {};
    const place = (id, seen = new Set()) => {
      if (G[id]) return G[id];
      const e = scene.ents[id];
      if (!e || seen.has(id)) return { x: 0, y: 0, z: 0, h: 0 };
      seen.add(id);
      let x = 0, y = 0;
      if (e.at) [x, y] = e.at; else if (e.pos) [x, y] = fromScreen(e.pos[0], e.pos[1]);
      let z = e.z || 0;
      if (e.on) { const p = place(e.on, seen); z += p.z + (p.h || 0); }
      const shape = T[e.type] ? T[e.type](e) : { svg: '', box: [0, 0, 0, 0], top: 0 };
      const [ax, ay] = iso(x, y, z);
      return (G[id] = { id, e, x, y, z, ax, ay, shape, h: shape.h ?? 0 });
    };
    Object.keys(scene.ents).forEach(id => place(id));
    // links: L-shaped or straight wires along the floor
    const L = {};
    for (const [id, l] of Object.entries(scene.links)) {
      const a = G[l.from], b = G[l.to]; if (!a || !b) continue;
      const z = l.z ?? Math.max(a.z, b.z) + 2;
      let wp;
      if (l.bend === 'y') wp = [[a.x, a.y], [a.x, b.y], [b.x, b.y]];
      else if (l.bend === 'x') wp = [[a.x, a.y], [b.x, a.y], [b.x, b.y]];
      else wp = [[a.x, a.y], [b.x, b.y]];
      const pts = wp.map(p => iso(p[0], p[1], z));
      L[id] = { id, l, pts };
    }
    return { G, L };
  }

  const segLen = pts => { let n = 0; for (let i = 1; i < pts.length; i++) n += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return n; };
  function pointAt(pts, d) {
    for (let i = 1; i < pts.length; i++) {
      const s = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (d <= s || i === pts.length - 1) { const t = s ? Math.min(1, d / s) : 1;
        return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]; }
      d -= s;
    }
    return pts[pts.length - 1];
  }
  function flowPath(scene, geo, path) {
    const out = [];
    for (let i = 1; i < path.length; i++) {
      const A = path[i - 1], B = path[i];
      const lk = Object.values(geo.L).find(k => (k.l.from === A && k.l.to === B) || (k.l.from === B && k.l.to === A));
      let seg;
      if (lk) seg = lk.l.from === A ? lk.pts : [...lk.pts].reverse();
      else { const a = geo.G[A], b = geo.G[B]; const z = Math.max(a.z, b.z) + 2; seg = [iso(a.x, a.y, z), iso(b.x, b.y, z)]; }
      out.push(...(out.length ? seg.slice(1) : seg));
    }
    return out;
  }

  // screen-space bounds of a scene (for the camera)
  function bounds(scene, geo) {
    let b = [Infinity, Infinity, -Infinity, -Infinity];
    const add = (x0, y0, x1, y1) => { b = [Math.min(b[0], x0), Math.min(b[1], y0), Math.max(b[2], x1), Math.max(b[3], y1)]; };
    for (const g of Object.values(geo.G)) {
      const [x0, y0, x1, y1] = g.shape.box; add(g.ax + x0, g.ay + y0, g.ax + x1, g.ay + y1);
      if (g.e.label && g.e.type !== 'tag') { const w = capWidth(g.e) / 2; const cy = g.ay + y1 + 10; add(g.ax - w, cy, g.ax + w, cy + (g.e.sub ? 38 : 24)); }
      if (g.e.type === 'tag') { const of = geo.G[g.e.of]; if (of) { const [tx, ty] = tagPos(g.e, of); const w = tagWidth(g.e) / 2; add(tx - w, ty - 13, tx + w, ty + 13); } }
    }
    for (const k of Object.values(geo.L)) for (const p of k.pts) add(p[0] - 8, p[1] - 8, p[0] + 8, p[1] + 8);
    return b;
  }
  const capWidth = e => Math.max(String(e.label || '').length * 8.2, String(e.sub || '').length * 6.8) + 22;
  const tagWidth = e => String(e.text || '').length * 6.9 + (e.num ? 30 : 20);
  function tagPos(e, of) { return [of.ax + (e.dx ?? 0), of.ay + of.shape.top + (e.dy ?? -36)]; }

  /* ---------- the Stage ---------- */
  class Stage {
    constructor(host) {
      injectStyle();
      this.host = host;
      host.innerHTML = `<svg class="stage-svg" role="img" preserveAspectRatio="xMidYMid meet">
        <defs>
          <pattern id="iso-grid" patternUnits="userSpaceOnUse" width="${r2(68 * C)}" height="34"><path d="M0 0L${r2(68 * C)} 34M${r2(68 * C)} 0L0 34" class="grid-line"/></pattern>
          <radialGradient id="grid-fade"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".6" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
          <mask id="grid-mask" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#grid-fade)"/></mask>
          <filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>
        </defs>
        <rect class="stage-grid" fill="url(#iso-grid)" mask="url(#grid-mask)"/>
        <g class="layer-floor"></g><g class="layer-wires"></g><g class="layer-ents"></g><g class="layer-caps"></g><g class="layer-tags"></g><g class="layer-fx"></g>
      </svg>`;
      this.svg = host.querySelector('svg');
      this.layers = {};
      for (const n of ['floor', 'wires', 'ents', 'caps', 'tags', 'fx']) this.layers[n] = this.svg.querySelector('.layer-' + n);
      this.nodes = {}; this.capNodes = {}; this.tagNodes = {}; this.wireNodes = {};
      this.flows = []; this.clock = 0; this.last = 0; this.running = false; this.errors = [];
      this.motion = !(global.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      this.tick = this.tick.bind(this);
    }

    load(lesson) {
      this.lesson = lesson;
      this.scenes = resolveScenes(lesson.steps || []);
      this.errors = [];
      this.scenes.forEach((sc, i) => this.errors.push(...validate(sc, `${lesson.id} step ${i + 1}`)));
      this.errors.forEach(m => console.error('[scene] ' + m));
      this.geos = this.scenes.map(sc => layout(sc));
      // one camera for the whole lesson, so nothing jumps between steps
      let b = [Infinity, Infinity, -Infinity, -Infinity];
      this.scenes.forEach((sc, i) => { const q = bounds(sc, this.geos[i]); b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])]; });
      if (!isFinite(b[0])) b = [-300, -200, 300, 200];
      const pad = 34;
      let [x, y, w, h] = lesson.view || [b[0] - pad, b[1] - pad, b[2] - b[0] + pad * 2, b[3] - b[1] + pad * 2];
      const minW = 560; if (w < minW) { x -= (minW - w) / 2; w = minW; }
      this.view = [x, y, w, h];
      this.svg.setAttribute('viewBox', [x, y, w, h].map(r2).join(' '));
      const g = this.svg.querySelector('.stage-grid');
      g.setAttribute('x', r2(x - w * 0.15)); g.setAttribute('y', r2(y - h * 0.1)); g.setAttribute('width', r2(w * 1.3)); g.setAttribute('height', r2(h * 1.2));
      for (const k of Object.keys(this.layers)) this.layers[k].innerHTML = '';
      this.nodes = {}; this.capNodes = {}; this.tagNodes = {}; this.wireNodes = {}; this.flows = []; this.cur = -1;
      return this.errors;
    }

    // show step i (0-based). animate=false jumps without transitions.
    go(i, animate = true) {
      const sc = this.scenes[i], geo = this.geos[i]; if (!sc) return;
      this.cur = i;
      this.svg.classList.toggle('no-anim', !animate);
      const seenE = new Set(), seenW = new Set(), seenC = new Set(), seenT = new Set();
      let order = 0;
      const entries = Object.values(geo.G).sort((a, b) => (a.x + a.y + a.z * 0.01) - (b.x + b.y + b.z * 0.01));
      for (const g of entries) {
        const e = g.e; seenE.add(g.id); order++;
        if (e.type === 'tag') continue;
        const layer = g.shape.floor ? this.layers.floor : g.shape.overlay ? this.layers.tags : this.layers.ents;
        const sig = JSON.stringify([e.type, e.size, e.color, e.top, e.icon, e.label, e.sub, e.lines, e.title, e.items, e.units, e.r, e.h, e.n, e.w, e.value, e.text, e.tone, e.paper, e.fs, e.slots, e.cell, e.itemColor, e.align, e.mono]);
        let node = this.nodes[g.id];
        const cls = `ent ent--${e.type} c-${e.color || defColor(e.type)}${e.state ? ' is-' + e.state : ''}`;
        if (!node) {
          node = this.nodes[g.id] = svgEl('g', { 'data-id': g.id });
          node.innerHTML = `<g class="ent-body">${g.shape.svg}</g>`; node._sig = sig;
          node.setAttribute('class', cls + (animate ? ' is-entering' : ''));
          node.style.transform = `translate(${r2(g.ax)}px, ${r2(g.ay)}px)`;
          if (animate) { node.style.transitionDelay = `${Math.min(order * 40, 500)}ms`; requestAnimationFrame(() => requestAnimationFrame(() => node.classList.remove('is-entering'))); }
        } else {
          if (node._sig !== sig) { node.innerHTML = `<g class="ent-body">${g.shape.svg}</g>`; node._sig = sig; }
          node.setAttribute('class', cls); node.style.transitionDelay = '0ms';
          node.style.transform = `translate(${r2(g.ax)}px, ${r2(g.ay)}px)`;
        }
        layer.appendChild(node);
        // caption + badge (screen-flat, always on top)
        if (e.label || e.badge) {
          seenC.add(g.id);
          let cap = this.capNodes[g.id];
          const csig = JSON.stringify([e.label, e.sub, e.badge, e.state, g.shape.box, g.shape.top]);
          if (!cap) { cap = this.capNodes[g.id] = svgEl('g', {}); if (animate) cap.classList.add('is-entering'); }
          if (cap._sig !== csig) { cap.innerHTML = capSVG(e, g.shape); cap._sig = csig; fitPills(cap); }
          cap.setAttribute('class', `cap c-${e.color || defColor(e.type)}${e.state ? ' is-' + e.state : ''}${cap.classList.contains('is-entering') ? ' is-entering' : ''}`);
          cap.style.transform = `translate(${r2(g.ax)}px, ${r2(g.ay)}px)`;
          cap.style.transitionDelay = node.style.transitionDelay;
          this.layers.caps.appendChild(cap);
          if (cap.classList.contains('is-entering')) requestAnimationFrame(() => requestAnimationFrame(() => cap.classList.remove('is-entering')));
        }
      }
      // tags
      for (const g of entries) {
        if (g.e.type !== 'tag') continue; const of = geo.G[g.e.of]; if (!of) continue;
        seenT.add(g.id);
        const [tx, ty] = tagPos(g.e, of);
        const sig = JSON.stringify([g.e, of.ax, of.ay]);
        let t = this.tagNodes[g.id];
        if (!t) { t = this.tagNodes[g.id] = svgEl('g', {}); if (animate) t.classList.add('is-entering'); }
        if (t._sig !== sig) {
          t.innerHTML = `<line class="tag-stem" x1="${r2(of.ax)}" y1="${r2(of.ay + of.shape.top + 4)}" x2="${r2(tx)}" y2="${r2(ty)}"/><circle class="tag-dot" cx="${r2(of.ax)}" cy="${r2(of.ay + of.shape.top + 4)}" r="3"/>` +
            `<g class="pill tag-pill${g.e.tone ? ' tone-' + g.e.tone : ''}" transform="translate(${r2(tx)} ${r2(ty)})"><rect/>${g.e.num ? `<circle class="tag-num-bg" r="9"/><text class="tag-num" text-anchor="middle" dominant-baseline="central">${esc(g.e.num)}</text>` : ''}<text class="tag-text" text-anchor="middle" dominant-baseline="central">${esc(g.e.text)}</text></g>`;
          t._sig = sig; this.layers.tags.appendChild(t); fitPills(t);
        }
        t.setAttribute('class', 'tag' + (t.classList.contains('is-entering') ? ' is-entering' : ''));
        if (t.classList.contains('is-entering')) requestAnimationFrame(() => requestAnimationFrame(() => t.classList.remove('is-entering')));
      }
      // wires
      for (const k of Object.values(geo.L)) {
        seenW.add(k.id);
        const sig = JSON.stringify([k.pts.map(p => p.map(r2)), k.l.dashed, k.l.color, k.l.label, k.l.anim]);
        let w = this.wireNodes[k.id];
        if (w && w._sig !== sig) { fadeOut(w, animate); w = null; }
        if (!w) {
          w = this.wireNodes[k.id] = svgEl('g', { class: `wire-g${k.l.dashed ? ' is-dashed' : ''}${k.l.anim ? ' is-anim' : ''}${k.l.color ? ' c-' + k.l.color + ' is-colored' : ''}${animate ? ' is-entering' : ''}` });
          const pts = k.pts.map(p => p.map(r2).join(',')).join(' ');
          w.innerHTML = `<polyline class="wire-under" points="${pts}"/><polyline class="wire" points="${pts}"/>` +
            (k.l.label ? (() => { const m = pointAt(k.pts, segLen(k.pts) / 2); return `<g class="pill wire-pill" transform="translate(${r2(m[0])} ${r2(m[1] - 1)})"><rect/><text text-anchor="middle" dominant-baseline="central">${esc(k.l.label)}</text></g>`; })() : '');
          w._sig = sig; this.layers.wires.appendChild(w); fitPills(w);
          if (animate) { w.style.transitionDelay = '250ms'; requestAnimationFrame(() => requestAnimationFrame(() => w.classList.remove('is-entering'))); }
        }
      }
      // remove what is gone
      for (const [id, n] of Object.entries(this.nodes)) if (!seenE.has(id) || (this.scenes[i].ents[id] || {}).type === 'tag') { fadeOut(n, animate); delete this.nodes[id]; }
      for (const [id, n] of Object.entries(this.capNodes)) if (!seenC.has(id)) { fadeOut(n, animate); delete this.capNodes[id]; }
      for (const [id, n] of Object.entries(this.tagNodes)) if (!seenT.has(id)) { fadeOut(n, animate); delete this.tagNodes[id]; }
      for (const [id, n] of Object.entries(this.wireNodes)) if (!seenW.has(id)) { fadeOut(n, animate); delete this.wireNodes[id]; }
      // flows
      this.layers.fx.innerHTML = '';
      this.flows = (sc.flows || []).map(f => this.compileFlow(f, sc, geo)).filter(Boolean);
      this.flowT0 = this.clock + (animate ? 0.55 : 0);
      if (!animate) requestAnimationFrame(() => this.svg.classList.remove('no-anim'));
      this.draw();
      if (!this.running) { this.running = true; this.last = performance.now(); requestAnimationFrame(this.tick); }
    }

    compileFlow(f, sc, geo) {
      if (!Array.isArray(f.path) || f.path.some(id => !geo.G[id])) return null;
      const pts = flowPath(sc, geo, f.path).map(p => [p[0], p[1] - 9]);
      const len = segLen(pts), speed = f.speed || 230, go = len / speed;
      const back = f.back ? { ...f.back } : null;
      const hold = f.hold ?? (back ? 0.45 : 0.25);
      const count = f.count || 1, gap = f.gap ?? 0.35;
      const busy = go + hold + (back ? go + 0.25 : 0) + (count - 1) * gap;
      const every = Math.max(f.every || 0, busy + 0.8);
      const mk = (kind, label) => {
        const g = svgEl('g', { class: 'packet' + (label ? '' : ' is-dot') }); g.style.setProperty('--k', KIND[kind] || KIND.req);
        g.innerHTML = label ? `<rect/><text text-anchor="middle" dominant-baseline="central">${esc(label)}</text>` : '<circle r="5.5"/>';
        g.style.display = 'none'; this.layers.fx.appendChild(g); if (label) fitPills(g, true); return g; };
      const packets = [];
      for (let i = 0; i < count; i++) {
        const lab = Array.isArray(f.labels) ? f.labels[i % f.labels.length] : f.label;
        packets.push({ go: mk(f.kind || 'req', lab), back: back ? mk(back.kind || 'res', back.label) : null, arrived: false });
      }
      return { f, pts, len, go, hold, back, count, gap, every, delay: f.delay || 0, packets, end: f.path[f.path.length - 1], start: f.path[0], drop: !!f.drop };
    }

    tick(now) {
      const dt = Math.min(0.1, (now - this.last) / 1000); this.last = now;
      if (this.motion && !this.paused) this.clock += dt;
      this.draw();
      if (this.host.isConnected) requestAnimationFrame(this.tick); else this.running = false;
    }

    draw() {
      for (const fl of this.flows) {
        const t = this.clock - this.flowT0 - fl.delay;
        const local = t < 0 ? -1 : (fl.f.once ? t : t % fl.every);
        fl.packets.forEach((pk, i) => {
          const ti = local - i * fl.gap;
          let p = null, q = null, fade = 1;
          if (!this.motion) { p = pointAt(fl.pts, fl.len * 0.55); }
          else if (ti >= 0 && ti < fl.go) p = pointAt(fl.pts, ti * fl.len / fl.go);
          else if (ti >= fl.go && ti < fl.go + fl.hold) { p = fl.pts[fl.pts.length - 1]; if (fl.drop) fade = 1 - (ti - fl.go) / fl.hold; }
          else if (fl.back && ti >= fl.go + fl.hold && ti < fl.go * 2 + fl.hold) q = pointAt(fl.pts, fl.len - (ti - fl.go - fl.hold) * fl.len / fl.go);
          if (ti >= fl.go && !pk.arrived) { pk.arrived = true; this.ping(fl.end, fl.drop ? 'bad' : ''); }
          if (ti < fl.go && pk.arrived) pk.arrived = false;
          show(pk.go, p, fade); if (pk.back) show(pk.back, q, 1);
        });
      }
    }

    ping(id, tone) {
      const n = this.nodes[id]; if (!n) return;
      n.classList.remove('is-ping', 'is-ping-bad'); void n.getBBox?.();
      n.classList.add(tone === 'bad' ? 'is-ping-bad' : 'is-ping');
      clearTimeout(n._pt); n._pt = setTimeout(() => n.classList.remove('is-ping', 'is-ping-bad'), 500);
    }

    setPaused(p) { this.paused = p; }
  }

  function show(g, p, fade) {
    if (!p) { if (g.style.display !== 'none') g.style.display = 'none'; return; }
    g.style.display = ''; g.setAttribute('transform', `translate(${r2(p[0])} ${r2(p[1])})`); g.style.opacity = fade;
  }
  function svgEl(tag, attrs) { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); return n; }
  function fadeOut(n, animate) {
    if (!animate) { n.remove(); return; }
    n.style.transitionDelay = '0ms'; n.classList.add('is-leaving'); setTimeout(() => n.remove(), 380);
  }
  function defColor(type) { return { pad: 'sand', zone: 'sand', box: 'accent', server: 'slate', db: 'blue', cache: 'red', queue: 'sand', chip: 'ink', stack: 'yellow', laptop: 'slate', phone: 'ink', user: 'blue', card: 'white', cloud: 'white', meter: 'green', note: 'ink' }[type] || 'accent'; }
  function capSVG(e, shape) {
    let s = shape.label || '';
    if (e.label && e.type !== 'pad' && e.type !== 'zone' && e.type !== 'note') {
      const y = shape.box[3] + 18;
      s += `<g class="pill cap-pill" transform="translate(0 ${r2(y)})"><rect/><text class="cap-label" text-anchor="middle" dominant-baseline="central"${e.sub ? ' y="-8"' : ''}>${esc(e.label)}</text>${e.sub ? `<text class="cap-sub" text-anchor="middle" dominant-baseline="central" y="9">${esc(e.sub)}</text>` : ''}</g>`;
    }
    if (e.badge != null && e.badge !== '') {
      const y = shape.top - 16;
      s += `<g class="pill badge${e.state ? ' is-' + e.state : ''}" transform="translate(0 ${r2(y)})"><rect/><text text-anchor="middle" dominant-baseline="central">${esc(e.badge)}</text></g>`;
    }
    return s;
  }
  // size the rounded rect behind each pill's text
  function fitPills(root, tight) {
    [...(root.matches && root.matches('.pill, .packet') ? [root] : []), ...root.querySelectorAll('.pill, .packet')].forEach(p => {
      const rect = p.querySelector(':scope > rect'); if (!rect) return;
      const texts = p.querySelectorAll(':scope > text'); if (!texts.length) return;
      let w = 0, h = 0;
      texts.forEach(t => { let bw = 0; try { bw = t.getComputedTextLength(); } catch (_) {} if (!bw) bw = t.textContent.length * 6.8; w = Math.max(w, bw); });
      h = texts.length > 1 ? 38 : (p.classList.contains('tag-pill') ? 26 : p.classList.contains('packet') ? 21 : 24);
      const num = p.querySelector('.tag-num-bg');
      const padX = tight ? 8 : 11, extra = num ? 22 : 0;
      const W = w + padX * 2 + extra;
      rect.setAttribute('x', r2(-W / 2)); rect.setAttribute('y', r2(-h / 2)); rect.setAttribute('width', r2(W)); rect.setAttribute('height', h); rect.setAttribute('rx', r2(Math.min(h / 2, 11)));
      if (num) { num.setAttribute('cx', r2(-W / 2 + 13)); p.querySelector('.tag-num').setAttribute('x', r2(-W / 2 + 13)); p.querySelector('.tag-text').setAttribute('x', r2(extra / 2)); }
    });
  }

  global.Iso = { Stage, resolveScenes, validate, layout, bounds, iso, fromScreen, TYPES, COLORS, KINDS: Object.keys(KIND), ICONS: Object.keys(ICONS), ICON_PATHS: ICONS, icon };
})(window);
