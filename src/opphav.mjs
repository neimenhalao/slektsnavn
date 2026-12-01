// Manuelt kontrollerte unntak etter gjennomgang av koblingen (2026-11-30). Se DRIFT.md, «Koblingen».

// Navn som også er vanlige etternavn i andre land. Siden får en tydelig merknad om at navnet kan ha annet opphav.
// Koder: se = Sverige, dk = Danmark, de = Tyskland, cn = Kina, en = England/USA.
export const ANDRE_LAND = {
  Berg: 'se dk de', Lund: 'se dk', Holm: 'se dk', Dahl: 'se dk de', Strand: 'se dk', Sand: 'se dk', Hagen: 'de dk',
  Hammer: 'de dk', Wang: 'cn dk', Lind: 'se dk', Berger: 'de', Hoff: 'de dk', Holst: 'dk de', Krogh: 'dk', Krog: 'dk',
  Strøm: 'se dk', Lindberg: 'se', Sandberg: 'se', Lundberg: 'se', Nyberg: 'se', Berglund: 'se', Lindahl: 'se', Sjøberg: 'se',
  Moberg: 'se', Granberg: 'se', Friberg: 'se', Dahlberg: 'se', Stenberg: 'se', Nordberg: 'se', Skoglund: 'se', Granlund: 'se',
  Bjørklund: 'se', Lindholm: 'se', Bergman: 'se de', Linde: 'se de', Ring: 'se dk', Sund: 'se', Hope: 'en', Mørk: 'dk',
  Rønning: 'dk', Kirkeby: 'dk', Nordby: 'dk', Holmen: 'se', Bergh: 'se', Sundby: 'dk', Nylund: 'se', Ekeberg: 'se',
  Heiberg: 'dk', Klingenberg: 'de dk', Frydenlund: 'dk', Rosenlund: 'se dk', Sandvik: 'se', Hall: 'en', Rønne: 'dk',
  Grønlund: 'dk', Østberg: 'se', Nordlund: 'se', Aspelund: 'se', Birkelund: 'dk', Bekkelund: 'dk',
};

export const LAND = {
  se: { nb: 'Sverige', en: 'Sweden' }, dk: { nb: 'Danmark', en: 'Denmark' }, de: { nb: 'Tyskland', en: 'Germany' },
  cn: { nb: 'Kina', en: 'China' }, en: { nb: 'England og USA', en: 'England and the US' },
};

// Ikke egen side: navnet kommer i hovedsak fra et annet land eller språk, eller koblingen til gård er for svak.
export const UTELATT = new Set([
  // Asiatiske navn som tilfeldigvis er like norske stedsnavn
  'Le', 'Lee', 'Li', 'Tang', 'Ho', 'Lin', 'Kim', 'Han', 'Ma',
  // Tyske, danske, engelske og svenske navn uten tydelig norsk gård bak
  'Lange', 'Roth', 'Ross', 'Scott', 'Hall', 'Green', 'Bell', 'Kraft', 'Graff', 'Riis', 'Gram', 'Greve', 'Malm', 'Blomberg',
  'Rosenberg', 'Busch', 'Busk', 'Ek', 'Eek', 'Kjær', 'Bang', 'Brun', 'Bruun', 'Møller', 'Beck', 'Winge', 'Seeberg',
  'Nygren', 'Englund', 'Eklund', 'Holmberg', 'Sundberg', 'Westberg', 'Wikstrøm', 'Nordstrøm', 'Bergstrøm', 'Strandberg',
  'Haglund', 'Høglund', 'Wiklund', 'Ekelund', 'Malin', 'Aspen',
  // Fornavn eller områdenavn snarere enn gård
  'Nord', 'Bjørn', 'Roald', 'Romsdal',
]);
