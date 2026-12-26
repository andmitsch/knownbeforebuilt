// Phone: the menu button opens the sections of the page as a full screen.
(function () {
  var box, from, L = [['#you', 'Is this you?'], ['#get', 'The book'], ['#what', 'What you get'], ['#system', 'The system'], ['#book', 'Chapters'], ['#author', 'The author']];
  function close(back) { if (!box) return; var b = box; box = null; b.classList.remove('on'); b.classList.add('out'); document.documentElement.classList.remove('kb-menu'); if (back) from.focus({ preventScroll: true }); setTimeout(function () { b.remove(); }, 480); }
  function open(btn) { from = btn; box = document.createElement('div'); box.className = 'mn'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Menu'); box.tabIndex = -1;
    box.innerHTML = '<div class="mn-top"><a href="#top" class="nav-link"><span class="nav-label">KNOWN</span><span class="nav-label-2">before</span><span class="nav-label">BUILT</span></a><button type="button" class="mn-x" aria-label="Close the menu"><span></span><span></span></button></div><nav aria-label="Sections"><ul>' + L.map(function (x, i) { return '<li style="--i:' + i + '"><a href="' + x[0] + '"><span>' + x[1] + '</span></a></li>'; }).join('') + '</ul></nav><div class="mn-end"><a class="mn-buy" href="prelaunch.html?from=menu">Get the Book</a><a class="mn-talks" href="talks-press.html">Talks &amp; Press</a></div>';
    document.body.appendChild(box); document.documentElement.classList.add('kb-menu'); box.offsetWidth; box.classList.add('on'); box.focus({ preventScroll: true });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') return close(true); if (e.key !== 'Tab') return; var F = [].slice.call(box.querySelectorAll('a,button')), a = document.activeElement; if (e.shiftKey ? a === F[0] || a === box : a === F[F.length - 1]) { e.preventDefault(); F[e.shiftKey ? F.length - 1 : 0].focus(); } }); }
  // links to a section close the menu first; links to another page simply go there
  document.addEventListener('click', function (e) { var t = e.target, b; if (!t.closest) return; if ((b = t.closest('.nav-menu'))) return open(b); if (!box) return; if (t.closest('.mn-x')) return close(true); if (t.closest('.mn a[href^="#"]')) close(false); }, true);
  document.addEventListener('touchstart', function () {}, { passive: true });   // lets iOS show the pressed state of the buttons
})();
