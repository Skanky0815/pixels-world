# Sara · Spielanimationen

Sara bleibt mit Brille, Pferdeschwanz, dunklem Hoodie, Jeans und Stiefeln
wiedererkennbar. Sie ist 240 Spielpixel hoch; Pixel bleibt 60 hoch und reicht
ungefähr bis zum Knie. Maßstab, Palette und Anker folgen dem verbindlichen
[Grafikstandard](../visual-standard.md).

## Aktueller Spielstand

Die [erweiterten Atlanten](inbetweens-v1/README.md) enthalten Idle, acht Laufposen,
Reaktionen sowie Kopfstreicheln, Bauchkraulen und Sauerbleiben. Idle und die vier
angefragten Reaktions-/Abschlussabläufe haben jeweils drei zusätzliche echte
Zeichnungen. Quellen, vollständige Prompts und Exportregeln sind in der Familie
dokumentiert; Export: `node tools/assets/prepare-sara-inbetweens.mjs`.

Die [vier Lichtschalterposen](switch-v1/README.md) ergänzen den Eintritt: Sara hält
am Schalter, greift hin, drückt und nimmt den Arm zurück. Sie bleiben unverändert.

Reaktionen laufen einmalig und halten ihre Endpose auch während der folgenden
Charmephase. Der endgültige Erfolg startet Kopf- oder Bauchstreicheln passend zu
Pixels tatsächlicher Haltung; Misserfolg startet Sauerbleiben. Fußanker und
Kontaktabstände sind unabhängig von Punkten, Kollisionen und Dialogauswahl.
Pause und reduzierte Bewegung bleiben über die bestehenden Spieladapter geregelt.

## Vorschau

`/animation-compare.html` zeigt die aktuellen Produktionsgrafiken mit Idle-Referenz,
Spiegelung, Größenwahl, Pause und Einzelschritt. Die gemeinsame Ansicht zeigt
Charme mit auswählbarer Sauerstufe, Kontaktposen und Ballspiel. Die eigenständige
Porträtvorschau bleibt unter `/portrait-preview.html` erreichbar.

## Quellen und frühere Exporte

[Proportionen](overhaul-proportions-v2/README.md) und
[Produktionsprompts](production-v1/generation-prompts.md) dokumentieren die
Ausgangszeichnungen. Die früheren v1-Exporte dienen als reproduzierbare Eingabe
für die erweiterten Atlanten. Das Spiel lädt die aktuellen Erweiterungen.

`reference-v4/`, `animation-v1/` und `ending-v1/` bewahren frühere Figurenstände mit
[Animationsprompts](animation-v1/generation-prompts-v1.md) und
[Abschlussprompts](ending-v1/generation-prompts-v1.md). Diese kleinen alten
Sprite-Sheets sind keine Laufzeitgrafiken mehr.
