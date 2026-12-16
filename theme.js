/* Rihlat Aathaar: light or dark screen, chosen by the visitor and remembered on this device. */
(function () {
  var KEY = 'ra_theme', d = document.documentElement;
  function get() { try { return localStorage.getItem(KEY) || 'dark'; } catch (e) { return 'dark'; } }
  function apply(t) { d.classList.toggle('ra-light', t === 'light'); }
  apply(get());
  var css = document.createElement('style');
  css.textContent =
    /* Light screen: the night palette turned into a warm daylight one; photographs and films are kept as they are. */
    'html.ra-light{filter:invert(1) hue-rotate(180deg) sepia(.12);background:#fff}' +
    'html.ra-light img,html.ra-light video,html.ra-light canvas,html.ra-light iframe,html.ra-light svg image,' +
    'html.ra-light [style*="url("]{filter:invert(1) hue-rotate(180deg)}' +
    'html.ra-light [style*="url("] img,html.ra-light [style*="url("] video{filter:none}' +
    /* the opening picture of each page stays as designed, so its words stay readable over the photograph */
    'html.ra-light :is(#root>section:first-child,#root>div>section:first-child):has(img:not([src*="logo"]):not([src*="emblem"]),video,canvas,[style*="url("]){filter:invert(1) hue-rotate(180deg)}' +
    'html.ra-light :is(#root>section:first-child,#root>div>section:first-child):has(img:not([src*="logo"]):not([src*="emblem"]),video,canvas,[style*="url("]) :is(img,video,canvas,[style*="url("]){filter:none}' +
    /* chosen options: a soft gold tint instead of the night-time burgundy */
    'html.ra-light [aria-pressed="true"]{background:rgba(227,185,85,.28)!important}' +
    '.ra-theme{position:fixed;left:18px;bottom:18px;z-index:9999;display:flex;align-items:center;gap:8px;padding:9px 14px;border-radius:22px;' +
    'border:1px solid rgba(227,185,85,.6);background:rgba(10,22,40,.85);color:#E6CE96;font:500 13px Figtree,system-ui,sans-serif;cursor:pointer;' +
    'backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}.ra-theme:hover{border-color:#E3B955}';
  (document.head || d).appendChild(css);
  function button() {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'ra-theme';
    var paint = function () { var light = get() === 'light';
      b.innerHTML = light ? '☾ <span>Dark screen</span>' : '☀ <span>Light screen</span>';
      b.setAttribute('aria-label', light ? 'Switch to dark screen' : 'Switch to light screen'); };
    b.onclick = function () { var t = get() === 'light' ? 'dark' : 'light'; try { localStorage.setItem(KEY, t); } catch (e) {} apply(t); paint(); };
    paint(); document.body.appendChild(b);
  }
  if (document.body) button(); else document.addEventListener('DOMContentLoaded', button);
})();
