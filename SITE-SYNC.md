# GH-600-site synchroniseren

Deze workspace bevat vier Copilot-agents, vier skills en de prompt `/site-sync`.
De stroom downloadt eerst een afzonderlijke kopie, vergelijkt die met de lokale
site en laat de integrator veranderingen zorgvuldig samenvoegen. Een verifier
controleert het resultaat; de orchestrator herhaalt dit maximaal drie keer.
Een onbekende basis of conflict leidt nooit tot blind overschrijven.

## Starten

1. Open deze map als workspace in VS Code en gebruik een Copilot-chat met
   ondersteuning voor custom agents, subagents en workspace skills.
2. Installeer de vastgelegde dependencies met `npm ci` als ze ontbreken.
3. Kies `site-orchestrator` en voer `/site-sync` uit. Controleer dat de drie
   gespecialiseerde subagents daadwerkelijk worden aangeroepen.

Handmatig: `npm run site:download`, kopieer de getoonde run-id en voer
`npm run site:compare -- <run-id>` uit. Het downloadscript wijzigt de bestaande
website niet. De ruwe bestanden, lokaal herschreven kopie en manifest staan in
`.site-sync/runs/<run-id>/`. De vergelijking staat in de run en in
`.site-sync/local-changes.json`. De integrator houdt de inhoudelijke lijst bij
in `SITE-LOCAL-CHANGES.md`.

De eerste vergelijking heeft geen historische basis en noemt bestaande
bestanden `onbekende-basis`; dat betekent niet automatisch een bronwijziging.
Na volledige integratie en geslaagde verificatie legt
`npm run site:compare -- --accept <run-id>` de basis vast en vervangt daarmee
de vorige basis. Het commando voert eerst de regressietests uit en weigert de
basis bij fouten. De run met die basis moet bewaard blijven voor de volgende
driewegvergelijking. Een gedeeltelijke of mislukte integratie mag niet worden
geaccepteerd. `.site-sync` en `node_modules` staan in `.gitignore`.

## Grenzen

Er worden alleen toegestane GH-600-pagina's, de twee naslagpagina's en hun
toegestane assets gedownload. Google Fonts en Tailwind zijn toegestane
asset-hosts; andere externe websites blijven externe links. Dynamische URLs,
HTML in JavaScript-strings en niet-toegestane hosts vereisen handmatige
controle. De site kan externe diensten bevatten: dien geen formulieren in en
stuur geen persoonsgegevens tijdens tests.

Drie `docs`-bestanden zijn uitgesloten omdat de server HTTP 403 gaf:
`Trainersnotities.md`, `Eindcheck.md` en `Fallbacks.md`. Hun links blijven
online en ze staan als `skipped` in het manifest. Bij een nieuwe 401/403
stopt de download; vraag de gebruiker om een goedgekeurde vervolgstap en
probeer geen andere toegangsroute.

Test de tooling met `npm run site:test` en de gedownloade kopie met
`npm run site:verify -- <run-id>`. Offline werking en behoud van
websitegedrag moeten voor elke integratie afzonderlijk worden gecontroleerd.
De integrator en verifier gebruiken `SITE-LOCAL-CHANGES.md` als verplicht
overzicht van te behouden aanpassingen. Testfouten moeten vóór acceptatie worden
hersteld; succesvolle tests vervangen geen inhoudelijke vergelijking.
