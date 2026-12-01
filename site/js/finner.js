// Veiviser «Finn familiens gård». Alt regnes ut her i nettleseren; ingenting sendes eller lagres.
// Poengmodellen er beskrevet på siden. Nye signaler (f.eks. utbredelse i folketellingene) legges inn i SIGNALER.
(function () {
  var skjema = document.getElementById('veiviser');
  if (!skjema || !window.L || !window.SNKart) return;
  var SN = window.SNKart;
  var BP = document.documentElement.getAttribute('data-bp') || '';
  var EN = document.documentElement.lang === 'en';
  var T = EN ? {
    laster: 'Loading farms …', ingen: 'We have no page for this name, so the finder cannot help with it yet.', ukjent: 'We could not find the name. Check the spelling.',
    alle: function (n, a) { return (a === 1 ? 'The map shows the one farm called ' + n : 'The map shows all ' + a + ' farms and holdings called ' + n + ' or almost the same') + '. Answer the questions and press the button to narrow down.'; },
    tittel: function (n) { return 'Most likely farms to start with for ' + n; },
    forbehold: 'These are likely places to start searching, not a final answer. Many farms share the same name, and families moved. Confirm in censuses and church books.',
    gard: 'main farm', bruk: 'holding', gammel: 'old settlement', lign: 'almost the same name',
    r: { naer: 'closest to the place you gave', iKommunen: 'in the municipality you chose', iFylket: 'in the county you chose', skrivGammel: 'same spelling as in your old papers', skriv: 'same spelling as the surname', hoved: 'main farm', gammelBos: 'old settlement', tidlig: 'main farms are more likely before 1850', gammeltNavn: 'matches an old name', lign: 'only almost the same name' },
    unna: ' from the place you gave', poeng: 'points', side: 'About the farm', navneside: 'About the name', daP: 'People at the farm in the Digital Archives', daK: 'Church books and censuses for the municipality',
    utv: function (o, a) { return 'Since someone emigrated' + (o ? ' to ' + o : '') + (a ? ' around ' + a : '') + ', look in the police emigration records (from 1867) and the emigrant lists at the Digital Archives. They often name the farm or parish the emigrant came from. In US records, look for Norwegian letters replaced: ø as o or oe, å as aa or o.'; },
    del: 'Link to this result (surname, place and decade only):', kopier: 'Copy link', kopiert: 'Copied', skriv: 'Print the result', valgt: 'Place chosen on the map'
  } : {
    laster: 'Henter gårdene …', ingen: 'Vi har ingen side for dette navnet, så veiviseren kan ikke hjelpe med det ennå.', ukjent: 'Fant ikke navnet. Sjekk skrivemåten.',
    alle: function (n, a) { return (a === 1 ? 'Kartet viser den ene gården som heter ' + n : 'Kartet viser alle ' + a + ' gårder og bruk som heter ' + n + ' eller nesten det samme') + '. Svar på spørsmålene og trykk på knappen for å snevre inn.'; },
    tittel: function (n) { return 'De mest sannsynlige gårdene å begynne med for ' + n; },
    forbehold: 'Dette er sannsynlige steder å begynne å lete, ikke en fasit. Mange gårder heter det samme, og familier flyttet. Bekreft i folketellinger og kirkebøker.',
    gard: 'hovedgård', bruk: 'bruk', gammel: 'gammel bosetning', lign: 'nesten samme navn',
    r: { naer: 'nærmest stedet dere oppga', iKommunen: 'i kommunen dere valgte', iFylket: 'i fylket dere valgte', skrivGammel: 'samme skrivemåte som i de gamle papirene', skriv: 'samme skrivemåte som etternavnet', hoved: 'hovedgård', gammelBos: 'gammel bosetning', tidlig: 'hovedgårder er mer sannsynlige før 1850', gammeltNavn: 'treffer et gammelt navn', lign: 'bare nesten samme navn' },
    unna: ' fra stedet dere oppga', poeng: 'poeng', side: 'Om gården', navneside: 'Om navnet', daP: 'Personer på gården i Digitalarkivet', daK: 'Kirkebøker og folketellinger for kommunen',
    utv: function (o, a) { return 'Siden noen utvandret' + (o ? ' til ' + o : '') + (a ? ' rundt ' + a : '') + ', se i politiets emigrantprotokoller (fra 1867) og utvandrerlistene i Digitalarkivet. De oppgir ofte gården eller sognet utvandreren kom fra. I amerikanske kilder ble ø ofte skrevet o eller oe, og å som aa eller o.'; },
    del: 'Lenke til dette resultatet (bare etternavn, sted og tiår):', kopier: 'Kopier lenken', kopiert: 'Kopiert', skriv: 'Skriv ut resultatet', valgt: 'Sted valgt på kartet'
  };
  var $ = function (id) { return document.getElementById(id); };
  var felt = { navn: $('v-navn'), sted: $('v-sted'), tiar: $('v-tiar'), skriv: $('v-skriv'), omrade: $('v-omrade'), utvar: $('v-utvar') };
  var status = $('v-status'), resultat = $('v-resultat');
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function norm(s) {
    var x = s.toLowerCase().normalize('NFC').trim();
    x = x.replace(/aa/g, 'å').replace(/gård/g, 'gard').replace(/ae/g, 'æ').replace(/th/g, 't').replace(/ck/g, 'kk').replace(/ph/g, 'f').replace(/ch/g, 'k').replace(/qu/g, 'kv');
    x = x.replace(/c/g, 'k').replace(/w/g, 'v').replace(/z/g, 's').replace(/q/g, 'k').replace(/ahl/g, 'al').replace(/([aeiouyæøå])hr/g, '$1r').replace(/uu/g, 'u').replace(/ee/g, 'e').replace(/øi/g, 'øy');
    x = x.replace(/seth$/, 'set').replace(/ie$/, 'i').replace(/øe$/, 'ø').replace(/oe$/, 'o').replace(/([bdfgklmnprstv])\1$/, '$1');
    return x;
  }
  function avstand(a, b) {
    var r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 12742 * Math.asin(Math.sqrt(h));
  }
  var km = function (d) { return d < 1 ? Math.round(d * 1000) + ' m' : d.toLocaleString(EN ? 'en-US' : 'nb-NO', { maximumFractionDigits: d < 10 ? 1 : 0 }) + ' km'; };

  // Kart
  // Kartet (grunnkart, lagvelger og klynger kommer fra kart.js). De nummererte toppresultatene ligger i et eget lag over klyngene.
  var kartEl = document.getElementById('kart');
  var kart = SN.lag(kartEl);
  kart.createPane('topp').style.zIndex = 650;
  var lag = L.markerClusterGroup ? SN.klynger().addTo(kart) : L.featureGroup().addTo(kart);
  var toppLag = L.layerGroup().addTo(kart), stedLag = L.layerGroup().addTo(kart);
  var utsnitt = null; // gjeldende utsnitt for «Tilbake til gårdene»
  SN.heleLandet(kart, function (animer) { if (utsnitt) SN.vis(kart, utsnitt[0], utsnitt[1], animer); });
  function visUtsnitt(pkt, maks) { utsnitt = [pkt, maks]; SN.nårSynlig(kartEl, function () { kart.invalidateSize(); SN.vis(kart, pkt, maks); }); }
  var klikkPunkt = null;
  kart.on('click', function (e) {
    klikkPunkt = [+e.latlng.lat.toFixed(3), +e.latlng.lng.toFixed(3)];
    var o = felt.sted.querySelector('option[value="p"]'); o.hidden = false; o.textContent = T.valgt;
    felt.sted.value = 'p'; visSted();
  });

  var sok = null, kommuner = null, data = null, dataNavn = '';
  function hentJson(u) { return fetch(BP + u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  var grunnlag = Promise.all([hentJson('/sok.json'), hentJson('/data/kommuner.json')]).then(function (r) { sok = r[0]; kommuner = r[1]; });

  function finnSlug(navn) {
    var k = norm(navn);
    for (var i = 0; i < sok.length; i++) if (norm(sok[i][0]) === k) return sok[i];
    return null;
  }
  function stedPunkt() {
    var v = felt.sted.value;
    if (!v) return null;
    if (v === 'p') return klikkPunkt ? { p: klikkPunkt, type: 'p' } : null;
    if (v[0] === 'k') { var k = kommuner[v.slice(1)]; return k ? { p: [k[2], k[3]], type: 'k', knr: v.slice(1), navn: k[0] } : null; }
    if (v[0] === 'f') {
      var f = v.slice(1), s = [0, 0, 0];
      for (var knr in kommuner) if (kommuner[knr][1] === f) { s[0] += kommuner[knr][2]; s[1] += kommuner[knr][3]; s[2]++; }
      return s[2] ? { p: [s[0] / s[2], s[1] / s[2]], type: 'f', fylke: f, navn: f } : null;
    }
    return null;
  }
  function visSted() {
    stedLag.clearLayers();
    var s = stedPunkt();
    if (s) L.circleMarker(s.p, { radius: 10, color: '#0a4a7a', weight: 3, fillOpacity: 0.15, interactive: false }).addTo(stedLag);
  }
  felt.sted.addEventListener('change', visSted);
  document.querySelectorAll('input[name="u"]').forEach(function (r) { r.addEventListener('change', function () { $('v-utv').hidden = r.value !== 'ja' || !r.checked; }); });

  function typeTekst(k) { return k.indexOf('~') >= 0 ? T.lign : k[0] === 'B' ? T.bruk : k[0] === 'H' ? T.gammel : T.gard; }
  function typeKode(k) { return k.indexOf('~') >= 0 ? 'l' : k[0] === 'B' ? 'b' : 'g'; }
  function farge(k) { return SN.FARGE[typeKode(k)]; }
  function prikk(g) { var kn = kommuner[g.knr] ? kommuner[g.knr][0] : ''; return SN.prikk(g.lat, g.lon, typeKode(g.k)).bindPopup(esc(g.s) + '<br>' + typeTekst(g.k) + ' – ' + esc(kn)); }

  function lastNavn(navn) {
    navn = navn.trim();
    if (!navn) return Promise.resolve(null);
    if (data && dataNavn === navn) return Promise.resolve(data);
    status.textContent = T.laster;
    return grunnlag.then(function () {
      var rad = finnSlug(navn);
      if (!rad) { status.textContent = T.ukjent; data = null; return null; }
      if (!rad[1]) { status.textContent = rad[0] + ': ' + T.ingen; data = null; return null; }
      var ekstra = felt.skriv.value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      var slugs = [rad[1]];
      ekstra.forEach(function (s) { var r = finnSlug(s); if (r && r[1] && slugs.indexOf(r[1]) < 0) slugs.push(r[1]); });
      return Promise.all(slugs.map(function (s) { return hentJson('/data/g/' + s + '.json').then(function (j) { j.slug = s; return j; }); })).then(function (liste) {
        var sett = {}, gardar = [];
        liste.forEach(function (j, i) {
          j.gardar.forEach(function (g) {
            var nøkkel = g[0] + '|' + g[2] + '|' + g[3];
            if (sett[nøkkel]) return; sett[nøkkel] = 1;
            gardar.push({ s: g[0], k: g[1], lat: g[2], lon: g[3], knr: g[4], side: g[5], navnSlug: j.slug, fraSkriv: i > 0 });
          });
        });
        data = { navn: liste[0].navn, slug: rad[1], gardar: gardar }; dataNavn = navn;
        tegnAlle();
        status.textContent = T.alle(data.navn, gardar.length);
        return data;
      });
    });
  }
  function tegnAlle() {
    lag.clearLayers(); toppLag.clearLayers();
    lag.addLayers ? lag.addLayers(data.gardar.map(prikk)) : data.gardar.forEach(function (g) { prikk(g).addTo(lag); });
    var b = data.gardar.map(function (g) { return [g.lat, g.lon]; });
    if (b.length) visUtsnitt(SN.kjerne(b), 11);
  }

  // Signaler. Hver funksjon gir [poeng, grunn|null]. Legg til nye signaler her (f.eks. folketelling 1801/1865/1910).
  var SIGNALER = [
    function sted(g, ctx) {
      if (!ctx.sted) return [0, null];
      var d = avstand(ctx.sted.p, [g.lat, g.lon]); g.d = d;
      var p = ctx.sted.type === 'f' ? 10 * Math.exp(-d / 150) : 40 * Math.pow(0.5, d / 20);
      var grunn = null;
      if (ctx.sted.type === 'k' && g.knr === ctx.sted.knr) { p += 15; grunn = T.r.iKommunen; }
      if (ctx.sted.type === 'f' && kommuner[g.knr] && kommuner[g.knr][1] === ctx.sted.fylke) { p += 20; grunn = T.r.iFylket; }
      return [p, grunn || (p > 20 ? T.r.naer : null)];
    },
    function skrivemåte(g, ctx) {
      if (g.k.indexOf('~') >= 0) return [-8, T.r.lign];
      var n = norm(g.s);
      if (ctx.gamle.some(function (x) { return norm(x) === n; })) return [12, T.r.skrivGammel];
      if (g.s.toLowerCase() === ctx.navn.toLowerCase()) return [6, T.r.skriv];
      return [0, null];
    },
    function type(g, ctx) {
      var t = g.k[0], p = t === 'G' || t === 'N' ? 10 : t === 'H' ? 6 : 4;
      var grunn = t === 'G' || t === 'N' ? T.r.hoved : t === 'H' ? T.r.gammelBos : null;
      if (ctx.tiar && ctx.tiar < 1850 && (t === 'G' || t === 'N' || t === 'H')) { p += 5; grunn = T.r.tidlig; }
      return [p, grunn];
    },
    function gammeltNavn(g, ctx) {
      if (!ctx.gamle.length || !/[s!]/.test(g.k)) return [0, null];
      var n = norm(g.s);
      return ctx.gamle.some(function (x) { return norm(x) === n; }) ? [4, T.r.gammeltNavn] : [0, null];
    },
    // function folketelling(g, ctx) { … } – kommer når lisensen for folketellingsdata er avklart (se DRIFT.md).
  ];

  function beregn() {
    var ctx = { sted: stedPunkt(), tiar: +felt.tiar.value || null, navn: data.navn, gamle: felt.skriv.value.split(',').map(function (s) { return s.trim(); }).filter(Boolean) };
    data.gardar.forEach(function (g) {
      g.d = null; g.poeng = 0; g.grunner = [];
      SIGNALER.forEach(function (f) { var r = f(g, ctx); g.poeng += r[0]; if (r[1]) g.grunner.push([r[0], r[1]]); });
      g.grunner.sort(function (a, b) { return Math.abs(b[0]) - Math.abs(a[0]); });
    });
    var sortert = data.gardar.slice().sort(function (a, b) { return b.poeng - a.poeng || (a.d || 0) - (b.d || 0); });
    var topp = sortert[0] ? sortert[0].poeng : 0;
    var valgt = sortert.filter(function (g, i) { return i < 3 || (i < 10 && g.poeng >= topp / 2); });
    return { ctx: ctx, valgt: valgt };
  }

  function visResultat() {
    var r = beregn(), ctx = r.ctx;
    // Resten av gårdene i klynger, toppresultatene som nummererte merker over klyngene (ikke klynget).
    lag.clearLayers(); toppLag.clearLayers();
    var resten = data.gardar.filter(function (g) { return r.valgt.indexOf(g) < 0; }).map(prikk);
    lag.addLayers ? lag.addLayers(resten) : resten.forEach(function (m) { m.addTo(lag); });
    var b = [];
    r.valgt.forEach(function (g, i) {
      var kn = kommuner[g.knr] ? kommuner[g.knr][0] : '';
      L.marker([g.lat, g.lon], {
        pane: 'topp', zIndexOffset: 1000 - i, title: (i + 1) + '. ' + g.s + (kn ? ', ' + kn : ''), alt: String(i + 1),
        icon: L.divIcon({ className: 'nummer-merke', html: '<span style="background:' + farge(g.k) + '">' + (i + 1) + '</span>', iconSize: [32, 32] })
      }).bindPopup('<b>' + (i + 1) + '. ' + esc(g.s) + '</b><br>' + typeTekst(g.k) + ' – ' + esc(kn)).addTo(toppLag);
      b.push([g.lat, g.lon]);
    });
    if (ctx.sted) b.push(ctx.sted.p);
    if (b.length) visUtsnitt(b, 12);
    var pre = EN ? '/en/' : '/';
    var html = '<h2>' + esc(T.tittel(data.navn)) + '</h2><div class="merknad" role="note"><p>' + T.forbehold + '</p></div><ol class="resultater">';
    r.valgt.forEach(function (g) {
      var k = kommuner[g.knr] || ['', ''];
      var q = encodeURIComponent(g.s + ' ' + k[0]);
      html += '<li><h3>' + esc(g.s) + ', ' + esc(k[0]) + ' <span class="liten">(' + esc(k[1]) + ')</span></h3>' +
        '<p>' + typeTekst(g.k) + (g.d != null ? ', ' + km(g.d) + T.unna : '') + '. ' + (function () { var t = g.grunner.filter(function (x) { return x[0] > 0; }).slice(0, 3).map(function (x) { return x[1]; }).join(', '); return t ? '<b>' + esc(t.charAt(0).toUpperCase() + t.slice(1)) + '.</b>' : ''; })() + ' <span class="liten">(' + Math.round(g.poeng) + ' ' + T.poeng + ')</span></p><p class="lenker">' +
        (g.side ? '<a href="' + BP + pre + (EN ? 'farm/' : 'gard/') + g.side + '/">' + T.side + '</a> · ' : '') +
        '<a href="' + BP + pre + (EN ? 'surname/' : 'navn/') + g.navnSlug + '/">' + T.navneside + '</a> · ' +
        '<a href="https://www.digitalarkivet.no/' + (EN ? 'en/' : '') + 'search/persons?s=' + q + '">' + T.daP + '</a> · ' +
        '<a href="https://www.digitalarkivet.no/' + (EN ? 'en/' : '') + 'search/sources?s=' + encodeURIComponent(k[0]) + '">' + T.daK + '</a></p></li>';
    });
    html += '</ol>';
    var u = document.querySelector('input[name="u"]:checked');
    if (u && u.value === 'ja') html += '<div class="boks"><p>' + esc(T.utv(felt.omrade.value.trim(), felt.utvar.value.trim())) + '</p></div>';
    // Delbar lenke: bare etternavn, sted og tiår
    var p = new URLSearchParams(); p.set('n', data.navn);
    var v = felt.sted.value;
    if (v && v[0] === 'k') p.set('k', v.slice(1)); else if (v && v[0] === 'f') p.set('f', v.slice(1)); else if (v === 'p' && klikkPunkt) p.set('p', klikkPunkt.join(','));
    if (ctx.tiar) p.set('t', ctx.tiar);
    var lenke = location.origin + location.pathname + '?' + p.toString();
    history.replaceState(null, '', '?' + p.toString());
    html += '<div class="boks ikke-utskrift"><p>' + T.del + '<br><input class="felt" readonly value="' + esc(lenke) + '" id="v-lenke"></p><div class="knapper"><button type="button" class="knapp sekundar" id="v-kopier">' + T.kopier + '</button><button type="button" class="knapp" onclick="window.print()">' + T.skriv + '</button></div></div>';
    resultat.innerHTML = html;
    $('v-kopier').addEventListener('click', function () { var i = $('v-lenke'); i.select(); try { navigator.clipboard.writeText(i.value); } catch (e) { document.execCommand('copy'); } this.textContent = T.kopiert; });
    resultat.querySelector('h2').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  felt.navn.addEventListener('change', function () { lastNavn(felt.navn.value); });
  felt.skriv.addEventListener('change', function () { dataNavn = ''; if (felt.navn.value.trim()) lastNavn(felt.navn.value); });
  skjema.addEventListener('submit', function (e) {
    e.preventDefault();
    lastNavn(felt.navn.value).then(function (d) { if (d) visResultat(); });
  });

  // Fyll inn fra lenke
  var q = new URLSearchParams(location.search);
  grunnlag.then(function () {
    if (q.get('k') && kommuner[q.get('k')]) felt.sted.value = 'k' + q.get('k');
    else if (q.get('f')) felt.sted.value = 'f' + q.get('f');
    else if (q.get('p')) { var pp = q.get('p').split(',').map(Number); if (pp.length === 2 && pp.every(isFinite)) { klikkPunkt = pp; var o = felt.sted.querySelector('option[value="p"]'); o.hidden = false; felt.sted.value = 'p'; } }
    if (q.get('t')) felt.tiar.value = q.get('t');
    visSted();
    if (q.get('n')) {
      felt.navn.value = q.get('n');
      lastNavn(q.get('n')).then(function (d) { if (d && (q.get('k') || q.get('f') || q.get('p') || q.get('t'))) visResultat(); });
    }
  });
})();
