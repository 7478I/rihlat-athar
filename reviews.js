/* Guest reviews on the home page: shows the reviews the team approved in the back office (public/reviews),
   and lets guests leave one (saved as "pending" until the team approves it). */
(function () {
  var C = {projectId: "rihlat-athar", fsBase: "https://firestore.googleapis.com/v1"};
  try { var o = JSON.parse(localStorage.getItem("ra_cfg") || "{}"); if (o.fsBase) C.fsBase = o.fsBase; if (o.projectId) C.projectId = o.projectId; } catch (e) {}
  var base = function () { return C.fsBase + "/projects/" + C.projectId + "/databases/(default)/documents/"; };
  var box = document.getElementById("reviews");
  if (!box) return;
  var LANG = {en: "English", ar: "العربية", ur: "اردو", id: "Bahasa Indonesia", ms: "Bahasa Melayu", tr: "Türkçe", bn: "বাংলা", fr: "Français"};
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"}[c]; }); };
  var star = function (n) { var h = ""; for (var i = 1; i <= 5; i++) h += '<span class="' + (i <= n ? "on" : "") + '">★</span>'; return h; };
  function dec(v) {
    if (!v) return null;
    if ("stringValue" in v) return v.stringValue; if ("integerValue" in v) return +v.integerValue; if ("doubleValue" in v) return v.doubleValue;
    if ("arrayValue" in v) return (v.arrayValue.values || []).map(dec);
    if ("mapValue" in v) { var o = {}, f = v.mapValue.fields || {}; for (var k in f) o[k] = dec(f[k]); return o; }
    return null;
  }
  function month(d) { try { return new Date(d + "-15T12:00:00").toLocaleDateString("en-GB", {month: "long", year: "numeric"}); } catch (e) { return ""; } }

  var list = [], showAll = false;
  function render() {
    var n = list.length, avg = n ? list.reduce(function (s, r) { return s + (r.rating || 0); }, 0) / n : 0;
    var shown = showAll ? list : list.slice(0, 6);
    var h = '<div class="rv-in"><p class="rv-eye">Guest reflections</p><h2>Words from those who travelled with us</h2>';
    if (n) h += '<p class="rv-sum"><span class="rv-stars">' + star(Math.round(avg)) + '</span> ' + avg.toFixed(1) + ' out of 5 · ' + n + ' review' + (n > 1 ? "s" : "") + '</p>';
    h += '<div class="rv-grid">' + shown.map(function (r) {
      return '<figure class="rv-card"><div class="rv-stars">' + star(r.rating) + '</div><blockquote dir="auto">' + esc(r.comment) + '</blockquote><figcaption>'
        + esc(r.name || "A guest") + '<span>' + esc([r.source === "tour" ? "On the tour" : "", LANG[r.lang] && r.lang !== "en" ? LANG[r.lang] : "", month(r.month)].filter(Boolean).join(" · ")) + '</span></figcaption></figure>';
    }).join("") + '</div>';
    if (n > 6 && !showAll) h += '<button type="button" class="rv-more" id="rvMore">Read all ' + n + ' reviews</button>';
    if (!n) h += '<p class="rv-empty">Our first guests\u2019 words will appear here soon.</p>';
    h += '<details id="review" class="rv-form"' + (location.hash === "#review" ? " open" : "") + '><summary>Travelled with us? Share your experience</summary>'
      + '<form id="rvForm" novalidate><div class="rv-pick" role="radiogroup" aria-label="Your rating">' + [1, 2, 3, 4, 5].map(function (i) { return '<button type="button" data-v="' + i + '" aria-label="' + i + ' star' + (i > 1 ? "s" : "") + '">★</button>'; }).join("") + '</div>'
      + '<label>Your name <small>(as you would like it shown, e.g. "Aisha, London")</small><input id="rvName" maxlength="60"></label>'
      + '<label>Your words<textarea id="rvText" rows="4" maxlength="800" dir="auto"></textarea></label>'
      + '<label>Booking reference <small>(optional)</small><input id="rvRef" maxlength="20" placeholder="RA-…"></label>'
      + '<button type="submit" class="rv-send">Send review</button><p class="rv-note" id="rvNote">Reviews are read by our team before they appear here.</p></form></details>'
      + '<p class="rv-staff"><a href="staff.html" target="_blank" rel="noopener">Staff</a></p></div>';
    box.innerHTML = h;
    if (location.hash === "#review" && !render.done) { render.done = true; setTimeout(function () { document.getElementById("review").scrollIntoView({behavior: "smooth"}); }, 300); }
    var more = document.getElementById("rvMore"); if (more) more.onclick = function () { showAll = true; render(); };
    var rating = 0, picks = box.querySelectorAll(".rv-pick button");
    picks.forEach(function (b) { b.onclick = function () { rating = +b.dataset.v; picks.forEach(function (x) { x.classList.toggle("on", +x.dataset.v <= rating); }); }; });
    document.getElementById("rvForm").onsubmit = function (e) {
      e.preventDefault();
      var note = document.getElementById("rvNote"), text = document.getElementById("rvText").value.trim(), name = document.getElementById("rvName").value.trim();
      if (!rating) { note.textContent = "Please choose a star rating."; return; }
      if (text.length < 5) { note.textContent = "Please write a few words."; return; }
      var f = {status: {stringValue: "pending"}, rating: {integerValue: String(rating)}, comment: {stringValue: text}, name: {stringValue: name},
        ref: {stringValue: document.getElementById("rvRef").value.trim()}, lang: {stringValue: (navigator.language || "en").slice(0, 2)},
        source: {stringValue: "web"}, at: {stringValue: new Date().toISOString()}};
      var btn = box.querySelector(".rv-send"); btn.disabled = true;
      fetch(base() + "reviews", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({fields: f})})
        .then(function (r) { if (!r.ok) throw 0; document.getElementById("rvForm").innerHTML = '<p class="rv-thanks">JazakAllahu khayran. Your review has reached our team and will appear here once it is read.</p>'; })
        .catch(function () { btn.disabled = false; note.textContent = "It could not be sent just now. Please try again in a moment."; });
    };
  }
  fetch(base() + "public/reviews").then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    var items = d && d.fields && dec(d.fields.items);
    list = (items || []).filter(function (r) { return r && r.comment; });
    render();
  }).catch(render);
})();
