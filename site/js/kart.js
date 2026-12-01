// Kart over gårdene. Leaflet (BSD-2) og Leaflet.markercluster (MIT) med Kartverkets åpne kart (CC BY 4.0).
// Felles del (window.SNKart) brukes også av veiviseren (finner.js).
// Navne-, ledd- og kommunesider: <script type="application/json" id="kartdata">: [[lat, lon, type, navn, kommune], ...]
// type: g = gård, b = bruk, l = lignende navn.
// Gårdssider har data-modus="gard" på #kart: første punkt er gården, resten er nabonavn (små prikker).
(function () {
  if (!window.L) return;
  var EN = document.documentElement.lang === 'en';
  var T = EN ? {
    gra: 'Grey', farge: 'Colour (topo)', hist: 'Historic map (c. 1826–1916)',
    histKilde: 'Historic map: county maps (amtskart) 1826–c. 1916, source: <a href="https://www.kartverket.no/">Kartverket</a>',
    hele: 'Show all of Norway', tilbake: 'Back to the farms',
    TYPE: { g: 'Farm', b: 'Holding (bruk)', l: 'Similar name' },
    klynge: function (n, t) { var s = function (x, a) { return x && x + ' ' + a + (x === 1 ? '' : 's'); }; return n + ' places: ' + [s(t.g, 'farm'), s(t.b, 'holding'), s(t.l, 'similar name')].filter(Boolean).join(', ') + '. Click to zoom in.'; }
  } : {
    gra: 'Gråtone', farge: 'Farge (topo)', hist: 'Historisk kart (ca. 1826–1916)',
    histKilde: 'Historisk kart: amtskart 1826–ca. 1916, kilde: <a href="https://www.kartverket.no/">Kartverket</a>',
    hele: 'Vis hele landet', tilbake: 'Tilbake til gårdene',
    TYPE: { g: 'Gård', b: 'Bruk', l: 'Lignende navn' },
    klynge: function (n, t) { return n + ' steder: ' + [t.g && t.g + (t.g === 1 ? ' gård' : ' gårder'), t.b && t.b + ' bruk', t.l && t.l + ' lignende navn'].filter(Boolean).join(', ') + '. Trykk for å zoome inn.'; }
  };
  var FARGE = { g: '#7a3b12', b: '#c0782f', l: '#2f6f8f' };
  var NORGE = L.latLngBounds([57.9, 4.5], [71.2, 31.1]);
  var GRENSE = L.latLngBounds([54, -25], [74, 50]); // romslig nok til at brede kart ikke dyttes skjevt
  // Høy oppløsning (f.eks. devicePixelRatio 1,5 eller 2): hent kartbilder ett zoomnivå høyere.
  var SKARP = (window.devicePixelRatio || 1) >= 1.3;
  var KV = '&copy; <a href="https://www.kartverket.no/">Kartverket</a>';

  // Flislag som på skjermer med høy oppløsning henter kartbilder ett nivå høyere når kartet står mellom to nivåer.
  // Med skarp = 0,3 og startvisning på x,25–x,75 (se juster) vises bildene i 59–84 % størrelse i stedet for 71–141 %:
  // skarpe, men teksten blir ikke halvert slik den blir med detectRetina (50 %, for liten til å lese).
  // Kopi av GridLayer._setView i Leaflet 1.9.4 med én endret linje. «skarp» må være høyst 0,5,
  // ellers kan GridLayer._update gå i ring.
  var Fliser = L.TileLayer.extend({
    _setView: function (center, zoom, noPrune, noUpdate) {
      var o = this.options;
      var tileZoom = Math.round(zoom + (o.skarp || 0));
      if (o.maxZoom !== undefined && tileZoom > o.maxZoom && Math.round(zoom) <= o.maxZoom) tileZoom = o.maxZoom;
      if ((o.maxZoom !== undefined && tileZoom > o.maxZoom) || (o.minZoom !== undefined && tileZoom < o.minZoom)) tileZoom = undefined;
      else tileZoom = this._clampZoom(tileZoom);
      var tileZoomChanged = o.updateWhenZooming && (tileZoom !== this._tileZoom);
      if (!noUpdate || tileZoomChanged) {
        this._tileZoom = tileZoom;
        if (this._abortLoading) this._abortLoading();
        this._updateLevels();
        this._resetGrid();
        if (tileZoom !== undefined) this._update(center);
        if (!noPrune) this._pruneTiles();
        this._noPrune = !!noPrune;
      }
      this._setZoomTransforms(center, zoom);
    }
  });
  function wmts(navn) {
    return new Fliser('https://cache.kartverket.no/v1/wmts/1.0.0/' + navn + '/default/webmercator/{z}/{y}/{x}.png', { maxZoom: 18, attribution: KV, skarp: SKARP ? 0.3 : 0 });
  }

  // Største zoomnivå (≤ z) som gir skarpe fliser med lesbar tekst: x,25/x,5/x,75 på skjermer med høy
  // oppløsning (bildene i 59–84 % størrelse), x,0/x,75 på vanlige skjermer (100 % eller 84 %).
  function juster(z, kart) {
    var brøker = SKARP ? [0.25, 0.5, 0.75] : [0, 0.75], j = -Infinity, h = Math.floor(z);
    [h - 1, h].forEach(function (n) { brøker.forEach(function (b) { if (n + b <= z + 0.05 && n + b > j) j = n + b; }); });
    return Math.max(kart.getMinZoom(), Math.min(j, kart.getMaxZoom()));
  }

  function lag(el) {
    var mobil = L.Browser.mobile;
    var kart = L.map(el, {
      preferCanvas: true, scrollWheelZoom: false, dragging: !mobil, zoomSnap: 0.25, minZoom: 4, maxZoom: 18,
      maxBounds: GRENSE, maxBoundsViscosity: 0.8
    });
    var lagliste = [
      [T.gra, wmts('topograatone')],
      [T.farge, wmts('topo')],
      [T.hist, L.layerGroup([wmts('topograatone'), L.tileLayer.wms('https://wms.geonorge.no/skwms1/wms.historiskekart', {
        layers: 'amt1', format: 'image/png', transparent: true, version: '1.3.0', detectRetina: true, maxZoom: 18, attribution: T.histKilde
      })])]
    ];
    var valgt = 0;
    try { var v = +localStorage.getItem('sn-kartlag'); if (lagliste[v]) valgt = v; } catch (e) {}
    lagliste[valgt][1].addTo(kart);
    var grunn = {};
    lagliste.forEach(function (l) { grunn[l[0]] = l[1]; });
    L.control.layers(grunn, null, { collapsed: el.clientWidth < 600, position: 'topright' }).addTo(kart);
    kart.on('baselayerchange', function (e) {
      for (var i = 0; i < lagliste.length; i++) if (lagliste[i][1] === e.layer) { try { localStorage.setItem('sn-kartlag', i); } catch (x) {} }
    });
    kart.setView([64.5, 12], 4);
    el.snKart = kart; // for testing i konsollen
    // Musehjul og (på mobil) dra med én finger først etter at man har trykket på kartet, så siden kan rulles forbi.
    el.addEventListener('click', function () { kart.scrollWheelZoom.enable(); kart.dragging.enable(); }, { once: true });
    return kart;
  }

  function prikk(lat, lon, t, liten) {
    return L.circleMarker([lat, lon], {
      radius: liten ? 4 : t === 'g' ? 7 : 6, weight: t === 'l' ? 3 : 2, color: t === 'l' ? FARGE.l : '#ffffff',
      fillColor: t === 'l' ? '#ffffff' : FARGE[t] || FARGE.b, fillOpacity: 0.95, t: t, bubblingMouseEvents: false
    });
  }

  function klynger() {
    return L.markerClusterGroup({
      showCoverageOnHover: false, spiderfyOnMaxZoom: true, chunkedLoading: true, removeOutsideVisibleBounds: true,
      maxClusterRadius: function (z) { return z >= 11 ? 30 : 45; },
      spiderLegPolylineOptions: { weight: 1.5, color: '#4a3c30', opacity: 0.6 },
      iconCreateFunction: function (c) {
        var m = c.getAllChildMarkers(), n = m.length, t = { g: 0, b: 0, l: 0 };
        for (var i = 0; i < n; i++) t[m[i].options.t in t ? m[i].options.t : 'b']++;
        // Ringen viser andelen gårder (mørk), bruk (lys) og lignende navn (blå).
        var a = t.g / n * 360, b = a + t.b / n * 360;
        var ring = 'conic-gradient(' + FARGE.g + ' 0deg ' + a + 'deg,' + FARGE.b + ' ' + a + 'deg ' + b + 'deg,' + FARGE.l + ' ' + b + 'deg 360deg)';
        var s = n < 10 ? 36 : n < 100 ? 44 : 52;
        return L.divIcon({ html: '<span style="background:' + ring + '" title="' + T.klynge(n, t) + '"><b>' + n + '</b></span>', className: 'klynge', iconSize: [s, s] });
      }
    });
  }

  // De tetteste gårdene: ruter på ca. 55 × 55 km, finn ruteblokken (3 × 3) med flest punkter,
  // og ta de 70 % nærmeste rundt den. Små eller samlede utvalg vises i sin helhet.
  function kjerne(pkt) {
    var alle = L.latLngBounds(pkt);
    if (pkt.length < 8 || (alle.getNorth() - alle.getSouth() < 2.5 && alle.getEast() - alle.getWest() < 5)) return pkt;
    var celler = {}, beste = null;
    pkt.forEach(function (p) { var k = Math.floor(p[0] * 2) + ':' + Math.floor(p[1]); (celler[k] = celler[k] || []).push(p); });
    Object.keys(celler).forEach(function (k) {
      var ab = k.split(':').map(Number), sum = 0, lat = 0, lon = 0;
      for (var da = -1; da <= 1; da++) for (var db = -1; db <= 1; db++) {
        (celler[(ab[0] + da) + ':' + (ab[1] + db)] || []).forEach(function (p) { sum++; lat += p[0]; lon += p[1]; });
      }
      if (!beste || sum > beste.n) beste = { n: sum, p: [lat / sum, lon / sum] };
    });
    var c = beste.p, kos = Math.cos(c[0] * Math.PI / 180);
    var d = function (p) { var x = (p[1] - c[1]) * kos, y = p[0] - c[0]; return x * x + y * y; };
    var sortert = pkt.slice().sort(function (a, b) { return d(a) - d(b); });
    return sortert.slice(0, Math.max(8, Math.ceil(pkt.length * 0.7)));
  }

  function vis(kart, pkt, maks, animer) {
    var b = L.latLngBounds(pkt);
    if (!b.isValid()) b = NORGE;
    var z = Math.min(kart.getBoundsZoom(b, false, L.point(80, 80)), maks || 18);
    kart.setView(b.getCenter(), juster(z, kart), { animate: !!animer });
  }

  function heleLandet(kart, tilbake) {
    var Knapp = L.Control.extend({
      options: { position: 'topleft' },
      onAdd: function () {
        var b = L.DomUtil.create('button', 'kartknapp'), hele = false;
        b.type = 'button'; b.textContent = T.hele;
        L.DomEvent.disableClickPropagation(b);
        L.DomEvent.on(b, 'click', function () {
          hele = !hele;
          if (hele) vis(kart, NORGE, 18, true); else tilbake(true);
          b.textContent = hele ? T.tilbake : T.hele;
        });
        return b;
      }
    });
    return new Knapp().addTo(kart);
  }

  // Kjør når kartet faktisk har størrelse (siden kan være lastet i bakgrunnen).
  function nårSynlig(el, f) {
    var ferdig = false;
    function prøv() { if (!ferdig && el.clientWidth > 0 && el.clientHeight > 0) { ferdig = true; f(); } }
    prøv();
    if (!ferdig) {
      if ('ResizeObserver' in window) { var ro = new ResizeObserver(function () { prøv(); if (ferdig) ro.disconnect(); }); ro.observe(el); }
      window.addEventListener('load', prøv);
    }
  }

  window.SNKart = { T: T, FARGE: FARGE, lag: lag, prikk: prikk, klynger: klynger, kjerne: kjerne, vis: vis, heleLandet: heleLandet, nårSynlig: nårSynlig };

  // ---------- Sidekartet (ikke veiviseren) ----------
  var el = document.getElementById('kart');
  var data = document.getElementById('kartdata');
  if (!el || !data) return;
  var punkter = JSON.parse(data.textContent);
  var kart = lag(el);
  function popup(p) {
    var div = document.createElement('div');
    var b = document.createElement('b'); b.textContent = p[3]; div.appendChild(b);
    div.appendChild(document.createElement('br'));
    div.appendChild(document.createTextNode(T.TYPE[p[2]] + (p[4] ? ' – ' + p[4] : '')));
    return div;
  }
  var start;
  if (el.getAttribute('data-modus') === 'gard' && punkter.length) {
    // Gårdsside: gården med navnet som etikett, nabonavnene som små prikker.
    var G = punkter[0];
    punkter.slice(1).forEach(function (p) {
      prikk(p[0], p[1], 'b', true).bindTooltip(p[3], { direction: 'top', offset: [0, -4] }).bindPopup(popup(p)).addTo(kart);
    });
    L.circleMarker([G[0], G[1]], { radius: 9, weight: 3, color: '#ffffff', fillColor: FARGE.g, fillOpacity: 1, bubblingMouseEvents: false })
      .bindTooltip(G[3], { permanent: true, direction: 'right', offset: [10, 0], className: 'gardnavn' }).bindPopup(popup(G)).addTo(kart);
    start = function (animer) {
      var z = kart.getBoundsZoom(L.latLngBounds(punkter.map(function (p) { return [p[0], p[1]]; })), false, L.point(48, 48));
      kart.setView([G[0], G[1]], SKARP ? 13.5 : z >= 14 ? 14 : 13, { animate: !!animer });
    };
  } else {
    var alle = punkter.map(function (p) { return [p[0], p[1]]; });
    var markører = punkter.map(function (p) { return prikk(p[0], p[1], p[2]).bindPopup(popup(p)); });
    if (L.markerClusterGroup) klynger().addLayers(markører).addTo(kart);
    else markører.forEach(function (m) { m.addTo(kart); });
    start = function (animer) { vis(kart, kjerne(alle), 11, animer); };
    if (alle.length > 1) heleLandet(kart, start);
  }
  nårSynlig(el, function () { kart.invalidateSize(); start(); });
  window.addEventListener('beforeprint', function () { kart.invalidateSize(); start(); });
})();
