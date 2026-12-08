---
name: site-download
description: Download de GH-600-site en toegestane assets naar een aparte run zonder lokale bestanden te overschrijven.
---

# Download en inventarisatie

- Voer `npm run site:download` uit vanuit de workspace. De opdracht toont een
  run-map en schrijft daarin ruwe downloads, een lokaal herschreven kopie en
  `manifest.json`. Bewaar de run-id.
- Voer `npm run site:compare -- <run-id>` uit. Het resultaat is
  `comparison.json` in de run en `.site-sync/local-changes.json`.
- HTML-links binnen de GH-600-site en de twee naslagpagina's worden gevolgd;
  resources binnen de site en van Google Fonts en Tailwind worden opgehaald.
  Externe navigatie blijft online en staat in `manifest.json` onder `external`.
  CSS-URL's en statische menu- en
  moduleverwijzingen in JavaScript worden ook verwerkt.
- De drie eerder geweigerde `docs`-bestanden blijven uitgesloten en worden
  vermeld in het manifest. Bij een nieuwe HTTP 401 of 403 stopt de download;
  geen alternatieve route of herhaling zonder toestemming.
- Controleer de exitcode en `failures`. Bij fouten is de run niet geschikt als
  basis. Voer geen scripts uit die van de website afkomstig zijn.
- Meld dat dynamische JavaScript-URL's, ingesloten HTML in scripts, externe
  links en overige externe hosts niet volledig automatisch worden afgedekt.
  Laat de verifier de daadwerkelijke lokale site controleren.
