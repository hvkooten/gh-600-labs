# Te behouden lokale aanpassingen

Dit is het behoudscontract voor de site-update. De integrator vergelijkt elk
relevant onderdeel met de nieuwe bron en behoudt het lokale gedrag; de verifier
controleert het resultaat vóór acceptatie. Bij een conflict of ontbrekend
bewijs: niet blind overschrijven of de nieuwe basis accepteren.

De eerste download is nog **geen historische basis**. Niet alle verschillen met
de bron zijn inhoudelijk beoordeeld. De actuele vergelijking en hashes staan in
`.site-sync/local-changes.json`; dit document beschrijft de bekende aanpassingen.

## Vinkjes en voortgang

- **Bestanden:** `lab-0.html` t/m `lab-7.html`, `lab-aw.html`, `lab-mcp.html`,
  `lab-sf.html`, `lab-files/js/app.js` en `lab-files/css/styles.css`.
- **Te behouden:** de knop onderaan elk van deze labs zet alle stappen van de
  huidige pagina op voltooid. Opnieuw klikken wist ze. Iedere stap heeft één
  checkbox, krijgt of verliest `is-done`, en de menustatus en voortgang worden
  bijgewerkt. Dit moet ook werken als de HTML al een checkbox bevat.
- **Opslag:** stapstatus blijft in `localStorage` onder `gh600-lab-v1` staan na
  herladen. Een individuele checkbox moet de status en het menu eveneens
  bijwerken. Andere pagina's mogen niet door de knop worden gewist.
- **Controle:** `npm run site:test` test alle elf pagina's: aanvinken,
  herladen, terugzetten, opslag, één checkbox per stap en menustatus voor
  lab 0–7. De groene CSS-opmaak moet daarnaast visueel behouden blijven.

## Lab 4: evaluatietabel

- **Bestanden:** `lab-4.html`, `lab-files/js/app.js` en
  `lab-files/css/styles.css`.
- **Te behouden:** bewijsvelden zijn invulbaar; klikken op een statuscel
  wisselt tussen leeg, vink en kruis. De knop zet de statuscellen op vink of
  wist ze weer.
- **Huidige beperking:** bewijs en celstatus worden niet blijvend opgeslagen.
  Een update mag geen blijvende opslag claimen zonder die te implementeren en
  te testen.
- **Controle:** de regressietest vult bewijs in, doorloopt alle drie de
  statussen en test de knop. Controleer ook de zichtbare kleuren.

## Lokale navigatie en bestanden

- **Bestanden:** `lab-files/js/app.js`, `index.html`,
  `gh600-lab-guide.html`, de labpagina's en beide
  `github-copilot-customization*.html`-pagina's.
- **Te behouden:** het dynamische menu verwijst naar de frontend- en
  backend-naslagpagina in de werkspaceroot, niet naar een aparte
  `github-copilot`-map. Behoud ook lokale CSS-, JS- en afbeeldingspaden in
  `lab-files` en de onderlinge navigatie van de naslagpagina's.
- **Lokale assetpaden:** de bron-HTML in run
  `2026-12-08T09-48-02-202Z-20644` verwijst naar de gedeelde bestanden
  `lab~0aa9c79ae269.js` en `lab~f9ef53b1210e.css`. De lokale lab-HTML verwijst
  hiervoor naar `./lab-files/js/app.js` en `./lab-files/css/styles.css`.
  Behoud deze paden zodat de pagina's de lokaal onderhouden JavaScript- en
  CSS-bestanden gebruiken; neem de gehashte bronbestanden niet over als aparte
  lokale assets.
- **Bewijs/status:** de bronverwijzingen staan in de gedownloade HTML en de
  runmanifest; de lokale verwijzingen staan in de labpagina's. Deze afwijking
  is gedocumenteerd, niet als bronwijziging geïntegreerd of onafhankelijk
  geverifieerd.
- **Controle:** de regressietest controleert beide dynamische menu-links en
  hun doelbestanden. Controleer daarnaast de overige links en assets, ook in
  de browser.

## Toegang en tekst

- **Bestand:** `lab-files/js/app.js`.
- **Te behouden:** de lokale gegevens-overlay is uitgeschakeld; een update mag
  niet ongemerkt een formulier activeren dat persoonsgegevens verzamelt of
  verstuurt.
- **Bestanden:** beide `github-copilot-customization*.html`-pagina's en andere
  lokaal herstelde HTML-pagina's.
- **Te behouden:** leesbare UTF-8-tekens, inclusief zichtbare tekst en
  voorbeelden; geen terugkeer van eerder herstelde codering zoals `â...`.
- **Controle:** de regressietest controleert dat de gegevens-overlay niet
  verschijnt. Controleer Unicode en mogelijke netwerkacties ook handmatig.

## Overige lokale bestanden en open beoordeling

- `GH-600 Agent Lab.html` is een extra lokale pagina zonder ontdekte
  bijbehorende bron-URL. Behouden; niet automatisch verwijderen.
- De inhoudelijke verschillen in de labs en `lab-files/css/styles.css` zijn
  nog niet volledig beoordeeld. Nieuwe of ontbrekende bronbestanden staan in
  de vergelijking; niet automatisch verwijderen of als geïntegreerd markeren.
- Vul na iedere integratie dit document aan met nieuwe lokale aanpassingen,
  betrokken bestanden, reden, controle en eventuele beperkingen.

## Run 2026-12-08T12-18-22-408Z-1444: voortijdig gestopt

- **Status:** geen sitebestanden geïntegreerd en geen basis geaccepteerd. De
  vergelijking heeft geen historische basis. De volledige inhoudelijke
  vergelijking en de onafhankelijke verificatie zijn nog niet uitgevoerd.
- **Blokkade `app/index.html`, `app/lab-start.js`, `app/app.js` en
  `app/code/api.js`:** de nieuwe app bevat formulieren. Het bronbestand
  `raw/origin/online-leeromgeving/gh-600-lab/app/lab-start~12762fd7eba2.js`
  importeert dynamisch `./code/api.js` en `./app.js`; beide ontbreken in de
  run en het manifest. Daardoor zijn de werking en eventuele gegevensstromen
  niet volledig te beoordelen en zou de app niet werken. Deze app en zijn
  stylesheets zijn niet overgenomen. Vraag om een volledige, goedgekeurde
  bron voor de ontbrekende modules voordat dit wordt voortgezet.
- **`lab-files/js/app.js`:** de bron verschilt onder meer in menu,
  stapcheckboxes, lab-6-voortgang en gegevens-overlay. De bron activeert de
  lokaal uitgeschakelde overlay en mist de lokale tabel- en voltooi-knoplogica.
  De lokale versie blijft ongewijzigd; alleen na samenhangende beoordeling met
  HTML en CSS kunnen onderdelen veilig worden geïntegreerd.
- **`index.html`:** de bron heeft onder meer extra kaarten en een andere
  examenverwijzing; lokaal blijven de twee root-naslaglinks behouden. De
  bijbehorende nieuwe doelen zijn nog niet beoordeeld of overgenomen.
- **Nog te vergelijken bij onbekende basis:** `index.html`,
  `lab-files/css/styles.css`, `lab-files/js/app.js`, `lab-0.html` t/m
  `lab-7.html`, `lab-aw.html`, `lab-mcp.html`, `lab-sf.html`,
  `gh600-lab-guide.html`, `github-copilot-customization.html`,
  `github-copilot-customization-backend.html` en `examen.html`. De bestanden
  zijn niet als verwerkt aangemerkt. De twee afbeeldingen
  `lab-files/images/microsoft-skip-setup.png` en
  `lab-files/images/outlook-invitation.png` hebben volgens de vergelijking
  identieke bron- en lokale hashes.
- **Nieuwe doelen nog niet geïntegreerd:** `app/index.html`, `app/styles.css`,
  `app/lab.css`, `app/lab-start.js`, `gh600-starterkit-v1.4.zip`,
  `lab-eigenwerk.html`, `downloads/mijn-declaratie-mini-labs.zip`,
  `downloads/starterkit-mini-lab-5.zip`, `downloads/starterkit-mini-lab-6.zip`,
  `downloads/agentic-workflow-demo.zip`, `downloads/software-factory-kit.zip`,
  `01 - Mini-lab Custom Agent.html`, `02 - Mini-lab Azure DevOps MCP.html`,
  `03 - Mini-lab Persistent Memory.html`,
  `04 - Mini-lab Self-correcting Agent.html`,
  `05 - Mini-lab Agentic Software Factory.html`,
  `06 - Mini-lab Break Your Agent.html`,
  `07 - Mini-lab Spec-Driven Development.html`, `oefenexamen.html` en
  `oud-examen.html`.
- **Controle:** de actuele doelhashes kwamen overeen met de vergelijking en
  geen van de nieuwe doelen bestond al. De drie uitgesloten docs blijven
  overgeslagen. Tests en browsercontrole zijn bij deze vroege stop niet
  uitgevoerd; het behoudscontract hierboven blijft ongewijzigd van kracht.

## Run 2026-12-08T12-26-36-703Z-6032: gedeeltelijke integratie

- **Basis/status:** `comparison.json` heeft geen basis. De 17 bestaande
  tekstdoelen verschillen; de twee PNG's hebben identieke hashes. De actuele
  lokale hashes kwamen vóór deze integratie overeen met de vergelijking.
  Een bestandsdiff en een vergelijking van HTML-koppen en stapidentificaties
  zijn uitgevoerd; dit is geen volledige beoordeling van alle inhoudelijke
  verschillen. Onbeoordeelde verschillen blijven open en zijn niet als
  bovenstroomse wijzigingen aangemerkt. Geen basis geaccepteerd.
- **`index.html`:** de externe GitHub-repositorykaart uit de bron is
  toegevoegd. De lokale indeling, root-naslaglinks en lokale CSS/JS blijven.
  Bronkaarten voor mini-labs en examens zijn nog niet overgenomen omdat hun
  doelen en afhankelijkheden nog niet volledig beoordeeld zijn. De bestaande
  `app/`-link en starterkit- en eigenwerklinks hebben lokaal ontbrekende
  doelen; zij zijn niet nieuw in deze integratie.
- **`lab-files/js/app.js`:** voor een stap zonder `h3` wordt nu ook een `h2`
  als checkboxlabel gebruikt, zonder bestaande checkboxen te dupliceren.
  Lokaal blijven pagina-eigen voltooi-knop, opslag, lab-4-tabel, beide
  root-naslaglinks en de uitgeschakelde gegevens-overlay behouden. De
  bronoverlay verstuurt naam, e-mail en leervraag via een webhook en is niet
  geactiveerd. Bronmenu-items met ontbrekende doelen zijn niet toegevoegd.
- **`lab-files/css/styles.css`:** de lokale evaluatietabel- en knopstijlen
  blijven. De overige 188 bronregels komen overeen; er is niets overschreven.
- **`lab-0.html`:** lokale vijf stappen, checkboxen en voltooi-knop blijven;
  de bron heeft een andere opmaak en extra secties, die nog niet volledig
  inhoudelijk zijn beoordeeld.
- **`lab-1.html`, `lab-2.html`, `lab-3.html`, `lab-5.html`:** lokale
  stapstructuur, checkboxen, knop en assetpaden blijven. De bron heeft een
  andere indeling en extra zelftests/probleemoplossing; inhoudelijke
  samenvoeging is nog open.
- **`lab-4.html`:** naast de lokale stapstructuur blijven invulbaar bewijs,
  drie statusstanden en de knop behouden. Bewijs en celstatus zijn niet
  persistent. De anders ingedeelde bron en extra zelftest zijn nog open.
- **`lab-6.html`:** lokaal zijn er vijf afzonderlijke stappen en telt het
  menu er vijf; de bron heeft vier stappen en sluit `lab-6:5` uit. Niet
  combineren zonder keuze over voortgang en eventuele bestaande opslag.
- **`lab-7.html`:** lokaal zijn er zes stap-elementen inclusief verdieping;
  de bron heeft er vijf en een andere vervolgsectie. Lokale voltooiing blijft;
  inhoudelijke afstemming is open.
- **`lab-aw.html`, `lab-mcp.html`, `lab-sf.html`:** lokale stapstructuur,
  knop en paden blijven; de anders ingedeelde bron bevat extra zelftests en
  probleemoplossing. Inhoudelijke afstemming blijft open.
- **`gh600-lab-guide.html`:** lokale navigatie naar beide naslagpagina's in
  de root blijft. De extra externe repositorylink in de bron is op de
  startpagina toegevoegd; de gids zelf is niet gewijzigd.
- **`github-copilot-customization.html` en
  `github-copilot-customization-backend.html`:** lokale rootnavigatie en
  herstelde UTF-8 blijven. De verschillen zijn omvangrijk en nog niet volledig
  inhoudelijk beoordeeld; geen bronvervanging.
- **`lab-files/images/microsoft-skip-setup.png` en
  `lab-files/images/outlook-invitation.png`:** bron- en lokale hashes gelijk;
  behouden. **`examen.html` en `GH-600 Agent Lab.html`:** alleen lokaal
  volgens deze vergelijking; behouden, geen automatische verwijdering.
- **Nieuwe doelen/conflicten:** `app/index.html`, `app/styles.css`,
  `app/lab.css` en `app/lab-start.js` zijn niet overgenomen: dynamische
  imports `app/code/api.js` en `app/app.js` ontbreken, zodat werking en
  gegevensstromen van de formulieren niet volledig te beoordelen zijn. De
  zes ZIP-bestanden zijn op inhoudsopgave bekeken maar niet op alle code en
  gegevensstromen; geen daarvan is overgenomen. Ook `labstijl.css`,
  `lab-eigenwerk.html`, de zeven `01`–`07` mini-labpagina's,
  `oefenexamen.html` en `oud-examen.html` zijn nog niet volledig beoordeeld
  of geïntegreerd. Het eigenwerkblad gebruikt bron-JS/CSS en de gegevenspoort;
  het oude examen verwijst naar bron-assets en de gegevenspoort. De mini-labs
  verwijzen naar ZIP's en uitgesloten docs. Externe doclinks moeten online
  blijven als die pagina's later worden geïntegreerd.
- **Controle:** `npm run site:test`: 20 geslaagd. `npm run site:verify --
  2026-12-08T12-26-36-703Z-6032`: 296 verwijzingen, nul fouten, drie
  uitgesloten documenten en 21 externe verwijzingen; dit controleert de
  downloadkopie, niet de lokale integratie. `git diff --check` slaagt. De
  onafhankelijke browser- en integratiecontrole is daarna uitgevoerd; zie
  **Gerichte nacontrole na verifiermelding**. De volledige beoordeling van
  onbekende bronverschillen, alle dynamische URL's en volledig offline gebruik
  blijft open. Geen persoonsgegevens verstuurd.

### Gerichte nacontrole na verifiermelding

- **Integratiestatus:** volgens de aangeleverde verifiermelding is geen
  regressie gevonden in de wijzigingen aan `index.html` en
  `lab-files/js/app.js`; genoemde kapotte doelen/assets bestonden al vóór de
  integratie. De gerichte nacontrole vond evenmin een concrete integratiefout.
  Correctie van de geïntegreerde code was niet nodig; geen code of app
  aangepast en geen basis geaccepteerd. Dit is geen goedkeuring van de
  onvolledig verwerkte run.
- **Pre-existente open issues:** de verifier heeft de volgende ontbrekende
  lokale doelen met HTTP 404 vastgesteld. Ze bestonden al vóór deze integratie
  en zijn niet door de integratie gewijzigd:

  | Bestand | Ontbrekend doel |
  | --- | --- |
  | `index.html` | `app/index.html` via `app/` |
  | `index.html`, `gh600-lab-guide.html` | `gh600-starterkit-v1.4.zip` |
  | `index.html` | `lab-eigenwerk.html` |
  | `index.html`, `lab-3.html`, `gh600-lab-guide.html` | `../../favicon.ico` |
  | `GH-600 Agent Lab.html` | `./GH-600 Agent lab-files/css2`, `./GH-600 Agent lab-files/lab.css`, `./GH-600 Agent lab-files/lab.js.downloaden` |

  `lab-files/css/fonts.css` verwijst bovendien naar online Google Fonts;
  volledige offline weergave van deze fonts is niet bevestigd.
- **Gericht gecontroleerd:** de externe repositorykaart heeft de bedoelde
  HTTPS-link met `noopener`. In jsdom werken checkboxlabels met `h3`, `h2`,
  beide (voorrang `h3`) en geen kop; een bestaande checkbox blijft enkelvoudig
  en de stapstatus wordt opgeslagen. `npm run site:test` slaagt opnieuw met
  20 tests. `npm run site:verify -- 2026-12-08T12-26-36-703Z-6032`
  controleert alleen de downloadkopie: 296 lokale verwijzingen, nul fouten,
  drie uitgesloten docs en 21 externe verwijzingen. In Chrome via lokale HTTP
  met externe verzoeken geblokkeerd zijn alle elf labs, lokale navigatie,
  mobiele menu's, beide naslagpagina's en lab-4-statuskleuren getest. De
  ontbrekende doelen hierboven gaven 404; de nieuwe repositorykaart gaf HTTP
  200. De app.js-checkboxfallback is getest zonder regressie. Unicode,
  JavaScript/CSS/HTML-syntaxis en lokale fragmentlinks zijn gecontroleerd.
- **Niet volledig gecontroleerd:** alle dynamische URL's, externe
  beschikbaarheid, volledig offline gebruik, iedere pagina visueel en alle
  inhoudelijke verschillen zijn niet volledig beoordeeld. De browsercontrole
  blokkeerde extern verkeer, maar was geen volledige offline test. Er zijn
  geen formulieren ingediend of persoonsgegevens verstuurd. De assets-mapping
  naar `./lab-files/js/app.js` en `./lab-files/css/styles.css` blijft
  ongewijzigd.
- **Blokkades blijven:** `app/code/api.js` en `app/app.js` ontbreken in de
  gedownloade app; zonder complete bron zijn de formulieren en gegevensstromen
  niet veilig te beoordelen. De 17 afwijkende onbekende-basis-tekstdoelen en
  de nog niet geïntegreerde nieuwe doelen hierboven zijn niet volledig
  inhoudelijk verwerkt. De twee identieke PNG's en beide lokaal-only pagina's
  blijven behouden. De onbekende basis en open conflicten verhinderen
  basisacceptatie.
