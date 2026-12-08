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
2. Bij `onbekende-basis`: er is geen betrouwbare eerdere bronversie. Vergelijk
   bron en lokale versie inhoudelijk, documenteer lokale afwijkingen en behoud
   die. Verwerk alleen wijzigingen waarvan bedoeling en veiligheid duidelijk
   zijn; meld de rest als conflict. Gebruik geen bulkvervanging.
3. Bij een bestaande basis: vergelijk de oude ruwe bron in de bijbehorende run
   met de nieuwe ruwe bron en de actuele lokale versie. Pas alleen de
   bovenstroomse wijziging toe. Bij `beide-gewijzigd` is handmatige
   drie-wegbeoordeling verplicht. `niet-meer-ontdekt` bewijst geen verwijdering:
   verwijder geen lokaal bestand automatisch.
4. Zet verwijzingen om naar de bestaande lokale structuur, inclusief menu's
   die uit `lab-files/js/app.js` worden opgebouwd. Houd externe diensten,
   formulieren en privacy-effecten expliciet; stuur nooit persoonsgegevens.
   Breng benodigde assets alleen over na inspectie en pas alle bijbehorende
   verwijzingen aan. Laat externe navigatie buiten scope online.
5. Houd `SITE-LOCAL-CHANGES.md` bij met per bestand de lokale afwijking,
   reden, bewijs en status. Het gegenereerde `local-changes.json` bevat
   hashstatussen, niet de semantische beschrijving.
6. Laat de verifier controleren. Alleen na volledige verwerking, geen
   onopgeloste conflicten en een geslaagde verificatie mag je op verzoek van de
   orchestrator `npm run site:compare -- --accept <run-id>` uitvoeren. Dit
   commando voert ook de regressietests uit en weigert een basis bij fouten.
