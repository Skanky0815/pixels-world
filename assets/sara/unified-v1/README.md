# Sara · einheitliche Animationen

Saras komplettes Set wurde mit eingebautem Imagegen aus einer einzigen festen
Vorlage neu gerendert. Brille, grüne Augen, Pferdeschwanz, Hoodie, Jeans, Boots und
die vertrauten langen Proportionen bleiben erhalten. Die erste Idle-Pose ist der
neue `sara-master-v1.png`; alle weiteren Quellen verwenden ausschließlich diesen
Master als Identitätsreferenz. Rico hat das gesamte Set am 29.11.2026 lokal freigegeben.

| Datei                   | Posen | Abläufe                                                          |
| ----------------------- | ----: | ---------------------------------------------------------------- |
| `sara-base-v1.png`      |    16 | acht Idle-/Blinzel- und acht Laufposen                           |
| `sara-reactions-v1.png` |    18 | jeweils sechs entspannte, genervte und wütende Reaktionen        |
| `sara-contacts-v1.png`  |    16 | jeweils acht Annäherungs-, Knie- und Kontaktposen für Kopf/Bauch |
| `sara-actions-v1.png`   |    12 | sechs Sauerbleiben- und sechs Lichtschalterposen                 |

Es gibt keine Mischung mit älteren Sara-Renderings. Alle 62 Posen verwenden
320×512-Zellen, Sohlenzeile 495, Origin (0,5; 496/512) und Faktor 0,5. Die stehende
Figur ist weiterhin 480 Textur- beziehungsweise 240 Spielpixel hoch.

## Quellen und Export

Unveränderte Imagegen-Originale liegen in `sources/`; alle vollständigen
[Prompts und Referenzrollen](generation-prompts.md) sind dokumentiert. Die erste
Basisquelle wurde aus dem früher freigegebenen Stand abgeleitet, danach dient
allein der neue Master als Vorlage für Reaktionen, Kontakte und Aktionen.

```sh
node tools/assets/prepare-sara-unified.mjs
```

Das Skript verwendet einen am stehenden Frame bestimmten Maßstab je Quelle,
Nearest Neighbor, erhaltene RGB-Farben und binäres Alpha ab 192. Keine individuelle
Vergrößerung der Knieposen. Die v2-Kontaktquelle korrigiert ausschließlich die
Handreichweite; ihre vollständigen Kontaktzellen ersetzen die entsprechenden
v1-Zellen. Für Aktionen wird Quelle v3 verwendet; allein der Schalterdruck übernimmt
die geometrisch korrigierte v4-Zelle. Ungenutzte
Zwischenversionen erklären die Korrekturen, sind aber keine Laufzeitdateien.

Idle/Laufen werden am Hoodie-Rumpf ausgerichtet. Der einmal bestimmte Beckenanker
des Masters gilt über alle Gruppen; Knieposen behalten denselben unterstützenden
Fußanker. Idle übernimmt den ruhenden Körper unterhalb Zeile 220 vom selben
neuen Master. Stehende Reaktionen/Aktionen behalten dessen Beine unterhalb
Zeile 360. Ein- und Austritte verwenden bytegleich dieselbe neue Standpose;
Sauerbleiben beginnt bytegleich mit der letzten Wutpose. Diese Kopien verhindern
Körper- und Stilsprünge zwischen Animationsgruppen.

Jede Zielzelle wird vor dem Zeichnen vollständig gelöscht. Transparente
Quellbereiche lassen keine zweite Silhouette zurück. Metadaten dokumentieren
gewählte Quelle, Normalisierung und bewusste Masterkopien für jede Pose.

## Spielvertrag und Prüfung

Lichtschalter: links 70 Spielpixel und 169 Spielpixel über dem Boden, mit
gespiegeltem Eintritt im Schlafzimmer. Kopfkontakt bleibt 70 Pixel links von
Sara, Bauchkontakt 53. Die Handhöhen unterscheiden sich entsprechend deutlich.
Animationen verändern keine Kollisionen, Punkte oder Raumgeometrie.

Reaktionen laufen innerhalb der bestehenden Reaktionszeit und halten ihre Pose
während der Charmephase. Kopf/Bauch bleiben drei Sekunden lang; reduzierte
Bewegung zeigt die Endpose. Acht Schritte steuern das Lichtschalten einschließlich
Druckhaltephase. Spiel und `/animation-compare.html` verwenden dieselben Exporte,
Auflöser, Konturglättung und Kontaktabstände. Ein zusätzlicher Pixelbeleg
prüft die gemalte Fingerspitze innerhalb der bestehenden Schalterfläche.

Die drei Sprite-Prüfdateien kontrollieren tatsächliche RGBA-Zellen, vollständige
Silhouetten, gemeinsame Anker, gültige Clips und Quellen-/Mastertreue.
Alle Atlasachsen bleiben unter 2048 Pixeln. Für sämtliche Figuren gelten maximal
48 MiB dekodiertes RGBA und 5 MiB PNG; Quellen und Mastervorschau werden nicht
zusätzlich als Spieltexturen geladen.

Die abgelösten inkrementellen Sara-Exporte und ihre Exportwerkzeuge wurden aus
dem aktiven Projekt entfernt; frühere freigegebene Referenzen bleiben historisch
dokumentiert. Die Sara-Heimkehrreferenzen für macOS und Linux sowie die Landing-Aufnahme
zeigen das lokal freigegebene Set. Die Gegenprobe ohne Sara scheitert am strikten
Bildvergleich.
