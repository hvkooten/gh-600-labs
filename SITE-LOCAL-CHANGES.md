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
