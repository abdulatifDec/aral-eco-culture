/* ARAL ECO-CULTURE — application logic (vanilla JS, no build step) */
(function () {
  "use strict";
  var D = window.AEC, T = D.I18N, C = D.CONFIG;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- storage ---------- */
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- state ---------- */
  var PL = {}; D.PLACES.forEach(function (p) { PL[p.id] = p; });
  var lang = LS.get("aec-lang", null);
  if (!T[lang]) { var n = (navigator.language || "ru").slice(0, 2); lang = T[n] ? n : "ru"; }
  var plan = LS.get("aec-plan", []).filter(function (id) { return PL[id]; });
  var filter = "all";
  var map = null, markers = {}, shoreLayer = null, routeLayer = null;
  var ICON = { museum: "🏛️", history: "🏺", stop: "🛣️", nature: "🌿" };
  var OP = {}; (D.OPERATORS || []).forEach(function (o) { OP[o.id] = o; });

  function t(k) { return (T[lang] && T[lang][k]) || T.en[k] || k; }
  function nm(p) { return p.name[lang] || p.name.en; }
  function ds(p) { return p.desc[lang] || p.desc.en; }

  /* ---------- static texts ---------- */
  function applyStatic() {
    document.documentElement.lang = lang;
    $$("[data-t]").forEach(function (e) { e.innerHTML = t(e.getAttribute("data-t")); });
    $$("[data-alt]").forEach(function (e) { e.alt = t(e.getAttribute("data-alt")); });
    $$(".lang button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-l") === lang); });
    var skip = $(".skip"); if (skip) skip.textContent = { ru: "К содержимому", uz: "Mazmunga o‘tish", en: "Skip to content" }[lang];
  }

  /* ---------- then & now map (traced from the real map image) ---------- */
  function buildCompare() {
    var all = D.SHORE.concat.apply(D.SHORE, D.WATER);
    var lats = all.map(function (p) { return p[0]; }), lons = all.map(function (p) { return p[1]; });
    var pad = 0.22;
    var la1 = Math.max.apply(null, lats) + pad, la0 = Math.min.apply(null, lats) - pad;
    var lo0 = Math.min.apply(null, lons) - pad, lo1 = Math.max.apply(null, lons) + pad + 0.55;
    var k = Math.cos(((la0 + la1) / 2) * Math.PI / 180), W = 320, sc = W / ((lo1 - lo0) * k), H = (la1 - la0) * sc;
    function P(la, lo) { return ((lo - lo0) * k * sc).toFixed(1) + "," + ((la1 - la) * sc).toFixed(1); }
    function poly(a, f) { return "<polygon points='" + a.map(function (p) { return P(p[0], p[1]); }).join(" ") + "' fill='" + f + "' stroke='" + f + "' stroke-width='1' stroke-linejoin='round'/>"; }
    var g = "", o, a;
    for (o = Math.ceil(lo0); o <= Math.floor(lo1); o++) { var x = ((o - lo0) * k * sc).toFixed(1); g += "<line x1='" + x + "' y1='0' x2='" + x + "' y2='" + H.toFixed(1) + "' stroke='#000' stroke-opacity='.08'/><text x='" + (+x + 2) + "' y='" + (H - 4).toFixed(1) + "' font-size='7' fill='#7a6636'>" + o + "°E</text>"; }
    for (a = Math.ceil(la0); a <= Math.floor(la1); a++) { var y = ((la1 - a) * sc).toFixed(1); g += "<line x1='0' y1='" + y + "' x2='" + W + "' y2='" + y + "' stroke='#000' stroke-opacity='.08'/><text x='3' y='" + (y - 2) + "' font-size='7' fill='#7a6636'>" + a + "°N</text>"; }
    var cx = 0, cy = 0; D.SHORE.forEach(function (p) { cy += p[0]; cx += p[1]; });
    var ct = P(cy / D.SHORE.length, cx / D.SHORE.length).split(",");
    var cities = D.CITIES.map(function (c) {
      var q = P(c.lat, c.lng).split(",");
      return "<circle cx='" + q[0] + "' cy='" + q[1] + "' r='3' fill='#c33' stroke='#fff' stroke-width='1'/><text x='" + (+q[0] + c.dx) + "' y='" + (+q[1] + 3) + "' font-size='9' fill='#222' text-anchor='" + (c.dx > 0 ? "start" : "end") + "'>" + c.n + "</text>";
    }).join("");
    var water = D.WATER.map(function (w) { return poly(w, "#2c86c9"); }).join("");
    $("#cm").innerHTML = "<svg viewBox='0 0 " + W + " " + H.toFixed(0) + "' role='img' aria-label='Aral Sea 1960 and today'><rect width='" + W + "' height='" + H.toFixed(0) + "' fill='#eadfc2'/>" + g +
      poly(D.SHORE, "#d8c48f") + "<text x='" + ct[0] + "' y='" + ct[1] + "' font-size='10' fill='#7a6636' text-anchor='middle'>Aralkum</text>" +
      "<g id='g60'>" + poly(D.SHORE, "#2c86c9") + "</g><g id='g26'>" + water + "</g>" + cities + "</svg>";
    var sl = $("#sl"), yr = $("#yr");
    sl.addEventListener("input", function () {
      var v = sl.value / 100;
      $("#g60").setAttribute("opacity", 1 - v);
      yr.textContent = 1960 + Math.round(v * 66);   /* 1960 → 2026 : change 1960 / 66 here */
    });
  }

  /* ---------- helpers ---------- */
  function gm(p) { return "https://www.google.com/maps/search/?api=1&query=" + p.lat + "," + p.lng; }
  function hav(a, b) {
    var R = 6371, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r;
    var h = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function legKm(a, b) {
    if (a === b) return 0;
    var v = D.LEGS[a + "|" + b]; if (v === undefined) v = D.LEGS[b + "|" + a];
    return v !== undefined ? v : Math.round(hav(PL[a], PL[b]) * 1.3);
  }
  function hhmm(min) { min = ((Math.round(min) % 1440) + 1440) % 1440; var h = Math.floor(min / 60), m = min % 60; return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m; }
  function toMin(s) { var a = (s || "08:00").split(":"); return (+a[0]) * 60 + (+a[1] || 0); }
  function dur(min) { min = Math.round(min); var h = Math.floor(min / 60), m = min % 60, s = []; if (h) s.push(h + " " + t("hL")); if (m || !h) s.push(m + " " + t("minL")); return s.join(" "); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------- map ---------- */
  function popupHtml(p) {
    var inPlan = plan.indexOf(p.id) > -1;
    return "<b>" + esc(nm(p)) + "</b><br>" + esc(ds(p)) + "<br><small>" + esc(t("approx")) + "</small>" +
      "<div class='pop-actions'><a class='alt' href='" + gm(p) + "' target='_blank' rel='noopener'>" + esc(t("bGm")) + "</a>" +
      "<button type='button' data-add='" + p.id + "'>" + esc(inPlan ? t("bRemove") : t("bAdd")) + "</button></div>";
  }
  function buildMarkers() {
    if (!map) return;
    Object.keys(markers).forEach(function (k) { map.removeLayer(markers[k]); }); markers = {};
    D.PLACES.forEach(function (p) {
      if (filter !== "all" && p.cat !== filter) return;
      var icon = L.divIcon({ className: "", html: "<div class='pin" + (plan.indexOf(p.id) > -1 ? " in" : "") + "'><span>" + ICON[p.cat] + "</span></div>", iconSize: [34, 34], iconAnchor: [17, 38], popupAnchor: [0, -36] });
      markers[p.id] = L.marker([p.lat, p.lng], { icon: icon, title: nm(p), keyboard: true }).addTo(map).bindPopup(popupHtml(p), { maxWidth: 280 });
    });
    if (filter === "all" || filter === "agency") (D.OPERATORS || []).forEach(function (o) {
      var icon = L.divIcon({ className: "", html: "<div class='pin ag'><span>🧭</span></div>", iconSize: [34, 34], iconAnchor: [17, 38], popupAnchor: [0, -36] });
      markers["op:" + o.id] = L.marker([o.lat, o.lng], { icon: icon, title: o.name, keyboard: true }).addTo(map).bindPopup(opPopup(o), { maxWidth: 300 });
    });
  }
  function gmq(o) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(o.address); }
  function phoneLinks(o) { return (o.phones || []).map(function (p) { return "<a href='tel:" + esc(p.replace(/[^+\d]/g, "")) + "'>" + esc(p) + "</a>"; }).join(" · "); }
  function opPopup(o) {
    return "<b>" + esc(o.name) + "</b><br>" + esc(o.address) + "<br>" + phoneLinks(o) + "<br><small>" + esc(t("opApprox")) + "</small>" +
      "<div class='pop-actions'><a class='alt' href='" + gmq(o) + "' target='_blank' rel='noopener'>" + esc(t("bGm")) + "</a></div>";
  }
  function resetView() {
    if (!map) return;
    if (filter === "agency") {
      var pts = (D.OPERATORS || []).map(function (o) { return [o.lat, o.lng]; });
      if (pts.length) map.fitBounds(L.latLngBounds(pts), { padding: [60, 60], maxZoom: 12 });
    } else map.setView(C.START, C.ZOOM);
  }
  function focusOp(id) {
    var o = OP[id]; if (!o) return;
    document.getElementById("map").scrollIntoView();
    if (!map) return;
    if (filter !== "all" && filter !== "agency") { filter = "all"; renderChips(); buildMarkers(); }
    map.setView([o.lat, o.lng], 12);
    if (markers["op:" + id]) markers["op:" + id].openPopup();
  }
  function initMap() {
    if (typeof L === "undefined") { $("#leaflet").hidden = true; $("#mapFail").hidden = false; $("#itinMap").setAttribute("data-nomap", "1"); return; }
    map = L.map("leaflet", { scrollWheelZoom: false }).setView(C.START, C.ZOOM);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap contributors" }).addTo(map);
    shoreLayer = L.polygon(D.SHORE, { color: "#e53935", weight: 2, dashArray: "6 4", fillColor: "#2c86c9", fillOpacity: 0.25 }).addTo(map);
    routeLayer = L.layerGroup().addTo(map);
    map.on("focus", function () { map.scrollWheelZoom.enable(); });
    map.on("blur", function () { map.scrollWheelZoom.disable(); });
    map.on("popupopen", function (e) {
      $$("[data-add]", e.popup.getElement()).forEach(function (b) { b.onclick = function () { togglePlan(b.getAttribute("data-add")); map.closePopup(); }; });
    });
    $("#shoreToggle").addEventListener("change", function (e) { if (e.target.checked) shoreLayer.addTo(map); else map.removeLayer(shoreLayer); });
    buildMarkers();
  }
  function focusPlace(id) {
    if (!map || !markers[id]) { var el = document.getElementById("map"); if (el) el.scrollIntoView(); return; }
    document.getElementById("map").scrollIntoView();
    map.setView([PL[id].lat, PL[id].lng], 11); markers[id].openPopup();
  }

  /* ---------- chips / places / operators ---------- */
  function renderChips() {
    var items = [["all", "fAll"], ["museum", "cMuseum"], ["history", "cHistory"], ["stop", "cStop"], ["agency", "cAgency"]];
    $("#chips").innerHTML = items.map(function (i) { return "<button type='button' class='chip" + (filter === i[0] ? " on" : "") + "' data-f='" + i[0] + "'>" + esc(t(i[1])) + "</button>"; }).join("");
    $$(".chip").forEach(function (b) { b.onclick = function () { filter = b.getAttribute("data-f"); renderChips(); buildMarkers(); resetView(); }; });
  }
  function renderPlaces() {
    $("#places").innerHTML = D.ORDER.map(function (id) {
      var p = PL[id], inPlan = plan.indexOf(id) > -1;
      return "<article class='place'><h4>" + ICON[p.cat] + " " + esc(nm(p)) + "</h4><p>" + esc(ds(p)) + "</p>" +
        "<div class='acts'><button type='button' class='btn small ghost' data-show='" + id + "'>" + esc(t("bShow")) + "</button>" +
        "<a class='btn small ghost' href='" + gm(p) + "' target='_blank' rel='noopener'>" + esc(t("bGm")) + "</a>" +
        "<button type='button' class='btn small' data-add='" + id + "'>" + esc(inPlan ? t("bRemove") : t("bAdd")) + "</button></div></article>";
    }).join("");
    $$("#places [data-show]").forEach(function (b) { b.onclick = function () { focusPlace(b.getAttribute("data-show")); }; });
    $$("#places [data-add]").forEach(function (b) { b.onclick = function () { togglePlan(b.getAttribute("data-add")); }; });
    var a = PL.nukus, b = PL.museum, w = PL.kungrad;
    $("#gmRoute").href = "https://www.google.com/maps/dir/?api=1&origin=" + a.lat + "," + a.lng + "&destination=" + b.lat + "," + b.lng + "&waypoints=" + w.lat + "," + w.lng + "&travelmode=driving";
  }
  function renderOps() {
    var ops = D.OPERATORS || [];
    if (!ops.length) { $("#opsList").innerHTML = "<article class='place'><p>" + esc(t("opsEmpty")) + "</p></article>"; return; }
    $("#opsList").innerHTML = ops.map(function (o) {
      return "<article class='place'><h4>🧭 " + esc(o.name) + "</h4><p>" + esc(o.note[lang] || o.note.en) + "</p><p>📍 " + esc(o.address) + "</p><p>📞 " + phoneLinks(o) + "</p><div class='acts'>" +
        "<button type='button' class='btn small' data-opplan='" + o.id + "'>" + esc(t("inPlanner")) + "</button>" +
        "<button type='button' class='btn small ghost' data-opshow='" + o.id + "'>" + esc(t("onMap")) + "</button>" +
        (o.url ? "<a class='btn small ghost' href='" + esc(o.url) + "' target='_blank' rel='noopener'>" + esc(t("site")) + "</a>" : "") + "</div></article>";
    }).join("");
    $$("#opsList [data-opshow]").forEach(function (b) { b.onclick = function () { focusOp(b.getAttribute("data-opshow")); }; });
    $$("#opsList [data-opplan]").forEach(function (b) { b.onclick = function () { $("#trip").value = "op:" + b.getAttribute("data-opplan"); renderItin(); document.getElementById("planner").scrollIntoView(); }; });
  }

  /* ---------- planner ---------- */
  function sortedPlan() { return D.ORDER.filter(function (id) { return plan.indexOf(id) > -1 && id !== "nukus"; }); }
  function togglePlan(id) {
    var i = plan.indexOf(id); if (i > -1) plan.splice(i, 1); else plan.push(id);
    LS.set("aec-plan", plan);
    if (i === -1 && $("#trip").value !== "custom") { $("#trip").value = "custom"; $("#start").value = "08:00"; }
    renderPlaces(); buildMarkers(); renderItin();
  }
  function buildDay(stops, start, speed) {
    var tm = toMin(start), rows = [], km = 0, drive = 0, startT = tm;
    stops.forEach(function (id, i) {
      if (i > 0) {
        var d = legKm(stops[i - 1], id), m = Math.round(d / speed * 60);
        rows.push({ type: "drive", from: stops[i - 1], to: id, km: d, at: tm, min: m }); tm += m; km += d; drive += m;
      }
      var dw = PL[id].dwell || 0;
      rows.push({ type: "stop", id: id, arr: tm, dep: tm + dw, dw: dw, first: i === 0, last: i === stops.length - 1 }); tm += dw;
    });
    return { rows: rows, km: km, drive: drive, start: startT, end: tm };
  }
  function renderTripOptions() {
    var sel = $("#trip"), cur = sel.value;
    $$("option[data-op]", sel).forEach(function (o) { o.remove(); });
    (D.OPERATORS || []).forEach(function (o) {
      var op = document.createElement("option"); op.value = "op:" + o.id; op.setAttribute("data-op", "1");
      op.textContent = "🧭 " + o.name.replace(/ \(.*\)$/, "") + " — " + t("opLbl").toLowerCase();
      sel.appendChild(op);
    });
    if ($$("option", sel).some(function (o) { return o.value === cur; })) sel.value = cur;
  }
  function renderAgency(id) {
    var o = OP[id], box = $("#agency"); if (!o) { box.innerHTML = ""; return; }
    var li = "";
    if (o.phones && o.phones.length) li += "<li>📞 <b>" + esc(t("phoneL")) + ":</b> " + phoneLinks(o) + "</li>";
    if (o.email) li += "<li>✉️ <b>" + esc(t("emailL")) + ":</b> <a href='mailto:" + esc(o.email) + "'>" + esc(o.email) + "</a></li>";
    li += o.url ? "<li>🌐 <b>" + esc(t("webL")) + ":</b> <a href='" + esc(o.url) + "' target='_blank' rel='noopener'>" + esc(o.url.replace(/^https?:\/\//, "")) + "</a></li>" : "<li>🌐 " + esc(t("noWeb")) + "</li>";
    (o.social || []).forEach(function (x) { li += "<li>🔗 <a href='" + esc(x.u) + "' target='_blank' rel='noopener'>" + esc(x.n) + "</a></li>"; });
    box.innerHTML = "<div class='agency'><h3>🧭 " + esc(o.name) + "</h3><p class='meta'>" + esc(o.city[lang] || o.city.en) + "</p>" +
      "<p>" + esc(o.note[lang] || o.note.en) + "</p>" +
      "<p><b>📍 " + esc(t("addr")) + ":</b> " + esc(o.address) + "</p>" +
      "<div class='acts'><button type='button' class='btn small' data-opmap='" + o.id + "'>" + esc(t("onMap")) + "</button><a class='btn small ghost' href='" + gmq(o) + "' target='_blank' rel='noopener'>" + esc(t("bGm")) + "</a></div>" +
      "<h4>" + esc(t("contactsT")) + "</h4><ul>" + li + "</ul><p class='note'>" + esc(o.verify[lang] || o.verify.en) + " " + esc(t("verifyOp")) + "</p>" +
      "<div class='sol'>" + t("agencyPlan") + "</div><h4>" + esc(t("askT")) + "</h4><ul>" + t("askList") + "</ul>" + "</div>";
    $("[data-opmap]", box).onclick = function () { focusOp(o.id); };
  }
  function renderItin() {
    var trip = $("#trip").value, start = $("#start").value || "08:00", speed = +$("#speed").value || 65;
    var isOp = trip.indexOf("op:") === 0;
    $("#lblStart").hidden = $("#lblSpeed").hidden = isOp; $("#itinWrap").hidden = isOp; $("#agency").hidden = !isOp;
    if (isOp) { renderAgency(trip.slice(3)); return; }
    var box = $("#itin"), mp = $("#myplan"), btn = $("#itinMap");
    mp.hidden = trip !== "custom";
    var days;
    if (trip === "custom") {
      var sp = sortedPlan();
      $("#planList").innerHTML = sp.map(function (id) { return "<li><span>" + ICON[PL[id].cat] + " " + esc(nm(PL[id])) + "</span><button type='button' class='btn small ghost' data-rm='" + id + "'>✕</button></li>"; }).join("");
      $$("#planList [data-rm]").forEach(function (b) { b.onclick = function () { togglePlan(b.getAttribute("data-rm")); }; });
      if (!sp.length) { box.innerHTML = "<p class='note'>" + esc(t("planEmpty")) + "</p>"; btn.hidden = true; routeStops = []; return; }
      days = [{ stops: ["nukus"].concat(sp, ["nukus"]), start: start }];
    } else {
      days = D.PRESETS[trip].days.map(function (d, i) { return { stops: d.stops, start: i === 0 ? start : d.start, night: d.night }; });
    }
    var html = "", all = [];
    days.forEach(function (d, i) {
      var r = buildDay(d.stops, d.start, speed), items = "";
      r.rows.forEach(function (row) {
        if (row.type === "drive") {
          items += "<li class='drive'>🚗 " + esc(nm(PL[row.from])) + " → " + esc(nm(PL[row.to])) + " · " + row.km + " " + esc(t("kmL")) + " · " + esc(dur(row.min)) + "</li>";
        } else {
          var when = row.first ? hhmm(row.arr) : (row.dw ? hhmm(row.arr) + "–" + hhmm(row.dep) : hhmm(row.arr));
          items += "<li><span class='t'>" + when + "</span> " + ICON[PL[row.id].cat] + " <b>" + esc(nm(PL[row.id])) + "</b>" + (row.dw ? " <small>(" + esc(dur(row.dw)) + ")</small>" : "") + "</li>";
        }
      });
      var warn = (r.end - r.start > 11 * 60) ? "<div class='warn'>⚠️ " + esc(t("longWarn")) + "</div>" : "";
      html += "<div class='day'><h3>" + esc(t("dayL")) + " " + (i + 1) + "</h3><ul class='tl'>" + items + "</ul>" +
        (d.night ? "<p class='sum'>🛏 " + esc(t("nightIn")) + ": " + esc(nm(PL[d.night])) + "</p>" : "") +
        "<p class='sum'>" + esc(t("totalL")) + ": ≈ " + r.km + " " + esc(t("kmL")) + " · " + esc(t("driveL")) + " " + esc(dur(r.drive)) + " · " + hhmm(r.start) + "–" + hhmm(r.end) + "</p>" + warn + "</div>";
      d.stops.forEach(function (id) { if (all[all.length - 1] !== id) all.push(id); });
    });
    box.innerHTML = html; routeStops = all; btn.hidden = !map;
  }
  var routeStops = [];
  function showRouteOnMap() {
    if (!map || !routeStops.length) return;
    routeLayer.clearLayers();
    var pts = routeStops.map(function (id) { return [PL[id].lat, PL[id].lng]; });
    L.polyline(pts, { color: "#ff9800", weight: 4, dashArray: "8 6" }).addTo(routeLayer);
    map.fitBounds(L.latLngBounds(pts), { padding: [30, 30] });
    document.getElementById("map").scrollIntoView();
  }

  /* ---------- QR + feedback ---------- */
  function buildQR() {
    try {
      var url = C.SITE_URL || location.href.split("#")[0];
      var qr = qrcode(0, "M"); qr.addData(url); qr.make();
      $("#qr").innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    } catch (e) { $("#qr").hidden = true; }
    if (C.FORM_URL) { $("#fb").href = C.FORM_URL; $("#fbx").hidden = false; }
  }

  /* ---------- language ---------- */
  function render() { applyStatic(); renderTripOptions(); renderChips(); renderPlaces(); renderOps(); buildMarkers(); renderItin(); }
  function setLang(l) { if (!T[l]) return; lang = l; LS.set("aec-lang", l); render(); }

  /* ---------- init ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    $$(".lang button").forEach(function (b) { b.addEventListener("click", function () { setLang(b.getAttribute("data-l")); }); });
    $("#trip").addEventListener("change", function () { var d = { day1: "06:00", day2: "09:00", custom: "08:00" }[this.value]; if (d) $("#start").value = d; renderItin(); });
    $("#start").addEventListener("input", renderItin);
    $("#speed").addEventListener("change", renderItin);
    $("#itinMap").addEventListener("click", showRouteOnMap);
    buildCompare(); initMap(); buildQR(); render();
  });
})();
