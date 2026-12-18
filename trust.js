/* Business details (commercial registration, licence, WhatsApp, email, address) entered in the back office Setup page.
   Shown in the footer of every page, and on About us; each item appears only when it has been filled in. */
(function () {
  var C = {projectId: "rihlat-athar", fsBase: "https://firestore.googleapis.com/v1"};
  try { var o = JSON.parse(localStorage.getItem("ra_cfg") || "{}"); if (o.fsBase) C.fsBase = o.fsBase; if (o.projectId) C.projectId = o.projectId; } catch (e) {}
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"}[c]; }); };
  var AR = document.documentElement.lang === "ar";
  var L = AR ? {cr: "السجل التجاري", lic: "ترخيص وزارة السياحة", wa: "واتساب", office: "المكتب", email: "البريد"} : {cr: "CR", lic: "Ministry of Tourism licence", wa: "WhatsApp", office: "Office", email: "Email"};
  var fill = function (cfg) {
    var wa = String(cfg.waNumber || "").replace(/\D/g, "");
    document.querySelectorAll("[data-wa]").forEach(function (a) { if (wa) { a.href = "https://wa.me/" + wa; a.style.display = ""; } });
    var parts = [];
    if (cfg.crNumber) parts.push(L.cr + " " + esc(cfg.crNumber));
    if (cfg.licence) parts.push(L.lic + " " + esc(cfg.licence));
    if (wa) parts.push(L.wa + ' <a dir="ltr" href="https://wa.me/' + wa + '" target="_blank" rel="noopener" style="color: inherit">+' + wa + '</a>');
    if (cfg.email) parts.push('<a href="mailto:' + esc(cfg.email) + '" style="color: inherit">' + esc(cfg.email) + '</a>');
    if (cfg.address) parts.push(esc(cfg.address));
    if (!parts.length) return;
    document.querySelectorAll("footer").forEach(function (f) {
      if (f.querySelector(".ra-trust")) return;
      var d = document.createElement("div"); d.className = "ra-trust";
      d.style.cssText = "padding: 10px 6vw 14px; font-size: 12.5px; line-height: 1.7; color: #A9B4C4; border-top: 1px solid rgba(227,185,85,0.18)";
      d.innerHTML = parts.join(" &nbsp;·&nbsp; "); f.appendChild(d);
    });
    var box = document.getElementById("trust");
    if (box) {
      var rows = [];
      if (cfg.crNumber)  rows.push("<b style='color:#E6CE96;font-weight:500'>" + (AR ? L.cr : "Commercial registration") + ":</b> " + esc(cfg.crNumber));
      if (cfg.licence) rows.push("<b style='color:#E6CE96;font-weight:500'>" + L.lic + ":</b> " + esc(cfg.licence));
      if (cfg.address) rows.push("<b style='color:#E6CE96;font-weight:500'>" + L.office + ":</b> " + esc(cfg.address));
      if (wa) rows.push("<b style='color:#E6CE96;font-weight:500'>" + L.wa + ":</b> <a dir='ltr' href='https://wa.me/" + wa + "' style='color:inherit'>+" + wa + "</a>");
      if (cfg.email) rows.push("<b style='color:#E6CE96;font-weight:500'>" + L.email + ":</b> <a href='mailto:" + esc(cfg.email) + "' style='color:inherit'>" + esc(cfg.email) + "</a>");
      box.innerHTML = rows.join("<br>"); box.style.display = "block";
    }
  };
  var dec = function (v) { return v && ("stringValue" in v) ? v.stringValue : ""; };
  fetch(C.fsBase + "/projects/" + C.projectId + "/databases/(default)/documents/public/config").then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (!d || !d.fields) return; var f = d.fields, cfg = {};
    ["crNumber", "licence", "waNumber", "email", "address"].forEach(function (k) { cfg[k] = dec(f[k]); });
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { fill(cfg); }); else fill(cfg);
  }).catch(function () {});
})();
