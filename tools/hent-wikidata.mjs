// Henter kjente, avdøde personer med etternavnet fra Wikidata (CC0). Bare personer med norsk statsborgerskap,
// dødsdato og minst to Wikipedia-artikler. Ingen opplysninger om levende personer.
// Kjør fra PowerShell: node tools/hent-wikidata.mjs
import { readFile, writeFile } from 'node:fs/promises';

const navn = JSON.parse(await readFile('data/navn.json', 'utf8')).navn.flatMap((n) => n.skrivemåter.map((s) => s.navn));
const vent = (ms) => new Promise((r) => setTimeout(r, ms));
const ut = {};

function spørring(liste) {
  const verdier = liste.flatMap((n) => ['en', 'mul', 'nb'].map((l) => `"${n.replace(/"/g, '')}"@${l}`)).join(' ');
  return `SELECT ?lab ?p ?pLabel ?dnb ?den ?fodt ?dod ?sl ?nbwiki ?enwiki WHERE {
  VALUES ?lab { ${verdier} }
  ?fam rdfs:label ?lab ; wdt:P31 wd:Q101352 .
  ?p wdt:P734 ?fam ; wdt:P31 wd:Q5 ; wdt:P570 ?dod ; wdt:P27 wd:Q20 ; wikibase:sitelinks ?sl .
  FILTER(?sl >= 2)
  OPTIONAL { ?p wdt:P569 ?fodt }
  OPTIONAL { ?nbwiki schema:about ?p ; schema:isPartOf <https://no.wikipedia.org/> }
  OPTIONAL { ?enwiki schema:about ?p ; schema:isPartOf <https://en.wikipedia.org/> }
  OPTIONAL { ?p schema:description ?dnb FILTER(LANG(?dnb) = "nb") }
  OPTIONAL { ?p schema:description ?den FILTER(LANG(?den) = "en") }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "nb,nn,en,mul". }
}`;
}

for (let i = 0; i < navn.length; i += 80) {
  const del = navn.slice(i, i + 80);
  let j;
  for (let forsøk = 0; forsøk < 4; forsøk++) {
    try {
      const r = await fetch('https://query.wikidata.org/sparql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/sparql-results+json', 'User-Agent': 'slektsnavn-bygg/1.0 (statisk nettsted)' },
        body: 'query=' + encodeURIComponent(spørring(del)),
      });
      if (r.ok) { j = await r.json(); break; }
      console.log('status', r.status);
    } catch (e) { console.log(e.message); }
    await vent(5000 * (forsøk + 1));
  }
  if (!j) { console.log('hoppet over', i); continue; }
  const sett = new Map();
  for (const b of j.results.bindings) {
    const n = b.lab.value;
    const id = b.p.value.split('/').pop();
    const år = (x) => { const m = x?.value?.match(/^(-?)\+?(\d{1,4})-/); return m ? +(m[1] + m[2]) : null; };
    const rad = { id, navn: b.pLabel?.value, fødd: år(b.fodt), død: år(b.dod), nb: b.dnb?.value || null, en: b.den?.value || null, sl: +b.sl.value, nbwiki: b.nbwiki?.value || null, enwiki: b.enwiki?.value || null };
    if (!rad.navn || /^Q\d+$/.test(rad.navn)) continue;
    const k = n + '|' + id;
    if (!sett.has(k)) sett.set(k, [n, rad]);
  }
  for (const [n, rad] of sett.values()) (ut[n] ||= []).push(rad);
  console.log(i + del.length, '/', navn.length);
  await vent(1500);
}
for (const n of Object.keys(ut)) ut[n] = ut[n].filter((r) => Number.isInteger(r.død)).sort((a, b) => b.sl - a.sl).slice(0, 6).map(({ sl, ...r }) => r);
await writeFile('data/kjente.json', JSON.stringify({ kilde: 'Wikidata (CC0)', hentet: new Date().toISOString().slice(0, 10), navn: ut }));
console.log('navn med kjente personer:', Object.keys(ut).length);
