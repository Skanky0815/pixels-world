# Sara · Reaktionen und Kontaktposen

Historische Produktionsquellen. Im Spiel und in der aktuellen Vorschau wird
ausschließlich das [einheitliche neue Set](../unified-v1/README.md) geladen.

Die freigegebenen [Idle-/Laufbilder](../overhaul-proportions-v2/README.md) bleiben
unverändert. Diese Familie ergänzt zwölf neue Reaktionsposen und sechzehn
neu gezeichnete Kontakt-/Abschlussposen im selben vierköpfigen Maßstab.
Brille, grüne Augen, Pferdeschwanz mit dunklem Ansatz, Hoodie, Jeans und Boots
folgen dem [Grafikstandard](../../visual-standard.md).

## Quellen und Export

Eingebautes Imagegen; unveränderte Originale und der
[vollständige Promptsatz](generation-prompts.md) sind erhalten.
`sara-reactions-source-v1.png` enthält 3×4 Posen. Der erste Kontaktentwurf
`sara-endings-source-v1.png` bleibt als Herkunft erhalten; verwendet wird
`sara-endings-source-v2.png` mit höher neu gezeichneten Händen beim Kopfstreicheln.
Die Hände sind für Pixels Kopfhöhe vorgesehen; der tatsächliche Kontakt wird
zusätzlich über den visuellen Handabstand kalibriert. Bauchkontakt bleibt tiefer.

```sh
node tools/assets/prepare-sara-production.mjs
```

Der Export erzeugt drei Atlanten mit 320×544-Zellen, Sohlenzeile 511,
Origin (0,5; 512/544), Faktor 0,5. Jede Quelle erhält genau einen aus ihrer
stehenden Referenzpose bestimmten Maßstab für 480 Texturpixel sichtbare Höhe.
Keine individuelle Skalierung oder Verformung der Knie-/Armposen. Reaktionen
werden an den stabilen oberen Oberschenkeln ausgerichtet; Kontaktposen behalten
den gemeinsamen Zellversatz. Die letzte Quellzeile beginnt bei y=1140, damit
die vollständigen Haarsträhnen über der rechnerischen Grid-Grenze erhalten bleiben.
Alle verwendeten Quellgrenzen und Anker sind in `metadata-v1.json` dokumentiert.
Nearest Neighbor, erhaltene RGB-Werte und binäres Alpha ab 192 gelten wie bei
den freigegebenen Figuren. Die Kontaktbilder sind in zwei Acht-Frame-Atlanten
geteilt; keine Texturachse überschreitet 2048 Pixel.

## Spielvertrag

Calm/annoyed/angry besitzen eigene Animationsframes statt einer Standpose.
Kopf-/Bauchkontakt und Schmollen folgen den bestehenden Ergebnisframes,
Annäherungen; der Kopfkontakt verwendet einen rein visuellen, am neuen Handanker
kalibrierten Abstand von 70 statt 60 Spielpixeln. Der Bauchabstand bleibt 53.
Nach dem Anheben hält Sara die tiefere Kontaktpose 4 am Ohr; Pose 7 bleibt als
freie leicht angehobene Handpose im Atlas erhalten.
Spiellogik, Boden und Kollisionen ändern sich nicht.
Sara blickt beim Streicheln nach unten. Ihre Reaktionsclips wechseln Origin und
Maßstab gemeinsam mit der Textur, damit die Sohlen beim Atlaswechsel fest bleiben.
Die zusätzlichen Aufricht-/freien Standposen bleiben im Quellen-/Clipvertrag
für die Figurenprüfung erhalten; der normale Ergebnisablauf hält seine bestehende
Abschlusspose bis zum nächsten Spielschritt.
