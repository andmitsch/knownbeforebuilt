// The pages the iceberg comes from: a button with data-pages-open opens pages 36 to 39 of the book.
// Wide screen: two spreads. A click on the left or right page, the arrow buttons or the arrow keys turn the leaf between them.
// When the cursor comes near the outer edge of a page that can be turned, that page already curls up a little.
// Phone: the four pages one below the other, to scroll.
(function () {
  var P = [36, 37, 38, 39], IM = {}, box, at, from, busy = false, K = null, mx, my;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function src(n) { return 'assets/page-' + n + '.webp'; }
  function page(n, side) { return '<div class="kbpg kbpg' + side + ' kbpgimg" data-side="' + side + '"' + (n > 37 ? ' style="background:#FBF9F6 url(assets/page-' + n + '-small.webp) 0 0/100% 100%"' : '') + '><img decoding="async" src="' + src(n) + '" alt="Page ' + n + ' of Known Before Built, Chapter II: the total cost iceberg" draggable="false"></div>'; }
  function put(side, n) { var i = box.querySelector('.kbpg' + side + ' img'); i.parentNode.style.background = ''; i.src = src(n); i.alt = 'Page ' + n + ' of Known Before Built, Chapter II: the total cost iceberg'; }
  function marks() { box.setAttribute('data-at', at); box.querySelector('.pgv-l').setAttribute('aria-disabled', String(!at)); box.querySelector('.pgv-r').setAttribute('aria-disabled', String(!!at)); box.querySelector('.pgv-say').textContent = at ? 'Pages 38 and 39' : 'Pages 36 and 37'; }
  function load() { P.forEach(function (n) { if (!IM[n]) { IM[n] = new Image(); IM[n].src = src(n); } }); }
  function ok(n) { return IM[n] && IM[n].complete && IM[n].naturalWidth; }
  // the leaf between the spreads: page 37 on its front, 38 on its back. Drawn column by column on one canvas, so that the paper bends without seams.
  // It sits in the same space as the pages (.kbspreadbig: perspective 2400px, seen from the middle).
  var EYE = 2400, ANG = 3, RAD = Math.PI / 180;
  function leaf(k) { var W = k.clientWidth / 2, H = k.clientHeight, cw = 2 * W * EYE / Math.sqrt(EYE * EYE - W * W) + 12, ch = H * EYE / (EYE - W) + 12, z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kb-zoom')) || 1, R = Math.min(Math.max(2, window.devicePixelRatio || 1) * z, 3200 / cw), c = document.createElement('canvas'), S = {};
    c.className = 'pgv-leaf'; c.width = Math.round(cw * R); c.height = Math.round(ch * R); c.style.cssText = 'left:' + (W - cw / 2) + 'px;top:' + (H - ch) / 2 + 'px;width:' + cw + 'px;height:' + ch + 'px';
    [37, 38].forEach(function (n) { var o = S[n] = document.createElement('canvas'), g = o.getContext('2d'); o.width = Math.round(W * R); o.height = Math.round(H * R); g.imageSmoothingQuality = 'high'; g.drawImage(IM[n], 0, 0, o.width, o.height); });
    return { root: c, g: c.getContext('2d'), S: S, W: W * R, H: H * R, E: EYE * R, x: c.width / 2, y: c.height / 2 }; }
  // q: 0 = the leaf lies on the right, 1 = it lies on the left. v: which way and how fast it moves, for the bend. c: how far its outer edge curls up, left: from the left side
  function pose(L, q, v, c, left) { c = c || 0; var g = L.g, M = 90, bend = Math.sin(Math.PI * q) * 62 * v, X = 0, Z = 0, i, x0 = L.x, s0 = 1, u0 = 0, w = L.S[37].width, sh = L.S[37].height;
    function angle(u) { var a = Math.max(0, u - .34) / .66; return ANG + (180 - 2 * ANG) * q + bend * (u - .5) + (left ? -1 : 1) * 74 * c * a * a * (3 - 2 * a); }
    function shade(u, a, front) { return Math.min(.5, .16 * Math.max(0, 1 - u / .14) + (1 - Math.max(0, front ? Math.cos(a) : -Math.cos(a))) * Math.max(.32 * Math.sin(Math.PI * q), .42 * c)); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); var D = [];
    for (i = 1; i <= M; i++) { var a = angle((i - .5) / M) * RAD; X += Math.cos(a) * L.W / M; Z += Math.sin(a) * L.W / M; var s1 = L.E / (L.E - Z); D.push([x0, s0, x0 = L.x + X * s1, s0 = s1, a]); }
    // the shadow of the curled edge on the page below
    if (c > .002) { var dir = left ? -1 : 1, fs = L.E / (L.E - L.W * Math.sin(ANG * RAD)), end = L.x + dir * L.W * Math.cos(ANG * RAD) * fs, e = Math.round(x0), len = Math.abs(end - e) + 1, reach = L.W * .16; for (i = 0; i < len; i++) { var px = dir > 0 ? e + i : e - i, k = 1 + (fs - 1) * Math.abs(px - L.x) / Math.abs(end - L.x), t = Math.max(0, 1 - i / reach); g.fillStyle = 'rgba(60,45,30,' + (Math.min(1, c * 2) * .34 * t * t).toFixed(3) + ')'; g.fillRect(px, L.y - L.H * k / 2, 1, L.H * k); } }
    // from the spine outwards the paper only ever comes closer to the eye, so later columns lie on top
    for (i = 0; i < M; i++) { var d = D[i], front = d[2] >= d[0], lo = Math.floor(Math.min(d[0], d[2])), hi = Math.max(lo + 1, Math.ceil(Math.max(d[0], d[2]))), im = L.S[front ? 37 : 38], dx = d[2] - d[0] || 1;
      for (var p = lo; p < hi; p++) { var f = Math.max(0, Math.min(1, (p + .5 - d[0]) / dx)), u = (i + f) / M, sc = d[1] + (d[3] - d[1]) * f, col = Math.max(0, Math.min(w - 1, (front ? u : 1 - u) * w - .5)), top = L.y - L.H * sc / 2, hh = L.H * sc; g.drawImage(im, col, 0, 1, sh, p, top, 1, hh); var al = shade(u, d[4], front); if (al > .003) { g.fillStyle = 'rgba(60,45,30,' + al.toFixed(3) + ')'; g.fillRect(p, top, 1, hh); } } } }
  function turn(to, ms) { if (!box || busy || to === at) return; if (still || !ok(37) || !ok(38) || !box.querySelector('.pgv-book')) { at = to; put('L', to ? 38 : 36); put('R', to ? 39 : 37); return marks(); }
    busy = true; var b = box, k = b.querySelector('.kbspread'), had = K, L = had ? had.L : leaf(k), c0 = had ? had.c : 0, shL = b.querySelector('.pgv-shl'), shR = b.querySelector('.pgv-shr'), t0 = 0, D = ms || 950; K = null; if (had) cancelAnimationFrame(had.fr); else { pose(L, to ? 0 : 1, 0); k.appendChild(L.root); put(to ? 'R' : 'L', to ? 39 : 36); } at = to; marks();
    requestAnimationFrame(function step(n) { if (!b.isConnected) { busy = false; return; } if (!t0) t0 = n; var u = Math.min(1, (n - t0) / D), e = u * u * u * (u * (u * 6 - 15) + 10); var q = to ? e : 1 - e; var w = Math.min(1, u * 1.7); pose(L, q, to ? -1 : 1, c0 * (1 - w) * (1 - w) * (1 + 2 * w), !to);
      shR.style.opacity = q < .5 ? .3 * (1 - q * 1.5) : 0; shL.style.opacity = q > .5 ? .3 * (q * 1.5 - .5) * (1 - Math.max(0, q - .94) / .06) : 0; if (q < .06) shR.style.opacity = .3 * q / .06;
      if (u < 1) return requestAnimationFrame(step); put('L', to ? 38 : 36); put('R', to ? 39 : 37); shL.style.opacity = shR.style.opacity = 0; var im = b.querySelector(to ? '.kbpgL img' : '.kbpgR img'), end = function () { L.root.remove(); busy = false; if (b === box) near(); }; im.decode ? im.decode().then(end, end) : end(); }); }
  // how close the cursor is to the outer edge of the page that can be turned: 0 = away, 1 = at the edge
  function reach() { var b = box; if (!b || b.shut || !b.ready || mx === undefined) return 0; var r = b.querySelector('.kbspread').getBoundingClientRect(), h = r.width / 2, x = (at ? -1 : 1) * (mx - r.left - h) / h, y = Math.max(r.top - my, my - r.bottom, 0) / h;
    var k = Math.max(0, Math.min(1, (x - .3) / .6)) * Math.max(0, Math.min(1, (1.32 - x) / .12)) * Math.max(0, 1 - y / .12); return k * k * (3 - 2 * k); }
  function near() { if (still || busy || K || !box || !box.querySelector('.pgv-book') || !ok(37) || !ok(38) || !ok(at ? 36 : 39) || reach() < .02) return;
    var b = box, k = b.querySelector('.kbspread'), left = !!at, last = 0, me = K = { c: 0, L: leaf(k) }; pose(me.L, left ? 1 : 0, 0); k.appendChild(me.L.root); put(left ? 'L' : 'R', left ? 36 : 39);
    me.fr = requestAnimationFrame(function step(n) { if (K !== me) return; if (!b.isConnected) { K = null; return; } var dt = Math.min(.05, (n - (last || n)) / 1000), to = reach(); last = n; me.c += (to - me.c) * (1 - Math.exp(-dt * 7)); if (Math.abs(to - me.c) < .002) me.c = to; if (me.c !== me.d || b.shut) pose(me.L, left ? 1 : 0, 0, me.c, left); me.d = me.c;
      if (to > 0 || me.c > .004) { me.fr = requestAnimationFrame(step); return; }
      var im = b.querySelector(left ? '.kbpgL img' : '.kbpgR img'); put(left ? 'L' : 'R', left ? 38 : 37); busy = true; K = null; var end = function () { me.L.root.remove(); if (b === box || !box) busy = false; near(); }; im.decode ? im.decode().then(end, end) : end(); }); }
  // in and out like the sample pages at the end of the page (js/main2.js zoomAnim): the book grows out of the small one and goes back into it
  function zoom(b, opening, done) { var big = b.querySelector('.kbspread'), small = from.querySelector('.kbspread'), phone = !b.querySelector('.pgv-book'), t0 = performance.now();
    function bg(a) { b.style.background = 'rgba(236,232,229,' + a.toFixed(3) + ')'; }
    if (still) { bg(1); b.classList.toggle('on', opening); return done && done(); }
    if (phone) { var Dp = opening ? 520 : 260; return (function step(now) { var x = Math.max(0, Math.min(1, (now - t0) / Dp)), k = opening ? 1 - Math.pow(1 - x, 3) : 1 - x; big.style.opacity = k; big.style.transform = k < 1 ? 'translateY(' + ((1 - k) * 48).toFixed(1) + 'px)' : 'none'; bg(.98 * k); if (x < 1) b.fr = requestAnimationFrame(step); else done && done(); })(t0); }
    var cur = big.style.transform; big.style.transform = 'none'; var n = big.getBoundingClientRect(); big.style.transform = cur; small.style.transition = 'none'; var m = small.getBoundingClientRect(), z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kb-zoom')) || 1;
    var dx = (m.left + m.width / 2 - n.left - n.width / 2) / z, dy = (m.top + m.height / 2 - n.top - n.height / 2) / z, s = m.width / n.width, D = opening ? 820 : 620; small.style.opacity = '0';
    (function step(now) { var x = Math.max(0, Math.min(1, (now - t0) / D)), k = opening ? 1 - Math.pow(1 - x, 4) : 1 - (x < .5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2), arc = Math.sin(Math.PI * k) * 40 * (opening ? 1 : .6), q = 1 - k;
      big.style.transform = 'translate(' + (dx * q).toFixed(1) + 'px,' + (dy * q - arc).toFixed(1) + 'px) scale(' + (s + (1 - s) * k).toFixed(4) + ') rotateX(' + (q * 10).toFixed(2) + 'deg) rotateY(' + (q * -14).toFixed(2) + 'deg) rotateZ(' + (q * 4).toFixed(2) + 'deg)';
      ANG = 3 + 6 * q; big.style.setProperty('--ang', ANG.toFixed(2) + 'deg'); big.style.boxShadow = '0 ' + (30 * k).toFixed(0) + 'px ' + (80 * k).toFixed(0) + 'px -20px rgba(46,33,24,' + (.35 * k).toFixed(3) + ')'; bg(Math.min(1, k * 1.2));
      if (x < 1) b.fr = requestAnimationFrame(step); else { if (opening) big.style.transform = 'none'; else { small.style.opacity = ''; small.style.transition = ''; } done && done(); } })(t0); }
  function close() { if (!box || box.shut) return; var b = box; b.shut = true; cancelAnimationFrame(b.fr); b.classList.remove('on'); b.classList.add('kbclosing');
    if (!at && !busy && !still && b.querySelector('.pgv-book')) turn(1, 540);   // the leaf falls back on the way, so that the small book shows the same pages
    zoom(b, false, function () { b.remove(); box = null; busy = false; from.focus({ preventScroll: true }); }); }
  function key(e) { if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') turn(0); else if (e.key === 'ArrowRight') turn(1); else if (e.key === 'Tab') { var F = [].filter.call(box.querySelectorAll('button,a[href]'), function (x) { return x.offsetParent; }), k = F.indexOf(document.activeElement); e.preventDefault(); F[(k + (e.shiftKey ? F.length - 1 : 1) + (k < 0 && e.shiftKey ? 1 : 0)) % F.length].focus(); } }
  function open(btn) { var phone = document.documentElement.classList.contains('kb-m'), arrow = function (c, l, d) { return '<button type="button" class="pgv-a pgv-' + c + '" aria-label="' + l + '"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'; };
    from = btn; at = 1; busy = false; box = document.createElement('div'); box.className = 'kbzoom pgv'; box.tabIndex = -1; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Pages 36 to 39 from Chapter II. Press Escape to close.');
    box.innerHTML = (phone ? '<div class="kbspread kbspreadbig">' + P.map(function (n, i) { return page(n, i % 2 ? 'R' : 'L'); }).join('') + '</div>'
      : '<div class="pgv-book"><div class="kbspread kbspreadbig">' + page(38, 'L') + page(39, 'R') + '<div class="pgv-sh pgv-shl"></div><div class="pgv-sh pgv-shr"></div></div>' + arrow('l', 'Previous pages', 'M14 4 7 11l7 7') + arrow('r', 'Next pages', 'M8 4l7 7-7 7') + '</div><p class="kb-sr pgv-say" aria-live="polite"></p>')
      + '<button type="button" class="' + (phone ? 'pgv-x pgv-xm' : 'pgv-x') + '" aria-label="Close"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4 4 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><div class="kbzoomcta"><a href="prelaunch.html?from=book-iceberg"><span>Get the Book</span></a></div>';
    (document.getElementById('kb-page') || document.body).appendChild(box); if (!phone) { marks(); load(); }
    mx = undefined; box.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; mx = e.clientX; my = e.clientY; near(); }); box.addEventListener('pointerleave', function () { mx = undefined; });
    box.addEventListener('click', function (e) { var T = function (s) { return e.target.closest(s); }; if (T('.kbzoomcta')) return; if (T('.pgv-l')) return turn(0); if (T('.pgv-r')) return turn(1); if (!phone && T('.kbspread')) { var r = T('.kbspread').getBoundingClientRect(); return turn(e.clientX < r.left + r.width / 2 ? 0 : 1); } if (phone && T('.kbpg')) return; close(); }); box.addEventListener('keydown', key);
    var b = box; b.offsetWidth; b.classList.add('on'); zoom(b, true, function () { b.ready = true; near(); }); b.focus({ preventScroll: true }); }
  // pointing at the small book already fetches the large pages
  document.addEventListener('pointerover', function pre(e) { if (!e.target.closest || !e.target.closest('[data-pages-open]')) return; document.removeEventListener('pointerover', pre); load(); }, { passive: true });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-pages-open]'); if (b && !box) open(b); });
})();
