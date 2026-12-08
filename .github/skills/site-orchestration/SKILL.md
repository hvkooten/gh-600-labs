---
name: site-orchestration
description: Orkestreer een begrensde download-vergelijk-merge-controlelus voor de lokale GH-600-website.
---

# Site-update orkestreren

1. Vraag `site-downloader` om een nieuwe run en vergelijking. Stop als die
   mislukt, als nieuwe toegang wordt geweigerd of als de gebruiker geen toegang
   heeft goedgekeurd. De eerder geweigerde drie docs zijn bewust uitgesloten.
2. Geef run-id en vergelijking aan `site-integrator`. Vraag om selectieve
   integratie en de lijst `SITE-LOCAL-CHANGES.md`, inclusief het
   presentatiecontract uit `SITE-SYNC.md`. Laat `site:prepare` en de
   schrijfvrije `site:prepare:check` na integratie uitvoeren. Bij een onbekende
   basis is vergelijken van beide volledige versies nodig; neem niet aan dat
   verschillen automatisch bronwijzigingen zijn. Laat alle nieuwe
   upstream-doelbestanden standaard toevoegen nadat ze op inhoud, veiligheid
   en afhankelijkheden zijn gecontroleerd; pas lokale paden en verwijzingen
   aan. Overschrijf ZIP-bestanden zonder bekende concrete veiligheids- of
   privacyblocker rechtstreeks met de runbron; vergelijk, open, pak of voer de
   inhoud niet uit. Behoud bekende blockers en vraag om een veilige
   deblokkade-optie. Vereis dat elk nieuw doel is geïntegreerd of als blocker
   is vastgelegd.
   Vraag om een blockerlijst met de best voorgestelde deblokkade-optie eerst,
   gevolgd door alternatieven.
3. Geef run-id, wijzigingen en lokale afwijkingen aan `site-verifier`. Vraag om
   controle van HTML, CSS, JS, menu-links, Unicode, lokale bestanden en gedrag.
4. Laat `site-integrator` de concrete bevindingen corrigeren en roep de
   verifier opnieuw aan. Maximaal drie integratie/controle-rondes; stop eerder
   bij geen voortgang, een conflict of een veiligheidsblokkade.
5. Pas als alle ontdekte wijzigingen en conflicten zijn afgehandeld en de
   verifier is geslaagd: laat `site-integrator` de basis vastleggen met
   `npm run site:compare -- --accept <run-id>`. Deze actie vervangt de vorige
   basis en voert de regressietests uit. Bij een gedeeltelijke update of
   falende tests nooit accepteren.
6. Meld de resultaten inclusief toegevoegde doelen, blockers met gerangschikte
   deblokkade-opties, niet-gecontroleerde aspecten, online bronnen en
   uitgesloten documenten. Claim geen volledige offline werking zonder bewijs.

Geen sitegegevens naar een externe dienst sturen, geen formulieren indienen,
geen git push en geen bestanden buiten de workspace wijzigen.
