// Slår opp hvert SSB-etternavn (unntatt farsnavn) i Kartverkets stedsnavn-API og lagrer rå treff i
// %TEMP%\slektsnavn-raw\ssr\ (utenfor repoet og OneDrive). Lisens: CC BY 4.0, Kartverket (Sentralt stedsnavnregister).
// Kjør fra PowerShell (trenger nett): node tools/hent-ssr.mjs   (hopper over navn som alt er hentet)
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { oppslag, erFarsnavn } from '../src/norm.mjs';

const RAW = path.join(process.env.SLEKTSNAVN_RAW || path.join(os.tmpdir(), 'slektsnavn-raw'), 'ssr');
await mkdir(RAW, { recursive: true });
const TYPER = new Set(['Gard', 'Bruk', 'Navnegard', 'Gammel bosettingsplass', 'Historisk bosetting']);
const ssb = JSON.parse(await readFile('data/ssb-etternavn.json', 'utf8'));
const fornavn = new Set(JSON.parse(await readFile('data/fornavn.json', 'utf8')).map((s) => s.toLowerCase()));

const spørringer = new Set();
for (const navn of Object.keys(ssb.navn)) {
  if (erFarsnavn(navn, fornavn)) continue;
  if (/[\s-]/.test(navn)) continue;
  for (const q of oppslag(navn)) spørringer.add(q);
}
console.log(`${spørringer.size} oppslag`);

const filnavn = (q) => path.join(RAW, encodeURIComponent(q.toLowerCase()) + '.json');
const vent = (ms) => new Promise((r) => setTimeout(r, ms));

async function hent(q) {
  const f = filnavn(q);
  try { await access(f); return 'cache'; } catch {}
  const ut = [];
  for (let side = 1; side <= 10; side++) {
    const url = `https://api.kartverket.no/stedsnavn/v1/navn?sok=${encodeURIComponent(q)}&treffPerSide=500&side=${side}&utkoordsys=4258`;
    let r;
    for (let forsøk = 0; forsøk < 5; forsøk++) {
      try { r = await fetch(url); if (r.ok) break; } catch {}
      await vent(2000 * (forsøk + 1));
    }
    if (!r?.ok) throw new Error(`${q}: ${r?.status}`);
    const j = await r.json();
    for (const n of j.navn || []) {
      if (!TYPER.has(n.navneobjekttype)) continue;
      const k = n.kommuner?.[0] || {};
      ut.push([n.skrivemåte, n.navneobjekttype, n.navnestatus, n.stedstatus, n.stedsnummer,
        n.representasjonspunkt?.nord, n.representasjonspunkt?.øst, k.kommunenummer, k.kommunenavn, n.fylker?.[0]?.fylkesnavn]);
    }
    if (j.metadata.viserTil >= j.metadata.totaltAntallTreff) break;
    await vent(150);
  }
  await writeFile(f, JSON.stringify(ut));
  return ut.length;
}

const liste = [...spørringer];
let i = 0, ferdig = 0;
async function arbeider() {
  while (i < liste.length) {
    const q = liste[i++];
    await hent(q);
    if (++ferdig % 200 === 0) console.log(`${ferdig}/${liste.length}`);
    await vent(120);
  }
}
await Promise.all([arbeider(), arbeider(), arbeider()]);
console.log('ferdig');
