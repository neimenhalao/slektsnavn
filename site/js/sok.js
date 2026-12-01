// Søk med autofullføring. Leser den statiske indeksen sok.json første gang feltet får fokus.
(function () {
  var skjema = document.getElementById('sok');
  if (!skjema) return;
  var felt = skjema.querySelector('input');
  var liste = document.getElementById('forslag');
  var svar = document.getElementById('sokesvar');
  var BP = document.documentElement.getAttribute('data-bp') || '';
  var SPRAK = document.documentElement.lang === 'en' ? 'en' : 'nb';
  var STI = SPRAK === 'en' ? '/en/surname/' : '/navn/';
  var T = {
    nb: { personer: 'personer', ingen: 'Fant ikke navnet blant etternavnene med 200 eller flere personer i Norge.',
      f: 'er et farsnavn (laget av et fornavn), ikke et gårdsnavn. Les veiledningen for å finne gården familien bodde på.',
      g: 'har ingen side her: vi fant ingen gård i stedsnavnregisteret som vi kan koble sikkert til navnet.',
      u: 'har ingen side her: navnet kommer trolig fra et annet land eller språk, eller koblingen til en norsk gård er for usikker.',
      m: 'har ingen side her.', les: 'Slik finner du gården', guide: '/slik-finner-du-garden/' },
    en: { personer: 'people', ingen: 'We could not find that name among surnames used by 200 or more people in Norway.',
      f: 'is a patronymic (made from a first name), not a farm name. Read the guide to find the farm your family lived on.',
      g: 'has no page here: we found no farm in the place-name register that we can link safely to the name.',
      u: 'has no page here: the name probably comes from another country or language, or the link to a Norwegian farm is too uncertain.',
      m: 'has no page here.', les: 'How to find the farm', guide: '/en/find-your-family-farm/' },
  }[SPRAK];
  var data = null, laster = null, valgt = -1, treff = [];
  var nok = function (s) {
    return s.toLowerCase().normalize('NFC').replace(/aa/g, 'å').replace(/ae/g, 'æ').replace(/oe/g, 'ø').replace(/th/g, 't').replace(/ck/g, 'k').replace(/c/g, 'k').replace(/w/g, 'v').replace(/h(?=[^aeiouyæøå]|$)/g, '').replace(/ie$/, 'i');
  };
  var enkel = function (s) { return s.toLowerCase().replace(/ø/g, 'o').replace(/å/g, 'a').replace(/æ/g, 'a').replace(/oe/g, 'o').replace(/aa/g, 'a').replace(/ae/g, 'a'); };
  function hent() {
    if (laster) return laster;
    laster = fetch(BP + '/sok.json').then(function (r) { return r.json(); }).then(function (j) {
      data = j.map(function (r) { return { navn: r[0], slug: r[1], antall: r[2], grunn: r[3] || '', k: nok(r[0]), e: enkel(r[0]) }; });
      return data;
    });
    return laster;
  }
  function tall(n) { return n.toLocaleString(SPRAK === 'en' ? 'en-US' : 'nb-NO'); }
  function vis() {
    liste.innerHTML = '';
    if (!treff.length) { liste.hidden = true; felt.setAttribute('aria-expanded', 'false'); return; }
    treff.forEach(function (t, i) {
      var li = document.createElement('li');
      li.id = 'forslag-' + i; li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', i === valgt ? 'true' : 'false');
      li.innerHTML = '<span></span><small></small>';
      li.firstChild.textContent = t.navn;
      li.lastChild.textContent = tall(t.antall) + ' ' + T.personer + (t.slug ? '' : ' ·');
      li.addEventListener('mousedown', function (e) { e.preventDefault(); gå(t); });
      liste.appendChild(li);
    });
    liste.hidden = false; felt.setAttribute('aria-expanded', 'true');
    if (valgt >= 0) felt.setAttribute('aria-activedescendant', 'forslag-' + valgt); else felt.removeAttribute('aria-activedescendant');
  }
  function finn(q) {
    var k = nok(q.trim()), e = enkel(q.trim());
    if (!k) return [];
    var a = [], b = [];
    for (var i = 0; i < data.length; i++) {
      var d = data[i];
      if (d.k === k || d.e === e) a.unshift(d);
      else if (d.k.indexOf(k) === 0 || d.e.indexOf(e) === 0) a.push(d);
      else if (k.length > 2 && d.k.indexOf(k) > 0) b.push(d);
      if (a.length > 30) break;
    }
    return a.concat(b).slice(0, 8);
  }
  function gå(t) {
    if (t.slug) { location.href = BP + STI + t.slug + '/'; return; }
    liste.hidden = true;
    svar.innerHTML = '';
    var p = document.createElement('p');
    p.textContent = (t.grunn ? t.navn + ' ' + T[t.grunn] : T.ingen) + ' ';
    var a = document.createElement('a'); a.href = BP + T.guide; a.textContent = T.les; p.appendChild(a);
    svar.appendChild(p);
  }
  felt.addEventListener('focus', hent);
  felt.addEventListener('input', function () {
    svar.textContent = '';
    hent().then(function () { valgt = -1; treff = finn(felt.value); vis(); });
  });
  felt.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' && treff.length) { valgt = Math.min(valgt + 1, treff.length - 1); vis(); e.preventDefault(); }
    else if (e.key === 'ArrowUp' && treff.length) { valgt = Math.max(valgt - 1, 0); vis(); e.preventDefault(); }
    else if (e.key === 'Escape') { treff = []; vis(); }
  });
  felt.addEventListener('blur', function () { setTimeout(function () { liste.hidden = true; }, 150); });
  skjema.addEventListener('submit', function (e) {
    e.preventDefault();
    hent().then(function () {
      var t = valgt >= 0 ? treff[valgt] : finn(felt.value)[0];
      if (t && (nok(t.navn) === nok(felt.value.trim()) || enkel(t.navn) === enkel(felt.value.trim()) || valgt >= 0)) gå(t);
      else if (t) { treff = finn(felt.value); valgt = 0; vis(); }
      else { svar.textContent = T.ingen; }
    });
  });
})();
