// Kobler SSB-etternavn til gårder i stedsnavnregisteret og skriver data/navn.json og data/sok.json.
// Leser rå treff fra %TEMP%\slektsnavn-raw\ssr (hent-ssr.mjs). Trenger ikke nett.
// Regler (se DRIFT.md, «Koblingen»):
//  1. Farsnavn (Olsen, Hansen …) og navn med mellomrom/bindestrek tas ikke med.
//  2. En gård teller som «samme navn» når skrivemåten gir samme nøkkel (src/norm.mjs) eller bare har et retningsord
//     i tillegg (Øvre Haugland). Bøyde former (Haugen ~ Haug) vises som «lignende», men teller ikke for koblingen.
//  3. Et navn får egen side når det finnes minst én Gard/Navnegard eller minst to Bruk med samme navn, og navnet ikke
//     står i UTELATT (manuelt kontrollert). Navn med samme nøkkel (Aas/Ås, Nygaard/Nygård) slås sammen til én side.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { norm, oppslag, sammenlign, erFarsnavn } from '../src/norm.mjs';
import { ETTERLEDD, FORLEDD } from '../src/ledd.mjs';
import { ANDRE_LAND, UTELATT } from '../src/opphav.mjs';

const RAW = path.join(process.env.SLEKTSNAVN_RAW || path.join(os.tmpdir(), 'slektsnavn-raw'), 'ssr');
const ssb = JSON.parse(await readFile('data/ssb-etternavn.json', 'utf8'));
const fornavn = new Set(JSON.parse(await readFile('data/fornavn.json', 'utf8')).map((s) => s.toLowerCase()));
let rygh = {};
try { rygh = JSON.parse(await readFile('data/rygh.json', 'utf8')).antall; } catch {}
let kjente = {};
try { kjente = JSON.parse(await readFile('data/kjente.json', 'utf8')).navn; } catch {}
const SISTE = ssb.år.at(-1);
const TYPEKODE = { Gard: 'G', Navnegard: 'N', Bruk: 'B', 'Gammel bosettingsplass': 'H', 'Historisk bosetting': 'H' };

export const slug = (s) => s.toLowerCase().replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/å/g, 'a').replace(/[éè]/g, 'e').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ä/g, 'a').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function rå(q) {
  try { return JSON.parse(await readFile(path.join(RAW, encodeURIComponent(q.toLowerCase()) + '.json'), 'utf8')); } catch { return null; }
}

const statistikk = { ssb: 0, farsnavn: 0, mellomrom: 0, ingenGard: 0, utelatt: 0, koblet: 0 };
const grupper = new Map(); // nøkkel -> { navn: [ [navn, antall] ], gardar: Map(stedsnr -> rad) }
const søk = []; // [navn, nøkkel|null, antall, grunn]

for (const [navn, år] of Object.entries(ssb.navn)) {
  statistikk.ssb++;
  const antall = år[SISTE] ?? 0;
  if (/[\s-]/.test(navn)) { statistikk.mellomrom++; søk.push([navn, null, antall, 'm']); continue; }
  if (erFarsnavn(navn, fornavn)) { statistikk.farsnavn++; søk.push([navn, null, antall, 'f']); continue; }
  if (UTELATT.has(navn)) { statistikk.utelatt++; søk.push([navn, null, antall, 'u']); continue; }
  const treff = new Map();
  for (const q of oppslag(navn)) {
    for (const r of (await rå(q)) || []) {
      const [skrivemåte, type, navnestatus, stedstatus, nr, lat, lon, knr, kommune, fylke] = r;
      if (lat == null || !knr) continue;
      const m = sammenlign(navn, skrivemåte);
      if (!m) continue;
      const før = treff.get(nr);
      const rang = { lik: 3, tillegg: 2, bøyd: 1 };
      if (før && rang[før.m] >= rang[m]) continue;
      treff.set(nr, { s: skrivemåte, t: TYPEKODE[type], m, st: navnestatus === 'hovednavn' ? 'h' : 's', a: stedstatus === 'aktiv' ? 1 : 0, nr, lat: +lat.toFixed(4), lon: +lon.toFixed(4), knr, kommune, fylke });
    }
  }
  const samme = [...treff.values()].filter((g) => g.m !== 'bøyd');
  const garder = samme.filter((g) => g.t === 'G' || g.t === 'N').length;
  const bruk = samme.filter((g) => g.t === 'B').length;
  if (!(garder >= 1 || bruk >= 2)) { statistikk.ingenGard++; søk.push([navn, null, antall, 'g']); continue; }
  const nøkkel = norm(navn);
  if (!grupper.has(nøkkel)) grupper.set(nøkkel, { navn: [], gardar: new Map() });
  const g = grupper.get(nøkkel);
  g.navn.push([navn, antall, år]);
  for (const [nr, rad] of treff) if (!g.gardar.has(nr)) g.gardar.set(nr, rad);
  søk.push([navn, nøkkel, antall, '']);
  statistikk.koblet++;
}

// Navneledd: finn lengste kjente etterledd, og forledd i resten.
function analyser(navn) {
  const l = navn.toLowerCase();
  let beste = null;
  for (const e of ETTERLEDD) {
    for (const f of e.former) {
      if (l.endsWith(f) && (!beste || f.length > beste.form.length)) beste = { id: e.id, form: f };
    }
  }
  if (!beste) return { etter: null, for: null, rest: l };
  let rest = l.slice(0, l.length - beste.form.length);
  if (!rest) return { etter: beste.id, for: null, rest: '', alene: true };
  let forledd = null;
  const kandidater = [rest, rest.replace(/[es]$/, ''), rest.replace(/(es|as|ar|a)$/, '')];
  for (const k of kandidater) {
    const f = FORLEDD.find((x) => x.former.includes(k));
    if (f) { forledd = FORLEDD.indexOf(f); break; }
  }
  let mannsnavn = null;
  if (forledd === null && ['stad', 'rud', 'land', 'by'].includes(beste.id)) {
    for (const k of [rest, rest.replace(/s$/, ''), rest.replace(/e$/, ''), rest + 'e']) {
      if (k.length > 2 && fornavn.has(k)) { mannsnavn = k[0].toUpperCase() + k.slice(1); break; }
    }
  }
  return { etter: beste.id, for: forledd, rest, mannsnavn };
}

const navnUt = [];
const brukteSlugs = new Set();
for (const [nøkkel, g] of grupper) {
  g.navn.sort((a, b) => b[1] - a[1]);
  const hoved = g.navn[0][0];
  let s = slug(hoved);
  while (brukteSlugs.has(s)) s += '-2';
  brukteSlugs.add(s);
  const gardar = [...g.gardar.values()].sort((a, b) => (a.fylke || '').localeCompare(b.fylke || '', 'nb') || a.kommune.localeCompare(b.kommune, 'nb') || a.s.localeCompare(b.s, 'nb'));
  const total = g.navn.reduce((t, n) => t + n[1], 0);
  const andre = g.navn.map((n) => ANDRE_LAND[n[0]]).find(Boolean) || null;
  const ryghAntall = g.navn.map((n) => rygh[n[0]]).find((x) => x != null) ?? null;
  navnUt.push({
    navn: hoved, slug: s, nøkkel, antall: total,
    skrivemåter: g.navn.map(([n, a, år]) => ({ navn: n, antall: a, år })),
    ledd: analyser(hoved),
    andreLand: andre,
    rygh: ryghAntall,
    kjente: g.navn.flatMap((n) => kjente[n[0]] || []).filter((k) => Number.isInteger(k.død)).slice(0, 6), // bare med kjent dødsår
    gardar: gardar.map((x) => [x.s, x.t + (x.m === 'lik' ? '' : x.m === 'tillegg' ? '+' : '~') + (x.a ? '' : '!') + (x.st === 's' ? 's' : ''), x.lat, x.lon, x.knr, x.nr]),
  });
}
navnUt.sort((a, b) => b.antall - a.antall);

// Lignende navn: samme stamme med og uten bøyning (Haug, Hauge, Haugen) blant navnene med side.
const etterStamme = new Map();
const stamme = (k) => k.replace(/(ene|ane|en|et|a|e|i)$/, '');
for (const n of navnUt) {
  const st = stamme(n.nøkkel);
  if (!etterStamme.has(st)) etterStamme.set(st, []);
  etterStamme.get(st).push(n.slug);
}
for (const n of navnUt) n.lignende = etterStamme.get(stamme(n.nøkkel)).filter((s) => s !== n.slug);

// Kommuner fra gårdene
const kommuner = {};
for (const n of navnUt) {
  for (const [, , , , knr] of n.gardar) kommuner[knr] ||= null;
}
const kommuneNavn = {};
for (const g of grupper.values()) for (const x of g.gardar.values()) kommuneNavn[x.knr] = { navn: x.kommune, fylke: x.fylke };

const søkUt = søk.map(([navn, nøkkel, antall, grunn]) => {
  if (nøkkel) { const n = navnUt.find((x) => x.nøkkel === nøkkel); return [navn, n.slug, antall]; }
  return [navn, 0, antall, grunn];
});
søkUt.sort((a, b) => b[2] - a[2]);

await writeFile('data/navn.json', JSON.stringify({ generert: new Date().toISOString().slice(0, 10), ssbÅr: SISTE, statistikk, kommuner: kommuneNavn, navn: navnUt }));
await writeFile('data/sok.json', JSON.stringify(søkUt));
console.log(statistikk, `sider: ${navnUt.length}, gårder: ${navnUt.reduce((t, n) => t + n.gardar.length, 0)}`);
