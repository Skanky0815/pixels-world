# Dialogporträts

Die aktuelle Produktion verwendet die [gemeinsamen feinen UI-Master](../ui/visual-overhaul-v1/README.md)
mit 256×256-Laufzeitbildern. Sara besitzt ruhige, überraschte, genervte und
freundliche Mimik; Pixel seine neugierige neutrale Ansicht. Spiel und Landingpage
teilen die neutralen Porträts. Alle fünf bestehenden Dialog-IDs bleiben erhalten.

`/portrait-preview.html` zeigt die aktuellen Porträts und Dialoglayouts für Desktop
und Handy, mehrere Größen, DE/EN, längere Texte und den Fallback ohne Porträt.
`node tools/assets/prepare-overhaul-ui.mjs` erzeugt die aktuellen Dateien.

Sara wird in Galerie und Dialogprobe per CSS horizontal gespiegelt, sodass sie
nach rechts zum Dialogtext schaut. Im Spiel übernimmt Phaser dieselbe Spiegelung;
auf Touch-Geräten die mobile DOM-Ansicht. Fehlende Phaser-Texturen geben die
Textbreite frei; mobile Bildfehler blenden nur das dekorative Bild aus.

`game/play/domain/dialogue-portrait.ts` ordnet die Phasen zu: Sara kommt neutral
herein, reagiert bei höherem Chaos überrascht und spricht anschließend genervt.
Pixel begleitet die Charme-Eingaben, Sara antwortet auf Feedback und im Ergebnis.
Erfolgreiche Versöhnung zeigt ihre freundliche Ansicht. Der URL-Katalog bleibt
`game/play/assets/dialogue-portraits.ts`.

Die früheren groben v1-Laufzeitexports sind entfernt. Ihre unveränderten
Originalentwürfe unter `sources/` und `draft-v1.json` bleiben als historische
Quellen-/Promptdokumentation erhalten; sie werden nicht als aktuelle Laufzeitbilder
verwendet. Die neuen Originale und vollständigen Prompts liegen beim UI-Master.
