// All synlig tekst på norsk (nb) og engelsk (en).
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tall = (n, sp) => Number(n).toLocaleString(sp === 'en' ? 'en-US' : 'nb-NO');
const liste = (a, sp) => (a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + (sp === 'en' ? ' and ' : ' og ') + a.at(-1));
const REPO = 'https://github.com/neimenhalao/slektsnavn';

export const T = {
  nb: {
    hopp: 'Hopp til innholdet', tilForsiden: 'Slektsnavn – til forsiden', meny: 'Hovedmeny', bunnmeny: 'Bunnmeny',
    navAlle: 'Alle navn', navLedd: 'Hva betyr navnet?', navKommuner: 'Kommuner', navGuide: 'Slik finner du gården', navKilder: 'Kilder og lisenser', navOm: 'Om nettstedet', forside: 'Forside',
    bunntekst: `Slektsnavn forklarer norske etternavn som kommer fra gårdsnavn. Data: SSB og Kartverket (CC BY 4.0), Wikidata (CC0). <a href="/kilder/">Kilder og lisenser</a>. Fant du en feil? <a href="${REPO}/issues">Meld den her</a>.`,
    sokEtikett: 'Skriv etternavnet', sokPlass: 'For eksempel Haugland', sokKnapp: 'Finn navnet',
    usikker: 'usikkert',
    ukjentLedd: (n) => `Vi har ikke en sikker forklaring på navneleddene i ${esc(n)}. Se tolkningen av gårdsnavnet hos Rygh (lenke under).`,
    aleneLedd: (n, kort, lenke) => `${esc(n)} er et gammelt ord for «${esc(kort)}» (${lenke}). Gården har fått navnet etter naturen der den ligger.`,
    forKjent: (rest, tekst, us) => `Første del, «${esc(rest)}», betyr trolig ${esc(tekst)}${us ? ' (usikkert)' : ''}.`,
    kanVæreMannsnavn: (m) => `kan være mannsnavnet ${m}`,
    forMannsnavn: (rest, m) => `Første del, «${esc(rest)}», kan være mannsnavnet ${esc(m)}, altså den som eide eller ryddet gården. Det kan også være et annet ord, så dette er usikkert.`,
    ukjentForledd: 'usikker betydning',
    forUkjent: (rest) => `Første del, «${esc(rest)}», kan vi ikke forklare sikkert ut fra ordet alene. Den kan være et naturord, et dyrenavn, et personnavn eller et gammelt elvenavn, og svaret kan være ulikt for hver gård.`,
    etterTekst: (lenke, kort) => `Siste del, ${lenke}, betyr «${esc(kort)}».`,
    navnTittel: (n) => `${n} – betydning og opphav til etternavnet`,
    navnBeskrivelse: (n, a, f, b, år) => `Hva betyr etternavnet ${n}? Kart over ${a} gårder og bruk som heter ${n}${f.length ? `, flest i ${liste(f, 'nb')}` : ''}. ${tall(b, 'nb')} har navnet i dag (SSB ${år}).`,
    bærere: (år) => `personer i Norge har navnet (SSB ${år})`,
    garderMedNavnet: 'gårder med samme navn', brukMedNavnet: 'bruk (mindre gårder) med samme navn', kommunerMedNavnet: 'kommuner med gård eller bruk som heter det',
    merknadAndreLand: (n, land) => `<p><b>Navnet kan ha annet opphav.</b> ${esc(n)} er også et vanlig etternavn i ${liste(land, 'nb')}. Mange som heter ${esc(n)} i dag, har navnet derfra og ikke fra en norsk gård. Bare kildene om din egen familie kan avgjøre det.</p>`,
    merknadBareBruk: (n) => `<p><b>Bare mindre bruk.</b> Vi fant ingen hovedgård som heter ${esc(n)}, bare mindre bruk og plasser. Slike navn er ofte yngre (1700–1900-tallet), og noen ble tatt som etternavn uten at familien bodde på et sted med navnet.</p>`,
    utviklingCaption: 'Antall personer i Norge med etternavnet, per 1. januar (SSB, tabell 12891). «–» betyr færre enn 200.',
    skrivemåte: 'Skrivemåte', historisk: 'historisk',
    typeNavn: { G: 'Gård', N: 'Gård', B: 'Bruk', H: 'Gammel bosetning' },
    utskriftTopp: (u) => `Skrevet ut fra ${esc(u)}`,
    navnH1: (v) => `${esc(v)}: hvor kommer etternavnet fra?`,
    navnIngress: (n, tot, g, b, f, bær, år) => `${esc(n)} er navnet på ${tall(tot, 'nb')} gårder og bruk i Norge${f.length ? `, flest i ${liste(f.map(esc), 'nb')}` : ''}. ${tall(bær, 'nb')} personer har ${esc(n)} som etternavn (SSB ${år}). De fleste som har et slikt navn, har det fra en gård med samme navn, men hvilken av gårdene det gjelder, må finnes i kildene.`,
    hvaBetyr: (n) => `Hva betyr ${esc(n)}?`,
    betydningForbehold: (u, a) => `Forklaringen gjelder navneleddene og er skrevet av oss. Hver gård kan ha fått navnet av sine egne grunner. Se tolkningen av den enkelte gården i O. Rygh, «Norske Gaardnavne» (<a href="${u}">søk hos UiO</a>${a ? `, ${tall(a, 'nb')} gårder med navnet` : ''}).`,
    kartOverskrift: (n) => `Kart: gårder og bruk som heter ${esc(n)}`,
    kartIngress: (h, l) => `Kartet viser ${tall(h, 'nb')} steder i Kartverkets stedsnavnregister med samme navn${l ? `, og ${l === 1 ? 'ett' : tall(l, 'nb')} med nesten samme navn (for eksempel bestemt form)` : ''}. Trykk på en prikk for å se navn og kommune. Kartet viser gårder med dette navnet, ikke nødvendigvis gården din slekt kommer fra.`,
    kartEtikett: (n) => `Kart over gårder som heter ${n}`,
    lignendeNavn: 'Nesten samme navn', skrivUt: 'Skriv ut og gi til familien',
    hvorIlandet: 'Hvor i landet ligger gårdene?', fylke: 'Fylke', gårderOgBruk: 'Gårder og bruk', andel: 'Andel', personer: 'Personer',
    hvorMange: (n) => `Hvor mange heter ${esc(n)}?`,
    hvorMangeTekst: (n, a, år, k) => `Per 1. januar ${år} hadde ${tall(a, 'nb')} personer i Norge ${esc(n)} som etternavn${k > 1 ? ', medregnet skrivemåtene i tabellen' : ''}. SSB teller bare navn som brukes av minst 200 personer.`,
    varianterOverskrift: 'Skrivemåter og lignende navn',
    slåttSammen: (n, a) => `Skrivemåtene ${liste(a.map(esc), 'nb')} er samme navn som ${esc(n)} og er tatt med på denne siden.`,
    lignendeMedSide: 'Lignende navn med egen side:', sammeLeddMedSide: 'Navn med samme første ledd:',
    amerikanske: (us) => `I amerikanske kilder ble æ, ø og å som regel byttet ut. Se derfor også etter ${liste(us.map((x) => `<b>${esc(x)}</b>`), 'nb')}. Skrivemåten kunne også bli endret etter uttalen, så prøv flere varianter.`,
    amerikanskeLikt: (n) => `Navnet har ingen æ, ø eller å, så det ble ofte skrevet ${esc(n)} også i Amerika. Skrivemåten kunne likevel bli endret etter uttalen.`,
    kjenteOverskrift: (n) => `Kjente personer som het ${esc(n)}`,
    kjenteKilde: 'Avdøde personer med norsk statsborgerskap og artikler i Wikipedia, hentet fra Wikidata (CC0). Vi viser ikke levende personer.',
    finnGårdenOverskrift: 'Finn gården familien din kom fra',
    finnGårdenTekst: (n) => `Mange familier bodde på flere gårder, og et navn kunne bli tatt med fra én gård til en annen. Den sikreste veien er å følge familien bakover i folketellinger og kirkebøker til dere finner gården de bodde på. Disse lenkene er et godt sted å begynne for ${esc(n)}:`,
    guideKort: 'trinn for trinn med folketellinger og kirkebøker',
    daEtternavn: (n) => `Søk etter personer med etternavnet ${esc(n)} i Digitalarkivet`,
    daBosted: (n) => `Søk etter personer som bodde på et sted som heter ${esc(n)}`,
    ryghLenke: (f) => `Gårdene som heter ${esc(f)} i O. Rygh, «Norske Gaardnavne» (UiO)`,
    ryghAntall: (a) => `${tall(a, 'nb')} treff`,
    ryghIngen: (s) => `Søk i O. Rygh, «Norske Gaardnavne» (UiO) etter gårdsnavn som begynner på «${esc(s)}». Rygh bruker ofte eldre skrivemåter, så vi fant ikke navnet slik det skrives i dag.`,
    nbLenke: (n) => `Søk etter ${esc(n)} i bygdebøker hos Nasjonalbiblioteket`,
    listeOverskrift: (n) => `Alle gårder og bruk som heter ${esc(n)}`,
    navnPåStedet: 'Navn', type: 'Type', kommune: 'Kommune',
    lignendeListe: (a, eks) => `I tillegg finnes ${a === 1 ? 'ett sted' : tall(a, 'nb') + ' steder'} med nesten samme navn, for eksempel ${liste(eks.map(esc), 'nb')}. De vises med åpen ring på kartet.`,
    kildelinje: (u, d) => `Kilder: Statistisk sentralbyrå (antall personer) og Kartverket, Sentralt stedsnavnregister (gårder og bruk), begge CC BY 4.0. Oppdatert ${d}. <a href="${u}">Kilder og lisenser</a>.`,
    navnSchema: (n) => `Norsk etternavn som kommer fra gårdsnavnet ${n}`,
    leddTittel: (v, k) => `Hva betyr ${v} i navn? «${k}» – navneledd i norske gårdsnavn`,
    leddBeskrivelse: (v, k, n, eks) => `${v} betyr «${k}». Les forklaringen og se ${n} norske etternavn med ${v}, som ${liste(eks, 'nb')}, og kart over gårdene.`,
    leddH1: (v) => `Hva betyr ${esc(v)}?`,
    leddIngress: (v, k) => `${esc(v)} er et vanlig ledd i norske gårdsnavn og etternavn. Det betyr «${esc(k)}».`,
    leddUsikker: 'Tolkningen av dette leddet er usikker, og den kan variere fra gård til gård.',
    alder: 'Alder', ordbokLenke: (u, o) => `Se ordet «<a href="${u}">${esc(o)}</a>» i Bokmålsordboka og Nynorskordboka.`,
    leddAntallNavn: 'etternavn med leddet', leddKart: (v) => `Kart over gårder og bruk med ${v}`,
    leddKartTekst: (f) => `Kartet viser gårdene og brukene som heter det samme som etternavnene under${f.length ? `. De fleste ligger i ${liste(f, 'nb')}` : ''}.`,
    leddNavnOverskrift: (v) => `Etternavn med ${esc(v)}`,
    leddForbehold: 'Listen tar med navn der leddet står sist i navnet. Et navn kan se ut som det har leddet uten at det har samme opphav, så se forklaringen på hver navneside.',
    leddOversiktH1: 'Hva betyr navnet? Navneledd i norske gårdsnavn', leddOversiktTittel: 'Navneledd i norske gårdsnavn – hva betyr -rud, -stad, -land og -heim?',
    leddOversiktIngress: 'De fleste norske gårdsnavn er satt sammen av ord for naturen og bosetningen. Her er de vanligste siste leddene, med forklaring og alle etternavnene vi har som slutter på dem.',
    navneledd: 'Navneledd', betyr: 'Betyr',
    kommuneTittel: (k) => `Gårdsnavn i ${k} som er blitt etternavn`,
    kommuneBeskrivelse: (k, n, eks) => `${n} norske etternavn kommer fra gårdsnavn som finnes i ${k}, blant annet ${liste(eks, 'nb')}. Se kart og liste.`,
    kommuneH1: (k) => `Gårdsnavn i ${esc(k)}`,
    kommuneIngress: (k, f, n, g) => `${tall(n, 'nb')} av etternavnene på Slektsnavn er også navn på gårder eller bruk i ${esc(k)} (${esc(f)}). Til sammen ${tall(g, 'nb')} gårder og bruk. Navnet kan finnes andre steder også, så se navnesiden for hele kartet.`,
    kommuneAntallNavn: 'etternavn med gård her', kommuneUnike: 'navn som bare finnes her',
    kommuneLedd: (k, l) => `De vanligste navneleddene blant disse gårdene er ${liste(l, 'nb')}.`,
    kommuneListe: (k) => `Etternavn med gård eller bruk i ${esc(k)}`,
    etternavn: 'Etternavn', gårderIKommunen: (k) => `Gårder og bruk i ${esc(k)}`, personerINorge: 'Personer i Norge',
    kommuneUnikeOverskrift: (k) => `Navn som bare finnes i ${esc(k)}`,
    kommuneUnikeTekst: (k) => `Disse etternavnene har vi bare funnet som gårdsnavn i ${esc(k)}. Har du et av dem, er det en god sjanse for at slekta di har vært her, men sjekk kildene.`,
    kommuneForbehold: 'Gårdene er koblet til kommunene slik de er i dag (Kartverket). Gamle sogn og herreder kan ha hatt andre grenser.',
    kommuneOversiktH1: 'Gårdsnavn per kommune', kommuneOversiktTittel: 'Gårdsnavn i norske kommuner som er blitt etternavn',
    kommuneOversiktIngress: 'Velg en kommune for å se hvilke etternavn som også er navn på gårder der. Vi viser kommuner med minst fem slike navn.',
    alleH1: 'Alle etternavn fra gårdsnavn', alleTittel: 'Norske etternavn fra gårdsnavn – liste fra A til Å',
    alleIngress: (n) => `${tall(n, 'nb')} norske etternavn som vi har koblet til gårder i stedsnavnregisteret. Alle brukes av minst 200 personer i Norge.`,
    forsideH1: 'Hvor kommer etternavnet ditt fra?', forsideTittel: 'Slektsnavn – hvor kommer etternavnet ditt fra? Norske gårdsnavn',
    forsideBeskrivelse: 'Finn betydningen av norske etternavn fra gårdsnavn, se kart over alle gårder med navnet, hvor mange som heter det, og hvordan du finner gården familien kom fra.',
    forsideIngress: 'Rundt tre av fire norske etternavn kommer fra et gårdsnavn. Søk på navnet og se hva det betyr, hvor gårdene med navnet ligger, og hvor mange som har det i dag.',
    forsideEksempel: (l) => `Prøv for eksempel ${liste(l, 'nb')}.`,
    statNavn: 'etternavn koblet til gårder', statPersoner: (år) => `personer har et av navnene (SSB ${år})`, statGårder: 'gårder og bruk på kartene',
    forsideHva: 'Hvorfor har så mange nordmenn et gårdsnavn?',
    forsideHvaTekst: 'Før i tiden het folk gjerne Ola Olsen eller Kari Olsdatter etter faren, og så la de til navnet på gården de bodde på: Ola Olsen Haugland. Når folk flyttet, byttet de ofte gårdsnavn. Navneloven av 1923 bestemte at alle skulle ha et fast etternavn som gikk i arv, og mange valgte gårdsnavnet. Det er grunnen til at etternavnet ditt kan være navnet på en gård som slekta di bodde på i en periode, men ikke nødvendigvis den eldste.',
    forsideVanligste: 'De vanligste etternavnene fra gårdsnavn',
    forsideLedd: 'Hva betyr -rud, -stad og -land?',
    forsideLeddTekst: 'Gårdsnavn er satt sammen av ord for naturen og bosetningen. Kjenner du leddene, kan du forstå mange navn.',
    alleLedd: 'Se alle navneledd',
    forsideÆrlig: 'Gårder med navnet, ikke «din gård»',
    forsideÆrligTekst: 'Mange gårder har samme navn. Kartene viser alle gårder og bruk som heter det samme som etternavnet, ikke hvilken av dem familien din kommer fra. Det må du finne i kildene, og veiledningen vår viser hvordan. Forklaringene av navnene er korte og skrevet av oss. Der tolkningen er usikker, sier vi det.',
    navVeiviser: 'Finn familiens gård',
    gardTittel: (s, k) => `${s} i ${k} – gården, navnet og etternavnet`,
    gardBeskrivelse: (s, k, f, a, år, nab) => `${s} er en gård i ${k} (${f}). Hva navnet betyr, kart, nabogårder${nab.length ? ` som ${liste(nab, 'nb')}` : ''}, og ${tall(a, 'nb')} som heter ${s} i dag (SSB ${år}).`,
    gardH1: (s, k) => `${esc(s)} i ${esc(k)}`,
    gardIngress: (s, k, f, andre, n, a, år) => `${esc(s)} er en gård i ${esc(k)} kommune i ${esc(f)}. ${andre === 0 ? `I Kartverkets stedsnavnregister er dette den eneste hovedgården som heter ${esc(s)}.` : `I Kartverkets stedsnavnregister er dette én av ${andre + 1} hovedgårder som heter ${esc(s)}.`} ${tall(a, 'nb')} personer i Norge har etternavnet ${esc(n)} (SSB ${år}). ${andre === 0 ? 'Når navnet bare finnes på én gård, er det rimelig å tro at mange med navnet har en forbindelse hit, men det må alltid sjekkes i kildene.' : 'Hvilken av gårdene en familie kommer fra, må finnes i kildene.'}`,
    gardAntallSammeNavn: (n) => (n === 1 ? 'hovedgård i Norge med dette navnet' : 'hovedgårder i Norge med dette navnet'),
    navGarder: 'Gårder', garderH1: 'Gårder med sjeldne navn', garderTittel: 'Gårder som har gitt navn til norske etternavn',
    garderIngress: (n) => `${tall(n, 'nb')} gårder som har et navn som finnes på høyst tre hovedgårder i Norge, og som også er et etternavn. For disse gårdene er koblingen mellom gård og etternavn tettest. Hver side har kart, nabogårder, naturen rundt og lenker til kildene.`, gardBrukHer: 'bruk med samme navn innen 3 km',
    gardHvor: (s) => `Hvor ligger ${esc(s)}?`,
    gardHvorTekst: (s, k, f, nab) => `${esc(s)} ligger i ${esc(k)} i ${esc(f)}.${nab.length ? ` De nærmeste gårdene og brukene i stedsnavnregisteret er ${liste(nab.map(([n, d]) => `${esc(n)} (${d})`), 'nb')}.` : ''}`,
    gardNatur: (l) => `I nærheten finnes blant annet ${liste(l.map(([n, t, d]) => `${esc(n)} (${esc(t)}, ${d})`), 'nb')}. Mange gårdsnavn er oppkalt etter slike steder i naturen rundt.`,
    naturType: { 'Innsjø': 'vann', Tjern: 'tjern', Elv: 'elv', Bekk: 'bekk', Foss: 'foss', Fjell: 'fjell', Topp: 'topp', 'Ås': 'ås', Haug: 'haug', Vik: 'vik', 'Vik i sjø': 'vik', 'Våg i sjø': 'våg', Nes: 'nes', 'Nes i sjø': 'nes', Fjord: 'fjord', 'Øy': 'øy', 'Øy i sjø': 'øy', Holme: 'holme', 'Holme i sjø': 'holme', Dal: 'dal', Li: 'li', Myr: 'myr', Skog: 'skog', Skogholt: 'skogholt', Hei: 'hei', Sund: 'sund', 'Sund i sjø': 'sund', Eid: 'eid', Strand: 'strand', 'Strand i sjø': 'strand', Fjellside: 'fjellside' },
    gardKirke: (n, d) => `Nærmeste kirke i registeret er ${esc(n)}, ${d} unna. Det kan gi et hint om hvilket sogn gården hørte til, men sogne- og prestegjeldsgrensene har endret seg, så sjekk sognet i folketellingene.`,
    gardIngenKirke: 'Det ligger ingen kirke innen 3 km i stedsnavnregisteret. Sognet gården hørte til, står i folketellingene og i bygdeboka.',
    gardBruk: (s, n) => `Innen 3 km ligger også ${n === 1 ? 'ett bruk' : `${tall(n, 'nb')} bruk`} som heter ${esc(s)}. Det er vanlig at bruk som ble skilt ut fra en gård, beholdt gårdsnavnet, men det kan også være tilfeldig.`,
    gardNaboer: 'Nabogårder og bruk', gardNabolista: 'Nabogårder og bruk', avstand: 'Avstand', personerKort: 'personer',
    gardEtternavn: (s) => `Etternavn som kan komme fra ${esc(s)}`,
    gardEtternavnTekst: (s) => `Disse etternavnene skrives likt eller nesten likt som ${esc(s)}. Et navn kan også komme fra andre gårder med samme navn.`,
    gardAndre: (s) => `Andre gårder som heter ${esc(s)}`,
    gardKjenteForbehold: 'Personer med etternavnet, hentet fra Wikidata (CC0). At de har navnet, betyr ikke at de kom fra denne gården. Bare avdøde personer vises.',
    gardLesMer: (s) => `Les mer om ${esc(s)}`,
    gardLesMerTekst: 'Gårdshistorien, hvem som bodde her og når, finnes i bygdebøker, lokalhistoriske artikler og kildene hos Digitalarkivet. Vi lenker dit og kopierer ikke tekst.',
    gardNb: (s, k) => `Bygdebøker og andre bøker som nevner ${esc(s)} i ${esc(k)} (Nasjonalbiblioteket)`,
    gardLhw: (s) => `Søk etter ${esc(s)} i Lokalhistoriewiki`,
    gardDaPersoner: (s, k) => `Personer i folketellinger og kirkebøker: søk på «${esc(s)} ${esc(k)}» i Digitalarkivet`,
    gardDaKilder: (k) => `Kirkebøker og folketellinger for ${esc(k)} i Digitalarkivet (gamle kommuner og prestegjeld kan ha andre navn)`,
    gardKildelinje: (u, d) => `Kilder: Kartverket, Sentralt stedsnavnregister (gården, nabogårder, natur og kirke) og Statistisk sentralbyrå (antall personer), begge CC BY 4.0. Oppdatert ${d}. <a href="${u}">Kilder og lisenser</a>.`,
    veiviserH1: 'Finn familiens gård', veiviserTittel: 'Finn familiens gård – veiviser for gårdsnavn og etternavn',
    veiviserBeskrivelse: 'Skriv etternavnet og det du vet om familien, og få de mest sannsynlige gårdene å begynne å lete fra.',
    veiviserIngress: 'Skriv etternavnet og svar på det du vet. Kartet viser først alle gårder med navnet, og snevrer inn etter hvert. Resultatet er de gårdene det er mest fornuftig å begynne å lete fra, ikke en fasit.',
    veiviserPersonvern: '<b>Ingenting lagres eller sendes.</b> Alt regnes ut i nettleseren din. Siden henter bare lista over gårder med navnet fra dette nettstedet. Svarene sendes ikke noe sted. Lenken du kan dele, inneholder bare etternavn, sted og tiår.',
    vEtternavn: '1. Etternavnet', vSted: '2. Hvor bodde den eldste slektningen du kjenner til? (valgfritt)',
    vStedHjelp: 'Velg kommune eller fylke, eller trykk på kartet.', fylker: 'Fylker', helefylket: 'hele fylket', vetIkke: 'Vet ikke', valgtPaKartet: 'Sted valgt på kartet',
    vTiar: '3. Omtrent når? (valgfritt)', vSkrivemater: '4. Skrivemåter i gamle papirer (valgfritt)', vSkrivHjelp: 'For eksempel Haaland, Hoaland. Skill med komma.',
    vUtvandret: '5. Utvandret noen til Amerika? (valgfritt)', ja: 'Ja', nei: 'Nei', vOmrade: 'Hvor i Amerika (stat eller område)', vOmradeEks: 'For eksempel Minnesota', vUtvAr: 'Omtrent hvilket år',
    vFinn: 'Vis de mest sannsynlige gårdene', vKart: 'Kart over gårder med navnet', vKartHjelp: 'Trykk på kartet for å velge et sted. Kart: © Kartverket.',
    vModellOverskrift: 'Slik rangerer vi gårdene',
    vModell: `<p>Hver gård får poeng etter en enkel og åpen modell. Poengene er ikke sannsynligheter, bare en rekkefølge å lete i.</p><ul>
<li><b>Avstand til stedet du oppga</b> (sterkest): opptil 40 poeng, som synker med avstanden (halvert ved omtrent 20 km). Ligger gården i kommunen du valgte, får den 15 poeng ekstra. Velger du et helt fylke, får gårder i fylket 20 poeng.</li>
<li><b>Skrivemåte:</b> 12 poeng når gården skrives som en skrivemåte fra gamle papirer, 6 når den skrives som etternavnet. Gårder med bare nesten samme navn (for eksempel bestemt form) får 8 poeng trekk.</li>
<li><b>Type:</b> hovedgård 10, gammel bosetning 6, bruk 4. Før 1850 får hovedgårder og gamle bosetninger 5 ekstra, fordi mange bruk ble skilt ut senere.</li>
<li><b>Gammelt navn:</b> 4 poeng når en gammel skrivemåte du oppga treffer et sidenavn eller et historisk navn.</li>
</ul><p>Vi viser 3–10 gårder: alle som har minst halvparten så mange poeng som den beste. Senere kan vi legge til hvor navnet fantes i de gamle folketellingene som et eget signal.</p>`,
  },
  en: {
    hopp: 'Skip to content', tilForsiden: 'Slektsnavn – home', meny: 'Main menu', bunnmeny: 'Footer menu',
    navAlle: 'All surnames', navLedd: 'Name meanings', navKommuner: 'Municipalities', navGuide: 'Find your family farm', navKilder: 'Sources and licences', navOm: 'About', forside: 'Home',
    bunntekst: `Slektsnavn explains Norwegian surnames that come from farm names. Data: Statistics Norway and the Norwegian Mapping Authority (CC BY 4.0), Wikidata (CC0). <a href="/en/sources/">Sources and licences</a>. Found an error? <a href="${REPO}/issues">Report it here</a>.`,
    sokEtikett: 'Type a Norwegian surname', sokPlass: 'For example Haugland', sokKnapp: 'Find the name',
    usikker: 'uncertain',
    ukjentLedd: (n) => `We do not have a reliable explanation of the parts of ${esc(n)}. See the interpretation of the farm name in Rygh (link below).`,
    aleneLedd: (n, kort, lenke) => `${esc(n)} is an old word for «${esc(kort)}» (${lenke}). The farm was named after the landscape where it lies.`,
    forKjent: (rest, tekst, us) => `The first part, «${esc(rest)}», probably means ${esc(tekst)}${us ? ' (uncertain)' : ''}.`,
    kanVæreMannsnavn: (m) => `may be the man's name ${m}`,
    forMannsnavn: (rest, m) => `The first part, «${esc(rest)}», may be the man's name ${esc(m)}, the person who owned or cleared the farm. It could also be another word, so this is uncertain.`,
    ukjentForledd: 'uncertain meaning',
    forUkjent: (rest) => `We cannot explain the first part, «${esc(rest)}», reliably from the word alone. It may be a word for nature, an animal, a personal name or an old river name, and the answer may differ from farm to farm.`,
    etterTekst: (lenke, kort) => `The last part, ${lenke}, means «${esc(kort)}».`,
    navnTittel: (n) => `${n} surname: meaning and Norwegian farm origin`,
    navnBeskrivelse: (n, a, f, b, år) => `What does the Norwegian surname ${n} mean? Map of ${a} farms named ${n}${f.length ? `, mostly in ${liste(f, 'en')}` : ''}. American spellings, ${tall(b, 'en')} bearers in Norway today and how to find the family farm.`,
    bærere: (år) => `people in Norway have the name (Statistics Norway ${år})`,
    garderMedNavnet: 'farms with the same name', brukMedNavnet: 'holdings (smaller farms) with the same name', kommunerMedNavnet: 'municipalities with a farm of that name',
    merknadAndreLand: (n, land) => `<p><b>The name may have another origin.</b> ${esc(n)} is also a common surname in ${liste(land, 'en')}. Many people called ${esc(n)} today have the name from there and not from a Norwegian farm. Only records about your own family can tell.</p>`,
    merknadBareBruk: (n) => `<p><b>Only smaller holdings.</b> We found no main farm called ${esc(n)}, only smaller holdings and crofts. Such names are often younger (1700s–1900s), and some were taken as surnames by families who never lived at a place with that name.</p>`,
    utviklingCaption: 'Number of people in Norway with the surname, as of 1 January (Statistics Norway, table 12891). «–» means fewer than 200.',
    skrivemåte: 'Spelling', historisk: 'historical',
    typeNavn: { G: 'Farm', N: 'Farm', B: 'Holding (bruk)', H: 'Old settlement' },
    utskriftTopp: (u) => `Printed from ${esc(u)}`,
    navnH1: (v) => `${esc(v)}: where does the surname come from?`,
    navnIngress: (n, tot, g, b, f, bær, år) => `${esc(n)} is the name of ${tall(tot, 'en')} farms and holdings in Norway${f.length ? `, most of them in ${liste(f.map(esc), 'en')}` : ''}. ${tall(bær, 'en')} people in Norway have ${esc(n)} as their surname (Statistics Norway, ${år}). Most people with a name like this got it from a farm of the same name, but which of the farms it was must be found in the records.`,
    hvaBetyr: (n) => `What does ${esc(n)} mean?`,
    betydningForbehold: (u, a) => `The explanation covers the parts of the name and is written by us. Each farm may have got its name for its own reasons. See the interpretation of each farm in O. Rygh, «Norske Gaardnavne» (<a href="${u}">search at the University of Oslo</a>${a ? `, ${tall(a, 'en')} farms with the name` : ''}; in Norwegian).`,
    kartOverskrift: (n) => `Map: farms named ${esc(n)} in Norway`,
    kartIngress: (h, l) => `The map shows ${tall(h, 'en')} places in the Norwegian place-name register with the same name${l ? `, and ${l === 1 ? 'one' : tall(l, 'en')} with almost the same name (for example the definite form)` : ''}. Tap a dot to see the name and municipality. The map shows farms with this name, not necessarily the farm your family came from.`,
    kartEtikett: (n) => `Map of farms named ${n}`,
    lignendeNavn: 'Almost the same name', skrivUt: 'Print and share with family',
    hvorIlandet: 'Where in Norway are the farms?', fylke: 'County', gårderOgBruk: 'Farms and holdings', andel: 'Share', personer: 'People',
    hvorMange: (n) => `How many people are called ${esc(n)}?`,
    hvorMangeTekst: (n, a, år, k) => `As of 1 January ${år}, ${tall(a, 'en')} people in Norway had ${esc(n)} as their surname${k > 1 ? ', including the spellings in the table' : ''}. Statistics Norway only counts names used by at least 200 people. Numbers for the US are not included.`,
    varianterOverskrift: 'Spellings, American forms and similar names',
    slåttSammen: (n, a) => `The spellings ${liste(a.map(esc), 'en')} are the same name as ${esc(n)} and are included on this page.`,
    lignendeMedSide: 'Similar names with their own page:', sammeLeddMedSide: 'Names with the same first part:',
    amerikanske: (us) => `In American records, the Norwegian letters æ, ø and å were usually replaced. Also look for ${liste(us.map((x) => `<b>${esc(x)}</b>`), 'en')}. Clerks also wrote names the way they sounded, so try several spellings.`,
    amerikanskeLikt: (n) => `The name has no æ, ø or å, so it was often written ${esc(n)} in America too. Clerks could still change the spelling to match the pronunciation.`,
    kjenteOverskrift: (n) => `Notable people named ${esc(n)}`,
    kjenteKilde: 'Deceased people with Norwegian citizenship and Wikipedia articles, from Wikidata (CC0). We do not list living people.',
    finnGårdenOverskrift: 'Find the farm your family came from',
    finnGårdenTekst: (n) => `Many families lived on several farms, and a name could be carried from one farm to another. The surest way is to follow the family back through censuses and church books until you find the farm they lived on. These links are a good place to start for ${esc(n)}:`,
    guideKort: 'step by step with censuses and church books',
    daEtternavn: (n) => `Search for people with the surname ${esc(n)} at the Norwegian Digital Archives`,
    daBosted: (n) => `Search for people who lived at a place called ${esc(n)}`,
    ryghLenke: (f) => `Farms called ${esc(f)} in O. Rygh, «Norske Gaardnavne» (University of Oslo, in Norwegian)`,
    ryghAntall: (a) => `${tall(a, 'en')} results`,
    ryghIngen: (s) => `Search O. Rygh, «Norske Gaardnavne» (University of Oslo, in Norwegian) for farm names beginning with «${esc(s)}». Rygh often uses older spellings, so the name was not found as it is written today.`,
    nbLenke: (n) => `Search for ${esc(n)} in local history books at the National Library of Norway`,
    listeOverskrift: (n) => `All farms and holdings named ${esc(n)}`,
    navnPåStedet: 'Name', type: 'Type', kommune: 'Municipality',
    lignendeListe: (a, eks) => `There ${a === 1 ? 'is also one place' : 'are also ' + tall(a, 'en') + ' places'} with almost the same name, for example ${liste(eks.map(esc), 'en')}. They are shown with an open ring on the map.`,
    kildelinje: (u, d) => `Sources: Statistics Norway (number of people) and the Norwegian Mapping Authority, Central Place Name Register (farms), both CC BY 4.0. Updated ${d}. <a href="${u}">Sources and licences</a>.`,
    navnSchema: (n) => `Norwegian surname derived from the farm name ${n}`,
    leddTittel: (v, k) => `What does ${v} mean in Norwegian names? «${k}»`,
    leddBeskrivelse: (v, k, n, eks) => `${v} means «${k}» in Norwegian farm names. Read the explanation and see ${n} Norwegian surnames with ${v}, such as ${liste(eks, 'en')}, on a map.`,
    leddH1: (v) => `What does ${esc(v)} mean?`,
    leddIngress: (v, k) => `${esc(v)} is a common part of Norwegian farm names and surnames. It means «${esc(k)}».`,
    leddUsikker: 'The interpretation of this element is uncertain and may vary from farm to farm.',
    alder: 'Age', ordbokLenke: (u, o) => `See the word «<a href="${u}">${esc(o)}</a>» in the Norwegian dictionaries (Bokmålsordboka and Nynorskordboka).`,
    leddAntallNavn: 'surnames with this element', leddKart: (v) => `Map of farms with ${v}`,
    leddKartTekst: (f) => `The map shows the farms and holdings with the same names as the surnames below${f.length ? `. Most of them are in ${liste(f, 'en')}` : ''}.`,
    leddNavnOverskrift: (v) => `Surnames with ${esc(v)}`,
    leddForbehold: 'The list includes names where the element comes last. A name can look as if it has the element without sharing its origin, so see the explanation on each name page.',
    leddOversiktH1: 'Name meanings: parts of Norwegian farm names', leddOversiktTittel: 'Norwegian farm name meanings – what do -rud, -stad, -land and -heim mean?',
    leddOversiktIngress: 'Most Norwegian farm names are made of words for the landscape and the settlement. Here are the most common endings, with explanations and all the surnames we have that end with them.',
    navneledd: 'Element', betyr: 'Means',
    kommuneTittel: (k) => `Farm names in ${k}, Norway, that became surnames`,
    kommuneBeskrivelse: (k, n, eks) => `${n} Norwegian surnames come from farm names found in ${k}, including ${liste(eks, 'en')}. See map and list.`,
    kommuneH1: (k) => `Farm names in ${esc(k)}`,
    kommuneIngress: (k, f, n, g) => `${tall(n, 'en')} of the surnames on Slektsnavn are also names of farms or holdings in ${esc(k)} (${esc(f)} county), ${tall(g, 'en')} farms and holdings in all. The name may exist elsewhere too, so see the name page for the full map.`,
    kommuneAntallNavn: 'surnames with a farm here', kommuneUnike: 'names found only here',
    kommuneLedd: (k, l) => `The most common name elements among these farms are ${liste(l, 'en')}.`,
    kommuneListe: (k) => `Surnames with a farm or holding in ${esc(k)}`,
    etternavn: 'Surname', gårderIKommunen: (k) => `Farms and holdings in ${esc(k)}`, personerINorge: 'People in Norway',
    kommuneUnikeOverskrift: (k) => `Names found only in ${esc(k)}`,
    kommuneUnikeTekst: (k) => `We have found these surnames as farm names only in ${esc(k)}. If you have one of them, there is a good chance your family lived here, but check the records.`,
    kommuneForbehold: 'Farms are linked to municipalities as they are today (Norwegian Mapping Authority). Old parishes and districts may have had other borders.',
    kommuneOversiktH1: 'Farm names by municipality', kommuneOversiktTittel: 'Farm names in Norwegian municipalities that became surnames',
    kommuneOversiktIngress: 'Choose a municipality to see which surnames are also names of farms there. We show municipalities with at least five such names.',
    alleH1: 'All Norwegian surnames from farm names', alleTittel: 'Norwegian surnames from farm names – A to Z',
    alleIngress: (n) => `${tall(n, 'en')} Norwegian surnames that we have linked to farms in the place-name register. All are used by at least 200 people in Norway.`,
    forsideH1: 'Where does your Norwegian surname come from?', forsideTittel: 'Slektsnavn – Norwegian surname meanings and family farms',
    forsideBeskrivelse: 'Find the meaning of Norwegian surnames from farm names, see a map of every farm with the name, American spellings, and how to find the farm your family came from.',
    forsideIngress: 'About three in four Norwegian surnames come from a farm name. Search for the name to see what it means, where the farms with that name are, and how it may have been spelled in America.',
    forsideEksempel: (l) => `Try for example ${liste(l, 'en')}.`,
    statNavn: 'surnames linked to farms', statPersoner: (år) => `people in Norway have one of them (${år})`, statGårder: 'farms and holdings on the maps',
    forsideHva: 'Why do so many Norwegians have a farm name?',
    forsideHvaTekst: 'In the old days a man might be called Ola Olsen, son of Ole, and add the name of the farm he lived on: Ola Olsen Haugland. When people moved, they often changed farm names. Many emigrants to America kept the patronymic (Olsen, Olson) and others took the farm name. In Norway, the Names Act of 1923 required everyone to have a fixed surname, and many chose the farm name. So your surname may be the name of a farm your family lived on for a while, not necessarily the oldest one.',
    forsideVanligste: 'The most common surnames from farm names',
    forsideLedd: 'What do -rud, -stad and -land mean?',
    forsideLeddTekst: 'Farm names are made of words for the landscape and the settlement. Once you know the parts, you can understand many names.',
    alleLedd: 'See all name elements',
    forsideÆrlig: 'Farms with the name, not «your farm»',
    forsideÆrligTekst: 'Many farms share the same name. The maps show every farm and holding with the same name as the surname, not which of them your family came from. That has to be found in the records, and our guide shows how. The explanations are short and written by us. Where the interpretation is uncertain, we say so.',
    navVeiviser: 'Family farm finder',
    gardTittel: (s, k) => `${s} in ${k}, Norway – the farm, the name and the surname`,
    gardBeskrivelse: (s, k, f, a, år, nab) => `${s} is a farm in ${k} (${f}), Norway. What the name means, map, neighbouring farms${nab.length ? ` such as ${liste(nab, 'en')}` : ''}, and ${tall(a, 'en')} people named ${s} in Norway today.`,
    gardH1: (s, k) => `${esc(s)} in ${esc(k)}`,
    gardIngress: (s, k, f, andre, n, a, år) => `${esc(s)} is a farm in ${esc(k)} municipality in ${esc(f)} county, Norway. ${andre === 0 ? `In the Norwegian place-name register this is the only main farm called ${esc(s)}.` : `In the Norwegian place-name register this is one of ${andre + 1} main farms called ${esc(s)}.`} ${tall(a, 'en')} people in Norway have the surname ${esc(n)} (Statistics Norway, ${år}). ${andre === 0 ? 'When a name exists on only one farm, it is reasonable to think that many with the name have a connection here, but it must always be checked in the records.' : 'Which of the farms a family came from must be found in the records.'}`,
    gardAntallSammeNavn: (n) => (n === 1 ? 'main farm in Norway with this name' : 'main farms in Norway with this name'),
    navGarder: 'Farms', garderH1: 'Farms with rare names', garderTittel: 'Norwegian farms that gave their name to surnames',
    garderIngress: (n) => `${tall(n, 'en')} farms with a name found on no more than three main farms in Norway, which is also a surname. For these farms the link between farm and surname is closest. Each page has a map, neighbouring farms, the landscape around and links to the records.`, gardBrukHer: 'holdings with the same name within 3 km',
    gardHvor: (s) => `Where is ${esc(s)}?`,
    gardHvorTekst: (s, k, f, nab) => `${esc(s)} lies in ${esc(k)} in ${esc(f)} county.${nab.length ? ` The nearest farms and holdings in the place-name register are ${liste(nab.map(([n, d]) => `${esc(n)} (${d})`), 'en')}.` : ''}`,
    gardNatur: (l) => `Nearby are places such as ${liste(l.map(([n, t, d]) => `${esc(n)} (${esc(t)}, ${d})`), 'en')}. Many farm names come from features like these in the surrounding landscape.`,
    naturType: { 'Innsjø': 'lake', Tjern: 'tarn', Elv: 'river', Bekk: 'brook', Foss: 'waterfall', Fjell: 'mountain', Topp: 'peak', 'Ås': 'ridge', Haug: 'hill', Vik: 'bay', 'Vik i sjø': 'bay', 'Våg i sjø': 'bay', Nes: 'headland', 'Nes i sjø': 'headland', Fjord: 'fjord', 'Øy': 'island', 'Øy i sjø': 'island', Holme: 'islet', 'Holme i sjø': 'islet', Dal: 'valley', Li: 'hillside', Myr: 'bog', Skog: 'forest', Skogholt: 'grove', Hei: 'moor', Sund: 'sound', 'Sund i sjø': 'sound', Eid: 'isthmus', Strand: 'shore', 'Strand i sjø': 'shore', Fjellside: 'mountainside' },
    gardKirke: (n, d) => `The nearest church in the register is ${esc(n)}, ${d} away. That may hint at the parish the farm belonged to, but parish borders have changed, so check the parish in the censuses.`,
    gardIngenKirke: 'There is no church within 3 km in the place-name register. The parish the farm belonged to is given in the censuses and the local history book.',
    gardBruk: (s, n) => `Within 3 km there ${n === 1 ? 'is also one holding' : `are also ${tall(n, 'en')} holdings`} called ${esc(s)}. Holdings split off from a farm often kept the farm name, but it may also be a coincidence.`,
    gardNaboer: 'Neighbouring farms', gardNabolista: 'Neighbouring farms and holdings', avstand: 'Distance', personerKort: 'people',
    gardEtternavn: (s) => `Surnames that may come from ${esc(s)}`,
    gardEtternavnTekst: (s) => `These surnames are spelled the same or almost the same as ${esc(s)}. A name may also come from other farms with the same name.`,
    gardAndre: (s) => `Other farms called ${esc(s)}`,
    gardKjenteForbehold: 'People with the surname, from Wikidata (CC0). Having the name does not mean they came from this farm. Only deceased people are shown.',
    gardLesMer: (s) => `Read more about ${esc(s)}`,
    gardLesMerTekst: 'The farm history, who lived here and when, is found in local history books, local history articles and the records at the Norwegian Digital Archives. We link there and copy no text. Most of these sources are in Norwegian.',
    gardNb: (s, k) => `Local history books that mention ${esc(s)} in ${esc(k)} (National Library of Norway)`,
    gardLhw: (s) => `Search for ${esc(s)} in Lokalhistoriewiki (Norwegian local history wiki)`,
    gardDaPersoner: (s, k) => `People in censuses and church books: search «${esc(s)} ${esc(k)}» at the Norwegian Digital Archives`,
    gardDaKilder: (k) => `Church books and censuses for ${esc(k)} at the Norwegian Digital Archives (old municipalities and parishes may have other names)`,
    gardKildelinje: (u, d) => `Sources: Norwegian Mapping Authority, Central Place Name Register (farm, neighbours, landscape and church) and Statistics Norway (number of people), both CC BY 4.0. Updated ${d}. <a href="${u}">Sources and licences</a>.`,
    veiviserH1: 'Family farm finder', veiviserTittel: 'Family farm finder – which Norwegian farm did your family come from?',
    veiviserBeskrivelse: 'Enter the surname and what you know about the family, and get the most likely Norwegian farms to start searching from.',
    veiviserIngress: 'Enter the surname and answer what you know. The map first shows every farm with the name and narrows down as you answer. The result is the farms it makes most sense to start searching from, not a final answer.',
    veiviserPersonvern: '<b>Nothing is stored or sent.</b> Everything is calculated in your browser. The page only loads the list of farms with the name from this website. Your answers are not sent anywhere. The link you can share contains only the surname, place and decade.',
    vEtternavn: '1. The surname', vSted: '2. Where did the oldest relative you know of live? (optional)',
    vStedHjelp: 'Choose a municipality or county, or tap the map.', fylker: 'Counties', helefylket: 'whole county', vetIkke: "Don't know", valgtPaKartet: 'Place chosen on the map',
    vTiar: '3. Roughly when? (optional)', vSkrivemater: '4. Spellings in old papers (optional)', vSkrivHjelp: 'For example Haaland, Hoaland. Separate with commas.',
    vUtvandret: '5. Did someone emigrate to America? (optional)', ja: 'Yes', nei: 'No', vOmrade: 'Where in America (state or area)', vOmradeEks: 'For example Minnesota', vUtvAr: 'Roughly which year',
    vFinn: 'Show the most likely farms', vKart: 'Map of farms with the name', vKartHjelp: 'Tap the map to choose a place. Map: © Kartverket.',
    vModellOverskrift: 'How we rank the farms',
    vModell: `<p>Each farm gets points from a simple, open model. The points are not probabilities, only an order to search in.</p><ul>
<li><b>Distance to the place you gave</b> (strongest): up to 40 points, falling with distance (halved at about 20 km). A farm in the municipality you chose gets 15 extra points. If you choose a whole county, farms in it get 20 points.</li>
<li><b>Spelling:</b> 12 points when the farm is spelled like a spelling from old papers, 6 when it is spelled like the surname. Farms with only almost the same name (for example the definite form) lose 8 points.</li>
<li><b>Type:</b> main farm 10, old settlement 6, holding 4. Before 1850, main farms and old settlements get 5 extra, because many holdings were split off later.</li>
<li><b>Old name:</b> 4 points when an old spelling you gave matches a secondary or historical name.</li>
</ul><p>We show 3–10 farms: all with at least half the points of the best one. Later we may add where the name was found in the old censuses as a separate signal.</p>`,
  },
};

// ---------- veiledning ----------
export function guide(sp) {
  if (sp === 'en') {
    return {
      kort: 'Find your family farm', tittel: 'How to find the Norwegian farm your family came from – step by step',
      beskrivelse: 'A step-by-step guide for Norwegian-Americans: use emigration records, censuses and church books at the Norwegian Digital Archives to find the farm your family came from.',
      ld: [{ '@context': 'https://schema.org', '@type': 'HowTo', name: 'How to find the Norwegian farm your family came from', step: ['Start with what you know', 'Find the emigrant', 'Find the family in a Norwegian census', 'Follow the family in the church books', 'Read the farm history', 'Find the farm on the map'].map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s })) }],
      html: `<h1>How to find the Norwegian farm your family came from</h1>
<p class="ingress">A surname tells you which farm name the family used, but many farms share the same name. This guide shows how to follow your family back to the right farm, using free Norwegian records online.</p>
<div class="merknad" role="note"><p><b>Good to know first.</b> Before 1923 most Norwegians did not have a fixed surname. A man was called after his father (Ola Olsen) and the farm he lived on (Ola Olsen Haugland). If he moved, the farm name often changed. Many emigrants used the patronymic in America (Olsen, Olson), while their brothers might use the farm name. So look for first names, patronymics, birth dates and places, not only the surname.</p></div>
<ol class="steg">
<li><h2>Start with what you know</h2><p>Write down names, birth dates and places for the people who emigrated or the oldest generation you know. Look in family papers, letters, Bibles, obituaries, gravestones and church records from Norwegian-American Lutheran congregations. Obituaries in Norwegian-American newspapers often name the home parish or farm.</p></li>
<li><h2>Find the emigrant</h2><p>US censuses (1900, 1910, 1920) give the year of immigration. Naturalization papers and passenger lists can name the place of birth. In Norway, the police emigration records from 1867 list emigrants with their home place. Search them at the <a href="https://www.digitalarkivet.no/en/">Norwegian Digital Archives</a> (Digitalarkivet), which is free.</p></li>
<li><h2>Find the family in a Norwegian census</h2><p>The Norwegian censuses of 1801, 1865, 1875, 1891, 1900, 1910 and 1920 are searchable at Digitalarkivet. Each person is listed with the farm or place where they lived. Search by first name, patronymic, birth year and parish. Remember that the surname in the census may be a farm name, a patronymic or both.</p></li>
<li><h2>Follow the family in the church books</h2><p>Church books (parish registers) record baptisms, confirmations, marriages and burials, usually with the farm name. Confirmations and marriages are especially useful because they name the place where the person lived. Many church books are transcribed and searchable; the rest can be read as scanned pages at Digitalarkivet.</p></li>
<li><h2>Read the farm history</h2><p>Many Norwegian districts have a <i>bygdebok</i>, a local history book that describes every farm and the families who lived there. Many are digitized at the <a href="https://www.nb.no/search">National Library of Norway</a> (some are only open from Norwegian internet addresses). O. Rygh, «Norske Gaardnavne», explains the old forms of each farm name; you can <a href="https://www.dokpro.uio.no/rygh_ng/rygh_form.html">search it at the University of Oslo</a>.</p></li>
<li><h2>Find the farm on the map</h2><p>When you know the farm name and parish, find the farm on our name page. The map shows every farm with that name, and the list shows the municipality. Today's municipalities may have other names and borders than the old parishes, so compare with the parish named in the records.</p></li>
</ol>
<h2>Common pitfalls</h2>
<ul>
<li>Many farms share the same name. Haugland, for example, is found in many counties. Always confirm with the parish.</li>
<li>Farm names were spelled in many ways: Aas, Aasen, Ås; Haaland, Håland. Try several spellings.</li>
<li>A family could live on several farms in a few generations, and crofters (<i>husmenn</i>) often used the name of the farm they worked for.</li>
<li>American clerks often changed spellings: ø became o or oe, å became aa or o.</li>
</ul>
<p><a class="knapp" href="/en/surnames/">Look up your surname</a></p>`,
    };
  }
  return {
    kort: 'Slik finner du gården', tittel: 'Slik finner du gården familien din kommer fra – trinn for trinn',
    beskrivelse: 'Trinnvis veiledning: bruk folketellinger, kirkebøker og bygdebøker hos Digitalarkivet og Nasjonalbiblioteket for å finne gården slekta di kommer fra.',
    ld: [{ '@context': 'https://schema.org', '@type': 'HowTo', name: 'Slik finner du gården familien din kommer fra', step: ['Begynn med det du vet', 'Finn familien i folketellingen 1910', 'Gå bakover i folketellingene', 'Følg familien i kirkebøkene', 'Les om gården i bygdeboka', 'Finn gården på kartet'].map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s })) }],
    html: `<h1>Slik finner du gården familien din kommer fra</h1>
<p class="ingress">Etternavnet forteller hvilket gårdsnavn familien brukte, men mange gårder heter det samme. Denne veiledningen viser hvordan du følger familien bakover til riktig gård, med gratis kilder på nett.</p>
<div class="merknad" role="note"><p><b>Godt å vite først.</b> Før 1923 hadde de fleste ikke et fast etternavn. En mann het gjerne etter faren (Ola Olsen) og etter gården han bodde på (Ola Olsen Haugland). Flyttet han, byttet han ofte gårdsnavn. Navneloven av 1923 bestemte at alle skulle ha et fast etternavn. Let derfor etter fornavn, farsnavn, fødselsår og sted, ikke bare etternavnet.</p></div>
<ol class="steg">
<li><h2>Begynn med det du vet</h2><p>Skriv ned navn, fødselsdatoer og steder for de eldste i familien du kjenner til. Spør de eldste, og se i gamle brev, dåpsattester, gravstøtter og dødsannonser. Skriv også ned hvem som var faddere og forlovere, for de var ofte slekt.</p></li>
<li><h2>Finn familien i folketellingen 1910</h2><p>Gå til <a href="https://www.digitalarkivet.no/">Digitalarkivet</a> og søk i folketellingen 1910 (eller 1920). Søk på fornavn, etternavn og fødselsår. Folketellingen viser bostedet, som ofte er gården. Prøv flere skrivemåter.</p></li>
<li><h2>Gå bakover i folketellingene</h2><p>Bruk folketellingene for 1900, 1891, 1875, 1865 og 1801. De eldre tellingene oppgir fødested, ofte med sogn eller gård. Følg én person om gangen, og noter hvilken gård familien bodde på i hver telling.</p></li>
<li><h2>Følg familien i kirkebøkene</h2><p>Kirkebøkene har dåp, konfirmasjon, vielse og begravelse, som regel med gårdsnavn. Konfirmasjon og vielse er særlig nyttige fordi de oppgir hvor personen bodde. Mange kirkebøker er skrevet av og søkbare. Resten kan du bla i som skannede sider hos Digitalarkivet.</p></li>
<li><h2>Les om gården i bygdeboka</h2><p>Mange bygder har en bygdebok som beskriver hver gård og hvem som bodde der. Mange er digitalisert hos <a href="https://www.nb.no/search">Nasjonalbiblioteket</a> og er åpne for alle med norsk IP-adresse. O. Rygh, «Norske Gaardnavne», forklarer de gamle formene av hvert gårdsnavn. Du kan <a href="https://www.dokpro.uio.no/rygh_ng/rygh_felt.html">søke i Rygh hos UiO</a>.</p></li>
<li><h2>Finn gården på kartet</h2><p>Når du kjenner gårdsnavnet og sognet, finner du gården på navnesiden vår. Kartet viser alle gårder med navnet, og lista viser kommunen. Dagens kommuner kan ha andre navn og grenser enn de gamle sognene, så sammenlign med sognet i kildene.</p></li>
</ol>
<h2>Vanlige feller</h2>
<ul>
<li>Mange gårder heter det samme. Haugland finnes for eksempel i mange fylker. Sjekk alltid sognet.</li>
<li>Gårdsnavn ble skrevet på mange måter: Aas, Aasen, Ås; Haaland, Håland. Prøv flere skrivemåter.</li>
<li>En familie kunne bo på flere gårder i løpet av noen generasjoner, og husmenn brukte ofte navnet på gården de var husmenn under.</li>
<li>De som utvandret til Amerika, fikk ofte navnet endret: ø ble o eller oe, og å ble aa eller o.</li>
</ul>
<p><a class="knapp" href="/navn/">Slå opp etternavnet ditt</a></p>`,
  };
}

// ---------- kilder ----------
export function kilderSide(sp, { D, RYGH }) {
  const en = sp === 'en';
  const r = (nb, eng) => (en ? eng : nb);
  const rader = [
    [r('Statistisk sentralbyrå (SSB)', 'Statistics Norway (SSB)'), r('Antall personer per etternavn, 2018–2025 (tabell 12891, navn brukt av 200 eller flere). Fornavnslista (tabell 10501) brukes bare til å kjenne igjen farsnavn.', 'Number of people per surname, 2018–2025 (table 12891, names used by 200 or more). The first-name list (table 10501) is only used to recognise patronymics.'), '<a href="https://www.ssb.no/navn">ssb.no/navn</a>', 'CC BY 4.0', '<a href="https://www.ssb.no/diverse/lisens">ssb.no/diverse/lisens</a>'],
    [r('Kartverket, Sentralt stedsnavnregister (SSR)', 'Norwegian Mapping Authority, Central Place Name Register (SSR)'), r('Gårder, bruk og gamle bosetninger: navn, type, koordinater og kommune. Hentet fra stedsnavn-API-et.', 'Farms, holdings and old settlements: name, type, coordinates and municipality. Retrieved from the place-name API.'), '<a href="https://api.kartverket.no/stedsnavn/v1/">api.kartverket.no/stedsnavn</a>', 'CC BY 4.0', '<a href="https://www.kartverket.no/api-og-data/vilkar-for-bruk">kartverket.no – vilkår for bruk</a>'],
    [r('Kartverket, topografisk kart i gråtone og farge', 'Norwegian Mapping Authority, topographic map in grey and colour'), r('Bakgrunnskartet på alle kartene: gråtone (topograatone) som standard, farge (topo) i lagvelgeren.', 'The background map on all maps: grey (topograatone) by default, colour (topo) in the layer menu.'), '<a href="https://www.kartverket.no/">kartverket.no</a>', 'CC BY 4.0', '<a href="https://www.kartverket.no/api-og-data/vilkar-for-bruk">kartverket.no – vilkår for bruk</a>'],
    [r('Kartverket, historiske kart: amtskart 1826–ca. 1916', 'Norwegian Mapping Authority, historical maps: county maps (amtskart) 1826–c. 1916'), r('Valgfritt kartlag «Historisk kart» (WMS-tjenesten Historiske kart). Kjelde: Kartverket. Historiske kart skal ikke brukes til navigasjon.', 'Optional «Historic map» layer (the Historical maps WMS service). Source: Kartverket. Historical maps must not be used for navigation.'), '<a href="https://kartkatalog.geonorge.no/metadata/f0ef87bf-91a1-4f00-b864-9655d3d7c1de">Geonorge – Historiske kart WMS</a>', r('CC BY 4.0 / i det fri (over 100 år)', 'CC BY 4.0 / public domain (over 100 years)'), '<a href="https://www.kartverket.no/api-og-data/vilkar-for-bruk">kartverket.no – vilkår for bruk</a>'],
    ['Wikidata', r('Kjente avdøde personer med etternavnet (navn, år og kort beskrivelse).', 'Notable deceased people with the surname (name, years and short description).'), '<a href="https://www.wikidata.org/">wikidata.org</a>', 'CC0', '<a href="https://www.wikidata.org/wiki/Wikidata:Licensing">Wikidata: Licensing</a>'],
    [r('Bokmålsordboka og Nynorskordboka (Språkrådet og UiB)', 'Bokmålsordboka and Nynorskordboka (Language Council of Norway and University of Bergen)'), r('Støtte for å forklare navneleddene. Vi lenker til ordet; forklaringene er skrevet av oss.', 'Support for explaining the name elements. We link to the word; the explanations are written by us.'), '<a href="https://ordbokene.no/">ordbokene.no</a>', 'CC BY 4.0', '<a href="https://ordbokene.no/nob/about">ordbokene.no – om</a>'],
    [r('O. Rygh, «Norske Gaardnavne» (1897–1936), digital utgave hos UiO', 'O. Rygh, «Norske Gaardnavne» (1897–1936), digital edition at the University of Oslo'), r('Vi lenker til søket for hvert navn og teller antall gårder med navnet som kontroll. Vi kopierer ingen tekst, fordi lisensen ikke er avklart.', 'We link to the search for each name and count the farms with the name as a check. We copy no text, because the licence is not clear.'), '<a href="https://www.dokpro.uio.no/rygh_ng/rygh_info.html">dokpro.uio.no</a>', r('Ikke avklart – bare lenker', 'Not clear – links only'), '–'],
    ['Leaflet', r('Kartbiblioteket.', 'The map library.'), '<a href="https://leafletjs.com/">leafletjs.com</a>', 'BSD-2-Clause', '–'],
    ['Leaflet.markercluster', r('Samler nærliggende gårder i klynger med antall på kartene.', 'Groups nearby farms into numbered clusters on the maps.'), '<a href="https://github.com/Leaflet/Leaflet.markercluster">github.com/Leaflet/Leaflet.markercluster</a>', 'MIT', '–'],
  ];
  return {
    kort: r('Kilder og lisenser', 'Sources and licences'),
    tittel: r('Kilder og lisenser – Slektsnavn', 'Sources and licences – Slektsnavn'),
    beskrivelse: r('Hvilke åpne data Slektsnavn bygger på, og lisensene: SSB, Kartverket, Wikidata og ordbøkene.', 'The open data Slektsnavn is built on, and the licences: Statistics Norway, the Norwegian Mapping Authority, Wikidata and the Norwegian dictionaries.'),
    html: `<h1>${r('Kilder og lisenser', 'Sources and licences')}</h1>
<p class="ingress">${r('Slektsnavn bygger bare på åpne data som kan brukes fritt når kilden oppgis. Forklaringene av navnene er skrevet av oss.', 'Slektsnavn is built only on open data that may be used freely when the source is credited. The explanations of the names are written by us.')}</p>
<div class="tabell"><table><thead><tr><th>${r('Kilde', 'Source')}</th><th>${r('Hva vi bruker', 'What we use')}</th><th>${r('Lenke', 'Link')}</th><th>${r('Lisens', 'Licence')}</th><th>${r('Vilkår', 'Terms')}</th></tr></thead><tbody>
${rader.map((x) => `<tr>${x.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
</tbody></table></div>
<h2>${r('Slik oppgir vi kildene', 'How we credit the sources')}</h2>
<p>${r('Kildene står nederst på hver navneside. Kartene viser «© Kartverket». Dataene ble sist hentet', 'The sources are listed at the bottom of each name page. The maps show «© Kartverket». The data was last retrieved')} ${esc(D.generert)}.</p>
<p>${r('Koden og de bearbeidede dataene ligger åpent på', 'The code and the processed data are open on')} <a href="${REPO}">GitHub</a>.</p>`,
  };
}

// ---------- om ----------
export function omSide(sp, { D, NAVN, KOMMUNESIDER, LEDDSIDER }) {
  const en = sp === 'en';
  const r = (nb, eng) => (en ? eng : nb);
  const s = D.statistikk;
  return {
    kort: r('Om nettstedet', 'About'),
    tittel: r('Om Slektsnavn – slik kobler vi etternavn til gårder', 'About Slektsnavn – how we link surnames to farms'),
    beskrivelse: r('Hvordan Slektsnavn kobler norske etternavn til gårder i stedsnavnregisteret, og hvor sikre koblingene er.', 'How Slektsnavn links Norwegian surnames to farms in the place-name register, and how reliable the links are.'),
    html: `<h1>${r('Om Slektsnavn', 'About Slektsnavn')}</h1>
<p class="ingress">${r('Slektsnavn er et gratis oppslagsverk om norske etternavn som kommer fra gårdsnavn. Det er laget for alle som lurer på hvor navnet kommer fra, også norskamerikanere som leter etter røttene sine.', 'Slektsnavn is a free reference site about Norwegian surnames that come from farm names. It is made for anyone who wonders where their name comes from, including Norwegian-Americans looking for their roots.')}</p>
<h2>${r('Slik kobler vi navn og gård', 'How we link names and farms')}</h2>
<ol>
<li>${r(`Vi tar utgangspunkt i alle ${tall(s.ssb, 'nb')} etternavnene som SSB teller (brukt av minst 200 personer).`, `We start with all ${tall(s.ssb, 'en')} surnames counted by Statistics Norway (used by at least 200 people).`)}</li>
<li>${r(`Farsnavn som Olsen og Hansen (${tall(s.farsnavn, 'nb')} navn) og doble navn tas ut.`, `Patronymics such as Olsen and Hansen (${tall(s.farsnavn, 'en')} names) and double names are left out.`)}</li>
<li>${r('Hvert navn slås opp i Kartverkets stedsnavnregister. Vi teller gårder, bruk og gamle bosetninger med samme navn. Eldre skrivemåter regnes som samme navn (Aas = Ås, Dahl = Dal, Nygaard = Nygård, Lie = Li), og retningsord teller ikke (Øvre Haugland = Haugland).', 'Each name is looked up in the Norwegian place-name register. We count farms, holdings and old settlements with the same name. Older spellings count as the same name (Aas = Ås, Dahl = Dal, Nygaard = Nygård, Lie = Li), and words like «upper» and «lower» are ignored (Øvre Haugland = Haugland).')}</li>
<li>${r('Et navn får egen side bare når det finnes minst én gård, eller minst to bruk, med samme navn.', 'A name gets its own page only when there is at least one farm, or at least two holdings, with the same name.')}</li>
<li>${r(`Vi gikk gjennom lista for hånd og tok ut ${tall(s.utelatt, 'nb')} navn som i hovedsak kommer fra andre land eller språk (for eksempel Li, Lange og Møller). Navn som finnes både som norsk gårdsnavn og som vanlig navn i Sverige, Danmark eller Tyskland, har fått en merknad.`, `We reviewed the list by hand and removed ${tall(s.utelatt, 'en')} names that mainly come from other countries or languages (for example Li, Lange and Møller). Names that exist both as Norwegian farm names and as common names in Sweden, Denmark or Germany carry a note.`)}</li>
<li>${r('Som kontroll har vi talt hvor mange gårder med navnet som står i O. Rygh, «Norske Gaardnavne».', 'As a check, we counted how many farms with the name are listed in O. Rygh, «Norske Gaardnavne».')}</li>
</ol>
<p>${r(`Resultatet er ${tall(NAVN.length, 'nb')} navnesider (noen samler flere skrivemåter), ${tall(LEDDSIDER.length, 'nb')} sider om navneledd og ${tall(KOMMUNESIDER.length, 'nb')} kommunesider. ${tall(s.ingenGard, 'nb')} navn fikk ingen side fordi vi ikke fant noen gård å koble dem til.`, `The result is ${tall(NAVN.length, 'en')} name pages (some combine several spellings), ${tall(LEDDSIDER.length, 'en')} pages on name elements and ${tall(KOMMUNESIDER.length, 'en')} municipality pages. ${tall(s.ingenGard, 'en')} names got no page because we found no farm to link them to.`)}</p>
<p>${r('Gårdssider lager vi bare for hovedgårder der navnet finnes på høyst tre hovedgårder i landet. Naboer, natur og nærmeste kirke er hentet fra stedsnavnregisteret innen 3 km. Veiviseren «Finn familiens gård» rangerer gårdene med en åpen poengmodell som er forklart på siden, og regner alt ut i nettleseren.', 'We only make farm pages for main farms whose name exists on no more than three main farms in Norway. Neighbours, landscape and the nearest church come from the place-name register within 3 km. The family farm finder ranks farms with an open points model explained on the page, and does all calculations in your browser.')}</p>
<h2>${r('Hva sidene ikke sier', 'What the pages do not say')}</h2>
<p>${r('Kartene viser gårder med navnet, ikke «din slekts gård». Mange gårder heter det samme, og et etternavn kan være tatt fra en gård familien bodde på bare en kort tid. Forklaringene av navneleddene er korte og generelle. For den enkelte gården kan tolkningen være en annen.', 'The maps show farms with the name, not «your family farm». Many farms share the same name, and a surname may come from a farm the family lived on only for a short time. The explanations of the name elements are short and general. For an individual farm the interpretation may differ.')}</p>
<p>${r('Vi viser ingen opplysninger om levende personer.', 'We show no information about living people.')}</p>
<h2>${r('Feil og forslag', 'Errors and suggestions')}</h2>
<p>${r('Har du funnet en feil, eller mangler et navn? ', 'Found an error, or is a name missing? ')}<a href="${REPO}/issues">${r('Meld det på GitHub', 'Report it on GitHub')}</a>.</p>`,
  };
}
