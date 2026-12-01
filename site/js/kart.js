// Kart over gårdene. Leaflet (BSD-2) med Kartverkets åpne topografiske kart (CC BY 4.0).
// Data ligger i <script type="application/json" id="kartdata">: [[lat, lon, type, navn, kommune], ...]
// type: g = gård, b = bruk, l = lignende navn.
(function () {
  var el = document.getElementById('kart');
  var data = document.getElementById('kartdata');
  if (!el || !data || !window.L) return;
  var punkter = JSON.parse(data.textContent);
  var en = document.documentElement.lang === 'en';
  var TYPE = en ? { g: 'Farm', b: 'Holding (bruk)', l: 'Similar name' } : { g: 'Gård', b: 'Bruk', l: 'Lignende navn' };
  var FARGE = { g: '#7a3b12', b: '#c0782f', l: '#2f6f8f' };
  var kart = L.map(el, { preferCanvas: true, scrollWheelZoom: false, zoomSnap: 0.5 });
  L.tileLayer('https://cache.kartverket.no/v1/wmts/1.0.0/topo/default/webmercator/{z}/{y}/{x}.png', {
    maxZoom: 18, attribution: '&copy; <a href="https://www.kartverket.no/">Kartverket</a>'
  }).addTo(kart);
  var grenser = [];
  punkter.forEach(function (p) {
    var t = p[2];
    var m = L.circleMarker([p[0], p[1]], {
      radius: t === 'g' ? 7 : 6, weight: t === 'l' ? 3 : 2, color: t === 'l' ? FARGE.l : '#ffffff',
      fillColor: t === 'l' ? '#ffffff' : FARGE[t], fillOpacity: 0.95
    });
    var div = document.createElement('div');
    var b = document.createElement('b'); b.textContent = p[3]; div.appendChild(b);
    div.appendChild(document.createElement('br'));
    div.appendChild(document.createTextNode(TYPE[t] + (p[4] ? ' – ' + p[4] : '')));
    m.bindPopup(div);
    m.addTo(kart);
    grenser.push([p[0], p[1]]);
  });
  function tilpass() {
    kart.invalidateSize();
    if (grenser.length === 1) kart.setView(grenser[0], 11);
    else if (grenser.length) kart.fitBounds(grenser, { padding: [24, 24], maxZoom: 12 });
    else kart.setView([64.5, 12], 4);
  }
  kart.setView([64.5, 12], 4);
  // Tilpass når kartet faktisk har størrelse (siden kan være lastet i bakgrunnen).
  var tilpasset = false;
  function prøv() { if (!tilpasset && el.clientWidth > 0 && el.clientHeight > 0) { tilpasset = true; tilpass(); } }
  prøv();
  if (!tilpasset) {
    if ('ResizeObserver' in window) { var ro = new ResizeObserver(function () { prøv(); if (tilpasset) ro.disconnect(); }); ro.observe(el); }
    window.addEventListener('load', prøv);
  }
  el.addEventListener('click', function () { kart.scrollWheelZoom.enable(); }, { once: true });
  window.addEventListener('beforeprint', tilpass);
})();
