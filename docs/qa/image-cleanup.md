# Bildbestand bereinigen · #432

Stand: 29.11.2026, nach der Testverschlankung aus #434. Die vollständige
[Inventur mit Dateipfad, Rolle, Entscheidung, Größe und SHA-256](image-inventory-2026-11-29.json)
ist ein datierter Bestandsnachweis, kein automatisch aktuell gehaltenes Register.

| Umfang                     | Ergebnis                                                        |
| -------------------------- | --------------------------------------------------------------- |
| Bilder vor der Bereinigung | 527 Dateien, 266.443.505 Byte                                   |
| Entfernte Bilder           | 117 Dateien, 3.728.114 Byte                                     |
| Behaltene Bilder           | 410 Dateien, 262.715.391 Byte                                   |
| Erhaltene Bildinhalte      | Alle 410 SHA-256-Werte gegenüber dem Anfangsbestand unverändert |

Zusätzlich entfallen die zweite Emoji-ZIP-Kopie, die separate eingebettete
Emoji-Vorschau, 31 abgelöste Exportwerkzeuge sowie reine Prüfungen der alten Exporte.
Die alten Sara-/Ball-Testreferenzen sind bereits im separaten #434-Schritt entfernt.
Der Bericht zählt Bilddateien im aktuellen Checkout, nicht Git-Historie oder
heruntergeladene Testberichte. Das Checkout wird kleiner; alte Git-Objekte bleiben.

## Behaltene Familien und Verbraucher

| Familie                                           | Verbindlicher Verbraucher / Export                                                                                                                         |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Welt, Möbel, Gegenstände und Album                | `assets/environment/overhaul-v1/catalog-v1.json`, Manifest, generiertes `game/play/assets/world-art-data.ts`; `prepare-world-overhaul.mjs --complete`      |
| Pixel                                             | Vier Atlanten unter `assets/pixel/overhaul-pilot-v1/`; Spiel und Animationsvorschau; `prepare-overhaul-pilot.mjs`                                          |
| Sara                                              | Vier Atlanten und ein Auswahlmaster unter `assets/sara/unified-v1/`; Spiel und Animationsvorschau; `prepare-sara-unified.mjs`                              |
| Dialog-/Teamporträts, Ladefigur, Hero-Maskottchen | `assets/ui/visual-overhaul-v1/`; gemeinsame Spiel-/Landingverbraucher; `prepare-overhaul-ui.mjs`                                                           |
| Raumkarten und Spielaufnahmen                     | Sechs Produktionsaufnahmen unter `assets/landing/`; Auswahl, Landingpage, Album; Aufnahmemetadaten bleiben erhalten                                        |
| App-Icons und Sozialkarte                         | `public/icons/`, `public/social/`; `prepare-app-icons.mjs`, `prepare-social-card.mjs`; Banner-PNG bleibt Exportquelle                                      |
| Fensterwelt                                       | Gemeinsame Parallaxdatei und unveränderte Quellen; `prepare-window-parallax.mjs`                                                                           |
| Emoji-Downloads und Erfolgsbilder                 | Ausschließlich `public/downloads/pixel-slack-emojis/` und ein öffentliches ZIP; Spiel und Landingpage teilen dieselben Dateien; `prepare-slack-emojis.mjs` |
| Ausgewählte Originale und Referenzen              | Quellen, vollständige Prompts, Lizenz-/Herkunftsnachweise sowie ausdrücklich dokumentierte Identitäts-/Geometrievorlagen bleiben erhalten                  |

Ein fehlender direkter PNG-Import ist kein Löschbeleg: generierte Register,
Zustands-/Variantenkataloge, kleine inline eingebundene Vite-Bilder, Exporteingaben,
öffentliche Downloadpfade und dokumentierte Promptreferenzen wurden einbezogen.
Der Ladebild-Ball verwendet nun ebenfalls den aktuellen gemeinsamen Ball-Export;
sein letzter alter CSS-Verweis ist entfernt.
Elf frühere Weltbilder bleiben als tatsächlich verwendete Promptreferenzen erhalten;
sie werden nicht als zweite alte Weltgrafik geladen. Historische ausgewählte
Originale bleiben als Herkunft/Referenz, auch wenn sie kein direkter Exportinput sind.

## Entfernte Familien und Pflege

Die abgelösten kleinen Welt-/Objekt-PNGs, alten Figurenatlanten und vergrößerten
Vorschauraster werden nicht mehr exportiert. Aktive Familienanleitungen verweisen
auf die heutige gemeinsame Produktion; alte Prompts bleiben vollständig erhalten.
Das Welt-Katalogfeld `baselinePath` ist entfernt, weil es kein Exportinput war.
Das historische Grafik-Prüfinventar bleibt als damaliger Größenbeleg erhalten.

Nur Prüfungen gegen abgelöste Bilddateien sind entfallen. Die Modell-/Regeltests
bleiben; aktuelle Figuren-, Alpha-, Geometrie-, Budget-, Quellenhash- und
Exportprüfungen laufen direkt in `test:ci`. Vorhangprüfungen gegen die aktuellen
Produktionsrisse bleiben ebenfalls erhalten.

## Tatsächlich geprüft

- Alle behaltenen Bilder nach erneutem Export mit dem ursprünglichen SHA-256
  verglichen: kein Bildinhalt verändert, alle Quellen vorhanden.
- Pixel-, Sara-, Welt-, UI-, Icon-, Fenster- und Sozialkartenexport erneut ausgeführt.
- Emoji-Export erneut ausgeführt; alle fünfzehn PNGs unverändert. Zwei aufeinander
  folgende ZIP-Exporte sind bytegleich (feste UTC-Zeitstempel der Archiveingaben).
- 17 aktuelle Figuren-/Welt-/Quellenfälle und 69 betroffene Modellfälle bestanden.
- Drei Katalog-/Objektfälle nach der Bereinigung bestanden. Der einzelne
  Spieldurchlauf mit Produktionszeiten bestand nach Korrektur des letzten alten
  CSS-Ballverweises; keine fehlgeschlagenen Bildabrufe.

Die finale vollständige Prüfung erfolgt gemäß CONTRIBUTING nach Ricos lokaler
Freigabe unmittelbar vor dem Push. Eine neue Beta ist noch nicht veröffentlicht.
