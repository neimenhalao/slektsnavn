# Driftshåndbok – Slektsnavn

Brukes av COO-ens daglige økt og av team som jobber med Slektsnavn. Hold dokumentet oppdatert. Det er hukommelsen mellom øktene.

## Mål og roller
- **Mål:** flest mulig besøkende, gratis tjeneste. Realistisk: 10–25k sidevisninger/mnd med bare norsk etter 12 måneder, 30–80k hvis den engelske delen tar av blant norskamerikanere. Inntekt først fra annonser, deretter affiliate (se `KOMMERSIALISERING.md`).
- **Målgruppe:** alle som lurer på hvor etternavnet kommer fra, slektsforskere, bygdelag, eldre som vil gi familien noe skrevet ut, og norskamerikanere (4–5 millioner) som leter etter gården.
- **Eier** betaler domenet og gjør bare innlogging, betaling og DNS. **All vekst er COO-ens og teamets ansvar.** Be aldri eieren poste, dele, sende e-post eller verve brukere.
- Henvendelser til bygdelag, slektslag, aviser eller andre i prosjektets navn krever eierens godkjenning. Samle dem og be om ett samlet ja.

## Systemet
- **Kode:** `Claude code\slektsnavn` i eierens OneDrive-mappe, repo `neimenhalao/slektsnavn` (offentlig), gren `main`. Lokal git-identitet: `neimenhalao` / `22003973+neimenhalao@users.noreply.github.com`.
- **Nettsted nå:** https://neimenhalao.github.io/slektsnavn/ (NOINDEX, robots.txt blokkerer alt). Eget domene: `slektsnavn.no` når det er kjøpt (kjøpes på eierens selskap).
- **Hosting:** GitHub Pages via Actions (`.github/workflows/deploy.yml`). Ved hver push til `main`: datatestene (`tests/`) kjøres først, og feiler en test, publiseres ingenting. Så bygg og publisering. IndexNow kjøres bare når `SITE_DOMAIN` er satt og `NOINDEX` ikke er `1`.
- **Repo-variabler:** `NOINDEX=1` (satt). `SITE_DOMAIN` og `GOATCOUNTER` er ikke satt (github.io-adressen med stien `/slektsnavn` og ingen telling). `BASE_PATH` trengs ikke.
- **IndexNow-nøkkel:** `site/322f72e577ed3d77e3c566b71b797b3b.txt`.
- **Lokal forhåndsvisning:** bygg utenfor OneDrive (mange filer): PowerShell `$env:OUT="$env:TEMP\slektsnavn-dist"; node tools/build.mjs`, så `node tools/serve.mjs` → http://localhost:4380/slektsnavn/ (preview-navn «slektsnavn» i `Claude code/.claude/launch.json`).
- **Nettverk:** bruk PowerShell for `gh`, `git push` og nedlastinger. Bash-sandkassen når ikke nettet. Kontornettet (Cisco Umbrella) blokkerer helt nye domener; ved SSL-feil eller blokkeringsside, prøv en annen kilde eller noter det. Ikke omgå filteret.
- **Rådata** ligger i `%TEMP%\slektsnavn-raw` (utenfor OneDrive og repoet). Repoet har bare de bearbeidede filene i `data/`.

### Datakjeden (kjøres fra PowerShell, i denne rekkefølgen)
1. `node tools/hent-ssb.mjs` → `data/ssb-etternavn.json` (SSB tabell 12891, 2018–2025) og `data/fornavn.json` (tabell 10501, bare til å kjenne igjen farsnavn).
2. `node tools/hent-ssr.mjs` → rå oppslag i Kartverkets stedsnavn-API per navn og skrivemåte (`%TEMP%\slektsnavn-raw\ssr`). Hopper over det som alt er hentet.
3. `node tools/kobl.mjs` → `data/navn.json` (navnesider med gårder) og `data/sok.json` (søkeindeks for alle 3 706 SSB-navn).
4. `node tools/hent-rygh.mjs` → `data/rygh.json` (bare antall treff per navn hos UiO, ingen tekst). Rolig tempo, ca. én time. Kjør `kobl.mjs` på nytt etterpå.
5. `node tools/hent-wikidata.mjs` → `data/kjente.json` (avdøde personer med norsk statsborgerskap). Kjør `kobl.mjs` på nytt etterpå.
6. `node tools/hent-naboer.mjs` → `data/naboer.json` (stedsnavn innen 3 km rundt hver gård med egen side).
7. `node --test tests/`, bygg, se lokalt, commit, push.
- Ny SSB-årgang kommer i januar/februar: kjør trinn 1, 3 og 7.

### Kodeoversikt
- `src/norm.mjs` – regler for å sammenligne etternavn og gårdsnavn (eldre skrivemåter, retningsord, bøyde former) og for farsnavn.
- `src/opphav.mjs` – manuelt kontrollerte unntak: `UTELATT` (ingen side) og `ANDRE_LAND` (merknad om annet opphav).
- `src/ledd.mjs` – navneledd med egne forklaringer på norsk og engelsk (etterledd og forledd).
- `src/gardsider.mjs` – hvilke gårder som får egen side.
- `src/tekster.mjs` – all tekst på begge språk, veiledningen, kilder og om-siden.
- `tools/build.mjs` – bygger forside, alle navn, navnesider, navneledd, kommunesider, gårdssider, veiviser, veiledning, kilder, om, sitemap (med hreflang), robots, 404, søkeindeks og veiviserdata (`/data/g/<slug>.json`, `/data/kommuner.json`).
- `site/js/sok.js` – søk med autofullføring. `site/js/kart.js` – Leaflet-kart med Kartverkets fliser. `site/js/finner.js` – veiviseren (poengmodellen står i `SIGNALER`).
- **Kartene (2026-12-01):** `kart.js` har en felles del (`window.SNKart`) som veiviseren også bruker. Leaflet 1.9.4 + Leaflet.markercluster 1.5.3 fra unpkg med SRI (markercluster lastes ikke på gårdssider). Bakgrunn: Kartverkets `topograatone` som standard, lagvelger med `topo` og «Historisk kart» (amtskart fra `wms.geonorge.no/skwms1/wms.historiskekart`, lag `amt1`, CC BY 4.0 / falt i det fri; dekker ikke Nordland og nordover). Valgt lag huskes i `localStorage` (`sn-kartlag`). Klyngene viser antall og en ring med andelen gård/bruk/lignende. Start: de 70 % nærmeste rundt den tetteste ruteblokken (`kjerne()`), knapp «Vis hele landet». Skarpe fliser på skjermer med høy oppløsning: flislaget `Fliser` runder flisnivået opp (skarp = 0,3) og `juster()` velger startzoom x,25–x,75 – ikke bruk `detectRetina` (teksten blir halvparten så stor). Gårdssider (`data-modus="gard"`): zoom 13–14 med gårdsnavnet som etikett, nabonavn som små prikker. Veiviserens nummererte toppresultater er egne merker i panelet `topp` over klyngene. På mobil dras kartet først etter et trykk, så siden kan rulles forbi.

## Koblingen mellom navn og gård (slik den er gjort og kontrollert)
1. Utgangspunkt: alle 3 706 etternavn i SSB-tabell 12891 (200+ bærere).
2. Farsnavn tas ut når stammen er et fornavn i SSB-tabell 10501 (Olsen → Ole, Hansen → Hans). Navn med mellomrom eller bindestrek tas ut.
3. Hvert navn og hver eldre skrivemåte (Aas/Ås, Dahl/Dal, Nygaard/Nygård, Fjeld/Fjell, Vold/Voll, Ruud/Rud, Myhre/Myre) slås opp i stedsnavn-API-et. Typene Gard, Navnegard, Bruk, Gammel bosettingsplass og Historisk bosetting tas med.
4. En gård teller som **samme navn** når skrivemåten gir samme nøkkel i `norm()`, eller bare har et retningsord i tillegg (Øvre Haugland, Haugland nordre). Bøyde former (Haug ~ Haugen) vises som «nesten samme navn» på kartet, men teller ikke.
5. Krav for egen side: minst én Gard/Navnegard eller minst to Bruk med samme navn.
6. Navn med samme nøkkel slås sammen til én side (Aas + Ås, Nygård + Nygaard + Nygard), slik at det ikke blir duplikatsider.
7. **Manuell kontroll (2026-11-30):** alle navn med svak kobling (høyst én gård og fire bruk, 608 navn) og alle navn som ligner kjente utenlandske navn ble lest gjennom. 53 SSB-navn ble tatt ut (`UTELATT`, 56 oppføringer): asiatiske navn som tilfeldigvis er like norske stedsnavn (Li, Le, Lee, Tang, Ho …), tyske, danske, engelske og svenske navn uten tydelig norsk gård (Lange, Møller, Bang, Riis, Nygren, Holmberg …) og fornavn/områdenavn (Nord, Bjørn, Roald, Romsdal). 60 navn som finnes både som norsk gård og som vanlig navn i Sverige, Danmark, Tyskland, Kina eller England har merknaden «kan ha annet opphav» (`ANDRE_LAND`).
8. **Kontroll mot Rygh:** antall gårder med navnet i «Norske Gaardnavne» (UiO) er talt for hvert navn og vises som kontroll og lenke. Navn med 0 treff hos Rygh er enten nyere brukssnavn, finnmarksnavn (bind 18 er ikke med) eller skrevet annerledes. Resultat 2026-12-01: 1 713 av 2 237 navnesider (77 %) har treff hos Rygh. De 524 uten treff skyldes for det meste eldre skrivemåter hos Rygh (Egeland/Eigeland, Aarseth/Aarset, Norheim/Nordheim), navn som bare finnes som bruk (229 sider har ingen hovedgård) og Finnmark. Siden lenker da til et Rygh-søk på de fire første bokstavene. Neste forbedring: prøv eldre skrivemåter automatisk (backlogg).
9. Navn som bare har bruk (ingen hovedgård) får merknaden «Bare mindre bruk».

### Gårdssider
- Bare hovedgårder (Gard/Navnegard, hovednavn, aktiv) der etternavnet finnes på høyst tre hovedgårder i hele landet (`src/gardsider.mjs`). Da er koblingen tettest, og siden får eget innhold: naboer, natur og nærmeste kirke innen 3 km (stedsnavn-API `/punkt`). Gårder med vanlige navn (Berg, Haugen) får bare plass på navnesiden og kartet.
- Sogn/prestegjeld er **ikke** fastslått (ingen åpen kilde vi har koblet). Siden viser nærmeste kirke som et hint og sier tydelig at sognet må sjekkes i kildene.

### Veiviseren «Finn familiens gård»
- `/finn-garden/` og `/en/farm-finder/`, `noindex`, ikke i sitemap. Alt regnes ut i nettleseren; delbar lenke har bare `n` (etternavn), `k`/`f`/`p` (kommune, fylke eller punkt) og `t` (tiår).
- Poengmodellen står på siden og i `SIGNALER` i `site/js/finner.js`. Kommunenes «midtpunkt» er snittet av gårdene vi kjenner i kommunen (omtrentlig).

## Lansering på slektsnavn.no (når eieren har kjøpt domenet)
Eieren gjør punkt 1–3, Claude gjør resten.
1. **Kjøp** `slektsnavn.no` hos Domeneshop (portal.domene.shop), på eierens selskap.
2. **DNS hos Domeneshop** for `slektsnavn.no`: A-oppføringer `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (valgfritt AAAA `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`) og `www` CNAME `neimenhalao.github.io.`
3. **GoatCounter:** opprett nettstedet `slektsnavn` (gir `slektsnavn.goatcounter.com`). **Google Search Console:** domeneegenskap `slektsnavn.no` – legg inn TXT-oppføringen Google viser, i Domeneshop. Gjerne også Bing Webmaster Tools (import fra Search Console).
4. Claude (PowerShell): `gh api -X PUT repos/neimenhalao/slektsnavn/pages -f cname=slektsnavn.no`. Vent til sertifikatet er klart (`gh api repos/neimenhalao/slektsnavn/pages` viser `https_certificate.state: approved`), så `gh api -X PUT repos/neimenhalao/slektsnavn/pages -F https_enforced=true`.
5. Claude: `gh variable set SITE_DOMAIN --body slektsnavn.no -R neimenhalao/slektsnavn`, `gh variable set GOATCOUNTER --body slektsnavn -R neimenhalao/slektsnavn`, `gh variable delete NOINDEX -R neimenhalao/slektsnavn`, så `gh workflow run deploy.yml -R neimenhalao/slektsnavn`.
6. Claude: sjekk at https://slektsnavn.no svarer (merk: Umbrella på kontornettet kan blokkere et helt nytt domene de første dagene; sjekk da fra GitHub Actions eller mobilnett), at `robots.txt` tillater alt og peker til sitemap, at kanoniske adresser og hreflang er `https://slektsnavn.no/...`, at `/en/` finnes, og at veiviseren laster `/data/g/*.json`. Kjør IndexNow én gang for alle: `$env:SITE_DOMAIN="slektsnavn.no"; node tools/build.mjs; node tools/indexnow.mjs alle`.
7. Claude: send inn `https://slektsnavn.no/sitemap.xml` i Search Console (via eierens innloggede Chrome) og be om indeksering av forsiden, `/en/`, veiledningen på begge språk og de 10 vanligste navnene.
8. Oppdater «Status» her og `PORTEFOLJE.md`.

## Daglig økt
Kort runde. Maks 1–2 vekstpunkter per dag; test før publisering.
1. **Les** dette dokumentet (Status og Backlogg) og siste fil i `rapporter/` hvis den finnes.
2. **Helse:** `gh run list -R neimenhalao/slektsnavn --limit 3` (siste kjøring grønn). Nettstedet svarer (PowerShell: `Invoke-WebRequest https://neimenhalao.github.io/slektsnavn/ -UseBasicParsing`, eller eget domene). Sjekk at én navneside og `/sok.json` svarer.
3. **Feilmeldinger:** `gh issue list -R neimenhalao/slektsnavn`. En meldt feil i koblingen (feil opphav, manglende gård) går foran alt: sjekk i stedsnavnregisteret og Rygh, rett i `src/opphav.mjs` eller `src/norm.mjs`, `node tools/kobl.mjs`, test, publiser, svar i saken og lukk den.
4. **Tall** (når GoatCounter og Search Console er koblet): sidevisninger i går, siste 7 dager og hittil i måneden; andel `/en/`; veiviserbruk; klikk på «Skriv ut»; Search Console: klikk, visninger, posisjon, søkeord på posisjon 11–20. Bare les.
5. **Vekst:** gjør det øverste uferdige punktet i backloggen. Test, se siden på mobil i Browser-panelet, commit med «Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>», push.
6. **Logg:** skriv `rapporter/ÅÅÅÅ-MM-DD.md`, oppdater Status og Backlogg, commit og push.
7. **Til COO-rapporten (kl. 16):** én til tre linjer: tall, hva som ble gjort, eventuelt hva eieren må gjøre (bare betaling, innlogging, DNS).

## Backlogg (vekst, i prioritert rekkefølge)
1. **Delingsbilde (og:image)** per navn: kart over gårdene som PNG, laget i bygget. Øker klikk fra Facebook-grupper.
2. **Sogn og prestegjeld for gårdene** fra en åpen kilde (f.eks. Kartverkets/Geonorges kirkesogn-data hvis lisensen er åpen, eller matrikkelens gårdsnummer). Gir bedre gårdssider og veiviser.
3. **Historisk utbredelse fra folketellingene 1801/1865/1910 som nytt signal i veiviseren** (`SIGNALER` i `site/js/finner.js`) og «hvor bodde de som het X i 1865?» på navnesidene. **Ikke start før lisensen for folketellingsdataene (Digitalarkivet/Histreg) er avklart.**
4. **Flere gårdssider:** vurder grensen i `src/gardsider.mjs` (nå høyst tre hovedgårder per navn) når Search Console viser om gårdssidene får visninger.
5. **Rygh-kontroll med eldre skrivemåter** (e→ei, -seth→-set, nor→nord) for de 524 navnene uten treff.
6. **Kjente amerikanske skrivemåter** (Hoagland, Rockne o.l.) fra en åpen kilde, i stedet for bare bokstavreglene.
7. **Navn under 200 bærere:** SSB publiserer ikke disse åpent. Vurder om gårdsnavn uten SSB-tall kan få sider senere (bare med reelt innhold).
8. **Engelsk innhold for norskamerikanere:** egen side «Norwegian surnames in America» (Olson/Olsen, farm names, Ellis Island) og om bygdelag i USA. Krever eierens ja før kontakt med bygdelag.
9. **Utskrift som PDF-plakat** (forarbeid til print-on-demand, se `KOMMERSIALISERING.md`).

## Stoppregel og måling
- **Måling etter 8–12 uker live** (fra domenet er koblet og indeksert): Search Console-visninger, klikk og antall indekserte sider (norsk og engelsk hver for seg), GoatCounter-sidevisninger, andel fra USA og sider per besøk.
  - **Fortsett med full kraft** hvis visningene stiger uke for uke og over 30 % av navnesidene er indeksert.
  - **Juster** hvis Google indekserer under 20 % av sidene etter 12 uker: kutt sider med lite innhold (`noindex` på navn med bare bruk og på kommunesider med færre enn 10 navn), og styrk de beste.
  - **Stopp nye funksjoner** hvis det etter 12 uker er under 500 klikk/mnd og ingen stigende trend. Hold dataene oppdatert én gang i året.
- Følger ellers COO.md: etter 90 dager live med under 3 000 visninger/mnd **og** ingen stigende trend i Search Console → stopp videre arbeid, la siden stå. Etter 6 måneder under 10 000/mnd → vurder å legge ned eller slå sammen.

## Status
- **2026-12-01: Forhåndsvisning publisert på https://neimenhalao.github.io/slektsnavn/ (NOINDEX).** Per språk: 2 237 navnesider (2 374 SSB-navn, noen skrivemåter samlet), 2 012 gårdssider, 35 navneleddsider, 345 kommunesider, oversikter (alle navn, navneledd, kommuner, gårder), veiledning, kilder, om og veiviser (noindex). Til sammen ca. 9 300 indekserbare sider på norsk og engelsk. 43 230 gårder og bruk på navnekartene. 1 043 navnesider har kjente avdøde personer fra Wikidata. 7 datatester grønne.
- Søkeindeksen dekker alle 3 706 SSB-navn; navn uten side (239 farsnavn, 1 037 uten gård, 53 utelatt, 3 doble) får en forklaring i søket.
- **Venter på:** eieren kjøper `slektsnavn.no`, DNS, GoatCounter og Search Console (se «Lansering»).
