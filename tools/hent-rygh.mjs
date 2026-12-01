// Teller hvor mange gårder med navnet som står i O. Rygh, «Norske Gaardnavne» (databasen hos UiO/dokpro).
// Vi lagrer bare antallet treff og hvilken skrivemåte som ga treff, brukt som kontroll av koblingen og til lenken.
// Ingen tekst fra Rygh lagres eller publiseres. Rolig tempo (én forespørsel om gangen).
// Kjør fra PowerShell: node tools/hent-rygh.mjs   (fortsetter der den slapp)
import { readFile, writeFile } from 'node:fs/promises';
import { oppslag } from '../src/norm.mjs';

const FIL = 'data/rygh.json';
let ut = { kilde: 'O. Rygh, Norske Gaardnavne, søk hos dokpro.uio.no (bind 1–17; Finnmark er ikke med)', antall: {}, form: {} };
try { ut = JSON.parse(await readFile(FIL, 'utf8')); } catch {}
const navn = JSON.parse(await readFile('data/navn.json', 'utf8')).navn.flatMap((n) => n.skrivemåter.map((s) => s.navn));
const vent = (ms) => new Promise((r) => setTimeout(r, ms));

async function tell(q) {
  const url = `https://www.dokpro.uio.no/perl/navnegransking/rygh_ng/rygh_soek.prl?s=e&GNAVN=${encodeURIComponent(q)}&konkordanse_streng=antall`;
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'slektsnavn-bygg/1.0 (statisk nettsted, rolig tempo)' } });
      if (r.ok) {
        const t = await r.text();
        const m = t.match(/Number of hits:\s*(?:<[^>]+>\s*)*(\d+)/i) || t.match(/Antall treff:\s*(?:<[^>]+>\s*)*(\d+)/i);
        if (m) return +m[1];
        if (/No farms are found|Ingen gårder/i.test(t)) return 0;
        return 0;
      }
    } catch {}
    await vent(3000 * (i + 1));
  }
  return null;
}

let n = 0;
for (const navnet of navn) {
  if (ut.antall[navnet] != null) continue;
  let funnet = 0, form = null;
  for (const q of oppslag(navnet)) {
    const a = await tell(q);
    await vent(350);
    if (a) { funnet = a; form = q; break; }
  }
  ut.antall[navnet] = funnet;
  if (form) ut.form[navnet] = form;
  if (++n % 100 === 0) { await writeFile(FIL, JSON.stringify(ut)); console.log(n); }
}
await writeFile(FIL, JSON.stringify(ut));
console.log('ferdig', Object.keys(ut.antall).length);
