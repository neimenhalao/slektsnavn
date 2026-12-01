// Henter SSB-tabell 12891 (etternavn brukt av 200 eller flere) og 10501 (fornavn, brukes bare til å kjenne igjen
// farsnavn som Olsen og Hansen). Lisens: CC BY 4.0, Statistisk sentralbyrå.
// Kjør fra PowerShell (trenger nett): node tools/hent-ssb.mjs
import { writeFile } from 'node:fs/promises';

const API = 'https://data.ssb.no/api/pxwebapi/v2/tables';

async function tabell(id, dim) {
  const url = `${API}/${id}/data?lang=no&outputFormat=json-stat2&valueCodes[${dim}]=*&valueCodes[Tid]=*&valueCodes[ContentsCode]=*`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${id}: ${r.status}`);
  return r.json();
}

// Etternavn: { navn: { år: antall } }
const e = await tabell('12891', 'Etternavn');
const navnIdx = e.dimension.Etternavn.category.index;
const navnLbl = e.dimension.Etternavn.category.label;
const tider = Object.keys(e.dimension.Tid.category.index).sort();
const nT = tider.length;
const ut = {};
for (const [kode, i] of Object.entries(navnIdx)) {
  const rad = {};
  tider.forEach((t, j) => { const v = e.value[i * nT + j]; if (v != null) rad[t] = v; });
  ut[navnLbl[kode]] = rad;
}
await writeFile('data/ssb-etternavn.json', JSON.stringify({ kilde: 'SSB tabell 12891', hentet: new Date().toISOString().slice(0, 10), år: tider, navn: ut }));
console.log(`etternavn: ${Object.keys(ut).length}, år ${tider[0]}–${tider.at(-1)}`);

// Fornavn: bare liste over navn
const f = await fetch(`${API}/10501/metadata?lang=no&outputFormat=json-px`).then((r) => r.json());
const fornavn = [...new Set(Object.values(f.dimension.Fornavn.category.label).map((s) => s.replace(/\s*\(.*\)$/, '').trim()))].sort();
await writeFile('data/fornavn.json', JSON.stringify(fornavn));
console.log(`fornavn: ${fornavn.length}`);
