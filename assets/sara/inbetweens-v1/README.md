# Sara · zusätzliche Zwischenposen

Je drei neue Zeichnungen für Idle, Wutreaktion, Kopfstreicheln, Bauchkraulen und
Sauerbleiben. Erzeugt mit dem eingebauten Imagegen; das Original und der vollständige
[Prompt mit Referenzrollen](generation-prompts.md) bleiben erhalten.

Die neuen Quellen verwenden fünf Zeilen mit drei Figuren. Ihre tatsächlichen
Zeilengrenzen sind in `metadata-v1.json` dokumentiert. Der Export entfernt Alpha
unter 192, tastet RGB per Nearest Neighbor ab und hält Sohlen- und Körperanker
fest. Ersetzte Zellen werden zuerst vollständig geleert, damit transparente
Quellbereiche keine alte Pose stehen lassen. Die neuen Posen werden am
unterstützenden Fuß registriert. Bei Idle bleiben Beine und Hoodie-Saum
unterhalb Texturzeile 310 bytegleich zum freigegebenen Master; nur der
obere Teil trägt die neue Blinzel-/Kopfbewegung. Jede Aktionsfamilie verwendet einen einmal am stehenden Sara bestimmten
Maßstab; die Hocke wird nicht auf Stehhöhe vergrößert.

```sh
node tools/assets/prepare-sara-inbetweens.mjs
```

Eingaben sind die unveränderten Originalexporte aus `../overhaul-proportions-v2/`
und `../production-v1/` sowie `sources/sara-inbetweens-source-v1.png`. Die alten
Exportskripte erzeugen diese Eingaben weiterhin reproduzierbar.

| Export                  | Zellen                      | Inhalt                                                                      |
| ----------------------- | --------------------------- | --------------------------------------------------------------------------- |
| `sara-idle-walk-v2.png` | 15 × 384×576, fünf Spalten  | Vier bisherige und drei zusätzliche Idle-Posen; acht unveränderte Laufposen |
| `sara-reactions-v2.png` | 18 × 320×544, sechs Spalten | Bisherige zwölf Reaktionen, drei Wutübergänge und drei Sauerbleiben-Posen   |
| `sara-endings-0-v2.png` | 8 × 320×544, vier Spalten   | Annäherung und Kopfstreicheln, drei Ergänzungen in ungenutzten Zellen 3/6/7 |
| `sara-endings-1-v2.png` | 8 × 320×544, vier Spalten   | Bauchkraulen, drei Ergänzungen in ungenutzten Zellen 2/4/5                  |

Alle Figuren erscheinen weiterhin mit Faktor 0,5 und 240 Spielpixeln Stehhöhe.
Der Laufclip und die separate Lichtschalterfamilie sind unverändert. Jede
Texturachse bleibt unter 2048 Pixeln. Das gemeinsame Figurenbudget steigt wegen
der zusätzlichen Zeichnungen auf maximal 48 MiB dekodiertes RGBA. Die
PNG-Dateien dürfen zusammen 4,25 MiB belegen; der korrigierte Stand liegt bei
4,12 MiB und erhält die ursprünglichen RGB-Farben ohne Farbquantisierung.

`game/play/actors/sara-endings.ts` hält die semantische Abschlussfolge;
`game/play/assets/sara-production.ts` löst sie auf echte Atlaszellen auf.
Die einmaligen Streichelclips verwenden 18 Zeitschritte mit sechs FPS, bleiben
damit drei Sekunden lang und halten ihre Endpose. Die drei Kontaktzeichnungen
folgen zusammenhängend vorwärts und rückwärts; der Körper wechselt nicht bei
jedem Streicheln zurück zum älteren Quellenblatt. Die sechs Wutframes laufen
mit sieben FPS innerhalb der vorhandenen Reaktionszeit.
Die jeweilige Sauerstufe bleibt anschließend während der Charmeaktionen stehen.

Spiel und `/animation-compare.html` laden dieselben Exporte und verwenden die
identische Konturglättung. Die großen Quellen werden nicht zur Laufzeit geladen.

## Geprüfte Kontaktkorrektur

`sources/sara-belly-contact-source-v2.png` korrigiert den zu hohen Griff beim
Bauchkraulen mit eingebautem Imagegen. Der vollständige Prompt steht bei den
[Quellen](generation-prompts.md). Der Export wählt drei zusammenpassende Posen
(Quellzellen 0/4/5), kalibriert sie einmal am stehenden Frame 6 und registriert die
Sohlen am vorhandenen Kontaktanker. Ihre vollständigen Zellen werden ersetzt;
transparente Bereiche löschen die vorherige Zeichnung. Es werden keine
überlagerten Körperteile zur Laufzeit zusammengesetzt.

`tests/ci/sara-inbetweens.test.mjs` sichert gelöschte Alt-Silhouetten, unveränderte
Nachbarzellen und die Registrierung der ausgelieferten Posen ab.
