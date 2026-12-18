/* Rihlat Aathaar — tiny page runtime: fills a page template from its Component and re-renders on state changes. */
(function () {
  var esc = function (v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var look = function (scope, path) {
    path = path.trim();
    if (path === 'true') return true; if (path === 'false') return false;
    var parts = path.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  };
  var handlers = [];
  var fill = function (tpl, scope) {
    // event attributes: onClick="{{ fn }}" / onChange="{{ fn }}"
    tpl = tpl.replace(/\son(Click|Change|Input|Focus)="\{\{([^}]+)\}\}"/g, function (m, ev, p) {
      var fn = look(scope, p); if (typeof fn !== 'function') return '';
      handlers.push(fn); return ' data-ev-' + ev.toLowerCase() + '="' + (handlers.length - 1) + '"';
    });
    return tpl.replace(/\{\{([^}]+)\}\}/g, function (m, p) { var v = look(scope, p); return typeof v === 'function' ? '' : esc(v); });
  };
  var expand = function (tpl, scope) {
    tpl = tpl.replace(/<sc-for list="\{\{([^}]+)\}\}" as="(\w+)"[^>]*>([\s\S]*?)<\/sc-for>/g, function (m, p, as, inner) {
      var list = look(scope, p) || [];
      return list.map(function (item, i) { var s = Object.create(scope); s[as] = item; s.$index = i; return fill(inner, s); }).join('');
    });
    tpl = tpl.replace(/<sc-if value="\{\{([^}]+)\}\}"[^>]*>([\s\S]*?)<\/sc-if>/g, function (m, p, inner) { return look(scope, p) ? inner : ''; });
    return fill(tpl, scope);
  };
  /* Update the page in place instead of rebuilding it, so an open date picker, a focused field or a dropdown is never torn down. */
  var morphAttrs = function (a, b) {
    for (var i = a.attributes.length - 1; i >= 0; i--) { var n = a.attributes[i].name; if (!b.hasAttribute(n)) a.removeAttribute(n); }
    for (var j = 0; j < b.attributes.length; j++) { var at = b.attributes[j]; if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value); }
  };
  var morph = function (a, b) {
    if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) { a.parentNode.replaceChild(b.cloneNode(true), a); return; }
    if (a.nodeType === 3 || a.nodeType === 8) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    if (a.nodeType !== 1) return;
    if (a.hasAttribute('data-keep')) return;   /* owned by a widget (e.g. a map): leave it alone */
    morphAttrs(a, b);
    var tag = a.nodeName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') {
      var v = b.getAttribute('value'); if (tag === 'TEXTAREA') v = b.value;
      if (a !== document.activeElement && v != null && a.value !== v && a.type !== 'checkbox' && a.type !== 'radio' && a.type !== 'file') a.value = v;
      if (a.type === 'checkbox' || a.type === 'radio') a.checked = b.hasAttribute('checked');
      return;
    }
    morphKids(a, b);
  };
  var morphKids = function (a, b) {
    var bk = b.childNodes, i;
    for (i = 0; i < bk.length; i++) { if (a.childNodes[i]) morph(a.childNodes[i], bk[i]); else a.appendChild(bk[i].cloneNode(true)); }
    while (a.childNodes.length > bk.length) a.removeChild(a.lastChild);
  };
  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (patch) { for (var k in patch) this.state[k] = patch[k]; window.RT.render(); };
  DCLogic.prototype.forceUpdate = function () { window.RT.render(); };
  window.DCLogic = DCLogic;
  var comp, root, tpl, last = null;
  window.RT = {
    mount: function (Component) {
      root = document.getElementById('root'); tpl = document.getElementById('tpl').textContent;
      comp = new Component({}); this.render();
      if (comp.componentDidMount) comp.componentDidMount();
    },
    render: function () {
      handlers = [];
      var html = expand(tpl, comp.renderVals() || {});
      var key = html.replace(/data-ev-\w+="\d+"/g, '');
      if (key !== last) {
        var y = window.scrollY;
        if (last === null) root.innerHTML = html;
        else { var fresh = document.createElement(root.tagName); fresh.innerHTML = html; morphKids(root, fresh); }
        last = key;
        root.querySelectorAll('select[value]').forEach(function (s) { if (s !== document.activeElement) s.value = s.getAttribute('value'); });
        if (window.scrollY !== y) window.scrollTo(0, y);
      }
      var hs = handlers;
      root.querySelectorAll('[data-ev-click]').forEach(function (el) { el.onclick = function (e) { hs[+el.getAttribute('data-ev-click')](e); }; });
      root.querySelectorAll('[data-ev-change]').forEach(function (el) { el.onchange = function (e) { hs[+el.getAttribute('data-ev-change')](e); }; });
      root.querySelectorAll('[data-ev-input]').forEach(function (el) { el.oninput = function (e) { hs[+el.getAttribute('data-ev-input')](e); }; });
      root.querySelectorAll('[data-ev-focus]').forEach(function (el) { el.onfocus = function (e) { hs[+el.getAttribute('data-ev-focus')](e); }; });
    }
  };
})();
