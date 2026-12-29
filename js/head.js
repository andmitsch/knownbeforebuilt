// Phones get their own single-column layout (html.kb-m). Tablets keep the 1440 px design, scaled to fit.
// ?m=1 forces the phone layout on a desktop browser (for checking); ?m=0 forces the desktop layout.
  document.documentElement.classList.add('js');   // CSS keeps the no-JS reading layout unless this is set
  window.KB_TOUCH = window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  (function () {
    var q = /[?&]m=([01])/.exec(location.search), sw = Math.min(screen.width || 9999, screen.height || 9999);
    // How far the visitor has zoomed in with the browser (Ctrl/Cmd and +), 1 if not. Zooming makes the window report fewer
    // pixels, just like a smaller screen; without this the scale below would cancel the zoom. An open side panel also makes
    // the page narrower than the window, so only the real zoom steps count, and in Chrome and Edge the pixel ratio has to agree.
    window.kbZoomed = function () {
      if (window.KB_TOUCH || !window.outerWidth || !window.innerWidth) return 1;
      var r = window.outerWidth / window.innerWidth, d = window.devicePixelRatio || 1, S = [1.1, 1.15, 1.25, 4 / 3, 1.5, 5 / 3, 1.75, 2, 2.5, 3, 4, 5];
      var apple = /Apple/.test(navigator.vendor || ''), i, k;   // Safari keeps its pixel ratio when it zooms
      for (i = 0; i < S.length; i++) if (Math.abs(r / S[i] - 1) < .025) {
        if (apple) return S[i];
        for (k = 4; k <= 16; k++) if (Math.abs(d / S[i] - k / 4) < .02) return S[i];
      }
      return 1;
    };
    window.KB_M = q ? q[1] === '1' : (window.KB_TOUCH ? sw < 600 : window.innerWidth * window.kbZoomed() < 600);   // zooming never leads to the phone layout
    if (window.KB_M) document.documentElement.classList.add('kb-m');
    if (!window.KB_TOUCH || window.KB_M) document.querySelector('meta[name=viewport]').setAttribute('content', 'width=device-width, initial-scale=1');
    // Windows under 1440 px: scale the page now, before the first paint, so it never shows at full size and then jumps.
    // Not tied to touch: laptops with a touchscreen report touch but ignore the 1440 px viewport, so they need the scale;
    // real tablets honour it, their window is then 1440 px wide, and the scale comes out as 1.
    if (!window.KB_M) { var z = Math.min(1, document.documentElement.clientWidth * window.kbZoomed() / 1440); if (z < 1) document.documentElement.style.setProperty('--kb-zoom', String(z)); }
  })();
;
window.KB_SITE = true;
// The hero ring is laid down by js/heroink.js (data-ink-intro="sweep"), so the image itself starts hidden (css/book.css).
// heroink shows it again wherever it cannot run (reduced motion, no WebGL); this is the last safety net, should heroink
// not run at all: 1.5 s after the page has loaded, an image that is still hidden with no living ring beside it is shown.
window.addEventListener('load', function () { setTimeout(function () {
  var i = document.querySelector('.top-img-2[data-ink-intro]'), n = i && i.nextElementSibling;
  if (i && !(n && n.tagName === 'CANVAS') && getComputedStyle(i).visibility === 'hidden') i.style.visibility = 'visible';
}, 1500); });
;
/* hello, developer */
(function(){try{console.log("%c"+"                     .-'''''''''''''-.\n                 .-'                   '-.\n               .'                         '.\n              /       .-.          .-.      \\\n             /       ( o )        ( o )      \\\n            |         '-'          '-'        |\n            |                                 |\n            |     \\                     /     |\n             \\     '.                 .'     /\n              \\      '-._         _.-'      /\n               '.        '''''''''        .'\n                 '-.                   .-'\n                    '-.._____________..-'\n\n          Thanks for the interest in the code.\n          The animations are great, right?","font:600 13px/1.45 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#F57106");}catch(e){}})();
