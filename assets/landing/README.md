# Website-Bilder und Metadaten

## Spielaufnahmen erneuern

Die lokalen PNG-Aufnahmen in
`assets/landing/` stammen aus dem bestehenden Spiel und benötigen keine externen Dienste.
`album.png` zeigt den Album-Dialog des Produktionsbuilds nach echtem Kratzen am
Sofa: eine bestätigte Entdeckung, übrige Plätze geheim. Für eine neue Aufnahme ein frisches
Browserprofil verwenden, die Runde starten und neben das Sofa laufen. Nach der
ersten Schandtat die Runde einschließlich Heimkehr und erfolgreicher Versöhnung
bis zur Auswertung abschließen; erst dann das Buchsymbol im Spielkopf öffnen. Die Aufnahme zeigt ohne Speicherwahl nur eine Sammlung für diesen Besuch. Bei 1280×800 nur den
Album-Dialog aufnehmen; der Screenshot wird unverändert eingebunden.

`living-room.png` zeigt den gestarteten Produktionsbuild bei 1280×800 mit folgender Kamera; den Spielbereich `#game` aufnehmen.

`kitchen.png` ist das echte Küchenbild für die Levelauswahl. Im frischen Produktionsbuild bei 1280×800 über das Menü die Küche wählen (`?camera=room`, Normal), die Runde starten und mit einem Sprung nach rechts auf den Hocker gelangen. Nach dem Landen und Ausblenden des Startbanners nur `#game` aufnehmen; Tisch, Kühlschrank und Napf bleiben sichtbar. Die Produktionsbelegung bleibt zufällig; im Bild verwendete Varianten dürfen daher wechseln. Das Bild wird unverändert eingebunden, die Bildbeschreibung ist auf Deutsch und Englisch verfügbar.

`bedroom.png` zeigt das gestartete Schlafzimmer des Produktionsbuilds bei 1280×800 mit Raumkamera (`?camera=room`, Normal). Über das Menü Schlafzimmer wählen, die Runde starten, das Startbanner ausblenden lassen und nur `#game` aufnehmen. Pixel bleibt am Einstieg vor der weißen Tür; Bett, Katzenbett, Nachttischlampe, Regale und Kleiderschrank bleiben sichtbar. Das Bild wird unverändert in der Zimmerauswahl verwendet, mit deutscher und englischer Bildbeschreibung. Die Slot-Belegung bleibt zufällig.

`study.png` zeigt das gestartete Arbeitszimmer des Produktionsbuilds bei 1280×800 mit Raumkamera (`?camera=room`, Normal). Über das Menü Arbeitszimmer wählen, die Runde starten und das Startbanner ausblenden lassen; nur `#game` aufnehmen. Pixel bleibt rechts vor der weißen Tür. Gamingstuhl, abgesenkter Schreibtisch, Regal und Fensterbankziel sind sichtbar. Zufällige Bücher- und Posterbelegung wird unverändert aufgenommen. Die Zimmerauswahl verwendet das Bild mit DE/EN-Bildbeschreibung.

`pixel-and-sara.png` zeigt den Produktionsbuild nach Saras Heimkehr im
Arbeitszimmer bei Nacht: zwei Fenster, das eingeschaltete Deckenlicht, ihr
Dialogporträt und Pixel neben ihr. Bei 1280×800 über das echte Menü das Arbeitszimmer
mit Raumkamera wählen, die Runde starten und bis zum normalen Timerende warten.
Nach Saras Schaltbewegung und Pixels Ankunft den Dialog offen lassen; noch
1800 ms für den auslaufenden Phasenhinweis verstreichen lassen und `#game`
aufnehmen. Uhr und dokumentierter Zufall dienen nur der Reproduzierbarkeit;
Spielzustand und Bildinhalt werden nicht nachträglich verändert.
Die Raumkarten auf der Landingpage verwenden dieselben vier echten Aufnahmen
wie die Zimmerauswahl. `bedroom.png` zeigt nun die längere, niedrigere Bettfassung.

## Aufnahme-Pipeline für den neuen Grafikstand

Nach vollständiger Asset-Integration und eingefrorenem Runtime-Stand zuerst den
normalen Produktionsbuild und einen eigenen lokalen Preview-Server verwenden:

```sh
npm run build -- --base=/pixels-world/
npm exec vite preview -- --base=/pixels-world/ --host 127.0.0.1 --port 5405 --strictPort
```

Für parallele QA einen eigenen Ausgabeordner wie
`/private/tmp/pixels-visual-capture-prod` bei Build (`--outDir`), Preview (`--outDir`)
und Aufnahme (`--dist`) angeben, damit kein Testlauf den Aufnahmebuild überschreibt.

In einem zweiten Terminal:

```sh
node tools/assets/capture-production-art.mjs --url http://127.0.0.1:5405/pixels-world/ --dist dist
node tools/assets/prepare-social-card.mjs
```

Die Aufnahme verwendet frische Browserkontexte in 1280×800, echte Menü-, Lauf-,
Sprung-, Kletter- und Versöhnungseingaben sowie eine kontrollierte Browser-Uhr
und einen dokumentierten Startzufall. Sie lehnt DEV-Seiten und den E2E-Observer
ab. Saras Heimkehr durchläuft die normalen Produktionszeiten; das Album wird
erst nach einer wirklich erfolgreichen Versöhnung mit genau einem bestätigten
Sofafund aufgenommen. Alle unbekannten Einträge bleiben geheim.

Das illustrierte Banner wird getrennt gepflegt und von Spielaufnahmen nicht überschrieben.

PNG-Dateien werden unmittelbar aus dem sichtbaren Spiel-/Album-Bereich
aufgenommen, ohne nachträgliche Bildbearbeitung. `capture-metadata-v2.json`
zeichnet Ausschnitt, Eingaben, Bildmaße und Prüfsummen sowie Revision,
ungesicherte Arbeitsbaumänderungen und einen Hash des verwendeten Buildinhalts
auf. Anschließend alle Aufnahmen visuell prüfen und den Produktionsbuild für
die aktualisierten Vorschau- und Landingbilder erneuern. Keine Aufnahme parallel
zu Runtime-Schreibzugriffen oder reservierten QA-Testservern starten.

## Linkvorschau und Suchmaschinen

`node tools/assets/prepare-social-card.mjs` rendert die Linkkarte aus dem vorhandenen
`assets/banner.png` und einer lokalen HTML-/CSS-Beschriftung mit Chromium.
Voraussetzung ist die normale Playwright-Installation. Ausgabe:
`public/social/pixels-world.png` (1200 × 630). Das vollständige Banner bleibt sichtbar;
es werden weder externe Bilder noch Webfonts geladen. Die Karte wird nicht für
Offline-Spiele vorab geladen.

Open Graph, Social Card, Canonical und `VideoGame`-Daten stehen direkt im initialen
Landingpage-HTML. Die feste öffentliche Adresse ist
`https://skanky0815.github.io/pixels-world/`; bei einem Domainwechsel auch HTML und
`public/sitemap.xml` anpassen. DE/EN wird weiterhin im Browser umgeschaltet;
es gibt keine getrennten Sprach-URLs und deshalb keine erfundenen `hreflang`-Ziele.

Die Sitemap enthält Landingpage und Spiel unter dem tatsächlichen Pages-Unterpfad.
Eine `robots.txt` unter `/pixels-world/` gilt nicht als Host-Datei; dafür wäre
`https://skanky0815.github.io/robots.txt` nötig. Dieses Repository kann dort keine
Datei ausliefern. Ohne Host-Sperre können die verlinkten Seiten gecrawlt werden;
Sitemap bei vorhandenem autorisiertem Search-Console-Zugriff separat einreichen.
Es werden weder Konten eingerichtet noch Indexierung, Rankings oder eine sofortige
Aktualisierung fremder Vorschau-Caches zugesichert.

Quellen: [Open Graph](https://ogp.me/),
[Canonical-URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls),
[Sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap),
[robots.txt](https://developers.google.com/search/docs/crawling-indexing/robots/intro)
und [Schema.org VideoGame](https://schema.org/VideoGame).

## Einzelne Aufnahmen erneuern

```sh
node tools/assets/capture-production-art.mjs --url http://127.0.0.1:5405/pixels-world/ --dist dist --only pixel-and-sara --room study
```

## Illustriertes Banner

README, Landingpage und Linkvorschau verwenden dasselbe zentrale `assets/banner.png` (1800 × 600 Pixel). Es ist mit der integrierten Bildgenerierung erstellte Key Art: Sara versucht Pixel im Wohnzimmer bei Abenddämmerung zu fangen. Keine Spielaufnahme. Die Titelgrafik wurde auf die Ausgabegröße verkleinert, damit sie unter der bestehenden PWA-Cachegrenze bleibt. Es gibt keine zusätzlichen Motivkopien oder Entwurfsbilder im Repository.

Nach einer Änderung von `assets/banner.png` die Linkkarte mit `node tools/assets/prepare-social-card.mjs` erneuern. Die Spielaufnahme-Pipeline besitzt kein Bannerziel mehr.

`--only` nimmt eine kommaseparierte Auswahl aus `living-room`, `kitchen`,
`bedroom`, `study`, `pixel-and-sara` und `album` auf. `--room` wählt
den Raum für Pixel und Sara; ohne Angabe bleibt die ursprüngliche Wohnzimmerroute.
Zum Beispiel aktualisiert `--only bedroom,pixel-and-sara --room study` die
Schlafzimmerkarte und die Arbeitszimmer-Heimkehr. Die Albumroute benötigt das
Wohnzimmer. Nach einer vollständigen ursprünglichen Aufnahmerunde kann der obige
Einzelaufruf die Arbeitszimmer-Heimkehr für die Landingpage wiederherstellen.

Die bestehende Aufnahmedokumentation der übrigen Bilder bleibt erhalten; erneuerte
Aufnahmen tragen eigene Build-, Revisions- und Eingabedaten unter `provenance`.
Diese Angaben haben für das einzelne Bild Vorrang vor der historischen gemeinsamen Herkunft.
