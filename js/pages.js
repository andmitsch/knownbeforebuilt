// The pages the iceberg comes from: a button with data-pages-open opens pages 36 to 39 of the book.
// Wide screen: two spreads. A click on the left or right page, the arrow buttons or the arrow keys turn the leaf between them.
// Phone: the four pages one below the other, to scroll.
(function () {
  var P = [36, 37, 38, 39], N = 20, box, at, from, busy = false;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function src(n) { return 'assets/page-' + n + '.webp'; }
  function page(n, side) { return '<div class="kbpg kbpg' + side + ' kbpgimg" data-side="' + side + '"' + (n > 37 ? ' style="background:#FBF9F6 url(assets/page-' + n + '-small.webp) 0 0/100% 100%"' : '') + '><img decoding="async" src="' + src(n) + '" alt="Page ' + n + ' of Known Before Built, Chapter II: the total cost iceberg" draggable="false"></div>'; }
  function put(side, n) { var i = box.querySelector('.kbpg' + side + ' img'); i.parentNode.style.background = ''; i.src = src(n); i.alt = 'Page ' + n + ' of Known Before Built, Chapter II: the total cost iceberg'; }
  function marks() { box.setAttribute('data-at', at); box.querySelector('.pgv-l').setAttribute('aria-disabled', String(!at)); box.querySelector('.pgv-r').setAttribute('aria-disabled', String(!!at)); box.querySelector('.pgv-say').textContent = at ? 'Pages 38 and 39' : 'Pages 36 and 37'; }
  // the leaf between the spreads: page 37 on its front, 38 on its back, cut into upright strips so that the paper can bend
  function leaf() { var root = document.createElement('div'), up = root, S = []; root.className = 'pgv-leaf';
    for (var i = 0; i < N; i++) { var s = document.createElement('div'); s.className = 'pgv-s'; s.innerHTML = '<i class="pgv-f" style="background-image:url(' + src(37) + ');background-position:' + i / (N - 1) * 100 + '% 0"><b></b></i><i class="pgv-f pgv-b" style="background-image:url(' + src(38) + ');background-position:' + (N - 1 - i) / (N - 1) * 100 + '% 0"><b></b></i>'; if (i) s.style.left = '100%'; else s.style.width = 100 / N + '%'; up.appendChild(s); up = s; S.push({ e: s, f: s.children[0].firstChild, b: s.children[1].firstChild }); }
    return { root: root, S: S }; }
  // q: 0 = the leaf lies on the right, 1 = it lies on the left. v: which way and how fast it moves, for the bend
  function shade(x, lit, q) { return Math.min(.5, Math.max(0, .16 * (1 - x / .14)) + (1 - Math.max(0, lit)) * .32 * Math.sin(Math.PI * q)); }
  function pose(L, q, v) { var a = 3 + 174 * q, bend = Math.sin(Math.PI * q) * 62 * v, sum = a - bend * .5, d = bend / (N - 1), A = [], i;
    for (i = 0; i <= N; i++) A.push(Math.cos((sum + d * (i - .5)) * Math.PI / 180));   // light on the paper at every seam, so that it runs smoothly from strip to strip
    L.S.forEach(function (s, i) { s.e.style.transform = 'rotateY(' + -(i ? d : sum) + 'deg)'; var g = function (k, sg) { return 'rgba(60,45,30,' + shade(k / N, sg * A[k], q).toFixed(3) + ')'; };
      s.f.style.background = 'linear-gradient(90deg,' + g(i, 1) + ',' + g(i + 1, 1) + ')'; s.b.style.background = 'linear-gradient(270deg,' + g(i, -1) + ',' + g(i + 1, -1) + ')'; }); }
  function turn(to, ms) { if (!box || busy || to === at) return; if (still || !box.querySelector('.pgv-book')) { at = to; put('L', to ? 38 : 36); put('R', to ? 39 : 37); return marks(); }
    busy = true; var b = box, L = leaf(), k = b.querySelector('.kbspread'), shL = b.querySelector('.pgv-shl'), shR = b.querySelector('.pgv-shr'), t0 = 0, D = ms || 950; pose(L, to ? 0 : 1, 0); k.appendChild(L.root); put('L', 36); put('R', 39); at = to; marks();
    requestAnimationFrame(function step(n) { if (!b.isConnected) { busy = false; return; } if (!t0) t0 = n; var u = Math.min(1, (n - t0) / D), e = u * u * u * (u * (u * 6 - 15) + 10); var q = to ? e : 1 - e; pose(L, q, to ? -1 : 1);
      shR.style.opacity = q < .5 ? .3 * (1 - q * 1.5) : 0; shL.style.opacity = q > .5 ? .3 * (q * 1.5 - .5) * (1 - Math.max(0, q - .94) / .06) : 0; if (q < .06) shR.style.opacity = .3 * q / .06;
      if (u < 1) return requestAnimationFrame(step); put('L', to ? 38 : 36); put('R', to ? 39 : 37); shL.style.opacity = shR.style.opacity = 0; var im = b.querySelector(to ? '.kbpgL img' : '.kbpgR img'), end = function () { L.root.remove(); busy = false; }; im.decode ? im.decode().then(end, end) : end(); }); }
  // in and out like the sample pages at the end of the page (js/main2.js zoomAnim): the book grows out of the small one and goes back into it
  function zoom(b, opening, done) { var big = b.querySelector('.kbspread'), small = from.querySelector('.kbspread'), phone = !b.querySelector('.pgv-book'), t0 = performance.now();
    function bg(a) { b.style.background = 'rgba(236,232,229,' + a.toFixed(3) + ')'; }
    if (still) { bg(1); b.classList.toggle('on', opening); return done && done(); }
    if (phone) { var Dp = opening ? 520 : 260; return (function step(now) { var x = Math.max(0, Math.min(1, (now - t0) / Dp)), k = opening ? 1 - Math.pow(1 - x, 3) : 1 - x; big.style.opacity = k; big.style.transform = k < 1 ? 'translateY(' + ((1 - k) * 48).toFixed(1) + 'px)' : 'none'; bg(.98 * k); if (x < 1) b.fr = requestAnimationFrame(step); else done && done(); })(t0); }
    var cur = big.style.transform; big.style.transform = 'none'; var n = big.getBoundingClientRect(); big.style.transform = cur; small.style.transition = 'none'; var m = small.getBoundingClientRect(), z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kb-zoom')) || 1;
    var dx = (m.left + m.width / 2 - n.left - n.width / 2) / z, dy = (m.top + m.height / 2 - n.top - n.height / 2) / z, s = m.width / n.width, D = opening ? 820 : 620; small.style.opacity = '0';
    (function step(now) { var x = Math.max(0, Math.min(1, (now - t0) / D)), k = opening ? 1 - Math.pow(1 - x, 4) : 1 - (x < .5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2), arc = Math.sin(Math.PI * k) * 40 * (opening ? 1 : .6), q = 1 - k;
      big.style.transform = 'translate(' + (dx * q).toFixed(1) + 'px,' + (dy * q - arc).toFixed(1) + 'px) scale(' + (s + (1 - s) * k).toFixed(4) + ') rotateX(' + (q * 10).toFixed(2) + 'deg) rotateY(' + (q * -14).toFixed(2) + 'deg) rotateZ(' + (q * 4).toFixed(2) + 'deg)';
      big.style.setProperty('--ang', (3 + 6 * q).toFixed(2) + 'deg'); big.style.boxShadow = '0 ' + (30 * k).toFixed(0) + 'px ' + (80 * k).toFixed(0) + 'px -20px rgba(46,33,24,' + (.35 * k).toFixed(3) + ')'; bg(Math.min(1, k * 1.2));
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
    (document.getElementById('kb-page') || document.body).appendChild(box); if (!phone) { marks(); [36, 37].forEach(function (n) { var i = new Image(); i.src = src(n); if (i.decode) i.decode().catch(function () {}); }); }
    box.addEventListener('click', function (e) { var T = function (s) { return e.target.closest(s); }; if (T('.kbzoomcta')) return; if (T('.pgv-l')) return turn(0); if (T('.pgv-r')) return turn(1); if (!phone && T('.kbspread')) { var r = T('.kbspread').getBoundingClientRect(); return turn(e.clientX < r.left + r.width / 2 ? 0 : 1); } if (phone && T('.kbpg')) return; close(); }); box.addEventListener('keydown', key);
    var b = box; b.offsetWidth; b.classList.add('on'); zoom(b, true); b.focus({ preventScroll: true }); }
  // pointing at the small book already fetches the large pages
  document.addEventListener('pointerover', function pre(e) { if (!e.target.closest || !e.target.closest('[data-pages-open]')) return; document.removeEventListener('pointerover', pre); P.forEach(function (n) { new Image().src = src(n); }); }, { passive: true });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-pages-open]'); if (b && !box) open(b); });
})();
