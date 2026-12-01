// Felles regler for å sammenligne etternavn med gårdsnavn i stedsnavnregisteret.
// Etternavn bruker ofte eldre skrivemåter (Aas, Dahl, Nygaard, Thorsrud, Lie) som gårdene i dag skrives
// uten (Ås, Dal, Nygard/Nygård, Torsrud, Li). norm() gir en felles nøkkel for slike par.

export function norm(s) {
  let x = s.toLowerCase().normalize('NFC').trim();
  x = x.replace(/aa/g, 'å').replace(/gård/g, 'gard').replace(/ae/g, 'æ');
  x = x.replace(/th/g, 't').replace(/ck/g, 'kk').replace(/ph/g, 'f').replace(/ch/g, 'k').replace(/qu/g, 'kv');
  x = x.replace(/c/g, 'k').replace(/w/g, 'v').replace(/z/g, 's').replace(/q/g, 'k');
  x = x.replace(/ahl/g, 'al').replace(/dhl/g, 'dl').replace(/([aeiouyæøå])hr/g, '$1r').replace(/uu/g, 'u').replace(/ee/g, 'e').replace(/øi/g, 'øy');
  x = x.replace(/seth$/, 'set').replace(/ie$/, 'i').replace(/øe$/, 'ø').replace(/oe$/, 'o').replace(/öe/g, 'ø').replace(/ö/g, 'ø').replace(/ä/g, 'æ');
  x = x.replace(/([bdfgklmnprstv])\1$/, '$1');
  return x;
}

// Ekstra nøkler for eldre stavemåter der gården i dag skrives annerledes: Fjeld → Fjell, Vold → Voll, Steen → Stein,
// Hoff → Hov. Brukes bare til å finne gårder, ikke til å slå sammen etternavn.
export function nøkler(s) {
  const a = norm(s);
  const ut = new Set([a]);
  const ld = a.replace(/ld(?=$|[aeiouyæøå])/g, 'll'); ut.add(ld); ut.add(ld.replace(/ll$/, 'l'));
  if (/^sten/.test(a)) ut.add(a.replace(/^sten/, 'stein'));
  if (/sten$/.test(a)) ut.add(a.replace(/sten$/, 'stein'));
  if (/^hof+$/.test(a)) ut.add('hov');
  if (/hof+$/.test(a)) ut.add(a.replace(/hof+$/, 'hov'));
  return [...ut];
}

// Andre skrivemåter som er verdt å slå opp i registeret (API-et finner ikke alltid disse selv).
export function oppslag(navn) {
  const v = new Set([navn]);
  const add = (s) => { if (s && s.length > 1) v.add(s[0].toUpperCase() + s.slice(1)); };
  const l = navn.toLowerCase();
  let m = l.replace(/aa/g, 'å'); add(m);
  m = m.replace(/gaard|gård/g, 'gard'); add(m);
  add(l.replace(/gaard/g, 'gård'));
  m = l.replace(/aa/g, 'å').replace(/gaard/g, 'gard').replace(/th/g, 't').replace(/ahl/g, 'al').replace(/ck/g, 'kk').replace(/ph/g, 'f').replace(/ch/g, 'k').replace(/c/g, 'k').replace(/w/g, 'v').replace(/z/g, 's');
  m = m.replace(/seth$/, 'set').replace(/ie$/, 'i').replace(/øe$/, 'ø').replace(/oe$/, 'o');
  add(m);
  for (const k of nøkler(navn)) add(k);
  return [...v];
}

// Retningsord og lignende som skiller bruk på samme gård: «Øvre Haugland», «Haugland nordre», «Nordhaugland».
const PREFIKS = ['øvre', 'nedre', 'nordre', 'søndre', 'austre', 'østre', 'vestre', 'ytre', 'indre', 'midtre', 'mellom', 'store', 'stor', 'lille', 'vesle', 'litle', 'øvste', 'øvra', 'nedra', 'neste', 'ytste', 'innste', 'nord', 'sør', 'vest', 'aust', 'øst', 'nord-', 'sør-', 'vest-', 'aust-', 'øst-', 'nye', 'gamle', 'mid', 'midt', 'øver', 'neder', 'yver', 'nør', 'syd', 'søre', 'nørdre', 'utre', 'inste', 'nere', 'oppi', 'oppe', 'nedi', 'nede'];
const SUFFIKS = ['nordre', 'søndre', 'østre', 'vestre', 'austre', 'øvre', 'nedre', 'ytre', 'indre', 'midtre', 'store', 'lille', 'vesle', 'mellom', 'i', 'ii', 'iii', 'iv', 'øvste', 'nedste', 'ytste', 'innste', 'øvstegard', 'nedstegard'];

// Returnerer 'lik', 'tillegg' (samme navn med retningsord), 'bøyd' (bestemt eller ubestemt form) eller null.
export function sammenlign(etternavn, stedsnavn) {
  const alle = new Set(nøkler(etternavn));
  const a = norm(etternavn);
  const s = stedsnavn.toLowerCase().normalize('NFC').trim();
  const b = norm(stedsnavn);
  if (alle.has(b)) return 'lik';
  const ord = s.split(/[\s]+/).filter(Boolean);
  if (ord.length === 2) {
    if (PREFIKS.includes(ord[0]) && alle.has(norm(ord[1]))) return 'tillegg';
    if (SUFFIKS.includes(ord[1]) && alle.has(norm(ord[0]))) return 'tillegg';
  }
  if (ord.length === 1) {
    for (const p of PREFIKS) {
      const q = p.replace(/-$/, '');
      if (s.startsWith(q) && s.length > q.length + 2) {
        const rest = s.slice(q.length).replace(/^-/, '');
        if (alle.has(norm(rest))) return 'tillegg';
      }
    }
  }
  if (ord.length === 1) {
    for (const suf of ['en', 'et', 'a', 'e', 'ane', 'ene', 'i', 'n']) {
      if (b === a + suf || a === b + suf) return 'bøyd';
    }
  }
  return null;
}

// Farsnavn (Olsen, Hansen, Larsen) og andre navn laget av fornavn er ikke gårdsnavn.
export function erFarsnavn(navn, fornavn) {
  const l = navn.toLowerCase();
  const m = l.match(/^(.+?)(ssen|sen|sson|son|sdatter|sdotter|dottir|datter)$/);
  if (!m) return false;
  const stamme = m[1];
  const kandidater = [stamme, stamme + 'e', stamme + 's', stamme + 'a', stamme.replace(/s$/, ''), stamme.replace(/e$/, ''), l.replace(/sen$|son$/, '')];
  return kandidater.some((k) => fornavn.has(k));
}
