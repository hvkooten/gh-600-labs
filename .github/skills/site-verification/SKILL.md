---
name: site-verification
description: Verifieer lokale site-updates, bronverschillen, offline afhankelijkheden en bestaande functionaliteit.
---

# Onafhankelijk verifiëren

- Controleer manifest, vergelijking en de lijst van lokale afwijkingen. Elke
  gewijzigde of nieuwe bron moet zijn verwerkt of expliciet geblokkeerd. Nieuwe
  upstream-doelen horen standaard in de repo; controleer dat ieder doel is
  toegevoegd of met reden en deblokkade-opties in de blockerlijst staat.
  Controleer dat eerdere lokale functies niet zijn overschreven. Voor ZIP's
  zonder bekende veiligheids-/privacyblocker: verifieer alleen aanwezigheid en
  hash-overeenkomst met de ruwe runbron. Controleer bij bekende blockers dat
  deze niet zijn toegevoegd en de opties zijn vastgelegd. Open, vergelijk, pak
  of voer ZIP-inhoud niet uit.
- Voer `npm run site:prepare:check`, `npm run site:test` en
  `npm run site:verify -- <run-id>` uit. Controleer het presentatiecontract in
  `SITE-SYNC.md`: drie CSS-bestanden in de CSS-map, geen inline CSS, uniforme
  PNG-favicon, behouden bronklassen, vier bewaarde stijlkeuzes en de officiële
  bruine indeling. Controleer checklistopslag en alles aanvinken/wissen,
  inclusief labgidsnotities en ongewijzigde examenvergrendeling. Het
  laatste controleert de downloadkopie, niet de geïntegreerde website.
  `site:test` controleert de lokale afwijkingen op alle bestaande labpagina's,
  inclusief aanvinken, herladen, wissen en menustatus. De tests zijn verplicht:
  een mislukte of ontbrekende test blokkeert acceptatie van de basis.
  Controleer bestands- en fragmentlinks in HTML,
  CSS en dynamisch gegenereerde menu's, ook vanaf geneste pagina's.
- Test waar mogelijk de site via een lokale HTTP-server in de browser:
  navigatie naar beide naslagpagina's, stylesheet en scripts, voortgang,
  herladen en de lab-4-evaluatietabel. Stuur geen formulieren of persoonsgegevens.
- Test met uitgeschakeld netwerk waar mogelijk. Meld alle nog online benodigde
  resources, de bewust overgeslagen documenten en eventuele ontbrekende assets.
  Controleer UTF-8 op foutieve tekens.
- Geef concrete bevindingen en bewijs terug; meld beperkingen. Keur niet goed
  wanneer bestanden ontbreken, tests falen, conflicten openstaan of checks
  niet konden worden uitgevoerd.
