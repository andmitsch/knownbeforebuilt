// The chapters as book spines: one is open, a click on another opens that one instead. The markup is in index.html.
(function () {
  var root = document.documentElement, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, tm, hold = 0;
  function phone() { return root.classList.contains('kb-m'); }
  function open(it) { if (!it || it.classList.contains('on')) return false; var P = phone() && !still, H = [], all = [].slice.call(it.parentNode.children), old = all.filter(function (x) { return x.classList.contains('on'); })[0];
    if (P) all.forEach(function (x) { x.getAnimations().forEach(function (a) { a.cancel(); }); x.classList.remove('go', 'off'); }); if (P) H = [old && old.offsetHeight, it.offsetHeight];
    all.forEach(function (x) { var on = x === it, b = x.querySelector('.cx-row'); x.classList.toggle('on', on); b.setAttribute('aria-expanded', String(on)); b.setAttribute('aria-disabled', String(on)); });
    if (P) { it.classList.add('go'); var E = { duration: 680, easing: 'cubic-bezier(.3,.75,.15,1)' }; it.animate([{ height: H[1] + 'px' }, { height: it.offsetHeight + 'px' }], E); if (old) { var to = old.offsetHeight; old.classList.add('off'); old.animate([{ height: H[0] + 'px' }, { height: to + 'px' }], E).onfinish = function () { old.classList.remove('off'); }; } }
    clearTimeout(tm); tm = setTimeout(art, P ? 420 : 300); return P; }
  // phone: while one chapter closes above, the tapped one stays under the finger
  function pin(it, y) { var end = performance.now() + 760, id = ++hold; (function f(n) { if (id !== hold) return; var d = it.getBoundingClientRect().top - y; if (Math.abs(d) > .5) scrollBy(0, d); if (n < end) requestAnimationFrame(f); })(performance.now()); }
  addEventListener('touchstart', function () { hold++; }, { passive: true }); addEventListener('wheel', function () { hold++; }, { passive: true });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.cx-row'); if (!b) return; var it = b.closest('.cx-i'), y = it.getBoundingClientRect().top; if (open(it)) pin(it, y); else if (phone()) scrollBy(0, it.getBoundingClientRect().top - y); });

  // every chapter has its own drawing (js/learnart.js). Only the open one exists, and it starts anew each time
  function art(wait) { [].forEach.call(document.querySelectorAll('.cx-art'), function (a) { var on = a.closest('.cx-i').classList.contains('on'); if (!on) { a.textContent = ''; return; } if (a.firstChild) return; var c = document.createElement('canvas'); c.setAttribute('data-art', a.getAttribute('data-a')); c.setAttribute('aria-hidden', 'true'); a.appendChild(c); kbArt(c, wait === true); }); }
  (function first() { if (window.kbArt && document.querySelector('.cx-art')) art(true); else setTimeout(first, 100); })();

  // links to a chapter (#ch-2) open it; js/main.js then scrolls there
  addEventListener('kb-chapter', function (e) { var p = document.getElementById('ch-' + (e.detail + 1)), it = p && p.closest('.cx-i'), s = still; still = true; open(it); still = s; });

  // the link to the sample pages (#sample) opens the chapter they are in
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a[href="#sample"]')) { var s = still; still = true; open(document.getElementById('sample')); still = s; } }, true);

  // the small book leans towards the cursor when it comes near, the same way in every chapter and next to the iceberg
  var S = { x: 0, y: 0, rx: 0, ry: 0, s: 1 }, V = { x: 0, y: 0, rx: 0, ry: 0, s: 0 }, T = { x: 0, y: 0, rx: 0, ry: 0, s: 1 }, el = null, raf = 0, last = 0;
  function rest() { T = { x: 0, y: 0, rx: 0, ry: 0, s: 1 }; }
  function step(n) { raf = 0; if (!el) return; var dt = Math.min(.033, Math.max(0, (n - last) / 1000)), go = false, k; last = n; for (k in S) { V[k] += (140 * (T[k] - S[k]) - 16 * V[k]) * dt; S[k] += V[k] * dt; if (Math.abs(T[k] - S[k]) > (k === 's' ? .0005 : .02) || Math.abs(V[k]) > .02) go = true; }
    el.style.transform = 'translate(' + S.x.toFixed(2) + 'px,' + S.y.toFixed(2) + 'px) rotateX(' + S.rx.toFixed(2) + 'deg) rotateY(' + S.ry.toFixed(2) + 'deg) scale(' + S.s.toFixed(4) + ')'; if (go) raf = requestAnimationFrame(step); else if (S.s < 1.001) el.style.transform = ''; }
  document.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch' || still || phone()) return; var b = null, best = 1e9; [].forEach.call(document.querySelectorAll('.cx-i.on .kbspreadbtn,.ice-pages .kbspreadbtn'), function (q) { var r = q.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); if (d < best) { best = d; b = q; } }); if (!b) return; if (b !== el) { if (el) el.style.transform = ''; el = b; for (var k in S) { S[k] = k === 's' ? 1 : 0; V[k] = 0; } }
    var P = b.closest('.cx-book,.ice-pages'), box = P.getBoundingClientRect(), z = P.offsetWidth ? box.width / P.offsetWidth : 1, w = b.offsetWidth * z, hh = b.offsetHeight * z, R = (120 + b.offsetWidth * .9) * z, dx = e.clientX - (box.left + w / 2), dy = e.clientY - (box.top + (P.className === 'cx-book' ? box.height : hh) / 2), p = Math.max(0, 1 - Math.hypot(dx, dy) / R); if (document.querySelector('.kbzoom')) p = 0; p = p * p * (3 - 2 * p);
    if (p) T = { x: dx / z * .07 * p, y: dy / z * .07 * p, ry: Math.max(-1, Math.min(1, dx / R)) * 26 * p, rx: -Math.max(-1, Math.min(1, dy / R)) * 18 * p, s: 1 + .06 * p }; else rest(); if (!raf && (p || S.s > 1.0005 || Math.abs(S.x) + Math.abs(S.y) > .05)) { last = performance.now(); raf = requestAnimationFrame(step); } }, { passive: true });
})();
