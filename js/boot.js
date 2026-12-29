window.KBB_PROPS = { showPlaceholders: false };
;
(function () {
  // The design is drawn at 1440 px. Wider screens centre it; narrower ones scale it down. Phones use the kb-m layout instead.
  var page = document.getElementById('kb-page');
  function fit() {
    var z = window.KB_M ? 1 : Math.min(1, document.documentElement.clientWidth * window.kbZoomed() / 1440);   // tablets: 1440 px wide, so 1
    document.documentElement.style.setProperty('--kb-zoom', String(z));   // set first in js/head.js; kept up to date on resize
    document.documentElement.classList.toggle('kb-wide', !window.KB_M && !window.KB_TOUCH && 1440 * z > document.documentElement.clientWidth + 2); side();   // zoomed in: the page may be scrolled sideways
  }
  function side() { document.documentElement.style.setProperty('--kb-side', -window.scrollX + 'px'); }   // the fixed navigation goes along
  window.addEventListener('scroll', function () { if (document.documentElement.classList.contains('kb-wide')) side(); }, { passive: true });
  fit(); window.addEventListener('resize', fit);
  var cfg = window.KBB_PROPS || {};
  function props(k) { var d = window.KBB[k].defaults || {}, o = {}; for (var p in d) o[p] = d[p]; for (var q in cfg) o[q] = cfg[q]; return o; }
  kbbMount(window.KBB.main, null, document.getElementById('kb-main'), props('main'));
  kbbMount(window.KBB.main2, null, document.getElementById('kb-main2'), props('main2'));
})();
