// Six moving line pieces for "What you will get". Drawn live on a canvas, nothing to download.
// Used by index.html (canvas data-art). Same grammar everywhere: many fine ink lines are the situation, the one orange element is what the book is about.
(function () {
  var TAU = Math.PI * 2;
  function rnd(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function gauss(r) { return (r() + r() + r() + r() - 2) / 1.2; }
  var PAL = { light: { i: '17,17,17', o: '245,113,6', o2: '255,179,107', bg: '#FFFFFF', wa: 'rgba(255,255,255,.72)', w0: 'rgba(255,255,255,0)' }, dark: { i: '246,240,234', o: '255,122,20', o2: '255,190,125', bg: '#141210', wa: 'rgba(20,18,16,.72)', w0: 'rgba(20,18,16,0)' } };

  // moves m.px/py towards x,y like something with mass: slow to start, slightly late, settles softly
  function follow(m, x, y) { if (m.px === undefined || m.snap) { m.px = x; m.py = y; m.vx = m.vy = 0; return; } var dt = m.dt || 0, K = m.K || 34, D = m.D || 10.2, n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; for (var i = 0; i < n; i++) { m.vx += ((x - m.px) * K - m.vx * D) * h; m.vy += ((y - m.py) * K - m.vy * D) * h; m.px += m.vx * h; m.py += m.vy * h; } }

  PAL.orange = { i: '17,17,17', o: '17,17,17', o2: '92,78,66', bg: '#F57106', wa: 'rgba(245,113,6,.7)', w0: 'rgba(245,113,6,0)' };
  function hov(m) { var dt = m.dt || 0; if (m.s === undefined) { m.s = 0; m.hx = m.hy = 0; } if (m.on) { if (m.s < .02) { m.hx = m.x; m.hy = m.y; } var q = 1 - Math.exp(-dt * 9); m.hx += (m.x - m.hx) * q; m.hy += (m.y - m.hy) * q; } m.s += ((m.on ? 1 : 0) - m.s) * (1 - Math.exp(-dt * (m.on ? 5 : 2.6))); if (m.s < .001) m.s = 0; return m.s; }

  var A = {};
  // 1 · desire path: people leave the planned route (dashes) and wear their own into the ground
  A.field = (function () { var r = rnd(11), T = [];
    for (var i = 0; i < 64; i++) T.push({ o: gauss(r), a: r() * 6, b: (r() - .5) * .12, c: (r() - .5) * .1, d: i / 64 * 8 + r() * .5 });
    return function (g, w, h, t, p, mo) { var hs = hov(mo), C = 17; if (mo.off === undefined) { mo.off = 0; mo.hl = []; mo.sel = -1; } if (hs && mo.on && (t - mo.off) % C > 15.3) mo.off += mo.dt || 0; var u = (t - mo.off) % C, out = 1 - ease((u - 15.6) / 1.3), x0 = w * .09, x1 = w * .91, y0 = h * .74, y1 = h * .27, s = Math.min(w / 460, h / 330), gx = 26 * s, k, i, n;
      g.fillStyle = 'rgba(' + p.i + ',.2)'; for (var yy = h * .5 % gx; yy < h; yy += gx) for (var xx = w * .5 % gx; xx < w; xx += gx) g.fillRect(xx - .6 * s, yy - .6 * s, 1.3 * s, 1.3 * s);
      g.setLineDash([5 * s, 6 * s]); g.lineWidth = 1.5 * s; g.strokeStyle = 'rgba(' + p.i + ',.6)'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, y1); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]);
      function P(q, v) { var m = v * v * (3 - 2 * v), e = Math.sin(Math.PI * v); var X = x0 + (x1 - x0) * v, Y = y0 + (y1 - y0) * m + (q.o * .115 * e + q.b * Math.sin(v * 7 + q.a) * e + q.c * Math.sin(v * 13 + q.a * 2) * e) * h; return [X, Y]; }
      var vx = Math.max(.04, Math.min(.96, (mo.hx - x0) / (x1 - x0))), bd = 1e9, bi = -1; if (hs && mo.on) { for (i = 0; i < T.length; i++) { if ((u - T[i].d) / 4.2 < vx + .02) continue; var dd = Math.abs(P(T[i], vx)[1] - mo.hy) - (i === mo.sel ? 5 * s : 0); if (dd < bd) { bd = dd; bi = i; } } if (bi !== mo.sel) { mo.sel = bi; mo.t0 = t; } }
      for (i = 0; i < T.length; i++) { var q = T[i], v = (u - q.d) / 4.2; if (v <= 0) continue; if (v > 1) v = 1; n = Math.max(2, Math.ceil(v * 44));
        var H = mo.hl[i] || 0, to = i === mo.sel && mo.on ? 1 : 0; H += (to - H) * (1 - Math.exp(-(mo.dt || 0) * (to ? 14 : 6))); mo.hl[i] = H; g.strokeStyle = 'rgba(' + p.i + ',' + (.3 * (1 - .5 * hs) + .7 * H) * out + ')'; g.lineWidth = (.85 + 1.35 * H) * s; g.beginPath(); for (k = 0; k <= n; k++) { var z = P(q, v * k / n); k ? g.lineTo(z[0], z[1]) : g.moveTo(z[0], z[1]); } g.stroke();
        if (v < 1) { z = P(q, v); g.fillStyle = 'rgba(' + p.i + ',' + out + ')'; g.beginPath(); g.arc(z[0], z[1], 2.3 * s, 0, TAU); g.fill(); } }
      var c = ease((u - 5) / 5.5), M = { o: 0, a: 0, b: .03, c: 0 }; if (c > 0) { g.lineCap = 'round'; [[11, .13], [6.5, .3], [3.2, 1]].forEach(function (L) { g.strokeStyle = 'rgba(' + p.o + ',' + L[1] * out + ')'; g.lineWidth = L[0] * s * (.35 + .65 * c); g.beginPath(); for (k = 0; k <= 60; k++) { z = P(M, c * k / 60); k ? g.lineTo(z[0], z[1]) : g.moveTo(z[0], z[1]); } g.stroke(); }); }
      if (hs && mo.sel >= 0) { z = P(T[mo.sel], vx); if (!mo.rs || hs < .06) { mo.rx = z[0]; mo.ry = z[1]; } mo.rs = 1; k = 1 - Math.exp(-(mo.dt || 0) * 16); mo.rx += (z[0] - mo.rx) * k; mo.ry += (z[1] - mo.ry) * k; z = P(T[mo.sel], Math.min(1, ((t - mo.t0) / 2.6) % 1.25)); g.fillStyle = 'rgba(' + p.i + ',' + hs * out + ')'; g.beginPath(); g.arc(z[0], z[1], 4.2 * s, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(' + p.i + ',' + hs * out + ')'; g.lineWidth = 1.6 * s; g.beginPath(); g.arc(mo.rx, mo.ry, 11 * s, 0, TAU); g.stroke(); }
      [[x0, y0], [x1, y1]].forEach(function (e, j) { g.fillStyle = p.bg; g.strokeStyle = j ? 'rgb(' + p.o + ')' : 'rgb(' + p.i + ')'; g.lineWidth = 2 * s; g.beginPath(); g.arc(e[0], e[1], 7 * s, 0, TAU); g.fill(); g.stroke(); }); }; })();

  // 3 · nine gates, each one narrower: most ideas end early and cheaply, one gets through
  A.test = (function () { var r = rnd(5), T = []; for (var i = 0; i < 74; i++) { var o = (i / 73 * 2 - 1); T.push({ o: o + (r() - .5) * .02, a: r() * 6, v: .5 + r() * .7, d: r() }); } var hero = 40; T[hero].o = .035;
    return function (g, w, h, t, p, mo) { var hs = hov(mo), s = Math.min(w / 460, h / 330), G = 9, cy = h * .5, R = h * .4, X = function (k) { return w * (.17 + .078 * k); }, ap = function (k) { return R * Math.pow(1 - k / 8.6, 1.15) + R * .075; }, k, i;
      function gate(k, front) { g.strokeStyle = 'rgba(' + p.i + ',' + (front ? .95 : .38) + ')'; g.lineWidth = (front ? 1.5 : 1) * s; g.beginPath(); var gl = hs * Math.exp(-Math.pow((mo.hx - X(k)) / (w * .05), 2)), AP = ap(k) + gl * 11 * s; g.ellipse(X(k), cy, 9 * s + AP * .075 + gl * 3 * s, AP, 0, front ? Math.PI / 2 : -Math.PI / 2, front ? Math.PI * 1.5 : Math.PI / 2); g.stroke(); if (gl > .04) { g.strokeStyle = 'rgba(' + p.o + ',' + gl * (front ? 1 : .5) + ')'; g.lineWidth = (front ? 2.4 : 1.4) * s; g.stroke(); } }
      for (k = 0; k < G; k++) gate(k, false);
      function Y(q, x) { var f = x / w, y = cy + q.o * R * 1.06 * (1 - .1 * f) + Math.sin(f * 5 + t * q.v + q.a) * 2.6 * s; if (hs) { var a = x - mo.hx, b = y - mo.hy; y += hs * 15 * s * b / (Math.abs(b) + 7 * s) * Math.exp(-(a * a) / (2600 * s * s) - b * b / (1500 * s * s)); } return y; }
      for (i = 0; i < T.length; i++) { var q = T[i], hit = 99, me = i === hero; for (k = 0; k < G && !me; k++) if (Math.abs(q.o) * R * 1.02 > ap(k)) { hit = k; break; } if (!me && hit === 99) hit = 8;
        var xf = me ? w * .955 : X(hit), lm = w * Math.max(0, (mo.it - (me ? .3 : .15 + q.d * .7)) / 2.3); if (!lm) continue; var xe = Math.min(xf, lm), n = Math.max(6, Math.round(xe / w * 34)), z; g.beginPath(); for (k = 0; k <= n; k++) { z = xe * k / n; k ? g.lineTo(z, Y(q, z)) : g.moveTo(z, Y(q, z)); }
        if (me) { g.strokeStyle = 'rgba(' + p.o + ',.18)'; g.lineWidth = 9 * s; g.stroke(); g.strokeStyle = 'rgb(' + p.o + ')'; g.lineWidth = 2.8 * s; g.stroke(); } else { g.strokeStyle = 'rgba(' + p.i + ',.36)'; g.lineWidth = .8 * s; g.stroke();
          g.fillStyle = 'rgba(' + p.i + ',.85)'; g.beginPath(); g.arc(xe, Y(q, xe), 1.7 * s, 0, TAU); g.fill(); }
        var f = (t * .11 * q.v + q.d) % 1, px = f * w; if (px < xe) { g.fillStyle = me ? 'rgb(' + p.o + ')' : 'rgba(' + p.i + ',.9)'; g.beginPath(); g.arc(px, Y(q, px), (me ? 4 : 1.5) * s, 0, TAU); g.fill(); }
        else if (!me && xe === xf && px < xe + 26 * s) { var fa = 1 - (px - xe) / (26 * s); g.strokeStyle = 'rgba(' + p.i + ',' + .7 * fa + ')'; g.lineWidth = s; g.beginPath(); g.arc(xe, Y(q, xe), (1 - fa) * 8 * s, 0, TAU); g.stroke(); } }
      for (k = 0; k < G; k++) gate(k, true);
      var hx = Math.min(.955, Math.max(0, (mo.it - .3) / 2.3)) * w; if (hx) { g.fillStyle = 'rgb(' + p.o + ')'; g.beginPath(); g.arc(hx, Y(T[hero], hx), (6.5 + Math.sin(t * 2.4)) * s, 0, TAU); g.fill(); } }; })();

  // 4 · sounding the depth: a small part shows, the rest is measured slice by slice
  A.cost = function (g, w, h, t, p, mo) { var SH = g.canvas.hasAttribute('data-shades') && ['249,211,176', '248,182,127', '247,151,72', '245,113,6'], sh,  hs = hov(mo), s = Math.min(w / 440, h / 460), cx = w * .5, wl = h * .285, rot = t * .22, N = 48, i, k, ping = (t * .2) % 1.35, dt = mo.dt || 0;
    if (mo.ra === undefined) { mo.ra = mo.rv = 0; } if (mo.on && mo.lx !== undefined && dt) mo.rv += Math.max(-2, Math.min(2, (mo.hx - mo.lx) * .011)); mo.lx = mo.on ? mo.hx : undefined; mo.rv *= Math.exp(-dt * 1.9); mo.ra += mo.rv * dt; rot += mo.ra;
    var deep = Math.max(0, Math.min(1, (mo.hy - wl) / (h * .635))), rv = (mo.it - .4) / 2.4, fa;
    function rad(d) { return d < 0 ? 62 * Math.pow(1 + d, .9) * s : (72 + 74 * Math.sin(Math.min(1, d * 1.08 + .04) * Math.PI * .94) - 26 * d * d) * s * (1 - Math.pow(d, 9)); }
    function water(a0, a1, f) { for (var m = 1; m < 8; m++) { var rp = (m + (t * .3) % 1) * 32 * s + 40 * s; g.strokeStyle = 'rgba(' + p.i + ',' + f * (1 - m / 8.6) * Math.min(1, m - 1 + (t * .3) % 1) + ')'; g.lineWidth = (f > .4 ? 1.15 : .8) * s; g.beginPath(); g.ellipse(cx, wl, rp, rp * .2, 0, a0, a1); g.stroke(); } }
    water(Math.PI, TAU, .3);
    for (i = N; i >= -15; i--) { if (i === -1) { var wg = g.createRadialGradient(cx, wl, 60 * s, cx, wl, 250 * s); wg.addColorStop(0, SH ? 'rgba(20,18,16,.5)' : p.wa); wg.addColorStop(1, p.w0); g.fillStyle = wg; g.beginPath(); g.ellipse(cx, wl, 250 * s, 50 * s, 0, 0, TAU); g.fill(); water(0, Math.PI, .75); } var up = i < 0, d = up ? i / 15 : i / N, y = up ? wl + d * 62 * s : wl + d * h * .635, R = rad(d); fa = up ? 1 : Math.max(0, Math.min(1, (rv - d) * 14)); if (!fa) continue; var lit = up ? 0 : Math.max((1 - hs) * Math.max(0, 1 - Math.abs(d - ping) * 7), hs * Math.max(0, 1 - Math.abs(d - deep) * 6) * 1.35, rv < 1.2 ? 1 - Math.abs(rv - d) * 9 : 0);
      g.beginPath(); for (k = 0; k <= 52; k++) { var a = k / 52 * TAU, q = a + rot, f = 1 + .13 * Math.sin(q * 3 + d * 3.1) + .075 * Math.sin(q * 5 - d * 6) + .04 * Math.sin(q * 11 + d * 13), X = cx + Math.cos(a) * R * f, Y = y + Math.sin(a) * R * f * .17; k ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath();
      if (up) { g.fillStyle = p.bg; g.fill(); g.strokeStyle = 'rgba(' + p.i + ',.92)'; g.lineWidth = 1.05 * s; } else { g.fillStyle = p.bg; g.globalAlpha = .55 * fa; g.fill(); g.globalAlpha = fa; sh = SH && SH[Math.min(3, Math.floor(d * 4))]; if (SH) { if (i === 12 || i === 24 || i === 36) { g.globalAlpha = 1; continue; } g.fillStyle = 'rgba(' + sh + ',.17)'; g.fill(); } g.strokeStyle = 'rgba(' + (sh || p.o) + ',' + (SH ? Math.min(1, i % 12 === 1 || i % 12 === 11 ? 1 : .74 + .3 * lit) : .34 + .3 * d + .5 * lit) + ')'; g.lineWidth = (SH ? 1.05 : .9) * s + (SH ? .9 : 1.5) * lit * s; } g.stroke(); g.globalAlpha = 1; }
    };

  // 6 · twenty-four straight lines, bent by something that sits between you and the facts
  A.bias = function (g, w, h, t, p, m) { var s = Math.min(w / 460, h / 330), R = 44 * s, cx = w * (.5 + .27 * Math.sin(t * .31)), cy = h * (.5 + .2 * Math.sin(t * .47 + 1)), N = 24, i, k;
    follow(m, m.on ? m.x : cx, m.on ? m.y : cy); cx = m.px; cy = m.py;
    var bdt = m.dt || 0, op = 1; if (m.bn === undefined) { m.bn = 6; m.bt = -1; } if (!m.snap) { m.bn -= bdt; if (m.bn <= 0 && m.bt < 0) { m.bt = 0; m.bn = Math.random() < .1 ? .42 : 9 + Math.random() * 9; } if (m.bt >= 0) { m.bt += bdt; op = m.bt < .11 ? 1 - ease(m.bt / .11) : m.bt < .15 ? 0 : ease((m.bt - .15) / .23); if (m.bt > .38) { m.bt = -1; op = 1; } } } op = Math.min(op, ease((m.it - .35) / .8));
    var up = [], lo = [];   // the two lids: the innermost line above and below the ball
    function lid(z, k, y0, d) { return op === 1 ? y0 + z : y0 + z * op + (1 - op) * R * .42 * E[k] * Math.exp(-d * d / (R * R * 3.6)); }   // closed, the lines rest in a soft curve
    var M = 56, S = M + 1, key = Math.round(w) + 'x' + Math.round(h), st = m.st, fresh = !st || st.key !== key || m.snap, dt = m.dt || 0;
    if (!st || st.key !== key) st = m.st = { key: key, z: new Float32Array(N * S), v: new Float32Array(N * S), gz: new Float32Array(N * S), gv: new Float32Array(N * S), T: new Float32Array(S), F: new Float32Array(S), side: [], ga: new Float32Array(N) };
    var T = st.T, F = st.F, E = [], sub = Math.max(1, Math.ceil(dt / .007)), H = dt / sub, n; for (k = 0; k <= M; k++) { var dx = k / M * w - cx; E.push(Math.exp(-dx * dx / (R * R * 5.2))); }
    // where line i rests on side sd of the ball (T), and the closest it may ever come to the ball (F)
    function shape(d, sd, y0) { for (var k = 0; k <= M; k++) { if (sd * d >= 0) { var o = Math.sqrt(d * d + R * R * 1.75 * E[k]); T[k] = cy + sd * o - y0; F[k] = cy + sd * o * .87 - y0; } else F[k] = T[k] = (cy + sd * R * 1.323 - y0) * Math.sqrt(E[k]); } }
    // a string: the ball pushes it at once, but when the ball leaves it eases back with one soft swing, and it can never enter the ball
    function pull(z, v, o, sd) { for (var n = 0; n < sub; n++) for (var k = 0; k <= M; k++) { var a = o + k, l = k ? z[a - 1] : z[a], r = k < M ? z[a + 1] : z[a]; v[a] += ((T[k] - z[a]) * 62 + (l + r - 2 * z[a]) * 260 - v[a] * 11.4) * H; z[a] += v[a] * H; if (sd * (z[a] - F[k]) < 0) { z[a] = F[k]; if (sd * v[a] < 0) v[a] = 0; } } }
    function line(z, o, y0, d, al) { if (al < .01) return; g.beginPath(); for (var k = 0; k <= M; k++) { var x = k / M * w, y = lid(z[o + k], k, y0, d); if (!k) g.moveTo(x, y); else { var xp = (k - 1) / M * w, yp = lid(z[o + k - 1], k - 1, y0, d); g.quadraticCurveTo(xp, yp, (xp + x) / 2, (yp + y) / 2); if (k === M) g.lineTo(x, y); } }
      var c = Math.max(0, 1 - Math.abs(d) / (R * 3.2)); g.strokeStyle = 'rgba(' + p.i + ',' + (.34 + .56 * c) * al + ')'; g.lineWidth = (.95 + .75 * c) * s; g.stroke(); }
    for (i = 0; i < N; i++) { var y0 = h * (.055 + .89 * i / (N - 1)), d = y0 - cy, sd = st.side[i], o = i * S;
      if (fresh || !sd) { st.side[i] = sd = d < 0 ? -1 : 1; st.ga[i] = 0; shape(d, sd, y0); for (k = 0; k <= M; k++) { st.z[o + k] = T[k]; st.v[o + k] = 0; } }
      // the ball has passed: the line is not dragged through it. It fades out in front while its twin fades in behind and swings home
      else if (sd * d < -R * .1) { for (k = 0; k <= M; k++) { st.gz[o + k] = st.z[o + k]; st.gv[o + k] = st.v[o + k]; } st.ga[i] = 1; st.side[i] = sd = -sd; shape(d, sd, y0); for (k = 0; k <= M; k++) { st.z[o + k] = T[k]; st.v[o + k] = 0; } }
      if (st.ga[i] > 0) { st.ga[i] = Math.max(0, st.ga[i] - dt / .2); shape(d, -sd, y0); pull(st.gz, st.gv, o, -sd); line(st.gz, o, y0, d, ease(st.ga[i])); }
      shape(d, sd, y0); if (!fresh) pull(st.z, st.v, o, sd); line(st.z, o, y0, d, 1 - ease(st.ga[i]));
      if (op < 1) for (k = 0; k <= M; k++) { var ly = lid(st.z[o + k], k, y0, d); if (sd < 0) up[k] = Math.max(up[k] === undefined ? -1e4 : up[k], ly); else lo[k] = Math.min(lo[k] === undefined ? 1e4 : lo[k], ly); } }
    if (op < 1) { g.save(); g.beginPath(); for (k = 0; k <= M; k++) { var a0 = up[k] === undefined ? 0 : up[k], b0 = lo[k] === undefined ? h : lo[k], mid = (a0 + b0) / 2; up[k] = mid + (a0 - mid) * op; lo[k] = mid + (b0 - mid) * op; k ? g.lineTo(k / M * w, up[k]) : g.moveTo(0, up[k]); } for (k = M; k >= 0; k--) g.lineTo(k / M * w, lo[k]); g.closePath(); g.clip(); }
    var q = g.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R); q.addColorStop(0, 'rgb(' + p.o2 + ')'); q.addColorStop(.55, 'rgb(' + p.o + ')'); q.addColorStop(1, 'rgb(' + p.o + ')'); g.fillStyle = q; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill(); if (op < 1) g.restore(); };

  // 5b · nine eddies: the energy goes in and circles; only the path that knows them gets across
  A.eddies = (function () { var c = {};
    function build(w, h) { var a = w / h, r = rnd(21), V = [[.16, .3], [.2, .76], [.36, .52], [.45, .16], [.5, .85], [.62, .44], [.72, .76], [.78, .2], [.9, .54]].map(function (v, i) { return { x: v[0] * a, y: v[1], s: i % 2 ? 1 : -1, r: .085 + (i * 7 % 5) * .012 }; });
      function f(x, y) { var u = .19, v = 0; V.forEach(function (q) { var dx = x - q.x, dy = y - q.y, d = dx * dx + dy * dy, k = q.s * .62 * q.r / (.0016 + d) * .11 * Math.exp(-d / (q.r * q.r * 5)) * 1.5; u += -dy * k * 4.4; v += dx * k * 4.4; }); return [u, v]; }
      function run(x, y, n, dt) { var P = [[x, y]]; for (var i = 0; i < n; i++) { var k = f(x, y), m = f(x + k[0] * dt / 2, y + k[1] * dt / 2); x += m[0] * dt; y += m[1] * dt; if (x > a + .05 || x < -.06 || y < -.2 || y > 1.2) break; P.push([x, y]); } return P; }
      var S = [], i, j; for (i = 0; i < 64; i++) S.push({ p: run(-.05, (i + .5) / 64 * 1.1 - .05, 900, .02), d: r(), e: 0 });
      V.forEach(function (q) { for (j = 0; j < 9; j++) { var an = r() * TAU, R = q.r * (.14 + j * .115); S.push({ p: run(q.x + Math.cos(an) * R, q.y + Math.sin(an) * R, 150 + j * 26, .02), d: r(), e: 1 }); } });
      // the way through: a ball carried by the same current. Every step takes the same time, so it speeds up where a swirl
      // pulls it round and slows where the water is calm. Past the first big swirl a light pull leads it back to the middle.
      var O = null, bs = 1e9, m, i0, g0;
      function ride(y, G) { var x = -.05, P = [[x, y]], lo = y, hi = y, back = 0, core = 9, vy = 0, y3 = 0, y6 = 1, y9 = 0; for (var n = 0; n < 900 && x < a * .955; n++) { var k = f(x, y), z = f(x + k[0] * .01, y + k[1] * .01), past = Math.max(0, Math.min(1, (x / a - .47) / .16)); vy += ((.47 - y) * G * past - vy) * .06; var ex = Math.max(0, Math.min(1, (x / a - .6) / .1)) * .62, dx = z[0] * (1 - ex) + .3 * ex, dy = (z[1] + vy) * (1 - ex) + ((x < a * .93 ? .7 : .665) - y) * 2.6 * ex, sp = Math.hypot(dx, dy) || 1e-6, mn = sp < .2 ? .2 / sp : 1; x += dx * mn * .02; y += dy * mn * .02; if (x < .36 * a) y3 = y; if (x < .62 * a) y6 = y; if (x < .9 * a) y9 = y; if (dx < .06) back++; for (m = 0; m < V.length; m++) core = Math.min(core, Math.hypot(x - V[m].x, y - V[m].y)); lo = Math.min(lo, y); hi = Math.max(hi, y); if (y < .06 || y > .94) return null; P.push([x, y]); }
        return x < a * .955 ? null : { P: P, sc: (y3 > .54 ? 0 : 3) + (y6 < .42 ? 0 : 3) + (y9 > .63 ? 0 : 3 + (.63 - y9) * 9) + Math.abs(y - .67) * 1.2 + Math.max(0, .28 - lo) * 4 + back * .12 + P.length / 1600 + Math.max(0, .05 - core) * 30 }; }
      for (i0 = 0; i0 < 40; i0++) for (g0 = 0; g0 < 3; g0++) { var T = ride(.3 + i0 / 39 * .36, [.2, .5, .9][g0]); if (T && T.sc < bs) { bs = T.sc; O = T.P; } }
      if (!O) O = run(-.05, .5, 600, .02);
      for (m = 0; m < 3; m++) { var RR = Math.round(O.length * .042), Z = O; O = Z.map(function (q, n) { var x = 0, y = 0, c = 0, rr = Math.min(RR, n, Z.length - 1 - n); for (var e = -rr; e <= rr; e++) { x += Z[n + e][0]; y += Z[n + e][1]; c++; } return [x / c, y / c]; }); }
      return { S: S, o: O, V: V }; }
    return function (g, w, h, t, p) { var key = Math.round(w) + 'x' + Math.round(h), B = c[key], s = Math.min(w / 460, h / 330), k;
      if (!B) { B = c[key] = build(w, h); B.S.forEach(function (q) { if (!q.e) q.p = q.p.filter(function (_, m) { return m % 3 === 0; }); }); }
      function at(P, u) { var a = u | 0, f = u - a, A0 = P[a], B0 = P[Math.min(P.length - 1, a + 1)]; return [(A0[0] + (B0[0] - A0[0]) * f) * h, (A0[1] + (B0[1] - A0[1]) * f) * h]; }
      function path(P, a, b) { a = Math.max(0, a); b = Math.min(P.length - 1, b); if (b <= a) return; var z = at(P, a); g.moveTo(z[0], z[1]); for (var m = (a | 0) + 1; m < b; m++) g.lineTo(P[m][0] * h, P[m][1] * h); z = at(P, b); g.lineTo(z[0], z[1]); }
      var K = g.canvas.width + p.bg; if (B.key !== K) { var o = B.still = document.createElement('canvas'), G = g; o.width = g.canvas.width; o.height = g.canvas.height; g = o.getContext('2d'); g.scale(o.width / w, o.height / h); g.lineWidth = .7 * s; g.strokeStyle = 'rgba(' + p.i + ',.18)'; B.S.forEach(function (q) { g.beginPath(); path(q.p, 0, 1e6); g.stroke(); }); g = G; B.key = K; }
      g.drawImage(B.still, 0, 0, w, h); g.lineCap = 'round';
      [0, 1].forEach(function (e) { g.strokeStyle = 'rgba(' + p.i + ',' + (e ? .8 : .5) + ')'; g.lineWidth = (e ? 1.2 : 1) * s; g.beginPath(); B.S.forEach(function (q) { if (q.e !== e) return; var n = q.p.length, L = e ? 34 : 11, u = (t * (e ? 9 : 4.6) + q.d * (n + L)) % (n + L); path(q.p, u - L, u); }); g.stroke(); });
      var O = B.o, n = O.length, go = n - 1, v = 58, d1 = go * .84, t1 = d1 / v, t2 = 3 * (go - d1) / v, C = t1 + t2 + 3.6, u = t % C, al = 1 - ease((u - t1 - t2 - 1.6) / 1.3), qq = Math.min(1, (u - t1) / t2);
      u = u < t1 ? u * v : d1 + (go - d1) * (1 - Math.pow(1 - qq, 3));   // the last stretch: same speed at first, then it runs out like something heavy
      [[10, .16], [3, 1]].forEach(function (z) { g.strokeStyle = 'rgba(' + p.o + ',' + z[1] * al + ')'; g.lineWidth = z[0] * s; g.beginPath(); path(O, 0, Math.min(u, n - 1)); g.stroke(); }); var q0 = Math.min(n - 1, u), q1 = Math.floor(q0), q2 = Math.min(n - 1, q1 + 1), qf = q0 - q1; k = [O[q1][0] + (O[q2][0] - O[q1][0]) * qf, O[q1][1] + (O[q2][1] - O[q1][1]) * qf]; g.fillStyle = 'rgba(' + p.o + ',' + al + ')'; g.beginPath(); g.arc(k[0] * h, k[1] * h, 6 * s, 0, TAU); g.fill(); }; })();

  // 2c · the pain-gain balance: one pain of changing on the left, and it takes nine gains to lift it
  A.balance = (function () { var r = 12.2, PR = 64, FULL = 12, SLOT = [[0, 0], [1, 0], [-1, 0], [2, 0], [-2, 0], [-.5, 1], [.5, 1], [1.5, 1], [-1.5, 1], [0, 2], [1, 2], [-1, 2]].map(function (q) { return [q[0] * r * 2.01, r * .9 + q[1] * r * 1.75]; });
    function aim(n) { return n < 9 ? .3 * (1 - n / 9) : -(n - 9) * .052; }   // nine gains make it level, every further one tips it
    // real little spheres: they fall, stack, roll when the cursor pushes them, and only what lies in the pan counts
    function sim(b, dt, top, cur) { var n = Math.max(1, Math.ceil(dt / .004)), H = dt / n, B = b.B, i, j, k, m; if (!dt) return;
      var live = B.filter(function (q) { return !q.lost; }), calm = live.length >= FULL && live.every(function (q) { return q.hit; }); b.wait -= dt;
      if (b.out) { b.al -= dt / .9; if (b.al <= 0) { b.B = B = []; b.out = false; b.al = 1; b.wait = 1.9; } }
      else if (calm) { if (!cur) b.hold += dt; if (b.hold > 3.4) { b.out = true; b.hold = 0; } }
      else if (b.wait <= 0 && live.length < FULL) { for (k = 0; k < FULL - 1; k++) if (!live.some(function (q) { return Math.hypot(q.x - SLOT[k][0], q.y - SLOT[k][1]) < r * 1.1; })) break; j = SLOT[k][0]; B.push({ x: j, y: top, ox: j - (Math.random() - .5) * (live.length < 5 ? .5 : .12), oy: top + 1, a: 0 }); b.hold = 0; b.wait = live.length === 8 ? 2.4 : 1.02; }
      for (m = 0; m < n; m++) { for (i = 0; i < B.length; i++) { var q = B[i], vx = q.x - q.ox, vy = q.y - q.oy, dm = 1 - (q.hit && !q.lost ? .95 : .3) * H, mx = (q.fl ? 1000 : 640) * H, l = Math.hypot(vx, vy); if (l > mx) { vx *= mx / l; vy *= mx / l; } if (q.hit) if (!q.lost && !q.fl) vy = Math.min(vy, 130 * H); if (q.fl && !q.lost && q.y < r) q.fl = 0; q.still = l < 3.5 * H ? (q.still || 0) + H : 0; if (q.still > .45 && !cur) vx = vy = 0; var fall = -vy / H; q.ox = q.x; q.oy = q.y; q.f = fall; q.x += vx * dm - (q.hit && !q.lost ? q.x * 1.5 * H * H : 0); q.y += vy * dm - 1250 * H * H; }
        for (k = 0; k < 4; k++) { for (i = 0; i < B.length; i++) { q = B[i];
            for (j = 0; j < i; j++) { var o = B[j], dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || .01; if (d < 2 * r) { var e = (2 * r - d) / d / 2; q.x += dx * e; q.y += dy * e; o.x -= dx * e; o.y -= dy * e; e *= .45; q.ox += dx * e; q.oy += dy * e; o.ox -= dx * e; o.oy -= dy * e; if (o.hit && !o.lost) q.hit = true; if (q.hit && !q.lost) o.hit = true; } }
            if (cur) { dx = q.x - cur.x; dy = q.y - cur.y; d = Math.hypot(dx, dy) || .01; e = r + cur.r; if (d < e) { e = Math.min((e - d) * .4, .75) / d; dy *= .55; q.x += dx * e; q.y += dy * e; q.ox += dx * e * .8; q.oy += dy * e * .9; if (!k && Math.abs(cur.vx) > 520) { q.fl = 1; var fx = Math.max(-930, Math.min(930, cur.vx * .82)); q.ox = q.x - fx * H; q.oy = q.y - Math.max(90, Math.min(260, 120 + cur.vy * .3)) * H; } } }
            [-1, 1].forEach(function (sg) { var dx = q.x - sg * PR, dy = q.y - 7, d = Math.hypot(dx, dy) || .01; if (d < r + 2) { d = (r + 2 - d) / d; q.x += dx * d; q.y += dy * d; } });
            if (Math.abs(q.x) < PR && q.y < r * .9 && q.y > -r * .7) { q.y = r * .9; if (q.f > 90) { q.oy = q.y - q.f * .24 * H; q.f = 0; } q.hit = true; }
            if (q.y < -r * .8 || Math.abs(q.x) > PR + r * 1.6) q.lost = true;
            if (k === 3 && q.x < -PR) { var sx = -300 * Math.cos(b.th) + b.bx, sy = 35 - 300 * Math.sin(b.th), nx = q.x - sx, ny = q.y - sy, nd = Math.hypot(nx, ny) || .01, gap = r + 37 - nd; if (gap > 0) { nx /= nd; ny /= nd; var ux = q.x - q.ox, uy = q.y - q.oy, un = ux * nx + uy * ny; q.x += nx * gap; q.y += ny * gap; if (un < 0) { ux -= 1.62 * un * nx; uy -= 1.62 * un * ny; b.bv += un * nx / H * .05; } q.ox = q.x - ux; q.oy = q.y - uy; } } } }
        for (i = 0; i < B.length; i++) B[i].a += (B[i].x - B[i].ox) / r;
        b.n = 0; if (!b.out) B.forEach(function (q) { if (q.hit && !q.lost) b.n++; }); b.v += ((aim(b.n) - b.th) * 7.2 - b.v * 2.5) * H; b.th = Math.max(-.42, Math.min(.42, b.th + b.v * H)); }
      b.B = B.filter(function (q) { return q.y > -260; }); }
    return function (g, w, h, t, p, mo) { var hs = hov(mo), s = Math.min(w / 460, h / 330), dt = mo.dt || 0, i, k, b = mo.b;
      if (!b || mo.snap) b = mo.b = { B: mo.snap ? SLOT.slice(0, 9).map(function (q) { return { x: q[0], y: q[1], ox: q[0], oy: q[1], a: 0, hit: true }; }) : [], th: mo.snap ? 0 : aim(0), v: 0, n: 0, wait: .5, hold: 0, al: 1, bx: 0, bv: 0 };
      if (!hs || b.cx === undefined) { b.cx = mo.x || 0; b.cy = mo.y || 0; } var cq = 1 - Math.exp(-dt * 30); b.cvx = (b.cvx || 0) * .55 + (mo.x - b.cx) * cq / Math.max(dt, .004) / s * .45 || 0; b.cvy = (b.cvy || 0) * .55 - (mo.y - b.cy) * cq / Math.max(dt, .004) / s * .45 || 0; b.cx += (mo.x - b.cx) * cq || 0; b.cy += (mo.y - b.cy) * cq || 0; var mx = (b.cx - w / 2) / s, my = (b.cy - h * .25) / s, cur = function (sg) { return { x: mx - sg * 150 * Math.cos(b.th), y: -sg * 150 * Math.sin(b.th) + 96 - my, r: 2.5, vx: b.cvx || 0, vy: b.cvy || 0 }; };
      if (!mo.snap) sim(b, dt, h * .25 / s - 150 * Math.sin(b.th) + 96 + 2 * r, hs > .05 && mo.on ? cur(1) : null);
      // the big one, the pain of changing, only rolls a little and comes back
      var C0 = cur(-1), ddx = b.bx - C0.x, dd = Math.hypot(ddx, 35 - C0.y), pu = hs && mo.on ? Math.max(0, 40 - dd) / 40 * (ddx < 0 ? -1 : 1) * 900 * hs : 0; for (k = 0; k < 4; k++) { b.bv += (pu - b.bx * 34 - b.bv * 7) * dt / 4; b.bx = Math.max(-17, Math.min(17, b.bx + b.bv * dt / 4)); }
      var th = b.th;
      var px = w / 2, py = h * .25, a = 150 * s, dn = 96 * s, c = Math.cos(th), n = Math.sin(th), Lx = px - a * c, Ly = py + a * n, Rx = px + a * c, Ry = py - a * n, ink = function (o) { return 'rgba(' + p.i + ',' + o + ')'; }, or = function (o) { return 'rgba(' + p.o + ',' + o + ')'; };
      // graduated arc and needle
      var gr = Math.min(h * .56, 200 * s); g.lineWidth = s; for (i = -30; i <= 30; i++) { var an = i / 30 * .36, big = i % 10 === 0, r1 = gr, r2 = gr + (big ? 15 : i % 5 === 0 ? 10 : 6) * s; g.strokeStyle = ink(big ? .85 : .4); g.beginPath(); g.moveTo(px + Math.sin(an) * r1, py + Math.cos(an) * r1); g.lineTo(px + Math.sin(an) * r2, py + Math.cos(an) * r2); g.stroke(); }
      var near = ease((.05 - th) / .04); g.strokeStyle = near > .5 ? or(.55 + .45 * near) : ink(.8); g.lineWidth = 1.8 * s; g.beginPath(); g.moveTo(px, py); g.lineTo(px - n * (gr - 8 * s), py + c * (gr - 8 * s)); g.stroke();
      // beam: a bundle of lines, tight at the pivot
      for (i = -7; i <= 7; i++) { g.strokeStyle = ink(i ? .5 : .95); g.lineWidth = (i ? .8 : 1.6) * s; g.beginPath(); var o = i * 1.9 * s; g.moveTo(Lx, Ly); g.quadraticCurveTo(px - n * o * 2 - a * .02, py - o * 2.2, Rx, Ry); g.stroke(); }
      function pan(x, y, R, col) { for (var j = 0; j <= 16; j++) { var v = j / 16 * TAU; g.strokeStyle = ink(.33); g.lineWidth = .75 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(v) * R, y + dn + Math.sin(v) * R * .2); g.stroke(); } for (j = 0; j < 4; j++) { g.strokeStyle = j ? ink(.4 - j * .07) : col; g.lineWidth = (j ? .8 : 1.7) * s; g.beginPath(); g.ellipse(x, y + dn + j * 4 * s, R * (1 - j * .13), R * .2 * (1 - j * .13), 0, 0, TAU); g.stroke(); } }
      pan(Lx, Ly, 64 * s, ink(.95)); pan(Rx, Ry, 64 * s, ink(.95));
      var CA = A.balance.c || (A.balance.c = {}), dpr = g.canvas.width / w;
      function ball(x, y, R, m, rot, col, lw, al, turn) { var id = [Math.round(R * 10), m, col, p.bg, dpr.toFixed(3)].join(), o = CA[id], e = R + 3 * s; if (!o) { o = CA[id] = document.createElement('canvas'); o.width = o.height = Math.ceil(e * 2 * dpr); var G = g; g = o.getContext('2d'); g.scale(dpr, dpr); paint(e, e, R, m, rot, col, lw); g = G; } g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(turn); g.drawImage(o, -e, -e, o.width / dpr, o.height / dpr); g.restore(); }
      function paint(x, y, R, m, rot, col, lw) { g.fillStyle = p.bg; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.strokeStyle = col; g.lineWidth = lw; for (var j = 0; j < m; j++) { var e = Math.cos(rot + j / m * Math.PI); g.beginPath(); g.ellipse(x, y, Math.abs(e) * R, R, .35, 0, TAU); g.stroke(); } for (j = 1; j < m * .7; j++) { var v = j / (m * .7) * 2 - 1, b = Math.sqrt(1 - v * v); g.beginPath(); g.ellipse(x - v * R * .34, y + v * R * .9, b * R, b * R * .24, .35, 0, TAU); g.stroke(); } g.lineWidth = lw * 1.8; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke(); }
      ball(Lx + b.bx * s, Ly + dn - 35 * s, 37 * s, 15, .5, ink(.8), .8 * s, 1, b.bx / 37);
b.B.forEach(function (q) { var al = Math.max(0, b.al) * (q.lost ? Math.max(0, 1 + (q.y + 40) / 110) : 1); if (al > .01) ball(Rx + q.x * s, Ry + dn - q.y * s, r * s, 5, .4, or(.95), .85 * s, Math.min(1, al), q.a); });
      g.fillStyle = p.bg; g.strokeStyle = ink(1); g.lineWidth = 1.8 * s; g.beginPath(); g.arc(px, py, 6.5 * s, 0, TAU); g.fill(); g.stroke(); [[Lx, Ly], [Rx, Ry]].forEach(function (e) { g.fillStyle = ink(1); g.beginPath(); g.arc(e[0], e[1], 2.8 * s, 0, TAU); g.fill(); }); }; })();

  var REST = { balance: 14.5, eddies: 6.6, field: 14.2, test: 3, cost: 2.6, bias: 6 }, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tone(c) { return c.closest('[data-mix]').getAttribute('data-mix'); }
  var Q = 2, slow = 0;
  function Piece(c) { var g = c.getContext('2d'), k = c.getAttribute('data-art'), free = still || c.hasAttribute('data-shades'), me = { vis: false, go: free, t: free ? 1 : 0, m: { on: false, it: free ? 99 : 0 } };
    me.draw = function () { var w = c.clientWidth, h = c.clientHeight; if (!w || !h) return; var r = Math.max(1, Math.min(Q, devicePixelRatio || 1)); var W = Math.round(w * r), H = Math.round(h * r); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
      g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = 'butt'; g.lineJoin = 'round'; A[k](g, w, h, me.t, PAL[tone(c)], me.m); };
    var host = c.closest('.art-host') || c; host.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; var r = c.getBoundingClientRect(), z = r.width / c.clientWidth; me.m.x = (e.clientX - r.left) / z; me.m.y = (e.clientY - r.top) / z; me.m.on = me.m.y > 0 && me.m.y < c.clientHeight; }); host.addEventListener('pointerleave', function () { me.m.on = false;});
    return me; }
  var L = [], raf = 0, last = 0;
  function tick(n) { raf = 0; var ms = n - last, dt = Math.min(.05, ms / 1000); last = n; slow = ms > 24 && ms < 200 ? slow + 1 : Math.max(0, slow - .5); if (slow > 25 && Q > 1) { Q = Q > 1.5 ? 1.5 : 1; slow = 0; } var any = false; L.forEach(function (x) { if (!x.vis || !x.go) return; any = true; x.t += dt; x.m.it += dt; x.m.dt = dt; x.draw(); }); if (any && !document.hidden) raf = requestAnimationFrame(tick); }
  function kick() { if (!raf && !still) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function start() {
    L = [].map.call(document.querySelectorAll('canvas[data-art]'), function (c) { var x = Piece(c); x.c = c; x.m.snap = still; if (still) x.t = REST[c.getAttribute('data-art')]; return x; });
    if (!L.length) return;
    // a drawing only runs while it is on screen
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { L.forEach(function (x) { if (x.c === e.target) { x.vis = e.isIntersecting; if (x.vis) { x.draw(); kick(); } } }); }); }, { rootMargin: '60px' });
    // the first start: a tile holds its start frame until most of it is in view for a moment
    var first = new IntersectionObserver(function (es) { es.forEach(function (e) { L.forEach(function (x) { if (x.c !== e.target || x.go) return; var full = e.isIntersecting && (e.intersectionRatio >= .6 || e.intersectionRect.height > innerHeight * .5);
      if (!full) { clearTimeout(x.w); x.w = 0; } else if (!x.w) x.w = setTimeout(function () { x.go = true; first.unobserve(x.c); kick(); }, 200); }); }); }, { root: document, rootMargin: '0px 0px -15% 0px', threshold: [0, .2, .4, .6, .8, 1] });
    L.forEach(function (x) { io.observe(x.c); if (!x.go) first.observe(x.c); }); document.addEventListener('visibilitychange', kick);
    addEventListener('resize', function () { L.forEach(function (x) { if (x.vis && (still || !x.go)) x.draw(); }); });
  }
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
