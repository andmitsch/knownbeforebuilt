// Phones get their own single-column layout (html.kb-m). Tablets keep the 1440 px design, scaled to fit.
// ?m=1 forces the phone layout on a desktop browser (for checking); ?m=0 forces the desktop layout.
  document.documentElement.classList.add('js');   // CSS keeps the no-JS reading layout unless this is set
  window.KB_TOUCH = window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  (function () {
    var q = /[?&]m=([01])/.exec(location.search), sw = Math.min(screen.width || 9999, screen.height || 9999);
    window.KB_M = q ? q[1] === '1' : (window.KB_TOUCH ? sw < 600 : window.innerWidth < 600);
    if (window.KB_M) document.documentElement.classList.add('kb-m');
    if (!window.KB_TOUCH || window.KB_M) document.querySelector('meta[name=viewport]').setAttribute('content', 'width=device-width, initial-scale=1');
    // Desktop windows under 1440 px: scale the page now, before the first paint, so it never shows at full size and then jumps.
    if (!window.KB_TOUCH && !window.KB_M) { var z = Math.min(1, document.documentElement.clientWidth / 1440); if (z < 1) document.documentElement.style.setProperty('--kb-zoom', String(z)); }
  })();
;
window.KB_SITE = true;
// The hero brush (circle-paint.webp, an animation of 60 frames) stays hidden until the whole file has arrived, so it plays
// from the first frame at full speed instead of creeping along with the download. css/book.css: html.kb-ringwait.
(function () {
  var h = document.documentElement; h.classList.add('kb-ringwait');
  function show() { h.classList.remove('kb-ringwait'); }
  document.addEventListener('load', function (e) { if (e.target && e.target.classList && e.target.classList.contains('top-img-2')) show(); }, true);
  document.addEventListener('error', function (e) { if (e.target && e.target.classList && e.target.classList.contains('top-img-2')) show(); }, true);
  document.addEventListener('DOMContentLoaded', function () { var i = document.querySelector('.top-img-2'); if (!i || i.complete) show(); });
  setTimeout(show, 8000);   /* never leave the hero without its ring */
})();
;
/* hello, developer */
(function(){try{console.log("%c"+"                     .-'''''''''''''-.\n                 .-'                   '-.\n               .'                         '.\n              /       .-.          .-.      \\\n             /       ( o )        ( o )      \\\n            |         '-'          '-'        |\n            |                                 |\n            |     \\                     /     |\n             \\     '.                 .'     /\n              \\      '-._         _.-'      /\n               '.        '''''''''        .'\n                 '-.                   .-'\n                    '-.._____________..-'\n\n          Thanks for the interest in the code.\n          The animations are great, right?","font:600 13px/1.45 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#F57106");}catch(e){}})();
