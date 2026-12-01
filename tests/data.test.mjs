// Datatester. Kjøres før hvert bygg i GitHub Actions; feiler en test, publiseres ingenting.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { UTELATT } from '../src/opphav.mjs';
import { erFarsnavn, sammenlign, norm } from '../src/norm.mjs';
import { ETTERLEDD } from '../src/ledd.mjs';

const D = JSON.parse(await readFile('data/navn.json', 'utf8'));
const SØK = JSON.parse(await readFile('data/sok.json', 'utf8'));
const fornavn = new Set(JSON.parse(await readFile('data/fornavn.json', 'utf8')).map((s) => s.toLowerCase()));

test('normalisering av eldre skrivemåter', () => {
  assert.equal(norm('Aas'), norm('Ås'));
  assert.equal(norm('Dahl'), norm('Dal'));
  assert.equal(norm('Nygaard'), norm('Nygård'));
  assert.equal(norm('Lie'), norm('Li'));
  assert.equal(sammenlign('Haugland', 'Øvre Haugland'), 'tillegg');
  assert.equal(sammenlign('Haug', 'Haugen'), 'bøyd');
  assert.equal(sammenlign('Fjeld', 'Fjell'), 'lik');
  assert.equal(sammenlign('Haugland', 'Hauge'), null);
});

test('farsnavn kjennes igjen, gårdsnavn på -sen gjør ikke', () => {
  for (const n of ['Olsen', 'Hansen', 'Larsen', 'Johansen', 'Andersen', 'Nilsen']) assert.ok(erFarsnavn(n, fornavn), n);
  for (const n of ['Fossen', 'Aasen', 'Åsen']) assert.ok(!erFarsnavn(n, fornavn), n);
});

test('hvert navn med side har sikker kobling til gård', () => {
  assert.ok(D.navn.length > 1000);
  for (const n of D.navn) {
    const samme = n.gardar.filter((g) => !/[+~]/.test(g[1]) || g[1].includes('+'));
    const gard = samme.filter((g) => 'GN'.includes(g[1][0])).length;
    const bruk = samme.filter((g) => g[1][0] === 'B').length;
    assert.ok(gard >= 1 || bruk >= 2, `${n.navn}: ${gard} gårder, ${bruk} bruk`);
    for (const s of n.skrivemåter) assert.ok(!UTELATT.has(s.navn), `${s.navn} er utelatt`);
  }
});

test('slugger er unike og søkeindeksen peker til sider som finnes', () => {
  const slugs = new Set(D.navn.map((n) => n.slug));
  assert.equal(slugs.size, D.navn.length);
  for (const r of SØK) if (r[1]) assert.ok(slugs.has(r[1]), r[0]);
});

test('gårdene ligger i Norge', () => {
  for (const n of D.navn) for (const g of n.gardar) {
    assert.ok(g[2] > 57.8 && g[2] < 71.5 && g[3] > 4 && g[3] < 31.5, `${n.navn}: ${g[0]} ${g[2]},${g[3]}`);
  }
});

test('ingen levende personer: alle kjente personer har dødsår', () => {
  for (const n of D.navn) for (const k of n.kjente || []) assert.ok(Number.isInteger(k.død), `${n.navn}: ${k.navn} mangler dødsår`);
});

test('navneledd har tekst på begge språk', () => {
  for (const e of ETTERLEDD) { assert.ok(e.nb.kort && e.nb.lang && e.en.kort && e.en.lang, e.id); }
});
