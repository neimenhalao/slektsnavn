// Henter stedsnavn rundt hver gård som får egen side (Kartverket, stedsnavn-API, /punkt, CC BY 4.0):
// nabogårder og bruk, natur (vann, elver, fjell, viker) og nærmeste kirke. Lagres i data/naboer.json.
// Kjør fra PowerShell: node tools/hent-naboer.mjs   (fortsetter der den slapp)
import { readFile, writeFile } from 'node:fs/promises';
import { velgGarder } from '../src/gardsider.mjs';

const FIL = 'data/naboer.json';
let ut = {};
try { ut = JSON.parse(await readFile(FIL, 'utf8')); } catch {}
const navn = JSON.parse(await readFile('data/navn.json', 'utf8')).navn;
const garder = velgGarder(navn);
const GARD = new Set(['Gard', 'Bruk', 'Navnegard']);
const NATUR = new Set(['Innsjø', 'Tjern', 'Elv', 'Bekk', 'Foss', 'Fjell', 'Topp', 'Ås', 'Haug', 'Vik', 'Nes', 'Vik i sjø', 'Våg i sjø', 'Nes i sjø', 'Fjord', 'Øy', 'Øy i sjø', 'Holme', 'Holme i sjø', 'Dal', 'Li', 'Myr', 'Skog', 'Skogholt', 'Hei', 'Sund', 'Sund i sjø', 'Eid', 'Strand', 'Strand i sjø', 'Fjellside']);
const KIRKE = new Set(['Kirke', 'Kapell']);
const vent = (ms) => new Promise((r) => setTimeout(r, ms));
console.log(`${garder.length} gårder`);

async function hent(g) {
  const rader = [];
  for (let side = 1; side <= 3; side++) {
    const url = `https://api.kartverket.no/stedsnavn/v1/punkt?nord=${g.lat}&ost=${g.lon}&koordsys=4258&radius=3000&treffPerSide=500&side=${side}&utkoordsys=4258`;
    let r;
    for (let i = 0; i < 4; i++) { try { r = await fetch(url); if (r.ok) break; } catch {} await vent(2000 * (i + 1)); }
    if (!r?.ok) throw new Error(`${g.nr}: ${r?.status}`);
    const j = await r.json();
    rader.push(...(j.navn || []));
    if (j.metadata.viserTil >= j.metadata.totaltAntallTreff) break;
  }
  const v = (n) => n.stedsnavn?.find((s) => s.navnestatus === 'hovednavn')?.skrivemåte || n.stedsnavn?.[0]?.skrivemåte;
  const p = (n) => [+n.representasjonspunkt.nord.toFixed(4), +n.representasjonspunkt.øst.toFixed(4)];
  const garder = rader.filter((n) => GARD.has(n.navneobjekttype) && n.stedsnummer !== g.nr && n.stedstatus === 'aktiv')
    .sort((a, b) => a.meterFraPunkt - b.meterFraPunkt).slice(0, 40)
    .map((n) => [v(n), n.navneobjekttype[0], n.meterFraPunkt, ...p(n)]);
  const sett = new Set();
  const natur = rader.filter((n) => NATUR.has(n.navneobjekttype)).sort((a, b) => a.meterFraPunkt - b.meterFraPunkt)
    .filter((n) => { const k = v(n); if (sett.has(k)) return false; sett.add(k); return true; }).slice(0, 12)
    .map((n) => [v(n), n.navneobjekttype, n.meterFraPunkt]);
  const kirke = rader.filter((n) => KIRKE.has(n.navneobjekttype)).sort((a, b) => a.meterFraPunkt - b.meterFraPunkt)[0];
  return { g: garder, n: natur, k: kirke ? [v(kirke), kirke.meterFraPunkt] : null };
}

let n = 0;
const liste = garder.filter((g) => !ut[g.nr]);
let i = 0;
async function arbeider() {
  while (i < liste.length) {
    const g = liste[i++];
    ut[g.nr] = await hent(g);
    if (++n % 200 === 0) { await writeFile(FIL, JSON.stringify(ut)); console.log(n, '/', liste.length); }
    await vent(150);
  }
}
await Promise.all([arbeider(), arbeider()]);
await writeFile(FIL, JSON.stringify(ut));
console.log('ferdig', Object.keys(ut).length);
