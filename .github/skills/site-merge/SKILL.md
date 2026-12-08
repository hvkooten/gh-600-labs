---
name: site-merge
description: Integreer bovenstroomse sitewijzigingen zorgvuldig en houd lokale afwijkingen afzonderlijk bij.
---

# Sitewijzigingen integreren

1. Lees `comparison.json`, het manifest en de lijst
   `SITE-LOCAL-CHANGES.md`. Ruwe bronbestanden staan onder `raw`, de
   herschreven kopie onder `site`; de vergelijking noemt de doelbestanden.
   Behandel de lijst als verplicht behoudscontract: controleer ieder item en
   neem samenhangende HTML, CSS en JavaScript samen mee in de beoordeling.
2. Voeg nieuwe upstream-doelbestanden standaard aan de repo toe; voor een
   nieuw doel is geen historische basis nodig. Controleer eerst inhoud,
   afhankelijkheden, veiligheid en bestemming. Pas relatieve paden,
   stylesheet-/scriptverwijzingen en navigatie aan de lokale structuur aan.
   Gebruik bestaande gedeelde assets zoals `lab-files/js/app.js` en
   `lab-files/css/styles.css` in plaats van upstream-hashbestanden te kopiëren.
   ZIP-bestanden zijn een expliciete uitzondering: als er geen reeds
   vastgestelde concrete veiligheids- of privacyblokkade is, kopieer de ruwe
   runbron rechtstreeks naar het doel en overschrijf een bestaand doel zonder
   inhoudelijke vergelijking. Pak ZIP's niet uit, open of voer ze niet uit;
   controleer alleen bronpad en hash. Verwijder een reeds vastgestelde blocker
   niet op basis van deze kopieerregel; registreer de aanbevolen veilige
   deblokkade-opties. Voeg een ander doel niet toe als een concrete
   veiligheids-, privacy-, ontbrekende-afhankelijkheids- of
   bestemmingsblokkade dit onwerkbaar maakt; registreer het dan als blocker.
3. Bij `onbekende-basis`: er is geen betrouwbare eerdere bronversie. Vergelijk
   bron en lokale versie inhoudelijk, documenteer lokale afwijkingen en behoud
   die. Verwerk alleen wijzigingen waarvan bedoeling en veiligheid duidelijk
   zijn; meld de rest als conflict. Gebruik geen bulkvervanging.
4. Bij een bestaande basis: vergelijk de oude ruwe bron in de bijbehorende run
   met de nieuwe ruwe bron en de actuele lokale versie. Pas alleen de
   bovenstroomse wijziging toe. Bij `beide-gewijzigd` is handmatige
   drie-wegbeoordeling verplicht. `niet-meer-ontdekt` bewijst geen verwijdering:
   verwijder geen lokaal bestand automatisch.
5. Zet verwijzingen om naar de bestaande lokale structuur, inclusief menu's
   die uit `lab-files/js/app.js` worden opgebouwd. Houd externe diensten,
   formulieren en privacy-effecten expliciet; stuur nooit persoonsgegevens.
   Breng benodigde assets alleen over na inspectie en pas alle bijbehorende
   verwijzingen aan. Laat externe navigatie buiten scope online.
6. Volg het presentatiecontract in `SITE-SYNC.md`. Behoud de gegenereerde
   `lab-files/css/styles.css` met bronrecords; overschrijf deze nooit met een
   upstream-stylesheet. Behoud `fonts.css`, `themes.css`, `presentation.js`
   en de lokale appfuncties. Lokaliseer assetverwijzingen en voer na HTML-merge
   `npm run site:prepare` en `npm run site:prepare:check` uit.
   Importeer beoordeelde gedeelde bron-CSS expliciet met
   `npm run site:prepare -- --source-css "logisch/pad.css=goedgekeurd/bestand.css"`.
   Controleer de bruine bronklassen, vier stijlen, favicon en checkboxen.
7. Houd `SITE-LOCAL-CHANGES.md` bij met per bestand de lokale afwijking,
   reden, bewijs en status. Voeg een blockerlijst toe met per issue eerst de
   aanbevolen deblokkade-optie, daarna alternatieven, benodigde goedkeuring en
   gevolgen. Elk nieuw doel moet zijn toegevoegd of daar expliciet staan. Het
   gegenereerde `local-changes.json` bevat hashstatussen, niet de semantische
   beschrijving.
8. Laat de verifier controleren. Alleen na volledige verwerking, geen
   onopgeloste conflicten en een geslaagde verificatie mag je op verzoek van de
   orchestrator `npm run site:compare -- --accept <run-id>` uitvoeren. Dit
   commando voert ook de regressietests uit en weigert een basis bij fouten.
