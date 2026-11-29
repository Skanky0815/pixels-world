# Team-Porträts der Landingpage

Die Landingpage verwendet die [gemeinsamen feinen UI-Master](../ui/visual-overhaul-v1/README.md)
für Rico, Sara und Pixel. Neutrale Sara und Pixel werden mit dem Spiel geteilt;
Rico erhält dieselbe feine Pixel-Art und behält seine freigegebene Identität,
aschblonde Haarfarbe, grauen Seiten und Silbersträhne. Alle neuen Quellen und
Prompts liegen bei der UI-Familie. `node tools/assets/prepare-overhaul-ui.mjs`
erzeugt die aktuellen 256×256-Laufzeitdateien.

Die frühere Familie hier ist historische Referenz: `portraits-v1.json` enthält
ihre Originalprompts und den damaligen 128×128-Exportvertrag. Ihre unveränderten
Generatorquellen und freigegebenen Ansichten bleiben als Referenz erhalten; die
aktuelle Landingpage lädt die gemeinsamen neuen Dateien. Pixel wird dort weiterhin
per CSS zu Sara gespiegelt. Ricos ursprüngliche Vorlage war sein öffentlicher
GitHub-Avatar; es werden keine privaten Bildquellen benötigt.
