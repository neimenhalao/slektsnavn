// Hvilke gårder får egen side? Bare hovedgårder (Gard/Navnegard, hovednavn, aktiv) der etternavnet finnes på
// høyst tre hovedgårder i hele landet. Da er koblingen mellom navn og gård tettest, og siden får unikt innhold
// (naboer, natur rundt, nærmeste kirke). Gårder med vanlige navn (Berg, Haugen) får bare plass på navnesiden.
export const MAKS_HOVEDGARDER = 3;

export function velgGarder(navn) {
  const ut = new Map();
  for (const n of navn) {
    const hoved = n.gardar.filter((g) => g[1] === 'G' || g[1] === 'N');
    if (hoved.length < 1 || hoved.length > MAKS_HOVEDGARDER) continue;
    for (const g of hoved) {
      if (!ut.has(g[5])) ut.set(g[5], { nr: g[5], s: g[0], lat: g[2], lon: g[3], knr: g[4], slugs: [] });
      ut.get(g[5]).slugs.push(n.slug);
    }
  }
  return [...ut.values()];
}

// Avstand i meter og retning (N, NØ …) mellom to punkter.
export function avstand(a, b) {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
export function retning(a, b) {
  const r = Math.PI / 180;
  const y = Math.sin((b[1] - a[1]) * r) * Math.cos(b[0] * r);
  const x = Math.cos(a[0] * r) * Math.sin(b[0] * r) - Math.sin(a[0] * r) * Math.cos(b[0] * r) * Math.cos((b[1] - a[1]) * r);
  const g = (Math.atan2(y, x) / r + 360) % 360;
  return ['n', 'no', 'o', 'so', 's', 'sv', 'v', 'nv'][Math.round(g / 45) % 8];
}
