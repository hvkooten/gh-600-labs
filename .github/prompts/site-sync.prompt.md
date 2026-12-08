---
name: site-sync
description: Werk de lokale GH-600-website bij via een gecontroleerde agentlus.
agent: site-orchestrator
---

Start de GH-600-site-update met de skill `site-orchestration`. Download eerst
naar een aparte run, vergelijk met de lokale bestanden, inventariseer en behoud
lokale aanpassingen, voeg nieuwe bronbestanden standaard toe na
veiligheids-/afhankelijkheidscontrole en werk lokale verwijzingen bij. Laat
resterende blockers met de aanbevolen deblokkade-optie eerst documenteren en
onafhankelijk controleren. Overschrijf ZIP-bestanden zonder bekende concrete
veiligheids-/privacyblocker rechtstreeks met de runbron, zonder ze te
vergelijken, openen, uitpakken of uit te voeren. Behoud bekende blockers en
noteer de aanbevolen deblokkade-optie eerst. Herhaal verbeteren en controleren
maximaal drie keer. Leg alleen na volledige verwerking en geslaagde verificatie
een nieuwe basis vast. Meld toegevoegde bestanden, blockers, uitgesloten
bronnen en niet-uitgevoerde controles.
