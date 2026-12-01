// Bygger det statiske nettstedet til OUT (standard dist/): norsk hoveddel og engelsk del under /en/.
// Miljø: SITE_DOMAIN (tom = neimenhalao.github.io/slektsnavn), BASE_PATH, NOINDEX=1, GOATCOUNTER=<kode>, OUT=<mappe>
import { readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import path from 'node:path';
import { ETTERLEDD, FORLEDD } from '../src/ledd.mjs';
import { LAND } from '../src/opphav.mjs';
import { T, guide, kilderSide, omSide } from '../src/tekster.mjs';
import { velgGarder, avstand } from '../src/gardsider.mjs';

const DOMAIN = process.env.SITE_DOMAIN || 'neimenhalao.github.io';
const BP = (process.env.BASE_PATH || (process.env.SITE_DOMAIN ? '' : '/slektsnavn')).replace(/\/$/, '');
const NOINDEX = process.env.NOINDEX === '1';
const GOAT = process.env.GOATCOUNTER || '';
const OUT = process.env.OUT || 'dist';
const BASE = `https://${DOMAIN}${BP}`;
const versjon = Date.now().toString(36);
// Kartbibliotekene lastes bare på sider med kart. Faste versjoner med SRI.
const LEAFLET_JS = '<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>\n';
const KLYNGE_JS = '<script src="https://unpkg.com/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js" integrity="sha256-Hk4dIpcqOSb0hZjgyvFOP+cEmDXUKKNE/tT542ZbNQg=" crossorigin=""></script>\n';

const D = JSON.parse(await readFile('data/navn.json', 'utf8'));
const SØK = JSON.parse(await readFile('data/sok.json', 'utf8'));
let RYGH = { antall: {}, form: {} };
try { RYGH = JSON.parse(await readFile('data/rygh.json', 'utf8')); } catch {}
const { navn: NAVN, kommuner: KOMMUNER } = D;
const SSB_ÅR = D.ssbÅr;
const STEMPEL = D.generert;

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await cp('site', OUT, { recursive: true });

// ---------- hjelpere ----------
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = (s) => s.toLowerCase().replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/å/g, 'a').replace(/[áàâä]/g, 'a').replace(/[éèê]/g, 'e').replace(/[öô]/g, 'o').replace(/ü/g, 'u').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const tall = (n, sp) => Number(n).toLocaleString(sp === 'en' ? 'en-US' : 'nb-NO');
const kortType = (k) => k[0];
const erLignende = (k) => k.includes('~');
const typeKlasse = (k) => (erLignende(k) ? 'l' : k[0] === 'B' ? 'b' : 'g');
const urlNavn = { nb: (s) => `/navn/${s}/`, en: (s) => `/en/surname/${s}/` };
const urlLedd = { nb: (id) => `/navneledd/${id}/`, en: (id) => `/en/name-element/${id}/` };
const urlKommune = { nb: (s) => `/kommune/${s}/`, en: (s) => `/en/municipality/${s}/` };
const SIDER = {
  forside: { nb: '/', en: '/en/' },
  alle: { nb: '/navn/', en: '/en/surnames/' },
  ledd: { nb: '/navneledd/', en: '/en/name-elements/' },
  kommuner: { nb: '/kommune/', en: '/en/municipalities/' },
  guide: { nb: '/slik-finner-du-garden/', en: '/en/find-your-family-farm/' },
  veiviser: { nb: '/finn-garden/', en: '/en/farm-finder/' },
  garder: { nb: '/gard/', en: '/en/farm/' },
  kilder: { nb: '/kilder/', en: '/en/sources/' },
  om: { nb: '/om/', en: '/en/about/' },
};
const urls = [];
async function write(rel, innhold, { sitemap = true, alt = null } = {}) {
  const f = path.join(OUT, rel);
  await mkdir(path.dirname(f), { recursive: true });
  if (rel.endsWith('.html')) {
    if (BP) innhold = innhold.replace(/(href|src|action)="\/(?!\/)/g, `$1="${BP}/`);
    if (sitemap) urls.push({ loc: ('/' + rel.split(path.sep).join('/')).replace(/index\.html$/, ''), alt });
  }
  await writeFile(f, innhold);
}
const side = (u) => (u.endsWith('/') ? u + 'index.html' : u).replace(/^\//, '');
const jsonld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const smuler = (liste) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: liste.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: BASE + u })) });
const smuleHTML = (liste, sp) => `<nav class="smuler" aria-label="${sp === 'en' ? 'Breadcrumbs' : 'Brødsmuler'}">${liste.map(([n, u], i) => (i < liste.length - 1 ? `<a href="${u}">${esc(n)}</a><span aria-hidden="true">›</span>` : `<span aria-current="page">${esc(n)}</span>`)).join('')}</nav>`;
const LOGO = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#7a3b12"/><path d="M6 24 L16 9 L26 24 Z" fill="#fbf8f2"/><rect x="13.5" y="17.5" width="5" height="6.5" fill="#7a3b12"/><path d="M3 25.5 H29" stroke="#fbf8f2" stroke-width="2.2" stroke-linecap="round"/></svg>`;

function layout({ sp, title, description, sti, alt, body, ld = [], kart = false, noindex = false }) {
  const t = T[sp];
  const andre = sp === 'nb' ? 'en' : 'nb';
  const altUrl = alt?.[andre];
  const hreflang = alt ? `<link rel="alternate" hreflang="nb" href="${BASE}${alt.nb}">\n<link rel="alternate" hreflang="en" href="${BASE}${alt.en}">\n<link rel="alternate" hreflang="x-default" href="${BASE}${alt.nb}">\n` : '';
  const nav = [[SIDER.alle[sp], t.navAlle], [SIDER.ledd[sp], t.navLedd], [SIDER.veiviser[sp], t.navVeiviser], [SIDER.guide[sp], t.navGuide]];
  return `<!doctype html>
<html lang="${sp === 'en' ? 'en' : 'nb'}" data-bp="${BP}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${BASE}${sti}">
${hreflang}${noindex || NOINDEX ? '<meta name="robots" content="noindex">\n' : ''}<meta property="og:type" content="website">
<meta property="og:site_name" content="Slektsnavn">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${BASE}${sti}">
<meta property="og:locale" content="${sp === 'en' ? 'en_US' : 'nb_NO'}">
<meta name="theme-color" content="#7a3b12">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
${kart ? '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="">\n' : ''}<link rel="stylesheet" href="/css/stil.css?v=${versjon}">
${ld.map(jsonld).join('\n')}
${GOAT ? `<script>window.goatcounter = { path: location.pathname };</script>
<script data-goatcounter="https://${GOAT}.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>` : ''}
</head>
<body>
<a class="hopp" href="#innhold">${t.hopp}</a>
<header class="topp"><div class="indre">
<a class="logo" href="${SIDER.forside[sp]}" aria-label="${t.tilForsiden}">${LOGO}<span>slekts<em>navn</em></span></a>
<nav class="hovednav" aria-label="${t.meny}">${nav.map(([u, n]) => `<a href="${u}"${u === sti ? ' aria-current="page"' : ''}>${n}</a>`).join('')}${altUrl ? `<a class="sprak" href="${altUrl}" hreflang="${andre}" lang="${andre}">${andre === 'en' ? 'English' : 'Norsk'}</a>` : ''}</nav>
</div></header>
<main id="innhold"><div class="indre">
${body}
</div></main>
<footer class="bunn"><div class="indre">
<nav aria-label="${t.bunnmeny}"><a href="${SIDER.forside[sp]}">${t.forside}</a><a href="${SIDER.alle[sp]}">${t.navAlle}</a><a href="${SIDER.veiviser[sp]}">${t.navVeiviser}</a><a href="${SIDER.guide[sp]}">${t.navGuide}</a><a href="${SIDER.kommuner[sp]}">${t.navKommuner}</a><a href="${SIDER.garder[sp]}">${t.navGarder}</a><a href="${SIDER.kilder[sp]}">${t.navKilder}</a><a href="${SIDER.om[sp]}">${t.navOm}</a>${altUrl ? `<a href="${altUrl}" hreflang="${andre}" lang="${andre}">${andre === 'en' ? 'English' : 'Norsk'}</a>` : ''}</nav>
<p>${t.bunntekst}</p>
</div></footer>
${kart ? LEAFLET_JS + (kart === 'gard' ? '' : KLYNGE_JS) + '<script src="/js/kart.js?v=' + versjon + '"></script>\n' : ''}<script src="/js/sok.js?v=${versjon}" defer></script>
</body>
</html>`;
}

const søkeskjema = (sp, id = 'sok-felt') => `<form class="sok" id="sok" role="search" action="${SIDER.alle[sp]}">
<label for="${id}">${T[sp].sokEtikett}</label>
<div class="rad"><input id="${id}" name="q" type="search" autocomplete="off" spellcheck="false" placeholder="${T[sp].sokPlass}" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="forslag"><button class="knapp" type="submit">${T[sp].sokKnapp}</button></div>
<ul id="forslag" class="forslag" role="listbox" hidden></ul>
</form>
<div id="sokesvar" class="sokesvar" aria-live="polite"></div>`;

// ---------- kommuner og fylker ----------
const kommuneSlug = {};
{
  const teller = {};
  for (const [knr, k] of Object.entries(KOMMUNER)) teller[slug(k.navn)] = (teller[slug(k.navn)] || 0) + 1;
  for (const [knr, k] of Object.entries(KOMMUNER)) kommuneSlug[knr] = teller[slug(k.navn)] > 1 ? `${slug(k.navn)}-${slug(k.fylke)}` : slug(k.navn);
}
const kommuneNavn = (knr) => KOMMUNER[knr]?.navn || '';
const fylkeAv = (knr) => (KOMMUNER[knr]?.fylke || '').split(' - ')[0];

// Kommunesider: bare der minst 5 navn har gård eller bruk (samme navn) i kommunen.
const navnPerKommune = {};
for (const n of NAVN) {
  const her = new Map();
  for (const g of n.gardar) if (!erLignende(g[1])) { if (!her.has(g[4])) her.set(g[4], []); her.get(g[4]).push(g); }
  for (const [knr, gs] of her) (navnPerKommune[knr] ||= []).push({ n, gs });
}
const KOMMUNESIDER = Object.keys(navnPerKommune).filter((k) => navnPerKommune[k].length >= 5 && KOMMUNER[k]).sort((a, b) => kommuneNavn(a).localeCompare(kommuneNavn(b), 'nb'));
const harKommuneside = new Set(KOMMUNESIDER);

// Navneledd: bare etterledd med minst 5 navn.
const navnPerLedd = {};
for (const n of NAVN) if (n.ledd.etter) (navnPerLedd[n.ledd.etter] ||= []).push(n);
const LEDDSIDER = ETTERLEDD.filter((e) => (navnPerLedd[e.id] || []).length >= 5);
const harLeddside = new Set(LEDDSIDER.map((e) => e.id));
const leddAv = (id) => ETTERLEDD.find((e) => e.id === id);

const etterSlug = new Map(NAVN.map((n) => [n.slug, n]));
const FYLKER = [...new Set(Object.values(KOMMUNER).map((k) => k.fylke.split(' - ')[0]))].sort((a, b) => a.localeCompare(b, 'nb'));

// ---------- gårdssider ----------
let NABOER = {};
try { NABOER = JSON.parse(await readFile('data/naboer.json', 'utf8')); } catch {}
const GARDSIDER = velgGarder(NAVN).filter((g) => NABOER[g.nr] && KOMMUNER[g.knr]);
const gardSti = new Map();
{
  const brukt = new Set();
  for (const g of GARDSIDER) {
    let s = `${slug(g.s)}-${kommuneSlug[g.knr]}`;
    if (brukt.has(s)) s += `-${g.nr}`;
    brukt.add(s);
    gardSti.set(g.nr, s);
  }
}
const urlGard = { nb: (s) => `/gard/${s}/`, en: (s) => `/en/farm/${s}/` };
const garderPerNr = new Map();
for (const n of NAVN) for (const g of n.gardar) { if (!garderPerNr.has(g[5])) garderPerNr.set(g[5], []); garderPerNr.get(g[5]).push({ n, g }); }
const km = (m, sp) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toLocaleString(sp === 'en' ? 'en-US' : 'nb-NO', { maximumFractionDigits: 1 })} km`);

// ---------- tekstbyggere ----------
function amerikansk(navn) {
  const ut = new Set();
  if (!/[æøåÆØÅ]/.test(navn)) return [];
  const varianter = [
    (s) => s.replace(/ø/g, 'o').replace(/Ø/g, 'O').replace(/å/g, 'aa').replace(/Å/g, 'Aa').replace(/æ/g, 'ae').replace(/Æ/g, 'Ae'),
    (s) => s.replace(/ø/g, 'oe').replace(/Ø/g, 'Oe').replace(/å/g, 'o').replace(/Å/g, 'O').replace(/æ/g, 'a').replace(/Æ/g, 'A'),
    (s) => s.replace(/ø/g, 'o').replace(/Ø/g, 'O').replace(/å/g, 'a').replace(/Å/g, 'A').replace(/æ/g, 'a').replace(/Æ/g, 'A'),
  ];
  for (const v of varianter) ut.add(v(navn));
  return [...ut];
}

function fylkesfordeling(n) {
  const f = {};
  for (const g of n.gardar) if (!erLignende(g[1])) { const fy = fylkeAv(g[4]); f[fy] = (f[fy] || 0) + 1; }
  return Object.entries(f).sort((a, b) => b[1] - a[1]);
}

function betydning(n, sp) {
  const t = T[sp];
  const l = n.ledd;
  if (!l.etter) return `<p>${t.ukjentLedd(n.navn)}</p>`;
  const e = leddAv(l.etter);
  const E = e[sp];
  const leddLenke = harLeddside.has(e.id) ? `<a href="${urlLedd[sp](e.id)}">${esc(e.vis)}</a>` : esc(e.vis);
  const del = (tittel, tekst, us) => `<div class="del"><b>${esc(tittel)}</b>${esc(tekst)}${us ? ` <span class="usikker">${t.usikker}</span>` : ''}</div>`;
  if (l.alene) {
    return `<div class="ledd">${del(n.navn, E.kort, E.usikker)}</div>
<p>${t.aleneLedd(n.navn, E.kort, leddLenke)} ${esc(E.lang)}</p>`;
  }
  const deler = [];
  let forTekst;
  if (l.for !== null && l.for !== undefined) {
    const f = FORLEDD[l.for];
    deler.push(del(l.rest, f.tekst[sp], f.usikker));
    forTekst = t.forKjent(l.rest, f.tekst[sp], f.usikker);
  } else if (l.mannsnavn) {
    deler.push(del(l.rest, t.kanVæreMannsnavn(l.mannsnavn), true));
    forTekst = t.forMannsnavn(l.rest, l.mannsnavn);
  } else {
    deler.push(del(l.rest, t.ukjentForledd, false));
    forTekst = t.forUkjent(l.rest);
  }
  deler.push(del('-' + e.former.find((x) => n.navn.toLowerCase().endsWith(x)), E.kort, E.usikker));
  return `<div class="ledd">${deler.join('<span class="pluss" aria-hidden="true">+</span>')}</div>
<p>${forTekst} ${t.etterTekst(leddLenke, E.kort)} ${esc(E.lang)}</p>`;
}

const ryghUrl = (form) => `https://www.dokpro.uio.no/perl/navnegransking/rygh_ng/rygh_soek.prl?s=e&GNAVN=${encodeURIComponent(form)}&med_amt=on&med_herred=on&med_sogn=on&konkordanse_streng=hurtigliste&sort_amt=1&sort_herred=2&sort_sogn=3&sort_gard=4`;
const daUrl = (sp, q) => `https://www.digitalarkivet.no/${sp === 'en' ? 'en/' : ''}search/persons/advanced?${q}`;

function kartdata(gardar, maks = 4000) {
  let liste = gardar;
  if (liste.length > maks) { const steg = liste.length / maks; liste = Array.from({ length: maks }, (_, i) => gardar[Math.floor(i * steg)]); }
  return `<script type="application/json" id="kartdata">${JSON.stringify(liste.map((g) => [g[2], g[3], typeKlasse(g[1]), g[0], kommuneNavn(g[4])])).replace(/</g, '\\u003c')}</script>`;
}

function stolper(par, sp, maks) {
  const m = maks || Math.max(...par.map((p) => p[1]), 1);
  return par.map(([n, v]) => `<tr><td>${esc(n)}</td><td class="n">${tall(v, sp)}</td><td style="width:45%"><span class="stolpe" style="width:${Math.max(2, Math.round((v / m) * 100))}%"></span></td></tr>`).join('');
}

// ---------- navnesider ----------
async function navneside(n, sp) {
  const t = T[sp];
  const hoved = n.gardar.filter((g) => !erLignende(g[1]));
  const lign = n.gardar.filter((g) => erLignende(g[1]));
  const antGard = hoved.filter((g) => 'GN'.includes(kortType(g[1]))).length;
  const antBruk = hoved.filter((g) => kortType(g[1]) === 'B').length;
  const antHist = hoved.filter((g) => kortType(g[1]) === 'H').length;
  const fylker = fylkesfordeling(n);
  const kommuneTall = new Set(hoved.map((g) => g[4])).size;
  const toppFylker = fylker.slice(0, 2).map((f) => f[0]);
  const ryghForm = n.skrivemåter.map((s) => RYGH.form?.[s.navn]).find(Boolean) || n.navn;
  const ryghAntall = n.skrivemåter.map((s) => RYGH.antall?.[s.navn]).find((x) => x != null);
  const alt = { nb: urlNavn.nb(n.slug), en: urlNavn.en(n.slug) };
  const sti = alt[sp];
  const andreNavn = n.skrivemåter.slice(1).map((s) => s.navn);
  const visNavn = [n.navn, ...andreNavn].join(' / ');
  const us = [...new Set(n.skrivemåter.flatMap((s) => amerikansk(s.navn)))].filter((x) => !n.skrivemåter.some((s) => s.navn === x));
  const bareBruk = antGard === 0;
  const andreLand = n.andreLand ? n.andreLand.split(' ').map((k) => LAND[k][sp]) : null;
  const år = Object.keys(n.skrivemåter[0].år).sort();

  const title = t.navnTittel(n.navn);
  const description = t.navnBeskrivelse(n.navn, hoved.length, toppFylker, n.antall, SSB_ÅR);
  const smu = [[t.forside, SIDER.forside[sp]], [t.navAlle, SIDER.alle[sp]], [n.navn, sti]];

  const bærere = `<div class="tall">
<div><b>${tall(n.antall, sp)}</b><span>${t.bærere(SSB_ÅR)}</span></div>
<div><b>${tall(antGard, sp)}</b><span>${t.garderMedNavnet}</span></div>
<div><b>${tall(antBruk, sp)}</b><span>${t.brukMedNavnet}</span></div>
<div><b>${tall(kommuneTall, sp)}</b><span>${t.kommunerMedNavnet}</span></div>
</div>`;

  const merknader = [];
  if (andreLand) merknader.push(t.merknadAndreLand(n.navn, andreLand));
  if (bareBruk) merknader.push(t.merknadBareBruk(n.navn));

  const utviklingRader = n.skrivemåter.map((s) => `<tr><th scope="row">${esc(s.navn)}</th>${år.map((a) => `<td class="n">${s.år[a] != null ? tall(s.år[a], sp) : '–'}</td>`).join('')}</tr>`).join('');
  const utvikling = `<div class="tabell"><table><caption class="liten" style="text-align:left;padding:0.4rem 0.6rem">${t.utviklingCaption}</caption><thead><tr><th>${t.skrivemåte}</th>${år.map((a) => `<th class="n">${a}</th>`).join('')}</tr></thead><tbody>${utviklingRader}</tbody></table></div>`;

  const lignendeLenker = n.lignende.map((s) => etterSlug.get(s)).filter(Boolean).map((x) => `<a href="${urlNavn[sp](x.slug)}">${esc(x.navn)}</a>`);
  const sammeLedd = (navnPerLedd[n.ledd.etter] || []).filter((x) => x.slug !== n.slug && x.ledd.for === n.ledd.for && n.ledd.for != null).slice(0, 12).map((x) => `<a href="${urlNavn[sp](x.slug)}">${esc(x.navn)}</a>`);

  const gårdsrader = [];
  let forrigeFylke = '';
  const samlet = new Map();
  for (const g of hoved) {
    const k = [fylkeAv(g[4]), g[4], g[0], t.typeNavn[kortType(g[1])], g[1].includes('!')].join('|');
    if (!samlet.has(k)) samlet.set(k, { g, n: 0 });
    samlet.get(k).n++;
  }
  const radliste = [...samlet.values()].sort((a, b) => fylkeAv(a.g[4]).localeCompare(fylkeAv(b.g[4]), 'nb') || kommuneNavn(a.g[4]).localeCompare(kommuneNavn(b.g[4]), 'nb') || a.g[0].localeCompare(b.g[0], 'nb'));
  for (const { g, n: antall } of radliste) {
    const fy = fylkeAv(g[4]);
    if (fy !== forrigeFylke) { gårdsrader.push(`<tr><th colspan="3" scope="colgroup">${esc(fy)}</th></tr>`); forrigeFylke = fy; }
    const kn = kommuneNavn(g[4]);
    const knLenke = harKommuneside.has(g[4]) ? `<a href="${urlKommune[sp](kommuneSlug[g[4]])}">${esc(kn)}</a>` : esc(kn);
    gårdsrader.push(`<tr><td>${gardSti.has(g[5]) ? `<a href="${urlGard[sp](gardSti.get(g[5]))}">${esc(g[0])}</a>` : esc(g[0])}${g[1].includes('!') ? ` <span class="liten">(${t.historisk})</span>` : ''}</td><td>${t.typeNavn[kortType(g[1])]}${antall > 1 ? ` <span class="liten">× ${antall}</span>` : ''}</td><td>${knLenke}</td></tr>`);
  }

  const kjente = (n.kjente || []).map((k) => {
    const lenke = sp === 'en' ? k.enwiki || k.nbwiki : k.nbwiki || k.enwiki;
    const besk = sp === 'en' ? k.en || k.nb : k.nb || k.en;
    const års = k.fødd || k.død ? ` (${k.fødd ?? '?'}–${k.død ?? ''})` : '';
    return `<li>${lenke ? `<a href="${esc(lenke)}">${esc(k.navn)}</a>` : esc(k.navn)}${års}${besk ? ` – ${esc(besk)}` : ''}</li>`;
  });

  const body = `${smuleHTML(smu, sp)}
<p class="kun-utskrift liten">${t.utskriftTopp(BASE + sti)}</p>
<h1>${t.navnH1(visNavn)}</h1>
<p class="ingress">${t.navnIngress(n.navn, hoved.length, antGard, antBruk, toppFylker, n.antall, SSB_ÅR)}</p>
${merknader.map((m) => `<div class="merknad" role="note">${m}</div>`).join('\n')}
${bærere}
<h2>${t.hvaBetyr(n.navn)}</h2>
<div class="boks">${betydning(n, sp)}
<p class="liten">${t.betydningForbehold(ryghUrl(ryghForm), ryghAntall)}</p></div>

<h2>${t.kartOverskrift(n.navn)}</h2>
<p>${t.kartIngress(hoved.length, lign.length)}</p>
<div id="kart" class="kart" role="region" aria-label="${t.kartEtikett(n.navn)}"></div>
<ul class="tegnforklaring"><li><span class="prikk g"></span>${t.typeNavn.G}</li><li><span class="prikk b"></span>${t.typeNavn.B}</li>${lign.length ? `<li><span class="prikk l"></span>${t.lignendeNavn}</li>` : ''}</ul>
${kartdata(n.gardar)}
<div class="knapper ikke-utskrift"><button class="knapp" type="button" onclick="window.print()">${t.skrivUt}</button><a class="knapp sekundar" href="${SIDER.veiviser[sp]}?n=${encodeURIComponent(n.navn)}">${t.navVeiviser}</a></div>

<h2>${t.hvorIlandet}</h2>
<div class="tabell"><table><thead><tr><th>${t.fylke}</th><th class="n">${t.gårderOgBruk}</th><th><span class="hopp">${t.andel}</span></th></tr></thead><tbody>${stolper(fylker, sp)}</tbody></table></div>

<h2>${t.hvorMange(n.navn)}</h2>
<p>${t.hvorMangeTekst(n.navn, n.antall, SSB_ÅR, n.skrivemåter.length)}</p>
${utvikling}

<h2>${t.varianterOverskrift}</h2>
<ul>
${andreNavn.length ? `<li>${t.slåttSammen(n.navn, andreNavn)}</li>` : ''}
${lignendeLenker.length ? `<li>${t.lignendeMedSide} ${lignendeLenker.join(', ')}</li>` : ''}
${sammeLedd.length ? `<li>${t.sammeLeddMedSide} ${sammeLedd.join(', ')}</li>` : ''}
<li>${us.length ? t.amerikanske(us) : t.amerikanskeLikt(n.navn)}</li>
</ul>

${kjente.length ? `<h2>${t.kjenteOverskrift(n.navn)}</h2>\n<ul class="kjente">${kjente.join('\n')}</ul>\n<p class="liten">${t.kjenteKilde}</p>` : ''}

<h2>${t.finnGårdenOverskrift}</h2>
<div class="boks">
<p>${t.finnGårdenTekst(n.navn)}</p>
<ul>
<li><a href="${SIDER.guide[sp]}">${t.navGuide}</a> – ${t.guideKort}</li>
<li><a href="${daUrl(sp, 'lastname=' + encodeURIComponent(n.navn))}">${t.daEtternavn(n.navn)}</a></li>
<li><a href="${daUrl(sp, 'domicile=' + encodeURIComponent(n.navn))}">${t.daBosted(n.navn)}</a></li>
<li>${ryghAntall === 0 ? `<a href="${ryghUrl(n.navn.slice(0, 4) + '%')}">${t.ryghIngen(n.navn.slice(0, 4))}</a>` : `<a href="${ryghUrl(ryghForm)}">${t.ryghLenke(ryghForm)}</a>${ryghAntall ? ` (${t.ryghAntall(ryghAntall)})` : ''}`}</li>
<li><a href="https://www.nb.no/search?q=${encodeURIComponent('"' + n.navn + '" bygdebok')}">${t.nbLenke(n.navn)}</a></li>
</ul>
</div>

<h2>${t.listeOverskrift(n.navn)}</h2>
<div class="tabell"><table><thead><tr><th>${t.navnPåStedet}</th><th>${t.type}</th><th>${t.kommune}</th></tr></thead><tbody>${gårdsrader.join('')}</tbody></table></div>
${lign.length ? `<p class="liten">${t.lignendeListe(lign.length, [...new Set(lign.map((g) => g[0]))].slice(0, 8))}</p>` : ''}
<p class="liten">${t.kildelinje(SIDER.kilder[sp], STEMPEL)}</p>`;

  const ld = [smuler(smu), {
    '@context': 'https://schema.org', '@type': 'WebPage', name: title, description, inLanguage: sp === 'en' ? 'en' : 'nb', url: BASE + sti, dateModified: STEMPEL,
    about: { '@type': 'Thing', name: n.navn, description: t.navnSchema(n.navn) },
  }];
  await write(side(sti), layout({ sp, title, description, sti, alt, body, ld, kart: true }), { alt });
}

// ---------- navneledd ----------
async function leddside(e, sp) {
  const t = T[sp];
  const E = e[sp];
  const liste = (navnPerLedd[e.id] || []).slice().sort((a, b) => b.antall - a.antall);
  const alt = { nb: urlLedd.nb(e.id), en: urlLedd.en(e.id) };
  const sti = alt[sp];
  const alleGarder = liste.flatMap((n) => n.gardar.filter((g) => !erLignende(g[1])));
  const unike = [...new Map(alleGarder.map((g) => [g[5], g])).values()];
  const fy = {};
  for (const g of unike) fy[fylkeAv(g[4])] = (fy[fylkeAv(g[4])] || 0) + 1;
  const fylker = Object.entries(fy).sort((a, b) => b[1] - a[1]);
  const sumBærere = liste.reduce((s, n) => s + n.antall, 0);
  const title = t.leddTittel(e.vis, E.kort);
  const description = t.leddBeskrivelse(e.vis, E.kort, liste.length, liste.slice(0, 4).map((n) => n.navn));
  const smu = [[t.forside, SIDER.forside[sp]], [t.navLedd, SIDER.ledd[sp]], [e.vis, sti]];
  const body = `${smuleHTML(smu, sp)}
<h1>${t.leddH1(e.vis)}</h1>
<p class="ingress">${t.leddIngress(e.vis, E.kort)}</p>
${E.usikker ? `<div class="merknad" role="note"><p>${t.leddUsikker}</p></div>` : ''}
<div class="boks"><p>${esc(E.lang)}</p>
${E.alder ? `<p><b>${t.alder}:</b> ${esc(E.alder)}</p>` : ''}
<p class="liten">${t.ordbokLenke(`https://ordbokene.no/${sp === 'en' ? 'eng' : 'nob'}/bm,nn/${encodeURIComponent(e.ord)}`, e.ord)}</p></div>
<div class="tall">
<div><b>${tall(liste.length, sp)}</b><span>${t.leddAntallNavn}</span></div>
<div><b>${tall(sumBærere, sp)}</b><span>${t.bærere(SSB_ÅR)}</span></div>
<div><b>${tall(unike.length, sp)}</b><span>${t.gårderOgBruk.toLowerCase()}</span></div>
</div>
<h2>${t.leddKart(e.vis)}</h2>
<p>${t.leddKartTekst(fylker.slice(0, 3).map((f) => f[0]))}</p>
<div id="kart" class="kart" role="region" aria-label="${t.leddKart(e.vis)}"></div>
${kartdata(unike, 3000)}
<div class="tabell"><table><thead><tr><th>${t.fylke}</th><th class="n">${t.gårderOgBruk}</th><th></th></tr></thead><tbody>${stolper(fylker, sp)}</tbody></table></div>
<h2>${t.leddNavnOverskrift(e.vis)}</h2>
<ul class="kolonner">${liste.map((n) => `<li><a href="${urlNavn[sp](n.slug)}">${esc(n.navn)}</a> <span class="liten">${tall(n.antall, sp)}</span></li>`).join('')}</ul>
<p class="liten">${t.leddForbehold}</p>
<p class="liten">${t.kildelinje(SIDER.kilder[sp], STEMPEL)}</p>`;
  await write(side(sti), layout({ sp, title, description, sti, alt, body, ld: [smuler(smu)], kart: true }), { alt });
}

async function leddoversikt(sp) {
  const t = T[sp];
  const alt = SIDER.ledd;
  const sti = alt[sp];
  const smu = [[t.forside, SIDER.forside[sp]], [t.navLedd, sti]];
  const rader = LEDDSIDER.map((e) => ({ e, n: navnPerLedd[e.id].length, b: navnPerLedd[e.id].reduce((s, x) => s + x.antall, 0) })).sort((a, b) => b.b - a.b);
  const body = `${smuleHTML(smu, sp)}
<h1>${t.leddOversiktH1}</h1>
<p class="ingress">${t.leddOversiktIngress}</p>
<div class="tabell"><table><thead><tr><th>${t.navneledd}</th><th>${t.betyr}</th><th class="n">${t.leddAntallNavn}</th><th class="n">${t.personer}</th></tr></thead><tbody>
${rader.map(({ e, n, b }) => `<tr><td><a href="${urlLedd[sp](e.id)}">${esc(e.vis)}</a></td><td>${esc(e[sp].kort)}${e[sp].usikker ? ` <span class="usikker">${t.usikker}</span>` : ''}</td><td class="n">${tall(n, sp)}</td><td class="n">${tall(b, sp)}</td></tr>`).join('\n')}
</tbody></table></div>
<p class="liten">${t.leddForbehold}</p>`;
  await write(side(sti), layout({ sp, title: t.leddOversiktTittel, description: t.leddOversiktIngress, sti, alt, body, ld: [smuler(smu)] }), { alt });
}

// ---------- kommuner ----------
async function kommuneside(knr, sp) {
  const t = T[sp];
  const kn = kommuneNavn(knr);
  const ks = kommuneSlug[knr];
  const alt = { nb: urlKommune.nb(ks), en: urlKommune.en(ks) };
  const sti = alt[sp];
  const liste = navnPerKommune[knr].slice().sort((a, b) => b.n.antall - a.n.antall);
  const gardar = liste.flatMap((x) => x.gs);
  const leddTeller = {};
  for (const { n } of liste) if (n.ledd.etter) leddTeller[n.ledd.etter] = (leddTeller[n.ledd.etter] || 0) + 1;
  const toppLedd = Object.entries(leddTeller).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, c]) => [leddAv(id), c]);
  const unikForKommunen = liste.filter(({ n }) => new Set(n.gardar.filter((g) => !erLignende(g[1])).map((g) => g[4])).size === 1);
  const title = t.kommuneTittel(kn);
  const description = t.kommuneBeskrivelse(kn, liste.length, liste.slice(0, 4).map((x) => x.n.navn));
  const smu = [[t.forside, SIDER.forside[sp]], [t.navKommuner, SIDER.kommuner[sp]], [kn, sti]];
  const body = `${smuleHTML(smu, sp)}
<h1>${t.kommuneH1(kn)}</h1>
<p class="ingress">${t.kommuneIngress(kn, fylkeAv(knr), liste.length, gardar.length)}</p>
<div class="tall">
<div><b>${tall(liste.length, sp)}</b><span>${t.kommuneAntallNavn}</span></div>
<div><b>${tall(gardar.length, sp)}</b><span>${t.gårderOgBruk.toLowerCase()}</span></div>
<div><b>${tall(unikForKommunen.length, sp)}</b><span>${t.kommuneUnike}</span></div>
</div>
${toppLedd.length ? `<p>${t.kommuneLedd(kn, toppLedd.map(([e, c]) => (harLeddside.has(e.id) ? `<a href="${urlLedd[sp](e.id)}">${esc(e.vis)}</a>` : esc(e.vis)) + ` (${c})`))}</p>` : ''}
<div id="kart" class="kart" role="region" aria-label="${t.kommuneH1(kn)}"></div>
${kartdata(gardar)}
<h2>${t.kommuneListe(kn)}</h2>
<div class="tabell"><table><thead><tr><th>${t.etternavn}</th><th>${t.gårderIKommunen(kn)}</th><th class="n">${t.personerINorge}</th></tr></thead><tbody>
${liste.map(({ n, gs }) => `<tr><td><a href="${urlNavn[sp](n.slug)}">${esc(n.navn)}</a></td><td>${esc([...new Set(gs.map((g) => g[0]))].join(', '))}${gs.length > 1 ? ` <span class="liten">(${gs.length})</span>` : ''}</td><td class="n">${tall(n.antall, sp)}</td></tr>`).join('\n')}
</tbody></table></div>
${unikForKommunen.length ? `<h2>${t.kommuneUnikeOverskrift(kn)}</h2><p>${t.kommuneUnikeTekst(kn)}</p><p>${unikForKommunen.map(({ n }) => `<a href="${urlNavn[sp](n.slug)}">${esc(n.navn)}</a>`).join(', ')}</p>` : ''}
<p class="liten">${t.kommuneForbehold}</p>
<p class="liten">${t.kildelinje(SIDER.kilder[sp], STEMPEL)}</p>`;
  await write(side(sti), layout({ sp, title, description, sti, alt, body, ld: [smuler(smu)], kart: true }), { alt });
}

async function kommuneoversikt(sp) {
  const t = T[sp];
  const alt = SIDER.kommuner;
  const sti = alt[sp];
  const smu = [[t.forside, SIDER.forside[sp]], [t.navKommuner, sti]];
  const perFylke = {};
  for (const k of KOMMUNESIDER) (perFylke[fylkeAv(k)] ||= []).push(k);
  const body = `${smuleHTML(smu, sp)}
<h1>${t.kommuneOversiktH1}</h1>
<p class="ingress">${t.kommuneOversiktIngress}</p>
${FYLKER.filter((f) => perFylke[f]).map((f) => `<h2>${esc(f)}</h2><ul class="kolonner">${perFylke[f].map((k) => `<li><a href="${urlKommune[sp](kommuneSlug[k])}">${esc(kommuneNavn(k))}</a> <span class="liten">${navnPerKommune[k].length}</span></li>`).join('')}</ul>`).join('\n')}`;
  await write(side(sti), layout({ sp, title: t.kommuneOversiktTittel, description: t.kommuneOversiktIngress, sti, alt, body, ld: [smuler(smu)] }), { alt });
}

// ---------- alle navn ----------
async function alleNavn(sp) {
  const t = T[sp];
  const alt = SIDER.alle;
  const sti = alt[sp];
  const smu = [[t.forside, SIDER.forside[sp]], [t.navAlle, sti]];
  const sortert = NAVN.slice().sort((a, b) => a.navn.localeCompare(b.navn, 'nb'));
  const bokstaver = {};
  for (const n of sortert) (bokstaver[n.navn[0].toUpperCase()] ||= []).push(n);
  const B = Object.keys(bokstaver).sort((a, b) => a.localeCompare(b, 'nb'));
  const body = `${smuleHTML(smu, sp)}
<h1>${t.alleH1}</h1>
<p class="ingress">${t.alleIngress(NAVN.length)}</p>
${søkeskjema(sp)}
<ul class="bokstaver">${B.map((b) => `<li><a href="#b-${slug(b) || b}">${b}</a></li>`).join('')}</ul>
${B.map((b) => `<h2 id="b-${slug(b) || b}">${b}</h2><ul class="kolonner">${bokstaver[b].map((n) => `<li><a href="${urlNavn[sp](n.slug)}">${esc(n.navn)}</a></li>`).join('')}</ul>`).join('\n')}`;
  await write(side(sti), layout({ sp, title: t.alleTittel, description: t.alleIngress(NAVN.length), sti, alt, body, ld: [smuler(smu)] }), { alt });
}

// ---------- forside ----------
async function forside(sp) {
  const t = T[sp];
  const alt = SIDER.forside;
  const sti = alt[sp];
  const topp = NAVN.slice(0, 40);
  const personer = NAVN.reduce((s, n) => s + n.antall, 0);
  const gårder = NAVN.reduce((s, n) => s + n.gardar.filter((g) => !erLignende(g[1])).length, 0);
  const ledd = LEDDSIDER.slice().sort((a, b) => navnPerLedd[b.id].length - navnPerLedd[a.id].length).slice(0, 16);
  const body = `</div><div class="helt"><div class="indre">
<h1>${t.forsideH1}</h1>
<p class="ingress">${t.forsideIngress}</p>
${søkeskjema(sp)}
<p class="liten">${t.forsideEksempel(topp.slice(0, 5).map((n) => `<a href="${urlNavn[sp](n.slug)}">${esc(n.navn)}</a>`))}</p>
</div></div><div class="indre">
<div class="tall">
<div><b>${tall(NAVN.length, sp)}</b><span>${t.statNavn}</span></div>
<div><b>${tall(personer, sp)}</b><span>${t.statPersoner(SSB_ÅR)}</span></div>
<div><b>${tall(gårder, sp)}</b><span>${t.statGårder}</span></div>
</div>
<h2>${t.forsideHva}</h2>
<p>${t.forsideHvaTekst}</p>
<div class="knapper"><a class="knapp" href="${SIDER.veiviser[sp]}">${t.navVeiviser}</a><a class="knapp sekundar" href="${SIDER.guide[sp]}">${t.navGuide}</a><a class="knapp sekundar" href="${SIDER.alle[sp]}">${t.navAlle}</a></div>
<h2>${t.forsideVanligste}</h2>
<ul class="kolonner">${topp.map((n) => `<li><a href="${urlNavn[sp](n.slug)}">${esc(n.navn)}</a> <span class="liten">${tall(n.antall, sp)}</span></li>`).join('')}</ul>
<h2>${t.forsideLedd}</h2>
<p>${t.forsideLeddTekst}</p>
<ul class="navneliste">${ledd.map((e) => `<li><a href="${urlLedd[sp](e.id)}">${esc(e.vis)}</a> <span class="liten">${esc(e[sp].kort)}</span></li>`).join('')}</ul>
<p><a href="${SIDER.ledd[sp]}">${t.alleLedd}</a></p>
<h2>${t.forsideÆrlig}</h2>
<p>${t.forsideÆrligTekst}</p>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Slektsnavn', url: BASE + sti, inLanguage: sp === 'en' ? 'en' : 'nb' }];
  await write(side(sti), layout({ sp, title: t.forsideTittel, description: t.forsideBeskrivelse, sti, alt, body, ld }), { alt });
}

// ---------- tekstsider ----------
async function tekstside(nøkkel, sp, innhold) {
  const t = T[sp];
  const alt = SIDER[nøkkel];
  const sti = alt[sp];
  const smu = [[t.forside, SIDER.forside[sp]], [innhold.kort, sti]];
  const body = `${smuleHTML(smu, sp)}\n${innhold.html}`;
  await write(side(sti), layout({ sp, title: innhold.tittel, description: innhold.beskrivelse, sti, alt, body, ld: [smuler(smu), ...(innhold.ld || [])] }), { alt });
}

async function gardside(G, sp) {
  const t = T[sp];
  const s = gardSti.get(G.nr);
  const alt = { nb: urlGard.nb(s), en: urlGard.en(s) };
  const sti = alt[sp];
  const kn = kommuneNavn(G.knr);
  const fy = fylkeAv(G.knr);
  const nab = NABOER[G.nr];
  const koblinger = garderPerNr.get(G.nr) || [];
  const navnHer = [...new Map(koblinger.filter((x) => !erLignende(x.g[1])).map((x) => [x.n.slug, x.n])).values()].sort((a, b) => b.antall - a.antall);
  const navnLign = [...new Map(koblinger.filter((x) => erLignende(x.g[1])).map((x) => [x.n.slug, x.n])).values()].filter((n) => !navnHer.includes(n));
  const hoved = navnHer[0] || etterSlug.get(G.slugs[0]);
  const andreHoved = hoved.gardar.filter((g) => (g[1] === 'G' || g[1] === 'N') && g[5] !== G.nr);
  const brukHer = hoved.gardar.filter((g) => g[1][0] === 'B' && !erLignende(g[1]) && avstand([G.lat, G.lon], [g[2], g[3]]) < 3000);
  const nabogarder = nab.g.filter((x) => x[0] && x[0] !== G.s).slice(0, 8);
  const title = t.gardTittel(G.s, kn);
  const description = t.gardBeskrivelse(G.s, kn, fy, hoved.antall, SSB_ÅR, nabogarder.slice(0, 2).map((x) => x[0]));
  const smu = [[t.forside, SIDER.forside[sp]], [t.navGarder, SIDER.garder[sp]], [`${G.s}, ${kn}`, sti]];
  const punkter = [[G.lat, G.lon, 'g', G.s, kn], ...nab.g.slice(0, 25).map((x) => [x[3], x[4], 'b', x[0], kn])];
  const ryghForm = RYGH.form?.[hoved.navn] || G.s;
  const kjente = (hoved.kjente || []).map((k) => {
    const lenke = sp === 'en' ? k.enwiki || k.nbwiki : k.nbwiki || k.enwiki;
    const besk = sp === 'en' ? k.en || k.nb : k.nb || k.en;
    return `<li>${lenke ? `<a href="${esc(lenke)}">${esc(k.navn)}</a>` : esc(k.navn)}${k.fødd || k.død ? ` (${k.fødd ?? '?'}–${k.død ?? ''})` : ''}${besk ? ` – ${esc(besk)}` : ''}</li>`;
  });
  const body = `${smuleHTML(smu, sp)}
<p class="kun-utskrift liten">${t.utskriftTopp(BASE + sti)}</p>
<h1>${t.gardH1(G.s, kn)}</h1>
<p class="ingress">${t.gardIngress(G.s, kn, fy, andreHoved.length, hoved.navn, hoved.antall, SSB_ÅR)}</p>
<div class="tall">
<div><b>${tall(hoved.antall, sp)}</b><span>${t.bærere(SSB_ÅR)}</span></div>
<div><b>${tall(andreHoved.length + 1, sp)}</b><span>${t.gardAntallSammeNavn(andreHoved.length + 1)}</span></div>
<div><b>${tall(brukHer.length, sp)}</b><span>${t.gardBrukHer}</span></div>
</div>
<h2>${t.hvaBetyr(G.s)}</h2>
<div class="boks">${betydning(hoved, sp)}
<p class="liten">${t.betydningForbehold(ryghUrl(ryghForm), null)}</p></div>
<h2>${t.gardHvor(G.s)}</h2>
<p>${t.gardHvorTekst(G.s, kn, fy, nabogarder.slice(0, 5).map((x) => [x[0], km(x[2], sp)]))}</p>
${nab.n.length ? `<p>${t.gardNatur(nab.n.slice(0, 6).map((x) => [x[0], t.naturType[x[1]] || x[1].toLowerCase(), km(x[2], sp)]))}</p>` : ''}
<p>${nab.k ? t.gardKirke(nab.k[0], km(nab.k[1], sp)) : t.gardIngenKirke}</p>
${brukHer.length ? `<p>${t.gardBruk(G.s, brukHer.length)}</p>` : ''}
<div id="kart" class="kart" data-modus="gard" role="region" aria-label="${t.kartEtikett(G.s)}"></div>
<ul class="tegnforklaring"><li><span class="prikk g"></span>${esc(G.s)}</li><li><span class="prikk b"></span>${t.gardNaboer}</li></ul>
<script type="application/json" id="kartdata">${JSON.stringify(punkter).replace(/</g, '\\u003c')}</script>
<div class="knapper ikke-utskrift"><button class="knapp" type="button" onclick="window.print()">${t.skrivUt}</button><a class="knapp sekundar" href="${SIDER.veiviser[sp]}?n=${encodeURIComponent(hoved.navn)}">${t.navVeiviser}</a></div>
${nabogarder.length ? `<h2>${t.gardNabolista}</h2><div class="tabell"><table><thead><tr><th>${t.navnPåStedet}</th><th>${t.type}</th><th class="n">${t.avstand}</th></tr></thead><tbody>${nabogarder.map((x) => `<tr><td>${esc(x[0])}</td><td>${t.typeNavn[x[1]] || x[1]}</td><td class="n">${km(x[2], sp)}</td></tr>`).join('')}</tbody></table></div>` : ''}
<h2>${t.gardEtternavn(G.s)}</h2>
<p>${t.gardEtternavnTekst(G.s)}</p>
<ul>${navnHer.map((n) => `<li><a href="${urlNavn[sp](n.slug)}">${esc(n.skrivemåter.map((x) => x.navn).join(' / '))}</a> – ${tall(n.antall, sp)} ${t.personerKort}</li>`).join('')}
${navnLign.map((n) => `<li><a href="${urlNavn[sp](n.slug)}">${esc(n.navn)}</a> – ${tall(n.antall, sp)} ${t.personerKort} <span class="liten">(${t.lignendeNavn.toLowerCase()})</span></li>`).join('')}</ul>
${andreHoved.length ? `<h2>${t.gardAndre(G.s)}</h2><ul>${andreHoved.map((g) => `<li>${gardSti.has(g[5]) ? `<a href="${urlGard[sp](gardSti.get(g[5]))}">${esc(g[0])}, ${esc(kommuneNavn(g[4]))}</a>` : `${esc(g[0])}, ${esc(kommuneNavn(g[4]))}`} (${esc(fylkeAv(g[4]))})</li>`).join('')}</ul>` : ''}
${kjente.length ? `<h2>${t.kjenteOverskrift(hoved.navn)}</h2><ul class="kjente">${kjente.join('')}</ul><p class="liten">${t.gardKjenteForbehold}</p>` : ''}
<h2>${t.gardLesMer(G.s)}</h2>
<div class="boks"><p>${t.gardLesMerTekst}</p><ul>
<li><a href="https://www.nb.no/search?q=${encodeURIComponent(`"${G.s}" ${kn}`)}&mediatype=b%C3%B8ker">${t.gardNb(G.s, kn)}</a></li>
<li><a href="https://lokalhistoriewiki.no/index.php?search=${encodeURIComponent(`${G.s} ${kn}`)}">${t.gardLhw(G.s)}</a></li>
<li><a href="${ryghUrl(ryghForm)}">${t.ryghLenke(ryghForm)}</a></li>
<li><a href="https://www.digitalarkivet.no/${sp === 'en' ? 'en/' : ''}search/persons?s=${encodeURIComponent(`${G.s} ${kn}`)}">${t.gardDaPersoner(G.s, kn)}</a></li>
<li><a href="https://www.digitalarkivet.no/${sp === 'en' ? 'en/' : ''}search/sources?s=${encodeURIComponent(kn)}">${t.gardDaKilder(kn)}</a></li>
</ul></div>
<p class="liten">${t.gardKildelinje(SIDER.kilder[sp], STEMPEL)}</p>`;
  const ld = [smuler(smu), { '@context': 'https://schema.org', '@type': 'Place', name: G.s, geo: { '@type': 'GeoCoordinates', latitude: G.lat, longitude: G.lon }, containedInPlace: { '@type': 'AdministrativeArea', name: kn } }];
  await write(side(sti), layout({ sp, title, description, sti, alt, body, ld, kart: 'gard' }), { alt });
}

async function gardoversikt(sp) {
  const t = T[sp];
  const alt = SIDER.garder;
  const sti = alt[sp];
  const smu = [[t.forside, SIDER.forside[sp]], [t.navGarder, sti]];
  const perFylke = {};
  for (const g of GARDSIDER) (perFylke[fylkeAv(g.knr)] ||= []).push(g);
  const body = `${smuleHTML(smu, sp)}
<h1>${t.garderH1}</h1>
<p class="ingress">${t.garderIngress(GARDSIDER.length)}</p>
${FYLKER.filter((f) => perFylke[f]).map((f) => `<h2>${esc(f)}</h2><ul class="kolonner">${perFylke[f].sort((a, b) => a.s.localeCompare(b.s, 'nb')).map((g) => `<li><a href="${urlGard[sp](gardSti.get(g.nr))}">${esc(g.s)}</a> <span class="liten">${esc(kommuneNavn(g.knr))}</span></li>`).join('')}</ul>`).join('\n')}`;
  await write(side(sti), layout({ sp, title: t.garderTittel, description: t.garderIngress(GARDSIDER.length), sti, alt, body, ld: [smuler(smu)] }), { alt });
}

// ---------- veiviser ----------
async function veiviser(sp) {
  const t = T[sp];
  const alt = SIDER.veiviser;
  const sti = alt[sp];
  const smu = [[t.forside, SIDER.forside[sp]], [t.navVeiviser, sti]];
  const kommuneValg = FYLKER.map((f) => `<optgroup label="${esc(f)}">${Object.entries(KOMMUNER).filter(([, k]) => k.fylke.split(' - ')[0] === f).sort((a, b) => a[1].navn.localeCompare(b[1].navn, 'nb')).map(([knr, k]) => `<option value="k${knr}">${esc(k.navn)}</option>`).join('')}</optgroup>`).join('');
  const fylkeValg = FYLKER.map((f) => `<option value="f${esc(f)}">${esc(f)} (${t.helefylket})</option>`).join('');
  const tiår = ['', ...Array.from({ length: 26 }, (_, i) => 1700 + i * 10)].map((y) => `<option value="${y}">${y ? (sp === 'en' ? `${y}s` : `${y}-årene`) : t.vetIkke}</option>`).join('');
  const body = `${smuleHTML(smu, sp)}
<h1>${t.veiviserH1}</h1>
<p class="ingress">${t.veiviserIngress}</p>
<div class="merknad" role="note"><p>${t.veiviserPersonvern}</p></div>
<form id="veiviser" class="boks ikke-utskrift" novalidate>
<p><label for="v-navn"><b>${t.vEtternavn}</b></label><br><input id="v-navn" name="n" type="text" autocomplete="off" spellcheck="false" required class="felt" placeholder="${t.sokPlass}"></p>
<p><label for="v-sted"><b>${t.vSted}</b></label><br><span class="liten">${t.vStedHjelp}</span><br>
<select id="v-sted" name="sted" class="felt"><option value="">${t.vetIkke}</option><optgroup label="${t.fylker}">${fylkeValg}</optgroup>${kommuneValg}<option value="p" hidden>${t.valgtPaKartet}</option></select></p>
<p><label for="v-tiar"><b>${t.vTiar}</b></label><br><select id="v-tiar" name="t" class="felt">${tiår}</select></p>
<p><label for="v-skriv"><b>${t.vSkrivemater}</b></label><br><span class="liten">${t.vSkrivHjelp}</span><br><input id="v-skriv" type="text" autocomplete="off" class="felt"></p>
<fieldset><legend><b>${t.vUtvandret}</b></legend>
<label><input type="radio" name="u" value="" checked> ${t.vetIkke}</label> <label><input type="radio" name="u" value="ja"> ${t.ja}</label> <label><input type="radio" name="u" value="nei"> ${t.nei}</label>
<p id="v-utv" hidden><label for="v-omrade">${t.vOmrade}</label><br><input id="v-omrade" type="text" class="felt" autocomplete="off" placeholder="${t.vOmradeEks}"><br><label for="v-utvar">${t.vUtvAr}</label><br><input id="v-utvar" type="number" min="1825" max="1950" class="felt kort" inputmode="numeric"></p>
</fieldset>
<div class="knapper"><button class="knapp" type="submit">${t.vFinn}</button></div>
</form>
<div id="v-status" aria-live="polite"></div>
<div id="kart" class="kart" role="region" aria-label="${t.vKart}"></div>
<p class="liten ikke-utskrift">${t.vKartHjelp}</p>
<div id="v-resultat"></div>
<details class="boks"><summary><b>${t.vModellOverskrift}</b></summary>${t.vModell}</details>`;
  const html = layout({ sp, title: t.veiviserTittel, description: t.veiviserBeskrivelse, sti, alt, body, ld: [smuler(smu)], noindex: true })
    .replace('<script src="/js/sok.js', `${LEAFLET_JS}${KLYNGE_JS}<script src="/js/kart.js?v=${versjon}"></script>\n<script src="/js/finner.js?v=${versjon}" defer></script>\n<script src="/js/sok.js`)
    .replace('<link rel="stylesheet" href="/css/stil.css', '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="">\n<link rel="stylesheet" href="/css/stil.css');
  await write(side(sti), html, { sitemap: false });
}

// Data til veiviseren: én fil per navn og en kommuneliste med omtrentlig midtpunkt (snitt av gårdene vi kjenner).
async function veiviserdata() {
  await mkdir(path.join(OUT, 'data', 'g'), { recursive: true });
  for (const n of NAVN) {
    const rader = n.gardar.map((g) => [g[0], g[1], g[2], g[3], g[4], gardSti.get(g[5]) || 0]);
    await writeFile(path.join(OUT, 'data', 'g', n.slug + '.json'), JSON.stringify({ navn: n.navn, skrivemåter: n.skrivemåter.map((x) => x.navn), gardar: rader }));
  }
  const sum = {};
  for (const n of NAVN) for (const g of n.gardar) { const s = (sum[g[4]] ||= [0, 0, 0]); s[0] += g[2]; s[1] += g[3]; s[2]++; }
  const k = {};
  for (const [knr, v] of Object.entries(KOMMUNER)) { const s = sum[knr]; if (s) k[knr] = [v.navn, fylkeAv(knr), +(s[0] / s[2]).toFixed(3), +(s[1] / s[2]).toFixed(3), harKommuneside.has(knr) ? kommuneSlug[knr] : 0]; }
  await writeFile(path.join(OUT, 'data', 'kommuner.json'), JSON.stringify(k));
}

// ---------- bygg alt ----------
for (const sp of ['nb', 'en']) {
  await veiviser(sp);
  for (const g of GARDSIDER) await gardside(g, sp);
  await gardoversikt(sp);
  await forside(sp);
  await alleNavn(sp);
  for (const n of NAVN) await navneside(n, sp);
  await leddoversikt(sp);
  for (const e of LEDDSIDER) await leddside(e, sp);
  await kommuneoversikt(sp);
  for (const k of KOMMUNESIDER) await kommuneside(k, sp);
  await tekstside('guide', sp, guide(sp, { BASE, SIDER }));
  await tekstside('kilder', sp, kilderSide(sp, { D, RYGH }));
  await tekstside('om', sp, omSide(sp, { D, NAVN, KOMMUNESIDER, LEDDSIDER }));
}

await veiviserdata();

// 404
await write('404.html', layout({ sp: 'nb', title: 'Fant ikke siden – Slektsnavn', description: 'Siden finnes ikke.', sti: '/404.html', body: `<h1>Fant ikke siden</h1><p>Siden finnes ikke, eller navnet har fått en annen adresse. Søk etter etternavnet:</p>${søkeskjema('nb')}<p lang="en">Page not found. <a href="/en/">English version</a>.</p>`, noindex: true }), { sitemap: false });

// Søkeindeks (alle SSB-navn, med grunn når navnet ikke har side)
await writeFile(path.join(OUT, 'sok.json'), JSON.stringify(SØK.map((r) => (r[1] ? [r[0], r[1], r[2]] : [r[0], 0, r[2], r[3]]))));

// sitemap og robots
const sm = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map((u) => `<url><loc>${BASE}${u.loc}</loc><lastmod>${STEMPEL}</lastmod>${u.alt ? `<xhtml:link rel="alternate" hreflang="nb" href="${BASE}${u.alt.nb}"/><xhtml:link rel="alternate" hreflang="en" href="${BASE}${u.alt.en}"/>` : ''}</url>`).join('\n')}
</urlset>`;
await writeFile(path.join(OUT, 'sitemap.xml'), sm);
await writeFile(path.join(OUT, 'robots.txt'), NOINDEX ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`);
if (process.env.SITE_DOMAIN && !BP) await writeFile(path.join(OUT, 'CNAME'), process.env.SITE_DOMAIN + '\n');
await writeFile(path.join(OUT, '.nojekyll'), '');
console.log(`Bygget til ${OUT}: ${urls.length} sider i sitemap (navn ${NAVN.length}×2, gårder ${GARDSIDER.length}×2, navneledd ${LEDDSIDER.length}×2, kommuner ${KOMMUNESIDER.length}×2) + veiviser ×2 (noindex)`);
