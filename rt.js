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
    tpl = tpl.replace(/\son(Click|Change)="\{\{([^}]+)\}\}"/g, function (m, ev, p) {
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
        root.innerHTML = html; last = key;
        root.querySelectorAll('select[value]').forEach(function (s) { s.value = s.getAttribute('value'); });
        window.scrollTo(0, y);
      }
      var hs = handlers;
      root.querySelectorAll('[data-ev-click]').forEach(function (el) { el.onclick = function (e) { hs[+el.getAttribute('data-ev-click')](e); }; });
      root.querySelectorAll('[data-ev-change]').forEach(function (el) { el.onchange = function (e) { hs[+el.getAttribute('data-ev-change')](e); }; });
    }
  };
})();
