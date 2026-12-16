/* Rihlat Aathaar planning logic, shared by the booking page and the back office.
   Tour length from the chosen sites, free time slots per vehicle, and the best vehicle for a booking. */
(function (root) {
  var SITES = [
    {id: "thawr", en: "Jabal Thawr", ar: "جبل ثور", lat: 21.3772, lon: 39.8497, img: "images/jabal-thawr.jpg", visit: 30},
    {id: "arafat", en: "Arafat · Jabal al-Rahmah", ar: "عرفات · جبل الرحمة", lat: 21.3549, lon: 39.984, img: "images/jabal-al-rahmah.jpg", visit: 40},
    {id: "muzdalifah", en: "Muzdalifah", ar: "مزدلفة", lat: 21.3861, lon: 39.9128, img: "images/muzdalifah.jpg", visit: 20},
    {id: "mina", en: "Mina", ar: "منى", lat: 21.4147, lon: 39.8789, img: "images/mina.jpg", visit: 25},
    {id: "hira", en: "Jabal al-Nour · Cave of Hira", ar: "جبل النور · غار حراء", lat: 21.4577, lon: 39.8594, img: "images/jabal-al-nour.jpg", visit: 40},
    {id: "mualla", en: "Jannat al-Muʿalla", ar: "مقبرة المعلاة", lat: 21.4313, lon: 39.8293, img: "images/jannat-al-mualla.jpg", visit: 20},
    {id: "jinn", en: "Masjid al-Jinn", ar: "مسجد الجن", lat: 21.4290, lon: 39.8284, img: "images/masjid-al-jinn.jpg", visit: 15},
    {id: "aisha", en: "Masjid Aisha (al-Tanʿim)", ar: "مسجد عائشة (التنعيم)", lat: 21.4706, lon: 39.7848, img: "images/masjid-aisha.jpg", visit: 30},
    {id: "nimrah", en: "Masjid Nimrah", ar: "مسجد نمرة", lat: 21.3534, lon: 39.9665, img: "images/mosque-night.jpg", visit: 20},
    {id: "zubaida", en: "Canal of Zubaida", ar: "عين زبيدة", lat: 21.3610, lon: 39.9520, img: "images/mosque-night.jpg", visit: 15}
  ];
  var HOTEL = {lat: 21.4225, lon: 39.8262};
  // website site ids that are stops on the tablet tour
  var WEB_TO_TOUR = {nour: "hira", rahmah: "arafat", thawr: "thawr", mina: "mina", muzdalifah: "muzdalifah",
                     mualla: "mualla", jin: "jinn", aisha: "aisha", nimrah: "nimrah", zubaida: "zubaida"};
  function tourSites(webIds) { var o = []; (webIds || []).forEach(function (w) { var t = WEB_TO_TOUR[w]; if (t && o.indexOf(t) < 0) o.push(t); }); return order(o); }            // hotels around the Haram
  var DEFAULTS = {
    bufferMin: 30,              // between trips: traffic, cleaning, tablets reset
    roadFactor: 1.4,            // road distance vs straight line
    kmh: 28,                    // average city speed with traffic
    slotStart: "06:00", slotEnd: "20:00", slotStep: 30,
    shortMaxSites: 3,
    // Vehicle types as offered on the website. Prices are set by staff in the back office (0 = not set yet).
    classes: [
      {id: "sedan", name: "Toyota Camry", seats: 3, short: 0, full: 0},
      {id: "suv", name: "GMC Yukon", seats: 6, short: 0, full: 0},
      {id: "mpv", name: "Hyundai Staria", seats: 7, short: 0, full: 0},
      {id: "van", name: "Toyota Hiace", seats: 12, short: 0, full: 0}
    ]
  };

  function km(a, b) {
    var R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLon = (b.lon - a.lon) * Math.PI / 180;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(x));
  }
  function site(id) { for (var i = 0; i < SITES.length; i++) if (SITES[i].id === id) return SITES[i]; return null; }
  function cfgOf(c) { var o = {}, k; for (k in DEFAULTS) o[k] = DEFAULTS[k]; if (c) for (k in c) if (c[k] != null) o[k] = c[k]; return o; }
  function toMin(t) { var p = String(t || "0:0").split(":"); return (+p[0]) * 60 + (+p[1] || 0); }
  function toTime(m) { m = Math.round(m); var h = Math.floor(m / 60) % 24, n = m % 60; return (h < 10 ? "0" : "") + h + ":" + (n < 10 ? "0" : "") + n; }

  /** The shortest round trip from the hotel through the chosen sites (exact for up to 7 sites). */
  function order(ids) {
    var pts = ids.map(site).filter(Boolean);
    if (pts.length < 2) return pts.map(function (p) { return p.id; });
    var best = null, bestKm = Infinity;
    function loop(seq) {
      var d = 0, at = HOTEL;
      for (var i = 0; i < seq.length; i++) { d += km(at, seq[i]); at = seq[i]; }
      return d + km(at, HOTEL);
    }
    if (pts.length <= 7) {
      (function perm(done, left) {
        if (!left.length) { var d = loop(done); if (d < bestKm) { bestKm = d; best = done.slice(); } return; }
        for (var i = 0; i < left.length; i++) perm(done.concat([left[i]]), left.slice(0, i).concat(left.slice(i + 1)));
      })([], pts);
    } else {
      var left = pts.slice(), at = HOTEL; best = [];
      while (left.length) {
        var k = 0;
        for (var j = 1; j < left.length; j++) if (km(at, left[j]) < km(at, left[k])) k = j;
        at = left[k]; best.push(at); left.splice(k, 1);
      }
    }
    return best.map(function (p) { return p.id; });
  }

  /** Minutes from hotel pick-up to drop-off: driving plus time at each site. */
  function estimate(ids, c) {
    c = cfgOf(c);
    var visit = c.visit || {}, at = HOTEL, mins = 0;
    ids.forEach(function (id) {
      var s = site(id); if (!s) return;
      mins += km(at, s) * c.roadFactor / c.kmh * 60 + (visit[id] != null ? visit[id] : s.visit);
      at = s;
    });
    mins += km(at, HOTEL) * c.roadFactor / c.kmh * 60;
    return Math.ceil(mins / 15) * 15;                     // round up to a quarter hour
  }

  /** Vehicles that can take this group from start (minutes) for dur minutes; best fit first. */
  function freeVehicles(fleet, busy, start, dur, guests, c) {
    c = cfgOf(c);
    var end = start + dur;
    return fleet.filter(function (v) {
      if (v.active === false || (v.seats || 0) < guests) return false;
      if (v.shiftStart && start < toMin(v.shiftStart)) return false;
      if (v.shiftEnd && end > toMin(v.shiftEnd)) return false;
      return !busy.some(function (b) {
        return b.v === v.id && start < b.e + c.bufferMin && end + c.bufferMin > b.s;
      });
    }).sort(function (a, b) {
      var load = function (v) { return busy.filter(function (x) { return x.v === v.id; }).length; };
      return (a.seats - b.seats) || (load(a) - load(b)) || String(a.id).localeCompare(String(b.id));
    });
  }

  /** Every start time of the day, with whether a suitable vehicle is free. */
  function slots(fleet, busy, dur, guests, c, notBefore) {
    c = cfgOf(c);
    var out = [];
    for (var t = toMin(c.slotStart); t <= toMin(c.slotEnd); t += c.slotStep) {
      var ok = (notBefore == null || t >= notBefore) && freeVehicles(fleet, busy, t, dur, guests, c).length > 0;
      out.push({time: toTime(t), ok: ok});
    }
    return out;
  }

  /** Price for a vehicle class and number of sites (per vehicle, not per person). */
  function price(cls, nSites, c) {
    c = cfgOf(c);
    var k = (c.classes || []).filter(function (x) { return x.id === cls || x.name === cls; })[0];
    if (!k) return 0;
    return nSites <= c.shortMaxSites ? k.short : k.full;
  }

  /** The cheapest class that seats the group (for "from SAR …" on the website). */
  function classFor(guests, c) {
    c = cfgOf(c);
    var k = (c.classes || []).filter(function (x) { return x.seats >= guests; }).sort(function (a, b) { return a.seats - b.seats; })[0];
    return k || null;
  }

  /** Busy blocks for a day from its trips (cancelled ones ignored). */
  function busyFromTrips(trips, fleet, c) {
    return trips.filter(function (t) { return t.status !== "cancelled" && t.vehicle; }).map(function (t) {
      var s = toMin(t.time), d = t.durationMin || estimate(t.sites || [], c);
      return {v: t.vehicle, s: s, e: s + d, trip: t._id || ""};
    });
  }

  /** Tour length for a website booking: the tour stops plus about 30 minutes for each other Makkah site chosen. */
  function estimateWeb(webIds, c) {
    var stops = tourSites(webIds), extra = (webIds || []).filter(function (w) { return !WEB_TO_TOUR[w]; }).length;
    return (stops.length || extra) ? estimate(stops, c) + extra * 30 : 0;
  }

  root.RAPlan = {tourSites: tourSites, estimateWeb: estimateWeb, WEB_TO_TOUR: WEB_TO_TOUR, SITES: SITES, HOTEL: HOTEL, DEFAULTS: DEFAULTS, site: site, order: order, estimate: estimate, freeVehicles: freeVehicles,
                 slots: slots, price: price, classFor: classFor, busyFromTrips: busyFromTrips, toMin: toMin, toTime: toTime, km: km, cfgOf: cfgOf};
})(typeof window !== "undefined" ? window : this);
